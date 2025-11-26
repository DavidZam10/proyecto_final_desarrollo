import { useState, useEffect } from 'react';
import {
  listarResponsables,
  crearResponsable,
  actualizarResponsable,
  eliminarResponsable,
  listarEmpresas,
  ServiceAPIError,
} from '../apiClient';
import { useAuth } from '../useAuth';

const Responsables = () => {
  const { addAlert } = useAuth();
  const [responsables, setResponsables] = useState([]);
  const [empresas, setEmpresas] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState({
    documento: '',
    nombre: '',
    empresa_id: '',
    telefono: '',
    email: '',
    activo: true,
    observaciones: '',
  });

  useEffect(() => {
    const fetchDatos = async () => {
      setLoading(true);
      try {
        const [responsablesData, empresasData] = await Promise.all([
          listarResponsables(searchTerm),
          listarEmpresas(),
        ]);
        setResponsables(responsablesData);
        setEmpresas(empresasData);
      } catch (error) {
        addAlert(
          error instanceof ServiceAPIError
            ? error.message
            : 'Error al cargar datos',
          'danger'
        );
      } finally {
        setLoading(false);
      }
    };
    fetchDatos();
  }, [addAlert, searchTerm]);

  const cargarDatos = async () => {
    setLoading(true);
    try {
      const [responsablesData, empresasData] = await Promise.all([
        listarResponsables(searchTerm),
        listarEmpresas(),
      ]);
      setResponsables(responsablesData);
      setEmpresas(empresasData);
    } catch (error) {
      addAlert(
        error instanceof ServiceAPIError
          ? error.message
          : 'Error al cargar datos',
        'danger'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    cargarDatos();
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.documento.trim() || !formData.nombre.trim() || !formData.empresa_id) {
      addAlert('Documento, nombre y empresa son obligatorios.', 'danger');
      return;
    }

    try {
      if (editingId) {
        await actualizarResponsable(editingId, formData);
        addAlert('Responsable actualizado correctamente.', 'success');
      } else {
        await crearResponsable(formData);
        addAlert('Responsable creado correctamente.', 'success');
      }
      resetForm();
      cargarDatos();
    } catch (error) {
      addAlert(
        error instanceof ServiceAPIError
          ? error.message
          : 'Error al guardar responsable',
        'danger'
      );
    }
  };

  const handleEdit = (responsable) => {
    setFormData({
      documento: responsable.documento,
      nombre: responsable.nombre,
      empresa_id: responsable.empresa_id || '',
      telefono: responsable.telefono || '',
      email: responsable.email || '',
      activo: responsable.activo !== false,
      observaciones: responsable.observaciones || '',
    });
    setEditingId(responsable.id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('¿Estás seguro de que deseas eliminar este responsable?')) {
      return;
    }
    try {
      await eliminarResponsable(id);
      addAlert('Responsable eliminado correctamente.', 'success');
      cargarDatos();
    } catch (error) {
      addAlert(
        error instanceof ServiceAPIError
          ? error.message
          : 'Error al eliminar responsable',
        'danger'
      );
    }
  };

  const resetForm = () => {
    setFormData({
      documento: '',
      nombre: '',
      empresa_id: '',
      telefono: '',
      email: '',
      activo: true,
      observaciones: '',
    });
    setEditingId(null);
    setShowForm(false);
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Gestión de Responsables de Entrega</h2>
        <button
          className="btn btn-primary"
          onClick={() => {
            setShowForm(!showForm);
            if (showForm) resetForm();
          }}
        >
          {showForm ? 'Cancelar' : 'Crear Nuevo Responsable'}
        </button>
      </div>

      {/* Search Form */}
      <form onSubmit={handleSearch} className="mb-4">
        <div className="input-group">
          <input
            type="text"
            className="form-control"
            placeholder="Buscar responsables..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <button className="btn btn-outline-secondary" type="submit">
            Buscar
          </button>
        </div>
      </form>

      {/* Create/Edit Form */}
      {showForm && (
        <div className="card mb-4">
          <div className="card-header bg-primary text-white">
            <h5 className="mb-0">
              {editingId ? 'Editar Responsable' : 'Crear Responsable'}
            </h5>
          </div>
          <div className="card-body">
            <form onSubmit={handleSubmit}>
              <div className="row">
                <div className="col-md-6 mb-3">
                  <label htmlFor="documento" className="form-label">
                    Documento *
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    id="documento"
                    name="documento"
                    value={formData.documento}
                    onChange={handleInputChange}
                  />
                </div>
                <div className="col-md-6 mb-3">
                  <label htmlFor="nombre" className="form-label">
                    Nombre *
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    id="nombre"
                    name="nombre"
                    value={formData.nombre}
                    onChange={handleInputChange}
                  />
                </div>
              </div>

              <div className="row">
                <div className="col-md-6 mb-3">
                  <label htmlFor="empresa_id" className="form-label">
                    Empresa *
                  </label>
                  <select
                    className="form-select"
                    id="empresa_id"
                    name="empresa_id"
                    value={formData.empresa_id}
                    onChange={handleInputChange}
                  >
                    <option value="">Seleccionar empresa</option>
                    {empresas.map(empresa => (
                      <option key={empresa.id} value={empresa.id}>
                        {empresa.nombre}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-md-6 mb-3">
                  <label htmlFor="telefono" className="form-label">
                    Teléfono
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    id="telefono"
                    name="telefono"
                    value={formData.telefono}
                    onChange={handleInputChange}
                  />
                </div>
              </div>

              <div className="mb-3">
                <label htmlFor="email" className="form-label">
                  Email
                </label>
                <input
                  type="email"
                  className="form-control"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                />
              </div>

              <div className="mb-3">
                <label htmlFor="observaciones" className="form-label">
                  Observaciones
                </label>
                <textarea
                  className="form-control"
                  id="observaciones"
                  name="observaciones"
                  rows="3"
                  value={formData.observaciones}
                  onChange={handleInputChange}
                ></textarea>
              </div>

              <div className="mb-3 form-check">
                <input
                  type="checkbox"
                  className="form-check-input"
                  id="activo"
                  name="activo"
                  checked={formData.activo}
                  onChange={handleInputChange}
                />
                <label className="form-check-label" htmlFor="activo">
                  Activo
                </label>
              </div>

              <div className="d-flex gap-2">
                <button type="submit" className="btn btn-primary">
                  {editingId ? 'Actualizar' : 'Crear'}
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={resetForm}
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Table */}
      {loading ? (
        <div className="text-center">
          <div className="spinner-border" role="status">
            <span className="visually-hidden">Cargando...</span>
          </div>
        </div>
      ) : (
        <div className="table-responsive">
          <table className="table table-striped table-hover">
            <thead className="table-dark">
              <tr>
                <th>Documento</th>
                <th>Nombre</th>
                <th>Empresa</th>
                <th>Teléfono</th>
                <th>Email</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {responsables.length === 0 ? (
                <tr>
                  <td colSpan="7" className="text-center text-muted">
                    No hay responsables registrados
                  </td>
                </tr>
              ) : (
                responsables.map(responsable => {
                  const empresa = empresas.find(e => e.id === responsable.empresa_id);
                  return (
                    <tr key={responsable.id}>
                      <td>{responsable.documento}</td>
                      <td>{responsable.nombre}</td>
                      <td>{empresa?.nombre || '-'}</td>
                      <td>{responsable.telefono || '-'}</td>
                      <td>{responsable.email || '-'}</td>
                      <td>
                        <span
                          className={`badge ${
                            responsable.activo ? 'bg-success' : 'bg-secondary'
                          }`}
                        >
                          {responsable.activo ? 'Activo' : 'Inactivo'}
                        </span>
                      </td>
                      <td>
                        <button
                          className="btn btn-sm btn-warning me-2"
                          onClick={() => handleEdit(responsable)}
                        >
                          Editar
                        </button>
                        <button
                          className="btn btn-sm btn-danger"
                          onClick={() => handleDelete(responsable.id)}
                        >
                          Eliminar
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default Responsables;

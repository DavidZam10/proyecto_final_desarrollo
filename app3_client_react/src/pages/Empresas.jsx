import { useState, useEffect } from 'react';
import {
  listarEmpresas,
  crearEmpresa,
  actualizarEmpresa,
  eliminarEmpresa,
  ServiceAPIError,
} from '../apiClient';
import { useAuth } from '../useAuth';

const Empresas = () => {
  const { addAlert } = useAuth();
  const [empresas, setEmpresas] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState({
    nit: '',
    nombre: '',
    telefono: '',
    email: '',
    direccion: '',
    contacto_principal: '',
    activo: true,
  });

  useEffect(() => {
    const fetchEmpresas = async () => {
      setLoading(true);
      try {
        const data = await listarEmpresas(searchTerm);
        setEmpresas(data);
      } catch (error) {
        addAlert(
          error instanceof ServiceAPIError
            ? error.message
            : 'Error al cargar empresas',
          'danger'
        );
      } finally {
        setLoading(false);
      }
    };
    fetchEmpresas();
  }, [addAlert, searchTerm]);

  const cargarEmpresas = async () => {
    setLoading(true);
    try {
      const data = await listarEmpresas(searchTerm);
      setEmpresas(data);
    } catch (error) {
      addAlert(
        error instanceof ServiceAPIError
          ? error.message
          : 'Error al cargar empresas',
        'danger'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    cargarEmpresas();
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
    
    if (!formData.nit.trim() || !formData.nombre.trim()) {
      addAlert('NIT y nombre son obligatorios.', 'danger');
      return;
    }

    try {
      if (editingId) {
        await actualizarEmpresa(editingId, formData);
        addAlert('Empresa actualizada correctamente.', 'success');
      } else {
        await crearEmpresa(formData);
        addAlert('Empresa creada correctamente.', 'success');
      }
      resetForm();
      cargarEmpresas();
    } catch (error) {
      addAlert(
        error instanceof ServiceAPIError
          ? error.message
          : 'Error al guardar empresa',
        'danger'
      );
    }
  };

  const handleEdit = (empresa) => {
    setFormData({
      nit: empresa.nit,
      nombre: empresa.nombre,
      telefono: empresa.telefono || '',
      email: empresa.email || '',
      direccion: empresa.direccion || '',
      contacto_principal: empresa.contacto_principal || '',
      activo: empresa.activo !== false,
    });
    setEditingId(empresa.id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('¿Estás seguro de que deseas eliminar esta empresa?')) {
      return;
    }
    try {
      await eliminarEmpresa(id);
      addAlert('Empresa eliminada correctamente.', 'success');
      cargarEmpresas();
    } catch (error) {
      addAlert(
        error instanceof ServiceAPIError
          ? error.message
          : 'Error al eliminar empresa',
        'danger'
      );
    }
  };

  const resetForm = () => {
    setFormData({
      nit: '',
      nombre: '',
      telefono: '',
      email: '',
      direccion: '',
      contacto_principal: '',
      activo: true,
    });
    setEditingId(null);
    setShowForm(false);
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Gestión de Empresas</h2>
        <button
          className="btn btn-primary"
          onClick={() => {
            setShowForm(!showForm);
            if (showForm) resetForm();
          }}
        >
          {showForm ? 'Cancelar' : 'Crear Nueva Empresa'}
        </button>
      </div>

      {/* Search Form */}
      <form onSubmit={handleSearch} className="mb-4">
        <div className="input-group">
          <input
            type="text"
            className="form-control"
            placeholder="Buscar empresas..."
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
              {editingId ? 'Editar Empresa' : 'Crear Empresa'}
            </h5>
          </div>
          <div className="card-body">
            <form onSubmit={handleSubmit}>
              <div className="row">
                <div className="col-md-6 mb-3">
                  <label htmlFor="nit" className="form-label">
                    NIT *
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    id="nit"
                    name="nit"
                    value={formData.nit}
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
                <div className="col-md-6 mb-3">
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
              </div>

              <div className="mb-3">
                <label htmlFor="direccion" className="form-label">
                  Dirección
                </label>
                <input
                  type="text"
                  className="form-control"
                  id="direccion"
                  name="direccion"
                  value={formData.direccion}
                  onChange={handleInputChange}
                />
              </div>

              <div className="mb-3">
                <label htmlFor="contacto_principal" className="form-label">
                  Contacto Principal
                </label>
                <input
                  type="text"
                  className="form-control"
                  id="contacto_principal"
                  name="contacto_principal"
                  value={formData.contacto_principal}
                  onChange={handleInputChange}
                />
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
                <th>NIT</th>
                <th>Nombre</th>
                <th>Teléfono</th>
                <th>Email</th>
                <th>Dirección</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {empresas.length === 0 ? (
                <tr>
                  <td colSpan="7" className="text-center text-muted">
                    No hay empresas registradas
                  </td>
                </tr>
              ) : (
                empresas.map(empresa => (
                  <tr key={empresa.id}>
                    <td>{empresa.nit}</td>
                    <td>{empresa.nombre}</td>
                    <td>{empresa.telefono || '-'}</td>
                    <td>{empresa.email || '-'}</td>
                    <td>{empresa.direccion || '-'}</td>
                    <td>
                      <span
                        className={`badge ${
                          empresa.activo ? 'bg-success' : 'bg-secondary'
                        }`}
                      >
                        {empresa.activo ? 'Activo' : 'Inactivo'}
                      </span>
                    </td>
                    <td>
                      <button
                        className="btn btn-sm btn-warning me-2"
                        onClick={() => handleEdit(empresa)}
                      >
                        Editar
                      </button>
                      <button
                        className="btn btn-sm btn-danger"
                        onClick={() => handleDelete(empresa.id)}
                      >
                        Eliminar
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default Empresas;

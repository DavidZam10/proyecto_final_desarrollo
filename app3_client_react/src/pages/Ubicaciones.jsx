import { useState, useEffect } from 'react';
import {
  listarUbicaciones,
  crearUbicacion,
  actualizarUbicacion,
  eliminarUbicacion,
  ServiceAPIError,
} from '../apiClient';
import { useAuth } from '../useAuth';

const Ubicaciones = () => {
  const { addAlert } = useAuth();
  const [ubicaciones, setUbicaciones] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState({
    codigo: '',
    nombre: '',
    descripcion: '',
    activo: true,
  });

  useEffect(() => {
    const fetchUbicaciones = async () => {
      setLoading(true);
      try {
        const data = await listarUbicaciones(searchTerm);
        setUbicaciones(data);
      } catch (error) {
        addAlert(
          error instanceof ServiceAPIError
            ? error.message
            : 'Error al cargar ubicaciones',
          'danger'
        );
      } finally {
        setLoading(false);
      }
    };
    fetchUbicaciones();
  }, [addAlert, searchTerm]);

  const cargarUbicaciones = async () => {
    setLoading(true);
    try {
      const data = await listarUbicaciones(searchTerm);
      setUbicaciones(data);
    } catch (error) {
      addAlert(
        error instanceof ServiceAPIError
          ? error.message
          : 'Error al cargar ubicaciones',
        'danger'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    cargarUbicaciones();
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
    
    if (!formData.codigo.trim() || !formData.nombre.trim()) {
      addAlert('Código y nombre son obligatorios.', 'danger');
      return;
    }

    try {
      if (editingId) {
        await actualizarUbicacion(editingId, formData);
        addAlert('Ubicación actualizada correctamente.', 'success');
      } else {
        await crearUbicacion(formData);
        addAlert('Ubicación creada correctamente.', 'success');
      }
      resetForm();
      cargarUbicaciones();
    } catch (error) {
      addAlert(
        error instanceof ServiceAPIError
          ? error.message
          : 'Error al guardar ubicación',
        'danger'
      );
    }
  };

  const handleEdit = (ubicacion) => {
    setFormData({
      codigo: ubicacion.codigo,
      nombre: ubicacion.nombre,
      descripcion: ubicacion.descripcion || '',
      activo: ubicacion.activo !== false,
    });
    setEditingId(ubicacion.id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('¿Estás seguro de que deseas eliminar esta ubicación?')) {
      return;
    }
    try {
      await eliminarUbicacion(id);
      addAlert('Ubicación eliminada correctamente.', 'success');
      cargarUbicaciones();
    } catch (error) {
      addAlert(
        error instanceof ServiceAPIError
          ? error.message
          : 'Error al eliminar ubicación',
        'danger'
      );
    }
  };

  const resetForm = () => {
    setFormData({
      codigo: '',
      nombre: '',
      descripcion: '',
      activo: true,
    });
    setEditingId(null);
    setShowForm(false);
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Gestión de Ubicaciones</h2>
        <button
          className="btn btn-primary"
          onClick={() => {
            setShowForm(!showForm);
            if (showForm) resetForm();
          }}
        >
          {showForm ? 'Cancelar' : 'Crear Nueva Ubicación'}
        </button>
      </div>

      {/* Search Form */}
      <form onSubmit={handleSearch} className="mb-4">
        <div className="input-group">
          <input
            type="text"
            className="form-control"
            placeholder="Buscar ubicaciones..."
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
              {editingId ? 'Editar Ubicación' : 'Crear Ubicación'}
            </h5>
          </div>
          <div className="card-body">
            <form onSubmit={handleSubmit}>
              <div className="row">
                <div className="col-md-6 mb-3">
                  <label htmlFor="codigo" className="form-label">
                    Código *
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    id="codigo"
                    name="codigo"
                    value={formData.codigo}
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

              <div className="mb-3">
                <label htmlFor="descripcion" className="form-label">
                  Descripción
                </label>
                <textarea
                  className="form-control"
                  id="descripcion"
                  name="descripcion"
                  rows="3"
                  value={formData.descripcion}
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
                <th>Código</th>
                <th>Nombre</th>
                <th>Descripción</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {ubicaciones.length === 0 ? (
                <tr>
                  <td colSpan="5" className="text-center text-muted">
                    No hay ubicaciones registradas
                  </td>
                </tr>
              ) : (
                ubicaciones.map(ubicacion => (
                  <tr key={ubicacion.id}>
                    <td>{ubicacion.codigo}</td>
                    <td>{ubicacion.nombre}</td>
                    <td>{ubicacion.descripcion || '-'}</td>
                    <td>
                      <span
                        className={`badge ${
                          ubicacion.activo ? 'bg-success' : 'bg-secondary'
                        }`}
                      >
                        {ubicacion.activo ? 'Activo' : 'Inactivo'}
                      </span>
                    </td>
                    <td>
                      <button
                        className="btn btn-sm btn-warning me-2"
                        onClick={() => handleEdit(ubicacion)}
                      >
                        Editar
                      </button>
                      <button
                        className="btn btn-sm btn-danger"
                        onClick={() => handleDelete(ubicacion.id)}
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

export default Ubicaciones;

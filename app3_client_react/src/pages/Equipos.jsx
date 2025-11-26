import { useState, useEffect } from 'react';
import {
  listarEquipos,
  crearEquipo,
  actualizarEquipo,
  eliminarEquipo,
  listarEmpresas,
  listarUbicaciones,
  listarResponsables,
  ServiceAPIError,
} from '../apiClient';
import { useAuth } from '../useAuth';

const Equipos = () => {
  const { addAlert } = useAuth();
  const [equipos, setEquipos] = useState([]);
  const [empresas, setEmpresas] = useState([]);
  const [ubicaciones, setUbicaciones] = useState([]);
  const [responsables, setResponsables] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [filters, setFilters] = useState({
    tipo: '',
    estado: '',
    texto: '',
  });
  const [formData, setFormData] = useState({
    tipo: '',
    categoria: '',
    empresa_id: '',
    responsable_entrega_id: '',
    ubicacion_id: '',
    numero_serie: '',
    modelo: '',
    estado: 'activo',
    descripcion: '',
  });

  useEffect(() => {
    const fetchDatos = async () => {
      setLoading(true);
      try {
        const [equiposData, empresasData, ubicacionesData, responsablesData] =
          await Promise.all([
            listarEquipos(filters.tipo, filters.estado, filters.texto),
            listarEmpresas(),
            listarUbicaciones(),
            listarResponsables(),
          ]);
        setEquipos(equiposData);
        setEmpresas(empresasData);
        setUbicaciones(ubicacionesData);
        setResponsables(responsablesData);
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
  }, [addAlert, filters]);

  const cargarDatos = async () => {
    setLoading(true);
    try {
      const [equiposData, empresasData, ubicacionesData, responsablesData] =
        await Promise.all([
          listarEquipos(filters.tipo, filters.estado, filters.texto),
          listarEmpresas(),
          listarUbicaciones(),
          listarResponsables(),
        ]);
      setEquipos(equiposData);
      setEmpresas(empresasData);
      setUbicaciones(ubicacionesData);
      setResponsables(responsablesData);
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

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.tipo.trim() || !formData.numero_serie.trim()) {
      addAlert('Tipo y número de serie son obligatorios.', 'danger');
      return;
    }

    try {
      if (editingId) {
        await actualizarEquipo(editingId, formData);
        addAlert('Equipo actualizado correctamente.', 'success');
      } else {
        await crearEquipo(formData);
        addAlert('Equipo creado correctamente.', 'success');
      }
      resetForm();
      cargarDatos();
    } catch (error) {
      addAlert(
        error instanceof ServiceAPIError
          ? error.message
          : 'Error al guardar equipo',
        'danger'
      );
    }
  };

  const handleEdit = (equipo) => {
    setFormData({
      tipo: equipo.tipo,
      categoria: equipo.categoria || '',
      empresa_id: equipo.empresa_id || '',
      responsable_entrega_id: equipo.responsable_entrega_id || '',
      ubicacion_id: equipo.ubicacion_id || '',
      numero_serie: equipo.numero_serie,
      modelo: equipo.modelo || '',
      estado: equipo.estado || 'activo',
      descripcion: equipo.descripcion || '',
    });
    setEditingId(equipo.id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('¿Estás seguro de que deseas eliminar este equipo?')) {
      return;
    }
    try {
      await eliminarEquipo(id);
      addAlert('Equipo eliminado correctamente.', 'success');
      cargarDatos();
    } catch (error) {
      addAlert(
        error instanceof ServiceAPIError
          ? error.message
          : 'Error al eliminar equipo',
        'danger'
      );
    }
  };

  const resetForm = () => {
    setFormData({
      tipo: '',
      categoria: '',
      empresa_id: '',
      responsable_entrega_id: '',
      ubicacion_id: '',
      numero_serie: '',
      modelo: '',
      estado: 'activo',
      descripcion: '',
    });
    setEditingId(null);
    setShowForm(false);
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Gestión de Equipos</h2>
        <button
          className="btn btn-primary"
          onClick={() => {
            setShowForm(!showForm);
            if (showForm) resetForm();
          }}
        >
          {showForm ? 'Cancelar' : 'Crear Nuevo Equipo'}
        </button>
      </div>

      {/* Filter Form */}
      <div className="card mb-4">
        <div className="card-header bg-light">
          <h6 className="mb-0">Filtros</h6>
        </div>
        <div className="card-body">
          <div className="row">
            <div className="col-md-3 mb-3">
              <label htmlFor="tipo" className="form-label">
                Tipo
              </label>
              <input
                type="text"
                className="form-control"
                id="tipo"
                name="tipo"
                value={filters.tipo}
                onChange={handleFilterChange}
                placeholder="Filtrar por tipo"
              />
            </div>
            <div className="col-md-3 mb-3">
              <label htmlFor="estado" className="form-label">
                Estado
              </label>
              <select
                className="form-select"
                id="estado"
                name="estado"
                value={filters.estado}
                onChange={handleFilterChange}
              >
                <option value="">Todos</option>
                <option value="activo">Activo</option>
                <option value="inactivo">Inactivo</option>
                <option value="mantenimiento">Mantenimiento</option>
              </select>
            </div>
            <div className="col-md-6 mb-3">
              <label htmlFor="texto" className="form-label">
                Búsqueda
              </label>
              <input
                type="text"
                className="form-control"
                id="texto"
                name="texto"
                value={filters.texto}
                onChange={handleFilterChange}
                placeholder="Buscar por número de serie, modelo..."
              />
            </div>
          </div>
        </div>
      </div>

      {/* Create/Edit Form */}
      {showForm && (
        <div className="card mb-4">
          <div className="card-header bg-primary text-white">
            <h5 className="mb-0">
              {editingId ? 'Editar Equipo' : 'Crear Equipo'}
            </h5>
          </div>
          <div className="card-body">
            <form onSubmit={handleSubmit}>
              <div className="row">
                <div className="col-md-6 mb-3">
                  <label htmlFor="tipo" className="form-label">
                    Tipo *
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    id="tipo"
                    name="tipo"
                    value={formData.tipo}
                    onChange={handleInputChange}
                  />
                </div>
                <div className="col-md-6 mb-3">
                  <label htmlFor="categoria" className="form-label">
                    Categoría
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    id="categoria"
                    name="categoria"
                    value={formData.categoria}
                    onChange={handleInputChange}
                  />
                </div>
              </div>

              <div className="row">
                <div className="col-md-6 mb-3">
                  <label htmlFor="numero_serie" className="form-label">
                    Número de Serie *
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    id="numero_serie"
                    name="numero_serie"
                    value={formData.numero_serie}
                    onChange={handleInputChange}
                  />
                </div>
                <div className="col-md-6 mb-3">
                  <label htmlFor="modelo" className="form-label">
                    Modelo
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    id="modelo"
                    name="modelo"
                    value={formData.modelo}
                    onChange={handleInputChange}
                  />
                </div>
              </div>

              <div className="row">
                <div className="col-md-6 mb-3">
                  <label htmlFor="empresa_id" className="form-label">
                    Empresa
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
                  <label htmlFor="ubicacion_id" className="form-label">
                    Ubicación
                  </label>
                  <select
                    className="form-select"
                    id="ubicacion_id"
                    name="ubicacion_id"
                    value={formData.ubicacion_id}
                    onChange={handleInputChange}
                  >
                    <option value="">Seleccionar ubicación</option>
                    {ubicaciones.map(ubicacion => (
                      <option key={ubicacion.id} value={ubicacion.id}>
                        {ubicacion.nombre}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="row">
                <div className="col-md-6 mb-3">
                  <label htmlFor="responsable_entrega_id" className="form-label">
                    Responsable de Entrega
                  </label>
                  <select
                    className="form-select"
                    id="responsable_entrega_id"
                    name="responsable_entrega_id"
                    value={formData.responsable_entrega_id}
                    onChange={handleInputChange}
                  >
                    <option value="">Seleccionar responsable</option>
                    {responsables.map(responsable => (
                      <option key={responsable.id} value={responsable.id}>
                        {responsable.nombre}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-md-6 mb-3">
                  <label htmlFor="estado" className="form-label">
                    Estado
                  </label>
                  <select
                    className="form-select"
                    id="estado"
                    name="estado"
                    value={formData.estado}
                    onChange={handleInputChange}
                  >
                    <option value="activo">Activo</option>
                    <option value="inactivo">Inactivo</option>
                    <option value="mantenimiento">Mantenimiento</option>
                  </select>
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
                <th>Tipo</th>
                <th>Número de Serie</th>
                <th>Modelo</th>
                <th>Empresa</th>
                <th>Ubicación</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {equipos.length === 0 ? (
                <tr>
                  <td colSpan="7" className="text-center text-muted">
                    No hay equipos registrados
                  </td>
                </tr>
              ) : (
                equipos.map(equipo => {
                  const empresa = empresas.find(e => e.id === equipo.empresa_id);
                  const ubicacion = ubicaciones.find(u => u.id === equipo.ubicacion_id);
                  return (
                    <tr key={equipo.id}>
                      <td>{equipo.tipo}</td>
                      <td>{equipo.numero_serie}</td>
                      <td>{equipo.modelo || '-'}</td>
                      <td>{empresa?.nombre || '-'}</td>
                      <td>{ubicacion?.nombre || '-'}</td>
                      <td>
                        <span
                          className={`badge ${
                            equipo.estado === 'activo'
                              ? 'bg-success'
                              : equipo.estado === 'mantenimiento'
                              ? 'bg-warning'
                              : 'bg-secondary'
                          }`}
                        >
                          {equipo.estado}
                        </span>
                      </td>
                      <td>
                        <button
                          className="btn btn-sm btn-warning me-2"
                          onClick={() => handleEdit(equipo)}
                        >
                          Editar
                        </button>
                        <button
                          className="btn btn-sm btn-danger"
                          onClick={() => handleDelete(equipo.id)}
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

export default Equipos;

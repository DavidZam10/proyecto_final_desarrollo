import { useState, useEffect } from 'react';
import {
  listarUsuarios,
  crearUsuario,
  actualizarUsuario,
  eliminarUsuario,
  ServiceAPIError,
} from '../apiClient';
import { useAuth } from '../useAuth';

const Usuarios = () => {
  const { addAlert } = useAuth();
  const [usuarios, setUsuarios] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    username: '',
    nombre_completo: '',
    email: '',
    password: '',
    rol: 'user',
  });

  useEffect(() => {
    const fetchUsuarios = async () => {
      setLoading(true);
      try {
        const data = await listarUsuarios();
        setUsuarios(data);
      } catch (error) {
        addAlert(
          error instanceof ServiceAPIError
            ? error.message
            : 'Error al cargar usuarios',
          'danger'
        );
      } finally {
        setLoading(false);
      }
    };
    fetchUsuarios();
  }, [addAlert]);

  const cargarUsuarios = async () => {
    setLoading(true);
    try {
      const data = await listarUsuarios();
      setUsuarios(data);
    } catch (error) {
      addAlert(
        error instanceof ServiceAPIError
          ? error.message
          : 'Error al cargar usuarios',
        'danger'
      );
    } finally {
      setLoading(false);
    }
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
    
    if (!formData.username.trim() || !formData.nombre_completo.trim()) {
      addAlert('Nombre de usuario y nombre completo son obligatorios.', 'danger');
      return;
    }

    if (!editingId && !formData.password.trim()) {
      addAlert('La contraseña es obligatoria para nuevos usuarios.', 'danger');
      return;
    }

    try {
      if (editingId) {
        const updateData = { ...formData };
        if (!updateData.password) delete updateData.password;
        await actualizarUsuario(editingId, updateData);
        addAlert('Usuario actualizado correctamente.', 'success');
      } else {
        await crearUsuario(formData);
        addAlert('Usuario creado correctamente.', 'success');
      }
      setFormData({
        username: '',
        nombre_completo: '',
        email: '',
        password: '',
        rol: 'user',
      });
      setEditingId(null);
      setShowForm(false);
      cargarUsuarios();
    } catch (error) {
      addAlert(
        error instanceof ServiceAPIError
          ? error.message
          : 'Error al guardar usuario',
        'danger'
      );
    }
  };

  const handleEdit = (usuario) => {
    setFormData({
      username: usuario.username,
      nombre_completo: usuario.nombre_completo,
      email: usuario.email || '',
      password: '',
      rol: usuario.rol,
    });
    setEditingId(usuario.id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('¿Estás seguro de que deseas eliminar este usuario?')) {
      return;
    }
    try {
      await eliminarUsuario(id);
      addAlert('Usuario eliminado correctamente.', 'success');
      cargarUsuarios();
    } catch (error) {
      addAlert(
        error instanceof ServiceAPIError
          ? error.message
          : 'Error al eliminar usuario',
        'danger'
      );
    }
  };

  const handleCancel = () => {
    setFormData({
      username: '',
      nombre_completo: '',
      email: '',
      password: '',
      rol: 'user',
    });
    setEditingId(null);
    setShowForm(false);
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Gestión de Usuarios</h2>
        <button
          className="btn btn-primary"
          onClick={() => {
            setShowForm(!showForm);
            if (showForm) handleCancel();
          }}
        >
          {showForm ? 'Cancelar' : 'Crear Nuevo Usuario'}
        </button>
      </div>

      {showForm && (
        <div className="card mb-4">
          <div className="card-header bg-primary text-white">
            <h5 className="mb-0">
              {editingId ? 'Editar Usuario' : 'Crear Usuario'}
            </h5>
          </div>
          <div className="card-body">
            <form onSubmit={handleSubmit}>
              <div className="row">
                <div className="col-md-6 mb-3">
                  <label htmlFor="username" className="form-label">
                    Nombre de Usuario *
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    id="username"
                    name="username"
                    value={formData.username}
                    onChange={handleInputChange}
                    disabled={editingId !== null}
                  />
                </div>
                <div className="col-md-6 mb-3">
                  <label htmlFor="nombre_completo" className="form-label">
                    Nombre Completo *
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    id="nombre_completo"
                    name="nombre_completo"
                    value={formData.nombre_completo}
                    onChange={handleInputChange}
                  />
                </div>
              </div>

              <div className="row">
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
                <div className="col-md-6 mb-3">
                  <label htmlFor="rol" className="form-label">
                    Rol
                  </label>
                  <select
                    className="form-select"
                    id="rol"
                    name="rol"
                    value={formData.rol}
                    onChange={handleInputChange}
                  >
                    <option value="user">Usuario</option>
                    <option value="admin">Administrador</option>
                  </select>
                </div>
              </div>

              <div className="mb-3">
                <label htmlFor="password" className="form-label">
                  Contraseña {editingId ? '(dejar en blanco para no cambiar)' : '*'}
                </label>
                <input
                  type="password"
                  className="form-control"
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                />
              </div>

              <div className="d-flex gap-2">
                <button type="submit" className="btn btn-primary">
                  {editingId ? 'Actualizar' : 'Crear'}
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={handleCancel}
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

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
                <th>Usuario</th>
                <th>Nombre Completo</th>
                <th>Email</th>
                <th>Rol</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {usuarios.length === 0 ? (
                <tr>
                  <td colSpan="5" className="text-center text-muted">
                    No hay usuarios registrados
                  </td>
                </tr>
              ) : (
                usuarios.map(usuario => (
                  <tr key={usuario.id}>
                    <td>{usuario.username}</td>
                    <td>{usuario.nombre_completo}</td>
                    <td>{usuario.email || '-'}</td>
                    <td>
                      <span
                        className={`badge ${
                          usuario.rol === 'admin'
                            ? 'bg-danger'
                            : 'bg-secondary'
                        }`}
                      >
                        {usuario.rol}
                      </span>
                    </td>
                    <td>
                      <button
                        className="btn btn-sm btn-warning me-2"
                        onClick={() => handleEdit(usuario)}
                      >
                        Editar
                      </button>
                      <button
                        className="btn btn-sm btn-danger"
                        onClick={() => handleDelete(usuario.id)}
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

export default Usuarios;

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../useAuth';
import Usuarios from './Usuarios';
import Empresas from './Empresas';
import Ubicaciones from './Ubicaciones';
import Responsables from './Responsables';
import Equipos from './Equipos';

const Dashboard = () => {
  const navigate = useNavigate();
  const { user, logout, addAlert } = useAuth();
  const [activeTab, setActiveTab] = useState('empresas');

  const handleLogout = () => {
    logout();
    addAlert('Sesión cerrada correctamente.', 'info');
    navigate('/login');
  };

  return (
    <div>
      {/* Navbar */}
      <nav className="navbar navbar-expand-lg navbar-dark bg-dark">
        <div className="container-fluid">
          <span className="navbar-brand mb-0 h1">Sistema de Gestión</span>
          <button
            className="navbar-toggler"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#navbarNav"
          >
            <span className="navbar-toggler-icon"></span>
          </button>
          <div className="collapse navbar-collapse" id="navbarNav">
            <ul className="navbar-nav ms-auto">
              <li className="nav-item">
                <span className="nav-link">
                  Bienvenido, {user?.nombre_completo || user?.username}
                </span>
              </li>
              <li className="nav-item">
                <span className="nav-link">
                  Rol: <strong>{user?.rol}</strong>
                </span>
              </li>
              <li className="nav-item">
                <button
                  className="btn btn-outline-light nav-link"
                  onClick={handleLogout}
                >
                  Cerrar Sesión
                </button>
              </li>
            </ul>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="container-fluid mt-4">
        <div className="row">
          {/* Sidebar */}
          <div className="col-md-2">
            <div className="list-group">
              <button
                className={`list-group-item list-group-item-action ${
                  activeTab === 'empresas' ? 'active' : ''
                }`}
                onClick={() => setActiveTab('empresas')}
              >
                Empresas
              </button>
              <button
                className={`list-group-item list-group-item-action ${
                  activeTab === 'ubicaciones' ? 'active' : ''
                }`}
                onClick={() => setActiveTab('ubicaciones')}
              >
                Ubicaciones
              </button>
              <button
                className={`list-group-item list-group-item-action ${
                  activeTab === 'responsables' ? 'active' : ''
                }`}
                onClick={() => setActiveTab('responsables')}
              >
                Responsables
              </button>
              <button
                className={`list-group-item list-group-item-action ${
                  activeTab === 'equipos' ? 'active' : ''
                }`}
                onClick={() => setActiveTab('equipos')}
              >
                Equipos
              </button>
              {user?.rol === 'admin' && (
                <button
                  className={`list-group-item list-group-item-action ${
                    activeTab === 'usuarios' ? 'active' : ''
                  }`}
                  onClick={() => setActiveTab('usuarios')}
                >
                  Usuarios
                </button>
              )}
            </div>
          </div>

          {/* Content Area */}
          <div className="col-md-10">
            {activeTab === 'usuarios' && user?.rol === 'admin' && <Usuarios />}
            {activeTab === 'empresas' && <Empresas />}
            {activeTab === 'ubicaciones' && <Ubicaciones />}
            {activeTab === 'responsables' && <Responsables />}
            {activeTab === 'equipos' && <Equipos />}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

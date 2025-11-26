import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import ReCAPTCHA from 'react-google-recaptcha';
import { loginUsuario, ServiceAPIError } from '../apiClient';
import { useAuth } from '../useAuth';

const Login = () => {
  const navigate = useNavigate();
  const { login, isLoggedIn, addAlert } = useAuth();
  
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [recaptchaToken, setRecaptchaToken] = useState('');
  const [loading, setLoading] = useState(false);
  const recaptchaRef = useRef(null);

  // Redirigir si ya está autenticado
  useEffect(() => {
    if (isLoggedIn) {
      navigate('/dashboard');
    }
  }, [isLoggedIn, navigate]);

  const handleRecaptchaChange = (token) => {
    setRecaptchaToken(token);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!username.trim() || !password.trim()) {
      addAlert('Usuario y contraseña son obligatorios.', 'danger');
      return;
    }

    if (!recaptchaToken) {
      addAlert('No se pudo verificar reCAPTCHA. Inténtalo de nuevo.', 'danger');
      return;
    }

    setLoading(true);
    try {
      const userData = await loginUsuario(username, password);
      login(userData);
      addAlert(
        `Bienvenido, ${userData.nombre_completo || username}`,
        'success'
      );
      navigate('/dashboard');
    } catch (error) {
      if (error instanceof ServiceAPIError) {
        addAlert(error.message, 'danger');
      } else {
        addAlert('Error inesperado. Intenta de nuevo.', 'danger');
      }
      // Reset reCAPTCHA
      if (recaptchaRef.current) {
        recaptchaRef.current.reset();
      }
      setRecaptchaToken('');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <h1>🔐 Iniciar Sesión</h1>
        </div>
        
        <div className="login-body">
          <form onSubmit={handleSubmit}>
            <div className="login-form-group">
              <label htmlFor="username">Usuario</label>
              <input
                type="text"
                id="username"
                className="form-control"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="admin"
                disabled={loading}
              />
            </div>

            <div className="login-form-group">
              <label htmlFor="password">Contraseña</label>
              <input
                type="password"
                id="password"
                className="form-control"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                disabled={loading}
              />
            </div>

            <div className="recaptcha-wrapper">
              <ReCAPTCHA
                ref={recaptchaRef}
                sitekey={import.meta.env.VITE_RECAPTCHA_SITE_KEY || ''}
                onChange={handleRecaptchaChange}
              />
            </div>

            <button
              type="submit"
              className="btn login-button"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span
                    className="spinner-border spinner-border-sm me-2"
                    role="status"
                    aria-hidden="true"
                  ></span>
                  Iniciando sesión...
                </>
              ) : (
                '✓ Iniciar Sesión'
              )}
            </button>
          </form>

          <div className="login-divider">
          </div>

          <div className="login-footer">
            <p style={{ marginBottom: '10px', color: '#666', fontSize: '14px' }}>
              ¿Olvidaste tu contraseña?
            </p>
            <a href="/forgot-password">
              Recuperar contraseña
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;

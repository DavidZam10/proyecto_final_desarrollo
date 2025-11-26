import { useState, useEffect, useRef } from 'react';
import { AuthContext } from './AuthContextDef';
import { setAuth, clearAuth } from './apiClient';

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [alerts, setAlerts] = useState([]);
  const alertIdRef = useRef(0);

  // Cargar usuario desde localStorage al iniciar
  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        const userData = JSON.parse(storedUser);
        setUser(userData);
        setAuth(userData);
      } catch (error) {
        console.error('Error cargando usuario:', error);
        localStorage.removeItem('user');
      }
    }
    setLoading(false);
  }, []);

  const login = (userData) => {
    setUser(userData);
    localStorage.setItem('user', JSON.stringify(userData));
    setAuth(userData);
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('user');
    clearAuth();
  };

  const addAlert = (message, type = 'info') => {
    alertIdRef.current += 1;
    const id = alertIdRef.current;
    setAlerts(prev => [...prev, { id, message, type }]);
    
    // Auto-remover alerta después de 5 segundos
    setTimeout(() => {
      removeAlert(id);
    }, 5000);
  };

  const removeAlert = (id) => {
    setAlerts(prev => prev.filter(alert => alert.id !== id));
  };

  const value = {
    user,
    loading,
    login,
    logout,
    isLoggedIn: !!user,
    isAdmin: user?.rol === 'admin',
    alerts,
    addAlert,
    removeAlert,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

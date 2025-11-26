import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:5000';

// Crear instancia de axios con configuración por defecto
const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
});

// Headers de autenticación
let authHeaders = {
  'X-Client': 'react',
};

/**
 * Configura los headers de autenticación con los datos del usuario
 */
export const setAuth = (user) => {
  if (!user) {
    clearAuth();
    return;
  }
  authHeaders = {
    'X-User-Id': String(user.id || ''),
    'X-User-Role': String((user.rol || '').toLowerCase()),
    'X-Client': 'react',
  };
  // Actualizar headers en la instancia de axios
  Object.keys(authHeaders).forEach(key => {
    axiosInstance.defaults.headers.common[key] = authHeaders[key];
  });
};

/**
 * Limpia los headers de autenticación
 */
export const clearAuth = () => {
  authHeaders = {
    'X-Client': 'react',
  };
  ['X-User-Id', 'X-User-Role'].forEach(key => {
    delete axiosInstance.defaults.headers.common[key];
  });
};

export class ServiceAPIError extends Error {
  constructor(message) {
    super(message);
    this.name = 'ServiceAPIError';
  }
}

// ========================
// AUTENTICACIÓN / USUARIOS
// ========================

/**
 * Login de usuario
 */
export const loginUsuario = async (username, password) => {
  try {
    const response = await axiosInstance.post('/api/auth/login', {
      username,
      password,
    });
    return response.data;
  } catch (error) {
    if (error.response?.status === 401) {
      throw new ServiceAPIError('Credenciales inválidas');
    }
    throw new ServiceAPIError(
      `Error en login: ${error.response?.status || error.message}`
    );
  }
};

/**
 * Solicitar reset de contraseña
 */
export const solicitarResetPassword = async (identifier) => {
  try {
    const response = await axiosInstance.post('/api/auth/request-reset', {
      identifier,
    });
    return response.data;
  } catch (error) {
    throw new ServiceAPIError(
      `Error al solicitar reset: ${error.response?.status || error.message}`
    );
  }
};

/**
 * Validar token de reset
 */
export const validarResetToken = async (token) => {
  try {
    const response = await axiosInstance.get('/api/auth/validate-reset-token', {
      params: { token },
    });
    return response.data;
  } catch (error) {
    throw new ServiceAPIError(
      `Token inválido o expirado: ${error.response?.status || error.message}`
    );
  }
};

/**
 * Resetear contraseña
 */
export const resetearPassword = async (token, newPassword) => {
  try {
    const response = await axiosInstance.post('/api/auth/reset-password', {
      token,
      password: newPassword,
    });
    return response.data;
  } catch (error) {
    throw new ServiceAPIError(
      `Error al restablecer contraseña: ${error.response?.status || error.message}`
    );
  }
};

// ==========================
// USUARIOS (CRUD)
// ==========================

export const listarUsuarios = async () => {
  try {
    const response = await axiosInstance.get('/api/usuarios');
    return response.data;
  } catch (error) {
    throw new ServiceAPIError(
      `Error al listar usuarios: ${error.response?.status || error.message}`
    );
  }
};

export const obtenerUsuario = async (uid) => {
  try {
    const response = await axiosInstance.get(`/api/usuarios/${uid}`);
    return response.data;
  } catch (error) {
    throw new ServiceAPIError(
      `Error al obtener usuario: ${error.response?.status || error.message}`
    );
  }
};

export const crearUsuario = async (data) => {
  try {
    const response = await axiosInstance.post('/api/usuarios', data);
    return response.data;
  } catch (error) {
    throw new ServiceAPIError(
      `Error al crear usuario: ${error.response?.status || error.message}`
    );
  }
};

export const actualizarUsuario = async (uid, data) => {
  try {
    const response = await axiosInstance.put(`/api/usuarios/${uid}`, data);
    return response.data;
  } catch (error) {
    throw new ServiceAPIError(
      `Error al actualizar usuario: ${error.response?.status || error.message}`
    );
  }
};

export const eliminarUsuario = async (uid) => {
  try {
    await axiosInstance.delete(`/api/usuarios/${uid}`);
  } catch (error) {
    if (error.response?.status === 404) {
      throw new ServiceAPIError('Usuario no encontrado');
    }
    throw new ServiceAPIError(
      `Error al eliminar usuario: ${error.response?.status || error.message}`
    );
  }
};

// ==========================
// EMPRESAS
// ==========================

export const listarEmpresas = async (q = '') => {
  try {
    const params = {};
    if (q) params.q = q;
    const response = await axiosInstance.get('/api/empresas', { params });
    return response.data;
  } catch (error) {
    throw new ServiceAPIError(
      `Error al listar empresas: ${error.response?.status || error.message}`
    );
  }
};

export const crearEmpresa = async (data) => {
  try {
    const response = await axiosInstance.post('/api/empresas', data);
    return response.data;
  } catch (error) {
    throw new ServiceAPIError(
      `Error al crear empresa: ${error.response?.status || error.message}`
    );
  }
};

export const actualizarEmpresa = async (eid, data) => {
  try {
    const response = await axiosInstance.put(`/api/empresas/${eid}`, data);
    return response.data;
  } catch (error) {
    throw new ServiceAPIError(
      `Error al actualizar empresa: ${error.response?.status || error.message}`
    );
  }
};

export const eliminarEmpresa = async (eid) => {
  try {
    await axiosInstance.delete(`/api/empresas/${eid}`);
  } catch (error) {
    if (error.response?.status === 404) {
      throw new ServiceAPIError('Empresa no encontrada');
    }
    throw new ServiceAPIError(
      `Error al eliminar empresa: ${error.response?.status || error.message}`
    );
  }
};

// ==========================
// UBICACIONES
// ==========================

export const listarUbicaciones = async (q = '') => {
  try {
    const params = {};
    if (q) params.q = q;
    const response = await axiosInstance.get('/api/ubicaciones', { params });
    return response.data;
  } catch (error) {
    throw new ServiceAPIError(
      `Error al listar ubicaciones: ${error.response?.status || error.message}`
    );
  }
};

export const crearUbicacion = async (data) => {
  try {
    const response = await axiosInstance.post('/api/ubicaciones', data);
    return response.data;
  } catch (error) {
    throw new ServiceAPIError(
      `Error al crear ubicación: ${error.response?.status || error.message}`
    );
  }
};

export const actualizarUbicacion = async (uid, data) => {
  try {
    const response = await axiosInstance.put(`/api/ubicaciones/${uid}`, data);
    return response.data;
  } catch (error) {
    throw new ServiceAPIError(
      `Error al actualizar ubicación: ${error.response?.status || error.message}`
    );
  }
};

export const eliminarUbicacion = async (uid) => {
  try {
    await axiosInstance.delete(`/api/ubicaciones/${uid}`);
  } catch (error) {
    if (error.response?.status === 404) {
      throw new ServiceAPIError('Ubicación no encontrada');
    }
    throw new ServiceAPIError(
      `Error al eliminar ubicación: ${error.response?.status || error.message}`
    );
  }
};

// ==========================
// RESPONSABLES DE ENTREGA
// ==========================

export const listarResponsables = async (q = '', documento = '') => {
  try {
    const params = {};
    if (q) params.q = q;
    if (documento) params.documento = documento;
    const response = await axiosInstance.get('/api/responsables-entrega', { params });
    return response.data;
  } catch (error) {
    throw new ServiceAPIError(
      `Error al listar responsables: ${error.response?.status || error.message}`
    );
  }
};

export const obtenerResponsablePorDocumento = async (documento) => {
  try {
    const response = await axiosInstance.get(
      `/api/responsables-entrega/by-documento/${documento}`
    );
    return response.data;
  } catch (error) {
    if (error.response?.status === 404) {
      throw new ServiceAPIError('Responsable no encontrado');
    }
    throw new ServiceAPIError(
      `Error al obtener responsable: ${error.response?.status || error.message}`
    );
  }
};

export const crearResponsable = async (data) => {
  try {
    const response = await axiosInstance.post('/api/responsables-entrega', data);
    return response.data;
  } catch (error) {
    throw new ServiceAPIError(
      `Error al crear responsable: ${error.response?.status || error.message}`
    );
  }
};

export const actualizarResponsable = async (rid, data) => {
  try {
    const response = await axiosInstance.put(`/api/responsables-entrega/${rid}`, data);
    return response.data;
  } catch (error) {
    throw new ServiceAPIError(
      `Error al actualizar responsable: ${error.response?.status || error.message}`
    );
  }
};

export const eliminarResponsable = async (rid) => {
  try {
    await axiosInstance.delete(`/api/responsables-entrega/${rid}`);
  } catch (error) {
    if (error.response?.status === 404) {
      throw new ServiceAPIError('Responsable no encontrado');
    }
    throw new ServiceAPIError(
      `Error al eliminar responsable: ${error.response?.status || error.message}`
    );
  }
};

// ==========================
// EQUIPOS
// ==========================

export const listarEquipos = async (tipo = '', estado = '', texto = '') => {
  try {
    const params = {};
    if (tipo) params.tipo = tipo;
    if (estado) params.estado = estado;
    if (texto) params.q = texto;
    const response = await axiosInstance.get('/api/equipos', { params });
    return response.data;
  } catch (error) {
    throw new ServiceAPIError(
      `Error al listar equipos: ${error.response?.status || error.message}`
    );
  }
};

export const obtenerEquipo = async (eid) => {
  try {
    const response = await axiosInstance.get(`/api/equipos/${eid}`);
    return response.data;
  } catch (error) {
    if (error.response?.status === 404) {
      throw new ServiceAPIError('Equipo no encontrado');
    }
    throw new ServiceAPIError(
      `Error al obtener equipo: ${error.response?.status || error.message}`
    );
  }
};

export const crearEquipo = async (data) => {
  try {
    const response = await axiosInstance.post('/api/equipos', data);
    return response.data;
  } catch (error) {
    throw new ServiceAPIError(
      `Error al crear equipo: ${error.response?.status || error.message}`
    );
  }
};

export const actualizarEquipo = async (eid, data) => {
  try {
    const response = await axiosInstance.put(`/api/equipos/${eid}`, data);
    return response.data;
  } catch (error) {
    throw new ServiceAPIError(
      `Error al actualizar equipo: ${error.response?.status || error.message}`
    );
  }
};

export const eliminarEquipo = async (eid) => {
  try {
    await axiosInstance.delete(`/api/equipos/${eid}`);
  } catch (error) {
    if (error.response?.status === 404) {
      throw new ServiceAPIError('Equipo no encontrado');
    }
    throw new ServiceAPIError(
      `Error al eliminar equipo: ${error.response?.status || error.message}`
    );
  }
};

import { API_CONFIG, API_ENDPOINTS, API_HEADERS, buildApiUrl, handleApiError } from '../config/api';
import { getUnitKerjaDataByYear, getEdcDataByYear } from '../data/mockData';

// Generic API request function
const apiRequest = async (url: string, options: RequestInit = {}) => {
  try {
    const response = await fetch(url, {
      ...options,
      headers: {
        ...API_HEADERS,
        ...options.headers
      }
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    throw handleApiError(error);
  }
};

// Unit Kerja API Services
export const unitKerjaService = {
  getAll: async (year?: number) => {
    const url = buildApiUrl(API_ENDPOINTS.UNIT_KERJA, { year });
    return await apiRequest(url);
  },

  create: async (data: any) => {
    return await apiRequest(API_ENDPOINTS.UNIT_KERJA, {
      method: 'POST',
      body: JSON.stringify(data)
    });
  },

  update: async (id: number, data: any) => {
    const url = buildApiUrl(API_ENDPOINTS.UNIT_KERJA, { id });
    return await apiRequest(url, {
      method: 'PUT',
      body: JSON.stringify(data)
    });
  },

  delete: async (id: number) => {
    const url = buildApiUrl(API_ENDPOINTS.UNIT_KERJA, { id });
    return await apiRequest(url, {
      method: 'DELETE'
    });
  }
};

// EDC API Services
export const edcService = {
  getAll: async (year?: number) => {
    const url = buildApiUrl(API_ENDPOINTS.EDC, { year });
    return await apiRequest(url);
  },

  create: async (data: any) => {
    return await apiRequest(API_ENDPOINTS.EDC, {
      method: 'POST',
      body: JSON.stringify(data)
    });
  },

  update: async (id: number, data: any) => {
    const url = buildApiUrl(API_ENDPOINTS.EDC, { id });
    return await apiRequest(url, {
      method: 'PUT',
      body: JSON.stringify(data)
    });
  },

  delete: async (id: number) => {
    const url = buildApiUrl(API_ENDPOINTS.EDC, { id });
    return await apiRequest(url, {
      method: 'DELETE'
    });
  }
};

// Monthly Summary API Services
export const monthlyService = {
  getSummary: async (year?: number) => {
    const url = buildApiUrl(API_ENDPOINTS.MONTHLY, { year });
    return await apiRequest(url);
  }
};

// Authentication API Services
export const authService = {
  login: async (username: string, password: string) => {
    try {
      const response = await apiRequest(`${API_ENDPOINTS.AUTH}/login`, {
        method: 'POST',
        body: JSON.stringify({ username, password })
      });
      return response;
    } catch (error) {
      // Fallback to mock authentication for demo
      if (username === 'admin' && password === 'admin123') {
        return {
          status: 'success',
          message: 'Login successful',
          data: {
            id: '1',
            username: 'admin',
            role: 'admin',
            token: 'demo-token'
          }
        };
      } else {
        return {
          status: 'error',
          message: 'Invalid username or password'
        };
      }
    }
  },

  logout: async () => {
    try {
      return await apiRequest(`${API_ENDPOINTS.AUTH}/logout`, {
        method: 'POST'
      });
    } catch (error) {
      // Fallback for demo
      return {
        status: 'success',
        message: 'Logout successful'
      };
    }
  },

  verify: async (token: string) => {
    try {
      return await apiRequest(`${API_ENDPOINTS.AUTH}/verify`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
    } catch (error) {
      // Fallback for demo
      if (token === 'demo-token') {
        return {
          status: 'success',
          data: {
            id: '1',
            username: 'admin',
            role: 'admin'
          }
        };
      } else {
        return {
          status: 'error',
          message: 'Invalid token'
        };
      }
    }
  },

  register: async (username: string, password: string, role: string = 'user') => {
    try {
      return await apiRequest(`${API_ENDPOINTS.AUTH}/register`, {
        method: 'POST',
        body: JSON.stringify({ username, password, role })
      });
    } catch (error) {
      return {
        status: 'error',
        message: 'Registration failed'
      };
    }
  }
};
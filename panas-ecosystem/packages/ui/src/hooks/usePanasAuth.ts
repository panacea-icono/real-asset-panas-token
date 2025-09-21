import { useState, useEffect, useCallback } from 'react';
import { User, AuthStatus, LoginCredentials, RegisterData } from '@panas/types';

interface UsePanasAuthReturn {
  user: User | null;
  status: AuthStatus;
  isLoading: boolean;
  error: string | null;
  login: (credentials: LoginCredentials) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => void;
  refreshToken: () => Promise<void>;
  updateProfile: (data: Partial<User>) => Promise<void>;
  changePassword: (oldPassword: string, newPassword: string) => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  verifyEmail: (token: string) => Promise<void>;
  clearError: () => void;
}

export const usePanasAuth = (): UsePanasAuthReturn => {
  const [user, setUser] = useState<User | null>(null);
  const [status, setStatus] = useState<AuthStatus>('unauthenticated');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Inicializar autenticación
  useEffect(() => {
    const initAuth = async () => {
      try {
        const token = localStorage.getItem('panas_token');
        if (token) {
          const response = await fetch('/api/auth/me', {
            headers: {
              'Authorization': `Bearer ${token}`,
            },
          });

          if (response.ok) {
            const userData = await response.json();
            setUser(userData);
            setStatus('authenticated');
          } else {
            localStorage.removeItem('panas_token');
            setStatus('unauthenticated');
          }
        }
      } catch (err) {
        console.error('Error al inicializar autenticación:', err);
        setStatus('unauthenticated');
      }
    };

    initAuth();
  }, []);

  // Login
  const login = useCallback(async (credentials: LoginCredentials) => {
    try {
      setIsLoading(true);
      setError(null);

      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(credentials),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Error al iniciar sesión');
      }

      const data = await response.json();
      const { user: userData, token } = data;

      localStorage.setItem('panas_token', token);
      setUser(userData);
      setStatus('authenticated');
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error al iniciar sesión';
      setError(errorMessage);
      setStatus('error');
      throw new Error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Registro
  const register = useCallback(async (data: RegisterData) => {
    try {
      setIsLoading(true);
      setError(null);

      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Error al registrarse');
      }

      const responseData = await response.json();
      const { user: userData, token } = responseData;

      localStorage.setItem('panas_token', token);
      setUser(userData);
      setStatus('authenticated');
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error al registrarse';
      setError(errorMessage);
      setStatus('error');
      throw new Error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Logout
  const logout = useCallback(() => {
    localStorage.removeItem('panas_token');
    setUser(null);
    setStatus('unauthenticated');
    setError(null);
  }, []);

  // Refrescar token
  const refreshToken = useCallback(async () => {
    try {
      const token = localStorage.getItem('panas_token');
      if (!token) return;

      const response = await fetch('/api/auth/refresh', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        localStorage.setItem('panas_token', data.token);
      } else {
        logout();
      }
    } catch (err) {
      console.error('Error al refrescar token:', err);
      logout();
    }
  }, [logout]);

  // Actualizar perfil
  const updateProfile = useCallback(async (data: Partial<User>) => {
    if (!user) throw new Error('Usuario no autenticado');

    try {
      setIsLoading(true);
      setError(null);

      const token = localStorage.getItem('panas_token');
      const response = await fetch('/api/auth/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Error al actualizar perfil');
      }

      const updatedUser = await response.json();
      setUser(updatedUser);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error al actualizar perfil';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  // Cambiar contraseña
  const changePassword = useCallback(async (oldPassword: string, newPassword: string) => {
    if (!user) throw new Error('Usuario no autenticado');

    try {
      setIsLoading(true);
      setError(null);

      const token = localStorage.getItem('panas_token');
      const response = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ oldPassword, newPassword }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Error al cambiar contraseña');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error al cambiar contraseña';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  // Resetear contraseña
  const resetPassword = useCallback(async (email: string) => {
    try {
      setIsLoading(true);
      setError(null);

      const response = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Error al resetear contraseña');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error al resetear contraseña';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Verificar email
  const verifyEmail = useCallback(async (token: string) => {
    try {
      setIsLoading(true);
      setError(null);

      const response = await fetch('/api/auth/verify-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ token }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Error al verificar email');
      }

      // Actualizar estado del usuario
      if (user) {
        setUser({ ...user, emailVerified: true });
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error al verificar email';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  // Limpiar error
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    user,
    status,
    isLoading,
    error,
    login,
    register,
    logout,
    refreshToken,
    updateProfile,
    changePassword,
    resetPassword,
    verifyEmail,
    clearError,
  };
};

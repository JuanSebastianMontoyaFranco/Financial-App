import { createContext, useMemo, useState, useEffect, useCallback } from 'react';
import PropTypes from 'prop-types';
import { apiRequest, persistToken, getStoredToken } from 'services/apiClient';
import Loader from 'ui-component/Loader';

export const AuthContext = createContext({
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,
  login: async () => {},
  logout: () => {},
  refreshProfile: async () => {},
  updateUser: () => {}
});

export default function AuthProvider({ children }) {
  const [token, setToken] = useState(() => getStoredToken());
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState({ isLoading: Boolean(token), error: null });

  useEffect(() => {
    let active = true;

    async function fetchProfile() {
      if (!token) {
        setUser(null);
        setStatus({ isLoading: false, error: null });
        return;
      }

      setStatus((prev) => ({ ...prev, isLoading: true }));

      try {
        const profile = await apiRequest('/users/me', { token });
        if (!active) return;
        setUser(profile);
        setStatus({ isLoading: false, error: null });
      } catch (error) {
        console.error(error);
        persistToken(null);
        if (!active) return;
        setUser(null);
        setToken(null);
        setStatus({ isLoading: false, error: error.message ?? 'Error al cargar el perfil' });
      }
    }

    fetchProfile();

    return () => {
      active = false;
    };
  }, [token]);

  const login = async (credentials, options = {}) => {
    const response = await apiRequest('/auth/login', {
      method: 'POST',
      body: credentials,
      skipAuth: true
    });
    persistToken(response.token, options.remember ?? true);
    setToken(response.token);
    setUser(response.user);
    setStatus({ isLoading: false, error: null });
    return response.user;
  };

  const refreshProfile = useCallback(async () => {
    if (!token) return;
    try {
      const profile = await apiRequest('/users/me', { token });
      setUser(profile);
    } catch (error) {
      console.error(error);
    }
  }, [token]);

  const updateUser = useCallback((nextUser) => {
    setUser((current) => {
      if (!nextUser) return current;
      return { ...current, ...nextUser };
    });
  }, []);

  const logout = () => {
    persistToken(null);
    setUser(null);
    setToken(null);
    setStatus({ isLoading: false, error: null });
  };

  const value = useMemo(
    () => ({
      user,
      token,
      error: status.error,
      isLoading: status.isLoading,
      isAuthenticated: Boolean(user && token),
      login,
      logout,
      refreshProfile,
      updateUser
    }),
    [user, token, status.error, status.isLoading, refreshProfile, updateUser]
  );

  return (
    <AuthContext.Provider value={value}>
      {status.isLoading && <Loader />}
      {children}
    </AuthContext.Provider>
  );
}

AuthProvider.propTypes = {
  children: PropTypes.node
};

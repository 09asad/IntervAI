import { createContext, useContext, useState, useEffect } from 'react';
import API from '../utils/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Restore session on page refresh
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const response = await API.get('/auth/me');

        setUser(response.data.user);

      } catch (error) {
        setUser(null);

        if (error.response?.status !== 401) {
          console.error('Authentication check failed:', error);
        }

      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  // Login
  const login = async (formData) => {
    const response = await API.post('/login', formData);

    setUser(response.data.user);

    return response.data.user;
  };

  // Logout
  const logout = async () => {
    await API.post('/logout');

    setUser(null);
    localStorage.removeItem('user');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  return useContext(AuthContext);
};
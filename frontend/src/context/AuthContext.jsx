import { createContext, useContext, useEffect, useState } from 'react';
import API from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('user');
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const [loading, setLoading] = useState(false);

  const register = async (formData) => {
    setLoading(true);
    try {
      const { data } = await API.post('/auth/register', formData);
      localStorage.setItem('user', JSON.stringify(data));
      setUser(data);
      return { success: true };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Registration failed',
      };
    } finally {
      setLoading(false);
    }
  };

  const login = async (formData) => {
    setLoading(true);
    try {
      const { data } = await API.post('/auth/login', formData);
      localStorage.setItem('user', JSON.stringify(data));
      setUser(data);
      return { success: true };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Login failed',
      };
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('user');
    setUser(null);
  };

  const getMe = async (tokenToUse) => {
    if (!tokenToUse) return;

    try {
      const { data } = await API.get('/auth/me', {
        headers: {
          Authorization: `Bearer ${tokenToUse}`,
        },
      });

      const currentStored = localStorage.getItem('user');
      const parsedStored = currentStored ? JSON.parse(currentStored) : null;

      const updatedUser = {
        ...data,
        token: tokenToUse,
      };

      // only update the current session if the token belongs to the same stored user session
      // or if there is no stored user yet
      if (!parsedStored || parsedStored.token === tokenToUse) {
        setUser(updatedUser);
        localStorage.setItem('user', JSON.stringify(updatedUser));
      }
    } catch (error) {
      console.error('Failed to fetch user info');
      logout();
    }
  };

  const updateUserLocally = (updatedFields) => {
    setUser((prev) => {
      if (!prev) return prev;
      const updatedUser = { ...prev, ...updatedFields };
      localStorage.setItem('user', JSON.stringify(updatedUser));
      return updatedUser;
    });
  };

  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    if (!savedUser) return;

    const parsedUser = JSON.parse(savedUser);
    if (parsedUser?.token) {
      getMe(parsedUser.token);
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        register,
        login,
        logout,
        updateUserLocally,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
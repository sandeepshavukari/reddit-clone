import React, { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import type { User } from '../types';
import { authService } from '../services/authService';

interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (email: string, password: string) => Promise<boolean>;
  register: (username: string, email: string, password: string) => Promise<boolean>;
  logout: () => void;
  isAuthenticated: boolean;
  loading: boolean;
  updateUser: (updates: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedTokenRaw = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');

    // validate/sanitize token before using it
    const sanitized = authService.sanitizeToken(savedTokenRaw ?? undefined);

    if (sanitized && savedUser) {
      setToken(sanitized);
      try {
        const parsed = JSON.parse(savedUser);
        // ensure avatarUrl is preserved if present
        setUser({ ...parsed, avatarUrl: parsed.avatarUrl ?? null });
      } catch (e) {
        // invalid user JSON, clear it
        localStorage.removeItem('user');
        setUser(null);
      }
      // ensure stored token is the sanitized version
      localStorage.setItem('token', sanitized);
    } else {
      // clear any malformed tokens/users
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      setToken(null);
      setUser(null);
    }

    setLoading(false);
  }, []);

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      const response = await authService.login(email, password);
       console.log('Login response:', response);
      const sanitized = authService.sanitizeToken(response.token);
      console.log('Sanitized token:', sanitized);

      if (!sanitized) {
        console.error('Token is invalid or empty');
        return false;
      }

      setToken(sanitized);

      const newUser: User = {
        id: String(response.id ?? ''),
        username: response.username ?? '',
        email: response.email ?? '',
        avatarUrl: response.avatarUrl ?? null,
        createdAt: undefined,
        karma: response.karma ?? 0,
      };
      console.log('Created user object:', newUser);

      setUser(newUser);

      if (sanitized) {
        localStorage.setItem('token', sanitized);
      }
      localStorage.setItem('user', JSON.stringify(newUser));
      console.log('Login successful, state and storage updated');
      
      return true;
    } catch (error) {
      console.error('Login failed with error:', error);
      if (error instanceof Error) {
        console.error('Error message:', error.message);
        console.error('Error stack:', error.stack);
      }
      return false;
    }
  };

  const register = async (username: string, email: string, password: string): Promise<boolean> => {
    try {
      const response = await authService.register(username, email, password);
      console.log('Register response:', response);
      const sanitized = authService.sanitizeToken(response.token);
      console.log('Sanitized token:', sanitized);

      if (!sanitized) {
        console.error('Token is invalid or empty');
        return false;
      }

      setToken(sanitized);

      const newUser: User = {
        id: String(response.id ?? ''),
        username: response.username ?? username,
        email: response.email ?? email,
        avatarUrl: response.avatarUrl ?? null,
        createdAt: undefined,
        karma: response.karma ?? 0,
      };
      console.log('Created user object:', newUser);

      setUser(newUser);

      if (sanitized) {
        localStorage.setItem('token', sanitized);
      }
      localStorage.setItem('user', JSON.stringify(newUser));
      console.log('Register successful, state and storage updated');
      
      return true;
    } catch (error) {
      console.error('Registration failed with error:', error);
      if (error instanceof Error) {
        console.error('Error message:', error.message);
        console.error('Error stack:', error.stack);
      }
      return false;
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  };

  const updateUser = (updates: Partial<User>) => {
    if (user) {
      const updatedUser = { ...user, ...updates };
      setUser(updatedUser);
      localStorage.setItem('user', JSON.stringify(updatedUser));
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        login,
        register,
        logout,
        updateUser,
        isAuthenticated: !!user,
        loading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
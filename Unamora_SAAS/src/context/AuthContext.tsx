import React, { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import { api } from '../services/api';

interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phoneNumber?: string;
  role: string;
  roles?: string[];
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: any) => Promise<void>;
  logout: () => Promise<void>;
  updateUser: (user: User) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('authToken');
    const storedUser = localStorage.getItem('user');

    if (token && storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser) as User;
        const normalizedRole = (parsedUser.roles?.[0] || parsedUser.role || 'Client').replace('Tradesman', 'Tradesperson');
        setUser({ ...parsedUser, role: normalizedRole, roles: parsedUser.roles || [normalizedRole] });
      } catch {
        localStorage.removeItem('authToken');
        localStorage.removeItem('user');
      }
    }

    setIsLoading(false);
  }, []);

  const persistUser = (nextUser: User) => {
    const normalizedRole = (nextUser.roles?.[0] || nextUser.role || 'Client').replace('Tradesman', 'Tradesperson');
    const persistedUser = {
      ...nextUser,
      role: normalizedRole,
      roles: (nextUser.roles && nextUser.roles.length > 0 ? nextUser.roles : [normalizedRole]).map((value) => value.replace('Tradesman', 'Tradesperson')),
    };
    setUser(persistedUser);
    localStorage.setItem('user', JSON.stringify(persistedUser));
  };

  const login = async (email: string, password: string) => {
    const response = await api.login({ email, password });
    persistUser({
      ...response.user,
      role: response.user.roles?.[0] || response.user.role || 'Client',
      roles: response.user.roles || [response.user.role || 'Client'],
    });
  };

  const register = async (data: any) => {
    const response = await api.register(data);
    persistUser({
      ...response.user,
      role: response.user.roles?.[0] || response.user.role || data.role,
      roles: response.user.roles || [data.role || 'Client'],
    });
  };

  const logout = async () => {
    await api.logout();
    setUser(null);
    localStorage.removeItem('user');
    localStorage.removeItem('authToken');
    localStorage.removeItem('refreshToken');
  };

  const updateUser = (updatedUser: User) => {
    persistUser(updatedUser);
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, isLoading, login, register, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

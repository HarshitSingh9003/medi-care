import React, { createContext, useContext, useState, ReactNode } from 'react';
import { User, UserRole } from '../types';

interface AuthContextType {
  user: User | null;
  login: (role: UserRole) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);

  const login = (role: UserRole) => {
    // Simulating login with mock users
    const mockUsers: Record<UserRole, User> = {
      nurse: { id: 'u1', name: 'Sarah Nurse', email: 'sarah@qtc.org', role: 'nurse' },
      doctor: { id: 'u2', name: 'Dr. House', email: 'house@qtc.org', role: 'doctor' },
      admin: { id: 'u3', name: 'Admin Alice', email: 'alice@qtc.org', role: 'admin' },
    };
    setUser(mockUsers[role]);
  };

  const logout = () => {
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
};
import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, Student } from '../types/campus';
import { getCurrentUser, loginUser, registerUser, removeStoredToken, getStudents } from '../services/api';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  activeStudent: Student | null;
  login: (e: string, p: string) => Promise<void>;
  register: (data: { email: string; name: string; password: string; role?: 'student' | 'admin' }) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
  setActiveStudent: (student: Student | null) => void;
  reloadActiveStudent: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [activeStudent, setActiveStudent] = useState<Student | null>(null);
  const [loading, setLoading] = useState(true);

  const reloadActiveStudent = async () => {
    try {
      const all = await getStudents();
      if (all && all.length > 0) {
        // If current user is student, match by email or name, else pick first student
        if (user && user.role === 'student') {
          const match = all.find((s) => s.email === user.email || s.firstName.toLowerCase() === user.name.split(' ')[0].toLowerCase());
          setActiveStudent(match || all[0]);
        } else {
          setActiveStudent((prev) => (prev ? all.find((s) => s.id === prev.id) || all[0] : all[0]));
        }
      }
    } catch (e) {
      console.warn('Could not load active student record:', e);
    }
  };

  const refreshUser = async () => {
    try {
      const current = await getCurrentUser();
      setUser(current);
      await reloadActiveStudent();
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshUser();
  }, []);

  const login = async (email: string, pass: string) => {
    const res = await loginUser(email, pass);
    setUser(res.user);
    await reloadActiveStudent();
  };

  const register = async (data: { email: string; name: string; password: string; role?: 'student' | 'admin' }) => {
    const res = await registerUser(data);
    setUser(res.user);
    await reloadActiveStudent();
  };

  const logout = () => {
    removeStoredToken();
    setUser(null);
  };

  const isAdmin = user?.role === 'admin';

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isAdmin,
        activeStudent,
        login,
        register,
        logout,
        refreshUser,
        setActiveStudent,
        reloadActiveStudent,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};

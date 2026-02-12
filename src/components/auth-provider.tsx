'use client';

import { useAuth, type AuthContextType } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import { useState, useEffect, type ReactNode } from 'react';

const ADMIN_EMAILS = ['awantisrujana@gmail.com', 'shashank@gmail.com', 'siddharthaawanti9@gmail.com'];

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    try {
      const storedUser = localStorage.getItem('xtasy_user_email');
      if (storedUser) {
        setUser(storedUser);
        setIsAdmin(ADMIN_EMAILS.includes(storedUser));
      }
    } catch (error) {
      console.error('Could not access localStorage', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const login = (email: string) => {
    setUser(email);
    setIsAdmin(ADMIN_EMAILS.includes(email));
    try {
      localStorage.setItem('xtasy_user_email', email);
    } catch (error) {
      console.error('Could not access localStorage', error);
    }
    router.push('/');
  };

  const logout = () => {
    setUser(null);
    setIsAdmin(false);
    try {
      localStorage.removeItem('xtasy_user_email');
    } catch (error) {
      console.error('Could not access localStorage', error);
    }
    router.push('/login');
  };

  const value: AuthContextType = { user, isAdmin, isLoading, login, logout };

  return <useAuth.Provider value={value}>{children}</useAuth.Provider>;
};

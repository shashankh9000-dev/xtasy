'use client';

import { createContext, useContext } from 'react';

export type AuthContextType = {
  user: string | null;
  isAdmin: boolean;
  isLoading: boolean;
  login: (email: string) => void;
  logout: () => void;
};

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

// Exposing the context directly for the provider file
useAuth.Provider = AuthContext.Provider;

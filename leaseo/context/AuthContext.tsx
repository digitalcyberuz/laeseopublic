import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '../types';

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<User | null>;
  logout: () => void;
  isAuthenticated: boolean;
  isBackendOnline: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isBackendOnline, setIsBackendOnline] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem('leaseo_user');
    const token = localStorage.getItem('leaseo_token');
    
    if (storedUser && token) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (e) {
        logout();
      }
    }
  }, []);

  const login = async (email: string, password: string): Promise<User | null> => {
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({ email, password }),
      });

      // Handle cases where the response is not JSON or empty
      const contentType = response.headers.get('content-type');
      let data: any = {};
      
      if (contentType && contentType.includes('application/json')) {
        try {
          data = await response.json();
        } catch (e) {
          throw new Error('Server returned an invalid JSON response.');
        }
      } else {
        const text = await response.text();
        if (!response.ok) {
          throw new Error(text || `Server Error: ${response.status}`);
        }
        throw new Error('Server did not return a JSON response.');
      }

      if (!response.ok) {
        throw new Error(data.error || 'Authentication failed');
      }

      const loggedInUser: User = {
        id: data.user.id,
        email: data.user.email,
        role: data.user.role,
        fullName: data.user.fullName,
        isActive: true
      };

      setUser(loggedInUser);
      localStorage.setItem('leaseo_user', JSON.stringify(loggedInUser));
      localStorage.setItem('leaseo_token', data.token);
      setIsBackendOnline(true);
      return loggedInUser;
    } catch (err: any) {
      // Improve diagnostics for the "Unexpected end of input" / fetch failure scenarios
      if (err.message.includes('Failed to fetch')) {
        setIsBackendOnline(false);
        throw new Error('The Leaseo API is currently unreachable. Ensure the backend server is running on port 5000.');
      }
      if (err.message.includes('Unexpected end of JSON input')) {
        throw new Error('Server connection was interrupted or returned an empty response.');
      }
      throw err;
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('leaseo_user');
    localStorage.removeItem('leaseo_token');
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, isAuthenticated: !!user, isBackendOnline }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
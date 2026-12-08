/**
 * Authentication context for master password management
 */

import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  vaultExists, 
  verifyMasterPassword, 
  initializeVault, 
  loadVault,
  clearVault 
} from '../utils/vaultStorage';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [masterPassword, setMasterPassword] = useState('');
  const [vault, setVault] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hasVault, setHasVault] = useState(false);

  // Check if vault exists on component mount
  useEffect(() => {
    setHasVault(vaultExists());
    setIsLoading(false);
  }, []);

  // Initialize new vault with master password
  const setupMasterPassword = async (password) => {
    try {
      setIsLoading(true);
      const success = await initializeVault(password);
      
      if (success) {
        setMasterPassword(password);
        setIsAuthenticated(true);
        setVault([]);
        setHasVault(true);
        return { success: true };
      } else {
        return { success: false, error: 'Failed to initialize vault' };
      }
    } catch (error) {
      console.error('Setup master password error:', error);
      return { success: false, error: error.message || 'Failed to setup master password' };
    } finally {
      setIsLoading(false);
    }
  };

  // Login with master password
  const login = async (password) => {
    try {
      setIsLoading(true);
      
      // Verify master password
      const isValid = await verifyMasterPassword(password);
      if (!isValid) {
        return { success: false, error: 'Invalid master password' };
      }

      // Load vault
      const vaultData = await loadVault(password);
      
      setMasterPassword(password);
      setIsAuthenticated(true);
      setVault(vaultData);
      
      return { success: true };
    } catch (error) {
      console.error('Login error:', error);
      return { success: false, error: error.message || 'Failed to login' };
    } finally {
      setIsLoading(false);
    }
  };

  // Logout and clear sensitive data
  const logout = () => {
    setIsAuthenticated(false);
    setMasterPassword('');
    setVault([]);
    
    // Clear clipboard timeouts
    import('../utils/clipboard').then(({ clearAllClipboardTimeouts }) => {
      clearAllClipboardTimeouts();
    });
  };

  // Update vault data
  const updateVault = (newVault) => {
    setVault(newVault);
  };

  // Reset vault (delete all data)
  const resetVault = () => {
    clearVault();
    setHasVault(false);
    setIsAuthenticated(false);
    setMasterPassword('');
    setVault([]);
  };

  // Auto-logout after period of inactivity
  useEffect(() => {
    if (!isAuthenticated) return;

    let inactivityTimer;
    const INACTIVITY_TIMEOUT = 15 * 60 * 1000; // 15 minutes

    const resetTimer = () => {
      clearTimeout(inactivityTimer);
      inactivityTimer = setTimeout(logout, INACTIVITY_TIMEOUT);
    };

    const handleActivity = () => {
      resetTimer();
    };

    // Listen for user activity
    const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart', 'click'];
    events.forEach(event => {
      document.addEventListener(event, handleActivity, true);
    });

    // Start the timer
    resetTimer();

    return () => {
      clearTimeout(inactivityTimer);
      events.forEach(event => {
        document.removeEventListener(event, handleActivity, true);
      });
    };
  }, [isAuthenticated]);

  const value = {
    isAuthenticated,
    masterPassword,
    vault,
    isLoading,
    hasVault,
    setupMasterPassword,
    login,
    logout,
    updateVault,
    resetVault
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
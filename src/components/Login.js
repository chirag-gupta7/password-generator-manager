/**
 * Login screen for master password authentication
 */

import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import '../styles/Login.css';

const Login = () => {
  const { login, hasVault, setupMasterPassword, isLoading } = useAuth();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [isSetup, setIsSetup] = useState(!hasVault);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!password.trim()) {
      setError('Password is required');
      return;
    }

    if (isSetup) {
      // Setting up new master password
      if (password !== confirmPassword) {
        setError('Passwords do not match');
        return;
      }

      if (password.length < 8) {
        setError('Master password must be at least 8 characters long');
        return;
      }

      const result = await setupMasterPassword(password);
      if (!result.success) {
        setError(result.error || 'Failed to setup master password');
      }
    } else {
      // Logging in with existing master password
      const result = await login(password);
      if (!result.success) {
        setError(result.error || 'Invalid master password');
      }
    }
  };

  const toggleMode = () => {
    setIsSetup(!isSetup);
    setPassword('');
    setConfirmPassword('');
    setError('');
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <h1>🔐 Password Manager</h1>
          <p className="login-subtitle">
            {isSetup 
              ? 'Create your master password to secure your vault'
              : 'Enter your master password to access your vault'
            }
          </p>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          {error && (
            <div className="error-message">
              {error}
            </div>
          )}

          <div className="form-group">
            <label htmlFor="password" className="form-label">
              {isSetup ? 'Create Master Password' : 'Master Password'}
            </label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="form-input"
              placeholder={isSetup ? 'Create a strong master password' : 'Enter your master password'}
              required
              autoComplete={isSetup ? 'new-password' : 'current-password'}
            />
          </div>

          {isSetup && (
            <div className="form-group">
              <label htmlFor="confirmPassword" className="form-label">
                Confirm Master Password
              </label>
              <input
                type="password"
                id="confirmPassword"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="form-input"
                placeholder="Confirm your master password"
                required
                autoComplete="new-password"
              />
            </div>
          )}

          <button
            type="submit"
            className="login-btn"
            disabled={isLoading}
          >
            {isLoading 
              ? 'Please wait...' 
              : isSetup 
                ? 'Create Vault' 
                : 'Unlock Vault'
            }
          </button>
        </form>

        {hasVault && (
          <div className="login-footer">
            <button
              type="button"
              onClick={toggleMode}
              className="toggle-mode-btn"
            >
              {isSetup ? 'Already have a vault? Sign in' : 'Create new vault'}
            </button>
          </div>
        )}

        <div className="security-notice">
          <p>🔒 Your passwords are encrypted and stored locally on your device.</p>
          <p>We never see or store your master password or vault data.</p>
        </div>
      </div>
    </div>
  );
};

export default Login;
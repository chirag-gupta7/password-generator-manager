/**
 * Modal for saving passwords to vault
 */

import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { createPasswordEntry, addPasswordEntry } from '../utils/vaultStorage';
import { generatePassword } from '../utils/passwordGenerator';
import '../styles/SavePasswordModal.css';

const SavePasswordModal = ({ password, onClose, onSave }) => {
  const { vault, updateVault, masterPassword } = useAuth();
  const [formData, setFormData] = useState({
    siteName: '',
    username: '',
    password: password,
    notes: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [autoGenerate, setAutoGenerate] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    setError('');
  };

  const handleAutoGenerateToggle = (e) => {
    setAutoGenerate(e.target.checked);
    if (e.target.checked) {
      // Generate a new password with default options
      const newPassword = generatePassword({
        length: 16,
        includeLowercase: true,
        includeUppercase: true,
        includeNumbers: true,
        includeSymbols: true
      });
      setFormData(prev => ({
        ...prev,
        password: newPassword
      }));
    }
  };

  const handleGenerateNew = () => {
    const newPassword = generatePassword({
      length: 16,
      includeLowercase: true,
      includeUppercase: true,
      includeNumbers: true,
      includeSymbols: true
    });
    setFormData(prev => ({
      ...prev,
      password: newPassword
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.siteName.trim()) {
      setError('Site name is required');
      return;
    }
    
    if (!formData.password.trim()) {
      setError('Password is required');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const entry = createPasswordEntry(
        formData.siteName.trim(),
        formData.username.trim(),
        formData.password,
        formData.notes.trim()
      );

      const updatedVault = await addPasswordEntry(vault, entry, masterPassword);
      updateVault(updatedVault);
      onSave();
    } catch (error) {
      console.error('Error saving password:', error);
      setError('Failed to save password. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div className="modal-backdrop" onClick={handleBackdropClick}>
      <div className="modal-content">
        <div className="modal-header">
          <h3>Save Password</h3>
          <button 
            onClick={onClose} 
            className="close-btn"
            aria-label="Close modal"
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="save-form">
          {error && (
            <div className="error-message">
              {error}
            </div>
          )}

          <div className="form-group">
            <label htmlFor="siteName" className="form-label">
              Site Name *
            </label>
            <input
              type="text"
              id="siteName"
              name="siteName"
              value={formData.siteName}
              onChange={handleInputChange}
              className="form-input"
              placeholder="e.g., Gmail, Facebook, Bank"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="username" className="form-label">
              Username/Email
            </label>
            <input
              type="text"
              id="username"
              name="username"
              value={formData.username}
              onChange={handleInputChange}
              className="form-input"
              placeholder="username or email"
            />
          </div>

          <div className="form-group">
            <label htmlFor="password" className="form-label">
              Password *
            </label>
            <div className="password-input-group">
              <input
                type="text"
                id="password"
                name="password"
                value={formData.password}
                onChange={handleInputChange}
                className="form-input"
                required
              />
              <button
                type="button"
                onClick={handleGenerateNew}
                className="generate-new-btn"
                title="Generate new password"
              >
                🔄
              </button>
            </div>
            <label className="checkbox-label auto-generate">
              <input
                type="checkbox"
                checked={autoGenerate}
                onChange={handleAutoGenerateToggle}
                className="form-checkbox"
              />
              <span className="checkbox-text">
                Auto-generate secure password
              </span>
            </label>
          </div>

          <div className="form-group">
            <label htmlFor="notes" className="form-label">
              Notes (Optional)
            </label>
            <textarea
              id="notes"
              name="notes"
              value={formData.notes}
              onChange={handleInputChange}
              className="form-textarea"
              placeholder="Additional notes..."
              rows="3"
            />
          </div>

          <div className="modal-actions">
            <button
              type="button"
              onClick={onClose}
              className="cancel-btn"
              disabled={isLoading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="save-btn"
              disabled={isLoading}
            >
              {isLoading ? 'Saving...' : 'Save Password'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SavePasswordModal;
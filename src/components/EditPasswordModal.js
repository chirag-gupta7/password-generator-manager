/**
 * Modal for editing password entries
 */

import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { updatePasswordEntry } from '../utils/vaultStorage';
import { generatePassword } from '../utils/passwordGenerator';
import '../styles/EditPasswordModal.css';

const EditPasswordModal = ({ entry, onClose, onSave }) => {
  const { vault, updateVault, masterPassword } = useAuth();
  const [formData, setFormData] = useState({
    siteName: entry.siteName,
    username: entry.username,
    password: entry.password,
    notes: entry.notes || ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    setError('');
  };

  const handleGeneratePassword = () => {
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
      const updates = {
        siteName: formData.siteName.trim(),
        username: formData.username.trim(),
        password: formData.password,
        notes: formData.notes.trim()
      };

      const updatedVault = await updatePasswordEntry(
        vault, 
        entry.id, 
        updates, 
        masterPassword
      );
      
      updateVault(updatedVault);
      onSave();
    } catch (error) {
      console.error('Error updating password:', error);
      setError('Failed to update password. Please try again.');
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
          <h3>Edit Password Entry</h3>
          <button 
            onClick={onClose} 
            className="close-btn"
            aria-label="Close modal"
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="edit-form">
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
                type={showPassword ? 'text' : 'password'}
                id="password"
                name="password"
                value={formData.password}
                onChange={handleInputChange}
                className="form-input"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="toggle-password-btn"
                title={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? '🙈' : '👁️'}
              </button>
              <button
                type="button"
                onClick={handleGeneratePassword}
                className="generate-new-btn"
                title="Generate new password"
              >
                🔄
              </button>
            </div>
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

          <div className="entry-metadata">
            <div className="metadata-item">
              <span className="metadata-label">Created:</span>
              <span className="metadata-value">
                {new Date(entry.createdAt).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </span>
            </div>
            {entry.createdAt !== entry.updatedAt && (
              <div className="metadata-item">
                <span className="metadata-label">Last Updated:</span>
                <span className="metadata-value">
                  {new Date(entry.updatedAt).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </span>
              </div>
            )}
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
              {isLoading ? 'Updating...' : 'Update Password'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditPasswordModal;
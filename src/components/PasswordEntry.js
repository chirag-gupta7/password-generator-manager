/**
 * Individual password entry component
 */

import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { deletePasswordEntry } from '../utils/vaultStorage';
import { copyToClipboard } from '../utils/clipboard';
import '../styles/PasswordEntry.css';

const PasswordEntry = ({ entry, onEdit }) => {
  const { vault, updateVault, masterPassword } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [copySuccess, setCopySuccess] = useState({ field: null, success: false });
  const [isDeleting, setIsDeleting] = useState(false);

  const handleCopy = async (text, field) => {
    const success = await copyToClipboard(text);
    if (success) {
      setCopySuccess({ field, success: true });
      setTimeout(() => setCopySuccess({ field: null, success: false }), 2000);
    } else {
      alert(`Failed to copy ${field} to clipboard`);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm(`Are you sure you want to delete the password for ${entry.siteName}?`)) {
      return;
    }

    setIsDeleting(true);
    try {
      const updatedVault = await deletePasswordEntry(vault, entry.id, masterPassword);
      updateVault(updatedVault);
    } catch (error) {
      console.error('Error deleting password:', error);
      alert('Failed to delete password entry');
    } finally {
      setIsDeleting(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getCopyButtonText = (field) => {
    if (copySuccess.field === field && copySuccess.success) {
      return '✓ Copied!';
    }
    return 'Copy';
  };

  const getCopyButtonClass = (field) => {
    return `copy-btn ${copySuccess.field === field && copySuccess.success ? 'success' : ''}`;
  };

  return (
    <div className="password-entry">
      <div className="entry-header">
        <div className="entry-title">
          <h3 className="site-name">{entry.siteName}</h3>
          {entry.username && (
            <span className="username">{entry.username}</span>
          )}
        </div>
        <div className="entry-actions">
          <button
            onClick={onEdit}
            className="edit-btn"
            title="Edit entry"
          >
            ✏️
          </button>
          <button
            onClick={handleDelete}
            className="delete-btn"
            disabled={isDeleting}
            title="Delete entry"
          >
            {isDeleting ? '⏳' : '🗑️'}
          </button>
        </div>
      </div>

      <div className="entry-content">
        {entry.username && (
          <div className="field-group">
            <label className="field-label">Username:</label>
            <div className="field-content">
              <span className="field-value">{entry.username}</span>
              <button
                onClick={() => handleCopy(entry.username, 'username')}
                className={getCopyButtonClass('username')}
                title="Copy username (clears after 30s)"
              >
                {getCopyButtonText('username')}
              </button>
            </div>
          </div>
        )}

        <div className="field-group">
          <label className="field-label">Password:</label>
          <div className="field-content">
            <div className="password-field">
              <span className="field-value password-value">
                {showPassword ? entry.password : '••••••••••••'}
              </span>
              <button
                onClick={() => setShowPassword(!showPassword)}
                className="toggle-password-btn"
                title={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? '🙈' : '👁️'}
              </button>
            </div>
            <button
              onClick={() => handleCopy(entry.password, 'password')}
              className={getCopyButtonClass('password')}
              title="Copy password (clears after 30s)"
            >
              {getCopyButtonText('password')}
            </button>
          </div>
        </div>

        {entry.notes && (
          <div className="field-group">
            <label className="field-label">Notes:</label>
            <div className="field-content">
              <span className="field-value notes-value">{entry.notes}</span>
            </div>
          </div>
        )}

        <div className="entry-metadata">
          <div className="metadata-item">
            <span className="metadata-label">Created:</span>
            <span className="metadata-value">{formatDate(entry.createdAt)}</span>
          </div>
          {entry.createdAt !== entry.updatedAt && (
            <div className="metadata-item">
              <span className="metadata-label">Updated:</span>
              <span className="metadata-value">{formatDate(entry.updatedAt)}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PasswordEntry;
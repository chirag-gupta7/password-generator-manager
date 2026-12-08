/**
 * Password Generator Component with customizable options and strength indicator
 */

import React, { useState, useEffect } from 'react';
import { generatePassword, calculatePasswordStrength } from '../utils/passwordGenerator';
import { copyToClipboard } from '../utils/clipboard';
import PasswordStrengthMeter from './PasswordStrengthMeter';
import SavePasswordModal from './SavePasswordModal';
import '../styles/PasswordGenerator.css';

const PasswordGenerator = () => {
  const [password, setPassword] = useState('');
  const [options, setOptions] = useState({
    length: 12,
    includeLowercase: true,
    includeUppercase: true,
    includeNumbers: true,
    includeSymbols: false
  });
  const [strength, setStrength] = useState({ score: 0, level: 'weak', feedback: [] });
  const [copySuccess, setCopySuccess] = useState(false);
  const [showSaveModal, setShowSaveModal] = useState(false);

  // Generate initial password
  useEffect(() => {
    handleGenerate();
  }, []);

  // Update strength when password changes
  useEffect(() => {
    if (password) {
      const strengthResult = calculatePasswordStrength(password);
      setStrength(strengthResult);
    }
  }, [password]);

  const handleGenerate = () => {
    try {
      const newPassword = generatePassword(options);
      setPassword(newPassword);
      setCopySuccess(false);
    } catch (error) {
      console.error('Error generating password:', error);
      alert('Error generating password. Please check your options.');
    }
  };

  const handleCopy = async () => {
    const success = await copyToClipboard(password);
    if (success) {
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000);
    } else {
      alert('Failed to copy password to clipboard');
    }
  };

  const handleOptionChange = (option, value) => {
    const newOptions = { ...options, [option]: value };
    
    // Ensure at least one character type is selected
    const hasAtLeastOneType = newOptions.includeLowercase || 
                             newOptions.includeUppercase || 
                             newOptions.includeNumbers || 
                             newOptions.includeSymbols;
    
    if (hasAtLeastOneType) {
      setOptions(newOptions);
    }
  };

  const handleLengthChange = (e) => {
    const length = parseInt(e.target.value);
    if (length >= 8 && length <= 32) {
      setOptions({ ...options, length });
    }
  };

  const handleSave = () => {
    setShowSaveModal(true);
  };

  const handleSaveComplete = () => {
    setShowSaveModal(false);
    // Generate a new password after saving
    handleGenerate();
  };

  return (
    <div className="password-generator">
      <div className="generator-header">
        <h2>Password Generator</h2>
        <p>Generate secure passwords with customizable options</p>
      </div>

      <div className="password-display">
        <div className="password-field">
          <input
            type="text"
            value={password}
            readOnly
            className="password-input"
            placeholder="Generated password will appear here"
          />
          <div className="password-actions">
            <button
              onClick={handleCopy}
              className={`copy-btn ${copySuccess ? 'success' : ''}`}
              disabled={!password}
              title="Copy to clipboard (clears after 30s)"
            >
              {copySuccess ? '✓ Copied!' : 'Copy'}
            </button>
            <button
              onClick={handleGenerate}
              className="generate-btn"
              title="Generate new password"
            >
              Generate
            </button>
            <button
              onClick={handleSave}
              className="save-btn"
              disabled={!password}
              title="Save password to vault"
            >
              Save
            </button>
          </div>
        </div>
        
        {password && (
          <PasswordStrengthMeter 
            password={password} 
            strength={strength}
          />
        )}
      </div>

      <div className="generator-options">
        <div className="option-group">
          <label className="option-label">
            Password Length: {options.length}
          </label>
          <div className="length-control">
            <input
              type="range"
              min="8"
              max="32"
              value={options.length}
              onChange={handleLengthChange}
              className="length-slider"
            />
            <div className="length-display">
              <span>8</span>
              <span>32</span>
            </div>
          </div>
        </div>

        <div className="option-group">
          <label className="option-label">Character Types:</label>
          <div className="checkbox-group">
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={options.includeLowercase}
                onChange={(e) => handleOptionChange('includeLowercase', e.target.checked)}
                className="option-checkbox"
              />
              <span className="checkbox-text">
                Lowercase (a-z)
              </span>
            </label>

            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={options.includeUppercase}
                onChange={(e) => handleOptionChange('includeUppercase', e.target.checked)}
                className="option-checkbox"
              />
              <span className="checkbox-text">
                Uppercase (A-Z)
              </span>
            </label>

            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={options.includeNumbers}
                onChange={(e) => handleOptionChange('includeNumbers', e.target.checked)}
                className="option-checkbox"
              />
              <span className="checkbox-text">
                Numbers (0-9)
              </span>
            </label>

            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={options.includeSymbols}
                onChange={(e) => handleOptionChange('includeSymbols', e.target.checked)}
                className="option-checkbox"
              />
              <span className="checkbox-text">
                Symbols (!@#$...)
              </span>
            </label>
          </div>
        </div>
      </div>

      {showSaveModal && (
        <SavePasswordModal
          password={password}
          onClose={() => setShowSaveModal(false)}
          onSave={handleSaveComplete}
        />
      )}
    </div>
  );
};

export default PasswordGenerator;
/**
 * Password Strength Meter Component
 */

import React from 'react';
import '../styles/PasswordStrengthMeter.css';

const PasswordStrengthMeter = ({ password, strength }) => {
  const getStrengthColor = (level) => {
    switch (level) {
      case 'weak': return '#e74c3c';
      case 'medium': return '#f39c12';
      case 'strong': return '#27ae60';
      default: return '#95a5a6';
    }
  };

  const getStrengthWidth = (score) => {
    return Math.max(10, Math.min(100, score));
  };

  if (!password) {
    return null;
  }

  return (
    <div className="password-strength-meter">
      <div className="strength-bar-container">
        <div 
          className="strength-bar"
          style={{
            width: `${getStrengthWidth(strength.score)}%`,
            backgroundColor: getStrengthColor(strength.level)
          }}
        />
      </div>
      
      <div className="strength-info">
        <span 
          className={`strength-level ${strength.level}`}
          style={{ color: getStrengthColor(strength.level) }}
        >
          {strength.level.charAt(0).toUpperCase() + strength.level.slice(1)} 
          ({strength.score}/100)
        </span>
      </div>

      {strength.feedback && strength.feedback.length > 0 && (
        <div className="strength-feedback">
          <span className="feedback-label">Suggestions:</span>
          <ul className="feedback-list">
            {strength.feedback.map((suggestion, index) => (
              <li key={index} className="feedback-item">
                {suggestion}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default PasswordStrengthMeter;
/**
 * Password generation utilities with customizable options
 */

// Character sets for password generation
const LOWERCASE = 'abcdefghijklmnopqrstuvwxyz';
const UPPERCASE = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const NUMBERS = '0123456789';
const SYMBOLS = '!@#$%^&*()_+-=[]{}|;:,.<>?';

// Generate secure random password
export const generatePassword = (options) => {
  const {
    length = 12,
    includeLowercase = true,
    includeUppercase = true,
    includeNumbers = true,
    includeSymbols = true
  } = options;

  let charset = '';
  let requiredChars = [];

  // Build character set and ensure at least one character from each selected type
  if (includeLowercase) {
    charset += LOWERCASE;
    requiredChars.push(getRandomChar(LOWERCASE));
  }
  if (includeUppercase) {
    charset += UPPERCASE;
    requiredChars.push(getRandomChar(UPPERCASE));
  }
  if (includeNumbers) {
    charset += NUMBERS;
    requiredChars.push(getRandomChar(NUMBERS));
  }
  if (includeSymbols) {
    charset += SYMBOLS;
    requiredChars.push(getRandomChar(SYMBOLS));
  }

  if (charset === '') {
    throw new Error('At least one character type must be selected');
  }

  // Generate password
  let password = '';
  
  // Add required characters first
  for (const char of requiredChars) {
    password += char;
  }

  // Fill remaining positions with random characters
  for (let i = requiredChars.length; i < length; i++) {
    password += getRandomChar(charset);
  }

  // Shuffle the password to avoid predictable patterns
  return shuffleString(password);
};

// Get cryptographically secure random character from charset
const getRandomChar = (charset) => {
  const array = new Uint32Array(1);
  let randomIndex;
  
  do {
    crypto.getRandomValues(array);
    randomIndex = array[0] % charset.length;
  } while (array[0] >= Math.floor(0x100000000 / charset.length) * charset.length);
  
  return charset[randomIndex];
};

// Shuffle string using Fisher-Yates algorithm with crypto-secure randomness
const shuffleString = (str) => {
  const array = str.split('');
  
  for (let i = array.length - 1; i > 0; i--) {
    const randomValues = new Uint32Array(1);
    crypto.getRandomValues(randomValues);
    const j = randomValues[0] % (i + 1);
    [array[i], array[j]] = [array[j], array[i]];
  }
  
  return array.join('');
};

// Calculate password strength score (0-100)
export const calculatePasswordStrength = (password) => {
  if (!password) return 0;

  let score = 0;
  let feedback = [];

  // Length scoring
  if (password.length >= 8) score += 20;
  else feedback.push('Use at least 8 characters');
  
  if (password.length >= 12) score += 10;
  if (password.length >= 16) score += 10;

  // Character variety scoring
  if (/[a-z]/.test(password)) score += 10;
  else feedback.push('Include lowercase letters');
  
  if (/[A-Z]/.test(password)) score += 10;
  else feedback.push('Include uppercase letters');
  
  if (/[0-9]/.test(password)) score += 10;
  else feedback.push('Include numbers');
  
  if (/[^a-zA-Z0-9]/.test(password)) score += 15;
  else feedback.push('Include symbols');

  // Pattern checks (reduce score for common patterns)
  if (/(.)\1{2,}/.test(password)) {
    score -= 10; // Repeated characters
    feedback.push('Avoid repeated characters');
  }
  
  if (/123|abc|qwe/i.test(password)) {
    score -= 15; // Sequential characters
    feedback.push('Avoid sequential patterns');
  }

  // Common words check (basic)
  const commonWords = ['password', 'admin', 'user', 'login', '123456', 'qwerty'];
  for (const word of commonWords) {
    if (password.toLowerCase().includes(word)) {
      score -= 20;
      feedback.push('Avoid common words');
      break;
    }
  }

  // Additional complexity for very long passwords
  if (password.length >= 20) score += 5;

  // Ensure score is within bounds
  score = Math.max(0, Math.min(100, score));

  return {
    score,
    feedback,
    level: getStrengthLevel(score)
  };
};

// Get strength level based on score
const getStrengthLevel = (score) => {
  if (score < 40) return 'weak';
  if (score < 70) return 'medium';
  return 'strong';
};

// Generate multiple password suggestions
export const generatePasswordSuggestions = (options, count = 3) => {
  const suggestions = [];
  for (let i = 0; i < count; i++) {
    suggestions.push(generatePassword(options));
  }
  return suggestions;
};
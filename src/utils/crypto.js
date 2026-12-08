/**
 * Crypto utilities for password vault encryption/decryption
 * Uses Web Crypto API for secure client-side encryption
 */

// Convert string to ArrayBuffer
const stringToArrayBuffer = (str) => {
  const encoder = new TextEncoder();
  return encoder.encode(str);
};

// Convert ArrayBuffer to string
const arrayBufferToString = (buffer) => {
  const decoder = new TextDecoder();
  return decoder.decode(buffer);
};

// Convert ArrayBuffer to base64 string for storage
const arrayBufferToBase64 = (buffer) => {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
};

// Convert base64 string back to ArrayBuffer
const base64ToArrayBuffer = (base64) => {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
};

// Derive key from password using PBKDF2
export const deriveKey = async (password, salt) => {
  const passwordBuffer = stringToArrayBuffer(password);
  
  // Import password as raw key material
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    passwordBuffer,
    { name: 'PBKDF2' },
    false,
    ['deriveKey']
  );

  // Derive the encryption key
  return await crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: salt,
      iterations: 100000, // Strong iteration count
      hash: 'SHA-256'
    },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
};

// Generate random salt
export const generateSalt = () => {
  return crypto.getRandomValues(new Uint8Array(16));
};

// Generate random IV for AES-GCM
const generateIV = () => {
  return crypto.getRandomValues(new Uint8Array(12));
};

// Encrypt data with master password
export const encryptData = async (data, masterPassword, salt = null) => {
  const dataString = JSON.stringify(data);
  const dataBuffer = stringToArrayBuffer(dataString);
  
  // Generate salt if not provided
  if (!salt) {
    salt = generateSalt();
  }
  
  // Derive key from master password
  const key = await deriveKey(masterPassword, salt);
  
  // Generate IV
  const iv = generateIV();
  
  // Encrypt data
  const encryptedBuffer = await crypto.subtle.encrypt(
    {
      name: 'AES-GCM',
      iv: iv
    },
    key,
    dataBuffer
  );
  
  // Return encrypted data with salt and IV for storage
  return {
    encryptedData: arrayBufferToBase64(encryptedBuffer),
    salt: arrayBufferToBase64(salt),
    iv: arrayBufferToBase64(iv)
  };
};

// Decrypt data with master password
export const decryptData = async (encryptedPackage, masterPassword) => {
  try {
    const { encryptedData, salt, iv } = encryptedPackage;
    
    // Convert base64 strings back to ArrayBuffers
    const encryptedBuffer = base64ToArrayBuffer(encryptedData);
    const saltBuffer = base64ToArrayBuffer(salt);
    const ivBuffer = base64ToArrayBuffer(iv);
    
    // Derive key from master password and salt
    const key = await deriveKey(masterPassword, saltBuffer);
    
    // Decrypt data
    const decryptedBuffer = await crypto.subtle.decrypt(
      {
        name: 'AES-GCM',
        iv: ivBuffer
      },
      key,
      encryptedBuffer
    );
    
    // Convert back to string and parse JSON
    const decryptedString = arrayBufferToString(decryptedBuffer);
    return JSON.parse(decryptedString);
    
  } catch (error) {
    throw new Error('Failed to decrypt data. Invalid master password or corrupted data.');
  }
};

// Hash master password for verification (not for encryption)
export const hashPassword = async (password) => {
  const passwordBuffer = stringToArrayBuffer(password);
  const hashBuffer = await crypto.subtle.digest('SHA-256', passwordBuffer);
  return arrayBufferToBase64(hashBuffer);
};
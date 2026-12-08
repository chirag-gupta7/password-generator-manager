/**
 * Vault storage utilities for encrypted password management
 */

import { encryptData, decryptData, generateSalt } from './crypto';

const VAULT_KEY = 'password_vault';
const SALT_KEY = 'vault_salt';
const MASTER_HASH_KEY = 'master_hash';

// Password entry structure
export const createPasswordEntry = (siteName, username, password, notes = '') => {
  return {
    id: crypto.randomUUID(),
    siteName,
    username,
    password,
    notes,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
};

// Initialize vault (called when setting up master password for first time)
export const initializeVault = async (masterPassword) => {
  try {
    // Generate and store salt
    const salt = generateSalt();
    const saltBase64 = btoa(String.fromCharCode(...salt));
    localStorage.setItem(SALT_KEY, saltBase64);
    
    // Store master password hash for verification
    const encoder = new TextEncoder();
    const passwordBuffer = encoder.encode(masterPassword);
    const hashBuffer = await crypto.subtle.digest('SHA-256', passwordBuffer);
    const hashArray = new Uint8Array(hashBuffer);
    const hashBase64 = btoa(String.fromCharCode(...hashArray));
    localStorage.setItem(MASTER_HASH_KEY, hashBase64);
    
    // Initialize empty vault
    const emptyVault = [];
    const encryptedVault = await encryptData(emptyVault, masterPassword, salt);
    localStorage.setItem(VAULT_KEY, JSON.stringify(encryptedVault));
    
    return true;
  } catch (error) {
    console.error('Failed to initialize vault:', error);
    return false;
  }
};

// Check if vault exists
export const vaultExists = () => {
  return localStorage.getItem(VAULT_KEY) !== null && 
         localStorage.getItem(SALT_KEY) !== null &&
         localStorage.getItem(MASTER_HASH_KEY) !== null;
};

// Verify master password
export const verifyMasterPassword = async (masterPassword) => {
  try {
    const storedHash = localStorage.getItem(MASTER_HASH_KEY);
    if (!storedHash) return false;
    
    const encoder = new TextEncoder();
    const passwordBuffer = encoder.encode(masterPassword);
    const hashBuffer = await crypto.subtle.digest('SHA-256', passwordBuffer);
    const hashArray = new Uint8Array(hashBuffer);
    const hashBase64 = btoa(String.fromCharCode(...hashArray));
    
    return hashBase64 === storedHash;
  } catch (error) {
    console.error('Failed to verify master password:', error);
    return false;
  }
};

// Load and decrypt vault
export const loadVault = async (masterPassword) => {
  try {
    const encryptedVaultData = localStorage.getItem(VAULT_KEY);
    if (!encryptedVaultData) {
      throw new Error('No vault found');
    }
    
    const encryptedVault = JSON.parse(encryptedVaultData);
    const vault = await decryptData(encryptedVault, masterPassword);
    
    return vault || [];
  } catch (error) {
    console.error('Failed to load vault:', error);
    throw new Error('Failed to decrypt vault. Check your master password.');
  }
};

// Save encrypted vault
export const saveVault = async (vault, masterPassword) => {
  try {
    // Get existing salt
    const saltBase64 = localStorage.getItem(SALT_KEY);
    if (!saltBase64) {
      throw new Error('Vault not initialized');
    }
    
    const saltArray = Uint8Array.from(atob(saltBase64), c => c.charCodeAt(0));
    const encryptedVault = await encryptData(vault, masterPassword, saltArray);
    localStorage.setItem(VAULT_KEY, JSON.stringify(encryptedVault));
    
    return true;
  } catch (error) {
    console.error('Failed to save vault:', error);
    throw new Error('Failed to save vault');
  }
};

// Add password entry to vault
export const addPasswordEntry = async (vault, entry, masterPassword) => {
  const updatedVault = [...vault, entry];
  await saveVault(updatedVault, masterPassword);
  return updatedVault;
};

// Update password entry
export const updatePasswordEntry = async (vault, entryId, updates, masterPassword) => {
  const updatedVault = vault.map(entry => 
    entry.id === entryId 
      ? { ...entry, ...updates, updatedAt: new Date().toISOString() }
      : entry
  );
  await saveVault(updatedVault, masterPassword);
  return updatedVault;
};

// Delete password entry
export const deletePasswordEntry = async (vault, entryId, masterPassword) => {
  const updatedVault = vault.filter(entry => entry.id !== entryId);
  await saveVault(updatedVault, masterPassword);
  return updatedVault;
};

// Search vault entries
export const searchVault = (vault, query) => {
  if (!query) return vault;
  
  const lowercaseQuery = query.toLowerCase();
  return vault.filter(entry => 
    entry.siteName.toLowerCase().includes(lowercaseQuery) ||
    entry.username.toLowerCase().includes(lowercaseQuery) ||
    (entry.notes && entry.notes.toLowerCase().includes(lowercaseQuery))
  );
};

// Export vault data (encrypted)
export const exportVault = async (vault) => {
  const exportData = {
    version: '1.0',
    exported: new Date().toISOString(),
    entries: vault.map(entry => ({
      ...entry,
      // Don't include the actual password in exports for security
      password: '[ENCRYPTED]'
    }))
  };
  
  return JSON.stringify(exportData, null, 2);
};

// Get vault statistics
export const getVaultStats = (vault) => {
  const now = new Date();
  const thirtyDaysAgo = new Date(now.getTime() - (30 * 24 * 60 * 60 * 1000));
  
  return {
    totalEntries: vault.length,
    recentlyAdded: vault.filter(entry => 
      new Date(entry.createdAt) > thirtyDaysAgo
    ).length,
    recentlyUpdated: vault.filter(entry => 
      new Date(entry.updatedAt) > thirtyDaysAgo && 
      entry.createdAt !== entry.updatedAt
    ).length
  };
};

// Clear vault (for security)
export const clearVault = () => {
  localStorage.removeItem(VAULT_KEY);
  localStorage.removeItem(SALT_KEY);
  localStorage.removeItem(MASTER_HASH_KEY);
};
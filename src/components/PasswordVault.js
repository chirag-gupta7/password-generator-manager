/**
 * Password Vault component for managing saved passwords
 */

import React, { useState, useMemo } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { searchVault, exportVault, getVaultStats } from '../utils/vaultStorage';
import PasswordEntry from './PasswordEntry';
import EditPasswordModal from './EditPasswordModal';
import '../styles/PasswordVault.css';

const PasswordVault = () => {
  const { vault, logout } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('siteName');
  const [sortOrder, setSortOrder] = useState('asc');
  const [editingEntry, setEditingEntry] = useState(null);
  const [showStats, setShowStats] = useState(false);

  // Filter and sort vault entries
  const filteredAndSortedEntries = useMemo(() => {
    let filtered = searchVault(vault, searchQuery);
    
    return filtered.sort((a, b) => {
      let aValue = a[sortBy];
      let bValue = b[sortBy];
      
      if (sortBy === 'createdAt' || sortBy === 'updatedAt') {
        aValue = new Date(aValue);
        bValue = new Date(bValue);
      }
      
      if (typeof aValue === 'string') {
        aValue = aValue.toLowerCase();
        bValue = bValue.toLowerCase();
      }
      
      if (sortOrder === 'asc') {
        return aValue < bValue ? -1 : aValue > bValue ? 1 : 0;
      } else {
        return aValue > bValue ? -1 : aValue < bValue ? 1 : 0;
      }
    });
  }, [vault, searchQuery, sortBy, sortOrder]);

  const stats = useMemo(() => getVaultStats(vault), [vault]);

  const handleExport = async () => {
    try {
      const exportData = await exportVault(vault);
      const blob = new Blob([exportData], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `password-vault-export-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Export failed:', error);
      alert('Failed to export vault');
    }
  };

  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
  };

  const getSortIcon = (field) => {
    if (sortBy !== field) return '↕️';
    return sortOrder === 'asc' ? '↑' : '↓';
  };

  return (
    <div className="password-vault">
      <div className="vault-header">
        <div className="header-title">
          <h2>Password Vault</h2>
          <span className="entry-count">
            {filteredAndSortedEntries.length} of {vault.length} entries
          </span>
        </div>
        
        <div className="header-actions">
          <button
            onClick={() => setShowStats(!showStats)}
            className="stats-btn"
            title="Show vault statistics"
          >
            📊 Stats
          </button>
          <button
            onClick={handleExport}
            className="export-btn"
            title="Export vault (passwords excluded)"
          >
            📤 Export
          </button>
          <button
            onClick={logout}
            className="logout-btn"
            title="Lock vault"
          >
            🔒 Lock
          </button>
        </div>
      </div>

      {showStats && (
        <div className="vault-stats">
          <div className="stat-item">
            <span className="stat-label">Total Entries:</span>
            <span className="stat-value">{stats.totalEntries}</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Added This Month:</span>
            <span className="stat-value">{stats.recentlyAdded}</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Updated This Month:</span>
            <span className="stat-value">{stats.recentlyUpdated}</span>
          </div>
        </div>
      )}

      <div className="vault-controls">
        <div className="search-container">
          <input
            type="text"
            placeholder="Search by site, username, or notes..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="search-input"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="clear-search-btn"
              title="Clear search"
            >
              ×
            </button>
          )}
        </div>

        <div className="sort-controls">
          <span className="sort-label">Sort by:</span>
          <button
            onClick={() => handleSort('siteName')}
            className={`sort-btn ${sortBy === 'siteName' ? 'active' : ''}`}
          >
            Site {getSortIcon('siteName')}
          </button>
          <button
            onClick={() => handleSort('username')}
            className={`sort-btn ${sortBy === 'username' ? 'active' : ''}`}
          >
            Username {getSortIcon('username')}
          </button>
          <button
            onClick={() => handleSort('createdAt')}
            className={`sort-btn ${sortBy === 'createdAt' ? 'active' : ''}`}
          >
            Created {getSortIcon('createdAt')}
          </button>
          <button
            onClick={() => handleSort('updatedAt')}
            className={`sort-btn ${sortBy === 'updatedAt' ? 'active' : ''}`}
          >
            Updated {getSortIcon('updatedAt')}
          </button>
        </div>
      </div>

      <div className="vault-content">
        {filteredAndSortedEntries.length === 0 ? (
          <div className="empty-vault">
            {vault.length === 0 ? (
              <div className="no-entries">
                <p>🔐 Your vault is empty</p>
                <p>Generate and save your first password using the generator above!</p>
              </div>
            ) : (
              <div className="no-results">
                <p>🔍 No entries found</p>
                <p>Try adjusting your search query</p>
              </div>
            )}
          </div>
        ) : (
          <div className="entries-list">
            {filteredAndSortedEntries.map((entry) => (
              <PasswordEntry
                key={entry.id}
                entry={entry}
                onEdit={() => setEditingEntry(entry)}
              />
            ))}
          </div>
        )}
      </div>

      {editingEntry && (
        <EditPasswordModal
          entry={editingEntry}
          onClose={() => setEditingEntry(null)}
          onSave={() => setEditingEntry(null)}
        />
      )}
    </div>
  );
};

export default PasswordVault;
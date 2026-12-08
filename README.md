# Password Generator & Manager (Educational Demo)

![Password manager preview](./preview.png)

A client-side password generator and manager built with React.

> **Security warning:** This project has not been independently audited. Do not store real credentials in it. In particular, master-password verification uses an unsalted SHA-256 hash, and browser local storage is not protected from malicious extensions or same-origin script injection.

## Features

### Password Generation
- **Customizable Options**: Length (8-32 characters), uppercase, lowercase, numbers, symbols
- **Strength Indicator**: Real-time password strength analysis with feedback
- **Secure Generation**: Uses Web Crypto API for cryptographically secure random numbers
- **Multiple Suggestions**: Generate multiple password options

### Password Vault
- **Master Password Protection**: Vault encrypted with user's master password
- **AES-GCM Encryption**: Industry-standard encryption using Web Crypto API
- **Local Storage Only**: No server communication - all data stays on your device
- **Search & Filter**: Find passwords by site name, username, or notes
- **Sort Options**: Sort by site, username, creation date, or update date

### Security Features
- **Strong Encryption**: PBKDF2 key derivation with 100,000 iterations
- **Auto-clear Clipboard**: Clipboard automatically cleared after 30 seconds
- **Auto-logout**: Session timeout after 15 minutes of inactivity
- **Show/Hide Passwords**: Toggle password visibility
- **Secure Password Generation**: No predictable patterns or common words

### User Interface
- **Clean Design**: Modern, security-focused interface
- **Responsive**: Works on desktop and mobile devices
- **Accessibility**: Keyboard navigation and screen reader support
- **Export Functionality**: Export vault structure (passwords excluded for security)

## Technical Stack

- **Frontend**: React 19.1.1
- **Encryption**: Web Crypto API (AES-GCM, PBKDF2, SHA-256)
- **Storage**: Local Storage (encrypted)
- **Styling**: Custom CSS with modern design patterns

## Security Architecture

### Encryption Process
1. **Master Password Hashing**: SHA-256 hash stored for authentication
2. **Key Derivation**: PBKDF2 with 100,000 iterations and random salt
3. **Data Encryption**: AES-GCM with random IV for each encryption
4. **Storage**: Encrypted data, salt, and IV stored separately

### Security Measures
- No passwords stored in plain text
- No network communication
- Automatic session timeout
- Clipboard auto-clear
- Strong random number generation
- Protection against common password patterns

## Installation & Setup

1. **Clone or download** the project files
2. **Install dependencies**:
   ```bash
   npm install
   ```
3. **Start the development server**:
   ```bash
   npm start
   ```
4. **Open your browser** to `http://localhost:3000`

## Usage

### First Time Setup
1. Create a strong master password (minimum 8 characters)
2. Confirm your master password
3. Your encrypted vault is now ready

### Generating Passwords
1. Adjust password options (length, character types)
2. Click "Generate" for a new password
3. View the strength indicator and suggestions
4. Click "Copy" to copy to clipboard (auto-clears after 30s)
5. Click "Save" to store in your vault

### Managing Your Vault
1. **Search**: Use the search bar to find specific entries
2. **Sort**: Click sort buttons to organize entries
3. **Edit**: Click the edit button (✏️) on any entry
4. **Delete**: Click the delete button (🗑️) with confirmation
5. **Export**: Export vault structure for backup

### Security Best Practices
- Use a strong, unique master password
- Don't share your master password
- Regularly update saved passwords
- Use the auto-generate feature for maximum security
- Keep your browser updated for latest security features

## Browser Compatibility

- Chrome 63+
- Firefox 57+
- Safari 11+
- Edge 79+

*Requires modern browser with Web Crypto API support*

## Security Notes

- **Local Only**: All data is stored locally on your device
- **No Tracking**: No analytics or tracking implemented
- **Open Source**: Code is transparent and auditable
- **Client-Side**: No server-side components or data transmission

## Development

To contribute or modify:

1. **Development server**: `npm start`
2. **Build production**: `npm run build`
3. **Run tests**: `npm test`

## License

This project is open source. Use responsibly and at your own risk.

## Disclaimer

This is a security-focused application. While every effort has been made to implement strong security practices, no software is 100% secure. Use at your own discretion and always keep backups of important passwords.

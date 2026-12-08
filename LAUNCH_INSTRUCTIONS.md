# Password Manager Launch Guide

## The Problem
Windows PowerShell and Command Prompt have issues with the folder path containing spaces and an ampersand ("Password Generator & Manager"). This causes npm to look for react-scripts in the wrong location.

## Quick Fix Solutions

### Option 1: Use the Batch File (RECOMMENDED)
1. Navigate to the password-manager folder in File Explorer
2. Double-click `start-app.bat`
3. The app will launch automatically

### Option 2: Use VS Code Terminal
1. Open VS Code
2. Open the password-manager folder (File → Open Folder)
3. Open terminal in VS Code (Terminal → New Terminal)
4. Run: `npm start`

### Option 3: Command Prompt from File Explorer
1. Navigate to the password-manager folder in File Explorer
2. Click on the address bar (where it shows the path)
3. Type `cmd` and press Enter
4. In the command prompt that opens, run: `npm start`

### Option 4: Rename the Parent Folder
1. Rename "Password Generator & Manager" to "PasswordManager" (no spaces or special characters)
2. Then npm start should work normally in PowerShell

## Why This Happens
The ampersand (&) and spaces in the parent folder name cause Windows shell parsing issues. The batch file uses proper path escaping to avoid these problems.

## Your App is Ready!
Once launched, your password manager will open at http://localhost:3000 with all features working:
- Secure password generation
- Encrypted storage
- Master password protection
- Search and organize passwords
- Auto-logout security features
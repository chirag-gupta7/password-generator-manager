/**
 * Clipboard utilities with security features
 */

let clearTimeouts = new Map();

// Copy text to clipboard with auto-clear after 30 seconds
export const copyToClipboard = async (text, autoClear = true) => {
  try {
    await navigator.clipboard.writeText(text);
    
    if (autoClear) {
      // Clear any existing timeout for this text
      if (clearTimeouts.has(text)) {
        clearTimeout(clearTimeouts.get(text));
      }
      
      // Set new timeout to clear clipboard after 30 seconds
      const timeoutId = setTimeout(async () => {
        try {
          // Only clear if the clipboard still contains the same text
          const currentClipboard = await navigator.clipboard.readText();
          if (currentClipboard === text) {
            await navigator.clipboard.writeText('');
          }
        } catch (error) {
          // Ignore errors when clearing clipboard
          console.debug('Could not clear clipboard:', error);
        } finally {
          clearTimeouts.delete(text);
        }
      }, 30000); // 30 seconds
      
      clearTimeouts.set(text, timeoutId);
    }
    
    return true;
  } catch (error) {
    console.error('Failed to copy to clipboard:', error);
    
    // Fallback for older browsers
    try {
      const textArea = document.createElement('textarea');
      textArea.value = text;
      textArea.style.position = 'fixed';
      textArea.style.left = '-999999px';
      textArea.style.top = '-999999px';
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      
      const result = document.execCommand('copy');
      document.body.removeChild(textArea);
      
      if (result && autoClear) {
        // For fallback method, we can't check clipboard content,
        // so just assume it worked and clear after timeout
        setTimeout(() => {
          try {
            const clearArea = document.createElement('textarea');
            clearArea.value = '';
            clearArea.style.position = 'fixed';
            clearArea.style.left = '-999999px';
            clearArea.style.top = '-999999px';
            document.body.appendChild(clearArea);
            clearArea.focus();
            clearArea.select();
            document.execCommand('copy');
            document.body.removeChild(clearArea);
          } catch (clearError) {
            console.debug('Could not clear clipboard:', clearError);
          }
        }, 30000);
      }
      
      return result;
    } catch (fallbackError) {
      console.error('Fallback copy method also failed:', fallbackError);
      return false;
    }
  }
};

// Check if clipboard API is available
export const isClipboardSupported = () => {
  return navigator.clipboard || document.execCommand;
};

// Clear all pending clipboard clear timeouts
export const clearAllClipboardTimeouts = () => {
  for (const timeoutId of clearTimeouts.values()) {
    clearTimeout(timeoutId);
  }
  clearTimeouts.clear();
};

// Manually clear clipboard immediately
export const clearClipboard = async () => {
  try {
    await navigator.clipboard.writeText('');
    return true;
  } catch (error) {
    try {
      const textArea = document.createElement('textarea');
      textArea.value = '';
      textArea.style.position = 'fixed';
      textArea.style.left = '-999999px';
      textArea.style.top = '-999999px';
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      const result = document.execCommand('copy');
      document.body.removeChild(textArea);
      return result;
    } catch (fallbackError) {
      console.error('Failed to clear clipboard:', fallbackError);
      return false;
    }
  }
};
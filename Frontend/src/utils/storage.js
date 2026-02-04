// utils/storage.js
// ✅ Centralized Storage Helper - Use sessionStorage for tab-specific sessions

/**
 * Storage utility to abstract sessionStorage usage
 * This allows easy switching between localStorage and sessionStorage
 * and provides a single point of control for all storage operations
 */

const storage = {
    /**
     * Get item from sessionStorage (tab-specific)
     */
    getItem: (key) => {
        try {
            return sessionStorage.getItem(key);
        } catch (error) {
            console.error(`Error getting ${key} from sessionStorage:`, error);
            return null;
        }
    },

    /**
     * Set item in sessionStorage (tab-specific)
     */
    setItem: (key, value) => {
        try {
            sessionStorage.setItem(key, value);
        } catch (error) {
            console.error(`Error setting ${key} in sessionStorage:`, error);
        }
    },

    /**
     * Remove item from sessionStorage
     */
    removeItem: (key) => {
        try {
            sessionStorage.removeItem(key);
        } catch (error) {
            console.error(`Error removing ${key} from sessionStorage:`, error);
        }
    },

    /**
     * Clear all sessionStorage
     */
    clear: () => {
        try {
            sessionStorage.clear();
        } catch (error) {
            console.error('Error clearing sessionStorage:', error);
        }
    }
};

// ✅ Backward compatibility - Override localStorage methods to redirect to sessionStorage
// This way, existing code using localStorage will automatically use sessionStorage
const originalLocalStorageGetItem = localStorage.getItem.bind(localStorage);
const originalLocalStorageSetItem = localStorage.setItem.bind(localStorage);
const originalLocalStorageRemoveItem = localStorage.removeItem.bind(localStorage);

// List of auth-related keys that should ALWAYS use sessionStorage
const AUTH_KEYS = ['token', 'user', 'schoolId'];

// Override localStorage.getItem for auth keys
localStorage.getItem = function (key) {
    if (AUTH_KEYS.includes(key)) {
        return sessionStorage.getItem(key);
    }
    return originalLocalStorageGetItem(key);
};

// Override localStorage.setItem for auth keys
localStorage.setItem = function (key, value) {
    if (AUTH_KEYS.includes(key)) {
        sessionStorage.setItem(key, value);
    } else {
        originalLocalStorageSetItem(key, value);
    }
};

// Override localStorage.removeItem for auth keys
localStorage.removeItem = function (key) {
    if (AUTH_KEYS.includes(key)) {
        sessionStorage.removeItem(key);
    } else {
        originalLocalStorageRemoveItem(key);
    }
};

export default storage;

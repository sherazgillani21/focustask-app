// src/services/storage.js
import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  TASKS: '@TodoApp:tasks',
  THEME: '@TodoApp:theme',
  FIREBASE_CONFIG: '@TodoApp:firebase_config',
};

export const storage = {
  /**
   * Fetch all tasks from AsyncStorage
   * @returns {Promise<Array>} List of tasks
   */
  async getTasks() {
    try {
      const data = await AsyncStorage.getItem(KEYS.TASKS);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Failed to load tasks from local storage', error);
      return [];
    }
  },

  /**
   * Save tasks list to AsyncStorage
   * @param {Array} tasks List of tasks to save
   * @returns {Promise<boolean>} Success status
   */
  async saveTasks(tasks) {
    try {
      await AsyncStorage.setItem(KEYS.TASKS, JSON.stringify(tasks));
      return true;
    } catch (error) {
      console.error('Failed to save tasks to local storage', error);
      return false;
    }
  },

  /**
   * Get active theme name (light or dark)
   * @returns {Promise<string>} 'light' or 'dark'
   */
  async getTheme() {
    try {
      const theme = await AsyncStorage.getItem(KEYS.THEME);
      return theme || 'dark'; // default to dark theme
    } catch (error) {
      return 'dark';
    }
  },

  /**
   * Save active theme
   * @param {string} theme 'light' or 'dark'
   */
  async saveTheme(theme) {
    try {
      await AsyncStorage.setItem(KEYS.THEME, theme);
    } catch (error) {
      console.error('Failed to save theme setting', error);
    }
  },

  /**
   * Get Firebase Settings Configuration
   * @returns {Promise<Object|null>} Firebase configuration details or null
   */
  async getFirebaseConfig() {
    try {
      const config = await AsyncStorage.getItem(KEYS.FIREBASE_CONFIG);
      return config ? JSON.parse(config) : null;
    } catch (error) {
      return null;
    }
  },

  /**
   * Save Firebase configuration settings
   * @param {Object} config Firebase parameters
   */
  async saveFirebaseConfig(config) {
    try {
      if (config) {
        await AsyncStorage.setItem(KEYS.FIREBASE_CONFIG, JSON.stringify(config));
      } else {
        await AsyncStorage.removeItem(KEYS.FIREBASE_CONFIG);
      }
      return true;
    } catch (error) {
      console.error('Failed to save Firebase config', error);
      return false;
    }
  },

  /**
   * Clear all stored application data
   */
  async clearAll() {
    try {
      await AsyncStorage.clear();
      return true;
    } catch (error) {
      return false;
    }
  }
};

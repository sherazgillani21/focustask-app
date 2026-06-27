// src/services/firebase.js
import { initializeApp, getApps, getApp } from 'firebase/app';
import { 
  getFirestore, 
  collection, 
  getDocs, 
  doc, 
  setDoc, 
  deleteDoc, 
  writeBatch,
  query,
  where
} from 'firebase/firestore';

let firebaseApp = null;
let firestoreDb = null;
let activeConfig = null;

export const firebaseService = {
  /**
   * Dynamically initialize Firebase with user configurations
   * @param {Object} config Firebase project keys
   */
  initialize(config) {
    if (!config || !config.apiKey || !config.projectId) {
      this.disconnect();
      return false;
    }

    try {
      // Check if already initialized
      if (getApps().length === 0) {
        firebaseApp = initializeApp(config);
      } else {
        firebaseApp = getApp();
      }
      firestoreDb = getFirestore(firebaseApp);
      activeConfig = config;
      console.log('Firebase initialized successfully!');
      return true;
    } catch (error) {
      console.error('Firebase initialization failed:', error);
      this.disconnect();
      return false;
    }
  },

  /**
   * Check if Firebase is active and connected
   */
  isConfigured() {
    return !!firestoreDb;
  },

  /**
   * Get active config keys
   */
  getConfig() {
    return activeConfig;
  },

  /**
   * Disconnect Firebase client
   */
  disconnect() {
    firebaseApp = null;
    firestoreDb = null;
    activeConfig = null;
  },

  /**
   * Sync a single task to Firestore
   * @param {string} userId Mock or real user identifier
   * @param {Object} task Task object
   */
  async saveTaskToCloud(userId, task) {
    if (!this.isConfigured()) return false;
    try {
      const taskRef = doc(firestoreDb, 'users', userId, 'tasks', task.id);
      await setDoc(taskRef, {
        ...task,
        updatedAt: new Date().toISOString()
      });
      return true;
    } catch (error) {
      console.error('Firestore save task failed:', error);
      return false;
    }
  },

  /**
   * Delete a task from Firestore
   * @param {string} userId Mock or real user identifier
   * @param {string} taskId Task ID
   */
  async deleteTaskFromCloud(userId, taskId) {
    if (!this.isConfigured()) return false;
    try {
      const taskRef = doc(firestoreDb, 'users', userId, 'tasks', taskId);
      await deleteDoc(taskRef);
      return true;
    } catch (error) {
      console.error('Firestore delete task failed:', error);
      return false;
    }
  },

  /**
   * Sync a batch of tasks to cloud Firestore
   * @param {string} userId User ID
   * @param {Array} tasks List of tasks
   */
  async syncBatchToCloud(userId, tasks) {
    if (!this.isConfigured()) return false;
    try {
      const batch = writeBatch(firestoreDb);
      tasks.forEach(task => {
        const docRef = doc(firestoreDb, 'users', userId, 'tasks', task.id);
        batch.set(docRef, {
          ...task,
          updatedAt: new Date().toISOString()
        });
      });
      await batch.commit();
      return true;
    } catch (error) {
      console.error('Firestore batch sync failed:', error);
      return false;
    }
  },

  /**
   * Load tasks list from Firestore for this user
   * @param {string} userId User ID
   * @returns {Promise<Array|null>} Tasks from cloud, or null if error/unconfigured
   */
  async loadTasksFromCloud(userId) {
    if (!this.isConfigured()) return null;
    try {
      const tasksRef = collection(firestoreDb, 'users', userId, 'tasks');
      const querySnapshot = await getDocs(tasksRef);
      const tasks = [];
      querySnapshot.forEach((doc) => {
        tasks.push(doc.data());
      });
      return tasks;
    } catch (error) {
      console.error('Firestore fetch tasks failed:', error);
      return null;
    }
  }
};

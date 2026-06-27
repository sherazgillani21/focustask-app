// src/context/TaskContext.js
import React, { createContext, useState, useEffect, useContext } from 'react';
import { storage } from '../services/storage';

const TaskContext = createContext();

export const useTasks = () => {
  const context = useContext(TaskContext);
  if (!context) {
    throw new Error('useTasks must be used within a TaskProvider');
  }
  return context;
};

export const TaskProvider = ({ children }) => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [themeMode, setThemeMode] = useState('dark');
  const [toastMessage, setToastMessage] = useState(null);

  // Trigger Toast Notification
  const showToast = (message) => {
    setToastMessage(message);
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  // Load Initial Data (Theme, Tasks)
  useEffect(() => {
    const initializeAppData = async () => {
      try {
        // 1. Load Theme
        const storedTheme = await storage.getTheme();
        setThemeMode(storedTheme);

        // 2. Load Tasks
        const localTasks = await storage.getTasks();
        setTasks(localTasks);
      } catch (err) {
        console.error('Initialization error:', err);
        showToast('Error loading application data.');
      } finally {
        setLoading(false);
      }
    };

    initializeAppData();
  }, []);

  // Helper to persist tasks locally
  const saveLocalTasks = async (newTasks) => {
    setTasks(newTasks);
    await storage.saveTasks(newTasks);
  };

  // Add Task
  const addTask = async ({ title, description, priority, dueDate, category, subtasks = [] }) => {
    const newTask = {
      id: Date.now().toString(),
      title: title.trim(),
      description: description ? description.trim() : '',
      status: 'pending', // pending, completed
      priority: priority || 'medium',
      dueDate: dueDate || new Date().toISOString().split('T')[0],
      category: category || 'General',
      subtasks: subtasks.map((st, index) => ({
        id: `st-${Date.now()}-${index}`,
        title: st.trim(),
        completed: false
      })),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      completedAt: null
    };

    const updatedTasks = [newTask, ...tasks];
    await saveLocalTasks(updatedTasks);
    showToast('Task added successfully!');
    return newTask;
  };

  // Edit/Update Task
  const updateTask = async (id, updatedFields) => {
    const updatedTasks = tasks.map(task => {
      if (task.id === id) {
        const statusChanged = updatedFields.status && updatedFields.status !== task.status;
        const completedAt = updatedFields.status === 'completed' 
          ? new Date().toISOString() 
          : (statusChanged ? null : task.completedAt);

        return {
          ...task,
          ...updatedFields,
          completedAt,
          updatedAt: new Date().toISOString()
        };
      }
      return task;
    });

    await saveLocalTasks(updatedTasks);
    showToast('Task updated successfully.');
  };

  // Delete Task
  const deleteTask = async (id) => {
    const updatedTasks = tasks.filter(task => task.id !== id);
    await saveLocalTasks(updatedTasks);
    showToast('Task deleted.');
  };

  // Toggle Task Complete Status
  const toggleTaskComplete = async (id) => {
    const updatedTasks = tasks.map(task => {
      if (task.id === id) {
        const isCompleting = task.status !== 'completed';
        return {
          ...task,
          status: isCompleting ? 'completed' : 'pending',
          completedAt: isCompleting ? new Date().toISOString() : null,
          updatedAt: new Date().toISOString()
        };
      }
      return task;
    });
    await saveLocalTasks(updatedTasks);
    showToast('Task status updated.');
  };

  // Add Subtask
  const addSubtask = async (taskId, subtaskTitle) => {
    const updatedTasks = tasks.map(task => {
      if (task.id === taskId) {
        const newSubtask = {
          id: `st-${Date.now()}`,
          title: subtaskTitle.trim(),
          completed: false
        };
        return {
          ...task,
          subtasks: [...task.subtasks, newSubtask],
          updatedAt: new Date().toISOString()
        };
      }
      return task;
    });
    await saveLocalTasks(updatedTasks);
  };

  // Toggle Subtask Completion
  const toggleSubtask = async (taskId, subtaskId) => {
    const updatedTasks = tasks.map(task => {
      if (task.id === taskId) {
        const updatedSubtasks = task.subtasks.map(st => {
          if (st.id === subtaskId) {
            return { ...st, completed: !st.completed };
          }
          return st;
        });

        return {
          ...task,
          subtasks: updatedSubtasks,
          updatedAt: new Date().toISOString()
        };
      }
      return task;
    });
    await saveLocalTasks(updatedTasks);
  };

  // Delete Subtask
  const deleteSubtask = async (taskId, subtaskId) => {
    const updatedTasks = tasks.map(task => {
      if (task.id === taskId) {
        return {
          ...task,
          subtasks: task.subtasks.filter(st => st.id !== subtaskId),
          updatedAt: new Date().toISOString()
        };
      }
      return task;
    });
    await saveLocalTasks(updatedTasks);
  };

  // Toggle and Save Theme
  const toggleTheme = async () => {
    const newTheme = themeMode === 'light' ? 'dark' : 'light';
    setThemeMode(newTheme);
    await storage.saveTheme(newTheme);
  };

  return (
    <TaskContext.Provider
      value={{
        tasks,
        loading,
        themeMode,
        toastMessage,
        addTask,
        updateTask,
        deleteTask,
        toggleTaskComplete,
        addSubtask,
        toggleSubtask,
        deleteSubtask,
        toggleTheme,
        showToast
      }}
    >
      {children}
    </TaskContext.Provider>
  );
};

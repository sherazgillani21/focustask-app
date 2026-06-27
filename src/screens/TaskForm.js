// src/screens/TaskForm.js
import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  TextInput, 
  TouchableOpacity, 
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTasks } from '../context/TaskContext';
import { colors, spacing, typography, shadows } from '../theme/theme';

const CATEGORIES = ['General', 'Work', 'Personal', 'Shopping', 'Health', 'Finance'];

export default function TaskForm({ route, navigation }) {
  const { addTask, updateTask, themeMode } = useTasks();
  const activeColors = colors[themeMode];

  // Check if editing
  const editingTask = route.params?.task || null;
  const isEditing = !!editingTask;

  // Form Fields
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('medium'); // low, medium, high
  const [category, setCategory] = useState('General');
  const [dueDate, setDueDate] = useState('');
  const [subtasks, setSubtasks] = useState([]);
  const [newSubtaskText, setNewSubtaskText] = useState('');

  // Validation state
  const [errors, setErrors] = useState({});

  // Initialize form if editing
  useEffect(() => {
    if (isEditing) {
      setTitle(editingTask.title);
      setDescription(editingTask.description || '');
      setPriority(editingTask.priority);
      setCategory(editingTask.category || 'General');
      setDueDate(editingTask.dueDate || '');
      setSubtasks(editingTask.subtasks?.map(st => st.title) || []);
    } else {
      // Default due date to today
      const today = new Date().toISOString().split('T')[0];
      setDueDate(today);
    }
  }, [editingTask, isEditing]);

  // Set date helpers
  const setQuickDate = (daysAhead) => {
    const d = new Date();
    d.setDate(d.getDate() + daysAhead);
    setDueDate(d.toISOString().split('T')[0]);
  };

  // Add subtask helper (local to form, before saving)
  const handleAddSubtask = () => {
    if (!newSubtaskText.trim()) return;
    setSubtasks([...subtasks, newSubtaskText.trim()]);
    setNewSubtaskText('');
  };

  // Remove subtask helper
  const handleRemoveSubtask = (index) => {
    setSubtasks(subtasks.filter((_, idx) => idx !== index));
  };

  // Handle Form Submission with Validation
  const handleSave = async () => {
    const newErrors = {};

    if (!title.trim()) {
      newErrors.title = 'Task Title is required';
    } else if (title.trim().length < 3) {
      newErrors.title = 'Title must be at least 3 characters';
    }

    // Due date format validation: YYYY-MM-DD
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (dueDate && !dateRegex.test(dueDate)) {
      newErrors.dueDate = 'Due Date must follow YYYY-MM-DD format';
    } else if (dueDate) {
      const selected = new Date(dueDate);
      const today = new Date();
      today.setHours(0,0,0,0);
      if (selected < today && !isEditing) {
        newErrors.dueDate = 'Due Date cannot be in the past';
      }
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    // Clear validation errors
    setErrors({});

    try {
      if (isEditing) {
        // Edit Task
        await updateTask(editingTask.id, {
          title,
          description,
          priority,
          category,
          dueDate,
          // note: editing subtasks is handled here by updating the subtasks list
          // mapping back to the subtask structure
          subtasks: subtasks.map((st, i) => {
            const existingSt = editingTask.subtasks?.find(es => es.title === st);
            return {
              id: existingSt?.id || `st-${Date.now()}-${i}`,
              title: st,
              completed: existingSt?.completed || false
            };
          })
        });
      } else {
        // Create Task
        await addTask({
          title,
          description,
          priority,
          category,
          dueDate,
          subtasks
        });
      }
      navigation.goBack();
    } catch (err) {
      console.error(err);
      Alert.alert('Save Failed', 'An error occurred while saving the task.');
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: activeColors.background }]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        {/* Top Header Row */}
        <View style={[styles.header, { borderBottomColor: activeColors.border }]}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={activeColors.text} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: activeColors.text }]}>
            {isEditing ? 'Modify Task' : 'New Task'}
          </Text>
          <TouchableOpacity onPress={handleSave} style={styles.saveHeaderButton}>
            <Text style={[styles.saveHeaderText, { color: activeColors.primary }]}>Save</Text>
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
          
          {/* Title Input */}
          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: activeColors.text }]}>Task Title *</Text>
            <TextInput
              style={[
                styles.textInput, 
                { 
                  backgroundColor: activeColors.card, 
                  borderColor: errors.title ? activeColors.danger : activeColors.border,
                  color: activeColors.text 
                }
              ]}
              placeholder="e.g. Complete math assignment"
              placeholderTextColor={activeColors.textMuted}
              value={title}
              onChangeText={(txt) => {
                setTitle(txt);
                if (errors.title) setErrors({ ...errors, title: null });
              }}
            />
            {errors.title && (
              <Text style={[styles.errorText, { color: activeColors.danger }]}>{errors.title}</Text>
            )}
          </View>

          {/* Description Input */}
          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: activeColors.text }]}>Description</Text>
            <TextInput
              style={[
                styles.textInput, 
                styles.textArea,
                { 
                  backgroundColor: activeColors.card, 
                  borderColor: activeColors.border,
                  color: activeColors.text 
                }
              ]}
              placeholder="Write down any notes or details..."
              placeholderTextColor={activeColors.textMuted}
              multiline
              numberOfLines={4}
              value={description}
              onChangeText={setDescription}
              textAlignVertical="top"
            />
          </View>

          {/* Priority Options */}
          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: activeColors.text }]}>Priority Label</Text>
            <View style={styles.priorityContainer}>
              {[
                { name: 'low', label: 'Low', color: activeColors.priorityLow },
                { name: 'medium', label: 'Medium', color: activeColors.priorityMedium },
                { name: 'high', label: 'High', color: activeColors.priorityHigh }
              ].map((prio) => (
                <TouchableOpacity
                  key={prio.name}
                  style={[
                    styles.priorityButton,
                    { borderColor: activeColors.border },
                    priority === prio.name && { 
                      backgroundColor: prio.color + '20',
                      borderColor: prio.color 
                    }
                  ]}
                  onPress={() => setPriority(prio.name)}
                >
                  <View style={[styles.priorityDot, { backgroundColor: prio.color }]} />
                  <Text style={[
                    styles.priorityText, 
                    { color: priority === prio.name ? prio.color : activeColors.textMuted }
                  ]}>
                    {prio.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Category Selector */}
          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: activeColors.text }]}>Category Tag</Text>
            <View style={styles.categoryContainer}>
              {CATEGORIES.map((cat) => (
                <TouchableOpacity
                  key={cat}
                  style={[
                    styles.categoryTag,
                    { 
                      backgroundColor: activeColors.card,
                      borderColor: activeColors.border 
                    },
                    category === cat && { 
                      backgroundColor: activeColors.primaryLight + '50',
                      borderColor: activeColors.primary 
                    }
                  ]}
                  onPress={() => setCategory(cat)}
                >
                  <Text style={[
                    styles.categoryText, 
                    { color: category === cat ? activeColors.primary : activeColors.textMuted }
                  ]}>
                    {cat}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Due Date Helper */}
          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: activeColors.text }]}>Due Date (YYYY-MM-DD)</Text>
            <TextInput
              style={[
                styles.textInput, 
                { 
                  backgroundColor: activeColors.card, 
                  borderColor: errors.dueDate ? activeColors.danger : activeColors.border,
                  color: activeColors.text 
                }
              ]}
              placeholder="YYYY-MM-DD"
              placeholderTextColor={activeColors.textMuted}
              value={dueDate}
              onChangeText={(txt) => {
                setDueDate(txt);
                if (errors.dueDate) setErrors({ ...errors, dueDate: null });
              }}
            />
            {errors.dueDate && (
              <Text style={[styles.errorText, { color: activeColors.danger }]}>{errors.dueDate}</Text>
            )}

            {/* Quick Date Shortcuts */}
            <View style={styles.quickDatesContainer}>
              <TouchableOpacity style={[styles.quickDateBtn, { backgroundColor: activeColors.card }]} onPress={() => setQuickDate(0)}>
                <Text style={{ color: activeColors.text, fontSize: 12 }}>Today</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.quickDateBtn, { backgroundColor: activeColors.card }]} onPress={() => setQuickDate(1)}>
                <Text style={{ color: activeColors.text, fontSize: 12 }}>Tomorrow</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.quickDateBtn, { backgroundColor: activeColors.card }]} onPress={() => setQuickDate(7)}>
                <Text style={{ color: activeColors.text, fontSize: 12 }}>Next Week</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Add Subtasks Checklist Section */}
          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: activeColors.text }]}>Subtasks Checklist</Text>
            <View style={styles.addSubtaskRow}>
              <TextInput
                style={[
                  styles.subtaskInput, 
                  { 
                    backgroundColor: activeColors.card, 
                    borderColor: activeColors.border,
                    color: activeColors.text 
                  }
                ]}
                placeholder="Add subtask details..."
                placeholderTextColor={activeColors.textMuted}
                value={newSubtaskText}
                onChangeText={setNewSubtaskText}
              />
              <TouchableOpacity 
                style={[styles.addSubtaskBtn, { backgroundColor: activeColors.primary }]}
                onPress={handleAddSubtask}
              >
                <Ionicons name="add" size={20} color="#ffffff" />
              </TouchableOpacity>
            </View>

            {/* Render subtasks list before save */}
            {subtasks.length > 0 && (
              <View style={[styles.subtasksList, { borderColor: activeColors.border }]}>
                {subtasks.map((st, idx) => (
                  <View key={idx} style={[styles.subtaskItem, { borderBottomColor: idx < subtasks.length - 1 ? activeColors.border : 'transparent' }]}>
                    <Text style={[styles.subtaskText, { color: activeColors.text }]}>{st}</Text>
                    <TouchableOpacity onPress={() => handleRemoveSubtask(idx)}>
                      <Ionicons name="trash-outline" size={16} color={activeColors.danger} />
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            )}
          </View>

          {/* Save Action Button */}
          <TouchableOpacity 
            style={[styles.saveButton, { backgroundColor: activeColors.primary }]} 
            onPress={handleSave}
            activeOpacity={0.8}
          >
            <Text style={styles.saveButtonText}>
              {isEditing ? 'Update Task Item' : 'Create Task'}
            </Text>
          </TouchableOpacity>

        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    height: 56,
    borderBottomWidth: 1,
  },
  backButton: {
    padding: spacing.xs,
  },
  headerTitle: {
    fontSize: typography.h2.fontSize,
    fontWeight: typography.bold,
  },
  saveHeaderButton: {
    padding: spacing.xs,
  },
  saveHeaderText: {
    fontSize: 16,
    fontWeight: typography.bold,
  },
  scrollContent: {
    padding: spacing.md,
    paddingBottom: 40,
  },
  inputGroup: {
    marginBottom: spacing.lg,
  },
  label: {
    fontSize: typography.bodySm.fontSize,
    fontWeight: typography.semiBold,
    marginBottom: spacing.xs,
  },
  textInput: {
    height: 48,
    borderRadius: 8,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    fontSize: 15,
  },
  textArea: {
    height: 100,
    paddingVertical: spacing.sm,
  },
  errorText: {
    fontSize: 12,
    marginTop: 4,
    fontWeight: typography.medium,
  },
  priorityContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  priorityButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 40,
    borderRadius: 8,
    borderWidth: 1,
    marginHorizontal: 3,
  },
  priorityDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  priorityText: {
    fontSize: 13,
    fontWeight: typography.bold,
  },
  categoryContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  categoryTag: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    marginRight: 8,
    marginBottom: 8,
  },
  categoryText: {
    fontSize: 12,
    fontWeight: typography.bold,
  },
  quickDatesContainer: {
    flexDirection: 'row',
    marginTop: spacing.sm,
  },
  quickDateBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    marginRight: 8,
  },
  addSubtaskRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  subtaskInput: {
    flex: 1,
    height: 44,
    borderRadius: 8,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    fontSize: 14,
  },
  addSubtaskBtn: {
    width: 44,
    height: 44,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: spacing.sm,
  },
  subtasksList: {
    marginTop: spacing.sm,
    borderWidth: 1,
    borderRadius: 8,
    overflow: 'hidden',
  },
  subtaskItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.sm,
    borderBottomWidth: 1,
  },
  subtaskText: {
    fontSize: 13,
    fontWeight: typography.medium,
    flex: 1,
  },
  saveButton: {
    height: 50,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: spacing.md,
  },
  saveButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: typography.bold,
  }
});

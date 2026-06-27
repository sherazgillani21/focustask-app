// src/screens/TaskDetails.js
import React, { useState } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  ScrollView, 
  TouchableOpacity, 
  TextInput,
  Alert
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTasks } from '../context/TaskContext';
import { colors, spacing, typography } from '../theme/theme';

export default function TaskDetails({ route, navigation }) {
  const { taskId } = route.params;
  const { 
    tasks, 
    toggleTaskComplete, 
    deleteTask, 
    addSubtask, 
    toggleSubtask, 
    deleteSubtask,
    themeMode 
  } = useTasks();

  const activeColors = colors[themeMode];
  const [newSubtask, setNewSubtask] = useState('');

  // Find the current task
  const task = tasks.find(t => t.id === taskId);

  if (!task) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: activeColors.background, justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={{ color: activeColors.text }}>Task not found or was deleted.</Text>
        <TouchableOpacity style={[styles.backToDash, { backgroundColor: activeColors.primary }]} onPress={() => navigation.goBack()}>
          <Text style={{ color: '#ffffff', fontWeight: 'bold' }}>Back to Dashboard</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const isCompleted = task.status === 'completed';
  
  // Format Date String helper
  const formatDate = (dateStr) => {
    if (!dateStr) return 'N/A';
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (e) {
      return dateStr;
    }
  };

  // Get priority label styled
  const getPriorityStyle = (priority) => {
    switch (priority.toLowerCase()) {
      case 'high':
        return { color: activeColors.priorityHigh, bg: activeColors.priorityHigh + '20' };
      case 'medium':
        return { color: activeColors.priorityMedium, bg: activeColors.priorityMedium + '20' };
      case 'low':
      default:
        return { color: activeColors.priorityLow, bg: activeColors.priorityLow + '20' };
    }
  };

  const priorityStyle = getPriorityStyle(task.priority);

  // Add subtask handler
  const handleAddSubtask = () => {
    if (!newSubtask.trim()) return;
    addSubtask(task.id, newSubtask);
    setNewSubtask('');
  };

  // Delete task alert
  const handleDeleteTask = () => {
    Alert.alert(
      'Delete Task',
      'Are you sure you want to permanently delete this task?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: () => {
            deleteTask(task.id);
            navigation.goBack();
          } 
        }
      ]
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: activeColors.background }]}>
      {/* Header Navigation */}
      <View style={[styles.header, { borderBottomColor: activeColors.border }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={activeColors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: activeColors.text }]}>Task Details</Text>
        <TouchableOpacity 
          onPress={() => navigation.navigate('TaskForm', { task })}
          style={styles.editHeaderButton}
        >
          <Ionicons name="create-outline" size={22} color={activeColors.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        
        {/* Title and Complete Toggle Card */}
        <View style={[styles.card, { backgroundColor: activeColors.card, borderColor: activeColors.border }]}>
          <View style={styles.titleRow}>
            <TouchableOpacity 
              style={[
                styles.checkCircle, 
                { borderColor: isCompleted ? activeColors.success : activeColors.textMuted },
                isCompleted && { backgroundColor: activeColors.successLight }
              ]}
              onPress={() => toggleTaskComplete(task.id)}
            >
              {isCompleted && (
                <Ionicons name="checkmark" size={18} color={activeColors.success} />
              )}
            </TouchableOpacity>
            <Text style={[
              styles.taskTitle, 
              { color: activeColors.text },
              isCompleted && styles.completedText
            ]}>
              {task.title}
            </Text>
          </View>

          {/* Metadata Badges */}
          <View style={styles.metaRow}>
            <View style={[styles.badge, { backgroundColor: priorityStyle.bg }]}>
              <View style={[styles.bullet, { backgroundColor: priorityStyle.color }]} />
              <Text style={[styles.badgeText, { color: priorityStyle.color }]}>
                {task.priority.toUpperCase()} PRIORITY
              </Text>
            </View>

            {task.category && (
              <View style={[styles.badge, { backgroundColor: activeColors.primaryLight + '50' }]}>
                <Text style={[styles.badgeText, { color: activeColors.primary }]}>
                  {task.category.toUpperCase()}
                </Text>
              </View>
            )}
          </View>
        </View>

        {/* Due Date Indicator */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: activeColors.text }]}>Due Date</Text>
          <View style={[styles.dateRow, { backgroundColor: activeColors.card, borderColor: activeColors.border }]}>
            <Ionicons name="calendar" size={18} color={activeColors.primary} style={{ marginRight: 8 }} />
            <Text style={[styles.dateText, { color: activeColors.text }]}>
              {task.dueDate ? task.dueDate : 'No due date set'}
            </Text>
          </View>
        </View>

        {/* Description Section */}
        {task.description ? (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: activeColors.text }]}>Description</Text>
            <View style={[styles.descBox, { backgroundColor: activeColors.card, borderColor: activeColors.border }]}>
              <Text style={[styles.descText, { color: activeColors.text }]}>
                {task.description}
              </Text>
            </View>
          </View>
        ) : null}

        {/* Checklist Subtasks Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: activeColors.text }]}>
            Subtasks Checklist ({task.subtasks?.filter(st => st.completed).length || 0}/{task.subtasks?.length || 0})
          </Text>
          
          <View style={[styles.checklistCard, { backgroundColor: activeColors.card, borderColor: activeColors.border }]}>
            {/* Render Checklist */}
            {task.subtasks && task.subtasks.length > 0 ? (
              task.subtasks.map((st) => (
                <View key={st.id} style={[styles.subtaskItem, { borderBottomColor: activeColors.border }]}>
                  <TouchableOpacity 
                    style={styles.subtaskCheckRow} 
                    onPress={() => toggleSubtask(task.id, st.id)}
                  >
                    <Ionicons 
                      name={st.completed ? "checkbox" : "square-outline"} 
                      size={20} 
                      color={st.completed ? activeColors.success : activeColors.textMuted} 
                      style={{ marginRight: 8 }}
                    />
                    <Text style={[
                      styles.subtaskText, 
                      { color: activeColors.text },
                      st.completed && styles.completedText
                    ]}>
                      {st.title}
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => deleteSubtask(task.id, st.id)}>
                    <Ionicons name="close" size={20} color={activeColors.danger} />
                  </TouchableOpacity>
                </View>
              ))
            ) : (
              <Text style={[styles.emptySubtasksText, { color: activeColors.textMuted }]}>
                No subtasks defined. Create one below to break down this task.
              </Text>
            )}

            {/* Add Subtask Input */}
            <View style={styles.addSubtaskRow}>
              <TextInput
                style={[
                  styles.subtaskInput, 
                  { 
                    backgroundColor: activeColors.background, 
                    borderColor: activeColors.border,
                    color: activeColors.text 
                  }
                ]}
                placeholder="Add checklist subtask..."
                placeholderTextColor={activeColors.textMuted}
                value={newSubtask}
                onChangeText={setNewSubtask}
              />
              <TouchableOpacity 
                style={[styles.addSubtaskBtn, { backgroundColor: activeColors.primary }]}
                onPress={handleAddSubtask}
              >
                <Ionicons name="arrow-up" size={16} color="#ffffff" />
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Activity logs & timelines */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: activeColors.text }]}>Activity Logs</Text>
          <View style={[styles.logsCard, { backgroundColor: activeColors.card, borderColor: activeColors.border }]}>
            <View style={styles.logItem}>
              <View style={[styles.logIndicator, { backgroundColor: activeColors.success }]} />
              <Text style={[styles.logText, { color: activeColors.text }]}>
                Created: <Text style={{ fontWeight: 'normal', color: activeColors.textMuted }}>{formatDate(task.createdAt)}</Text>
              </Text>
            </View>

            <View style={styles.logItem}>
              <View style={[styles.logIndicator, { backgroundColor: activeColors.primary }]} />
              <Text style={[styles.logText, { color: activeColors.text }]}>
                Last Modified: <Text style={{ fontWeight: 'normal', color: activeColors.textMuted }}>{formatDate(task.updatedAt)}</Text>
              </Text>
            </View>

            {task.completedAt && (
              <View style={styles.logItem}>
                <View style={[styles.logIndicator, { backgroundColor: activeColors.success }]} />
                <Text style={[styles.logText, { color: activeColors.text }]}>
                  Finished: <Text style={{ fontWeight: 'normal', color: activeColors.textMuted }}>{formatDate(task.completedAt)}</Text>
                </Text>
              </View>
            )}
          </View>
        </View>

      </ScrollView>

      {/* Bottom Action Footer */}
      <View style={[styles.footer, { borderTopColor: activeColors.border, backgroundColor: activeColors.card }]}>
        <TouchableOpacity 
          style={[styles.footerBtn, { borderColor: activeColors.border, borderWidth: 1 }]}
          onPress={() => navigation.navigate('TaskForm', { task })}
        >
          <Ionicons name="create-outline" size={18} color={activeColors.text} style={{ marginRight: 6 }} />
          <Text style={[styles.footerBtnText, { color: activeColors.text }]}>Edit</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.footerBtn, { backgroundColor: activeColors.danger }]}
          onPress={handleDeleteTask}
        >
          <Ionicons name="trash-outline" size={18} color="#ffffff" style={{ marginRight: 6 }} />
          <Text style={[styles.footerBtnText, { color: '#ffffff' }]}>Delete</Text>
        </TouchableOpacity>
      </View>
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
  editHeaderButton: {
    padding: spacing.xs,
  },
  backToDash: {
    marginTop: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 8,
  },
  scrollContent: {
    padding: spacing.md,
    paddingBottom: 100, // safe space for absolute footer
  },
  card: {
    padding: spacing.md,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: spacing.lg,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: spacing.md,
  },
  checkCircle: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
    marginTop: 2,
  },
  taskTitle: {
    fontSize: 20,
    fontWeight: typography.bold,
    flex: 1,
    lineHeight: 26,
  },
  completedText: {
    textDecorationLine: 'line-through',
    opacity: 0.6,
  },
  metaRow: {
    flexDirection: 'row',
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    marginRight: spacing.sm,
  },
  bullet: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 6,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: typography.bold,
  },
  section: {
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    fontSize: typography.h3.fontSize,
    fontWeight: typography.bold,
    marginBottom: spacing.sm,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    borderRadius: 8,
    borderWidth: 1,
  },
  dateText: {
    fontSize: 14,
    fontWeight: typography.semiBold,
  },
  descBox: {
    padding: spacing.md,
    borderRadius: 8,
    borderWidth: 1,
  },
  descText: {
    fontSize: 15,
    lineHeight: 22,
  },
  checklistCard: {
    borderRadius: 8,
    borderWidth: 1,
    padding: spacing.md,
  },
  subtaskItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
  },
  subtaskCheckRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  subtaskText: {
    fontSize: 14,
    fontWeight: typography.medium,
  },
  emptySubtasksText: {
    fontSize: 13,
    textAlign: 'center',
    paddingVertical: spacing.md,
  },
  addSubtaskRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.md,
  },
  subtaskInput: {
    flex: 1,
    height: 40,
    borderRadius: 6,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    fontSize: 13,
  },
  addSubtaskBtn: {
    width: 40,
    height: 40,
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: spacing.sm,
  },
  logsCard: {
    borderRadius: 8,
    borderWidth: 1,
    padding: spacing.md,
  },
  logItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  logIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: spacing.sm,
  },
  logText: {
    fontSize: 12,
    fontWeight: typography.bold,
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 70,
    borderTopWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
  },
  footerBtn: {
    flex: 1,
    flexDirection: 'row',
    height: 44,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 6,
  },
  footerBtnText: {
    fontSize: 14,
    fontWeight: typography.bold,
  }
});

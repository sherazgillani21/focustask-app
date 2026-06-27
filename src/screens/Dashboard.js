// src/screens/Dashboard.js
import React, { useState, useMemo } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  TextInput, 
  FlatList, 
  TouchableOpacity, 
  StatusBar,
  ScrollView,
  Platform
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTasks } from '../context/TaskContext';
import { TaskItem } from '../components/TaskItem';
import { colors, spacing, typography, shadows } from '../theme/theme';

export default function Dashboard({ navigation }) {
  const { 
    tasks, 
    loading, 
    themeMode, 
    toggleTaskComplete, 
    deleteTask
  } = useTasks();

  const activeColors = colors[themeMode];

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // all, pending, completed
  const [priorityFilter, setPriorityFilter] = useState('all'); // all, high, medium, low
  const [sortBy, setSortBy] = useState('dueDate'); // dueDate, priority, createdAt

  // Calculate statistics
  const stats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter(t => t.status === 'completed').length;
    const pending = total - completed;
    const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { total, completed, pending, percent };
  }, [tasks]);

  // Handle Filtering & Sorting
  const filteredTasks = useMemo(() => {
    return tasks
      .filter(task => {
        // Search query filter
        const matchesSearch = 
          task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          task.description.toLowerCase().includes(searchQuery.toLowerCase());
        
        // Status filter
        const matchesStatus = 
          statusFilter === 'all' || 
          (statusFilter === 'completed' && task.status === 'completed') ||
          (statusFilter === 'pending' && task.status !== 'completed');

        // Priority filter
        const matchesPriority = 
          priorityFilter === 'all' || 
          task.priority.toLowerCase() === priorityFilter.toLowerCase();

        return matchesSearch && matchesStatus && matchesPriority;
      })
      .sort((a, b) => {
        if (sortBy === 'dueDate') {
          return new Date(a.dueDate || 0) - new Date(b.dueDate || 0);
        }
        if (sortBy === 'priority') {
          const priorityWeight = { high: 3, medium: 2, low: 1 };
          return (priorityWeight[b.priority] || 0) - (priorityWeight[a.priority] || 0);
        }
        // default createdAt
        return new Date(b.createdAt) - new Date(a.createdAt);
      });
  }, [tasks, searchQuery, statusFilter, priorityFilter, sortBy]);

  // Navigate to Form (New task)
  const handleAddNewTask = () => {
    navigation.navigate('TaskForm', { task: null });
  };

  // Navigate to Form (Edit task)
  const handleEditTask = (task) => {
    navigation.navigate('TaskForm', { task });
  };

  // Navigate to Details
  const handlePressDetails = (task) => {
    navigation.navigate('TaskDetails', { taskId: task.id });
  };

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: activeColors.background, justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={{ color: activeColors.text }}>Loading Workspace...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: activeColors.background }]}>
      <StatusBar barStyle={themeMode === 'dark' ? 'light-content' : 'dark-content'} />
      
      {/* Header Info Area */}
      <View style={styles.header}>
        <View>
          <Text style={[styles.headerSubtitle, { color: activeColors.textMuted }]}>
            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
          </Text>
          <Text style={[styles.headerTitle, { color: activeColors.text }]}>Focus Dashboard</Text>
        </View>

      </View>

      {/* Progress Cards */}
      <View style={[styles.progressCard, { backgroundColor: activeColors.card, borderColor: activeColors.border }]}>
        <View style={styles.progressTextContainer}>
          <Text style={[styles.progressTitle, { color: activeColors.text }]}>Daily Completion</Text>
          <Text style={[styles.progressCount, { color: activeColors.textMuted }]}>
            {stats.completed} of {stats.total} tasks finished
          </Text>
        </View>
        <View style={styles.progressIndicatorWrapper}>
          <View style={styles.progressBarBackground}>
            <View 
              style={[
                styles.progressBarFill, 
                { 
                  backgroundColor: activeColors.primary,
                  width: `${stats.percent}%` 
                }
              ]} 
            />
          </View>
          <Text style={[styles.progressPercentText, { color: activeColors.text }]}>
            {stats.percent}%
          </Text>
        </View>
      </View>

      {/* Search Input */}
      <View style={styles.searchSection}>
        <View style={[styles.searchBar, { backgroundColor: activeColors.card, borderColor: activeColors.border }]}>
          <Ionicons name="search-outline" size={18} color={activeColors.textMuted} style={styles.searchIcon} />
          <TextInput
            style={[styles.searchInput, { color: activeColors.text }]}
            placeholder="Search tasks..."
            placeholderTextColor={activeColors.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery ? (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={16} color={activeColors.textMuted} />
            </TouchableOpacity>
          ) : null}
        </View>
      </View>

      {/* Filters (Horizontal Scrolling) */}
      <View style={styles.filtersContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterScrollView}>
          {/* Status Filters */}
          <Text style={[styles.filterGroupLabel, { color: activeColors.textMuted }]}>Status:</Text>
          {['all', 'pending', 'completed'].map((status) => (
            <TouchableOpacity
              key={status}
              style={[
                styles.filterBadge,
                { backgroundColor: statusFilter === status ? activeColors.primaryLight + '50' : 'transparent' },
                statusFilter === status && { borderColor: activeColors.primary }
              ]}
              onPress={() => setStatusFilter(status)}
            >
              <Text 
                style={[
                  styles.filterText, 
                  { color: statusFilter === status ? activeColors.primary : activeColors.textMuted }
                ]}
              >
                {status.charAt(0).toUpperCase() + status.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}

          <View style={[styles.divider, { backgroundColor: activeColors.border }]} />

          {/* Priority Filters */}
          <Text style={[styles.filterGroupLabel, { color: activeColors.textMuted }]}>Priority:</Text>
          {['all', 'high', 'medium', 'low'].map((prio) => (
            <TouchableOpacity
              key={prio}
              style={[
                styles.filterBadge,
                { backgroundColor: priorityFilter === prio ? activeColors.primaryLight + '50' : 'transparent' },
                priorityFilter === prio && { borderColor: activeColors.primary }
              ]}
              onPress={() => setPriorityFilter(prio)}
            >
              <Text 
                style={[
                  styles.filterText, 
                  { color: priorityFilter === prio ? activeColors.primary : activeColors.textMuted }
                ]}
              >
                {prio.charAt(0).toUpperCase() + prio.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Sort selection bar */}
      <View style={styles.sortBar}>
        <Text style={[styles.sortLabel, { color: activeColors.textMuted }]}>
          Showing {filteredTasks.length} tasks
        </Text>
        <View style={styles.sortOptions}>
          <TouchableOpacity 
            style={styles.sortOptionButton} 
            onPress={() => {
              const options = ['dueDate', 'priority', 'createdAt'];
              const nextIndex = (options.indexOf(sortBy) + 1) % options.length;
              setSortBy(options[nextIndex]);
            }}
          >
            <Ionicons name="swap-vertical-outline" size={14} color={activeColors.primary} style={{ marginRight: 4 }} />
            <Text style={[styles.sortOptionText, { color: activeColors.primary }]}>
              Sort: {sortBy === 'dueDate' ? 'Due Date' : sortBy === 'priority' ? 'Priority' : 'Created'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Tasks List */}
      <FlatList
        data={filteredTasks}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TaskItem
            task={item}
            theme={themeMode}
            onToggleComplete={toggleTaskComplete}
            onDelete={deleteTask}
            onEdit={handleEditTask}
            onPressDetails={handlePressDetails}
          />
        )}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="checkmark-done-circle-outline" size={64} color={activeColors.textMuted + '80'} />
            <Text style={[styles.emptyTitle, { color: activeColors.text }]}>No Tasks Found</Text>
            <Text style={[styles.emptySubtitle, { color: activeColors.textMuted }]}>
              {searchQuery || statusFilter !== 'all' || priorityFilter !== 'all' 
                ? 'Try adjusting your filters or search terms.' 
                : 'Enjoy a clean state, or click the button below to add a new task.'}
            </Text>
          </View>
        }
      />

      {/* Add Task FAB */}
      <TouchableOpacity 
        style={[styles.fab, { backgroundColor: activeColors.primary }]} 
        onPress={handleAddNewTask}
        activeOpacity={0.8}
      >
        <Ionicons name="add" size={28} color="#ffffff" />
      </TouchableOpacity>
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
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
  },
  headerSubtitle: {
    fontSize: typography.caption.fontSize,
    fontWeight: typography.medium,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  headerTitle: {
    fontSize: typography.h1.fontSize,
    fontWeight: typography.h1.fontWeight,
    letterSpacing: typography.h1.letterSpacing,
  },
  headerButtons: {
    flexDirection: 'row',
  },
  headerIconButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  progressCard: {
    margin: spacing.md,
    padding: spacing.md,
    borderRadius: 16,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  progressTextContainer: {
    flex: 1,
  },
  progressTitle: {
    fontSize: typography.h3.fontSize,
    fontWeight: typography.bold,
  },
  progressCount: {
    fontSize: typography.bodySm.fontSize,
    marginTop: 2,
  },
  progressIndicatorWrapper: {
    alignItems: 'center',
    marginLeft: spacing.md,
  },
  progressBarBackground: {
    width: 80,
    height: 8,
    backgroundColor: '#e2e8f0',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 4,
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  progressPercentText: {
    fontSize: typography.caption.fontSize,
    fontWeight: typography.bold,
  },
  searchSection: {
    paddingHorizontal: spacing.md,
    marginBottom: spacing.sm,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: spacing.sm,
    height: 40,
  },
  searchIcon: {
    marginRight: 6,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    height: '100%',
    padding: 0, // Reset default padding in android
  },
  filtersContainer: {
    marginBottom: spacing.sm,
  },
  filterScrollView: {
    alignItems: 'center',
    paddingHorizontal: spacing.md,
  },
  filterGroupLabel: {
    fontSize: 11,
    fontWeight: typography.bold,
    marginRight: 6,
    textTransform: 'uppercase',
  },
  filterBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'transparent',
    marginRight: 6,
  },
  filterText: {
    fontSize: 12,
    fontWeight: typography.semiBold,
  },
  divider: {
    width: 1,
    height: 20,
    marginHorizontal: 10,
  },
  sortBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    marginBottom: spacing.xs,
  },
  sortLabel: {
    fontSize: 12,
    fontWeight: typography.medium,
  },
  sortOptions: {
    flexDirection: 'row',
  },
  sortOptionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
  },
  sortOptionText: {
    fontSize: 12,
    fontWeight: typography.bold,
  },
  listContainer: {
    paddingHorizontal: spacing.md,
    paddingBottom: 80, // Safe space for FAB
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    paddingHorizontal: spacing.xl,
  },
  emptyTitle: {
    fontSize: typography.h2.fontSize,
    fontWeight: typography.bold,
    marginTop: spacing.md,
    marginBottom: spacing.xs,
  },
  emptySubtitle: {
    fontSize: typography.bodySm.fontSize,
    textAlign: 'center',
    lineHeight: 18,
  },
  fab: {
    position: 'absolute',
    bottom: spacing.lg,
    right: spacing.lg,
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    ...Platform.select({
      ios: shadows.medium,
      android: shadows.medium,
      default: {
        boxShadow: '0px 4px 12px rgba(99, 102, 241, 0.4)',
      }
    })
  }
});

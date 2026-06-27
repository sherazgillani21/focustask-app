// src/screens/Analytics.js
import React, { useMemo } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  ScrollView,
  Dimensions,
  Platform
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTasks } from '../context/TaskContext';
import { colors, spacing, typography, shadows } from '../theme/theme';

export default function Analytics() {
  const { tasks, themeMode } = useTasks();
  const activeColors = colors[themeMode];

  // Perform analytical calculations
  const analyticsData = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter(t => t.status === 'completed').length;
    const pending = total - completed;
    const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

    // Breakdown by Priority
    const priorityStats = {
      high: { total: 0, completed: 0 },
      medium: { total: 0, completed: 0 },
      low: { total: 0, completed: 0 }
    };

    // Breakdown by Category
    const categoryStats = {};

    tasks.forEach(task => {
      const prio = task.priority.toLowerCase();
      if (priorityStats[prio]) {
        priorityStats[prio].total += 1;
        if (task.status === 'completed') {
          priorityStats[prio].completed += 1;
        }
      }

      const cat = task.category || 'General';
      if (!categoryStats[cat]) {
        categoryStats[cat] = { total: 0, completed: 0 };
      }
      categoryStats[cat].total += 1;
      if (task.status === 'completed') {
        categoryStats[cat].completed += 1;
      }
    });

    return {
      total,
      completed,
      pending,
      completionRate,
      priorityStats,
      categoryStats: Object.entries(categoryStats).map(([name, data]) => ({
        name,
        ...data,
        rate: data.total > 0 ? Math.round((data.completed / data.total) * 100) : 0
      })).sort((a, b) => b.total - a.total)
    };
  }, [tasks]);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: activeColors.background }]}>
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: activeColors.border }]}>
        <Text style={[styles.headerTitle, { color: activeColors.text }]}>Productivity Analytics</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* Core Stats Grid */}
        <View style={styles.statsGrid}>
          {/* Card 1: Completion Rate */}
          <View style={[styles.statCard, { backgroundColor: activeColors.card, borderColor: activeColors.border, flex: 2, minWidth: '100%' }]}>
            <Text style={[styles.statLabel, { color: activeColors.textMuted }]}>Completion Rate</Text>
            <View style={styles.completionRateContainer}>
              <Text style={[styles.completionRateText, { color: activeColors.primary }]}>
                {analyticsData.completionRate}%
              </Text>
              <View style={styles.progressTrack}>
                <View 
                  style={[
                    styles.progressFill, 
                    { 
                      backgroundColor: activeColors.primary,
                      width: `${analyticsData.completionRate}%` 
                    }
                  ]} 
                />
              </View>
            </View>
            <Text style={[styles.statHint, { color: activeColors.textMuted }]}>
              Keep pushing! Complete pending tasks to hit 100%.
            </Text>
          </View>

          {/* Card 2: Total Tasks */}
          <View style={[styles.statCard, { backgroundColor: activeColors.card, borderColor: activeColors.border }]}>
            <Ionicons name="documents-outline" size={20} color={activeColors.primary} style={{ marginBottom: 4 }} />
            <Text style={[styles.statLabel, { color: activeColors.textMuted }]}>Total Tasks</Text>
            <Text style={[styles.statVal, { color: activeColors.text }]}>{analyticsData.total}</Text>
          </View>

          {/* Card 3: Pending */}
          <View style={[styles.statCard, { backgroundColor: activeColors.card, borderColor: activeColors.border }]}>
            <Ionicons name="hourglass-outline" size={20} color={activeColors.warning} style={{ marginBottom: 4 }} />
            <Text style={[styles.statLabel, { color: activeColors.textMuted }]}>Pending</Text>
            <Text style={[styles.statVal, { color: activeColors.text }]}>{analyticsData.pending}</Text>
          </View>

          {/* Card 4: Completed */}
          <View style={[styles.statCard, { backgroundColor: activeColors.card, borderColor: activeColors.border }]}>
            <Ionicons name="checkmark-done-outline" size={20} color={activeColors.success} style={{ marginBottom: 4 }} />
            <Text style={[styles.statLabel, { color: activeColors.textMuted }]}>Completed</Text>
            <Text style={[styles.statVal, { color: activeColors.text }]}>{analyticsData.completed}</Text>
          </View>
        </View>

        {/* Priority Breakdown (Beautiful horizontal bars) */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: activeColors.text }]}>Breakdown by Priority</Text>
          <View style={[styles.chartCard, { backgroundColor: activeColors.card, borderColor: activeColors.border }]}>
            
            {/* High Priority */}
            <View style={styles.chartBarRow}>
              <View style={styles.chartBarLabelRow}>
                <Text style={[styles.chartBarLabel, { color: activeColors.text }]}>High Priority</Text>
                <Text style={[styles.chartBarCount, { color: activeColors.textMuted }]}>
                  {analyticsData.priorityStats.high.completed}/{analyticsData.priorityStats.high.total}
                </Text>
              </View>
              <View style={styles.chartTrack}>
                <View 
                  style={[
                    styles.chartFill, 
                    { 
                      backgroundColor: activeColors.priorityHigh,
                      width: `${analyticsData.priorityStats.high.total > 0 ? (analyticsData.priorityStats.high.completed / analyticsData.priorityStats.high.total) * 100 : 0}%` 
                    }
                  ]} 
                />
              </View>
            </View>

            {/* Medium Priority */}
            <View style={styles.chartBarRow}>
              <View style={styles.chartBarLabelRow}>
                <Text style={[styles.chartBarLabel, { color: activeColors.text }]}>Medium Priority</Text>
                <Text style={[styles.chartBarCount, { color: activeColors.textMuted }]}>
                  {analyticsData.priorityStats.medium.completed}/{analyticsData.priorityStats.medium.total}
                </Text>
              </View>
              <View style={styles.chartTrack}>
                <View 
                  style={[
                    styles.chartFill, 
                    { 
                      backgroundColor: activeColors.priorityMedium,
                      width: `${analyticsData.priorityStats.medium.total > 0 ? (analyticsData.priorityStats.medium.completed / analyticsData.priorityStats.medium.total) * 100 : 0}%` 
                    }
                  ]} 
                />
              </View>
            </View>

            {/* Low Priority */}
            <View style={styles.chartBarRow}>
              <View style={styles.chartBarLabelRow}>
                <Text style={[styles.chartBarLabel, { color: activeColors.text }]}>Low Priority</Text>
                <Text style={[styles.chartBarCount, { color: activeColors.textMuted }]}>
                  {analyticsData.priorityStats.low.completed}/{analyticsData.priorityStats.low.total}
                </Text>
              </View>
              <View style={styles.chartTrack}>
                <View 
                  style={[
                    styles.chartFill, 
                    { 
                      backgroundColor: activeColors.priorityLow,
                      width: `${analyticsData.priorityStats.low.total > 0 ? (analyticsData.priorityStats.low.completed / analyticsData.priorityStats.low.total) * 100 : 0}%` 
                    }
                  ]} 
                />
              </View>
            </View>

          </View>
        </View>

        {/* Category Breakdown list */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: activeColors.text }]}>Category Efficiency</Text>
          <View style={[styles.chartCard, { backgroundColor: activeColors.card, borderColor: activeColors.border }]}>
            {analyticsData.categoryStats.length > 0 ? (
              analyticsData.categoryStats.map((cat, idx) => (
                <View key={cat.name} style={[styles.categoryStatRow, idx < analyticsData.categoryStats.length - 1 && { borderBottomColor: activeColors.border, borderBottomWidth: 1 }]}>
                  <View style={styles.catLeft}>
                    <Text style={[styles.catName, { color: activeColors.text }]}>{cat.name}</Text>
                    <Text style={[styles.catFraction, { color: activeColors.textMuted }]}>
                      {cat.completed} of {cat.total} tasks
                    </Text>
                  </View>
                  <View style={styles.catRight}>
                    <Text style={[styles.catPercent, { color: activeColors.primary }]}>{cat.rate}%</Text>
                    <View style={styles.miniProgressTrack}>
                      <View 
                        style={[
                          styles.miniProgressFill, 
                          { 
                            backgroundColor: activeColors.primary,
                            width: `${cat.rate}%` 
                          }
                        ]} 
                      />
                    </View>
                  </View>
                </View>
              ))
            ) : (
              <Text style={[styles.emptyStatsText, { color: activeColors.textMuted }]}>
                No category stats available. Add tasks to see visual insights.
              </Text>
            )}
          </View>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: spacing.md,
    height: 56,
    justifyContent: 'center',
    borderBottomWidth: 1,
  },
  headerTitle: {
    fontSize: typography.h2.fontSize,
    fontWeight: typography.bold,
  },
  scrollContent: {
    padding: spacing.md,
    paddingBottom: 40,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
  },
  statCard: {
    width: '48%',
    borderRadius: 12,
    borderWidth: 1,
    padding: spacing.md,
    marginBottom: spacing.md,
    ...Platform.select({
      ios: shadows.light,
      android: shadows.light,
      default: {
        boxShadow: '0px 2px 8px rgba(100, 116, 139, 0.05)'
      }
    })
  },
  statLabel: {
    fontSize: 11,
    fontWeight: typography.bold,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  statVal: {
    fontSize: 22,
    fontWeight: typography.bold,
  },
  completionRateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 6,
    marginBottom: 8,
  },
  completionRateText: {
    fontSize: 28,
    fontWeight: typography.bold,
  },
  progressTrack: {
    flex: 1,
    height: 10,
    backgroundColor: '#e2e8f0',
    borderRadius: 5,
    marginLeft: spacing.lg,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 5,
  },
  statHint: {
    fontSize: 12,
    lineHeight: 16,
  },
  section: {
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    fontSize: typography.h3.fontSize,
    fontWeight: typography.bold,
    marginBottom: spacing.sm,
  },
  chartCard: {
    borderRadius: 12,
    borderWidth: 1,
    padding: spacing.md,
  },
  chartBarRow: {
    marginBottom: spacing.md,
  },
  chartBarLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  chartBarLabel: {
    fontSize: 13,
    fontWeight: typography.semiBold,
  },
  chartBarCount: {
    fontSize: 12,
    fontWeight: typography.medium,
  },
  chartTrack: {
    height: 8,
    backgroundColor: '#e2e8f0',
    borderRadius: 4,
    overflow: 'hidden',
  },
  chartFill: {
    height: '100%',
    borderRadius: 4,
  },
  categoryStatRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.md,
  },
  catLeft: {
    flex: 1,
  },
  catName: {
    fontSize: 14,
    fontWeight: typography.semiBold,
    marginBottom: 2,
  },
  catFraction: {
    fontSize: 12,
  },
  catRight: {
    alignItems: 'flex-end',
    width: 100,
  },
  catPercent: {
    fontSize: 15,
    fontWeight: typography.bold,
    marginBottom: 4,
  },
  miniProgressTrack: {
    width: '100%',
    height: 4,
    backgroundColor: '#e2e8f0',
    borderRadius: 2,
    overflow: 'hidden',
  },
  miniProgressFill: {
    height: '100%',
    borderRadius: 2,
  },
  emptyStatsText: {
    fontSize: 13,
    textAlign: 'center',
    paddingVertical: spacing.lg,
  }
});

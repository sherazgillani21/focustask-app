// src/screens/Settings.js
import React from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  ScrollView, 
  TouchableOpacity, 
  Switch, 
  Alert
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTasks } from '../context/TaskContext';
import { colors, spacing, typography, shadows } from '../theme/theme';

export default function Settings() {
  const { 
    themeMode, 
    toggleTheme, 
    tasks
  } = useTasks();

  const activeColors = colors[themeMode];

  const handleResetApp = () => {
    Alert.alert(
      'Danger: Clear Database',
      'This will permanently delete all tasks and local configurations. This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Clear All', 
          style: 'destructive',
          onPress: async () => {
            const { storage } = require('../services/storage');
            await storage.clearAll();
            Alert.alert('Success', 'Local storage wiped. Please reload the application.');
          }
        }
      ]
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: activeColors.background }]}>
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: activeColors.border }]}>
        <Text style={[styles.headerTitle, { color: activeColors.text }]}>Settings</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* Theme Settings Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: activeColors.text }]}>Appearance</Text>
          <View style={[styles.card, { backgroundColor: activeColors.card, borderColor: activeColors.border }]}>
            <View style={styles.settingRow}>
              <View style={styles.settingLabelRow}>
                <Ionicons name="moon-outline" size={20} color={activeColors.primary} style={{ marginRight: spacing.sm }} />
                <Text style={[styles.settingLabel, { color: activeColors.text }]}>Dark Mode Theme</Text>
              </View>
              <Switch
                value={themeMode === 'dark'}
                onValueChange={toggleTheme}
                trackColor={{ false: '#767577', true: activeColors.primaryLight }}
                thumbColor={themeMode === 'dark' ? activeColors.primary : '#f4f3f4'}
              />
            </View>
          </View>
        </View>

        {/* Database cleanup operations */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: activeColors.text }]}>Data Operations</Text>
          <View style={[styles.card, { backgroundColor: activeColors.card, borderColor: activeColors.border }]}>
            <TouchableOpacity style={styles.dangerRow} onPress={handleResetApp}>
              <View style={styles.dangerLabelRow}>
                <Ionicons name="trash" size={20} color={activeColors.danger} style={{ marginRight: spacing.sm }} />
                <Text style={[styles.dangerLabel, { color: activeColors.danger }]}>Clear Application Database</Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color={activeColors.danger} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Project details footer */}
        <View style={styles.infoCard}>
          <Text style={[styles.infoTitle, { color: activeColors.text }]}>FocusTask Mobile App</Text>
          <Text style={[styles.infoSubtitle, { color: activeColors.textMuted }]}>
            Developed for Coursework Assignment
          </Text>
          <Text style={[styles.infoMutedText, { color: activeColors.textMuted }]}>
            Enforces AsyncStorage local caching. Integrates custom swiping gestures, detail subtask checklists, and metrics tracking charts.
          </Text>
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
    justifyContent: 'center',
    height: 56,
    borderBottomWidth: 1,
  },
  headerTitle: {
    fontSize: typography.h2.fontSize,
    fontWeight: typography.bold,
  },
  scrollContent: {
    padding: spacing.md,
  },
  section: {
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    fontSize: typography.h3.fontSize,
    fontWeight: typography.bold,
    marginBottom: spacing.sm,
  },
  card: {
    borderRadius: 12,
    borderWidth: 1,
    padding: spacing.md,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  settingLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  settingLabel: {
    fontSize: 15,
    fontWeight: typography.semiBold,
  },
  dangerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.xs,
  },
  dangerLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dangerLabel: {
    fontSize: 15,
    fontWeight: typography.bold,
  },
  infoCard: {
    marginTop: spacing.xl,
    alignItems: 'center',
    paddingHorizontal: spacing.md,
  },
  infoTitle: {
    fontSize: 14,
    fontWeight: typography.bold,
    marginBottom: 4,
  },
  infoSubtitle: {
    fontSize: 11,
    fontWeight: typography.semiBold,
    marginBottom: 8,
  },
  infoMutedText: {
    fontSize: 11,
    textAlign: 'center',
    lineHeight: 16,
  }
});

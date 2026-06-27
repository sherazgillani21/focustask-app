// App.js
import React from 'react';
import { StyleSheet, View, Text, Platform, ActivityIndicator } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

import { TaskProvider, useTasks } from './src/context/TaskContext';
import { colors, spacing, typography, shadows } from './src/theme/theme';

// Import Screens
import Dashboard from './src/screens/Dashboard';
import TaskForm from './src/screens/TaskForm';
import TaskDetails from './src/screens/TaskDetails';
import Analytics from './src/screens/Analytics';
import Settings from './src/screens/Settings';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// Bottom Tab Navigation for Main Screen Hubs
function TabNavigator() {
  const { themeMode } = useTasks();
  const activeColors = colors[themeMode];

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;

          if (route.name === 'Tasks') {
            iconName = focused ? 'checkbox' : 'checkbox-outline';
          } else if (route.name === 'Analytics') {
            iconName = focused ? 'stats-chart' : 'stats-chart-outline';
          } else if (route.name === 'Settings') {
            iconName = focused ? 'settings' : 'settings-outline';
          }

          return <Ionicons name={iconName} size={22} color={color} />;
        },
        tabBarActiveTintColor: activeColors.primary,
        tabBarInactiveTintColor: activeColors.textMuted,
        tabBarStyle: {
          backgroundColor: activeColors.card,
          borderTopColor: activeColors.border,
          height: Platform.OS === 'ios' ? 88 : 64,
          paddingBottom: Platform.OS === 'ios' ? 28 : 12,
          paddingTop: 8,
          ...Platform.select({
            ios: shadows.light,
            android: shadows.light,
            default: {
              boxShadow: '0px -2px 10px rgba(0, 0, 0, 0.03)',
            }
          })
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: typography.bold,
        },
        headerShown: false,
      })}
    >
      <Tab.Screen name="Tasks" component={Dashboard} />
      <Tab.Screen name="Analytics" component={Analytics} />
      <Tab.Screen name="Settings" component={Settings} />
    </Tab.Navigator>
  );
}

// Toast Alert Component
function ToastOverlay() {
  const { toastMessage, themeMode } = useTasks();
  const activeColors = colors[themeMode];

  if (!toastMessage) return null;

  return (
    <View style={[styles.toastContainer, { backgroundColor: activeColors.card, borderColor: activeColors.border }]}>
      <Ionicons name="information-circle" size={18} color={activeColors.primary} style={{ marginRight: 8 }} />
      <Text style={[styles.toastText, { color: activeColors.text }]}>{toastMessage}</Text>
    </View>
  );
}

// Inner App with context access
function AppNavigator() {
  const { loading, themeMode } = useTasks();
  const activeColors = colors[themeMode];

  if (loading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: activeColors.background }]}>
        <ActivityIndicator size="large" color={activeColors.primary} />
        <Text style={[styles.loadingText, { color: activeColors.textMuted }]}>
          Loading Workspace...
        </Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <NavigationContainer>
        <Stack.Navigator
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: activeColors.background }
          }}
        >
          {/* Main Tab Navigator Hub */}
          <Stack.Screen name="MainHub" component={TabNavigator} />
          
          {/* Modal / Screens */}
          <Stack.Screen 
            name="TaskForm" 
            component={TaskForm} 
            options={{
              presentation: 'modal',
            }}
          />
          <Stack.Screen name="TaskDetails" component={TaskDetails} />
        </Stack.Navigator>
      </NavigationContainer>
      <ToastOverlay />
    </View>
  );
}

import { SafeAreaProvider } from 'react-native-safe-area-context';

export default function App() {
  return (
    <SafeAreaProvider>
      <TaskProvider>
        <AppNavigator />
      </TaskProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: spacing.md,
    fontSize: typography.bodySm.fontSize,
    fontWeight: typography.bold,
  },
  toastContainer: {
    position: 'absolute',
    bottom: Platform.OS === 'ios' ? 100 : 80,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 30,
    borderWidth: 1,
    ...Platform.select({
      ios: shadows.medium,
      android: shadows.medium,
      default: {
        boxShadow: '0px 4px 12px rgba(0,0,0,0.15)',
      }
    }),
    zIndex: 9999,
  },
  toastText: {
    fontSize: 12,
    fontWeight: typography.bold,
  }
});

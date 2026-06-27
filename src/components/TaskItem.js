// src/components/TaskItem.js
import React, { useRef } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  Animated, 
  PanResponder, 
  TouchableOpacity, 
  Dimensions,
  Platform
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography, shadows } from '../theme/theme';

const SCREEN_WIDTH = Dimensions.get('window').width;
const SWIPE_THRESHOLD = 80;
const BUTTONS_WIDTH = 120; // Width of the Edit + Delete buttons combined

export const TaskItem = ({ 
  task, 
  theme, 
  onToggleComplete, 
  onDelete, 
  onEdit, 
  onPressDetails 
}) => {
  const activeColors = colors[theme];
  const translateX = useRef(new Animated.Value(0)).current;

  // Track swipe state
  const isSwipedLeft = useRef(false);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => false,
      onMoveShouldSetPanResponder: (_, gestureState) => {
        // Only trigger pan responder if horizontal drag is larger than vertical drag
        return Math.abs(gestureState.dx) > 10 && Math.abs(gestureState.dx) > Math.abs(gestureState.dy);
      },
      onPanResponderGrant: () => {
        // Stop any ongoing animations
        translateX.extractOffset();
      },
      onPanResponderMove: (_, gestureState) => {
        let newX = gestureState.dx;
        
        // If swiped left already, offset starting position
        if (isSwipedLeft.current) {
          newX -= BUTTONS_WIDTH;
        }

        // Apply resistance if swiping past threshold
        if (newX > SWIPE_THRESHOLD) {
          // Resist right swipe past threshold
          newX = SWIPE_THRESHOLD + (newX - SWIPE_THRESHOLD) * 0.2;
        } else if (newX < -BUTTONS_WIDTH - 20) {
          // Resist left swipe past buttons width
          newX = -BUTTONS_WIDTH - 20 + (newX + BUTTONS_WIDTH + 20) * 0.2;
        }

        translateX.setValue(newX);
      },
      onPanResponderRelease: (_, gestureState) => {
        translateX.flattenOffset();
        const currentX = translateX._value;

        if (currentX > SWIPE_THRESHOLD - 10) {
          // SWIPE RIGHT -> Toggle Complete
          Animated.spring(translateX, {
            toValue: 0,
            useNativeDriver: false,
            bounciness: 8
          }).start();
          onToggleComplete(task.id);
        } else if (currentX < -40) {
          // SWIPE LEFT -> Open Action Buttons
          isSwipedLeft.current = true;
          Animated.spring(translateX, {
            toValue: -BUTTONS_WIDTH,
            useNativeDriver: false,
            bounciness: 4
          }).start();
        } else {
          // Snap back
          isSwipedLeft.current = false;
          Animated.spring(translateX, {
            toValue: 0,
            useNativeDriver: false,
            bounciness: 4
          }).start();
        }
      }
    })
  ).current;

  // Reset task translation (useful if item is updated or deleted)
  const resetSwipe = () => {
    isSwipedLeft.current = false;
    Animated.spring(translateX, {
      toValue: 0,
      useNativeDriver: false
    }).start();
  };

  // Get priority color mapping
  const getPriorityColor = (priority) => {
    switch (priority.toLowerCase()) {
      case 'high':
        return activeColors.priorityHigh;
      case 'medium':
        return activeColors.priorityMedium;
      case 'low':
      default:
        return activeColors.priorityLow;
    }
  };

  const isCompleted = task.status === 'completed';

  // Calculate percentage completion of subtasks
  const totalSubtasks = task.subtasks?.length || 0;
  const completedSubtasks = task.subtasks?.filter(st => st.completed).length || 0;
  const hasSubtasks = totalSubtasks > 0;

  return (
    <View style={[styles.container, { marginVertical: spacing.sm }]}>
      {/* Background Actions (Underlays) */}
      <View style={[styles.underlayContainer, { borderRadius: 12 }]}>
        {/* Swipe Right Action: Complete (Green) */}
        <View style={[styles.underlayLeft, { backgroundColor: activeColors.success }]}>
          <View style={styles.actionIconContainerLeft}>
            <Ionicons name="checkmark-circle-outline" size={26} color="#ffffff" />
            <Text style={styles.actionText}>
              {isCompleted ? 'Mark Active' : 'Complete'}
            </Text>
          </View>
        </View>

        {/* Swipe Left Action: Edit (Blue) & Delete (Red) */}
        <View style={styles.underlayRight}>
          <TouchableOpacity 
            style={[styles.actionButton, { backgroundColor: activeColors.primary }]}
            onPress={() => {
              resetSwipe();
              onEdit(task);
            }}
          >
            <Ionicons name="create-outline" size={20} color="#ffffff" />
            <Text style={styles.actionButtonText}>Edit</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.actionButton, { backgroundColor: activeColors.danger }]}
            onPress={() => {
              resetSwipe();
              onDelete(task.id);
            }}
          >
            <Ionicons name="trash-outline" size={20} color="#ffffff" />
            <Text style={styles.actionButtonText}>Delete</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Swipeable Card Content */}
      <Animated.View
        style={[
          styles.card,
          {
            backgroundColor: activeColors.card,
            borderColor: activeColors.border,
            transform: [{ translateX }]
          }
        ]}
        {...panResponder.panHandlers}
      >
        <TouchableOpacity 
          style={styles.cardTouchable} 
          onPress={() => {
            if (isSwipedLeft.current) {
              resetSwipe();
            } else {
              onPressDetails(task);
            }
          }}
          activeOpacity={0.9}
        >
          <View style={styles.contentRow}>
            {/* Status Check Circle */}
            <TouchableOpacity 
              style={[
                styles.checkCircle, 
                { borderColor: isCompleted ? activeColors.success : activeColors.textMuted },
                isCompleted && { backgroundColor: activeColors.successLight }
              ]}
              onPress={() => onToggleComplete(task.id)}
            >
              {isCompleted && (
                <Ionicons name="checkmark" size={16} color={activeColors.success} />
              )}
            </TouchableOpacity>

            {/* Task Info */}
            <View style={styles.infoContainer}>
              <Text 
                style={[
                  styles.title, 
                  { color: activeColors.text },
                  isCompleted && styles.completedText
                ]}
                numberOfLines={1}
              >
                {task.title}
              </Text>
              
              {task.description ? (
                <Text 
                  style={[
                    styles.description, 
                    { color: activeColors.textMuted },
                    isCompleted && styles.completedText
                  ]}
                  numberOfLines={1}
                >
                  {task.description}
                </Text>
              ) : null}

              {/* Subtasks Progress indicator */}
              {hasSubtasks && (
                <View style={styles.subtasksRow}>
                  <Ionicons name="list" size={14} color={activeColors.textMuted} style={{ marginRight: 4 }} />
                  <Text style={[styles.subtaskProgressText, { color: activeColors.textMuted }]}>
                    {completedSubtasks}/{totalSubtasks} Subtasks
                  </Text>
                </View>
              )}

              {/* Meta Tags (Date, Category, Priority) */}
              <View style={styles.metaRow}>
                {task.dueDate && (
                  <View style={styles.metaItem}>
                    <Ionicons name="calendar-outline" size={12} color={activeColors.textMuted} />
                    <Text style={[styles.metaText, { color: activeColors.textMuted }]}>
                      {task.dueDate}
                    </Text>
                  </View>
                )}

                {task.category && (
                  <View style={[styles.metaItem, styles.categoryTag, { backgroundColor: activeColors.primaryLight + '50' }]}>
                    <Text style={[styles.categoryText, { color: activeColors.primary }]}>
                      {task.category}
                    </Text>
                  </View>
                )}
              </View>
            </View>

            {/* Right Priority indicator indicator bar */}
            <View style={styles.priorityIndicatorContainer}>
              <View style={[styles.priorityIndicator, { backgroundColor: getPriorityColor(task.priority) }]} />
              <Text style={[styles.priorityLabel, { color: getPriorityColor(task.priority) }]}>
                {task.priority.toUpperCase()}
              </Text>
            </View>
          </View>
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    overflow: 'visible',
  },
  underlayContainer: {
    ...StyleSheet.absoluteFillObject,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    overflow: 'hidden',
  },
  underlayLeft: {
    flex: 1,
    height: '100%',
    justifyContent: 'center',
    paddingLeft: spacing.lg,
  },
  underlayRight: {
    width: BUTTONS_WIDTH,
    height: '100%',
    flexDirection: 'row',
  },
  actionIconContainerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionText: {
    color: '#ffffff',
    fontSize: typography.bodySm.fontSize,
    fontWeight: typography.bold,
    marginLeft: spacing.sm,
  },
  actionButton: {
    flex: 1,
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionButtonText: {
    color: '#ffffff',
    fontSize: 10,
    fontWeight: typography.bold,
    marginTop: 4,
  },
  card: {
    borderWidth: 1,
    borderRadius: 12,
    ...Platform.select({
      ios: shadows.light,
      android: shadows.light,
      default: {
        boxShadow: '0px 2px 8px rgba(100, 116, 139, 0.08)',
      }
    })
  },
  cardTouchable: {
    padding: spacing.md,
    borderRadius: 12,
  },
  contentRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  infoContainer: {
    flex: 1,
  },
  title: {
    fontSize: typography.body.fontSize,
    fontWeight: typography.semiBold,
    marginBottom: 2,
  },
  description: {
    fontSize: typography.bodySm.fontSize,
    marginBottom: 6,
  },
  completedText: {
    textDecorationLine: 'line-through',
    opacity: 0.6,
  },
  subtasksRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  subtaskProgressText: {
    fontSize: 11,
    fontWeight: typography.medium,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  metaText: {
    fontSize: 11,
    marginLeft: 4,
    fontWeight: typography.medium,
  },
  categoryTag: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 20,
  },
  categoryText: {
    fontSize: 10,
    fontWeight: typography.bold,
  },
  priorityIndicatorContainer: {
    alignItems: 'flex-end',
    justifyContent: 'center',
    paddingLeft: spacing.sm,
  },
  priorityIndicator: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginBottom: 4,
  },
  priorityLabel: {
    fontSize: 9,
    fontWeight: typography.bold,
    letterSpacing: 0.5,
  }
});

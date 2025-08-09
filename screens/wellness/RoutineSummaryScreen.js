import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import colors from '../../constants/colors';
import { getRoutineCompletionCount, getRoutineLastCompleted } from '../../utils/firestoreService';

export default function RoutineSummaryScreen({ route, navigation }) {
  const { routine, userId } = route.params;
  const [completionCount, setCompletionCount] = useState(0);
  const [lastCompleted, setLastCompleted] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (userId && routine.id) {
      loadRoutineProgress();
    }
  }, [userId, routine.id]);

  const loadRoutineProgress = async () => {
    try {
      const [count, lastDate] = await Promise.all([
        getRoutineCompletionCount(userId, routine.id),
        getRoutineLastCompleted(userId, routine.id),
      ]);
      setCompletionCount(count);
      setLastCompleted(lastDate);
    } catch (error) {
      console.error('Error loading routine progress:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleBackToRoutines = () => {
    navigation.navigate('RoutineList');
  };

  const handleStartRelatedRoutine = () => {
    // This could navigate to a related routine
    navigation.navigate('RoutineList');
  };

  const handleAddToJournal = () => {
    // Navigate to journal with pre-filled content about the routine
    navigation.navigate('Journal');
  };

  const formatLastCompleted = (dateString) => {
    if (!dateString) return 'Never';
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 1) return 'Today';
    if (diffDays === 2) return 'Yesterday';
    if (diffDays <= 7) return `${diffDays - 1} days ago`;
    return date.toLocaleDateString();
  };

  const getMilestoneMessage = (count) => {
    if (count === 1) return 'First time completed! 🎉';
    if (count === 5) return '5 times completed! You\'re building a great habit! 🌟';
    if (count === 10) return '10 times completed! You\'re a wellness champion! 🏆';
    if (count === 25) return '25 times completed! Incredible dedication! 💎';
    if (count === 50) return '50 times completed! You\'re a true master! 👑';
    if (count % 10 === 0) return `${count} times completed! Amazing consistency! 🎊`;
    return `${count} times completed! Keep up the great work! 💪`;
  };

  if (loading) {
    return (
      <View style={[styles.container, styles.loadingContainer]}>
        <Text style={styles.loadingText}>Loading summary...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Ionicons name="trophy" size={60} color={colors.primary} />
        <Text style={styles.headerTitle}>Well Done!</Text>
        <Text style={styles.headerSubtitle}>
          You've completed "{routine.title}"
        </Text>
      </View>

      {/* Milestone Celebration */}
      <View style={styles.section}>
        <View style={styles.milestoneContainer}>
          <Ionicons name="star" size={24} color={colors.primary} />
          <Text style={styles.milestoneText}>{getMilestoneMessage(completionCount)}</Text>
        </View>
      </View>

      {/* Benefits */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Benefits You'll Experience</Text>
        {routine.benefits.map((benefit, index) => (
          <View key={index} style={styles.benefitItem}>
            <Ionicons name="checkmark-circle" size={20} color={colors.primary} />
            <Text style={styles.benefitText}>{benefit}</Text>
          </View>
        ))}
      </View>

      {/* Practice Tips */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Practice Tips</Text>
        <View style={styles.tipsContainer}>
          {routine.tips.map((tip, index) => (
            <View key={index} style={styles.tipItem}>
              <Ionicons name="bulb-outline" size={16} color={colors.primary} />
              <Text style={styles.tipText}>{tip}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Routine Stats */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Your Practice</Text>
        <View style={styles.statsContainer}>
          <View style={styles.stat}>
            <Text style={styles.statNumber}>{completionCount}</Text>
            <Text style={styles.statLabel}>Times Completed</Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statNumber}>{routine.duration}</Text>
            <Text style={styles.statLabel}>Duration</Text>
          </View>
        </View>
        
        {lastCompleted && (
          <View style={styles.lastCompletedContainer}>
            <Ionicons name="time-outline" size={16} color={colors.text} />
            <Text style={styles.lastCompletedText}>
              Last completed: {formatLastCompleted(lastCompleted)}
            </Text>
          </View>
        )}
      </View>

      {/* Action Buttons */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>What's Next?</Text>
        
        <TouchableOpacity 
          style={styles.actionButton} 
          onPress={handleBackToRoutines}
        >
          <Ionicons name="list" size={24} color={colors.background} />
          <Text style={styles.actionButtonText}>Explore More Routines</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.actionButton, styles.secondaryButton]} 
          onPress={handleStartRelatedRoutine}
        >
          <Ionicons name="refresh" size={24} color={colors.primary} />
          <Text style={[styles.actionButtonText, styles.secondaryButtonText]}>
            Practice Again
          </Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.actionButton, styles.secondaryButton]} 
          onPress={handleAddToJournal}
        >
          <Ionicons name="journal-outline" size={24} color={colors.primary} />
          <Text style={[styles.actionButtonText, styles.secondaryButtonText]}>
            Add to Journal
          </Text>
        </TouchableOpacity>
      </View>

      {/* Encouragement */}
      <View style={styles.section}>
        <View style={styles.encouragementContainer}>
          <Ionicons name="heart" size={24} color={colors.primary} />
          <Text style={styles.encouragementText}>
            {completionCount === 1 
              ? 'Great start! Regular practice will help you experience the full benefits of this routine.'
              : 'Your consistency is inspiring! Keep up this wonderful practice for lasting benefits.'
            }
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  loadingContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: colors.text,
    opacity: 0.7,
  },
  header: {
    alignItems: 'center',
    padding: 40,
    backgroundColor: colors.secondaryBackground,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: colors.text,
    marginTop: 16,
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 16,
    color: colors.text,
    opacity: 0.7,
    textAlign: 'center',
  },
  section: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: colors.secondaryBackground,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 16,
  },
  milestoneContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary + '15',
    borderRadius: 12,
    padding: 16,
  },
  milestoneText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.primary,
    marginLeft: 8,
    flex: 1,
  },
  benefitItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  benefitText: {
    fontSize: 16,
    color: colors.text,
    marginLeft: 12,
    flex: 1,
    lineHeight: 22,
  },
  tipsContainer: {
    backgroundColor: colors.secondaryBackground,
    borderRadius: 12,
    padding: 16,
  },
  tipItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  tipText: {
    fontSize: 14,
    color: colors.text,
    marginLeft: 8,
    flex: 1,
    lineHeight: 20,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: colors.secondaryBackground,
    borderRadius: 12,
    padding: 20,
    marginBottom: 12,
  },
  stat: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.primary,
  },
  statLabel: {
    fontSize: 12,
    color: colors.text,
    opacity: 0.7,
    marginTop: 4,
  },
  lastCompletedContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
  },
  lastCompletedText: {
    fontSize: 14,
    color: colors.text,
    opacity: 0.7,
    marginLeft: 4,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  actionButtonText: {
    color: colors.background,
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  secondaryButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: colors.primary,
  },
  secondaryButtonText: {
    color: colors.primary,
  },
  encouragementContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: colors.primary + '10',
    borderRadius: 12,
    padding: 16,
  },
  encouragementText: {
    fontSize: 14,
    color: colors.text,
    marginLeft: 8,
    flex: 1,
    lineHeight: 20,
    fontStyle: 'italic',
  },
}); 
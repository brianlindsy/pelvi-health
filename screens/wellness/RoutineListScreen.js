import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import routines from '../../constants/wellnessRoutines';
import colors from '../../constants/colors';
import { getAllRoutineProgress } from '../../utils/firestoreService';

const RoutineCard = ({ routine, onPress }) => {
  const getCategoryIcon = (category) => {
    switch (category) {
      case 'Morning': return 'sunny-outline';
      case 'Evening': return 'moon-outline';
      case 'Night': return 'bed-outline';
      case 'Anytime': return 'time-outline';
      case 'Stress Relief': return 'leaf-outline';
      default: return 'fitness-outline';
    }
  };

  const formatCompletionText = (count) => {
    if (count === 0) return 'Not started';
    if (count === 1) return 'Completed once';
    return `Completed ${count} times`;
  };

  return (
    <TouchableOpacity style={styles.card} onPress={() => onPress(routine)}>
      <View style={styles.cardHeader}>
        <View style={styles.titleContainer}>
          <Text style={styles.cardTitle}>{routine.title}</Text>
          <View style={styles.categoryContainer}>
            <Ionicons 
              name={getCategoryIcon(routine.category)} 
              size={16} 
              color={colors.primary} 
            />
            <Text style={styles.categoryText}>{routine.category}</Text>
          </View>
        </View>
        <View style={styles.completionContainer}>
          <Text style={styles.completionText}>{formatCompletionText(routine.completionCount)}</Text>
          {routine.completionCount > 0 && (
            <Ionicons name="checkmark-circle" size={20} color={colors.primary} />
          )}
        </View>
      </View>
      
      <Text style={styles.cardTagline}>{routine.tagline}</Text>
      
      <View style={styles.metaContainer}>
        <View style={styles.metaItem}>
          <Ionicons name="time-outline" size={14} color={colors.text} />
          <Text style={styles.metaText}>{routine.duration}</Text>
        </View>
      </View>

      {routine.completionCount > 0 && (
        <View style={styles.streakContainer}>
          <Ionicons name="flame" size={16} color={colors.primary} />
          <Text style={styles.streakText}>
            {routine.completionCount === 1 ? 'First time completed!' : `${routine.completionCount} times practiced`}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

const RoutineListScreen = ({ navigation, route }) => {
  const { userId } = route.params || {};
  const [routinesWithProgress, setRoutinesWithProgress] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (userId) {
      loadRoutinesProgress();
    }
  }, [userId]);

  const loadRoutinesProgress = async () => {
    try {
      const progress = await getAllRoutineProgress(userId);
      
      const routinesWithData = routines.map(routine => {
        const routineProgress = progress[routine.id] || { completionCount: 0, lastCompleted: null };
        return {
          ...routine,
          completionCount: routineProgress.completionCount || 0,
          lastCompleted: routineProgress.lastCompleted,
        };
      });
      
      setRoutinesWithProgress(routinesWithData);
    } catch (error) {
      console.error('Error loading routines progress:', error);
      setRoutinesWithProgress(routines);
    } finally {
      setLoading(false);
    }
  };

  const handleRoutinePress = (routine) => {
    navigation.navigate('RoutineFlow', { routine, userId });
  };

  // Refresh progress when screen comes into focus
  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      if (userId) {
        loadRoutinesProgress();
      }
    });

    return unsubscribe;
  }, [navigation, userId]);

  if (loading) {
    return (
      <View style={[styles.container, styles.loadingContainer]}>
        <Text style={styles.loadingText}>Loading routines...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Wellness Routines</Text>
      <Text style={styles.subtitle}>Guided practices for pelvic health and relaxation</Text>
      <FlatList
        data={routinesWithProgress}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <RoutineCard routine={item} onPress={handleRoutinePress} />
        )}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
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
    fontSize: 28,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: colors.text,
    opacity: 0.7,
    marginBottom: 24,
  },
  card: {
    backgroundColor: colors.secondaryBackground,
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  titleContainer: {
    flex: 1,
    marginRight: 12,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 4,
  },
  categoryContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  categoryText: {
    fontSize: 12,
    color: colors.primary,
    marginLeft: 4,
    fontWeight: '500',
  },
  completionContainer: {
    alignItems: 'flex-end',
  },
  completionText: {
    fontSize: 12,
    color: colors.text,
    opacity: 0.7,
    marginBottom: 4,
  },
  cardTagline: {
    fontSize: 14,
    color: colors.text,
    opacity: 0.8,
    marginBottom: 16,
    lineHeight: 20,
  },
  metaContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    alignItems: 'center',
    marginBottom: 12,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metaText: {
    fontSize: 12,
    color: colors.text,
    opacity: 0.7,
    marginLeft: 4,
  },
  streakContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary + '10',
    borderRadius: 8,
    padding: 8,
  },
  streakText: {
    fontSize: 12,
    color: colors.primary,
    marginLeft: 4,
    fontWeight: '500',
  },
});

export default RoutineListScreen; 
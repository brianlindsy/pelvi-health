import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import colors from '../../constants/colors';
import learningModules from '../../constants/learningModules';
import { loadLearningProgress } from '../../utils/firestoreService';
import { auth } from '../../constants/firebaseConfig';

const ModuleCard = ({ module, onPress }) => {
  const progressText = `${module.progress} of ${module.steps.length} complete`;
  
  return (
    <TouchableOpacity style={styles.card} onPress={() => onPress(module)}>
      <View style={styles.cardHeader}>
        <Text style={styles.cardTitle}>{module.title}</Text>
        <View style={styles.progressContainer}>
          <Text style={styles.progressText}>{progressText}</Text>
          {module.completed && (
            <Ionicons name="checkmark-circle" size={20} color={colors.primary} />
          )}
        </View>
      </View>
      <Text style={styles.cardTagline}>{module.tagline}</Text>
      <View style={styles.progressBar}>
        <View 
          style={[
            styles.progressFill, 
            { width: `${(module.progress / module.steps.length) * 100}%` }
          ]} 
        />
      </View>
    </TouchableOpacity>
  );
};

export default function LearnScreen({ navigation, route }) {
  const [modulesWithProgress, setModulesWithProgress] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Get userId from route params or fallback to auth
  const userId = route.params?.userId || auth.currentUser?.uid;

  useEffect(() => {
    if (userId) {
      loadModulesProgress();
    } else {
      setLoading(false);
    }
  }, [userId]);

  const loadModulesProgress = async () => {
    try {
      const progress = await loadLearningProgress(userId);
      
      const modulesWithData = learningModules.map(module => {
        const moduleProgress = progress[module.id] || { completed: false, progress: 0 };
        return {
          ...module,
          completed: moduleProgress.completed || false,
          progress: moduleProgress.progress || 0,
        };
      });
      
      setModulesWithProgress(modulesWithData);
      setError(null);
    } catch (error) {
      setModulesWithProgress(learningModules);
    } finally {
      setLoading(false);
    }
  };

  const handleModulePress = (module) => {
    if (!userId) {
      return;
    }
    navigation.navigate('ModuleOverview', { module, userId });
  };

  // Refresh progress when screen comes into focus
  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      if (userId) {
        loadModulesProgress();
      }
    });

    return unsubscribe;
  }, [navigation, userId]);

  if (loading) {
    return (
      <View style={[styles.container, styles.loadingContainer]}>
        <Text style={styles.loadingText}>Loading modules...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={[styles.container, styles.errorContainer]}>
        <Text style={styles.errorText}>{error}</Text>
        <Text style={styles.errorSubtext}>Please try refreshing the app</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Learning Modules</Text>
      <Text style={styles.subtitle}>Expand your knowledge about pelvic health</Text>
      <FlatList
        data={modulesWithProgress}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <ModuleCard module={item} onPress={handleModulePress} />
        )}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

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
  errorContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    fontSize: 16,
    color: '#FF3B30',
    marginBottom: 8,
  },
  errorSubtext: {
    fontSize: 14,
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
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
    flex: 1,
    marginRight: 8,
  },
  progressContainer: {
    alignItems: 'flex-end',
  },
  progressText: {
    fontSize: 12,
    color: colors.text,
    opacity: 0.7,
    marginBottom: 4,
  },
  cardTagline: {
    fontSize: 14,
    color: colors.text,
    opacity: 0.8,
    marginBottom: 12,
  },
  progressBar: {
    height: 4,
    backgroundColor: colors.background,
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: 2,
  },
}); 
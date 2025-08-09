import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import colors from '../../constants/colors';
import { getModuleProgress } from '../../utils/firestoreService';

export default function ModuleOverviewScreen({ route, navigation }) {
  const { module, userId } = route.params;
  const [moduleData, setModuleData] = useState(module);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (userId && module.id) {
      loadModuleProgress();
    }
  }, [userId, module.id]);

  const loadModuleProgress = async () => {
    try {
      const { progress, quizAnswers } = await getModuleProgress(userId, module.id);
      setModuleData({
        ...module,
        completed: progress.completed || false,
        progress: progress.progress || 0,
        quizAnswers: quizAnswers || {},
      });
    } catch (error) {
      console.error('Error loading module progress:', error);
      setModuleData(module);
    } finally {
      setLoading(false);
    }
  };

  const handleStartModule = () => {
    navigation.navigate('ModuleFlow', { module: moduleData, userId });
  };

  if (loading) {
    return (
      <View style={[styles.container, styles.loadingContainer]}>
        <Text style={styles.loadingText}>Loading module...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.banner}>
        <View style={styles.bannerContent}>
          <Ionicons name="book-outline" size={60} color={colors.background} />
          <Text style={styles.bannerTitle}>{moduleData.title}</Text>
        </View>
      </View>
      
      <View style={styles.content}>
        <Text style={styles.description}>{moduleData.description}</Text>
        
        <View style={styles.statsContainer}>
          <View style={styles.stat}>
            <Text style={styles.statNumber}>{moduleData.steps.length}</Text>
            <Text style={styles.statLabel}>Steps</Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statNumber}>{moduleData.progress}</Text>
            <Text style={styles.statLabel}>Completed</Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statNumber}>
              {Math.round((moduleData.progress / moduleData.steps.length) * 100)}%
            </Text>
            <Text style={styles.statLabel}>Progress</Text>
          </View>
        </View>

        <TouchableOpacity 
          style={styles.startButton} 
          onPress={handleStartModule}
        >
          <Text style={styles.startButtonText}>
            {moduleData.progress === 0 ? 'Start Module' : 'Continue Module'}
          </Text>
          <Ionicons name="arrow-forward" size={20} color={colors.background} />
        </TouchableOpacity>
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
  banner: {
    backgroundColor: colors.primary,
    paddingVertical: 40,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  bannerContent: {
    alignItems: 'center',
  },
  bannerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.background,
    textAlign: 'center',
    marginTop: 16,
  },
  content: {
    padding: 20,
  },
  description: {
    fontSize: 16,
    lineHeight: 24,
    color: colors.text,
    marginBottom: 24,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: colors.secondaryBackground,
    borderRadius: 12,
    padding: 20,
    marginBottom: 32,
  },
  stat: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.primary,
  },
  statLabel: {
    fontSize: 12,
    color: colors.text,
    opacity: 0.7,
    marginTop: 4,
  },
  startButton: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  startButtonText: {
    color: colors.background,
    fontSize: 18,
    fontWeight: 'bold',
    marginRight: 8,
  },
}); 
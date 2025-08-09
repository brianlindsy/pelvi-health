import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import colors from '../../constants/colors';
import { getModuleProgress } from '../../utils/firestoreService';

export default function ModuleSummaryScreen({ route, navigation }) {
  const { module, userId } = route.params;
  const [moduleData, setModuleData] = useState(module);
  const [quizAnswers, setQuizAnswers] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (userId && module.id) {
      loadModuleData();
    }
  }, [userId, module.id]);

  const loadModuleData = async () => {
    try {
      const { progress, quizAnswers: savedAnswers } = await getModuleProgress(userId, module.id);
      setModuleData({
        ...module,
        completed: progress.completed || false,
        progress: progress.progress || 0,
      });
      setQuizAnswers(savedAnswers || {});
    } catch (error) {
      console.error('Error loading module data:', error);
      setModuleData(module);
    } finally {
      setLoading(false);
    }
  };

  const handleCompleteModule = () => {
    // Module is already marked as completed in ModuleFlowScreen
    navigation.navigate('Learn');
  };

  const handleStartRoutine = () => {
    // Navigate to the related wellness routine
    navigation.navigate('Wellness', { 
      screen: 'RoutineFlow', 
      params: { routineId: module.relatedRoutine } 
    });
  };

  const handleLearnMore = () => {
    // This could open external links or navigate to more resources
    Alert.alert('External Resources', 'External resources would open here');
  };

  const handleAddToJournal = () => {
    // This could navigate to journal with pre-filled content
    Alert.alert(
      'Add to Journal', 
      `Would you like to add this reflection to your journal?\n\n"${module.journalingPrompt}"`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Add to Journal', onPress: () => {
          // Navigate to journal with pre-filled content
          navigation.navigate('Journal');
        }}
      ]
    );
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
        <Text style={styles.headerTitle}>Congratulations!</Text>
        <Text style={styles.headerSubtitle}>
          You've completed "{moduleData.title}"
        </Text>
      </View>

      {/* Key Takeaways */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Key Takeaways</Text>
        {moduleData.keyTakeaways.map((takeaway, index) => (
          <View key={index} style={styles.takeawayItem}>
            <Ionicons name="checkmark-circle" size={20} color={colors.primary} />
            <Text style={styles.takeawayText}>{takeaway}</Text>
          </View>
        ))}
      </View>

      {/* Quiz Answers Summary */}
      {Object.keys(quizAnswers).length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Your Reflections</Text>
          {Object.entries(quizAnswers).map(([stepId, answer]) => {
            const step = moduleData.steps.find(s => s.id === parseInt(stepId));
            return step ? (
              <View key={stepId} style={styles.reflectionItem}>
                <Text style={styles.reflectionQuestion}>{step.quiz?.question}</Text>
                <Text style={styles.reflectionAnswer}>{answer}</Text>
              </View>
            ) : null;
          })}
        </View>
      )}

      {/* Journaling Prompt */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Reflection</Text>
        <View style={styles.journalingContainer}>
          <Text style={styles.journalingPrompt}>{moduleData.journalingPrompt}</Text>
          <TouchableOpacity style={styles.journalButton} onPress={handleAddToJournal}>
            <Ionicons name="journal-outline" size={20} color={colors.primary} />
            <Text style={styles.journalButtonText}>Add to Journal</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Action Buttons */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>What's Next?</Text>
        
        <TouchableOpacity 
          style={styles.actionButton} 
          onPress={handleCompleteModule}
        >
          <Ionicons name="checkmark-circle" size={24} color={colors.background} />
          <Text style={styles.actionButtonText}>Back to Modules</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.actionButton, styles.secondaryButton]} 
          onPress={handleStartRoutine}
        >
          <Ionicons name="fitness" size={24} color={colors.primary} />
          <Text style={[styles.actionButtonText, styles.secondaryButtonText]}>
            Start Related Routine
          </Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.actionButton, styles.secondaryButton]} 
          onPress={handleLearnMore}
        >
          <Ionicons name="library" size={24} color={colors.primary} />
          <Text style={[styles.actionButtonText, styles.secondaryButtonText]}>
            Learn More
          </Text>
        </TouchableOpacity>
      </View>

      {/* External Resources */}
      {moduleData.externalResources && moduleData.externalResources.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Additional Resources</Text>
          {moduleData.externalResources.map((resource, index) => (
            <TouchableOpacity key={index} style={styles.resourceItem}>
              <Ionicons name="link" size={20} color={colors.primary} />
              <Text style={styles.resourceText}>{resource.title}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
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
  takeawayItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  takeawayText: {
    fontSize: 16,
    color: colors.text,
    marginLeft: 12,
    flex: 1,
    lineHeight: 22,
  },
  reflectionItem: {
    backgroundColor: colors.secondaryBackground,
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
  },
  reflectionQuestion: {
    fontSize: 14,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 4,
  },
  reflectionAnswer: {
    fontSize: 14,
    color: colors.text,
    fontStyle: 'italic',
  },
  journalingContainer: {
    backgroundColor: colors.secondaryBackground,
    borderRadius: 12,
    padding: 16,
  },
  journalingPrompt: {
    fontSize: 16,
    color: colors.text,
    marginBottom: 16,
    fontStyle: 'italic',
  },
  journalButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: 8,
  },
  journalButtonText: {
    color: colors.primary,
    fontWeight: 'bold',
    marginLeft: 8,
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
  resourceItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: colors.secondaryBackground,
    borderRadius: 8,
    marginBottom: 8,
  },
  resourceText: {
    fontSize: 14,
    color: colors.text,
    marginLeft: 8,
  },
}); 
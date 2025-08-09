import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, TextInput } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import colors from '../../constants/colors';
import { 
  updateModuleProgress, 
  updateQuizAnswer, 
  markModuleCompleted,
  getModuleProgress 
} from '../../utils/firestoreService';

const QuizComponent = ({ quiz, onComplete, initialAnswer = '' }) => {
  const [answer, setAnswer] = useState(initialAnswer);

  const handleSubmit = () => {
    if (answer.trim()) {
      onComplete(answer);
    }
  };

  return (
    <View style={styles.quizContainer}>
      <Text style={styles.quizQuestion}>{quiz.question}</Text>
      <TextInput
        style={styles.quizInput}
        value={answer}
        onChangeText={setAnswer}
        placeholder="Type your reflection..."
        multiline
        numberOfLines={3}
      />
      <TouchableOpacity 
        style={[styles.quizButton, !answer.trim() && styles.quizButtonDisabled]} 
        onPress={handleSubmit}
        disabled={!answer.trim()}
      >
        <Text style={styles.quizButtonText}>Continue</Text>
      </TouchableOpacity>
    </View>
  );
};

export default function ModuleFlowScreen({ route, navigation }) {
  const { module, userId } = route.params;
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [quizAnswers, setQuizAnswers] = useState({});
  const [moduleCompleted, setModuleCompleted] = useState(false);
  const [loading, setLoading] = useState(true);

  const currentStep = module.steps[currentStepIndex];
  const isLastStep = currentStepIndex === module.steps.length - 1;
  const progress = ((currentStepIndex + 1) / module.steps.length) * 100;

  useEffect(() => {
    if (userId && module.id) {
      loadExistingProgress();
    }
  }, [userId, module.id]);

  const loadExistingProgress = async () => {
    try {
      const { progress: savedProgress, quizAnswers: savedAnswers } = await getModuleProgress(userId, module.id);
      
      // Start from where user left off
      const startIndex = Math.min(savedProgress.progress || 0, module.steps.length - 1);
      setCurrentStepIndex(startIndex);
      setQuizAnswers(savedAnswers || {});
      
      // If module was already completed, show completion screen
      if (savedProgress.completed) {
        setModuleCompleted(true);
      }
    } catch (error) {
      console.error('Error loading existing progress:', error);
    } finally {
      setLoading(false);
    }
  };

  const saveProgress = async (stepIndex) => {
    try {
      await updateModuleProgress(userId, module.id, {
        progress: stepIndex + 1,
        completed: stepIndex >= module.steps.length - 1,
      });
    } catch (error) {
      console.error('Error saving progress:', error);
    }
  };

  const handleNext = async () => {
    if (isLastStep) {
      // Module completed
      await markModuleCompleted(userId, module.id);
      setModuleCompleted(true);
    } else {
      const nextIndex = currentStepIndex + 1;
      setCurrentStepIndex(nextIndex);
      await saveProgress(nextIndex);
    }
  };

  const handleBack = async () => {
    if (currentStepIndex > 0) {
      const prevIndex = currentStepIndex - 1;
      setCurrentStepIndex(prevIndex);
      await saveProgress(prevIndex);
    } else {
      navigation.goBack();
    }
  };

  const handleQuizComplete = async (answer) => {
    try {
      // Save quiz answer
      await updateQuizAnswer(userId, module.id, currentStep.id, answer);
      setQuizAnswers({ ...quizAnswers, [currentStep.id]: answer });
      
      // Move to next step
      await handleNext();
    } catch (error) {
      console.error('Error saving quiz answer:', error);
    }
  };

  const handleCompleteModule = () => {
    navigation.navigate('ModuleSummary', { module, userId });
  };

  if (loading) {
    return (
      <View style={[styles.container, styles.loadingContainer]}>
        <Text style={styles.loadingText}>Loading module...</Text>
      </View>
    );
  }

  if (moduleCompleted) {
    return (
      <View style={styles.container}>
        <View style={styles.completionContainer}>
          <Ionicons name="checkmark-circle" size={80} color={colors.primary} />
          <Text style={styles.completionTitle}>Module Complete!</Text>
          <Text style={styles.completionText}>
            You've successfully completed "{module.title}"
          </Text>
          <TouchableOpacity 
            style={styles.completionButton} 
            onPress={handleCompleteModule}
          >
            <Text style={styles.completionButtonText}>View Summary</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Progress Bar */}
      <View style={styles.progressContainer}>
        <View style={styles.progressBar}>
          <View 
            style={[styles.progressFill, { width: `${progress}%` }]} 
          />
        </View>
        <Text style={styles.progressText}>
          Step {currentStepIndex + 1} of {module.steps.length}
        </Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Step Header */}
        <View style={styles.stepHeader}>
          <View style={styles.stepIcon}>
            <Ionicons name="bookmark" size={24} color={colors.primary} />
          </View>
          <Text style={styles.stepTitle}>{currentStep.title}</Text>
        </View>

        {/* Step Content */}
        <Text style={styles.stepContent}>{currentStep.content}</Text>

        {/* Quiz/Reflection */}
        {currentStep.quiz && !quizAnswers[currentStep.id] && (
          <QuizComponent 
            quiz={currentStep.quiz} 
            onComplete={handleQuizComplete}
            initialAnswer={quizAnswers[currentStep.id] || ''}
          />
        )}
      </ScrollView>

      {/* Navigation */}
      <View style={styles.navigation}>
        <TouchableOpacity 
          style={styles.navButton} 
          onPress={handleBack}
        >
          <Ionicons name="arrow-back" size={20} color={colors.text} />
          <Text style={styles.navButtonText}>
            {currentStepIndex === 0 ? 'Back' : 'Previous'}
          </Text>
        </TouchableOpacity>

        {!currentStep.quiz || quizAnswers[currentStep.id] ? (
          <TouchableOpacity 
            style={styles.navButton} 
            onPress={handleNext}
          >
            <Text style={styles.navButtonText}>
              {isLastStep ? 'Complete' : 'Next'}
            </Text>
            <Ionicons name="arrow-forward" size={20} color={colors.text} />
          </TouchableOpacity>
        ) : null}
      </View>
    </View>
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
  progressContainer: {
    padding: 16,
    backgroundColor: colors.secondaryBackground,
  },
  progressBar: {
    height: 6,
    backgroundColor: colors.background,
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: 3,
  },
  progressText: {
    fontSize: 12,
    color: colors.text,
    opacity: 0.7,
    textAlign: 'center',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  stepHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  stepIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primary + '20',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  stepTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.text,
    flex: 1,
  },
  stepContent: {
    fontSize: 16,
    lineHeight: 24,
    color: colors.text,
    marginBottom: 20,
  },
  quizContainer: {
    backgroundColor: colors.secondaryBackground,
    borderRadius: 12,
    padding: 20,
    marginTop: 20,
  },
  quizQuestion: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 12,
  },
  quizInput: {
    backgroundColor: colors.background,
    borderRadius: 8,
    padding: 12,
    minHeight: 80,
    textAlignVertical: 'top',
    color: colors.text,
    marginBottom: 12,
  },
  quizButton: {
    backgroundColor: colors.primary,
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
  },
  quizButtonDisabled: {
    opacity: 0.5,
  },
  quizButtonText: {
    color: colors.background,
    fontWeight: 'bold',
  },
  navigation: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: colors.background,
    borderTopWidth: 1,
    borderTopColor: colors.secondaryBackground,
  },
  navButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
  },
  navButtonText: {
    fontSize: 16,
    color: colors.text,
    marginHorizontal: 4,
  },
  completionContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  completionTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.text,
    marginTop: 16,
    marginBottom: 8,
  },
  completionText: {
    fontSize: 16,
    color: colors.text,
    textAlign: 'center',
    marginBottom: 32,
  },
  completionButton: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    padding: 16,
    paddingHorizontal: 32,
  },
  completionButtonText: {
    color: colors.background,
    fontSize: 18,
    fontWeight: 'bold',
  },
}); 
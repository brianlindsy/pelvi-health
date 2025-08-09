import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import colors from '../../constants/colors';
import { incrementRoutineCompletion } from '../../utils/firestoreService';

const TimerComponent = ({ duration, onComplete }) => {
  const [timeLeft, setTimeLeft] = useState(duration);
  const [isActive, setIsActive] = useState(false);
  const [fadeAnim] = useState(new Animated.Value(1));

  useEffect(() => {
    setTimeLeft(duration);
  }, [duration]);

  useEffect(() => {
    let interval = null;
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(timeLeft - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      setIsActive(false);
      onComplete();
    }
    return () => clearInterval(interval);
  }, [isActive, timeLeft, onComplete]);

  const startTimer = () => {
    setIsActive(true);
    Animated.loop(
      Animated.sequence([
        Animated.timing(fadeAnim, {
          toValue: 0.7,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    ).start();
  };

  const pauseTimer = () => {
    setIsActive(false);
    fadeAnim.stopAnimation();
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <View style={styles.timerContainer}>
      <Animated.View style={[styles.timerCircle, { opacity: fadeAnim }]}>
        <Text style={styles.timerText}>{formatTime(timeLeft)}</Text>
      </Animated.View>
      <View style={styles.timerControls}>
        {!isActive ? (
          <TouchableOpacity style={styles.timerButton} onPress={startTimer}>
            <Ionicons name="play" size={24} color={colors.background} />
            <Text style={styles.timerButtonText}>Start</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={styles.timerButton} onPress={pauseTimer}>
            <Ionicons name="pause" size={24} color={colors.background} />
            <Text style={styles.timerButtonText}>Pause</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

const StepContent = ({ step, onComplete }) => {
  const [showTimer, setShowTimer] = useState(false);

  const getStepIcon = (type) => {
    switch (type) {
      case 'breathing': return 'leaf-outline';
      case 'awareness': return 'eye-outline';
      case 'visualization': return 'sparkles-outline';
      case 'exercise': return 'fitness-outline';
      case 'movement': return 'body-outline';
      case 'core': return 'diamond-outline';
      case 'relaxation': return 'bed-outline';
      case 'release': return 'water-outline';
      case 'comfort': return 'heart-outline';
      case 'gratitude': return 'happy-outline';
      case 'integration': return 'checkmark-circle-outline';
      default: return 'ellipse-outline';
    }
  };

  const handleStartPractice = () => {
    if (step.duration) {
      setShowTimer(true);
    } else {
      onComplete();
    }
  };

  const handleTimerComplete = () => {
    setShowTimer(false);
    onComplete();
  };

  return (
    <View style={styles.stepContent}>
      <View style={styles.stepHeader}>
        <View style={styles.stepIconContainer}>
          <Ionicons name={getStepIcon(step.type)} size={32} color={colors.primary} />
        </View>
        <Text style={styles.stepTitle}>{step.title}</Text>
      </View>

      <Text style={styles.stepDescription}>{step.content}</Text>

      <View style={styles.instructionContainer}>
        <Text style={styles.instructionLabel}>Practice:</Text>
        <Text style={styles.instructionText}>{step.instruction}</Text>
      </View>

      {showTimer ? (
        <TimerComponent duration={step.duration} onComplete={handleTimerComplete} />
      ) : (
        <TouchableOpacity style={styles.startButton} onPress={handleStartPractice}>
          <Ionicons name="play-circle" size={24} color={colors.background} />
          <Text style={styles.startButtonText}>
            {step.duration ? `Start Practice (${Math.floor(step.duration / 60)}:${(step.duration % 60).toString().padStart(2, '0')})` : 'Continue'}
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

export default function RoutineFlowScreen({ route, navigation }) {
  const { routine, userId } = route.params;
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [routineCompleted, setRoutineCompleted] = useState(false);

  const currentStep = routine.steps[currentStepIndex];
  const isLastStep = currentStepIndex === routine.steps.length - 1;

  const handleNext = () => {
    if (isLastStep) {
      setRoutineCompleted(true);
    } else {
      setCurrentStepIndex(currentStepIndex + 1);
    }
  };

  const handleBack = () => {
    if (currentStepIndex > 0) {
      setCurrentStepIndex(currentStepIndex - 1);
    } else {
      navigation.goBack();
    }
  };

  const handleCompleteRoutine = async () => {
    try {
      // Increment completion count
      await incrementRoutineCompletion(userId, routine.id);
      navigation.navigate('RoutineSummary', { routine, userId });
    } catch (error) {
      console.error('Error completing routine:', error);
      navigation.navigate('RoutineSummary', { routine, userId });
    }
  };

  if (routineCompleted) {
    return (
      <View style={styles.container}>
        <View style={styles.completionContainer}>
          <Ionicons name="checkmark-circle" size={80} color={colors.primary} />
          <Text style={styles.completionTitle}>Routine Complete!</Text>
          <Text style={styles.completionText}>
            You've successfully completed "{routine.title}"
          </Text>
          <TouchableOpacity 
            style={styles.completionButton} 
            onPress={handleCompleteRoutine}
          >
            <Text style={styles.completionButtonText}>View Summary</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <StepContent step={currentStep} onComplete={handleNext} />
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

        <TouchableOpacity 
          style={styles.navButton} 
          onPress={handleNext}
        >
          <Text style={styles.navButtonText}>
            {isLastStep ? 'Complete' : 'Skip'}
          </Text>
          <Ionicons name="arrow-forward" size={20} color={colors.text} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  stepContent: {
    alignItems: 'center',
  },
  stepHeader: {
    alignItems: 'center',
    marginBottom: 24,
  },
  stepIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.primary + '20',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  stepTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.text,
    textAlign: 'center',
  },
  stepDescription: {
    fontSize: 16,
    lineHeight: 24,
    color: colors.text,
    textAlign: 'center',
    marginBottom: 24,
  },
  instructionContainer: {
    backgroundColor: colors.secondaryBackground,
    borderRadius: 12,
    padding: 20,
    marginBottom: 32,
    width: '100%',
  },
  instructionLabel: {
    fontSize: 14,
    fontWeight: 'bold',
    color: colors.primary,
    marginBottom: 8,
  },
  instructionText: {
    fontSize: 16,
    color: colors.text,
    lineHeight: 22,
  },
  startButton: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 200,
  },
  startButtonText: {
    color: colors.background,
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  timerContainer: {
    alignItems: 'center',
    marginVertical: 20,
  },
  timerCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  timerText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.background,
  },
  timerControls: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  timerButton: {
    backgroundColor: colors.primary,
    borderRadius: 8,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 8,
  },
  timerButtonText: {
    color: colors.background,
    fontWeight: 'bold',
    marginLeft: 4,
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
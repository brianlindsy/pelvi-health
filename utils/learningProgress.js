import AsyncStorage from '@react-native-async-storage/async-storage';

const PROGRESS_KEY = '@learning_progress';
const QUIZ_ANSWERS_KEY = '@learning_quiz_answers';

// Load all learning progress
export const loadLearningProgress = async () => {
  try {
    const progressData = await AsyncStorage.getItem(PROGRESS_KEY);
    return progressData ? JSON.parse(progressData) : {};
  } catch (error) {
    console.error('Error loading learning progress:', error);
    return {};
  }
};

// Save learning progress
export const saveLearningProgress = async (progress) => {
  try {
    await AsyncStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
  } catch (error) {
    console.error('Error saving learning progress:', error);
  }
};

// Update module progress
export const updateModuleProgress = async (moduleId, progress) => {
  try {
    const currentProgress = await loadLearningProgress();
    currentProgress[moduleId] = {
      ...currentProgress[moduleId],
      ...progress,
      lastUpdated: new Date().toISOString(),
    };
    await saveLearningProgress(currentProgress);
    return currentProgress[moduleId];
  } catch (error) {
    console.error('Error updating module progress:', error);
  }
};

// Mark module as completed
export const markModuleCompleted = async (moduleId) => {
  try {
    const currentProgress = await loadLearningProgress();
    currentProgress[moduleId] = {
      ...currentProgress[moduleId],
      completed: true,
      completedAt: new Date().toISOString(),
    };
    await saveLearningProgress(currentProgress);
    return currentProgress[moduleId];
  } catch (error) {
    console.error('Error marking module completed:', error);
  }
};

// Load quiz answers
export const loadQuizAnswers = async () => {
  try {
    const answersData = await AsyncStorage.getItem(QUIZ_ANSWERS_KEY);
    return answersData ? JSON.parse(answersData) : {};
  } catch (error) {
    console.error('Error loading quiz answers:', error);
    return {};
  }
};

// Save quiz answers
export const saveQuizAnswers = async (answers) => {
  try {
    await AsyncStorage.setItem(QUIZ_ANSWERS_KEY, JSON.stringify(answers));
  } catch (error) {
    console.error('Error saving quiz answers:', error);
  }
};

// Update quiz answer for a specific step
export const updateQuizAnswer = async (moduleId, stepId, answer) => {
  try {
    const currentAnswers = await loadQuizAnswers();
    if (!currentAnswers[moduleId]) {
      currentAnswers[moduleId] = {};
    }
    currentAnswers[moduleId][stepId] = answer;
    await saveQuizAnswers(currentAnswers);
    return currentAnswers[moduleId];
  } catch (error) {
    console.error('Error updating quiz answer:', error);
  }
};

// Get module progress with quiz answers
export const getModuleProgress = async (moduleId) => {
  try {
    const [progress, answers] = await Promise.all([
      loadLearningProgress(),
      loadQuizAnswers(),
    ]);
    
    return {
      progress: progress[moduleId] || { completed: false, progress: 0 },
      quizAnswers: answers[moduleId] || {},
    };
  } catch (error) {
    console.error('Error getting module progress:', error);
    return { progress: { completed: false, progress: 0 }, quizAnswers: {} };
  }
};

// Reset all learning progress (for testing)
export const resetLearningProgress = async () => {
  try {
    await AsyncStorage.multiRemove([PROGRESS_KEY, QUIZ_ANSWERS_KEY]);
  } catch (error) {
    console.error('Error resetting learning progress:', error);
  }
}; 
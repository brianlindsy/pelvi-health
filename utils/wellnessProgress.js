import AsyncStorage from '@react-native-async-storage/async-storage';

const WELLNESS_PROGRESS_KEY = '@wellness_progress';

// Load all wellness progress
export const loadWellnessProgress = async () => {
  try {
    const progressData = await AsyncStorage.getItem(WELLNESS_PROGRESS_KEY);
    return progressData ? JSON.parse(progressData) : {};
  } catch (error) {
    console.error('Error loading wellness progress:', error);
    return {};
  }
};

// Save wellness progress
export const saveWellnessProgress = async (progress) => {
  try {
    await AsyncStorage.setItem(WELLNESS_PROGRESS_KEY, JSON.stringify(progress));
  } catch (error) {
    console.error('Error saving wellness progress:', error);
  }
};

// Increment completion count for a routine
export const incrementRoutineCompletion = async (routineId) => {
  try {
    const currentProgress = await loadWellnessProgress();
    if (!currentProgress[routineId]) {
      currentProgress[routineId] = { completionCount: 0, lastCompleted: null };
    }
    
    currentProgress[routineId].completionCount += 1;
    currentProgress[routineId].lastCompleted = new Date().toISOString();
    
    await saveWellnessProgress(currentProgress);
    return currentProgress[routineId];
  } catch (error) {
    console.error('Error incrementing routine completion:', error);
  }
};

// Get completion count for a specific routine
export const getRoutineCompletionCount = async (routineId) => {
  try {
    const progress = await loadWellnessProgress();
    return progress[routineId]?.completionCount || 0;
  } catch (error) {
    console.error('Error getting routine completion count:', error);
    return 0;
  }
};

// Get last completion date for a routine
export const getRoutineLastCompleted = async (routineId) => {
  try {
    const progress = await loadWellnessProgress();
    return progress[routineId]?.lastCompleted || null;
  } catch (error) {
    console.error('Error getting routine last completed:', error);
    return null;
  }
};

// Get all routine progress data
export const getAllRoutineProgress = async () => {
  try {
    return await loadWellnessProgress();
  } catch (error) {
    console.error('Error getting all routine progress:', error);
    return {};
  }
};

// Reset all wellness progress (for testing)
export const resetWellnessProgress = async () => {
  try {
    await AsyncStorage.removeItem(WELLNESS_PROGRESS_KEY);
  } catch (error) {
    console.error('Error resetting wellness progress:', error);
  }
}; 
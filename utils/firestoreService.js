import { doc, setDoc, getDoc, updateDoc, collection, query, where, getDocs, serverTimestamp, increment, deleteDoc } from 'firebase/firestore';
import { db, auth } from '../constants/firebaseConfig';

const getUserDoc = (userId) => doc(db, 'users', userId);
const getUserCollection = (userId, collectionName) => collection(db, 'users', userId, collectionName);

export const initializeUserDocument = async (userId) => {
  try {
    const userDoc = getUserDoc(userId);
    const docSnap = await getDoc(userDoc);
    
    if (!docSnap.exists()) {
      await setDoc(userDoc, {
        createdAt: serverTimestamp(),
        learningProgress: {},
        wellnessProgress: {},
        quizAnswers: {},
        notificationSettings: {
          nudges: []
        },
        journalEntries: [],
        userSettings: {
          bedtime: {
            monday: { hour: 22, minute: 0, enabled: true },
            tuesday: { hour: 22, minute: 0, enabled: true },
            wednesday: { hour: 22, minute: 0, enabled: true },
            thursday: { hour: 22, minute: 0, enabled: true },
            friday: { hour: 23, minute: 0, enabled: true },
            saturday: { hour: 23, minute: 0, enabled: true },
            sunday: { hour: 22, minute: 0, enabled: true }
          },
          awakeTime: {
            monday: { hour: 7, minute: 0, enabled: true },
            tuesday: { hour: 7, minute: 0, enabled: true },
            wednesday: { hour: 7, minute: 0, enabled: true },
            thursday: { hour: 7, minute: 0, enabled: true },
            friday: { hour: 7, minute: 0, enabled: true },
            saturday: { hour: 8, minute: 0, enabled: true },
            sunday: { hour: 8, minute: 0, enabled: true }
          },
          sleepMode: {
            isActive: false,
            lastActivated: null,
            lastDeactivated: null
          }
        }
      });
    }
  } catch (error) {
    console.error('Error initializing user document:', error);
    throw error;
  }
};

// ===== LEARNING PROGRESS =====
export const loadLearningProgress = async (userId) => {
  try {
    const userDoc = getUserDoc(userId);
    const docSnap = await getDoc(userDoc);
    
    if (docSnap.exists()) {
      return docSnap.data().learningProgress || {};
    }
    return {};
  } catch (error) {
    console.error('Error loading learning progress:', error);
    throw error;
  }
};

export const saveLearningProgress = async (userId, progress) => {
  try {
    const userDoc = getUserDoc(userId);
    await updateDoc(userDoc, {
      learningProgress: progress
    });
  } catch (error) {
    console.error('Error saving learning progress:', error);
    throw error;
  }
};

export const updateModuleProgress = async (userId, moduleId, progress) => {
  try {
    const userDoc = getUserDoc(userId);
    await updateDoc(userDoc, {
      [`learningProgress.${moduleId}`]: progress
    });
  } catch (error) {
    console.error('Error updating module progress:', error);
    throw error;
  }
};

export const markModuleCompleted = async (userId, moduleId) => {
  try {
    const userDoc = getUserDoc(userId);
    await updateDoc(userDoc, {
      [`learningProgress.${moduleId}.completed`]: true,
      [`learningProgress.${moduleId}.completedAt`]: serverTimestamp()
    });
  } catch (error) {
    console.error('Error marking module completed:', error);
    throw error;
  }
};

export const loadQuizAnswers = async (userId) => {
  try {
    const userDoc = getUserDoc(userId);
    const docSnap = await getDoc(userDoc);
    
    if (docSnap.exists()) {
      return docSnap.data().quizAnswers || {};
    }
    return {};
  } catch (error) {
    console.error('Error loading quiz answers:', error);
    throw error;
  }
};

export const saveQuizAnswers = async (userId, answers) => {
  try {
    const userDoc = getUserDoc(userId);
    await updateDoc(userDoc, {
      quizAnswers: answers
    });
  } catch (error) {
    console.error('Error saving quiz answers:', error);
    throw error;
  }
};

export const updateQuizAnswer = async (userId, moduleId, stepId, answer) => {
  try {
    const userDoc = getUserDoc(userId);
    await updateDoc(userDoc, {
      [`quizAnswers.${moduleId}.${stepId}`]: answer
    });
  } catch (error) {
    console.error('Error updating quiz answer:', error);
    throw error;
  }
};

export const getModuleProgress = async (userId, moduleId) => {
  try {
    const userDoc = getUserDoc(userId);
    const docSnap = await getDoc(userDoc);
    
    if (docSnap.exists()) {
      const learningProgress = docSnap.data().learningProgress || {};
      return learningProgress[moduleId] || { completed: false, progress: 0 };
    }
    return { completed: false, progress: 0 };
  } catch (error) {
    console.error('Error getting module progress:', error);
    throw error;
  }
};

// ===== WELLNESS PROGRESS =====
export const loadWellnessProgress = async (userId) => {
  try {
    const userDoc = getUserDoc(userId);
    const docSnap = await getDoc(userDoc);
    
    if (docSnap.exists()) {
      return docSnap.data().wellnessProgress || {};
    }
    return {};
  } catch (error) {
    console.error('Error loading wellness progress:', error);
    throw error;
  }
};

export const saveWellnessProgress = async (userId, progress) => {
  try {
    const userDoc = getUserDoc(userId);
    await updateDoc(userDoc, {
      wellnessProgress: progress
    });
  } catch (error) {
    console.error('Error saving wellness progress:', error);
    throw error;
  }
};

export const incrementRoutineCompletion = async (userId, routineId) => {
  try {
    const userDoc = getUserDoc(userId);
    await updateDoc(userDoc, {
      [`wellnessProgress.${routineId}.completionCount`]: increment(1),
      [`wellnessProgress.${routineId}.lastCompleted`]: serverTimestamp()
    });
  } catch (error) {
    console.error('Error incrementing routine completion:', error);
    throw error;
  }
};

export const getRoutineCompletionCount = async (userId, routineId) => {
  try {
    const userDoc = getUserDoc(userId);
    const docSnap = await getDoc(userDoc);
    
    if (docSnap.exists()) {
      const wellnessProgress = docSnap.data().wellnessProgress || {};
      return wellnessProgress[routineId]?.completionCount || 0;
    }
    return 0;
  } catch (error) {
    console.error('Error getting routine completion count:', error);
    throw error;
  }
};

export const getRoutineLastCompleted = async (userId, routineId) => {
  try {
    const userDoc = getUserDoc(userId);
    const docSnap = await getDoc(userDoc);
    
    if (docSnap.exists()) {
      const wellnessProgress = docSnap.data().wellnessProgress || {};
      return wellnessProgress[routineId]?.lastCompleted || null;
    }
    return null;
  } catch (error) {
    console.error('Error getting routine last completed:', error);
    throw error;
  }
};

export const getAllRoutineProgress = async (userId) => {
  try {
    const userDoc = getUserDoc(userId);
    const docSnap = await getDoc(userDoc);
    
    if (docSnap.exists()) {
      return docSnap.data().wellnessProgress || {};
    }
    return {};
  } catch (error) {
    console.error('Error getting all routine progress:', error);
    throw error;
  }
};

// ===== JOURNAL ENTRIES =====
export const loadJournalEntries = async (userId) => {
  try {
    const userDoc = getUserDoc(userId);
    const docSnap = await getDoc(userDoc);
    
    if (docSnap.exists()) {
      return docSnap.data().journalEntries || [];
    }
    return [];
  } catch (error) {
    console.error('Error loading journal entries:', error);
    throw error;
  }
};

export const addJournalEntry = async (userId, entry) => {
  try {
    const userDoc = getUserDoc(userId);
    const docSnap = await getDoc(userDoc);
    
    if (docSnap.exists()) {
      const currentEntries = docSnap.data().journalEntries || [];
      const newEntry = {
        ...entry,
        id: Date.now().toString(),
        createdAt: new Date(), // Use regular Date instead of serverTimestamp()
        timeString: new Date().toLocaleTimeString(),
        dateString: new Date().toLocaleDateString(),
        urineColor: entry.urineColor || 'pale-yellow', // Default urine color
        sleepMode: entry.sleepMode || false, // Default sleep mode
      };
      
      const updatedEntries = [newEntry, ...currentEntries];
      
      await updateDoc(userDoc, {
        journalEntries: updatedEntries
      });
      
      return newEntry;
    }
    throw new Error('User document does not exist');
  } catch (error) {
    console.error('Error adding journal entry:', error);
    throw error;
  }
};

export const deleteJournalEntry = async (userId, entryId) => {
  try {
    const userDoc = getUserDoc(userId);
    const docSnap = await getDoc(userDoc);
    
    if (docSnap.exists()) {
      const currentEntries = docSnap.data().journalEntries || [];
      const updatedEntries = currentEntries.filter(entry => entry.id !== entryId);
      
      await updateDoc(userDoc, {
        journalEntries: updatedEntries
      });
    }
  } catch (error) {
    console.error('Error deleting journal entry:', error);
    throw error;
  }
};

export const updateJournalEntry = async (userId, entryId, updatedEntry) => {
  try {
    const userDoc = getUserDoc(userId);
    const docSnap = await getDoc(userDoc);
    
    if (docSnap.exists()) {
      const currentEntries = docSnap.data().journalEntries || [];
      const updatedEntries = currentEntries.map(entry => 
        entry.id === entryId ? { ...entry, ...updatedEntry, updatedAt: new Date() } : entry // Use regular Date instead of serverTimestamp()
      );
      
      await updateDoc(userDoc, {
        journalEntries: updatedEntries
      });
    }
  } catch (error) {
    console.error('Error updating journal entry:', error);
    throw error;
  }
};

// ===== NOTIFICATION SETTINGS =====
export const loadNotificationSettings = async (userId) => {
  try {
    const userDoc = getUserDoc(userId);
    const docSnap = await getDoc(userDoc);
    
    if (docSnap.exists()) {
      return docSnap.data().notificationSettings || { nudges: [] };
    }
    return { nudges: [] };
  } catch (error) {
    console.error('Error loading notification settings:', error);
    throw error;
  }
};

export const saveNotificationSettings = async (userId, settings) => {
  try {
    const userDoc = getUserDoc(userId);
    await updateDoc(userDoc, {
      notificationSettings: settings
    });
  } catch (error) {
    console.error('Error saving notification settings:', error);
    throw error;
  }
};

export const updateNudgeSettings = async (userId, nudges) => {
  try {
    const userDoc = getUserDoc(userId);
    await updateDoc(userDoc, {
      'notificationSettings.nudges': nudges
    });
  } catch (error) {
    console.error('Error updating nudge settings:', error);
    throw error;
  }
};

// ===== UTILITY FUNCTIONS =====
export const resetAllUserData = async (userId) => {
  try {
    const userDoc = getUserDoc(userId);
    await updateDoc(userDoc, {
      learningProgress: {},
      wellnessProgress: {},
      quizAnswers: {},
      notificationSettings: { nudges: [] },
      journalEntries: [],
      userSettings: {
        bedtime: {
          monday: { hour: 22, minute: 0, enabled: true },
          tuesday: { hour: 22, minute: 0, enabled: true },
          wednesday: { hour: 22, minute: 0, enabled: true },
          thursday: { hour: 22, minute: 0, enabled: true },
          friday: { hour: 23, minute: 0, enabled: true },
          saturday: { hour: 23, minute: 0, enabled: true },
          sunday: { hour: 22, minute: 0, enabled: true }
        },
        awakeTime: {
          monday: { hour: 7, minute: 0, enabled: true },
          tuesday: { hour: 7, minute: 0, enabled: true },
          wednesday: { hour: 7, minute: 0, enabled: true },
          thursday: { hour: 7, minute: 0, enabled: true },
          friday: { hour: 7, minute: 0, enabled: true },
          saturday: { hour: 8, minute: 0, enabled: true },
          sunday: { hour: 8, minute: 0, enabled: true }
        },
        sleepMode: {
          isActive: false,
          lastActivated: null,
          lastDeactivated: null
        }
      }
    });
  } catch (error) {
    console.error('Error resetting user data:', error);
    throw error;
  }
};

// ===== USER SETTINGS =====
export const loadUserSettings = async (userId) => {
  try {
    const userDoc = getUserDoc(userId);
    const docSnap = await getDoc(userDoc);
    
    if (docSnap.exists()) {
      return docSnap.data().userSettings || {
        bedtime: {
          monday: { hour: 22, minute: 0, enabled: true },
          tuesday: { hour: 22, minute: 0, enabled: true },
          wednesday: { hour: 22, minute: 0, enabled: true },
          thursday: { hour: 22, minute: 0, enabled: true },
          friday: { hour: 23, minute: 0, enabled: true },
          saturday: { hour: 23, minute: 0, enabled: true },
          sunday: { hour: 22, minute: 0, enabled: true }
        },
        awakeTime: {
          monday: { hour: 7, minute: 0, enabled: true },
          tuesday: { hour: 7, minute: 0, enabled: true },
          wednesday: { hour: 7, minute: 0, enabled: true },
          thursday: { hour: 7, minute: 0, enabled: true },
          friday: { hour: 7, minute: 0, enabled: true },
          saturday: { hour: 8, minute: 0, enabled: true },
          sunday: { hour: 8, minute: 0, enabled: true }
        },
        sleepMode: {
          isActive: false,
          lastActivated: null,
          lastDeactivated: null
        }
      };
    }
    return null;
  } catch (error) {
    console.error('Error loading user settings:', error);
    throw error;
  }
};

export const getCurrentDaySleepSchedule = async (userId) => {
  try {
    const userDoc = getUserDoc(userId);
    const docSnap = await getDoc(userDoc);
    
    if (docSnap.exists()) {
      const userSettings = docSnap.data().userSettings;
      const today = new Date().toLocaleDateString('en-US', { weekday: 'long' }).toLocaleLowerCase();
      
      return {
        bedtime: userSettings?.bedtime?.[today] || { hour: 22, minute: 0, enabled: false },
        awakeTime: userSettings?.awakeTime?.[today] || { hour: 7, minute: 0, enabled: false }
      };
    }
    return {
      bedtime: { hour: 22, minute: 0, enabled: false },
      awakeTime: { hour: 7, minute: 0, enabled: false }
    };
  } catch (error) {
    console.error('Error getting current day sleep schedule:', error);
    throw error;
  }
};

export const checkAndUpdateSleepMode = async (userId) => {
  try {
    const schedule = await getCurrentDaySleepSchedule(userId);
    const currentTime = new Date();
    const currentHour = currentTime.getHours();
    const currentMinute = currentTime.getMinutes();
    const currentTimeInMinutes = currentHour * 60 + currentMinute;
    
    const bedtimeInMinutes = schedule.bedtime.hour * 60 + schedule.bedtime.minute;
    const awakeTimeInMinutes = schedule.awakeTime.hour * 60 + schedule.awakeTime.minute;
    
    const currentSleepMode = await getSleepModeStatus(userId);
    
    // Check if it's time to activate sleep mode
    if (schedule.bedtime.enabled && !currentSleepMode.isActive) {
      // If current time is past bedtime, activate sleep mode
      if (currentTimeInMinutes >= bedtimeInMinutes) {
        await activateSleepMode(userId);
        return { action: 'activated', reason: 'bedtime' };
      }
    }
    
    // Check if it's time to deactivate sleep mode
    if (schedule.awakeTime.enabled && currentSleepMode.isActive) {
      // If current time is past wake time, deactivate sleep mode
      if (currentTimeInMinutes >= awakeTimeInMinutes) {
        await deactivateSleepMode(userId);
        return { action: 'deactivated', reason: 'awake_time' };
      }
    }
    
    return { action: 'no_change', reason: 'within_schedule' };
  } catch (error) {
    console.error('Error checking and updating sleep mode:', error);
    throw error;
  }
};

export const updateBedtimeSettings = async (userId, settings) => {
  try {
    const userDoc = getUserDoc(userId);
    await updateDoc(userDoc, {
      'userSettings.bedtime': settings.bedtime,
      'userSettings.awakeTime': settings.awakeTime
    });
    
    // After updating settings, check if sleep mode should be updated
    await checkAndUpdateSleepMode(userId);
  } catch (error) {
    console.error('Error updating bedtime settings:', error);
    throw error;
  }
};

export const activateSleepMode = async (userId) => {
  try {
    const userDoc = getUserDoc(userId);
    await updateDoc(userDoc, {
      'userSettings.sleepMode.isActive': true,
      'userSettings.sleepMode.lastActivated': new Date()
    });
  } catch (error) {
    console.error('Error activating sleep mode:', error);
    throw error;
  }
};

export const deactivateSleepMode = async (userId) => {
  try {
    const userDoc = getUserDoc(userId);
    await updateDoc(userDoc, {
      'userSettings.sleepMode.isActive': false,
      'userSettings.sleepMode.lastDeactivated': new Date()
    });
  } catch (error) {
    console.error('Error deactivating sleep mode:', error);
    throw error;
  }
};

export const getSleepModeStatus = async (userId) => {
  try {
    const userDoc = getUserDoc(userId);
    const docSnap = await getDoc(userDoc);
    
    if (docSnap.exists()) {
      return docSnap.data().userSettings?.sleepMode || {
        isActive: false,
        lastActivated: null,
        lastDeactivated: null
      };
    }
    return {
      isActive: false,
      lastActivated: null,
      lastDeactivated: null
    };
  } catch (error) {
    console.error('Error getting sleep mode status:', error);
    throw error;
  }
};

export const getUserData = async (userId) => {
  try {
    const userDoc = getUserDoc(userId);
    const docSnap = await getDoc(userDoc);
    
    if (docSnap.exists()) {
      return docSnap.data();
    }
    return null;
  } catch (error) {
    console.error('Error getting user data:', error);
    throw error;
  }
}; 
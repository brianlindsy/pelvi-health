import React, { useState, useEffect, useMemo } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  ScrollView,
  TextInput,
  FlatList,
  Alert,
  Modal,
  SafeAreaView,
  Dimensions,
  Switch
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import colors from '../../constants/colors';
import { loadJournalEntries, addJournalEntry, deleteJournalEntry, getSleepModeStatus, setSleepModeStatus, checkAndUpdateSleepMode, getCurrentDaySleepSchedule } from '../../utils/firestoreService';
import { auth } from '../../constants/firebaseConfig';

const screenWidth = Dimensions.get('window').width;

const PatternIndicator = ({ value, max, label, color }) => (
  <View style={styles.patternIndicator}>
    <Text style={styles.patternLabel}>{label}</Text>
    <View style={styles.patternBar}>
      <View 
        style={[
          styles.patternFill, 
          { 
            width: `${(value / max) * 100}%`,
            backgroundColor: color
          }
        ]} 
      />
    </View>
    <Text style={styles.patternValue}>{value}</Text>
  </View>
);

const TimePatternView = ({ entries, timeRange }) => {
  const patterns = useMemo(() => {
    const now = new Date();
    const periods = {
      morning: { label: '6AM-12PM', count: 0, avgUrgency: 0, colorDistribution: {} },
      afternoon: { label: '12PM-6PM', count: 0, avgUrgency: 0, colorDistribution: {} },
      evening: { label: '6PM-12AM', count: 0, avgUrgency: 0, colorDistribution: {} },
      night: { label: '12AM-6AM', count: 0, avgUrgency: 0, colorDistribution: {} }
    };

    entries.forEach(entry => {
      const entryDate = new Date(entry.time);
      const hour = entryDate.getHours();
      const urgency = Number(entry.urgency);

      let period;
      if (hour >= 6 && hour < 12) period = 'morning';
      else if (hour >= 12 && hour < 18) period = 'afternoon';
      else if (hour >= 18 && hour < 24) period = 'evening';
      else period = 'night';

      periods[period].count++;
      periods[period].avgUrgency += urgency;
      
      // Track urine color distribution
      if (entry.urineColor) {
        periods[period].colorDistribution[entry.urineColor] = 
          (periods[period].colorDistribution[entry.urineColor] || 0) + 1;
      }
    });

    // Calculate averages
    Object.keys(periods).forEach(key => {
      if (periods[key].count > 0) {
        periods[key].avgUrgency = +(periods[key].avgUrgency / periods[key].count).toFixed(1);
      }
    });

    return periods;
  }, [entries]);

  const maxCount = Math.max(...Object.values(patterns).map(p => p.count));

  return (
    <View style={styles.patternsContainer}>
      <Text style={styles.patternsTitle}>Time of Day Patterns</Text>
      {Object.entries(patterns).map(([key, data]) => (
        <PatternIndicator
          key={key}
          label={data.label}
          value={data.count}
          max={maxCount}
          color={colors.primary}
        />
      ))}
      <Text style={styles.patternsSubtitle}>Average Urgency Levels</Text>
      {Object.entries(patterns).map(([key, data]) => (
        <PatternIndicator
          key={`urgency-${key}`}
          label={data.label}
          value={data.avgUrgency}
          max={3}
          color={colors.accent}
        />
      ))}
    </View>
  );
};

const UrineColorPatternView = ({ entries }) => {
  const colorStats = useMemo(() => {
    const stats = {};
    const totalEntries = entries.length;
    
    entries.forEach(entry => {
      if (entry.urineColor) {
        stats[entry.urineColor] = (stats[entry.urineColor] || 0) + 1;
      }
    });
    
    // Convert to percentages
    Object.keys(stats).forEach(color => {
      stats[color] = {
        count: stats[color],
        percentage: totalEntries > 0 ? Math.round((stats[color] / totalEntries) * 100) : 0
      };
    });
    
    return stats;
  }, [entries]);

  const urineColors = [
    { id: 'clear', label: 'Clear', color: '#E6F3FF' },
    { id: 'pale-yellow', label: 'Pale Yellow', color: '#FFF2CC' },
    { id: 'yellow', label: 'Yellow', color: '#FFE699' },
    { id: 'dark-yellow', label: 'Dark Yellow', color: '#FFD966' },
    { id: 'amber', label: 'Amber', color: '#FFB366' },
    { id: 'brown', label: 'Brown', color: '#CC9966' }
  ];

  return (
    <View style={styles.patternsContainer}>
      <Text style={styles.patternsTitle}>Urine Color Distribution</Text>
      {urineColors.map(color => {
        const stat = colorStats[color.id];
        return (
          <View key={color.id} style={styles.colorStatRow}>
            <View style={styles.colorStatInfo}>
              <View style={[styles.colorStatBox, { backgroundColor: color.color }]} />
              <Text style={styles.colorStatLabel}>{color.label}</Text>
            </View>
            <View style={styles.colorStatData}>
              <Text style={styles.colorStatCount}>
                {stat ? `${stat.count} (${stat.percentage}%)` : '0 (0%)'}
              </Text>
              <View style={styles.colorStatBar}>
                <View 
                  style={[
                    styles.colorStatFill, 
                    { 
                      width: `${stat ? stat.percentage : 0}%`,
                      backgroundColor: color.color
                    }
                  ]} 
                />
              </View>
            </View>
          </View>
        );
      })}
    </View>
  );
};

export default function JournalScreen({ navigation, route }) {
  const [entries, setEntries] = useState([]);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [timeRange, setTimeRange] = useState('day'); // 'day', 'week', 'month'
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [sleepMode, setSleepMode] = useState({ isActive: false, lastActivated: null, lastDeactivated: null });
  const [currentSleepMode, setCurrentSleepMode] = useState('day');
  const [sleepModeLoading, setSleepModeLoading] = useState(false);
  const [currentSleepSchedule, setCurrentSleepSchedule] = useState({ bedtime: null, awakeTime: null });
  const [currentEntry, setCurrentEntry] = useState({
    time: new Date(),
    urgency: '1',
    volume: 'normal',
    notes: '',
    urineColor: 'pale-yellow',
    sleepMode: false,
  });

  // Get userId from route params or fallback to auth
  const userId = route.params?.userId || auth.currentUser?.uid;

  const urgencyLevels = [
    { label: 'Low', value: '1' },
    { label: 'Moderate', value: '2' },
    { label: 'High', value: '3' },
  ];

  const volumeLevels = ['low', 'normal', 'high'];
  const timeRanges = ['day', 'week', 'month'];

  const urineColors = [
    { 
      id: 'clear', 
      label: 'Clear', 
      description: 'Very well hydrated',
      color: '#E6F3FF'
    },
    { 
      id: 'pale-yellow', 
      label: 'Pale Yellow', 
      description: 'Well hydrated',
      color: '#FFF2CC'
    },
    { 
      id: 'yellow', 
      label: 'Yellow', 
      description: 'Normal hydration',
      color: '#FFE699'
    },
    { 
      id: 'dark-yellow', 
      label: 'Dark Yellow', 
      description: 'Mildly dehydrated',
      color: '#FFD966'
    },
    { 
      id: 'amber', 
      label: 'Amber', 
      description: 'Dehydrated',
      color: '#FFB366'
    },
    { 
      id: 'brown', 
      label: 'Brown', 
      description: 'Severely dehydrated or medical issue',
      color: '#CC9966'
    }
  ];

  // Load saved entries when component mounts
  useEffect(() => {
    if (userId) {
      loadEntries();
      loadSleepModeStatus();
      checkAndUpdateSleepMode(userId); // Check and update sleep mode on mount
      loadCurrentSleepSchedule(); // Load current sleep schedule on mount
    } else {
      setError('User ID not available');
      setLoading(false);
    }
  }, [userId]);

  // Refresh progress when screen comes into focus
  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      if (userId) {
        loadEntries();
        loadSleepModeStatus(); // This will also check and update sleep mode
        loadCurrentSleepSchedule(); // Load current sleep schedule on focus
      }
    });

    return unsubscribe;
  }, [navigation, userId]);

  // Load entries from Firestore
  const loadEntries = async () => {
    try {
      setLoading(true);
      setError(null);
      const savedEntries = await loadJournalEntries(userId);
      setEntries(savedEntries);
    } catch (error) {
      console.error('Error loading entries:', error);
      setError('Failed to load journal entries');
      Alert.alert('Error', 'Failed to load journal entries');
    } finally {
      setLoading(false);
    }
  };

  const loadSleepModeStatus = async () => {
    try {
      // First check if sleep mode should be automatically updated based on settings
      await checkAndUpdateSleepMode(userId);
      
      // Then load the current status
      const status = await getSleepModeStatus(userId);
      setSleepMode(status);
      
      // Determine current mode based on sleep status and time
      const now = new Date();
      const hour = now.getHours();
      
      if (status.isActive) {
        setCurrentSleepMode('bedtime');
      } else if (hour >= 18 || hour < 6) {
        setCurrentSleepMode('evening');
      } else {
        setCurrentSleepMode('day');
      }
    } catch (error) {
      console.error('Error loading sleep mode status:', error);
    }
  };

  const loadCurrentSleepSchedule = async () => {
    try {
      const schedule = await getCurrentDaySleepSchedule(userId);
      setCurrentSleepSchedule(schedule);
    } catch (error) {
      console.error('Error loading current sleep schedule:', error);
    }
  };

  const handleSleepModeToggle = async () => {
    if (!userId) {
      Alert.alert('Error', 'User ID not available');
      return;
    }

    try {
      setSleepModeLoading(true);
      if (sleepMode.isActive) {
        await deactivateSleepMode(userId);
        Alert.alert('Sleep Mode Deactivated', 'Welcome back! Sleep mode has been turned off.');
      } else {
        await activateSleepMode(userId);
        Alert.alert('Sleep Mode Activated', 'Good night! Sleep mode is now active.');
      }
      await loadSleepModeStatus();
    } catch (error) {
      console.error('Error toggling sleep mode:', error);
      Alert.alert('Error', 'Failed to toggle sleep mode');
    } finally {
      setSleepModeLoading(false);
    }
  };

  const handleAddEntry = async () => {
    if (!userId) {
      Alert.alert('Error', 'User ID not available');
      return;
    }

    try {
      const newEntry = await addJournalEntry(userId, currentEntry);
      setEntries([newEntry, ...entries]);
      
      setCurrentEntry({
        time: new Date(),
        urgency: '1',
        volume: 'normal',
        notes: '',
        urineColor: 'pale-yellow',
        sleepMode: false,
      });

      setIsModalVisible(false);
    } catch (error) {
      console.error('Error adding entry:', error);
      Alert.alert('Error', 'Failed to save journal entry');
    }
  };

  const handleDeleteEntry = async (id) => {
    Alert.alert(
      'Delete Entry',
      'Are you sure you want to delete this entry?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteJournalEntry(userId, id);
              const updatedEntries = entries.filter(entry => entry.id !== id);
              setEntries(updatedEntries);
            } catch (error) {
              console.error('Error deleting entry:', error);
              Alert.alert('Error', 'Failed to delete entry');
            }
          },
        },
      ],
    );
  };

  const getFilteredEntries = () => {
    const now = new Date();
    const filteredEntries = entries.filter(entry => {
      const entryDate = new Date(entry.time);
      switch (timeRange) {
        case 'day':
          return entryDate.toDateString() === now.toDateString();
        case 'week':
          const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          return entryDate >= weekAgo;
        case 'month':
          const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
          return entryDate >= monthAgo;
        default:
          return true;
      }
    });
    return filteredEntries;
  };

  const chartData = useMemo(() => {
    const filteredEntries = getFilteredEntries();
    
    // Sort entries by time first
    const sortedEntries = [...filteredEntries].sort((a, b) => {
      return new Date(a.time).getTime() - new Date(b.time).getTime();
    });

    const urgencyData = sortedEntries.map(entry => ({
      x: new Date(entry.time).getTime(),
      y: Number(entry.urgency)
    }));
    
    const volumeData = sortedEntries.map(entry => ({
      x: new Date(entry.time).getTime(),
      y: entry.volume === 'low' ? 1 : entry.volume === 'normal' ? 2 : 3
    }));

    return {
      urgencyData,
      volumeData,
      frequency: filteredEntries.length,
    };
  }, [entries, timeRange]);

  const formatXAxis = (timestamp) => {
    const date = new Date(timestamp);
    switch (timeRange) {
      case 'day':
        return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      case 'week':
        return date.toLocaleDateString([], { weekday: 'short' });
      case 'month':
        return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
      default:
        return '';
    }
  };

  const renderEntry = ({ item }) => {
    const selectedUrineColor = urineColors.find(color => color.id === item.urineColor) || urineColors[1];
    
    return (
      <TouchableOpacity 
        style={styles.entryCard}
        onLongPress={() => handleDeleteEntry(item.id)}
      >
        <View style={styles.entryHeader}>
          <Text style={styles.entryTime}>{item.timeString}</Text>
          <Text style={styles.entryDate}>{item.dateString}</Text>
          {item.sleepMode && (
            <View style={styles.sleepModeBadge}>
              <Ionicons name="moon" size={12} color={colors.background} />
              <Text style={styles.sleepModeBadgeText}>Sleep</Text>
            </View>
          )}
        </View>
        <View style={styles.entryDetails}>
          <Text style={styles.entryDetail}>Urgency: {urgencyLevels.find(u => u.value === item.urgency)?.label}</Text>
          <Text style={styles.entryDetail}>Volume: {item.volume}</Text>
          <View style={styles.urineColorDetail}>
            <Text style={styles.entryDetail}>Color: {selectedUrineColor.label}</Text>
            <View style={[styles.urineColorIndicator, { backgroundColor: selectedUrineColor.color }]} />
          </View>
          {item.notes ? <Text style={styles.entryNotes}>Notes: {item.notes}</Text> : null}
        </View>
      </TouchableOpacity>
    );
  };

  const EntryForm = () => (
    <ScrollView style={styles.formContainer}>
      <View style={styles.modalHeader}>
        <Text style={styles.modalTitle}>New Entry</Text>
        <TouchableOpacity 
          onPress={() => setIsModalVisible(false)}
          style={styles.closeButton}
        >
          <Ionicons name="close" size={24} color={colors.text} />
        </TouchableOpacity>
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Urgency Level</Text>
        <View style={styles.urgencyContainer}>
          {urgencyLevels.map((level) => (
            <TouchableOpacity
              key={level.value}
              style={[
                styles.urgencyButton,
                currentEntry.urgency === level.value && styles.urgencyButtonSelected
              ]}
              onPress={() => setCurrentEntry({ ...currentEntry, urgency: level.value })}
            >
              <Text style={[
                styles.urgencyButtonText,
                currentEntry.urgency === level.value && styles.urgencyButtonTextSelected
              ]}>
                {level.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Volume</Text>
        <View style={styles.volumeContainer}>
          {volumeLevels.map((level) => (
            <TouchableOpacity
              key={level}
              style={[
                styles.volumeButton,
                currentEntry.volume === level && styles.volumeButtonSelected
              ]}
              onPress={() => setCurrentEntry({ ...currentEntry, volume: level })}
            >
              <Text style={[
                styles.volumeButtonText,
                currentEntry.volume === level && styles.volumeButtonTextSelected
              ]}>
                {level.charAt(0).toUpperCase() + level.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Urine Color</Text>
        <View style={styles.urineColorContainer}>
          {urineColors.map((color) => (
            <TouchableOpacity
              key={color.id}
              style={[
                styles.urineColorButton,
                currentEntry.urineColor === color.id && styles.urineColorButtonSelected
              ]}
              onPress={() => setCurrentEntry({ ...currentEntry, urineColor: color.id })}
            >
              <View style={[styles.urineColorBox, { backgroundColor: color.color }]} />
              <Text style={styles.urineColorLabel}>{color.label}</Text>
              <Text style={styles.urineColorDescription}>{color.description}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Sleep Mode</Text>
        <View style={styles.sleepModeToggleContainer}>
          <View style={styles.sleepModeToggleInfo}>
            <Ionicons 
              name={currentEntry.sleepMode ? "moon" : "sunny"} 
              size={20} 
              color={currentEntry.sleepMode ? colors.primary : colors.text} 
            />
            <Text style={styles.sleepModeToggleText}>
              {currentEntry.sleepMode ? 'During Sleep' : 'During Day'}
            </Text>
          </View>
          <Switch
            value={currentEntry.sleepMode}
            onValueChange={(value) => setCurrentEntry({ ...currentEntry, sleepMode: value })}
            trackColor={{ false: colors.secondaryBackground, true: colors.primary }}
            thumbColor={colors.background}
          />
        </View>
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Notes (optional)</Text>
        <TextInput
          style={styles.notesInput}
          value={currentEntry.notes}
          onChangeText={(text) => setCurrentEntry({ ...currentEntry, notes: text })}
          placeholder="Add any additional notes..."
          multiline
        />
      </View>

      <TouchableOpacity style={styles.addButton} onPress={handleAddEntry}>
        <Text style={styles.addButtonText}>Save Entry</Text>
      </TouchableOpacity>
    </ScrollView>
  );

  const GraphSection = () => {
    const getHydrationStatus = () => {
      const filteredEntries = getFilteredEntries();
      if (filteredEntries.length === 0) return { status: 'No Data', color: colors.text };
      
      const colorCounts = {};
      filteredEntries.forEach(entry => {
        if (entry.urineColor) {
          colorCounts[entry.urineColor] = (colorCounts[entry.urineColor] || 0) + 1;
        }
      });
      
      const total = Object.values(colorCounts).reduce((sum, count) => sum + count, 0);
      const clearPct = (colorCounts['clear'] || 0) / total * 100;
      const paleYellowPct = (colorCounts['pale-yellow'] || 0) / total * 100;
      const yellowPct = (colorCounts['yellow'] || 0) / total * 100;
      const darkYellowPct = (colorCounts['dark-yellow'] || 0) / total * 100;
      const amberPct = (colorCounts['amber'] || 0) / total * 100;
      const brownPct = (colorCounts['brown'] || 0) / total * 100;
      
      const wellHydratedPct = clearPct + paleYellowPct;
      const normalPct = yellowPct;
      const dehydratedPct = darkYellowPct + amberPct + brownPct;
      
      if (wellHydratedPct >= 60) {
        return { status: 'Well Hydrated', color: '#4CAF50' };
      } else if (normalPct >= 40 || wellHydratedPct >= 30) {
        return { status: 'Normal Hydration', color: '#FF9800' };
      } else if (dehydratedPct >= 40) {
        return { status: 'Dehydrated', color: '#F44336' };
      } else {
        return { status: 'Mixed Hydration', color: '#9E9E9E' };
      }
    };

    const hydrationStatus = getHydrationStatus();

    return (
      <View style={styles.graphSection}>
        <View style={styles.graphHeader}>
          <Text style={styles.graphTitle}>Statistics</Text>
          <View style={styles.timeRangeContainer}>
            {timeRanges.map((range) => (
              <TouchableOpacity
                key={range}
                style={[
                  styles.timeRangeButton,
                  timeRange === range && styles.timeRangeButtonSelected
                ]}
                onPress={() => setTimeRange(range)}
              >
                <Text style={[
                  styles.timeRangeButtonText,
                  timeRange === range && styles.timeRangeButtonTextSelected
                ]}>
                  {range.charAt(0).toUpperCase() + range.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.frequencyCard}>
          <Text style={styles.frequencyLabel}>Frequency</Text>
          <Text style={styles.frequencyValue}>{chartData.frequency} times</Text>
          <Text style={styles.frequencyPeriod}>in the last {timeRange}</Text>
          
          <View style={styles.hydrationStatusContainer}>
            <Text style={styles.hydrationLabel}>Hydration Status</Text>
            <Text style={[styles.hydrationStatus, { color: hydrationStatus.color }]}>
              {hydrationStatus.status}
            </Text>
          </View>
        </View>

        <TimePatternView entries={getFilteredEntries()} timeRange={timeRange} />
        <UrineColorPatternView entries={getFilteredEntries()} />
      </View>
    );
  };

  if (loading) {
    return (
      <View style={[styles.container, styles.loadingContainer]}>
        <Text style={styles.loadingText}>Loading journal entries...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={[styles.container, styles.errorContainer]}>
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={loadEntries}>
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Sleep Mode Status Indicator - Top of Screen */}
      <View style={styles.sleepModeStatusContainer}>
        <View style={styles.sleepModeStatusContent}>
          <Ionicons 
            name={sleepMode.isActive ? "moon" : "sunny"} 
            size={16} 
            color={sleepMode.isActive ? colors.primary : colors.text} 
          />
          <Text style={[
            styles.sleepModeStatusText,
            { color: sleepMode.isActive ? colors.primary : colors.text }
          ]}>
            {sleepMode.isActive ? 'Sleep Mode Active' : 'Day Mode'}
          </Text>
        </View>
        <View style={styles.sleepScheduleInfo}>
          {currentSleepSchedule.bedtime?.enabled && (
            <Text style={styles.sleepScheduleText}>
              Bed: {currentSleepSchedule.bedtime.hour}:{currentSleepSchedule.bedtime.minute.toString().padStart(2, '0')}
            </Text>
          )}
          {currentSleepSchedule.awakeTime?.enabled && (
            <Text style={styles.sleepScheduleText}>
              Wake: {currentSleepSchedule.awakeTime.hour}:{currentSleepSchedule.awakeTime.minute.toString().padStart(2, '0')}
            </Text>
          )}
        </View>
      </View>

      <ScrollView style={styles.mainContainer}>
        <GraphSection />
        
        <View style={styles.entriesContainer}>
          <Text style={styles.sectionTitle}>Journal Entries</Text>
          <Text style={styles.hint}>Long press an entry to delete it</Text>
          <FlatList
            data={entries}
            renderItem={renderEntry}
            keyExtractor={(item) => item.id}
            style={styles.entriesList}
            scrollEnabled={false}
          />
        </View>
      </ScrollView>

      {/* Sleep Mode Button - Bottom Left */}
      <TouchableOpacity 
        style={[
          styles.sleepModeFab,
          sleepMode.isActive && styles.sleepModeFabActive
        ]}
        onPress={handleSleepModeToggle}
        disabled={sleepModeLoading}
      >
        <Ionicons 
          name={sleepMode.isActive ? "moon" : "sunny"} 
          size={24} 
          color={sleepMode.isActive ? colors.background : colors.text} 
        />
      </TouchableOpacity>

      {/* Journal Entry Button - Bottom Right */}
      <TouchableOpacity 
        style={styles.fab}
        onPress={() => setIsModalVisible(true)}
      >
        <Ionicons name="add" size={30} color="white" />
      </TouchableOpacity>

      <Modal
        visible={isModalVisible}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <SafeAreaView style={styles.modalContainer}>
          <EntryForm />
        </SafeAreaView>
      </Modal>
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
  errorContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    fontSize: 16,
    color: '#FF3B30',
    marginBottom: 16,
    textAlign: 'center',
  },
  retryButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  retryButtonText: {
    color: colors.background,
    fontSize: 16,
    fontWeight: 'bold',
  },
  mainContainer: {
    flex: 1,
    paddingBottom: 100, // Add padding to prevent overlap with FAB buttons
  },
  entriesContainer: {
    flex: 1,
    padding: 16,
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 16,
  },
  hint: {
    fontSize: 12,
    color: colors.text,
    opacity: 0.7,
    marginBottom: 8,
    fontStyle: 'italic',
  },
  fab: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    backgroundColor: colors.primary,
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: colors.background,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: colors.secondaryBackground,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.text,
  },
  closeButton: {
    padding: 8,
  },
  formContainer: {
    flex: 1,
    padding: 16,
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 16,
    color: colors.text,
    marginBottom: 8,
  },
  urgencyContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  urgencyButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    backgroundColor: colors.secondaryBackground,
    marginHorizontal: 4,
    alignItems: 'center',
  },
  urgencyButtonSelected: {
    backgroundColor: colors.primary,
  },
  urgencyButtonText: {
    color: colors.text,
    fontWeight: '500',
  },
  urgencyButtonTextSelected: {
    color: colors.background,
  },
  volumeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  volumeButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    backgroundColor: colors.secondaryBackground,
    marginHorizontal: 4,
    alignItems: 'center',
  },
  volumeButtonSelected: {
    backgroundColor: colors.accent,
  },
  volumeButtonText: {
    color: colors.text,
    fontWeight: '500',
  },
  volumeButtonTextSelected: {
    color: colors.background,
  },
  urineColorContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-around',
    marginBottom: 8,
  },
  urineColorButton: {
    width: '30%', // Adjust as needed for 3 columns
    alignItems: 'center',
    marginVertical: 8,
    padding: 10,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  urineColorButtonSelected: {
    borderColor: colors.primary,
  },
  urineColorBox: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginBottom: 8,
  },
  urineColorLabel: {
    fontSize: 12,
    fontWeight: 'bold',
    color: colors.text,
    textAlign: 'center',
  },
  urineColorDescription: {
    fontSize: 10,
    color: colors.text,
    opacity: 0.7,
    textAlign: 'center',
  },
  notesInput: {
    backgroundColor: colors.secondaryBackground,
    borderRadius: 8,
    padding: 12,
    minHeight: 80,
    textAlignVertical: 'top',
    color: colors.text,
  },
  addButton: {
    backgroundColor: colors.primary,
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 16,
  },
  addButtonText: {
    color: colors.background,
    fontSize: 16,
    fontWeight: 'bold',
  },
  entriesList: {
    flex: 1,
  },
  entryCard: {
    backgroundColor: colors.secondaryBackground,
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
  },
  entryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  entryTime: {
    fontSize: 16,
    fontWeight: '500',
    color: colors.text,
  },
  entryDate: {
    fontSize: 14,
    color: colors.text,
    opacity: 0.7,
  },
  entryDetails: {
    gap: 4,
  },
  entryDetail: {
    fontSize: 14,
    color: colors.text,
  },
  entryNotes: {
    fontSize: 14,
    color: colors.text,
    fontStyle: 'italic',
    marginTop: 4,
  },
  urineColorDetail: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  urineColorIndicator: {
    width: 15,
    height: 15,
    borderRadius: 7.5,
    marginLeft: 8,
  },
  graphSection: {
    padding: 16,
    backgroundColor: colors.background,
  },
  graphHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  graphTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.text,
  },
  timeRangeContainer: {
    flexDirection: 'row',
    backgroundColor: colors.secondaryBackground,
    borderRadius: 8,
    padding: 2,
  },
  timeRangeButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  timeRangeButtonSelected: {
    backgroundColor: colors.primary,
  },
  timeRangeButtonText: {
    color: colors.text,
    fontSize: 12,
    fontWeight: '500',
  },
  timeRangeButtonTextSelected: {
    color: colors.background,
  },
  frequencyCard: {
    backgroundColor: colors.secondaryBackground,
    borderRadius: 8,
    padding: 16,
    marginBottom: 16,
    alignItems: 'center',
  },
  frequencyLabel: {
    fontSize: 14,
    color: colors.text,
    opacity: 0.7,
  },
  frequencyValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.primary,
    marginVertical: 4,
  },
  frequencyPeriod: {
    fontSize: 12,
    color: colors.text,
    opacity: 0.7,
  },
  patternsContainer: {
    backgroundColor: colors.secondaryBackground,
    borderRadius: 8,
    padding: 16,
    marginTop: 16,
  },
  patternsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 16,
  },
  patternsSubtitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: colors.text,
    marginTop: 24,
    marginBottom: 16,
  },
  patternIndicator: {
    marginBottom: 12,
  },
  patternLabel: {
    fontSize: 12,
    color: colors.text,
    marginBottom: 4,
  },
  patternBar: {
    height: 8,
    backgroundColor: colors.background,
    borderRadius: 4,
    overflow: 'hidden',
  },
  patternFill: {
    height: '100%',
    borderRadius: 4,
  },
  patternValue: {
    fontSize: 12,
    color: colors.text,
    marginTop: 2,
    textAlign: 'right',
  },
  colorStatRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  colorStatInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  colorStatBox: {
    width: 20,
    height: 20,
    borderRadius: 10,
  },
  colorStatLabel: {
    fontSize: 14,
    color: colors.text,
    fontWeight: '500',
  },
  colorStatData: {
    flex: 1,
    marginLeft: 10,
  },
  colorStatCount: {
    fontSize: 14,
    color: colors.text,
    fontWeight: 'bold',
  },
  colorStatBar: {
    height: 8,
    backgroundColor: colors.background,
    borderRadius: 4,
    overflow: 'hidden',
    marginTop: 4,
  },
  colorStatFill: {
    height: '100%',
    borderRadius: 4,
  },
  hydrationStatusContainer: {
    marginTop: 16,
    alignItems: 'center',
  },
  hydrationLabel: {
    fontSize: 14,
    color: colors.text,
    opacity: 0.7,
    marginBottom: 4,
  },
  hydrationStatus: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  sleepModeToggleContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.secondaryBackground,
    borderRadius: 8,
    padding: 12,
    marginTop: 8,
  },
  sleepModeToggleInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sleepModeToggleText: {
    fontSize: 14,
    color: colors.text,
    fontWeight: '500',
  },
  sleepModeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginLeft: 10,
  },
  sleepModeBadgeText: {
    color: colors.background,
    fontSize: 12,
    fontWeight: 'bold',
    marginLeft: 4,
  },
  sleepModeFab: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    backgroundColor: colors.secondaryBackground,
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  sleepModeFabActive: {
    backgroundColor: colors.primary,
  },
  sleepModeStatusContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: colors.secondaryBackground,
    borderBottomWidth: 1,
    borderBottomColor: colors.border || colors.secondaryBackground,
  },
  sleepModeStatusContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sleepModeStatusText: {
    fontSize: 14,
    fontWeight: '500',
  },
  sleepModeStatusTime: {
    fontSize: 12,
    color: colors.text,
    opacity: 0.7,
  },
  sleepScheduleInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
  },
  sleepScheduleText: {
    fontSize: 12,
    color: colors.text,
    opacity: 0.7,
  },
}); 
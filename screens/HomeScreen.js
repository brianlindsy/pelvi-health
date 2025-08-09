import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import colors from '../constants/colors';

const STORAGE_KEY = '@urinary_journal_entries';

const TimeBlock = ({ label, count, isHighlighted }) => (
  <View style={[styles.timeBlock, isHighlighted && styles.timeBlockHighlighted]}>
    <Text style={styles.timeBlockCount}>{count}</Text>
    <Text style={styles.timeBlockLabel}>{label}</Text>
  </View>
);

export default function HomeScreen() {
  const [todayPatterns, setTodayPatterns] = useState({
    morning: 0,
    afternoon: 0,
    evening: 0,
    night: 0
  });

  useEffect(() => {
    loadTodayEntries();
  }, []);

  const loadTodayEntries = async () => {
    try {
      const savedEntries = await AsyncStorage.getItem(STORAGE_KEY);
      if (savedEntries) {
        const entries = JSON.parse(savedEntries);
        const today = new Date().toDateString();
        
        const todayEntries = entries.filter(entry => 
          new Date(entry.time).toDateString() === today
        );

        const patterns = {
          morning: 0,   // 6AM-12PM
          afternoon: 0, // 12PM-6PM
          evening: 0,   // 6PM-12AM
          night: 0      // 12AM-6AM
        };

        todayEntries.forEach(entry => {
          const hour = new Date(entry.time).getHours();
          if (hour >= 6 && hour < 12) patterns.morning++;
          else if (hour >= 12 && hour < 18) patterns.afternoon++;
          else if (hour >= 18) patterns.evening++;
          else patterns.night++;
        });

        setTodayPatterns(patterns);
      }
    } catch (error) {
      console.error('Error loading entries:', error);
    }
  };

  const getMostFrequentPeriod = () => {
    const max = Math.max(...Object.values(todayPatterns));
    if (max === 0) return null;
    return Object.entries(todayPatterns).find(([_, count]) => count === max)?.[0];
  };

  const mostFrequent = getMostFrequentPeriod();

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Ionicons name="time-outline" size={24} color={colors.primary} />
          <Text style={styles.cardTitle}>Today's Pattern</Text>
        </View>
        
        <View style={styles.timeBlocks}>
          <TimeBlock 
            label="Morning"
            count={todayPatterns.morning}
            isHighlighted={mostFrequent === 'morning'}
          />
          <TimeBlock 
            label="Afternoon"
            count={todayPatterns.afternoon}
            isHighlighted={mostFrequent === 'afternoon'}
          />
          <TimeBlock 
            label="Evening"
            count={todayPatterns.evening}
            isHighlighted={mostFrequent === 'evening'}
          />
          <TimeBlock 
            label="Night"
            count={todayPatterns.night}
            isHighlighted={mostFrequent === 'night'}
          />
        </View>

        <Text style={styles.insight}>
          {mostFrequent 
            ? `Most frequent during ${mostFrequent} hours`
            : 'No entries recorded today'}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: colors.background,
  },
  card: {
    backgroundColor: colors.secondaryBackground,
    borderRadius: 12,
    padding: 16,
    marginTop: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
    marginLeft: 8,
  },
  timeBlocks: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  timeBlock: {
    alignItems: 'center',
    padding: 8,
    borderRadius: 8,
    backgroundColor: colors.background,
    minWidth: 70,
  },
  timeBlockHighlighted: {
    backgroundColor: colors.primary + '20', // 20% opacity
    borderColor: colors.primary,
    borderWidth: 1,
  },
  timeBlockCount: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.primary,
  },
  timeBlockLabel: {
    fontSize: 12,
    color: colors.text,
    marginTop: 4,
  },
  insight: {
    fontSize: 14,
    color: colors.text,
    textAlign: 'center',
    fontStyle: 'italic',
  },
}); 
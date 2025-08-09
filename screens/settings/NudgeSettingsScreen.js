import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, Switch, StyleSheet } from 'react-native';
import nudgesData from '../../constants/nudges';
import { scheduleNudge, cancelNudge } from '../../utils/nudgeNotifications';
import { loadNotificationSettings, updateNudgeSettings } from '../../utils/firestoreService';

export default function NudgeSettingsScreen({ route }) {
  const { userId } = route.params || {};
  const [nudges, setNudges] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (userId) {
      loadNudgeSettings();
    }
  }, [userId]);

  const loadNudgeSettings = async () => {
    try {
      const settings = await loadNotificationSettings(userId);
      const savedNudges = settings.nudges || [];
      
      // Merge saved settings with default nudges
      const mergedNudges = nudgesData.map(nudge => {
        const savedNudge = savedNudges.find(s => s.id === nudge.id);
        return {
          ...nudge,
          enabled: savedNudge ? savedNudge.enabled : nudge.enabled
        };
      });
      
      setNudges(mergedNudges);
    } catch (error) {
      console.error('Error loading nudge settings:', error);
      setNudges(nudgesData);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleNudge = async (nudgeId, enabled) => {
    try {
      const updatedNudges = nudges.map(nudge => 
        nudge.id === nudgeId ? { ...nudge, enabled } : nudge
      );
      
      setNudges(updatedNudges);
      
      // Update Firestore
      await updateNudgeSettings(userId, updatedNudges);
      
      // Handle local notifications
      const nudge = updatedNudges.find(n => n.id === nudgeId);
      if (enabled) {
        await scheduleNudge(nudge);
      } else {
        await cancelNudge(nudge);
      }
    } catch (error) {
      console.error('Error updating nudge setting:', error);
      // Revert the change if there was an error
      const revertedNudges = nudges.map(nudge => 
        nudge.id === nudgeId ? { ...nudge, enabled: !enabled } : nudge
      );
      setNudges(revertedNudges);
    }
  };

  if (loading) {
    return (
      <View style={[styles.container, styles.loadingContainer]}>
        <Text style={styles.loadingText}>Loading settings...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.description}>
        Choose which daily reminders you'd like to receive to help you stay on track with your pelvic health journey.
      </Text>
      <FlatList
        data={nudges}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.nudgeItem}>
            <View style={styles.nudgeInfo}>
              <Text style={styles.nudgeTitle}>{item.title}</Text>
              <Text style={styles.nudgeMessage}>{item.message}</Text>
              <Text style={styles.nudgeTime}>
                {item.hour.toString().padStart(2, '0')}:{item.minute.toString().padStart(2, '0')}
              </Text>
            </View>
            <Switch
              value={item.enabled}
              onValueChange={(enabled) => handleToggleNudge(item.id, enabled)}
              trackColor={{ false: '#767577', true: '#81b0ff' }}
              thumbColor={item.enabled ? '#f5dd4b' : '#f4f3f4'}
            />
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 16,
  },
  loadingContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
  },
  description: {
    fontSize: 16,
    color: '#666',
    marginBottom: 20,
    lineHeight: 22,
  },
  nudgeItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  nudgeInfo: {
    flex: 1,
    marginRight: 16,
  },
  nudgeTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  nudgeMessage: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  nudgeTime: {
    fontSize: 12,
    color: '#999',
  },
}); 
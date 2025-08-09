import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, Button, Alert } from 'react-native';
import NudgeSettingsScreen from './NudgeSettingsScreen';
import BedtimeSettingsScreen from './BedtimeSettingsScreen';
import { auth } from '../../constants/firebaseConfig';
import { signOut } from 'firebase/auth';

const AccountSection = ({ userId }) => {
  const handleLogOut = async () => {
    Alert.alert(
      'Log Out',
      'Are you sure you want to log out?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Log Out',
          style: 'destructive',
          onPress: async () => {
            try {
              await signOut(auth);
            } catch (error) {
              console.error('Error signing out:', error);
              Alert.alert('Error', 'Failed to sign out');
            }
          },
        },
      ]
    );
  };

  return (
    <View style={styles.accountSection}>
      <Text style={styles.userEmail}>{auth.currentUser?.email}</Text>
      <Button title="Log Out" onPress={handleLogOut} color="#FF3B30" />
    </View>
  );
};

const SETTINGS_SECTIONS = [
  { key: 'account', title: 'User', render: ({ userId }) => <AccountSection userId={userId} /> },
  { key: 'nudges', title: 'Nudges', render: ({ userId }) => <NudgeSettingsScreen route={{ params: { userId } }} /> },
  { key: 'bedtime', title: 'Bedtime', render: ({ userId }) => <BedtimeSettingsScreen route={{ params: { userId } }} /> },
];

export default function SettingsScreen({ route }) {
  const { userId } = route.params || {};

  const renderSection = ({ item }) => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{item.title}</Text>
      {item.render({ userId })}
    </View>
  );

  return (
    <FlatList
      style={styles.container}
      data={SETTINGS_SECTIONS}
      keyExtractor={item => item.key}
      renderItem={renderSection}
    />
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  section: {
    backgroundColor: 'white',
    marginBottom: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  accountSection: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  userEmail: {
    fontSize: 16,
    color: '#666',
    marginBottom: 16,
  },
}); 
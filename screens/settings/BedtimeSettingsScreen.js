import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  Switch,
  ScrollView,
  Alert
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import colors from '../../constants/colors';
import { loadUserSettings, updateBedtimeSettings } from '../../utils/firestoreService';

const DAYS = [
  { key: 'monday', label: 'Monday' },
  { key: 'tuesday', label: 'Tuesday' },
  { key: 'wednesday', label: 'Wednesday' },
  { key: 'thursday', label: 'Thursday' },
  { key: 'friday', label: 'Friday' },
  { key: 'saturday', label: 'Saturday' },
  { key: 'sunday', label: 'Sunday' }
];

const TimePicker = ({ hour, minute, onTimeChange }) => {
  const [showPicker, setShowPicker] = useState(false);

  const formatTime = (h, m) => {
    const period = h >= 12 ? 'PM' : 'AM';
    const displayHour = h === 0 ? 12 : h > 12 ? h - 12 : h;
    return `${displayHour}:${m.toString().padStart(2, '0')} ${period}`;
  };

  const handleHourChange = (newHour) => {
    onTimeChange(newHour, minute);
  };

  const handleMinuteChange = (newMinute) => {
    onTimeChange(hour, newMinute);
  };

  return (
    <View style={styles.timePickerContainer}>
      <TouchableOpacity 
        style={styles.timeDisplay}
        onPress={() => setShowPicker(!showPicker)}
      >
        <Text style={styles.timeText}>{formatTime(hour, minute)}</Text>
        <Ionicons name="time-outline" size={20} color={colors.text} />
      </TouchableOpacity>
      
      {showPicker && (
        <View style={styles.pickerContainer}>
          <View style={styles.pickerRow}>
            <Text style={styles.pickerLabel}>Hour:</Text>
            <ScrollView style={styles.pickerScroll} showsVerticalScrollIndicator={false}>
              {Array.from({ length: 24 }, (_, i) => (
                <TouchableOpacity
                  key={i}
                  style={[
                    styles.pickerItem,
                    hour === i && styles.pickerItemSelected
                  ]}
                  onPress={() => handleHourChange(i)}
                >
                  <Text style={[
                    styles.pickerItemText,
                    hour === i && styles.pickerItemTextSelected
                  ]}>
                    {i === 0 ? 12 : i > 12 ? i - 12 : i} {i >= 12 ? 'PM' : 'AM'}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
          
          <View style={styles.pickerRow}>
            <Text style={styles.pickerLabel}>Minute:</Text>
            <ScrollView style={styles.pickerScroll} showsVerticalScrollIndicator={false}>
              {Array.from({ length: 60 }, (_, i) => (
                <TouchableOpacity
                  key={i}
                  style={[
                    styles.pickerItem,
                    minute === i && styles.pickerItemSelected
                  ]}
                  onPress={() => handleMinuteChange(i)}
                >
                  <Text style={[
                    styles.pickerItemText,
                    minute === i && styles.pickerItemTextSelected
                  ]}>
                    {i.toString().padStart(2, '0')}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      )}
    </View>
  );
};

const DaySetting = ({ day, bedtimeSetting, awakeSetting, onBedtimeChange, onAwakeChange, isExpanded, onToggleExpanded }) => {
  const handleBedtimeTimeChange = (hour, minute) => {
    onBedtimeChange(day.key, { ...bedtimeSetting, hour, minute });
  };

  const handleBedtimeToggle = (enabled) => {
    onBedtimeChange(day.key, { ...bedtimeSetting, enabled });
  };

  const handleAwakeTimeChange = (hour, minute) => {
    onAwakeChange(day.key, { ...awakeSetting, hour, minute });
  };

  const handleAwakeToggle = (enabled) => {
    onAwakeChange(day.key, { ...awakeSetting, enabled });
  };

  return (
    <View style={styles.dayContainer}>
      <TouchableOpacity 
        style={styles.dayHeader} 
        onPress={() => onToggleExpanded(day.key)}
        activeOpacity={0.7}
      >
        <View style={styles.dayHeaderContent}>
          <Text style={styles.dayLabel}>{day.label}</Text>
          <View style={styles.dayStatus}>
            {bedtimeSetting.enabled && awakeSetting.enabled && (
              <Text style={styles.dayStatusText}>
                {bedtimeSetting.hour}:{bedtimeSetting.minute.toString().padStart(2, '0')} - {awakeSetting.hour}:{awakeSetting.minute.toString().padStart(2, '0')}
              </Text>
            )}
            {(bedtimeSetting.enabled || awakeSetting.enabled) && (
              <Text style={styles.dayStatusText}>
                {bedtimeSetting.enabled ? 'Bedtime' : ''}{bedtimeSetting.enabled && awakeSetting.enabled ? ' & ' : ''}{awakeSetting.enabled ? 'Wake' : ''}
              </Text>
            )}
          </View>
        </View>
        <Ionicons 
          name={isExpanded ? "chevron-up" : "chevron-down"} 
          size={24} 
          color={colors.text} 
        />
      </TouchableOpacity>
      
      {isExpanded && (
        <View style={styles.dayContent}>
          {/* Bedtime Section */}
          <View style={styles.timeSection}>
            <View style={styles.timeSectionHeader}>
              <Ionicons name="moon-outline" size={20} color={colors.primary} />
              <Text style={styles.timeSectionTitle}>Bedtime</Text>
              <Switch
                value={bedtimeSetting.enabled}
                onValueChange={handleBedtimeToggle}
                trackColor={{ false: colors.secondaryBackground, true: colors.primary }}
                thumbColor={colors.background}
              />
            </View>
            
            {bedtimeSetting.enabled && (
              <TimePicker
                hour={bedtimeSetting.hour}
                minute={bedtimeSetting.minute}
                onTimeChange={handleBedtimeTimeChange}
              />
            )}
          </View>

          {/* Awake Time Section */}
          <View style={styles.timeSection}>
            <View style={styles.timeSectionHeader}>
              <Ionicons name="sunny-outline" size={20} color={colors.accent} />
              <Text style={styles.timeSectionTitle}>Wake Time</Text>
              <Switch
                value={awakeSetting.enabled}
                onValueChange={handleAwakeToggle}
                trackColor={{ false: colors.secondaryBackground, true: colors.accent }}
                thumbColor={colors.background}
              />
            </View>
            
            {awakeSetting.enabled && (
              <TimePicker
                hour={awakeSetting.hour}
                minute={awakeSetting.minute}
                onTimeChange={handleAwakeTimeChange}
              />
            )}
          </View>
        </View>
      )}
    </View>
  );
};

export default function BedtimeSettingsScreen({ route }) {
  const { userId } = route.params || {};
  const [bedtimeSettings, setBedtimeSettings] = useState({});
  const [awakeSettings, setAwakeSettings] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [expandedDays, setExpandedDays] = useState(new Set(DAYS.map(day => day.key)));

  useEffect(() => {
    if (userId) {
      loadSettings();
    }
  }, [userId]);

  const loadSettings = async () => {
    try {
      setLoading(true);
      const settings = await loadUserSettings(userId);
      if (settings?.bedtime) {
        setBedtimeSettings(settings.bedtime);
      }
      if (settings?.awakeTime) {
        setAwakeSettings(settings.awakeTime);
      }
    } catch (error) {
      console.error('Error loading bedtime settings:', error);
      Alert.alert('Error', 'Failed to load bedtime settings');
    } finally {
      setLoading(false);
    }
  };

  const handleBedtimeSettingChange = (dayKey, newSetting) => {
    setBedtimeSettings(prev => ({
      ...prev,
      [dayKey]: newSetting
    }));
  };

  const handleAwakeSettingChange = (dayKey, newSetting) => {
    setAwakeSettings(prev => ({
      ...prev,
      [dayKey]: newSetting
    }));
  };

  const toggleDayExpanded = (dayKey) => {
    setExpandedDays(prev => {
      const newSet = new Set(prev);
      if (newSet.has(dayKey)) {
        newSet.delete(dayKey);
      } else {
        newSet.add(dayKey);
      }
      return newSet;
    });
  };

  const expandAllDays = () => {
    setExpandedDays(new Set(DAYS.map(day => day.key)));
  };

  const collapseAllDays = () => {
    setExpandedDays(new Set());
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      await updateBedtimeSettings(userId, { bedtime: bedtimeSettings, awakeTime: awakeSettings });
      Alert.alert('Success', 'Bedtime settings saved successfully');
    } catch (error) {
      console.error('Error saving bedtime settings:', error);
      Alert.alert('Error', 'Failed to save bedtime settings');
    } finally {
      setSaving(false);
    }
  };

  const handleResetToDefaults = () => {
    Alert.alert(
      'Reset to Defaults',
      'Are you sure you want to reset all bedtime settings to default values?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: () => {
            const defaultBedtime = {
              monday: { hour: 22, minute: 0, enabled: true },
              tuesday: { hour: 22, minute: 0, enabled: true },
              wednesday: { hour: 22, minute: 0, enabled: true },
              thursday: { hour: 22, minute: 0, enabled: true },
              friday: { hour: 23, minute: 0, enabled: true },
              saturday: { hour: 23, minute: 0, enabled: true },
              sunday: { hour: 22, minute: 0, enabled: true }
            };
            const defaultAwake = {
              monday: { hour: 7, minute: 0, enabled: true },
              tuesday: { hour: 7, minute: 0, enabled: true },
              wednesday: { hour: 7, minute: 0, enabled: true },
              thursday: { hour: 7, minute: 0, enabled: true },
              friday: { hour: 7, minute: 0, enabled: true },
              saturday: { hour: 8, minute: 0, enabled: true },
              sunday: { hour: 8, minute: 0, enabled: true }
            };
            setBedtimeSettings(defaultBedtime);
            setAwakeSettings(defaultAwake);
          }
        }
      ]
    );
  };

  if (loading) {
    return (
      <View style={[styles.container, styles.loadingContainer]}>
        <Text style={styles.loadingText}>Loading bedtime settings...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollContainer}>
        <View style={styles.header}>
          <Text style={styles.title}>Sleep Schedule</Text>
          <Text style={styles.subtitle}>
            Set your preferred bedtime and wake time for each day of the week
          </Text>
          
          <View style={styles.headerActions}>
            <TouchableOpacity 
              style={styles.headerButton} 
              onPress={expandAllDays}
            >
              <Ionicons name="expand" size={16} color={colors.primary} />
              <Text style={styles.headerButtonText}>Expand All</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.headerButton} 
              onPress={collapseAllDays}
            >
              <Ionicons name="contract" size={16} color={colors.primary} />
              <Text style={styles.headerButtonText}>Collapse All</Text>
            </TouchableOpacity>
          </View>
        </View>

        {DAYS.map(day => (
          <DaySetting
            key={day.key}
            day={day}
            bedtimeSetting={bedtimeSettings[day.key] || { hour: 22, minute: 0, enabled: true }}
            awakeSetting={awakeSettings[day.key] || { hour: 7, minute: 0, enabled: true }}
            onBedtimeChange={handleBedtimeSettingChange}
            onAwakeChange={handleAwakeSettingChange}
            isExpanded={expandedDays.has(day.key)}
            onToggleExpanded={toggleDayExpanded}
          />
        ))}

        <View style={styles.buttonContainer}>
          <TouchableOpacity 
            style={styles.resetButton} 
            onPress={handleResetToDefaults}
          >
            <Text style={styles.resetButtonText}>Reset to Defaults</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.saveButton, saving && styles.saveButtonDisabled]} 
            onPress={handleSave}
            disabled={saving}
          >
            <Text style={styles.saveButtonText}>
              {saving ? 'Saving...' : 'Save Settings'}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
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
  scrollContainer: {
    flex: 1,
    padding: 16,
  },
  header: {
    marginBottom: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: colors.text,
    opacity: 0.7,
  },
  headerActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 16,
  },
  headerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.secondaryBackground,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.text + '20',
  },
  headerButtonText: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
  },
  dayContainer: {
    backgroundColor: colors.secondaryBackground,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  dayHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 8,
  },
  dayHeaderContent: {
    flex: 1,
    marginRight: 10,
  },
  dayLabel: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 4,
  },
  dayStatus: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
  },
  dayStatusText: {
    fontSize: 14,
    color: colors.text,
    opacity: 0.7,
  },
  dayContent: {
    paddingTop: 12,
  },
  timeSection: {
    marginBottom: 16,
  },
  timeSectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 8,
  },
  timeSectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    flex: 1,
  },
  timePickerContainer: {
    marginTop: 8,
  },
  timeDisplay: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.background,
    borderRadius: 8,
    padding: 12,
  },
  timeText: {
    fontSize: 16,
    fontWeight: '500',
    color: colors.text,
  },
  pickerContainer: {
    flexDirection: 'row',
    marginTop: 12,
    backgroundColor: colors.background,
    borderRadius: 8,
    padding: 12,
  },
  pickerRow: {
    flex: 1,
    marginHorizontal: 8,
  },
  pickerLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 8,
    textAlign: 'center',
  },
  pickerScroll: {
    maxHeight: 120,
  },
  pickerItem: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
    marginVertical: 2,
  },
  pickerItemSelected: {
    backgroundColor: colors.primary,
  },
  pickerItemText: {
    fontSize: 14,
    color: colors.text,
    textAlign: 'center',
  },
  pickerItemTextSelected: {
    color: colors.background,
    fontWeight: '600',
  },
  buttonContainer: {
    marginTop: 24,
    gap: 12,
  },
  resetButton: {
    backgroundColor: colors.secondaryBackground,
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.text + '20',
  },
  resetButtonText: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '600',
  },
  saveButton: {
    backgroundColor: colors.primary,
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  saveButtonDisabled: {
    opacity: 0.6,
  },
  saveButtonText: {
    color: colors.background,
    fontSize: 16,
    fontWeight: 'bold',
  },
}); 
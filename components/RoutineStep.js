import React, { useState, useEffect } from 'react';
import { View, Text, Button, StyleSheet } from 'react-native';

const RoutineStep = ({ step }) => {

  const [secondsLeft, setSecondsLeft] = useState(step.duration);
  
  useEffect(() => {
    setSecondsLeft(step.duration);
  }, [step]);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = setTimeout(() => setSecondsLeft(secondsLeft - 1), 1000);
    return () => clearTimeout(timer);
  }, [secondsLeft]);

  if (!step) return null;

  if (step.type === 'instruction') {
    return (
      <View style={styles.center}>
        <Text style={styles.text}>{step.text}</Text>
      </View>
    );
  }

  if (step.type === 'timer') {
    return (
      <View style={styles.center}>
        <Text style={styles.text}>{step.text}</Text>
        <Text style={styles.timer}>{secondsLeft}s</Text>
      </View>
    );
  }

  if (step.type === 'audio') {
    return (
      <View style={styles.center}>
        <Text style={styles.text}>{step.text}</Text>
        <Button title="Play Audio (not implemented)" onPress={() => {}} />
      </View>
    );
  }

  return null;
};

const styles = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center', flex: 1 },
  text: { fontSize: 18, textAlign: 'center', marginBottom: 16 },
  timer: { fontSize: 32, fontWeight: 'bold', marginTop: 8 },
});

export default RoutineStep; 
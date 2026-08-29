import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function ScoreCircle({ score, grade, color, size = 100 }) {
  return (
    <View style={[styles.circle, { width: size, height: size, borderRadius: size / 2, backgroundColor: color }]}>
      <Text style={[styles.scoreText, { fontSize: size * 0.28 }]}>{score}</Text>
      <Text style={[styles.gradeText, { fontSize: size * 0.12 }]}>{grade}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  circle: { justifyContent: 'center', alignItems: 'center', alignSelf: 'center' },
  scoreText: { fontWeight: 'bold', color: '#fff' },
  gradeText: { color: '#fff', marginTop: 2 },
});
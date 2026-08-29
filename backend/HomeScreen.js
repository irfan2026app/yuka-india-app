import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView } from 'react-native';

export default function HomeScreen({ navigation }) {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.logo}>🥗</Text>
        <Text style={styles.title}>Yuka Clone</Text>
        <Text style={styles.subtitle}>Scan karein, health score turant paayein</Text>
      </View>
      <TouchableOpacity style={styles.scanButton} onPress={() => navigation.navigate('Scanner')}>
        <Text style={styles.scanIcon}>📷</Text>
        <Text style={styles.scanText}>Scan Karein</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', padding: 24, justifyContent: 'center' },
  header: { alignItems: 'center', marginBottom: 60 },
  logo: { fontSize: 60, marginBottom: 10 },
  title: { fontSize: 32, fontWeight: 'bold', color: '#222' },
  subtitle: { fontSize: 15, color: '#888', marginTop: 8, textAlign: 'center' },
  scanButton: { backgroundColor: '#2ecc71', paddingVertical: 20, borderRadius: 20, alignItems: 'center' },
  scanIcon: { fontSize: 32, marginBottom: 6 },
  scanText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
});
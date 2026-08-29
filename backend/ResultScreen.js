import React from 'react';
import { View, Text, ScrollView, StyleSheet, Image } from 'react-native';
import ScoreCircle from '../components/ScoreCircle';
import { calculateHealthScore } from '../utils/scoreCalculator';

export default function ResultScreen({ route }) {
  const { product } = route.params;
  const { score, grade, color } = calculateHealthScore(product);

  return (
    <ScrollView style={styles.container}>
      {product.image_url ? <Image source={{ uri: product.image_url }} style={styles.image} /> : null}
      <Text style={styles.name}>{product.product_name || 'Unknown Product'}</Text>
      <ScoreCircle score={score} grade={grade} color={color} size={110} />
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Ingredients</Text>
        <Text style={styles.text}>{product.ingredients_text || 'Available nahi'}</Text>
      </View>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Sugar</Text>
        <Text style={styles.text}>{product.nutriments?.sugars_100g ?? 'N/A'}g</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', padding: 20 },
  image: { width: '100%', height: 180, resizeMode: 'contain', marginBottom: 12 },
  name: { fontSize: 22, fontWeight: 'bold', textAlign: 'center', marginBottom: 20 },
  section: { marginTop: 24 },
  sectionTitle: { fontSize: 17, fontWeight: 'bold', marginBottom: 8 },
  text: { fontSize: 14, color: '#555' },
});
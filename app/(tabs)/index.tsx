import Slider from '@react-native-community/slider';
import React, { useState } from 'react';
import { Alert, Animated, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const integrals = [
  { id: 1, name: '∫(0 to 2) (x³/9) * √(1 + x⁴/9) dx', exact: 0.6049382716049548, fn: (x: number) => (Math.pow(x, 3) / 9) * Math.sqrt(1 + (Math.pow(x, 4) / 9)), a: 0, b: 2 },
  { id: 2, name: '∫(0 to π/2) (sen x) / x dx', exact: 1.370762168154494, fn: (x: number) => x === 0 ? 1 : Math.sin(x) / x, a: 0, b: Math.PI / 2 },
  { id: 3, name: '∫(0 to π/2) sen(x²) dx', exact: 0.8281163288428868, fn: (x: number) => Math.sin(x * x), a: 0, b: Math.PI / 2 },
  { id: 4, name: '(2/√π) * ∫(0 to 1) e^(-x²) dx', exact: 0.8427007929496982, fn: (x: number) => Math.exp(-x * x), a: 0, b: 1, multiplier: 2 / Math.sqrt(Math.PI) },
  { id: 5, name: '∫(0 to 2) √(1 + x⁴) dx', exact: 3.653484493139732, fn: (x: number) => Math.sqrt(1 + Math.pow(x, 4)), a: 0, b: 2 }
];

const methods = ['Trapecio', 'Simpson 1/3'];

export default function IntegracionApp() {
  const [selectedIntegral, setSelectedIntegral] = useState(integrals[0]);
  const [selectedMethod, setSelectedMethod] = useState(methods[0]);
  const [partitions, setPartitions] = useState(10);
  const [result, setResult] = useState<{vc: string, ve: string, er: string} | null>(null);
  const [animValue] = useState(new Animated.Value(1));

  const calculate = () => {
    const n = partitions;
    if (selectedMethod === 'Simpson 1/3' && n % 2 !== 0) {
      Alert.alert('Error', 'Para Simpson 1/3, n debe ser par.');
      return;
    }

    const { fn, a, b, exact, multiplier = 1 } = selectedIntegral;
    const h = (b - a) / n;
    let sum = 0;

    if (selectedMethod === 'Trapecio') {
      sum = fn(a) + fn(b);
      for (let i = 1; i < n; i++) {
        sum += 2 * fn(a + i * h);
      }
      sum = (sum * h) / 2;
    } else if (selectedMethod === 'Simpson 1/3') {
      sum = fn(a) + fn(b);
      for (let i = 1; i < n; i += 2) sum += 4 * fn(a + i * h);
      for (let i = 2; i < n - 1; i += 2) sum += 2 * fn(a + i * h);
      sum = (sum * h) / 3;
    }

    sum = sum * multiplier;
    const errorRelativo = Math.abs(exact - sum) / Math.abs(exact) * 100;

    setResult({
      vc: sum.toFixed(5),
      ve: exact.toFixed(5),
      er: errorRelativo.toFixed(5)
    });

    // Animate
    Animated.sequence([
      Animated.timing(animValue, { toValue: 1.1, duration: 100, useNativeDriver: true }),
      Animated.timing(animValue, { toValue: 1, duration: 100, useNativeDriver: true })
    ]).start();
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Calculadora de Integrales</Text>

        <View style={styles.section}>
          <Text style={styles.label}>Selecciona la Integral ({integrals.length} disponibles):</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.integralsScroll}>
            {integrals.map(intg => (
              <TouchableOpacity
                key={intg.id}
                style={[styles.integralButton, selectedIntegral.id === intg.id && styles.integralButtonSelected]}
                onPress={() => setSelectedIntegral(intg)}
              >
                <Text style={[styles.integralText, selectedIntegral.id === intg.id && styles.integralTextSelected]}>
                  {intg.name}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Método:</Text>
          <View style={styles.methodsContainer}>
            {methods.map(met => (
              <TouchableOpacity
                key={met}
                style={[styles.methodButton, selectedMethod === met && styles.methodButtonSelected]}
                onPress={() => setSelectedMethod(met)}
              >
                <Text style={[styles.methodText, selectedMethod === met && styles.methodTextSelected]}>{met}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Número de Particiones: {partitions}</Text>
          <Slider
            style={styles.slider}
            minimumValue={2}
            maximumValue={100}
            step={2}
            value={partitions}
            onValueChange={setPartitions}
            minimumTrackTintColor="#3182ce"
            maximumTrackTintColor="#cbd5e0"
            thumbTintColor="#3182ce"
          />
        </View>

        <TouchableOpacity style={styles.calculateButton} onPress={calculate}>
          <Text style={styles.calculateText}>Calcular</Text>
        </TouchableOpacity>

        {result && (
          <Animated.View style={[styles.resultContainer, { transform: [{ scale: animValue }] }]}>
            <Text style={styles.resultTitle}>Resultados</Text>
            <Text>Valor Exacto: {result.ve}</Text>
            <Text>Valor Calculado: {result.vc}</Text>
            <Text>Error Relativo: {result.er}%</Text>
          </Animated.View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
  },
  section: {
    marginBottom: 20,
  },
  label: {
    fontSize: 18,
    marginBottom: 10,
  },
  picker: {
    height: 50,
    width: '100%',
  },
  methodsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  methodButton: {
    padding: 10,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 5,
    flex: 1,
    marginHorizontal: 5,
    alignItems: 'center',
  },
  methodButtonSelected: {
    backgroundColor: '#3182ce',
  },
  methodText: {
    fontSize: 16,
  },
  methodTextSelected: {
    color: 'white',
  },
  slider: {
    width: '100%',
    height: 40,
  },
  calculateButton: {
    backgroundColor: '#3182ce',
    padding: 15,
    borderRadius: 5,
    alignItems: 'center',
    marginBottom: 20,
  },
  calculateText: {
    color: 'white',
    fontSize: 18,
  },
  resultContainer: {
    padding: 20,
    backgroundColor: 'white',
    borderRadius: 5,
    elevation: 2,
  },
  resultTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  integralsScroll: {
    marginTop: 10,
  },
  integralButton: {
    width: 280,
    padding: 12,
    marginRight: 10,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    backgroundColor: '#f9f9f9',
  },
  integralButtonSelected: {
    borderColor: '#3182ce',
    backgroundColor: '#ebf8ff',
  },
  integralText: {
    fontSize: 14,
    textAlign: 'center',
    color: '#333',
  },
  integralTextSelected: {
    color: '#3182ce',
    fontWeight: 'bold',
  },
});

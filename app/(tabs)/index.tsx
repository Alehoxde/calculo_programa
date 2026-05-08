import React, { useState } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, ScrollView, Alert, KeyboardAvoidingView, Platform, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

const integrals = [
  { id: 1, name: '1. ∫(0 a 2) (x³/9) * √(1 + x⁴/9) dx', exact: 0.6049382716049548, fn: (x: number) => (Math.pow(x, 3) / 9) * Math.sqrt(1 + (Math.pow(x, 4) / 9)), a: 0, b: 2, query: 'integrate (x^3/9) * sqrt(1 + x^4/9) from 0 to 2' },
  { id: 2, name: '2. ∫(0 a π/2) (sen x) / x dx', exact: 1.370762168154494, fn: (x: number) => x === 0 ? 1 : Math.sin(x) / x, a: 0, b: Math.PI / 2, query: 'integrate (sin x) / x from 0 to pi/2' },
  { id: 3, name: '3. ∫(0 a π/2) sen(x²) dx', exact: 0.8281163288428868, fn: (x: number) => Math.sin(x * x), a: 0, b: Math.PI / 2, query: 'integrate sin(x^2) from 0 to pi/2' },
  { id: 4, name: '4. (2/√π) * ∫(0 a 1) e^(-x²) dx', exact: 0.8427007929496982, fn: (x: number) => Math.exp(-x * x), a: 0, b: 1, multiplier: 2 / Math.sqrt(Math.PI), query: '(2/sqrt(pi)) * integrate e^(-x^2) from 0 to 1' },
  { id: 5, name: '5. ∫(0 a 2) √(1 + x⁴) dx', exact: 3.653484493139732, fn: (x: number) => Math.sqrt(1 + Math.pow(x, 4)), a: 0, b: 2, query: 'integrate sqrt(1 + x^4) from 0 to 2' }
];

const methods = ['Trapecio', 'Simpson 1/3', 'Simpson 3/8', 'Rectángulo'];

export default function IntegracionApp() {
  const [selectedIntegral, setSelectedIntegral] = useState(integrals[0]);
  const [selectedMethod, setSelectedMethod] = useState(methods[0]);
  const [partitions, setPartitions] = useState('');
  const [result, setResult] = useState<{vc: string, ve: string, er: string} | null>(null);

  const calculate = () => {
    const n = parseInt(partitions);
    if (isNaN(n) || n <= 0) {
      Alert.alert('Entrada inválida', 'Ingrese un número de particiones válido y mayor a 0.');
      return;
    }

    if (selectedMethod === 'Simpson 1/3' && n % 2 !== 0) {
      Alert.alert('Regla de Simpson 1/3', 'El número de particiones debe ser PAR.');
      return;
    }

    if (selectedMethod === 'Simpson 3/8' && n % 3 !== 0) {
      Alert.alert('Regla de Simpson 3/8', 'El número de particiones debe ser múltiplo de 3.');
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
    } else if (selectedMethod === 'Simpson 3/8') {
      sum = fn(a) + fn(b);
      for (let i = 1; i < n; i++) {
        if (i % 3 === 0) {
          sum += 2 * fn(a + i * h);
        } else {
          sum += 3 * fn(a + i * h);
        }
      }
      sum = (sum * 3 * h) / 8;
    } else if (selectedMethod === 'Rectángulo') {
      sum = 0;
      for (let i = 0; i < n; i++) {
        sum += fn(a + (i + 0.5) * h);
      }
      sum = sum * h;
    }
    
    sum = sum * multiplier;

    const errorRelativo = Math.abs(exact - sum) / Math.abs(exact) * 100;

    setResult({
      vc: sum.toFixed(5),
      ve: exact.toFixed(5),
      er: errorRelativo.toFixed(5)
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.header}>
            <Text style={styles.title}>Cálculo Numérico</Text>
            <Text style={styles.subtitle}>Métodos de Integración Numérica</Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.label}>1. Seleccione la Integral a resolver:</Text>
            {integrals.map(intg => (
              <TouchableOpacity
                key={intg.id}
                style={[styles.option, selectedIntegral.id === intg.id && styles.optionSelected]}
                onPress={() => setSelectedIntegral(intg)}
                activeOpacity={0.7}
              >
                <View style={[styles.radio, selectedIntegral.id === intg.id && styles.radioSelected]}>
                  {selectedIntegral.id === intg.id && <View style={styles.radioInner} />}
                </View>
                <Text style={[styles.optionText, selectedIntegral.id === intg.id && styles.optionTextSelected]}>
                  {intg.name}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.section}>
            <Text style={styles.label}>2. Método de integración:</Text>
            <View style={styles.methodsGrid}>
              {methods.map(met => (
                <TouchableOpacity
                  key={met}
                  style={[styles.methodCard, selectedMethod === met && styles.methodCardSelected]}
                  onPress={() => setSelectedMethod(met)}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.methodText, selectedMethod === met && styles.methodTextSelected]}>
                    {met}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.label}>3. Número de particiones (n):</Text>
            <TextInput
              style={styles.input}
              keyboardType="number-pad"
              value={partitions}
              onChangeText={setPartitions}
              placeholder="Ingrese el valor de n (ej. 10)"
              placeholderTextColor="#999"
              returnKeyType="done"
            />
          </View>

          <TouchableOpacity style={styles.button} onPress={calculate} activeOpacity={0.8}>
            <Text style={styles.buttonText}>CALCULAR INTEGRAL</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.wolframButton} 
            onPress={() => Linking.openURL(`https://www.wolframalpha.com/input?i=${encodeURIComponent(selectedIntegral.query)}`)} 
            activeOpacity={0.8}
          >
            <Ionicons name="link" size={18} color="#ffffff" style={{marginRight: 8}} />
            <Text style={styles.wolframButtonText}>Verificar en WolframAlpha</Text>
          </TouchableOpacity>

          {result && (
            <View style={styles.resultContainer}>
              <Text style={styles.resultHeader}>Resultados (5 decimales)</Text>
              <View style={styles.resultRow}>
                <Text style={styles.resultLabel}>Valor Exacto (Ve):</Text>
                <Text style={styles.resultValue}>{result.ve}</Text>
              </View>
              <View style={styles.resultRow}>
                <Text style={styles.resultLabel}>Valor Calculado (Vc):</Text>
                <Text style={styles.resultValue}>{result.vc}</Text>
              </View>
              <View style={[styles.resultRow, styles.resultRowLast]}>
                <Text style={styles.resultLabel}>Error Relativo (ER):</Text>
                <Text style={[styles.resultValue, { color: '#e74c3c' }]}>{result.er}%</Text>
              </View>
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f0f4f8',
  },
  content: {
    padding: 20,
    paddingBottom: 50,
  },
  header: {
    marginBottom: 25,
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#1a365d',
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 16,
    color: '#4a5568',
    fontWeight: '500',
  },
  section: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  label: {
    fontSize: 16,
    fontWeight: '700',
    color: '#2d3748',
    marginBottom: 15,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderRadius: 8,
    marginBottom: 5,
  },
  optionSelected: {
    backgroundColor: '#ebf8ff',
  },
  radio: {
    height: 20,
    width: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#cbd5e0',
    marginRight: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioSelected: {
    borderColor: '#3182ce',
  },
  radioInner: {
    height: 10,
    width: 10,
    borderRadius: 5,
    backgroundColor: '#3182ce',
  },
  optionText: {
    fontSize: 15,
    color: '#4a5568',
    flex: 1,
  },
  optionTextSelected: {
    color: '#2b6cb0',
    fontWeight: '600',
  },
  methodsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12,
  },
  methodCard: {
    width: '47%',
    padding: 15,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: '#e2e8f0',
    alignItems: 'center',
    marginBottom: 4,
  },
  methodCardSelected: {
    borderColor: '#3182ce',
    backgroundColor: '#ebf8ff',
  },
  methodText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#718096',
  },
  methodTextSelected: {
    color: '#2b6cb0',
  },
  input: {
    backgroundColor: '#f7fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 10,
    padding: 15,
    fontSize: 16,
    color: '#2d3748',
  },
  button: {
    backgroundColor: '#3182ce',
    padding: 18,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#3182ce',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
    marginBottom: 20,
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  wolframButton: {
    flexDirection: 'row',
    backgroundColor: '#ed8936',
    padding: 18,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#ed8936',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
    marginBottom: 20,
  },
  wolframButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  resultContainer: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: '#c6f6d5',
    shadowColor: '#48bb78',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  resultHeader: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2f855a',
    marginBottom: 15,
    textAlign: 'center',
  },
  resultRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#edf2f7',
  },
  resultRowLast: {
    borderBottomWidth: 0,
    paddingBottom: 0,
  },
  resultLabel: {
    fontSize: 15,
    color: '#4a5568',
    fontWeight: '500',
  },
  resultValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2d3748',
  }
});

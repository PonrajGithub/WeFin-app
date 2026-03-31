import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert, ScrollView } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useRouter } from 'expo-router';
import { createCustomer } from '../../utils/api';

export default function AddCustomerScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [age, setAge] = useState('');
  const [city, setCity] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSave = async () => {
    if (!name || !phone || !age || !city) {
      Alert.alert('Error', 'Please fill all fields');
      return;
    }

    setIsSubmitting(true);
    try {
      await createCustomer({
        name,
        phone,
        age: Number(age),
        city
      });
      
      Alert.alert('Success', 'Customer added successfully!');
      router.push('/customers');
      setName('');
      setPhone('');
      setAge('');
      setCity('');
    } catch (e: any) {
      console.error(e);
      Alert.alert('Error', e.message || 'Could not save customer');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>{t('common.add_customer')}</Text>

        <Text style={styles.label}>{t('common.name')}</Text>
        <TextInput style={styles.input} value={name} onChangeText={setName} placeholder={t('common.name')} />

        <Text style={styles.label}>{t('common.mobile_number')}</Text>
        <TextInput style={styles.input} value={phone} onChangeText={setPhone} keyboardType="phone-pad" placeholder={t('common.mobile_number')} />

        <Text style={styles.label}>{t('common.age')}</Text>
        <TextInput style={styles.input} value={age} onChangeText={setAge} keyboardType="numeric" placeholder={t('common.age')} />

        <Text style={styles.label}>{t('common.city')}</Text>
        <TextInput style={styles.input} value={city} onChangeText={setCity} placeholder={t('common.city')} />

        <TouchableOpacity style={[styles.button, isSubmitting && {opacity: 0.7}]} onPress={handleSave} disabled={isSubmitting}>
          <Text style={styles.buttonText}>{isSubmitting ? 'Saving...' : t('common.save_customer')}</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fa' },
  content: { padding: 20 },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 20 },
  label: { fontSize: 16, color: '#333', marginBottom: 8, marginTop: 10 },
  input: { backgroundColor: '#fff', padding: 15, borderRadius: 8, borderWidth: 1, borderColor: '#ddd', fontSize: 16 },
  button: { backgroundColor: '#0066cc', padding: 15, borderRadius: 8, alignItems: 'center', marginTop: 30 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' }
});

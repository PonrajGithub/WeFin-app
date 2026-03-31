import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { apiClient } from '../utils/api';
import i18n from '../i18n';

export default function RegisterScreen() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [secretKey, setSecretKey] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { t } = useTranslation();

  const handleRegister = async () => {
    if (!name || !email || !password || !secretKey) {
      alert('Please fill all fields');
      return;
    }

    setLoading(true);
    try {
      const response = await apiClient('/register', {
        method: 'POST',
        body: JSON.stringify({ name, email, password, secret_key: secretKey }),
      });

      if (response && response.token) {
        alert('Registration successful! Please login.');
        router.replace('/login');
      } else {
        alert('Invalid response from server');
      }
    } catch (e: any) {
      console.error(e);
      alert(e.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const toggleLanguage = () => {
    const newLang = i18n.language === 'en' ? 'ta' : 'en';
    i18n.changeLanguage(newLang);
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.langButton} onPress={toggleLanguage}>
        <Text style={styles.langText}>{i18n.language === 'en' ? 'தமிழ்' : 'English'}</Text>
      </TouchableOpacity>

      <Text style={styles.title}>{t('common.register')}</Text>

      <TextInput
        style={styles.input}
        placeholder={t('common.name')}
        value={name}
        onChangeText={setName}
      />

      <TextInput
        style={styles.input}
        placeholder={t('common.email')}
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
      />

      <TextInput
        style={styles.input}
        placeholder={t('common.password')}
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />

      <TextInput
        style={styles.input}
        placeholder={t('common.secret_key')}
        value={secretKey}
        onChangeText={setSecretKey}
        secureTextEntry
      />

      <TouchableOpacity style={styles.button} onPress={handleRegister} disabled={loading}>
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>{t('common.register')}</Text>}
      </TouchableOpacity>
      
      <TouchableOpacity onPress={() => router.replace('/login')} style={{ marginTop: 20 }}>
        <Text style={{ textAlign: 'center', color: '#0066cc' }}>Already have an account? {t('common.login')}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, justifyContent: 'center', backgroundColor: '#f5f5f5' },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 20, textAlign: 'center', color: '#333' },
  input: { backgroundColor: '#fff', padding: 15, borderRadius: 8, marginBottom: 15, borderWidth: 1, borderColor: '#ddd' },
  button: { backgroundColor: '#28a745', padding: 15, borderRadius: 8, alignItems: 'center' },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  langButton: { position: 'absolute', top: 50, right: 20, padding: 10, backgroundColor: '#e0e0e0', borderRadius: 5 },
  langText: { fontWeight: 'bold', color: '#333' }
});

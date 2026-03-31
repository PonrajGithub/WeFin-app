import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { apiClient } from '../utils/api';
import i18n from '../i18n';
import { useAuth } from '../context/AuthContext';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { t } = useTranslation();
  const { signIn } = useAuth();

  const handleLogin = async () => {
    if (!email || !password) {
      alert('Please enter email and password');
      return;
    }

    setLoading(true);
    try {
      const response = await apiClient('/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });

      if (response && response.token) {
        await signIn(response.token);
        router.replace('/(drawer)');
      } else {
        alert('Invalid response from server');
      }
    } catch (e: any) {
      console.error(e);
      alert(e.message || 'Login failed');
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

      <Text style={styles.title}>{t('common.login')}</Text>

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

      <TouchableOpacity style={styles.button} onPress={handleLogin} disabled={loading}>
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>{t('common.login')}</Text>}
      </TouchableOpacity>

      <TouchableOpacity onPress={() => router.replace('/register')} style={{ marginTop: 20 }}>
        <Text style={{ textAlign: 'center', color: '#0066cc' }}>Don&apos;t have an account? {t('common.register')}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, justifyContent: 'center', backgroundColor: '#f5f5f5' },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 20, textAlign: 'center', color: '#333' },
  input: { backgroundColor: '#fff', padding: 15, borderRadius: 8, marginBottom: 15, borderWidth: 1, borderColor: '#ddd' },
  button: { backgroundColor: '#0066cc', padding: 15, borderRadius: 8, alignItems: 'center' },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  langButton: { position: 'absolute', top: 50, right: 20, padding: 10, backgroundColor: '#e0e0e0', borderRadius: 5 },
  langText: { fontWeight: 'bold', color: '#333' }
});

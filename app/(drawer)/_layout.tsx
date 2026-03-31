import { Drawer } from 'expo-router/drawer';
import { DrawerContentScrollView, DrawerItemList } from '@react-navigation/drawer';
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import AsyncStorage from '@react-native-async-storage/async-storage';

function CustomDrawerContent(props: any) {
  const { signOut } = useAuth();
  const { t, i18n } = useTranslation();

  const toggleLanguage = async () => {
    const newLang = i18n.language === 'en' ? 'ta' : 'en';
    await i18n.changeLanguage(newLang);
    await AsyncStorage.setItem('user_language', newLang);
  };

  return (
    <DrawerContentScrollView {...props} contentContainerStyle={{ flex: 1 }}>
      <View style={{ flex: 1 }}>
        <DrawerItemList {...props} />
      </View>
      <View style={styles.footer}>
        <TouchableOpacity style={styles.actionButton} onPress={toggleLanguage}>
          <Text style={styles.actionText}>Language: {i18n.language === 'en' ? 'English' : 'தமிழ்'}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.actionButton, styles.logoutButton]} onPress={signOut}>
          <Text style={[styles.actionText, styles.logoutText]}>{t('common.login') === 'Login' ? 'Logout' : 'வெளியேறு'}</Text>
        </TouchableOpacity>
      </View>
    </DrawerContentScrollView>
  );
}

export default function DrawerLayout() {
  const { t } = useTranslation();

  return (
    <Drawer drawerContent={(props) => <CustomDrawerContent {...props} />} screenOptions={{ headerShown: true }}>
      <Drawer.Screen
        name="index"
        options={{
          drawerLabel: t('common.dashboard'),
          title: t('common.dashboard'),
        }}
      />
      <Drawer.Screen
        name="add-customer"
        options={{
          drawerLabel: t('common.add_customer'),
          title: t('common.add_customer'),
        }}
      />
      <Drawer.Screen
        name="make-loan"
        options={{
          drawerLabel: t('common.make_loan'),
          title: t('common.make_loan'),
        }}
      />
      <Drawer.Screen
        name="customers"
        options={{
          drawerLabel: t('common.customers_list'),
          title: t('common.customers_list'),
        }}
      />
      <Drawer.Screen
        name="loans"
        options={{
          drawerLabel: t('common.loans_list'),
          title: t('common.loans_list'),
        }}
      />
      <Drawer.Screen
        name="payments"
        options={{
          drawerLabel: t('common.payment_entry'),
          title: t('common.payment_entry'),
        }}
      />
    </Drawer>
  );
}

const styles = StyleSheet.create({
  footer: { padding: 20, borderTopWidth: 1, borderColor: '#ccc', marginBottom: 20 },
  actionButton: { paddingVertical: 15, marginBottom: 10, backgroundColor: '#f0f0f0', borderRadius: 8, alignItems: 'center' },
  logoutButton: { backgroundColor: '#ffe6e6' },
  actionText: { fontSize: 16, fontWeight: 'bold', color: '#333' },
  logoutText: { color: '#d9534f' }
});

import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useRouter } from 'expo-router';
import { getDashboardStats } from '../../utils/api';
export default function DashboardScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const [stats, setStats] = useState({ today: 0, week: 0, outstanding: 0, profit: 0, customers: 0, loans: 0 });
  const [loading, setLoading] = useState(true);

  const [refreshing, setRefreshing] = useState(false);

  const loadStats = async () => {
    try {
      const data = await getDashboardStats();
      setStats({
        today: data.today_collection || 0,
        week: data.week_collection || 0,
        outstanding: data.outstanding || 0,
        profit: data.profit || 0,
        customers: data.customers || 0,
        loans: data.loans || 0,
      });
    } catch (e) {
      console.error('Error fetching dashboard stats', e);
    }
  };

  useEffect(() => {
    loadStats().finally(() => setLoading(false));
  }, []);

  const onRefresh = React.useCallback(async () => {
    setRefreshing(true);
    await loadStats();
    setRefreshing(false);
  }, []);

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <Text>Loading Dashboard...</Text>
      </View>
    );
  }

  return (
    <ScrollView 
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#0066cc']} />
      }
    >

      <View style={styles.cardContainer}>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>{t('common.today_collection')}</Text>
          <Text style={styles.cardValue}>₹{stats.today}</Text>
        </View>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>{t('common.week_collection')}</Text>
          <Text style={styles.cardValue}>₹{stats.week}</Text>
        </View>
      </View>

      <View style={styles.cardContainer}>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>{t('common.outstanding')}</Text>
          <Text style={styles.cardValue}>₹{stats.outstanding}</Text>
        </View>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>{t('common.profit')}</Text>
          <Text style={styles.cardValue}>₹{stats.profit}</Text>
        </View>
      </View>

      <View style={styles.cardContainer}>
        <TouchableOpacity style={styles.card} onPress={() => router.push('/customers')}>
          <Text style={styles.cardTitle}>{t('common.customers')} ➔</Text>
          <Text style={styles.cardValue}>{stats.customers} {t('common.customers')}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.card} onPress={() => router.push('/loans')}>
          <Text style={styles.cardTitle}>{t('common.loans')} ➔</Text>
          <Text style={styles.cardValue}>{stats.loans} {t('common.loans')}</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.syncButton} onPress={() => router.push('/payments')}>
        <Text style={styles.syncButtonText}>+ New Payment</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fa', padding: 15 },
  cardContainer: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 15 },
  card: { flex: 1, backgroundColor: '#fff', padding: 20, borderRadius: 10, marginHorizontal: 5, elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.2, shadowRadius: 1 },
  cardTitle: { fontSize: 14, color: '#666', marginBottom: 5 },
  cardValue: { fontSize: 22, fontWeight: 'bold', color: '#0066cc' },
  syncButton: { backgroundColor: '#28a745', padding: 15, borderRadius: 10, alignItems: 'center', marginTop: 20 },
  syncButtonText: { color: '#fff', fontSize: 18, fontWeight: 'bold' }
});

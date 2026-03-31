import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { getLoans } from '../../utils/api';

export default function LoansScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const [loans, setLoans] = useState([]);
  const [expandedLoanId, setExpandedLoanId] = useState<number | null>(null);

  const [loading, setLoading] = useState(true);

  const [refreshing, setRefreshing] = useState(false);

  const loadData = async () => {
    try {
      const data = await getLoans();
      setLoans(data);
    } catch (e) {
      console.error(e);
    }
  };

  React.useEffect(() => {
    loadData().finally(() => setLoading(false));
  }, []);

  const onRefresh = React.useCallback(async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  }, []);

  if (loading) {
    return <View style={styles.container}><Text style={{padding:20}}>Loading...</Text></View>;
  }

  const toggleExpand = (id: number) => {
    setExpandedLoanId(expandedLoanId === id ? null : id);
  };

  const renderItem = ({ item }: { item: any }) => {
    const isExpanded = expandedLoanId === item.id;
    return (
      <TouchableOpacity style={styles.card} onPress={() => toggleExpand(item.id)}>
        <Text style={styles.name}>{item.customer_name || t('common.unknown')} - Loan #{item.id}</Text>
        <View style={styles.row}>
          <Text style={styles.label}>{t('common.principal')}: ₹{item.principal_amount}</Text>
          <Text style={styles.balance}>Balance: ₹{item.balance !== undefined ? item.balance : item.principal_amount}</Text>
        </View>
        <Text style={[styles.status, { color: item.status === 'active' || item.status === 'Active' ? 'green' : 'gray' }]}>{item.status}</Text>
        
        {isExpanded && (
          <View style={styles.historyContainer}>
            <Text style={styles.historyTitle}>Payment History</Text>
            {item.payments && item.payments.length > 0 ? (
              item.payments.map((p: any) => (
                <View key={p.id} style={styles.paymentRow}>
                  <Text style={styles.paymentDate}>{p.date}</Text>
                  <Text style={styles.paymentAmount}>+ ₹{p.amount}</Text>
                </View>
              ))
            ) : (
              <Text style={{color: 'gray', marginTop: 5}}>No payments recorded yet.</Text>
            )}
          </View>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      
      <FlatList
        data={loans}
        keyExtractor={(item: any) => item.id.toString()}
        renderItem={renderItem}
        contentContainerStyle={{ padding: 15 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#0066cc']} />}
      />

      <TouchableOpacity style={styles.fab} onPress={() => router.push('/make-loan')}>
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fa' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 20, paddingTop: 50, backgroundColor: '#fff', elevation: 2 },
  backButton: { color: '#0066cc', fontSize: 16 },
  title: { fontSize: 20, fontWeight: 'bold' },
  card: { backgroundColor: '#fff', padding: 15, borderRadius: 8, marginBottom: 10, elevation: 1 },
  name: { fontSize: 18, fontWeight: 'bold', color: '#333', marginBottom: 5 },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 5 },
  label: { fontSize: 14, color: '#666' },
  balance: { fontSize: 14, fontWeight: 'bold', color: '#d9534f' },
  status: { fontSize: 14, fontWeight: 'bold', alignSelf: 'flex-end', marginTop: 5 },
  historyContainer: { marginTop: 15, paddingTop: 15, borderTopWidth: 1, borderTopColor: '#eee' },
  historyTitle: { fontSize: 14, fontWeight: 'bold', color: '#333', marginBottom: 10 },
  paymentRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  paymentDate: { fontSize: 14, color: '#666' },
  paymentAmount: { fontSize: 14, fontWeight: 'bold', color: '#28a745' },
  fab: { position: 'absolute', right: 20, bottom: 20, backgroundColor: '#0066cc', width: 60, height: 60, borderRadius: 30, justifyContent: 'center', alignItems: 'center', elevation: 4 },
  fabText: { color: '#fff', fontSize: 30, fontWeight: 'bold' }
});

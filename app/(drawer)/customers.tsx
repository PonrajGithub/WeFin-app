import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import { getCustomers } from '../../utils/api';

export default function CustomersScreen() {
  const router = useRouter();
  const [customers, setCustomers] = useState([]);
  const [expandedCustomerId, setExpandedCustomerId] = useState<number | null>(null);

  const [loading, setLoading] = useState(true);

  const [refreshing, setRefreshing] = useState(false);

  const loadData = async () => {
    try {
      const data = await getCustomers();
      setCustomers(data);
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
    setExpandedCustomerId(expandedCustomerId === id ? null : id);
  };

  const renderItem = ({ item }: { item: any }) => {
    const isExpanded = expandedCustomerId === item.id;
    return (
      <TouchableOpacity style={styles.card} onPress={() => toggleExpand(item.id)}>
        <Text style={styles.name}>{item.name}</Text>
        <Text style={styles.phone}>{item.phone} {item.city ? `• ${item.city}` : ''}</Text>
        
        {isExpanded && (
          <View style={styles.historyContainer}>
            <Text style={styles.historyTitle}>Loan History</Text>
            {item.loans && item.loans.length > 0 ? (
              item.loans.map((loan: any) => (
                <View key={loan.id} style={styles.loanRow}>
                  <Text style={styles.loanDate}>{loan.start_date}</Text>
                  <Text style={styles.loanAmount}>₹{loan.principal_amount}</Text>
                  <Text style={[styles.loanStatus, { color: loan.status === 'active' || loan.status === 'Active' ? 'green' : 'gray' }]}>{loan.status}</Text>
                </View>
              ))
            ) : (
              <Text style={{color: 'gray', marginTop: 5}}>No loans recorded yet.</Text>
            )}
          </View>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      
      <FlatList
        data={customers}
        keyExtractor={(item: any) => item.id.toString()}
        renderItem={renderItem}
        contentContainerStyle={{ padding: 15 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#0066cc']} />}
      />

      <TouchableOpacity style={styles.fab} onPress={() => router.push('/add-customer')}>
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
  name: { fontSize: 18, fontWeight: 'bold', color: '#333' },
  phone: { fontSize: 14, color: '#666', marginTop: 5 },
  address: { fontSize: 14, color: '#999', marginTop: 2 },
  historyContainer: { marginTop: 15, paddingTop: 15, borderTopWidth: 1, borderTopColor: '#eee' },
  historyTitle: { fontSize: 14, fontWeight: 'bold', color: '#333', marginBottom: 10 },
  loanRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6, alignItems: 'center' },
  loanDate: { flex: 1, fontSize: 14, color: '#666' },
  loanAmount: { flex: 1, fontSize: 14, fontWeight: 'bold', color: '#333', textAlign: 'center' },
  loanStatus: { flex: 1, fontSize: 14, fontWeight: 'bold', textAlign: 'right', textTransform: 'capitalize' },
  fab: { position: 'absolute', right: 20, bottom: 20, backgroundColor: '#0066cc', width: 60, height: 60, borderRadius: 30, justifyContent: 'center', alignItems: 'center', elevation: 4 },
  fabText: { color: '#fff', fontSize: 30, fontWeight: 'bold' }
});

import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert, ScrollView, Modal, FlatList } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useRouter } from 'expo-router';
import { createLoan, getCustomers } from '../../utils/api';

// For simplicity without installing extra packages immediately, we'll use a basic custom picker or standard text input if Picker fails,
// but let's try to simulate a picker experience.
export default function MakeLoanScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const [customers, setCustomers] = useState<any[]>([]);
  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [amount, setAmount] = useState('');
  const [minusAmount, setMinusAmount] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [pickerVisible, setPickerVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredCustomers = customers.filter(c =>
    (c.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (c.phone || '').includes(searchQuery) ||
    c.id.toString() === searchQuery
  );

  const selectedCustomerName = customers.find(c => c.id.toString() === selectedCustomerId)?.name || t('common.select_customer');

  useEffect(() => {
    async function fetchCustomers() {
      try {
        const allCustomers = await getCustomers();
        setCustomers(allCustomers);
        if (allCustomers.length > 0) {
          setSelectedCustomerId(allCustomers[0].id.toString());
        }
      } catch (e) {
        console.error(e);
      }
    }
    fetchCustomers();
  }, []);

  const handleSave = async () => {
    if (!selectedCustomerId || !amount || !minusAmount) {
      Alert.alert('Error', 'Please fill all required fields');
      return;
    }

    setIsSubmitting(true);
    try {
      await createLoan({
        customer_id: Number(selectedCustomerId),
        start_date: date,
        principal: Number(amount),
        profit_amount: Number(minusAmount)
      });

      Alert.alert('Success', 'Loan created! Net cash given: ₹' + (Number(amount) - Number(minusAmount)));
      setAmount('');
      setMinusAmount('');
      setSelectedCustomerId('');
      setSearchQuery('');
      router.push('/loans');
    } catch (e: any) {
      console.error(e);
      Alert.alert('Error', e.message || 'Could not save loan');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>{t('common.make_loan')}</Text>

        <Text style={styles.label}>{t('common.select_customer')}</Text>
        <TouchableOpacity style={styles.input} onPress={() => setPickerVisible(true)}>
          <Text style={{ color: selectedCustomerId ? '#000' : '#999', fontSize: 16 }}>{selectedCustomerName}</Text>
        </TouchableOpacity>

        <Modal visible={pickerVisible} animationType="slide" transparent={true}>
          <View style={styles.modalContainer}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>{t('common.select_customer')}</Text>
                <TouchableOpacity onPress={() => setPickerVisible(false)}>
                  <Text style={styles.closeButton}>✕</Text>
                </TouchableOpacity>
              </View>
              <TextInput
                style={styles.searchInput}
                placeholder="Search name, phone or ID..."
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
              <FlatList
                data={filteredCustomers}
                keyExtractor={(item) => item.id.toString()}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={styles.customerItem}
                    onPress={() => {
                      setSelectedCustomerId(item.id.toString());
                      setPickerVisible(false);
                      setSearchQuery('');
                    }}
                  >
                    <Text style={styles.customerName}>{item.name}</Text>
                    <Text style={styles.customerMeta}>{item.phone} • ID: {item.id}</Text>
                  </TouchableOpacity>
                )}
                ListEmptyComponent={<Text style={{ padding: 20, textAlign: 'center', color: 'gray' }}>No customers found</Text>}
              />
            </View>
          </View>
        </Modal>

        <Text style={styles.label}>{t('common.start_date')}</Text>
        <TextInput style={styles.input} value={date} onChangeText={setDate} placeholder="YYYY-MM-DD" />

        <Text style={styles.label}>{t('common.loan_amount')}</Text>
        <TextInput style={styles.input} value={amount} onChangeText={setAmount} keyboardType="numeric" placeholder="e.g. 10000" />

        <Text style={styles.label}>{t('common.minus_amount')}</Text>
        <TextInput style={styles.input} value={minusAmount} onChangeText={setMinusAmount} keyboardType="numeric" placeholder="e.g. 1000" />

        <View style={styles.summaryCard}>
          <View style={styles.summaryGrid}>
            <View style={styles.summaryGridItem}>
              <Text style={styles.summaryLabel}>{t('common.total_to_repay')}</Text>
              <Text style={styles.summaryValue}>₹{amount || 0}</Text>
            </View>
            <View style={styles.summaryGridItem}>
              <Text style={styles.summaryLabel}>{t('common.profit_deducted')}</Text>
              <Text style={styles.summaryValue}>₹{minusAmount || 0}</Text>
            </View>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryGrid}>
            <View style={styles.summaryGridItem}>
              <Text style={styles.summaryLabel}>{t('common.net_cash')}</Text>
              <Text style={styles.summaryNetCash}>₹{(Number(amount) || 0) - (Number(minusAmount) || 0)}</Text>
            </View>
          </View>
        </View>

        <TouchableOpacity style={[styles.button, isSubmitting && { opacity: 0.7 }]} onPress={handleSave} disabled={isSubmitting}>
          <Text style={styles.buttonText}>{isSubmitting ? 'Saving...' : t('common.save_loan')}</Text>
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
  summaryCard: { backgroundColor: '#e9ecef', padding: 20, borderRadius: 12, marginTop: 20 },
  summaryGrid: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  summaryGridItem: { flex: 1 },
  summaryLabel: { fontSize: 13, color: '#666', marginBottom: 4, textTransform: 'uppercase' },
  summaryValue: { fontSize: 18, fontWeight: 'bold', color: '#333' },
  summaryDivider: { height: 1, backgroundColor: '#ddd', marginVertical: 15 },
  summaryNetCash: { fontSize: 24, fontWeight: 'bold', color: '#28a745' },
  button: { backgroundColor: '#28a745', padding: 15, borderRadius: 8, alignItems: 'center', marginTop: 30 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  modalContainer: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: '#fff', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20, maxHeight: '80%' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
  modalTitle: { fontSize: 20, fontWeight: 'bold' },
  closeButton: { fontSize: 24, color: '#333', paddingHorizontal: 10 },
  searchInput: { backgroundColor: '#f1f3f5', padding: 12, borderRadius: 8, fontSize: 16, marginBottom: 15 },
  customerItem: { paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: '#eee' },
  customerName: { fontSize: 18, fontWeight: 'bold', color: '#333' },
  customerMeta: { fontSize: 14, color: '#666', marginTop: 4 }
});

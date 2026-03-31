import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert, Modal, FlatList, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { sendWhatsAppMessage, generatePaymentReceiptMessage } from '../../utils/whatsapp';
import { createPayment, getLoans } from '../../utils/api';

export default function PaymentEntryScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const [amount, setAmount] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loans, setLoans] = useState<any[]>([]);
  const [selectedLoanId, setSelectedLoanId] = useState('');
  const [pickerVisible, setPickerVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    async function fetchLoans() {
      try {
        const data = await getLoans();
        // Limit to active loans if needed, backend currently sends all but it's fine
        setLoans(data.filter((l: any) => l.status === 'active' || l.status === 'Active'));
      } catch (e) {
        console.error(e);
      }
    }
    fetchLoans();
  }, []);

  const filteredLoans = loans.filter(l => 
    (l.customer_name || '').toLowerCase().includes(searchQuery.toLowerCase()) || 
    l.id.toString() === searchQuery
  );

  const selectedLoan = loans.find(l => l.id.toString() === selectedLoanId);
  const selectedLoanLabel = selectedLoan 
    ? `${selectedLoan.customer_name} - Loan #${selectedLoan.id} (₹${selectedLoan.principal_amount})` 
    : t('common.select_loan');

  const handleSavePayment = async () => {
    if (!selectedLoanId) {
      Alert.alert('Error', 'Please select a loan');
      return;
    }
    if (!amount || isNaN(Number(amount))) {
      Alert.alert('Error', 'Please enter a valid amount');
      return;
    }

    const loanId = Number(selectedLoanId);

    setIsSubmitting(true);
    try {
      await createPayment({
        loan_id: loanId,
        date: new Date().toISOString().split('T')[0],
        amount: Number(amount)
      });

      // Values for WhatsApp intent
      const customerName = selectedLoan.customer_name || 'Customer';
      // In a real scenario we'd query phone too if available from API, dummying phone for now:
      const customerPhone = '9876543210'; 
      // Approximate balance purely for receipt display (Needs full backend math in real use)
      const balance = Number(selectedLoan.principal_amount) - Number(amount);
      const lang = 'ta'; // or 'en' based on preference

      const msg = generatePaymentReceiptMessage(customerName, Number(amount), balance, lang);
      sendWhatsAppMessage(customerPhone, msg);

      Alert.alert('Success', 'Payment saved and receipt sent to WhatsApp.');
      setAmount('');
      setSelectedLoanId('');
      setSearchQuery('');
      router.back();
    } catch (e: any) {
      console.error(e);
      Alert.alert('Error', e.message || 'Could not save payment');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.label}>{t('common.select_loan')}</Text>
        <TouchableOpacity style={styles.input} onPress={() => setPickerVisible(true)}>
          <Text style={{ color: selectedLoanId ? '#000' : '#999', fontSize: 16 }}>{selectedLoanLabel}</Text>
        </TouchableOpacity>

        {selectedLoan && (
          <View style={styles.balanceContainer}>
            <Text style={styles.balanceText}>
              {t('common.balance_to_pay')}: ₹{selectedLoan.balance !== undefined ? selectedLoan.balance : selectedLoan.principal_amount}
            </Text>
          </View>
        )}

        <Modal visible={pickerVisible} animationType="slide" transparent={true}>
          <View style={styles.modalContainer}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>{t('common.select_loan')}</Text>
                <TouchableOpacity onPress={() => setPickerVisible(false)}>
                  <Text style={styles.closeButton}>✕</Text>
                </TouchableOpacity>
              </View>
              <TextInput 
                style={styles.searchInput} 
                placeholder="Search name or Loan ID..." 
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
              <FlatList 
                data={filteredLoans}
                keyExtractor={(item) => item.id.toString()}
                renderItem={({ item }) => (
                  <TouchableOpacity 
                    style={styles.customerItem}
                    onPress={() => {
                      setSelectedLoanId(item.id.toString());
                      setPickerVisible(false);
                      setSearchQuery('');
                    }}
                  >
                    <Text style={styles.customerName}>{item.customer_name}</Text>
                    <Text style={styles.customerMeta}>Loan #{item.id} • Amount: ₹{item.principal_amount}</Text>
                  </TouchableOpacity>
                )}
                ListEmptyComponent={<Text style={{padding: 20, textAlign: 'center', color: 'gray'}}>No loans found</Text>}
              />
            </View>
          </View>
        </Modal>

        <Text style={styles.label}>{t('common.amount_paid')}</Text>
        <TextInput
          style={styles.input}
          keyboardType="numeric"
          placeholder={t('common.enter_amount')}
          value={amount}
          onChangeText={setAmount}
        />

        <TouchableOpacity style={[styles.button, isSubmitting && {opacity: 0.7}]} onPress={handleSavePayment} disabled={isSubmitting}>
          <Text style={styles.buttonText}>{isSubmitting ? 'Saving...' : t('common.save_payment')}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fa' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 20, paddingTop: 50, backgroundColor: '#fff', elevation: 2 },
  backButton: { color: '#0066cc', fontSize: 16 },
  title: { fontSize: 20, fontWeight: 'bold' },
  content: { padding: 20 },
  label: { fontSize: 16, color: '#333', marginBottom: 10, marginTop: 15 },
  input: { backgroundColor: '#fff', padding: 15, borderRadius: 8, borderWidth: 1, borderColor: '#ddd', fontSize: 18 },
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
  customerMeta: { fontSize: 14, color: '#666', marginTop: 4 },
  balanceContainer: { marginTop: 15, padding: 15, backgroundColor: '#fff3cd', borderRadius: 8, alignItems: 'center', borderWidth: 1, borderColor: '#ffeeba' },
  balanceText: { fontSize: 18, fontWeight: 'bold', color: '#856404' }
});

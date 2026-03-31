import { API_BASE_URL } from './config';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const apiClient = async (endpoint: string, options: any = {}) => {
  const url = `${API_BASE_URL}${endpoint}`;
  const token = await AsyncStorage.getItem('auth_token');
  
  const headers = {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const response = await fetch(url, { ...options, headers });
  
  if (!response.ok) {
    if (response.status === 401) {
      await AsyncStorage.removeItem('auth_token');
      throw new Error('Unauthenticated');
    }
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || 'API request failed');
  }
  
  return response.json();
};

export const getDashboardStats = () => apiClient('/dashboard');
export const getCustomers = () => apiClient('/customers');
export const createCustomer = (data: any) => apiClient('/customers', { method: 'POST', body: JSON.stringify(data) });
export const getLoans = () => apiClient('/loans');
export const createLoan = (data: any) => apiClient('/loans', { method: 'POST', body: JSON.stringify(data) });
export const createPayment = (data: any) => apiClient('/payments', { method: 'POST', body: JSON.stringify(data) });

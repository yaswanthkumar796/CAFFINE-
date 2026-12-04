import apiClient from './apiClient';

export async function createPaymentOrder(orderId) {
  const { data } = await apiClient.post('/payments/create-order', { orderId });
  return data;
}

export async function verifyPayment(payload) {
  const { data } = await apiClient.post('/payments/verify', payload);
  return data;
}

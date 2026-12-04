import apiClient from './apiClient';

export async function createOrder(payload) {
  const { data } = await apiClient.post('/orders', payload);
  return data;
}

export async function fetchOrders({ deviceId, status } = {}) {
  const params = {};
  if (deviceId) params.deviceId = deviceId;
  if (status) params.status = status;
  const { data } = await apiClient.get('/orders', { params });
  return data;
}

export async function fetchOrderById(orderId) {
  const { data } = await apiClient.get(`/orders/${orderId}`);
  return data;
}

export async function updateOrderStatus(orderId, status) {
  const { data } = await apiClient.patch(`/orders/${orderId}/status`, { status });
  return data;
}

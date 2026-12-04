import * as Haptics from 'expo-haptics';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { ErrorBanner } from '../components/ErrorBanner';
import { OrderStatusStepper } from '../components/OrderStatusStepper';
import { formatCustomizationsSummary } from '../config/customizations';
import { fetchOrderById } from '../services/orderService';
import { getSocket } from '../services/socketService';

export default function OrderTrackingScreen({ route }) {
  const { orderId, initialOrder = null } = route.params;
  const scheme = useColorScheme() ?? 'light';
  const theme = Colors[scheme];

  const [order, setOrder] = useState(initialOrder);
  const [loading, setLoading] = useState(!initialOrder);
  const [error, setError] = useState('');

  const loadOrder = useCallback(async () => {
    try {
      setError('');
      const data = await fetchOrderById(orderId);
      setOrder(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [orderId]);

  useEffect(() => {
    loadOrder();

    const socket = getSocket();
    socket.emit('join:order', orderId);

    const handleUpdate = (updated) => {
      if (updated._id === orderId) {
        setOrder(updated);
        if (Platform.OS !== 'web' && updated.status === 'Ready for Pickup') {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        }
      }
    };

    socket.on('order:updated', handleUpdate);

    // Polling fallback every 5 seconds for resilience
    const interval = setInterval(loadOrder, 5000);

    return () => {
      socket.off('order:updated', handleUpdate);
      clearInterval(interval);
    };
  }, [orderId, loadOrder]);

  if (loading || !order) {
    return (
      <SafeAreaView style={[styles.center, { backgroundColor: theme.background }]}>
        <ActivityIndicator size="large" color={theme.accent} />
      </SafeAreaView>
    );
  }

  const isPaid = order.paymentStatus === 'Paid';
  const paymentBadgeLabel = isPaid
    ? 'PAID'
    : order.paymentStatus === 'Failed'
      ? 'PAYMENT FAILED'
      : order.paymentMethod === 'Pay at Counter'
        ? 'PAY AT COUNTER'
        : 'PAYMENT PENDING';

  return (
    <SafeAreaView edges={['bottom']} style={[styles.container, { backgroundColor: theme.background }]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <ErrorBanner message={error} onRetry={loadOrder} />

        <View style={[styles.tokenCard, { backgroundColor: theme.tint }]}>
          <Text style={styles.tokenLabel}>PICKUP TOKEN</Text>
          <Text style={styles.tokenValue}>{order.pickupToken}</Text>
          <Text style={styles.tokenHint}>Show this code at the CAFFINE counter</Text>
          <View
            style={[
              styles.paymentBadge,
              { backgroundColor: isPaid ? theme.success : theme.accent },
            ]}>
            <Text style={styles.paymentBadgeText}>{paymentBadgeLabel}</Text>
          </View>
        </View>

        <OrderStatusStepper status={order.status} />

        <View style={[styles.summaryCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Order Details</Text>
          {order.items.map((item, idx) => (
            <View key={`${item.menuItemId}-${idx}`} style={styles.itemRow}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.itemName, { color: theme.text }]}>
                  {item.quantity}x {item.name}
                </Text>
                <Text style={[styles.itemCustom, { color: theme.muted }]}>
                  {formatCustomizationsSummary(item.customizations)}
                </Text>
              </View>
              <Text style={[styles.itemPrice, { color: theme.text }]}>Rs. {item.lineTotal}</Text>
            </View>
          ))}

          {order.notes ? (
            <Text style={[styles.notes, { color: theme.muted }]}>Notes: {order.notes}</Text>
          ) : null}

          <View style={[styles.totalRow, { borderTopColor: theme.border }]}>
            <Text style={[styles.totalLabel, { color: theme.text }]}>Total Paid</Text>
            <Text style={[styles.totalValue, { color: theme.accent }]}>
              Rs. {order.totalAmount}
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 16,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    paddingVertical: 16,
  },
  tokenCard: {
    borderRadius: 18,
    padding: 20,
    alignItems: 'center',
    marginBottom: 16,
  },
  tokenLabel: {
    color: '#e0c097',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1.5,
  },
  tokenValue: {
    color: '#ffffff',
    fontSize: 34,
    fontWeight: '900',
    marginVertical: 4,
  },
  tokenHint: {
    color: '#f5ebe0',
    fontSize: 13,
  },
  paymentBadge: {
    marginTop: 10,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  paymentBadgeText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  summaryCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 12,
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
    gap: 10,
  },
  itemName: {
    fontSize: 14,
    fontWeight: '700',
  },
  itemCustom: {
    fontSize: 12,
    marginTop: 2,
  },
  itemPrice: {
    fontSize: 14,
    fontWeight: '700',
  },
  notes: {
    fontSize: 13,
    fontStyle: 'italic',
    marginBottom: 10,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    paddingTop: 12,
    marginTop: 4,
  },
  totalLabel: {
    fontSize: 15,
    fontWeight: '700',
  },
  totalValue: {
    fontSize: 18,
    fontWeight: '800',
  },
});

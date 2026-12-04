import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { ErrorBanner } from '../components/ErrorBanner';
import { fetchOrders, updateOrderStatus } from '../services/orderService';
import { getSocket } from '../services/socketService';

const NEXT_STATUS = {
  Placed: { next: 'Brewing', label: 'Start Brewing' },
  Brewing: { next: 'Ready for Pickup', label: 'Mark Ready' },
  'Ready for Pickup': { next: 'Completed', label: 'Complete Order' },
};

export default function BaristaScreen() {
  const scheme = useColorScheme() ?? 'light';
  const theme = Colors[scheme];

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const loadQueue = useCallback(async (isRefresh = false) => {
    try {
      setError('');
      if (!isRefresh) setLoading(true);
      const data = await fetchOrders({ status: 'active' });
      setOrders(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadQueue();
    const socket = getSocket();
    socket.emit('join:barista');

    const handleCreated = (newOrder) => {
      setOrders((prev) => [newOrder, ...prev.filter((o) => o._id !== newOrder._id)]);
    };

    const handleUpdated = (updated) => {
      setOrders((prev) => {
        if (updated.status === 'Completed' || updated.status === 'Cancelled') {
          return prev.filter((o) => o._id !== updated._id);
        }
        return prev.map((o) => (o._id === updated._id ? updated : o));
      });
    };

    socket.on('order:created', handleCreated);
    socket.on('order:updated', handleUpdated);

    return () => {
      socket.off('order:created', handleCreated);
      socket.off('order:updated', handleUpdated);
    };
  }, [loadQueue]);

  const handleAdvance = async (orderId, nextStatus) => {
    try {
      setError('');
      await updateOrderStatus(orderId, nextStatus);
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={[styles.center, { backgroundColor: theme.background }]}>
        <ActivityIndicator size="large" color={theme.accent} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView edges={['bottom']} style={[styles.container, { backgroundColor: theme.background }]}>
      <ErrorBanner message={error} onRetry={() => loadQueue()} />

      <FlatList
        data={orders}
        keyExtractor={(item) => item._id}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              loadQueue(true);
            }}
            tintColor={theme.accent}
          />
        }
        renderItem={({ item }) => {
          const action = NEXT_STATUS[item.status];
          const isPaid = item.paymentStatus === 'Paid';
          const payLabel = isPaid
            ? 'PAID'
            : item.paymentMethod === 'Pay at Counter'
              ? 'PAY AT COUNTER'
              : 'PENDING';
          return (
            <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
              <View style={styles.rowBetween}>
                <View style={styles.tokenRow}>
                  <Text style={[styles.token, { color: theme.text }]}>{item.pickupToken}</Text>
                  <View
                    style={[
                      styles.payBadge,
                      { backgroundColor: isPaid ? theme.success : theme.accentSoft },
                    ]}>
                    <Text
                      style={[
                        styles.payBadgeText,
                        { color: isPaid ? '#fff' : theme.accent },
                      ]}>
                      {payLabel}
                    </Text>
                  </View>
                </View>
                <Text style={[styles.status, { color: theme.accent }]}>{item.status}</Text>
              </View>
              <Text style={[styles.items, { color: theme.muted }]}>
                {item.items.map((i) => `${i.quantity}x ${i.name} (${i.customizations?.size})`).join('\n')}
              </Text>
              {action && (
                <TouchableOpacity
                  onPress={() => handleAdvance(item._id, action.next)}
                  style={[styles.actionBtn, { backgroundColor: theme.accent }]}>
                  <Text style={styles.actionText}>{action.label}</Text>
                </TouchableOpacity>
              )}
            </View>
          );
        }}
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Text style={[styles.emptyText, { color: theme.muted }]}>
              No active orders in the queue.
            </Text>
          </View>
        }
      />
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
  listContent: {
    paddingVertical: 14,
  },
  card: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    gap: 8,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  tokenRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  token: {
    fontSize: 18,
    fontWeight: '800',
  },
  payBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  payBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  status: {
    fontSize: 13,
    fontWeight: '700',
  },
  items: {
    fontSize: 13,
    lineHeight: 19,
  },
  actionBtn: {
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
    marginTop: 4,
  },
  actionText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 14,
  },
  emptyBox: {
    alignItems: 'center',
    paddingVertical: 48,
  },
  emptyText: {
    fontSize: 15,
  },
});

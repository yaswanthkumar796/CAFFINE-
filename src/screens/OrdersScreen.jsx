import Ionicons from '@expo/vector-icons/Ionicons';
import { useFocusEffect } from '@react-navigation/native';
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
import { fetchOrders } from '../services/orderService';
import { getSocket } from '../services/socketService';
import { getDeviceId } from '../utils/deviceId';

export default function OrdersScreen({ navigation }) {
  const scheme = useColorScheme() ?? 'light';
  const theme = Colors[scheme];

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const loadOrders = useCallback(async (isRefresh = false) => {
    try {
      setError('');
      if (!isRefresh) setLoading(true);
      const deviceId = await getDeviceId();
      const data = await fetchOrders({ deviceId });
      setOrders(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadOrders();
    }, [loadOrders])
  );

  useEffect(() => {
    const socket = getSocket();
    const handleUpdate = (updatedOrder) => {
      setOrders((prev) =>
        prev.map((o) => (o._id === updatedOrder._id ? updatedOrder : o))
      );
    };
    socket.on('order:updated', handleUpdate);
    return () => {
      socket.off('order:updated', handleUpdate);
    };
  }, []);

  if (loading) {
    return (
      <SafeAreaView style={[styles.center, { backgroundColor: theme.background }]}>
        <ActivityIndicator size="large" color={theme.accent} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView edges={['top']} style={[styles.container, { backgroundColor: theme.background }]}>
      <Text style={[styles.headerTitle, { color: theme.text }]}>My Orders</Text>
      <ErrorBanner message={error} onRetry={() => loadOrders()} />

      <FlatList
        data={orders}
        keyExtractor={(item) => item._id}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              loadOrders(true);
            }}
            tintColor={theme.accent}
          />
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            onPress={() =>
              navigation.navigate('OrderTracking', {
                orderId: item._id,
                initialOrder: item,
              })
            }
            style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <View style={styles.rowBetween}>
              <Text style={[styles.token, { color: theme.text }]}>{item.pickupToken}</Text>
              <View style={[styles.statusBadge, { backgroundColor: theme.accentSoft }]}>
                <Text style={[styles.statusText, { color: theme.accent }]}>{item.status}</Text>
              </View>
            </View>
            <Text style={[styles.itemsSummary, { color: theme.muted }]}>
              {item.items.map((i) => `${i.quantity}x ${i.name}`).join(', ')}
            </Text>
            <View style={styles.rowBetween}>
              <Text style={[styles.dateText, { color: theme.muted }]}>
                {new Date(item.createdAt).toLocaleString()}
              </Text>
              <Text style={[styles.totalText, { color: theme.text }]}>
                Rs. {item.totalAmount}
              </Text>
            </View>
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Ionicons name="receipt-outline" size={44} color={theme.muted} />
            <Text style={[styles.emptyText, { color: theme.muted }]}>
              No orders placed yet.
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
  headerTitle: {
    fontSize: 24,
    fontWeight: '800',
    marginTop: 8,
    marginBottom: 12,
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
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  token: {
    fontSize: 17,
    fontWeight: '800',
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '700',
  },
  itemsSummary: {
    fontSize: 13,
  },
  dateText: {
    fontSize: 12,
  },
  totalText: {
    fontSize: 15,
    fontWeight: '700',
  },
  emptyBox: {
    alignItems: 'center',
    paddingVertical: 56,
    gap: 10,
  },
  emptyText: {
    fontSize: 15,
  },
});

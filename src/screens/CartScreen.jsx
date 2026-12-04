import Ionicons from '@expo/vector-icons/Ionicons';
import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import { useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { ErrorBanner } from '../components/ErrorBanner';
import { RazorpayModal } from '../components/RazorpayModal';
import { formatCustomizationsSummary } from '../config/customizations';
import { useCart } from '../context/CartContext';
import { createOrder } from '../services/orderService';
import { createPaymentOrder, verifyPayment } from '../services/paymentService';
import { getDeviceId } from '../utils/deviceId';

const PAYMENT_METHODS = [
  { id: 'Razorpay', label: 'Pay Online (UPI / Card)', icon: 'card-outline' },
  { id: 'Pay at Counter', label: 'Pay at Counter', icon: 'cash-outline' },
];

export default function CartScreen({ navigation }) {
  const scheme = useColorScheme() ?? 'light';
  const theme = Colors[scheme];
  const { items, subtotal, updateQuantity, removeFromCart, clearCart } = useCart();

  const [notes, setNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Razorpay');
  const [submitting, setSubmitting] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [error, setError] = useState('');
  const [paymentData, setPaymentData] = useState(null);
  const [pendingOrder, setPendingOrder] = useState(null);

  const finishOrder = async (finalOrder) => {
    if (Platform.OS !== 'web') {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    clearCart();
    setNotes('');
    setPaymentData(null);
    setPendingOrder(null);
    navigation.navigate('OrderTracking', {
      orderId: finalOrder._id,
      initialOrder: finalOrder,
    });
  };

  const handlePlaceOrder = async () => {
    if (items.length === 0 || submitting) return;
    try {
      setSubmitting(true);
      setError('');
      const deviceId = await getDeviceId();
      const payload = {
        deviceId,
        notes: notes.trim(),
        paymentMethod,
        items: items.map((item) => ({
          menuItemId: item.menuItemId,
          quantity: item.quantity,
          customizations: item.customizations,
        })),
      };

      const order = await createOrder(payload);

      if (paymentMethod === 'Pay at Counter') {
        await finishOrder(order);
        return;
      }

      const rzpPayload = await createPaymentOrder(order._id);
      setPendingOrder(order);
      setPaymentData(rzpPayload);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handlePaymentSuccess = async (rzpResponse) => {
    if (!pendingOrder) return;
    try {
      setVerifying(true);
      setError('');
      const result = await verifyPayment({
        orderId: pendingOrder._id,
        razorpay_order_id: rzpResponse.razorpay_order_id,
        razorpay_payment_id: rzpResponse.razorpay_payment_id,
        razorpay_signature: rzpResponse.razorpay_signature,
      });
      await finishOrder(result.order);
    } catch (err) {
      setPaymentData(null);
      setError(err.message);
    } finally {
      setVerifying(false);
    }
  };

  const handlePaymentCancel = (reason) => {
    setPaymentData(null);
    setPendingOrder(null);
    setError(reason || 'Payment cancelled. Your cart is still saved.');
  };

  if (items.length === 0) {
    return (
      <SafeAreaView style={[styles.emptyContainer, { backgroundColor: theme.background }]}>
        <Ionicons name="bag-outline" size={56} color={theme.muted} />
        <Text style={[styles.emptyTitle, { color: theme.text }]}>Your CAFFINE bag is empty</Text>
        <Text style={[styles.emptySubtitle, { color: theme.muted }]}>
          Explore the menu and customize your next coffee.
        </Text>
        <TouchableOpacity
          onPress={() => navigation.navigate('Menu')}
          style={[styles.browseBtn, { backgroundColor: theme.accent }]}>
          <Text style={styles.browseBtnText}>Browse Menu</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView edges={['top']} style={[styles.container, { backgroundColor: theme.background }]}>
      <Text style={[styles.headerTitle, { color: theme.text }]}>Your Bag</Text>
      <ErrorBanner message={error} onRetry={handlePlaceOrder} />

      <FlatList
        data={items}
        keyExtractor={(item) => item.key}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <Image source={{ uri: item.image }} style={styles.thumb} contentFit="cover" />
            <View style={styles.cardBody}>
              <View style={styles.cardHeader}>
                <Text style={[styles.itemName, { color: theme.text }]}>{item.name}</Text>
                <TouchableOpacity onPress={() => removeFromCart(item.key)} hitSlop={8}>
                  <Ionicons name="trash-outline" size={18} color={theme.danger} />
                </TouchableOpacity>
              </View>
              <Text style={[styles.customSummary, { color: theme.muted }]}>
                {formatCustomizationsSummary(item.customizations)}
              </Text>
              <View style={styles.cardFooter}>
                <Text style={[styles.itemPrice, { color: theme.accent }]}>
                  Rs. {item.unitPrice * item.quantity}
                </Text>
                <View style={[styles.qtyBox, { borderColor: theme.border }]}>
                  <TouchableOpacity
                    onPress={() => updateQuantity(item.key, -1)}
                    style={styles.qtyBtn}>
                    <Ionicons name="remove" size={16} color={theme.text} />
                  </TouchableOpacity>
                  <Text style={[styles.qtyText, { color: theme.text }]}>{item.quantity}</Text>
                  <TouchableOpacity
                    onPress={() => updateQuantity(item.key, 1)}
                    style={styles.qtyBtn}>
                    <Ionicons name="add" size={16} color={theme.text} />
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </View>
        )}
        ListFooterComponent={
          <View style={{ gap: 12 }}>
            <View style={[styles.notesBox, { backgroundColor: theme.card, borderColor: theme.border }]}>
              <Text style={[styles.notesLabel, { color: theme.text }]}>Payment Method</Text>
              <View style={styles.paymentList}>
                {PAYMENT_METHODS.map((pm) => {
                  const active = paymentMethod === pm.id;
                  return (
                    <TouchableOpacity
                      key={pm.id}
                      onPress={() => setPaymentMethod(pm.id)}
                      style={[
                        styles.paymentOption,
                        {
                          borderColor: active ? theme.accent : theme.border,
                          backgroundColor: active ? theme.accentSoft : theme.background,
                        },
                      ]}>
                      <Ionicons
                        name={pm.icon}
                        size={18}
                        color={active ? theme.accent : theme.muted}
                      />
                      <Text
                        style={[
                          styles.paymentLabel,
                          { color: active ? theme.accent : theme.text },
                        ]}>
                        {pm.label}
                      </Text>
                      <Ionicons
                        name={active ? 'radio-button-on' : 'radio-button-off'}
                        size={18}
                        color={active ? theme.accent : theme.muted}
                      />
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            <View style={[styles.notesBox, { backgroundColor: theme.card, borderColor: theme.border }]}>
              <Text style={[styles.notesLabel, { color: theme.text }]}>Barista Notes (optional)</Text>
              <TextInput
                value={notes}
                onChangeText={setNotes}
                placeholder="Extra hot, light ice, name on cup..."
                placeholderTextColor={theme.muted}
                maxLength={250}
                style={[styles.notesInput, { color: theme.text }]}
              />
            </View>
          </View>
        }
      />

      <View style={[styles.checkoutBar, { backgroundColor: theme.card, borderTopColor: theme.border }]}>
        <View>
          <Text style={[styles.totalLabel, { color: theme.muted }]}>Total</Text>
          <Text style={[styles.totalValue, { color: theme.text }]}>Rs. {subtotal}</Text>
        </View>
        <TouchableOpacity
          disabled={submitting}
          onPress={handlePlaceOrder}
          style={[styles.checkoutBtn, { backgroundColor: theme.accent }]}>
          {submitting ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.checkoutBtnText}>
              {paymentMethod === 'Razorpay' ? 'Pay & Place Order' : 'Place Order'}
            </Text>
          )}
        </TouchableOpacity>
      </View>

      <RazorpayModal
        visible={Boolean(paymentData)}
        paymentData={paymentData}
        verifying={verifying}
        onSuccess={handlePaymentSuccess}
        onCancel={handlePaymentCancel}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 16,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '800',
    marginTop: 8,
    marginBottom: 12,
  },
  listContent: {
    paddingBottom: 24,
  },
  card: {
    flexDirection: 'row',
    borderWidth: 1,
    borderRadius: 14,
    padding: 10,
    marginBottom: 12,
    gap: 12,
  },
  thumb: {
    width: 76,
    height: 76,
    borderRadius: 10,
  },
  cardBody: {
    flex: 1,
    justifyContent: 'space-between',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  itemName: {
    fontSize: 16,
    fontWeight: '700',
  },
  customSummary: {
    fontSize: 12,
    marginTop: 4,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  itemPrice: {
    fontSize: 15,
    fontWeight: '700',
  },
  qtyBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 8,
  },
  qtyBtn: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  qtyText: {
    fontSize: 14,
    fontWeight: '700',
    minWidth: 20,
    textAlign: 'center',
  },
  notesBox: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 12,
  },
  notesLabel: {
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 8,
  },
  paymentList: {
    gap: 8,
  },
  paymentOption: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 10,
  },
  paymentLabel: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
  },
  notesInput: {
    fontSize: 14,
    padding: 0,
  },
  checkoutBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 16,
    marginHorizontal: -16,
    borderTopWidth: 1,
  },
  totalLabel: {
    fontSize: 12,
  },
  totalValue: {
    fontSize: 20,
    fontWeight: '800',
  },
  checkoutBtn: {
    paddingHorizontal: 22,
    paddingVertical: 14,
    borderRadius: 12,
  },
  checkoutBtnText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '700',
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 10,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '800',
  },
  emptySubtitle: {
    fontSize: 14,
    textAlign: 'center',
  },
  browseBtn: {
    marginTop: 8,
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: 12,
  },
  browseBtnText: {
    color: '#fff',
    fontWeight: '700',
  },
});

import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

function buildRazorpayHtml({ keyId, razorpayOrderId, amount, currency, pickupToken }) {
  const options = JSON.stringify({
    key: keyId,
    amount,
    currency: currency || 'INR',
    name: 'CAFFINE',
    description: `Coffee Order ${pickupToken || ''}`.trim(),
    order_id: razorpayOrderId,
    theme: { color: '#6f4e37' },
  });

  return `<!DOCTYPE html>
<html>
  <head>
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <script src="https://checkout.razorpay.com/v1/checkout.js"></script>
    <style>
      body { font-family: -apple-system, sans-serif; display: flex; align-items: center; justify-content: center; height: 100vh; margin: 0; background: #f6f1eb; color: #2c1d12; }
    </style>
  </head>
  <body>
    <p>Opening Razorpay Checkout...</p>
    <script>
      (function () {
        var opts = ${options};
        opts.handler = function (response) {
          window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'SUCCESS', payload: response }));
        };
        opts.modal = {
          ondismiss: function () {
            window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'CANCELLED' }));
          }
        };
        var rzp = new Razorpay(opts);
        rzp.on('payment.failed', function (resp) {
          window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'FAILED', error: resp.error && resp.error.description }));
        });
        rzp.open();
      })();
    </script>
  </body>
</html>`;
}

export function RazorpayModal({ visible, paymentData, onSuccess, onCancel, verifying }) {
  const scheme = useColorScheme() ?? 'light';
  const theme = Colors[scheme];
  const [selectedTestMethod, setSelectedTestMethod] = useState('UPI (GPay / PhonePe)');

  if (!visible || !paymentData) return null;

  const useMockSheet = paymentData.isMock || Platform.OS === 'web';
  const displayRupees = Math.round((paymentData.amount || 0) / 100);

  const handleWebViewMessage = (event) => {
    try {
      const msg = JSON.parse(event.nativeEvent.data);
      if (msg.type === 'SUCCESS') {
        onSuccess(msg.payload);
      } else if (msg.type === 'FAILED') {
        onCancel(msg.error || 'Payment failed. Please try again.');
      } else {
        onCancel('Payment cancelled.');
      }
    } catch {
      onCancel('Payment could not be completed.');
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent={useMockSheet} onRequestClose={() => onCancel('Payment cancelled.')}>
      {useMockSheet ? (
        <View style={styles.backdrop}>
          <View style={[styles.sheet, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <View style={styles.sheetHeader}>
              <View>
                <Text style={[styles.badge, { color: theme.accent }]}>
                  {paymentData.isMock ? 'TEST CHECKOUT MODE' : 'RAZORPAY CHECKOUT'}
                </Text>
                <Text style={[styles.sheetTitle, { color: theme.text }]}>
                  Pay Rs. {displayRupees}
                </Text>
                <Text style={[styles.sheetSub, { color: theme.muted }]}>
                  Order {paymentData.pickupToken || paymentData.orderId}
                </Text>
              </View>
              <TouchableOpacity
                disabled={verifying}
                onPress={() => onCancel('Payment cancelled.')}
                hitSlop={8}>
                <Ionicons name="close" size={24} color={theme.muted} />
              </TouchableOpacity>
            </View>

            {['UPI (GPay / PhonePe)', 'Credit / Debit Card', 'Netbanking'].map((method) => {
              const active = selectedTestMethod === method;
              return (
                <TouchableOpacity
                  key={method}
                  disabled={verifying}
                  onPress={() => setSelectedTestMethod(method)}
                  style={[
                    styles.methodRow,
                    {
                      borderColor: active ? theme.accent : theme.border,
                      backgroundColor: active ? theme.accentSoft : theme.background,
                    },
                  ]}>
                  <Text style={[styles.methodText, { color: theme.text }]}>{method}</Text>
                  <Ionicons
                    name={active ? 'radio-button-on' : 'radio-button-off'}
                    size={20}
                    color={active ? theme.accent : theme.muted}
                  />
                </TouchableOpacity>
              );
            })}

            <TouchableOpacity
              disabled={verifying}
              onPress={() =>
                onSuccess({
                  razorpay_order_id: paymentData.razorpayOrderId,
                  razorpay_payment_id: `pay_mock_${Date.now()}`,
                  razorpay_signature: 'mock_signature',
                })
              }
              style={[styles.payBtn, { backgroundColor: theme.accent }]}>
              {verifying ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.payBtnText}>Simulate Successful Payment</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              disabled={verifying}
              onPress={() => onCancel('Payment cancelled. Your cart is still saved.')}
              style={styles.cancelBtn}>
              <Text style={[styles.cancelText, { color: theme.muted }]}>Cancel Payment</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <SafeAreaView style={[styles.webviewContainer, { backgroundColor: theme.background }]}>
          <View style={[styles.webviewHeader, { backgroundColor: theme.card, borderBottomColor: theme.border }]}>
            <Text style={[styles.webviewTitle, { color: theme.text }]}>
              CAFFINE • Razorpay Checkout
            </Text>
            <TouchableOpacity onPress={() => onCancel('Payment cancelled.')}>
              <Ionicons name="close" size={24} color={theme.text} />
            </TouchableOpacity>
          </View>
          <WebView
            originWhitelist={['*']}
            source={{ html: buildRazorpayHtml(paymentData) }}
            onMessage={handleWebViewMessage}
            javaScriptEnabled
            domStorageEnabled
            startInLoadingState
          />
        </SafeAreaView>
      )}
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    justifyContent: 'flex-end',
  },
  sheet: {
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    borderTopWidth: 1,
    padding: 20,
    gap: 12,
  },
  sheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 6,
  },
  badge: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
  },
  sheetTitle: {
    fontSize: 24,
    fontWeight: '900',
    marginTop: 2,
  },
  sheetSub: {
    fontSize: 13,
    marginTop: 2,
  },
  methodRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  methodText: {
    fontSize: 14,
    fontWeight: '600',
  },
  payBtn: {
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 6,
  },
  payBtnText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '700',
  },
  cancelBtn: {
    paddingVertical: 10,
    alignItems: 'center',
  },
  cancelText: {
    fontSize: 14,
    fontWeight: '600',
  },
  webviewContainer: {
    flex: 1,
  },
  webviewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  webviewTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
});

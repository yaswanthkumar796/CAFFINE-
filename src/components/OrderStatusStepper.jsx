import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet, Text, View } from 'react-native';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

const STEPS = [
  { key: 'Placed', label: 'Order Placed', icon: 'receipt-outline' },
  { key: 'Brewing', label: 'Brewing', icon: 'cafe-outline' },
  { key: 'Ready for Pickup', label: 'Ready for Pickup', icon: 'bag-check-outline' },
  { key: 'Completed', label: 'Completed', icon: 'checkmark-done-circle-outline' },
];

export function OrderStatusStepper({ status }) {
  const scheme = useColorScheme() ?? 'light';
  const theme = Colors[scheme];

  if (status === 'Cancelled') {
    return (
      <View style={[styles.cancelledBox, { backgroundColor: theme.card, borderColor: theme.danger }]}>
        <Ionicons name="close-circle" size={24} color={theme.danger} />
        <Text style={[styles.cancelledText, { color: theme.danger }]}>Order Cancelled</Text>
      </View>
    );
  }

  const activeIndex = Math.max(
    0,
    STEPS.findIndex((s) => s.key === status)
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.card, borderColor: theme.border }]}>
      {STEPS.map((step, index) => {
        const isDone = index <= activeIndex;
        const isCurrent = index === activeIndex;
        const circleColor = isDone ? theme.accent : theme.border;

        return (
          <View key={step.key} style={styles.stepRow}>
            <View style={styles.indicatorCol}>
              <View style={[styles.circle, { backgroundColor: circleColor }]}>
                <Ionicons
                  name={step.icon}
                  size={16}
                  color={isDone ? '#fff' : theme.muted}
                />
              </View>
              {index < STEPS.length - 1 && (
                <View
                  style={[
                    styles.line,
                    { backgroundColor: index < activeIndex ? theme.accent : theme.border },
                  ]}
                />
              )}
            </View>
            <View style={styles.labelCol}>
              <Text
                style={[
                  styles.stepLabel,
                  {
                    color: isDone ? theme.text : theme.muted,
                    fontWeight: isCurrent ? '700' : '500',
                  },
                ]}>
                {step.label}
              </Text>
              {isCurrent && (
                <Text style={[styles.currentBadge, { color: theme.accent }]}>Current stage</Text>
              )}
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    marginBottom: 16,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  indicatorCol: {
    alignItems: 'center',
    marginRight: 12,
  },
  circle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  line: {
    width: 2,
    height: 24,
    marginVertical: 2,
  },
  labelCol: {
    flex: 1,
    paddingTop: 5,
    paddingBottom: 12,
  },
  stepLabel: {
    fontSize: 15,
  },
  currentBadge: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 2,
  },
  cancelledBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    marginBottom: 16,
  },
  cancelledText: {
    fontSize: 16,
    fontWeight: '700',
  },
});

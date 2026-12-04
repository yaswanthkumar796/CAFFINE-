import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import BaristaScreen from '../screens/BaristaScreen';
import DrinkDetailScreen from '../screens/DrinkDetailScreen';
import OrderTrackingScreen from '../screens/OrderTrackingScreen';
import { TabNavigator } from './TabNavigator';

const Stack = createNativeStackNavigator();

export function RootNavigator() {
  const scheme = useColorScheme() ?? 'light';
  const theme = Colors[scheme];

  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: theme.card },
        headerTintColor: theme.text,
        headerShadowVisible: false,
      }}>
      <Stack.Screen
        name="MainTabs"
        component={TabNavigator}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="DrinkDetail"
        component={DrinkDetailScreen}
        options={{ title: 'Customize Drink' }}
      />
      <Stack.Screen
        name="OrderTracking"
        component={OrderTrackingScreen}
        options={{ title: 'Live Order Status' }}
      />
      <Stack.Screen
        name="Barista"
        component={BaristaScreen}
        options={{ title: 'Barista Queue' }}
      />
    </Stack.Navigator>
  );
}

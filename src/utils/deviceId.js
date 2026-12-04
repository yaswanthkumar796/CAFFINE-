import AsyncStorage from '@react-native-async-storage/async-storage';

const DEVICE_ID_KEY = 'caffine_device_id';

export async function getDeviceId() {
  try {
    const existing = await AsyncStorage.getItem(DEVICE_ID_KEY);
    if (existing) {
      return existing;
    }
    const generated = `caf_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
    await AsyncStorage.setItem(DEVICE_ID_KEY, generated);
    return generated;
  } catch {
    return 'caf_guest_device';
  }
}

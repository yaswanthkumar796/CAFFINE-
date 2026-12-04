import * as Haptics from 'expo-haptics';
import { Platform, Pressable } from 'react-native';

export function HapticTab({ onPressIn, ...props }) {
  return (
    <Pressable
      {...props}
      onPressIn={(ev) => {
        if (Platform.OS !== 'web') {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        }
        onPressIn?.(ev);
      }}
    />
  );
}

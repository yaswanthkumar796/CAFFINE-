import { Linking, Pressable, Text } from 'react-native';

export function ExternalLink({ href, children, style, ...rest }) {
  return (
    <Pressable
      accessibilityRole="link"
      onPress={() => Linking.openURL(href)}
      {...rest}>
      {typeof children === 'string' ? <Text style={style}>{children}</Text> : children}
    </Pressable>
  );
}

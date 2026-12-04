import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export function DrinkCard({ item, isFavorite, onToggleFavorite, onPress }) {
  const scheme = useColorScheme() ?? 'light';
  const theme = Colors[scheme];

  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={onPress}
      style={[
        styles.card,
        {
          backgroundColor: theme.card,
          borderColor: theme.border,
          opacity: item.inStock ? 1 : 0.7,
        },
      ]}>
      <View style={styles.imageWrapper}>
        <Image
          source={{ uri: item.image }}
          style={styles.image}
          contentFit="cover"
          transition={200}
        />
        <TouchableOpacity
          onPress={onToggleFavorite}
          hitSlop={8}
          style={[styles.favButton, { backgroundColor: theme.card }]}>
          <Ionicons
            name={isFavorite ? 'heart' : 'heart-outline'}
            size={18}
            color={isFavorite ? theme.danger : theme.muted}
          />
        </TouchableOpacity>
      </View>

      <View style={styles.body}>
        <Text numberOfLines={1} style={[styles.name, { color: theme.text }]}>
          {item.name}
        </Text>
        <Text numberOfLines={1} style={[styles.category, { color: theme.muted }]}>
          {item.category}
        </Text>
        <View style={styles.footer}>
          {item.inStock ? (
            <Text style={[styles.price, { color: theme.accent }]}>Rs. {item.price}</Text>
          ) : (
            <Text style={[styles.outOfStock, { color: theme.danger }]}>Out of Stock</Text>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '48%',
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 14,
    overflow: 'hidden',
  },
  imageWrapper: {
    position: 'relative',
    width: '100%',
    height: 120,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  favButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    padding: 10,
  },
  name: {
    fontSize: 15,
    fontWeight: '700',
  },
  category: {
    fontSize: 12,
    marginTop: 2,
  },
  footer: {
    marginTop: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  price: {
    fontSize: 14,
    fontWeight: '700',
  },
  outOfStock: {
    fontSize: 12,
    fontWeight: '700',
  },
});

import Ionicons from '@expo/vector-icons/Ionicons';
import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import { useMemo, useState } from 'react';
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import {
  ADDON_OPTIONS,
  MILK_OPTIONS,
  SIZE_OPTIONS,
  SUGAR_LEVELS,
  calculateUnitPrice,
} from '../config/customizations';
import { useCart } from '../context/CartContext';
import { useFavorites } from '../context/FavoritesContext';

export default function DrinkDetailScreen({ route, navigation }) {
  const { drink } = route.params;
  const scheme = useColorScheme() ?? 'light';
  const theme = Colors[scheme];

  const { addToCart } = useCart();
  const { isFavorite, toggleFavorite } = useFavorites();

  const [size, setSize] = useState('Small');
  const [milk, setMilk] = useState('Whole');
  const [sugar, setSugar] = useState('50%');
  const [addons, setAddons] = useState([]);
  const [quantity, setQuantity] = useState(1);

  const unitPrice = useMemo(
    () => calculateUnitPrice(drink.price, { size, milk, sugar, addons }),
    [drink.price, size, milk, sugar, addons]
  );

  const toggleAddon = (label) => {
    setAddons((prev) =>
      prev.includes(label) ? prev.filter((item) => item !== label) : [...prev, label]
    );
  };

  const handleAddToCart = async () => {
    if (!drink.inStock) return;
    if (Platform.OS !== 'web') {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    addToCart(drink, { size, milk, sugar, addons }, quantity);
    navigation.navigate('MainTabs', { screen: 'Cart' });
  };

  const fav = isFavorite(drink._id);

  return (
    <SafeAreaView edges={['bottom']} style={[styles.container, { backgroundColor: theme.background }]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <View style={styles.imageContainer}>
          <Image source={{ uri: drink.image }} style={styles.heroImage} contentFit="cover" />
          <TouchableOpacity
            onPress={() => toggleFavorite(drink._id)}
            style={[styles.favBtn, { backgroundColor: theme.card }]}>
            <Ionicons
              name={fav ? 'heart' : 'heart-outline'}
              size={22}
              color={fav ? theme.danger : theme.muted}
            />
          </TouchableOpacity>
        </View>

        <View style={styles.content}>
          <View style={styles.titleRow}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.name, { color: theme.text }]}>{drink.name}</Text>
              <Text style={[styles.category, { color: theme.muted }]}>
                {drink.category} • ~{drink.prepTimeMinutes || 5} mins
              </Text>
            </View>
            <Text style={[styles.basePrice, { color: theme.accent }]}>Rs. {drink.price}</Text>
          </View>

          <Text style={[styles.description, { color: theme.muted }]}>
            {drink.description || 'Crafted fresh with signature roasted beans.'}
          </Text>

          <Text style={[styles.sectionTitle, { color: theme.text }]}>Size</Text>
          <View style={styles.optionsRow}>
            {SIZE_OPTIONS.map((opt) => {
              const active = size === opt.label;
              return (
                <TouchableOpacity
                  key={opt.label}
                  onPress={() => setSize(opt.label)}
                  style={[
                    styles.optionChip,
                    {
                      backgroundColor: active ? theme.tint : theme.card,
                      borderColor: active ? theme.tint : theme.border,
                    },
                  ]}>
                  <Text style={[styles.optionText, { color: active ? '#fff' : theme.text }]}>
                    {opt.label}
                    {opt.extra > 0 ? ` (+Rs.${opt.extra})` : ''}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={[styles.sectionTitle, { color: theme.text }]}>Milk</Text>
          <View style={styles.optionsRow}>
            {MILK_OPTIONS.map((opt) => {
              const active = milk === opt.label;
              return (
                <TouchableOpacity
                  key={opt.label}
                  onPress={() => setMilk(opt.label)}
                  style={[
                    styles.optionChip,
                    {
                      backgroundColor: active ? theme.tint : theme.card,
                      borderColor: active ? theme.tint : theme.border,
                    },
                  ]}>
                  <Text style={[styles.optionText, { color: active ? '#fff' : theme.text }]}>
                    {opt.label}
                    {opt.extra > 0 ? ` (+Rs.${opt.extra})` : ''}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={[styles.sectionTitle, { color: theme.text }]}>Sugar Level</Text>
          <View style={styles.optionsRow}>
            {SUGAR_LEVELS.map((lvl) => {
              const active = sugar === lvl;
              return (
                <TouchableOpacity
                  key={lvl}
                  onPress={() => setSugar(lvl)}
                  style={[
                    styles.optionChip,
                    {
                      backgroundColor: active ? theme.tint : theme.card,
                      borderColor: active ? theme.tint : theme.border,
                    },
                  ]}>
                  <Text style={[styles.optionText, { color: active ? '#fff' : theme.text }]}>
                    {lvl}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={[styles.sectionTitle, { color: theme.text }]}>Add-ons</Text>
          <View style={styles.optionsRow}>
            {ADDON_OPTIONS.map((opt) => {
              const active = addons.includes(opt.label);
              return (
                <TouchableOpacity
                  key={opt.label}
                  onPress={() => toggleAddon(opt.label)}
                  style={[
                    styles.optionChip,
                    {
                      backgroundColor: active ? theme.accentSoft : theme.card,
                      borderColor: active ? theme.accent : theme.border,
                    },
                  ]}>
                  <Text
                    style={[
                      styles.optionText,
                      { color: active ? theme.accent : theme.text },
                    ]}>
                    {opt.label} (+Rs.{opt.extra})
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </ScrollView>

      <View style={[styles.footer, { backgroundColor: theme.card, borderTopColor: theme.border }]}>
        <View style={[styles.qtyBox, { borderColor: theme.border }]}>
          <TouchableOpacity
            onPress={() => setQuantity((q) => Math.max(1, q - 1))}
            style={styles.qtyBtn}>
            <Ionicons name="remove" size={18} color={theme.text} />
          </TouchableOpacity>
          <Text style={[styles.qtyText, { color: theme.text }]}>{quantity}</Text>
          <TouchableOpacity onPress={() => setQuantity((q) => q + 1)} style={styles.qtyBtn}>
            <Ionicons name="add" size={18} color={theme.text} />
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          disabled={!drink.inStock}
          onPress={handleAddToCart}
          style={[
            styles.addBtn,
            { backgroundColor: drink.inStock ? theme.accent : theme.muted },
          ]}>
          <Text style={styles.addBtnText}>
            {drink.inStock ? `Add to Cart • Rs. ${unitPrice * quantity}` : 'Out of Stock'}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 24,
  },
  imageContainer: {
    position: 'relative',
    width: '100%',
    height: 250,
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  favBtn: {
    position: 'absolute',
    bottom: 14,
    right: 14,
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    padding: 16,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
  },
  name: {
    fontSize: 24,
    fontWeight: '800',
  },
  category: {
    fontSize: 13,
    marginTop: 4,
  },
  basePrice: {
    fontSize: 20,
    fontWeight: '800',
  },
  description: {
    fontSize: 14,
    lineHeight: 20,
    marginTop: 12,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    marginTop: 12,
    marginBottom: 8,
  },
  optionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  optionChip: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  optionText: {
    fontSize: 13,
    fontWeight: '600',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderTopWidth: 1,
    gap: 12,
  },
  qtyBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 6,
  },
  qtyBtn: {
    padding: 10,
  },
  qtyText: {
    fontSize: 16,
    fontWeight: '700',
    minWidth: 24,
    textAlign: 'center',
  },
  addBtn: {
    flex: 1,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  addBtnText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '700',
  },
});

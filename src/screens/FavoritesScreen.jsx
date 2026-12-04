import Ionicons from '@expo/vector-icons/Ionicons';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useMemo, useState } from 'react';
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { DrinkCard } from '../components/DrinkCard';
import { useFavorites } from '../context/FavoritesContext';
import { fetchMenu } from '../services/menuService';

export default function FavoritesScreen({ navigation }) {
  const scheme = useColorScheme() ?? 'light';
  const theme = Colors[scheme];
  const { favoriteIds, isFavorite, toggleFavorite } = useFavorites();
  const [menu, setMenu] = useState([]);

  useFocusEffect(
    useCallback(() => {
      fetchMenu()
        .then(setMenu)
        .catch(() => {});
    }, [])
  );

  const favoriteDrinks = useMemo(
    () => menu.filter((item) => favoriteIds.includes(item._id)),
    [menu, favoriteIds]
  );

  return (
    <SafeAreaView edges={['top']} style={[styles.container, { backgroundColor: theme.background }]}>
      <Text style={[styles.headerTitle, { color: theme.text }]}>Favorites & Barista</Text>

      <TouchableOpacity
        onPress={() => navigation.navigate('Barista')}
        style={[styles.baristaCard, { backgroundColor: theme.tint }]}>
        <View style={{ flex: 1 }}>
          <Text style={styles.baristaTitle}>Barista Order Queue</Text>
          <Text style={styles.baristaSub}>
            Manage live orders & test status updates end-to-end
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={22} color="#fff" />
      </TouchableOpacity>

      <FlatList
        data={favoriteDrinks}
        keyExtractor={(item) => item._id}
        numColumns={2}
        columnWrapperStyle={styles.columnWrapper}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <DrinkCard
            item={item}
            isFavorite={isFavorite(item._id)}
            onToggleFavorite={() => toggleFavorite(item._id)}
            onPress={() => navigation.navigate('DrinkDetail', { drink: item })}
          />
        )}
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Ionicons name="heart-outline" size={44} color={theme.muted} />
            <Text style={[styles.emptyText, { color: theme.muted }]}>
              Tap the heart icon on any drink to save it here.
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
  headerTitle: {
    fontSize: 24,
    fontWeight: '800',
    marginTop: 8,
    marginBottom: 12,
  },
  baristaCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    padding: 16,
    marginBottom: 16,
    gap: 12,
  },
  baristaTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '800',
  },
  baristaSub: {
    color: '#f5ebe0',
    fontSize: 12,
    marginTop: 2,
  },
  columnWrapper: {
    justifyContent: 'space-between',
  },
  emptyBox: {
    alignItems: 'center',
    paddingVertical: 48,
    gap: 10,
  },
  emptyText: {
    fontSize: 14,
    textAlign: 'center',
  },
});

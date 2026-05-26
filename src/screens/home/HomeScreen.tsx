import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, RefreshControl, Modal } from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { api } from '../../api/client';
import { Pet } from '../../models/types';
import PetCard from '../../components/PetCard';

export default function HomeScreen() {
  const navigation = useNavigation<any>();
  const [pets, setPets] = useState<Pet[]>([]);
  const [menuPet, setMenuPet] = useState<Pet | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const loadPets = useCallback(async () => {
    try {
      const list = await api.get<Pet[]>('/pets');
      setPets(list);
    } catch {}
  }, []);

  useFocusEffect(useCallback(() => { loadPets(); }, [loadPets]));

  const onRefresh = async () => {
    setRefreshing(true);
    await loadPets();
    setRefreshing(false);
  };

  const handleLongPress = (pet: Pet) => {
    setMenuPet(pet);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.header}>🐾 PetCircle</Text>
      {pets.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyIcon}>🐾</Text>
          <Text style={styles.emptyText}>No Pets Yet</Text>
          <Text style={styles.emptyHint}>Tap + to add your first pet</Text>
        </View>
      ) : (
        <FlatList
          data={pets}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <PetCard
              pet={item}
              onPress={() => navigation.navigate('PetDetail', { petId: item.id })}
              onLongPress={() => handleLongPress(item)}
            />
          )}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        />
      )}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('PetEdit')}
      >
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>

      {/* Long press menu */}
      <Modal visible={!!menuPet} transparent animationType="fade">
        <TouchableOpacity style={styles.menuOverlay} onPress={() => setMenuPet(null)} activeOpacity={1}>
          <View style={styles.menuSheet}>
            <Text style={styles.menuTitle}>{menuPet?.name}</Text>
            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => { setMenuPet(null); navigation.navigate('PetDetail', { petId: menuPet!.id }); }}
            >
              <Text style={styles.menuIcon}>📋</Text>
              <Text style={styles.menuLabel}>View Details</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => { setMenuPet(null); navigation.navigate('AddPartner', { pet: menuPet }); }}
            >
              <Text style={styles.menuIcon}>👥</Text>
              <Text style={styles.menuLabel}>Add Care Partner</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => { setMenuPet(null); navigation.navigate('Transfer', { pet: menuPet }); }}
            >
              <Text style={styles.menuIcon}>🔄</Text>
              <Text style={styles.menuLabel}>Change Owner</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.menuCancel} onPress={() => setMenuPet(null)}>
              <Text style={styles.menuCancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  header: { fontSize: 24, fontWeight: 'bold', padding: 16, paddingTop: 60, backgroundColor: '#fff' },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  emptyIcon: { fontSize: 64, marginBottom: 12 },
  emptyText: { fontSize: 20, color: '#333' },
  emptyHint: { fontSize: 14, color: '#999', marginTop: 8 },
  fab: { position: 'absolute', right: 24, bottom: 24, width: 56, height: 56, borderRadius: 28, backgroundColor: '#FF8A65', alignItems: 'center', justifyContent: 'center', elevation: 4 },
  fabText: { fontSize: 28, color: '#fff', lineHeight: 30 },
  // Long press menu
  menuOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  menuSheet: { backgroundColor: '#fff', borderTopLeftRadius: 16, borderTopRightRadius: 16, paddingBottom: 32 },
  menuTitle: { fontSize: 16, fontWeight: '600', color: '#333', textAlign: 'center', paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: '#f0f0f0' },
  menuItem: { flexDirection: 'row', alignItems: 'center', padding: 16, borderBottomWidth: 0.5, borderBottomColor: '#f0f0f0' },
  menuIcon: { fontSize: 22, marginRight: 14 },
  menuLabel: { fontSize: 16, color: '#333' },
  menuCancel: { padding: 16, alignItems: 'center', marginTop: 8 },
  menuCancelText: { fontSize: 16, color: '#999' },
});

import React, { useState, useEffect } from 'react';
import {
  View, Text, FlatList, Image, TouchableOpacity,
  StyleSheet, ActivityIndicator,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { api } from '../../api/client';

interface StorePet {
  id: number;
  name: string;
  species: string;
  breed: string;
  avatar_url: string;
  price: number;
  sale_status: string;
}

export default function SellerStoreScreen() {
  const navigation = useNavigation<any>();
  const [pets, setPets] = useState<StorePet[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const data = await api.get<StorePet[]>('/seller/store');
        setPets(data);
      } catch {}
      setLoading(false);
    })();
  }, []);

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#FF8A65" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={pets}
        keyExtractor={(item) => item.id.toString()}
        ListEmptyComponent={
          <Text style={styles.empty}>No pets for sale</Text>
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            onPress={() => navigation.navigate('Home', {
              screen: 'PetDetail',
              params: { petId: item.id },
            })}
          >
            {item.avatar_url ? (
              <Image source={{ uri: item.avatar_url }} style={styles.avatar} />
            ) : (
              <View style={[styles.avatar, styles.avatarPlaceholder]}>
                <Text style={{ fontSize: 20 }}>🐾</Text>
              </View>
            )}
            <View style={styles.info}>
              <Text style={styles.name}>{item.name}</Text>
              <Text style={styles.breed}>
                {[item.species, item.breed].filter(Boolean).join(' · ')}
              </Text>
            </View>
            <View style={styles.priceBox}>
              <Text style={styles.price}>¥{item.price}</Text>
              <Text style={styles.status}>{item.sale_status}</Text>
            </View>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  empty: { textAlign: 'center', color: '#999', fontSize: 14, marginTop: 40 },
  card: { flexDirection: 'row', alignItems: 'center', padding: 14, backgroundColor: '#fff', marginTop: 8, marginHorizontal: 12, borderRadius: 12 },
  avatar: { width: 52, height: 52, borderRadius: 26, backgroundColor: '#eee' },
  avatarPlaceholder: { alignItems: 'center', justifyContent: 'center' },
  info: { flex: 1, marginLeft: 12 },
  name: { fontSize: 17, fontWeight: '600', color: '#333' },
  breed: { fontSize: 13, color: '#999', marginTop: 2 },
  priceBox: { alignItems: 'flex-end' },
  price: { fontSize: 18, fontWeight: 'bold', color: '#FF8A65' },
  status: { fontSize: 11, color: '#999', marginTop: 2 },
});

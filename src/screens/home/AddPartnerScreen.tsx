import React from 'react';
import { View, Text, StyleSheet, Alert } from 'react-native';
import { api } from '../../api/client';
import FriendPicker, { FriendItem } from '../../components/FriendPicker';

export default function AddPartnerScreen({ route, navigation }: any) {
  const pet = route.params?.pet;

  const handleSelect = (friend: FriendItem) => {
    Alert.alert(
      'Add Care Partner',
      `Add ${friend.user.nickname} as a care partner for "${pet.name}"?\n\nThey can add new content but cannot edit existing records.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Add',
          onPress: async () => {
            try {
              await api.post(`/pets/${pet.id}/collaborators`, {
                userId: friend.user.id,
                role: 'FAMILY',
              });
              Alert.alert('Done', `${friend.user.nickname} is now a care partner.`);
              navigation.goBack();
            } catch {
              Alert.alert('Error', 'Failed to add partner.');
            }
          },
        },
      ],
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.hint}>Select a friend to help care for "{pet.name}"</Text>
      <FriendPicker onSelect={handleSelect} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  hint: { padding: 16, fontSize: 14, color: '#666', textAlign: 'center' },
});

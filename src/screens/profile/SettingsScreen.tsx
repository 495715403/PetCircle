import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../api/client';

const VERSION = '1.0.0';

export default function SettingsScreen() {
  const navigation = useNavigation<any>();
  const { logout } = useAuth();

  const clearCache = () => {
    Alert.alert('Clear Cache', 'This will log you out.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Clear', style: 'destructive', onPress: logout },
    ]);
  };

  const deleteAccount = () => {
    Alert.alert(
      'Delete Account',
      'This will permanently delete your account and anonymize your data. This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete', style: 'destructive',
          onPress: () => {
            Alert.alert('Confirm', 'Are you absolutely sure?', [
              { text: 'Cancel', style: 'cancel' },
              {
                text: 'Delete Forever', style: 'destructive',
                onPress: async () => {
                  try {
                    await api.del('/users/me');
                    await logout();
                  } catch {
                    Alert.alert('Error', 'Failed to delete account.');
                  }
                },
              },
            ]);
          },
        },
      ],
    );
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.group}>
        <View style={styles.row}>
          <Text style={styles.label}>Version</Text>
          <Text style={styles.value}>{VERSION}</Text>
        </View>
      </View>

      <View style={styles.group}>
        <TouchableOpacity style={styles.row} onPress={() => navigation.navigate('Legal')}>
          <Text style={styles.label}>Privacy & Terms</Text>
          <Text style={styles.arrow}>›</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.row} onPress={clearCache}>
          <Text style={[styles.label, { color: '#e53935' }]}>Clear Cache</Text>
          <Text style={styles.arrow}>›</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.group}>
        <TouchableOpacity style={styles.row} onPress={deleteAccount}>
          <Text style={[styles.label, { color: '#e53935' }]}>Delete Account</Text>
          <Text style={styles.arrow}>›</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  group: { backgroundColor: '#fff', marginTop: 12, borderRadius: 12, marginHorizontal: 16, overflow: 'hidden' },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, borderBottomWidth: 0.5, borderBottomColor: '#f0f0f0' },
  label: { fontSize: 16, color: '#333' },
  value: { fontSize: 14, color: '#999' },
  arrow: { fontSize: 20, color: '#ccc' },
});

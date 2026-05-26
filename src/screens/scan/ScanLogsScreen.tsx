import React, { useState, useEffect } from 'react';
import {
  View, Text, FlatList, StyleSheet, ActivityIndicator,
} from 'react-native';
import { api } from '../../api/client';

interface ScanLog {
  id: number;
  scene: string;
  scanTime: string;
  petName?: string;
  petId?: number;
}

export default function ScanLogsScreen() {
  const [logs, setLogs] = useState<ScanLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const data = await api.get<ScanLog[]>('/pets/scan-logs/my');
        setLogs(data);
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
        data={logs}
        keyExtractor={(item) => item.id.toString()}
        ListEmptyComponent={
          <Text style={styles.empty}>No scan history</Text>
        }
        renderItem={({ item }) => (
          <View style={styles.row}>
            <Text style={styles.icon}>📷</Text>
            <View style={styles.info}>
              <Text style={styles.petName}>{item.petName || `Scene: ${item.scene}`}</Text>
              <Text style={styles.time}>{item.scanTime?.slice(0, 10)}</Text>
            </View>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  empty: { textAlign: 'center', color: '#999', fontSize: 14, marginTop: 40 },
  row: { flexDirection: 'row', alignItems: 'center', padding: 16, backgroundColor: '#fff', marginTop: 1 },
  icon: { fontSize: 24, marginRight: 12 },
  info: { flex: 1 },
  petName: { fontSize: 15, color: '#333' },
  time: { fontSize: 12, color: '#999', marginTop: 2 },
});

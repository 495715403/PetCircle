import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, StyleSheet, ActivityIndicator, TouchableOpacity, Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { api } from '../../api/client';

interface SellerStats {
  totalPets: number;
  forSaleCount: number;
  soldCount: number;
  inquiryCount: number;
  unreadCount: number;
}

export default function SellerDashboardScreen() {
  const navigation = useNavigation<any>();
  const [stats, setStats] = useState<SellerStats | null>(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const data = await api.get<SellerStats>('/seller/dashboard');
      setStats(data);
    } catch {}
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const handleCertify = () => {
    Alert.alert('Seller Certification', 'Apply for seller certification?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Apply', onPress: async () => {
          try {
            await api.post('/seller/certify');
            Alert.alert('Success', 'Certification submitted!');
            load();
          } catch { Alert.alert('Error', 'Failed to certify.'); }
        },
      },
    ]);
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#FF8A65" />
      </View>
    );
  }

  if (!stats) {
    return (
      <View style={styles.centered}>
        <Text style={styles.emptyText}>Not a seller yet</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scroll}>
      {/* Stats grid */}
      <View style={styles.grid}>
        <StatCard label="Total Pets" value={stats.totalPets} color="#FF8A65" />
        <StatCard label="For Sale" value={stats.forSaleCount} color="#4FC3F7" />
        <StatCard label="Sold" value={stats.soldCount} color="#81C784" />
        <StatCard label="Inquiries" value={`${stats.inquiryCount}` + (stats.unreadCount ? ` (${stats.unreadCount} new)` : '')} color="#FFB74D" />
      </View>

      {/* Quick links */}
      <TouchableOpacity style={styles.link} onPress={() => navigation.navigate('SellerStore')}>
        <Text>🏪</Text>
        <Text style={styles.linkText}>My Shop</Text>
        <Text style={styles.arrow}>›</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.link} onPress={() => navigation.navigate('SellerInquiries')}>
        <Text>💬</Text>
        <Text style={styles.linkText}>Inquiries</Text>
        <Text style={styles.arrow}>›</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.link} onPress={handleCertify}>
        <Text>✅</Text>
        <Text style={styles.linkText}>Seller Certification</Text>
        <Text style={styles.arrow}>›</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

function StatCard({ label, value, color }: { label: string; value: number | string; color: string }) {
  return (
    <View style={[styles.statCard, { borderTopColor: color }]}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  scroll: { padding: 16, paddingBottom: 32 },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  emptyText: { fontSize: 16, color: '#999' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  statCard: {
    width: '47%', backgroundColor: '#fff', padding: 20, borderRadius: 12,
    borderTopWidth: 3, alignItems: 'center',
  },
  statValue: { fontSize: 28, fontWeight: 'bold', color: '#333' },
  statLabel: { fontSize: 13, color: '#999', marginTop: 4 },
  link: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff',
    marginTop: 12, padding: 16, borderRadius: 12, gap: 12,
  },
  linkText: { flex: 1, fontSize: 16, color: '#333' },
  arrow: { fontSize: 22, color: '#ccc' },
});

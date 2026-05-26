import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, Image, TouchableOpacity,
  StyleSheet, Alert, Modal, Share, Dimensions,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../api/client';

const SCREEN_W = Dimensions.get('window').width;

export default function ProfileScreen() {
  const { user, logout } = useAuth();
  const navigation = useNavigation<any>();
  const [qrCode, setQrCode] = useState<string | null>(null);
  const [qrVisible, setQrVisible] = useState(false);

  useEffect(() => {
    api.get<{ qrcode_url: string }>('/users/me/qrcode')
      .then(d => setQrCode(d.qrcode_url))
      .catch(() => {});
  }, []);

  const handleSaveQr = async () => {
    try {
      await Share.share({ message: 'My PetCircle QR Code', url: qrCode || '' });
    } catch {}
  };

  const handleLogout = () => {
    Alert.alert('Log Out', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Log Out', style: 'destructive', onPress: logout },
    ]);
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerRow}>
          {user?.avatarUrl ? (
            <Image source={{ uri: user.avatarUrl }} style={styles.avatar} />
          ) : (
            <View style={[styles.avatar, styles.avatarPlaceholder]}>
              <Text style={styles.avatarEmoji}>🐾</Text>
            </View>
          )}
          <View style={styles.headerInfo}>
            <Text style={styles.name}>{user?.nickname || 'Pet Lover'}</Text>
            <TouchableOpacity onPress={() => navigation.navigate('ProfileEdit')}>
              <Text style={styles.editHint}>View Profile ›</Text>
            </TouchableOpacity>
          </View>
          {qrCode && (
            <TouchableOpacity onPress={() => setQrVisible(true)}>
              <Image source={{ uri: qrCode }} style={styles.qrMini} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* QR Modal */}
      <Modal visible={qrVisible} animationType="fade" transparent>
        <View style={styles.qrModalBg}>
          <TouchableOpacity style={styles.qrModalClose} onPress={() => setQrVisible(false)}>
            <Text style={styles.qrModalCloseText}>✕</Text>
          </TouchableOpacity>
          {qrCode && (
            <Image source={{ uri: qrCode }} style={styles.qrLarge} resizeMode="contain" />
          )}
          <TouchableOpacity style={styles.qrSaveBtn} onPress={handleSaveQr}>
            <Text style={styles.qrSaveText}>Save QR Code</Text>
          </TouchableOpacity>
        </View>
      </Modal>

      <View style={styles.menuGroup}>
        <MenuItem icon="👥" label="Friends" onPress={() => navigation.navigate('FriendsList')} />
        <MenuItem icon="📱" label="My QR Code" onPress={() => navigation.navigate('QRCode')} />
        <MenuItem icon="📊" label="Scan Logs" onPress={() => navigation.navigate('ScanLogs')} />
        <MenuItem icon="📂" label="Pet Archives" onPress={() => navigation.navigate('PetArchive')} />
      </View>

      {user?.isSeller && (
        <View style={styles.menuGroup}>
          <MenuItem icon="🏪" label="Seller Dashboard" onPress={() => navigation.navigate('SellerDashboard')} />
        </View>
      )}

      <View style={styles.menuGroup}>
        <MenuItem icon="⚙️" label="Settings" onPress={() => navigation.navigate('Settings')} />
        <MenuItem icon="💬" label="Feedback" onPress={() => navigation.navigate('Feedback')} />
      </View>

      <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
        <Text style={styles.logoutText}>Log Out</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

function MenuItem({ icon, label, onPress }: { icon: string; label: string; onPress: () => void }) {
  return (
    <TouchableOpacity style={styles.menuItem} onPress={onPress}>
      <Text style={styles.menuIcon}>{icon}</Text>
      <Text style={styles.menuLabel}>{label}</Text>
      <Text style={styles.arrow}>›</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  header: { marginTop: 80, marginHorizontal: 16, paddingVertical: 20, paddingHorizontal: 16, backgroundColor: '#fff', borderRadius: 12 },
  headerRow: { flexDirection: 'row', alignItems: 'center' },
  headerInfo: { flex: 1, marginLeft: 14 },
  avatar: { width: 64, height: 64, borderRadius: 32, backgroundColor: '#eee' },
  avatarPlaceholder: { alignItems: 'center', justifyContent: 'center' },
  avatarEmoji: { fontSize: 28 },
  qrMini: { width: 46, height: 46, borderRadius: 6, backgroundColor: '#f5f5f5', padding: 3 },
  name: { fontSize: 20, fontWeight: 'bold', color: '#333' },
  // QR Modal
  qrModalBg: { flex: 1, backgroundColor: '#000', alignItems: 'center', justifyContent: 'center', padding: 40 },
  qrModalClose: { position: 'absolute', top: 50, right: 16, zIndex: 10, width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' },
  qrModalCloseText: { color: '#fff', fontSize: 18, lineHeight: 22 },
  qrLarge: { width: SCREEN_W - 80, height: SCREEN_W - 80 },
  qrSaveBtn: { marginTop: 30, paddingVertical: 14, paddingHorizontal: 40, backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: 12, borderWidth: 1, borderColor: 'rgba(255,255,255,0.3)' },
  qrSaveText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  editHint: { fontSize: 14, color: '#FF8A65', marginTop: 4 },
  menuGroup: { backgroundColor: '#fff', marginTop: 12, borderRadius: 12, marginHorizontal: 16, overflow: 'hidden' },
  menuItem: { flexDirection: 'row', alignItems: 'center', padding: 16, borderBottomWidth: 0.5, borderBottomColor: '#f0f0f0' },
  menuIcon: { fontSize: 20, marginRight: 12 },
  menuLabel: { flex: 1, fontSize: 16, color: '#333' },
  arrow: { fontSize: 20, color: '#ccc' },
  logoutBtn: { margin: 16, padding: 16, borderRadius: 12, backgroundColor: '#fff', alignItems: 'center' },
  logoutText: { fontSize: 16, color: '#e53935' },
});

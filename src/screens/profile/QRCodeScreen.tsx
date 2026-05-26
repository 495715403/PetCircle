import React, { useState, useEffect } from 'react';
import {
  View, Text, Image, StyleSheet, ActivityIndicator,
  TouchableOpacity, Modal, Dimensions, Share,
} from 'react-native';
import { api } from '../../api/client';

const SCREEN_W = Dimensions.get('window').width;

export default function QRCodeScreen() {
  const [qrcodeUrl, setQrcodeUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [fullscreen, setFullscreen] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const data = await api.get<{ qrcode_url: string }>('/users/me/qrcode');
        setQrcodeUrl(data.qrcode_url);
      } catch {}
      setLoading(false);
    })();
  }, []);

  const handleSave = async () => {
    try {
      await Share.share({
        message: 'My PetCircle QR Code',
        url: qrcodeUrl || '',
      });
    } catch {}
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#FF8A65" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>My QR Code</Text>
        <Text style={styles.hint}>Tap to enlarge · Scan to add friend</Text>
        {qrcodeUrl ? (
          <TouchableOpacity onPress={() => setFullscreen(true)}>
            <Image source={{ uri: qrcodeUrl }} style={styles.qr} />
          </TouchableOpacity>
        ) : (
          <View style={[styles.qr, styles.qrPlaceholder]}>
            <Text style={{ fontSize: 40 }}>📷</Text>
            <Text style={{ color: '#999', marginTop: 8 }}>Failed to load</Text>
          </View>
        )}
      </View>

      {qrcodeUrl && (
        <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
          <Text style={styles.saveText}>Share QR Code</Text>
        </TouchableOpacity>
      )}

      {/* Fullscreen modal */}
      <Modal visible={fullscreen} animationType="fade" transparent>
        <View style={styles.fsBg}>
          <TouchableOpacity style={styles.fsClose} onPress={() => setFullscreen(false)}>
            <Text style={styles.fsCloseText}>✕</Text>
          </TouchableOpacity>
          {qrcodeUrl && (
            <Image source={{ uri: qrcodeUrl }} style={styles.fsQr} resizeMode="contain" />
          )}
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5', padding: 24 },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  card: { backgroundColor: '#fff', borderRadius: 16, padding: 24, alignItems: 'center' },
  title: { fontSize: 20, fontWeight: '600', color: '#333' },
  hint: { fontSize: 13, color: '#999', marginTop: 6, marginBottom: 20 },
  qr: { width: 250, height: 250, borderRadius: 12 },
  qrPlaceholder: { backgroundColor: '#eee', alignItems: 'center', justifyContent: 'center' },
  saveBtn: { marginTop: 20, paddingVertical: 14, backgroundColor: '#FF8A65', borderRadius: 12, alignItems: 'center', marginHorizontal: 24 },
  saveText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  fsBg: { flex: 1, backgroundColor: '#000', alignItems: 'center', justifyContent: 'center' },
  fsClose: { position: 'absolute', top: 50, right: 20, zIndex: 10, padding: 8 },
  fsCloseText: { color: '#fff', fontSize: 28 },
  fsQr: { width: SCREEN_W - 40, height: SCREEN_W - 40 },
});

import React, { useState, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { api } from '../../api/client';

export default function ScanScreen() {
  const navigation = useNavigation<any>();
  const [scanning, setScanning] = useState(false);

  const handleScan = async (scene: string) => {
    if (scanning) return;
    setScanning(true);
    try {
      // 根据 scene 前缀判断类型
      if (scene.startsWith('user_')) {
        const result = await api.get<any>(`/qrcode/user/${scene}`);
        navigation.navigate('ScanResult', { type: 'user', data: result });
      } else if (scene.startsWith('pet_')) {
        const result = await api.get<any>(`/qrcode/${scene}`);
        navigation.navigate('ScanResult', { type: 'pet', data: result });
      } else {
        Alert.alert('Invalid Code', 'This QR code is not recognized.');
      }
    } catch {
      Alert.alert('Error', 'Failed to scan QR code.');
    }
    setScanning(false);
  };

  return (
    <View style={styles.container}>
      {/* Camera placeholder — 真实设备使用 CameraView */}
      <View style={styles.camera}>
        <Text style={styles.cameraIcon}>📷</Text>
        <Text style={styles.cameraHint}>
          Scan QR codes on device
        </Text>
        <Text style={styles.cameraSub}>
          Camera not available in web preview.{'\n'}
          Use a physical device with Expo Go.
        </Text>
      </View>

      {/* Manual input fallback */}
      <View style={styles.manual}>
        <Text style={styles.manualTitle}>Manual Input</Text>
        <Text style={styles.manualHint}>
          Enter a QR scene code manually for testing
        </Text>
        <TouchableOpacity
          style={styles.testBtn}
          onPress={() => handleScan('pet_18_Gq70uA')}
        >
          <Text style={styles.testBtnText}>Test: Scan Pet QR</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.testBtn, styles.testBtnUser]}
          onPress={() => handleScan('user_1_abc123')}
        >
          <Text style={styles.testBtnText}>Test: Scan User QR</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  camera: {
    flex: 1, alignItems: 'center', justifyContent: 'center',
    backgroundColor: '#1a1a2e', padding: 24,
  },
  cameraIcon: { fontSize: 64, marginBottom: 16 },
  cameraHint: { fontSize: 18, color: '#fff', fontWeight: '600' },
  cameraSub: { fontSize: 13, color: '#888', textAlign: 'center', marginTop: 8, lineHeight: 20 },
  manual: {
    padding: 24, backgroundColor: '#fff',
    borderTopLeftRadius: 20, borderTopRightRadius: 20,
  },
  manualTitle: { fontSize: 18, fontWeight: '600', color: '#333', marginBottom: 8 },
  manualHint: { fontSize: 13, color: '#999', marginBottom: 16 },
  testBtn: {
    paddingVertical: 14, backgroundColor: '#FF8A65', borderRadius: 12,
    alignItems: 'center', marginBottom: 10,
  },
  testBtnUser: { backgroundColor: '#4FC3F7' },
  testBtnText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});

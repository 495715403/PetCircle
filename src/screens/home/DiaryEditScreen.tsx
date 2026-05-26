import React, { useState, useEffect } from 'react';
import {
  View, Text, TextInput, ScrollView, TouchableOpacity,
  Image, StyleSheet, Alert, ActivityIndicator, Switch,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { api } from '../../api/client';
import DatePicker from '../../components/DatePicker';

const MOODS = ['😊', '😢', '😍', '😎', '🤒', '😡'];
const HEALTH_TYPES = [
  { key: 'WEIGHT', label: 'Weight', icon: '⚖️', unit: 'kg', hasValue: true },
  { key: 'HEIGHT', label: 'Height', icon: '📏', unit: 'cm', hasValue: true },
  { key: 'DEWORMING', label: 'Deworming', icon: '💊', unit: '', hasValue: false, isYesNo: true },
  { key: 'VACCINE', label: 'Vaccine', icon: '💉', unit: '', hasValue: false, hasImages: true },
  { key: 'MEDICAL', label: 'Medical', icon: '🏥', unit: '', hasValue: false, hasImages: true },
  { key: 'OTHER', label: 'Other', icon: '📋', unit: '', hasValue: false },
];

export default function DiaryEditScreen({ route, navigation }: any) {
  const { petId, diary } = route.params || {};
  const isEdit = !!diary;

  // Diary fields
  const [content, setContent] = useState(diary?.content || '');
  const [mood, setMood] = useState(diary?.mood || '');
  const [isPrivate, setIsPrivate] = useState(!!diary?.is_private);
  const [date, setDate] = useState(diary?.diary_date || todayStr());
  const [images, setImages] = useState<string[]>(diary?.images || []);
  const [saving, setSaving] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);

  // Health entries
  const [healthExpanded, setHealthExpanded] = useState<Record<string, boolean>>({});
  const [healthData, setHealthData] = useState<Record<string, any>>({
    WEIGHT: { value: '', note: '' },
    HEIGHT: { value: '', note: '' },
    DEWORMING: { isYes: false, note: '' },
    VACCINE: { note: '', images: [] as string[] },
    MEDICAL: { note: '', images: [] as string[] },
    OTHER: { note: '' },
  });

  // 编辑时加载已有健康记录
  useEffect(() => {
    if (!isEdit || !diary?.diary_date) return;
    (async () => {
      try {
        const records = await api.get<any[]>(`/pets/${petId}/health/bydate`, { date: diary.diary_date });
        if (!records || !records.length) return;
        const data: Record<string, any> = {};
        for (const r of records) {
          if (r.record_type === 'WEIGHT' || r.record_type === 'HEIGHT') {
            data[r.record_type] = { value: String(r.value), note: r.note || '', images: r.images || [] };
          } else if (r.record_type === 'DEWORMING') {
            data[r.record_type] = { isYes: r.value === 1, note: r.note || '', images: r.images || [] };
          } else {
            data[r.record_type] = { isYes: false, note: r.note || '', images: r.images || [] };
          }
        }
        setHealthData((prev: any) => ({ ...prev, ...data }));
      } catch {}
    })();
  }, [isEdit, diary?.diary_date, petId]);

  const toggleExpand = (key: string) => {
    setHealthExpanded(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const updateHealth = (key: string, field: string, value: any) => {
    setHealthData((prev: any) => ({
      ...prev,
      [key]: { ...prev[key], [field]: value },
    }));
  };

  const pickHealthImages = async (key: string) => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) return;
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'], quality: 0.8, allowsMultipleSelection: true,
    });
    if (!result.canceled) {
      const uris = result.assets.map(a => a.uri);
      setHealthData((prev: any) => ({
        ...prev,
        [key]: { ...prev[key], images: [...(prev[key].images || []), ...uris] },
      }));
    }
  };

  const pickImages = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) return;
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'], quality: 0.8, allowsMultipleSelection: true,
    });
    if (!result.canceled) {
      const uris = result.assets.map(a => a.uri);
      setImages(prev => [...prev, ...uris]);
    }
  };

  const handleSave = async () => {
    // 允许只写健康数据或只传图片，不强制填写内容
    setSaving(true);
    try {
      // Save diary
      const diaryPayload = {
        content: content.trim(),
        mood: mood || undefined,
        is_private: isPrivate,
        diary_date: date,
        images: images.length > 0 ? images : undefined,
      };
      if (isEdit) {
        await api.put(`/pets/${petId}/diaries/${diary.id}`, diaryPayload);
      } else {
        await api.post(`/pets/${petId}/diaries`, diaryPayload);
      }

      // Build health payloads
      const healthPayloads: any[] = [];
      for (const h of HEALTH_TYPES) {
        const d = healthData[h.key];
        // 有数据才纳入提交
        const hasData = d.value || d.note || (d.images && d.images.length > 0) || d.isYes;
        if (!hasData) continue;

        if (h.key === 'WEIGHT' || h.key === 'HEIGHT') {
          if (d.value) {
            healthPayloads.push({
              record_type: h.key, value: parseFloat(d.value),
              unit: h.unit, note: d.note || '',
              record_date: date, images: [],
            });
          }
        } else if (h.key === 'DEWORMING') {
          healthPayloads.push({
            record_type: 'DEWORMING', value: d.isYes ? 1 : 0,
            unit: '次', note: d.note || '',
            record_date: date, images: [],
          });
        } else {
          if (d.note || (d.images && d.images.length > 0)) {
            healthPayloads.push({
              record_type: h.key, value: 0,
              unit: '', note: d.note || '',
              record_date: date, images: d.images || [],
            });
          }
        }
      }

      // 编辑模式：先删除旧日期的健康记录，再创建新的
      if (isEdit && diary.diary_date) {
        try {
          const oldRecords = await api.get<any[]>(`/pets/${petId}/health/bydate`, { date: diary.diary_date });
          if (oldRecords && oldRecords.length > 0) {
            await Promise.all(oldRecords.map((r: any) =>
              api.del(`/pets/${petId}/health/${r.id}`).catch(() => {})
            ));
          }
        } catch {}
      }

      if (healthPayloads.length > 0) {
        await api.post(`/pets/${petId}/health/batch`, { records: healthPayloads });
      }

      navigation.goBack();
    } catch {
      Alert.alert('Error', 'Failed to save diary.');
    }
    setSaving(false);
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Content */}
        <Text style={styles.label}>Diary Entry</Text>
        <TextInput
          style={[styles.input, styles.multiline]}
          value={content}
          onChangeText={setContent}
          placeholder="How's your pet today?"
          multiline
        />

        {/* Mood */}
        <Text style={styles.label}>Mood</Text>
        <View style={styles.moodRow}>
          {MOODS.map((m) => (
            <TouchableOpacity
              key={m}
              style={[styles.moodBtn, mood === m && styles.moodActive]}
              onPress={() => setMood(mood === m ? '' : m)}
            >
              <Text style={styles.moodText}>{m}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Date */}
        <Text style={styles.label}>Date</Text>
        <TouchableOpacity
          style={[styles.input, styles.dateInput]}
          onPress={() => setShowDatePicker(true)}
        >
          <Text style={styles.dateText}>{date}</Text>
        </TouchableOpacity>
        <DatePicker
          visible={showDatePicker}
          value={date}
          onConfirm={(d) => { setDate(d); setShowDatePicker(false); }}
          onCancel={() => setShowDatePicker(false)}
        />

        {/* Images */}
        <Text style={styles.label}>Photos</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.photoRow}>
          {images.map((uri, i) => (
            <Image key={i} source={{ uri }} style={styles.photo} />
          ))}
          <TouchableOpacity style={styles.addPhoto} onPress={pickImages}>
            <Text style={styles.addPhotoText}>+</Text>
          </TouchableOpacity>
        </ScrollView>

        {/* Private toggle */}
        <View style={styles.switchRow}>
          <View>
            <Text style={styles.switchLabel}>Private</Text>
            <Text style={styles.switchHint}>Make the above info private</Text>
          </View>
          <Switch
            value={isPrivate}
            onValueChange={setIsPrivate}
            trackColor={{ false: '#eee', true: '#FF8A65' }}
            thumbColor="#fff"
          />
        </View>

        {/* Health data - collapsible sections */}
        <Text style={styles.sectionHeader}>Health Data</Text>
        {HEALTH_TYPES.map((h) => {
          const d = healthData[h.key];
          const expanded = healthExpanded[h.key];

          return (
            <View key={h.key} style={styles.healthSection}>
              <TouchableOpacity
                style={styles.healthHeader}
                onPress={() => toggleExpand(h.key)}
              >
                <Text style={styles.healthTitle}>
                  {h.icon}  {h.label}
                </Text>
                <Text style={styles.expandArrow}>{expanded ? '▾' : '▸'}</Text>
              </TouchableOpacity>

              {expanded && (
                <View style={styles.healthBody}>
                  {h.hasValue && (
                    <View style={styles.valueRow}>
                      <TextInput
                        style={[styles.input, styles.valueInput]}
                        value={d.value}
                        onChangeText={(v) => updateHealth(h.key, 'value', v)}
                        placeholder={`Value (${h.unit})`}
                        keyboardType="decimal-pad"
                      />
                      <Text style={styles.unitText}>{h.unit}</Text>
                    </View>
                  )}
                  {h.isYesNo && (
                    <View style={styles.yesNoRow}>
                      <TouchableOpacity
                        style={[styles.yesNoBtn, d.isYes && styles.yesNoActive]}
                        onPress={() => updateHealth(h.key, 'isYes', true)}
                      >
                        <Text style={[styles.yesNoText, d.isYes && styles.yesNoTextActive]}>Yes</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[styles.yesNoBtn, !d.isYes && styles.yesNoActive]}
                        onPress={() => updateHealth(h.key, 'isYes', false)}
                      >
                        <Text style={[styles.yesNoText, !d.isYes && styles.yesNoTextActive]}>No</Text>
                      </TouchableOpacity>
                    </View>
                  )}
                  <TextInput
                    style={[styles.input, styles.noteInput]}
                    value={d.note}
                    onChangeText={(v) => updateHealth(h.key, 'note', v)}
                    placeholder="Notes..."
                    multiline
                  />
                  {h.hasImages && (
                    <View style={{ marginTop: 8 }}>
                      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.healthPhotoRow}>
                        {(d.images || []).map((uri: string, i: number) => (
                          <Image key={i} source={{ uri }} style={styles.healthPhoto} />
                        ))}
                        <TouchableOpacity style={styles.addHealthPhoto} onPress={() => pickHealthImages(h.key)}>
                          <Text style={styles.addHealthPhotoText}>+</Text>
                        </TouchableOpacity>
                      </ScrollView>
                    </View>
                  )}
                </View>
              )}
            </View>
          );
        })}
      </ScrollView>

      {/* Save */}
      <View style={styles.bottomBar}>
        <TouchableOpacity style={styles.saveBtn} onPress={handleSave} disabled={saving}>
          {saving ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.saveBtnText}>Save Diary</Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

function todayStr() {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  scroll: { padding: 16, paddingBottom: 24 },
  label: { fontSize: 14, fontWeight: '600', color: '#333', marginTop: 16, marginBottom: 6 },
  input: { backgroundColor: '#fff', padding: 12, borderRadius: 10, fontSize: 16, borderWidth: 1, borderColor: '#e0e0e0' },
  multiline: { minHeight: 100, textAlignVertical: 'top' },
  // Mood
  moodRow: { flexDirection: 'row', gap: 10 },
  moodBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#eee', alignItems: 'center', justifyContent: 'center' },
  moodActive: { backgroundColor: '#FF8A65' },
  moodText: { fontSize: 22 },
  // Switch
  switchRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 16 },
  switchLabel: { fontSize: 14, fontWeight: '600', color: '#333' },
  switchHint: { fontSize: 12, color: '#999', marginTop: 2 },
  // Photos
  photoRow: { flexDirection: 'row', gap: 8, marginTop: 4 },
  photo: { width: 80, height: 80, borderRadius: 8, backgroundColor: '#eee' },
  addPhoto: { width: 80, height: 80, borderRadius: 8, borderWidth: 2, borderColor: '#FF8A65', borderStyle: 'dashed', alignItems: 'center', justifyContent: 'center' },
  addPhotoText: { fontSize: 28, color: '#FF8A65' },
  // Health sections
  sectionHeader: { fontSize: 18, fontWeight: '600', color: '#333', marginTop: 24, marginBottom: 8 },
  healthSection: { backgroundColor: '#fff', borderRadius: 12, marginTop: 8, overflow: 'hidden' },
  healthHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 14 },
  healthTitle: { fontSize: 15, fontWeight: '600', color: '#333' },
  expandArrow: { fontSize: 14, color: '#999', marginRight: 4 },
  healthBody: { paddingHorizontal: 14, paddingBottom: 14 },
  valueRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 },
  valueInput: { flex: 1 },
  unitText: { fontSize: 14, color: '#999', width: 30 },
  yesNoRow: { flexDirection: 'row', gap: 8, marginTop: 4, marginBottom: 8 },
  yesNoBtn: { paddingVertical: 8, paddingHorizontal: 20, borderRadius: 8, backgroundColor: '#eee' },
  yesNoActive: { backgroundColor: '#FF8A65' },
  yesNoText: { fontSize: 14, color: '#666' },
  yesNoTextActive: { color: '#fff' },
  noteInput: { minHeight: 60, textAlignVertical: 'top', marginTop: 4 },
  healthPhotoRow: { flexDirection: 'row', gap: 6 },
  healthPhoto: { width: 60, height: 60, borderRadius: 6, backgroundColor: '#eee' },
  addHealthPhoto: { width: 60, height: 60, borderRadius: 6, borderWidth: 2, borderColor: '#FF8A65', borderStyle: 'dashed', alignItems: 'center', justifyContent: 'center' },
  addHealthPhotoText: { fontSize: 22, color: '#FF8A65' },
  // Bottom bar
  bottomBar: { padding: 16, backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: '#eee' },
  saveBtn: { paddingVertical: 14, backgroundColor: '#FF8A65', borderRadius: 12, alignItems: 'center' },
  saveBtnText: { color: '#fff', fontSize: 18, fontWeight: '600' },
  dateInput: { justifyContent: 'center' },
  dateText: { fontSize: 16, color: '#333' },
});

import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, Image,
  StyleSheet, ActivityIndicator, Dimensions, Modal, Alert,
} from 'react-native';
import { api } from '../../api/client';
import { HealthSummary, HealthRecord } from '../../models/types';

type ViewMode = 'dashboard' | 'trend' | 'timeline';

const SCREEN_W = Dimensions.get('window').width;
const BAR_MAX_H = 140;

export default function HealthDashboardScreen({ route }: any) {
  const { petId } = route.params;
  const [mode, setMode] = useState<ViewMode>('dashboard');
  const [summary, setSummary] = useState<HealthSummary | null>(null);
  const [allRecords, setAllRecords] = useState<HealthRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const [s, r] = await Promise.all([
          api.get<HealthSummary>(`/pets/${petId}/health/summary`),
          api.get<HealthRecord[]>(`/pets/${petId}/health`, { limit: '200' }),
        ]);
        setSummary(s);
        setAllRecords(r);
      } catch {}
      setLoading(false);
    })();
  }, [petId]);

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#FF8A65" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Segment */}
      <View style={styles.segmentRow}>
        {(['dashboard', 'trend', 'timeline'] as ViewMode[]).map((m) => (
          <TouchableOpacity
            key={m}
            style={[styles.segment, mode === m && styles.segmentActive]}
            onPress={() => setMode(m)}
          >
            <Text style={[styles.segmentText, mode === m && styles.segmentTextActive]}>
              {m === 'dashboard' ? 'Dashboard' : m === 'trend' ? 'Trend' : 'Timeline'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        {mode === 'dashboard' && summary && <DashboardView summary={summary} />}
        {mode === 'trend' && summary && <TrendView summary={summary} />}
        {mode === 'timeline' && <TimelineView records={allRecords} onImagePress={setPreviewImage} />}
      </ScrollView>

      {/* Image preview modal */}
      <Modal visible={!!previewImage} transparent onRequestClose={() => setPreviewImage(null)}>
        <TouchableOpacity style={styles.modalBg} onPress={() => setPreviewImage(null)}>
          {previewImage && <Image source={{ uri: previewImage }} style={styles.previewImg} />}
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

// ----- Dashboard -----
function DashboardView({ summary }: { summary: HealthSummary }) {
  const { latest } = summary;
  const cards = [
    { label: 'Weight', icon: '⚖️', value: latest.weight ? `${latest.weight.value}kg` : '-', date: latest.weight?.record_date },
    { label: 'Height', icon: '📏', value: latest.height ? `${latest.height.value}cm` : '-', date: latest.height?.record_date },
    { label: 'Deworming', icon: '💊', value: latest.deworming ? (latest.deworming.value === 1 ? 'Done' : 'No') : '-', date: latest.deworming?.record_date },
    { label: 'Vaccine', icon: '💉', value: latest.vaccine ? (latest.vaccine.note || 'Done') : '-', date: latest.vaccine?.record_date },
    { label: 'Medical', icon: '🏥', value: latest.medical ? (latest.medical.note || 'Recorded') : '-', date: latest.medical?.record_date },
    { label: 'Other', icon: '📋', value: latest.other ? (latest.other.note || 'Recorded') : '-', date: latest.other?.record_date },
  ];

  return (
    <View style={styles.grid}>
      {cards.map((c) => (
        <View key={c.label} style={styles.metricCard}>
          <Text style={styles.metricIcon}>{c.icon}</Text>
          <Text style={styles.metricLabel}>{c.label}</Text>
          <Text style={styles.metricValue}>{c.value}</Text>
          {c.date && <Text style={styles.metricDate}>{c.date}</Text>}
        </View>
      ))}
    </View>
  );
}

// ----- Trend -----
function TrendView({ summary }: { summary: HealthSummary }) {
  return (
    <View>
      <BarChartSection title="Weight (kg)" data={summary.weightTrend} color="#FF8A65" unit="kg" />
      <BarChartSection title="Height (cm)" data={summary.heightTrend} color="#4FC3F7" unit="cm" />
      <TimelineList title="Deworming History" records={summary.dewormingTimeline} />
      <TimelineList title="Vaccine History" records={summary.vaccineTimeline} />
      <TimelineList title="Medical History" records={summary.medicalTimeline} />
    </View>
  );
}

function BarChartSection({ title, data, color, unit }: {
  title: string; data: { date: string; value: number }[]; color: string; unit: string;
}) {
  if (!data.length) return null;
  const maxVal = Math.max(...data.map(d => d.value), 1);

  return (
    <View style={styles.chartCard}>
      <Text style={styles.chartTitle}>{title}</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={styles.barWrap}>
          {data.map((d, i) => {
            const h = Math.max((d.value / maxVal) * BAR_MAX_H, 8);
            return (
              <View key={i} style={styles.barCol}>
                <Text style={styles.barVal}>{d.value}{unit}</Text>
                <View style={[styles.bar, { height: h, backgroundColor: color, width: 24 }]} />
                <Text style={styles.barDate}>{d.date.slice(2).replace(/-/g, '.')}</Text>
              </View>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}

function TimelineList({ title, records }: { title: string; records: HealthRecord[] }) {
  if (!records.length) return null;
  return (
    <View style={styles.chartCard}>
      <Text style={styles.chartTitle}>{title}</Text>
      {records.slice(0, 5).map((r, i) => (
        <Text key={i} style={styles.timelineRow}>
          {r.record_date}  {r.note || '-'}
        </Text>
      ))}
    </View>
  );
}

// ----- Timeline -----
function TimelineView({ records, onImagePress }: { records: HealthRecord[]; onImagePress: (url: string) => void }) {
  if (!records.length) {
    return <Text style={styles.emptyText}>No health records yet</Text>;
  }

  // Build table: each row = one date, columns = 日期/体重/身高/驱虫/疫苗/就医
  const dateMap: Record<string, Record<string, HealthRecord>> = {};
  records.forEach((r) => {
    if (!dateMap[r.record_date]) dateMap[r.record_date] = {};
    dateMap[r.record_date][r.record_type] = r;
  });
  const dates = Object.keys(dateMap).sort((a, b) => b.localeCompare(a));

  const TYPES = ['WEIGHT', 'HEIGHT', 'DEWORMING', 'VACCINE', 'MEDICAL'];

  return (
    <View style={styles.tableWrap}>
      <ScrollView horizontal showsHorizontalScrollIndicator>
        <View>
          {/* Header */}
          <View style={styles.tableRow}>
            <Text style={[styles.tableCell, styles.tableHead, styles.colDate]}>日期</Text>
            {TYPES.map(t => (
              <Text key={t} style={[styles.tableCell, styles.tableHead, styles.colVal]}>{t === 'DEWORMING' ? '驱虫' : t === 'VACCINE' ? '疫苗' : t === 'MEDICAL' ? '就医' : t === 'WEIGHT' ? '体重' : '身高'}</Text>
            ))}
          </View>
          {/* Rows */}
          {dates.map(date => {
            const day = dateMap[date];
            return (
              <View key={date} style={styles.tableRow}>
                <Text style={[styles.tableCell, styles.colDate]}>{date.slice(2).replace(/-/g, '.')}</Text>
                {TYPES.map(t => {
                  const r = day[t];
                  if (!r) return <Text key={t} style={[styles.tableCell, styles.colVal]}>-</Text>;
                  if (t === 'WEIGHT') return <Text key={t} style={[styles.tableCell, styles.colVal]}>{r.value}kg</Text>;
                  if (t === 'HEIGHT') return <Text key={t} style={[styles.tableCell, styles.colVal]}>{r.value}cm</Text>;
                  if (t === 'DEWORMING') return <Text key={t} style={[styles.tableCell, styles.colVal]}>{r.value === 1 ? '是' : '否'}</Text>;
                  return (
                    <TouchableOpacity key={t} style={[styles.tableCell, styles.colVal]} onPress={() => { if (r.note) Alert.alert(typeLabel(t), r.note); }}>
                      <Text numberOfLines={1} style={{ fontSize: 13, color: '#333' }}>{r.note || '是'}</Text>
                      {r.images && r.images.length > 0 && (
                        <Text style={{ fontSize: 10, color: '#FF8A65' }}>📷{r.images.length}</Text>
                      )}
                    </TouchableOpacity>
                  );
                })}
              </View>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}

function typeLabel(t: string) {
  const map: Record<string, string> = {
    WEIGHT: 'Weight', HEIGHT: 'Height', DEWORMING: 'Deworming',
    VACCINE: 'Vaccine', MEDICAL: 'Medical', OTHER: 'Other',
  };
  return map[t] || t;
}

// ---- Styles ----
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  scroll: { paddingBottom: 24 },
  emptyText: { textAlign: 'center', color: '#999', marginTop: 40, fontSize: 14 },
  // Segment
  segmentRow: { flexDirection: 'row', margin: 16, backgroundColor: '#e8e8e8', borderRadius: 10, padding: 3 },
  segment: { flex: 1, paddingVertical: 8, alignItems: 'center', borderRadius: 8 },
  segmentActive: { backgroundColor: '#fff', elevation: 2 },
  segmentText: { fontSize: 14, color: '#666' },
  segmentTextActive: { color: '#FF8A65', fontWeight: '600' },
  // Dashboard grid
  grid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 8 },
  metricCard: {
    width: (SCREEN_W - 48) / 2, backgroundColor: '#fff', margin: 8,
    padding: 16, borderRadius: 12, alignItems: 'center',
  },
  metricIcon: { fontSize: 28, marginBottom: 4 },
  metricLabel: { fontSize: 12, color: '#999' },
  metricValue: { fontSize: 18, fontWeight: '600', color: '#333', marginTop: 4 },
  metricDate: { fontSize: 11, color: '#ccc', marginTop: 2 },
  // Chart
  chartCard: { backgroundColor: '#fff', marginHorizontal: 16, marginTop: 12, padding: 16, borderRadius: 12 },
  chartTitle: { fontSize: 15, fontWeight: '600', color: '#333', marginBottom: 12 },
  barWrap: { flexDirection: 'row', alignItems: 'flex-end', gap: 8, paddingVertical: 8, minWidth: '100%' },
  barCol: { alignItems: 'center' },
  barVal: { fontSize: 10, color: '#999', marginBottom: 4 },
  bar: { borderRadius: 4, minWidth: 24 },
  barDate: { fontSize: 10, color: '#ccc', marginTop: 4 },
  timelineRow: { fontSize: 13, color: '#555', paddingVertical: 3 },
  // Timeline days
  dayCard: { backgroundColor: '#fff', marginHorizontal: 16, marginTop: 12, padding: 16, borderRadius: 12 },
  dayTitle: { fontSize: 15, fontWeight: '600', color: '#333', marginBottom: 8 },
  recordRow: { paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: '#f0f0f0' },
  recordInfo: { flexDirection: 'row', justifyContent: 'space-between' },
  recordType: { fontSize: 14, color: '#FF8A65' },
  recordDetail: { fontSize: 14, color: '#333' },
  recordImgs: { flexDirection: 'row', marginTop: 6 },
  recordThumb: { width: 48, height: 48, borderRadius: 6, marginRight: 6, backgroundColor: '#eee' },
  // Modal
  modalBg: { flex: 1, backgroundColor: 'rgba(0,0,0,0.9)', alignItems: 'center', justifyContent: 'center' },
  // Table timeline
  tableWrap: { marginHorizontal: 16, marginTop: 12, backgroundColor: '#fff', borderRadius: 12, overflow: 'hidden' },
  tableRow: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: '#f0f0f0' },
  tableHead: { backgroundColor: '#fafafa', fontWeight: '600' },
  tableCell: { padding: 10, justifyContent: 'center', minHeight: 40 },
  colDate: { width: 80 },
  colVal: { width: 80 },
  previewImg: { width: SCREEN_W - 40, height: SCREEN_W - 40, borderRadius: 12, resizeMode: 'contain' as const },
});

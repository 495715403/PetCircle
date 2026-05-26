import React, { useState } from 'react';
import {
  View, Text, Modal, TouchableOpacity, ScrollView, StyleSheet,
} from 'react-native';

interface Props {
  visible: boolean;
  value: string; // YYYY-MM-DD
  onConfirm: (date: string) => void;
  onCancel: () => void;
}

const currentYear = new Date().getFullYear();
const YEARS = Array.from({ length: 30 }, (_, i) => currentYear - i); // 30 years back
const MONTHS = Array.from({ length: 12 }, (_, i) => i + 1);

function daysInMonth(y: number, m: number) {
  return new Date(y, m, 0).getDate();
}

export default function DatePicker({ visible, value, onConfirm, onCancel }: Props) {
  const parts = value.split('-').map(Number);
  const [year, setYear] = useState(parts[0] || currentYear);
  const [month, setMonth] = useState(parts[1] || 1);
  const [day, setDay] = useState(parts[2] || 1);

  const maxDay = daysInMonth(year, month);
  const DAYS = Array.from({ length: maxDay }, (_, i) => i + 1);

  const handleConfirm = () => {
    const m = String(month).padStart(2, '0');
    const d = String(Math.min(day, maxDay)).padStart(2, '0');
    onConfirm(`${year}-${m}-${d}`);
  };

  const ITEM_H = 40;
  const VISIBLE = 5;

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <View style={styles.panel}>
          <View style={styles.header}>
            <TouchableOpacity onPress={onCancel}>
              <Text style={styles.cancel}>Cancel</Text>
            </TouchableOpacity>
            <Text style={styles.title}>Select Date</Text>
            <TouchableOpacity onPress={handleConfirm}>
              <Text style={styles.done}>Done</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.pickerRow}>
            {/* Year */}
            <View style={styles.col}>
              <Text style={styles.colLabel}>Year</Text>
              <ScrollView
                style={{ height: ITEM_H * VISIBLE }}
                showsVerticalScrollIndicator={false}
                contentOffset={{ x: 0, y: YEARS.indexOf(year) * ITEM_H }}
              >
                <View style={{ paddingVertical: ITEM_H * 2 }}>
                  {YEARS.map(y => (
                    <TouchableOpacity
                      key={y}
                      style={[styles.item, year === y && styles.itemActive]}
                      onPress={() => setYear(y)}
                    >
                      <Text style={[styles.itemText, year === y && styles.itemTextActive]}>{y}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </ScrollView>
            </View>

            {/* Month */}
            <View style={styles.col}>
              <Text style={styles.colLabel}>Month</Text>
              <ScrollView
                style={{ height: ITEM_H * VISIBLE }}
                showsVerticalScrollIndicator={false}
                contentOffset={{ x: 0, y: (month - 1) * ITEM_H }}
              >
                <View style={{ paddingVertical: ITEM_H * 2 }}>
                  {MONTHS.map(m => (
                    <TouchableOpacity
                      key={m}
                      style={[styles.item, month === m && styles.itemActive]}
                      onPress={() => { setMonth(m); setDay(Math.min(day, daysInMonth(year, m))); }}
                    >
                      <Text style={[styles.itemText, month === m && styles.itemTextActive]}>
                        {String(m).padStart(2, '0')}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </ScrollView>
            </View>

            {/* Day */}
            <View style={styles.col}>
              <Text style={styles.colLabel}>Day</Text>
              <ScrollView
                style={{ height: ITEM_H * VISIBLE }}
                showsVerticalScrollIndicator={false}
                contentOffset={{ x: 0, y: (day - 1) * ITEM_H }}
              >
                <View style={{ paddingVertical: ITEM_H * 2 }}>
                  {DAYS.map(d => (
                    <TouchableOpacity
                      key={d}
                      style={[styles.item, day === d && styles.itemActive]}
                      onPress={() => setDay(d)}
                    >
                      <Text style={[styles.itemText, day === d && styles.itemTextActive]}>
                        {String(d).padStart(2, '0')}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </ScrollView>
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  panel: { backgroundColor: '#fff', borderTopLeftRadius: 16, borderTopRightRadius: 16, paddingBottom: 32 },
  header: { flexDirection: 'row', justifyContent: 'space-between', padding: 16, borderBottomWidth: 1, borderBottomColor: '#f0f0f0' },
  cancel: { fontSize: 16, color: '#999' },
  title: { fontSize: 16, fontWeight: '600', color: '#333' },
  done: { fontSize: 16, color: '#FF8A65', fontWeight: '600' },
  pickerRow: { flexDirection: 'row', paddingTop: 12 },
  col: { flex: 1, alignItems: 'center' },
  colLabel: { fontSize: 12, color: '#999', marginBottom: 4 },
  item: { height: 40, width: 80, alignItems: 'center', justifyContent: 'center', borderRadius: 8 },
  itemActive: { backgroundColor: '#fff3e0' },
  itemText: { fontSize: 16, color: '#333' },
  itemTextActive: { color: '#FF8A65', fontWeight: '600', fontSize: 18 },
});

import React, { useState } from 'react';
import { View, Text, TextInput, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import breedData from '../../models/breedData';
import { Breed } from '../../models/types';
import MomentsScreen from '../community/MomentsScreen';
import CommunityFeedScreen from '../community/CommunityFeedScreen';

type Tab = 'timeline' | 'community' | 'breeds';
const TABS: { key: Tab; label: string }[] = [
  { key: 'timeline', label: 'Timeline' },
  { key: 'community', label: 'Community' },
  { key: 'breeds', label: 'Breeds' },
];

const CATEGORIES = ['All', 'Dog', 'Cat', 'Rabbit', 'Hamster', 'Bird', 'Fish'];

export default function DiscoverScreen() {
  const [tab, setTab] = useState<Tab>('timeline');

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Discover</Text>

      {/* Segment switcher */}
      <View style={styles.segmentRow}>
        {TABS.map((t) => (
          <TouchableOpacity
            key={t.key}
            style={[styles.segmentBtn, tab === t.key && styles.segmentActive]}
            onPress={() => setTab(t.key)}
          >
            <Text style={[styles.segmentText, tab === t.key && styles.segmentTextActive]}>
              {t.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {tab === 'timeline' && <MomentsScreen />}
      {tab === 'community' && <CommunityFeedScreen />}
      {tab === 'breeds' && <BreedsTab />}
    </View>
  );
}

// ---- Breeds ----
function BreedsTab() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');

  const filtered = breedData.filter((b) => {
    if (category !== 'All' && b.category !== category) return false;
    if (!search.trim()) return true;
    const kw = search.toLowerCase();
    return (
      b.name.toLowerCase().includes(kw) ||
      b.keywords.some((k) => k.toLowerCase().includes(kw))
    );
  });

  return (
    <>
      <TextInput
        style={styles.searchBar}
        placeholder="Search breeds..."
        value={search}
        onChangeText={setSearch}
      />
      <FlatList
        horizontal
        showsHorizontalScrollIndicator={false}
        data={CATEGORIES}
        keyExtractor={(item) => item}
        style={styles.catList}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.catChip, category === item && styles.catActive]}
            onPress={() => setCategory(item)}
          >
            <Text style={[styles.catText, category === item && styles.catTextActive]}>
              {item}
            </Text>
          </TouchableOpacity>
        )}
      />
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.name}
        renderItem={({ item }) => <BreedCard breed={item} />}
      />
    </>
  );
}

function BreedCard({ breed }: { breed: Breed }) {
  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={styles.emoji}>{breed.emoji}</Text>
        <View style={{ flex: 1 }}>
          <Text style={styles.cardName}>{breed.name}</Text>
          <Text style={styles.cardCategory}>{breed.category}</Text>
        </View>
      </View>
      <View style={styles.tags}>
        <Text style={styles.tag}>{breed.size}</Text>
        <Text style={styles.tag}>{breed.coat}</Text>
      </View>
      <Text style={styles.cardDesc} numberOfLines={3}>{breed.desc}</Text>
      <Text style={styles.cardMeta}>{breed.difficulty} · {breed.recommend}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  header: { fontSize: 24, fontWeight: 'bold', padding: 16, paddingTop: 60, backgroundColor: '#fff' },
  // Segment
  segmentRow: { flexDirection: 'row', marginHorizontal: 16, marginTop: 12, backgroundColor: '#e8e8e8', borderRadius: 10, padding: 3 },
  segmentBtn: { flex: 1, paddingVertical: 8, alignItems: 'center', borderRadius: 8 },
  segmentActive: { backgroundColor: '#fff', elevation: 2 },
  segmentText: { fontSize: 14, color: '#666' },
  segmentTextActive: { color: '#FF8A65', fontWeight: '600' },
  // Placeholder
  placeholder: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32 },
  placeholderIcon: { fontSize: 56, marginBottom: 16 },
  placeholderTitle: { fontSize: 22, fontWeight: '600', color: '#333', marginBottom: 8 },
  placeholderHint: { fontSize: 14, color: '#999', textAlign: 'center', lineHeight: 20 },
  // Search & Breeds
  searchBar: { margin: 16, padding: 12, backgroundColor: '#fff', borderRadius: 12, fontSize: 16 },
  catList: { maxHeight: 44, marginBottom: 8, paddingHorizontal: 16 },
  catChip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 16, backgroundColor: '#eee', marginRight: 8 },
  catActive: { backgroundColor: '#FF8A65' },
  catText: { fontSize: 14, color: '#666' },
  catTextActive: { color: '#fff' },
  // Breed cards
  card: { backgroundColor: '#fff', marginHorizontal: 16, marginTop: 12, padding: 16, borderRadius: 12 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  emoji: { fontSize: 36, marginRight: 12 },
  cardName: { fontSize: 18, fontWeight: '600' },
  cardCategory: { fontSize: 13, color: '#999' },
  tags: { flexDirection: 'row', gap: 8, marginBottom: 8 },
  tag: { fontSize: 12, paddingHorizontal: 8, paddingVertical: 2, backgroundColor: '#f0f0f0', borderRadius: 8, color: '#666' },
  cardDesc: { fontSize: 14, color: '#555', lineHeight: 20, marginBottom: 8 },
  cardMeta: { fontSize: 13, color: '#FF8A65' },
});

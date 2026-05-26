import React, { useState, useCallback, useRef } from 'react';
import {
  View, Text, ScrollView, Image, TouchableOpacity,
  StyleSheet, Alert, ActivityIndicator, FlatList, Modal, Dimensions, Share,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { api } from '../../api/client';
import { Pet, Diary } from '../../models/types';
import { useAuth } from '../../context/AuthContext';

export default function PetDetailScreen({ route, navigation }: any) {
  const { petId } = route.params;
  const { user } = useAuth();
  const [pet, setPet] = useState<Pet | null>(null);
  const [loading, setLoading] = useState(true);
  const [previewIdx, setPreviewIdx] = useState<number | null>(null);
  const [carouselIdx, setCarouselIdx] = useState(0);
  const [diaries, setDiaries] = useState<Diary[]>([]);
  const [showDiaries, setShowDiaries] = useState(false);
  const [expandedDiaries, setExpandedDiaries] = useState<Record<number, boolean>>({});
  const [petQrcode, setPetQrcode] = useState<string | null>(null);
  const [qrFullscreen, setQrFullscreen] = useState(false);
  const [collaborators, setCollaborators] = useState<any[]>([]);

  const loadDiaries = useCallback(async () => {
    try {
      const data = await api.get<{ list: Diary[] }>(`/pets/${petId}/diaries`);
      setDiaries(data.list || []);
    } catch {}
  }, [petId]);

  const loadAll = useCallback(async () => {
    try {
      const [petData, diaryData] = await Promise.all([
        api.get<Pet>(`/pets/${petId}`),
        api.get<{ list: Diary[] }>(`/pets/${petId}/diaries`),
      ]);
      setPet(petData);
      setDiaries(diaryData.list || []);
    } catch {}
    setLoading(false);
  }, [petId]);

  const toggleDiary = (id: number) => {
    setExpandedDiaries(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const deleteDiary = (diaryId: number) => {
    Alert.alert('Delete Diary', 'This action cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => {
        try { await api.del(`/pets/${petId}/diaries/${diaryId}`); loadDiaries(); } catch {}
      }},
    ]);
  };

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useFocusEffect(useCallback(() => {
    let cancelled = false;
    (async () => {
      try {
        const [petData, diaryData, qrData, collabData] = await Promise.all([
          api.get<Pet>(`/pets/${petId}`),
          api.get<{ list: Diary[] }>(`/pets/${petId}/diaries`),
          api.get<any>(`/pets/${petId}/qrcode`).catch(() => null),
          api.get<any[]>(`/pets/${petId}/collaborators`).catch(() => []),
        ]);
        if (!cancelled) {
          setPet(petData);
          setDiaries(diaryData.list || []);
          if (qrData?.qrcode_url) setPetQrcode(qrData.qrcode_url);
          setCollaborators(collabData || []);
        }
      } catch {
        if (!cancelled) Alert.alert('Error', 'Failed to load pet details');
      }
      if (!cancelled) setLoading(false);
      timerRef.current = setInterval(() => {
        api.get<Pet>(`/pets/${petId}`).then(setPet).catch(() => {});
      }, 5000);
    })();
    return () => {
      cancelled = true;
      if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null; }
    };
  }, [petId]));

  const handleDelete = () => {
    Alert.alert('Delete Pet', 'This action cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive',
        onPress: async () => {
          try {
            await api.del(`/pets/${petId}`);
            navigation.goBack();
          } catch {
            Alert.alert('Error', 'Failed to delete pet');
          }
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

  if (!pet) {
    return (
      <View style={styles.centered}>
        <Text>Pet not found</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerRow}>
            {pet.avatar_url ? (
              <Image source={{ uri: pet.avatar_url }} style={styles.avatar} />
            ) : (
              <View style={[styles.avatar, styles.avatarPlaceholder]}>
                <Text style={styles.avatarEmoji}>🐾</Text>
              </View>
            )}
            <View style={styles.headerInfo}>
              <Text style={styles.name}>{pet.name}</Text>
              <Text style={styles.breed}>
                {[pet.species, pet.breed].filter(Boolean).join(' · ')}
              </Text>
              {pet.gender && (
                <Text style={styles.gender}>{pet.gender === 'MALE' ? '♂' : '♀'}</Text>
              )}
            </View>
            {pet.isOwner && petQrcode && (
              <TouchableOpacity onPress={() => setQrFullscreen(true)}>
                <Image source={{ uri: petQrcode }} style={styles.qrMiniPet} />
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Basic info */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Basic Info</Text>
          <InfoRow label="Species" value={pet.species} />
          <InfoRow label="Breed" value={pet.breed} />
          <InfoRow label="Gender" value={pet.gender === 'MALE' ? 'Male' : pet.gender === 'FEMALE' ? 'Female' : undefined} />
          <InfoRow label="Birthday" value={pet.birthday} />
        </View>

        {/* Appearance & Traits */}
        {(pet.appearance || pet.habits || pet.hobbies) ? (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Traits</Text>
            {pet.appearance ? <InfoRow label="Appearance" value={pet.appearance} /> : null}
            {pet.habits ? <InfoRow label="Habits" value={pet.habits} /> : null}
            {pet.hobbies ? <InfoRow label="Hobbies" value={pet.hobbies} /> : null}
          </View>
        ) : null}

        {/* Images - 轮播 */}
        {pet.images && pet.images.length > 0 ? (
          <View style={styles.swiperCard}>
            <FlatList
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              data={pet.images}
              onMomentumScrollEnd={(e) => {
                setCarouselIdx(Math.round(e.nativeEvent.contentOffset.x / SCREEN_W));
              }}
              keyExtractor={(_, i) => i.toString()}
              renderItem={({ item: url, index }) => (
                <TouchableOpacity
                  activeOpacity={0.9}
                  onPress={() => setPreviewIdx(index)}
                  style={{ width: SCREEN_W }}
                >
                  <Image source={{ uri: url }} style={styles.swiperImg} resizeMode="cover" />
                </TouchableOpacity>
              )}
            />
            {pet.images.length > 1 && (
              <View style={styles.dotsRow}>
                {pet.images.map((_, i) => (
                  <View key={i} style={[styles.dot, i === carouselIdx && styles.dotActive]} />
                ))}
              </View>
            )}
          </View>
        ) : null}

        {/* Diary section */}
        {pet.isOwner && (
          <View style={styles.card}>
            <TouchableOpacity
              style={styles.sectionRow}
              onPress={() => setShowDiaries(!showDiaries)}
            >
              <Text style={styles.sectionTitle}>成长日记</Text>
              <Text style={styles.toggleArrow}>{showDiaries ? '▲' : '▼'}</Text>
            </TouchableOpacity>

            {showDiaries && (
              <>
                <TouchableOpacity
                  style={styles.addDiaryLink}
                  onPress={() => navigation.navigate('DiaryEdit', { petId: pet.id })}
                >
                  <Text style={styles.addDiaryText}>+ 写日记</Text>
                </TouchableOpacity>

                {diaries.length > 0 ? diaries.map((d) => {
                  const expanded = expandedDiaries[d.id];
                  return (
                    <View key={d.id} style={styles.diaryCard}>
                      <TouchableOpacity
                        style={styles.diaryHeader}
                        onPress={() => toggleDiary(d.id)}
                      >
                        <Text style={styles.diaryDate}>{d.diary_date}</Text>
                        {d.mood ? <Text style={styles.diaryMood}>{d.mood}</Text> : null}
                        <Text style={styles.diaryToggle}>{expanded ? '▲' : '▼'}</Text>
                      </TouchableOpacity>
                      {expanded && (
                        <View style={styles.diaryBody}>
                          {d.content ? <Text style={styles.diaryContent}>{d.content}</Text> : null}
                          {d.images && d.images.length > 0 && (
                            <View style={styles.diaryImageRow}>
                              {d.images.map((url: string, i: number) => (
                                <Image key={i} source={{ uri: url }} style={styles.diaryImg} />
                              ))}
                            </View>
                          )}
                          <View style={styles.diaryActions}>
                            <TouchableOpacity
                              onPress={() => navigation.navigate('DiaryEdit', { petId: pet.id, diary: d })}
                            >
                              <Text style={styles.diaryAction}>编辑</Text>
                            </TouchableOpacity>
                            <TouchableOpacity onPress={() => deleteDiary(d.id)}>
                              <Text style={[styles.diaryAction, { color: '#e53935' }]}>删除</Text>
                            </TouchableOpacity>
                          </View>
                        </View>
                      )}
                    </View>
                  );
                }) : (
                  <Text style={styles.diaryEmpty}>还没有成长记录</Text>
                )}
              </>
            )}
          </View>
        )}

        {/* Quick actions */}
        <View style={styles.quickActions}>
          <TouchableOpacity
            style={styles.quickBtn}
            onPress={() => navigation.navigate('DiaryEdit', { petId: pet.id })}
          >
            <Text style={styles.quickBtnIcon}>📝</Text>
            <Text style={styles.quickBtnText}>Diary</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.quickBtn}
            onPress={() => navigation.navigate('HealthDashboard', { petId: pet.id })}
          >
            <Text style={styles.quickBtnIcon}>❤️</Text>
            <Text style={styles.quickBtnText}>Health</Text>
          </TouchableOpacity>
        </View>

        {/* Owner info */}
        {!pet.isOwner && pet.owner ? (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Owner</Text>
            {pet.owner.address ? <InfoRow label="Address" value={pet.owner.address} /> : null}
          </View>
        ) : null}
      </ScrollView>

      {/* QR fullscreen */}
      <Modal visible={qrFullscreen} animationType="fade" transparent>
        <View style={styles.qrFsBg}>
          <TouchableOpacity style={styles.qrFsClose} onPress={() => setQrFullscreen(false)}>
            <Text style={styles.qrFsCloseText}>✕</Text>
          </TouchableOpacity>
          {petQrcode && (
            <Image source={{ uri: petQrcode }} style={styles.qrFsImg} resizeMode="contain" />
          )}
          <TouchableOpacity
            style={styles.qrSaveBtn}
            onPress={() => { try { Share.share({ message: 'Pet QR Code', url: petQrcode || '' }); } catch {} }}
          >
            <Text style={styles.qrSaveText}>Save QR Code</Text>
          </TouchableOpacity>
        </View>
      </Modal>

      {/* Full-screen image viewer */}
      <Modal visible={previewIdx !== null} animationType="fade" transparent>
        <View style={styles.viewer}>
          <TouchableOpacity style={styles.viewerClose} onPress={() => setPreviewIdx(null)}>
            <Text style={styles.viewerCloseText}>✕</Text>
          </TouchableOpacity>
          <FlatList
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            data={pet.images}
            initialScrollIndex={previewIdx ?? 0}
            getItemLayout={(_, i) => ({ length: SCREEN_W, offset: SCREEN_W * i, index: i })}
            keyExtractor={(_, i) => i.toString()}
            renderItem={({ item: url }) => (
              <View style={{ width: SCREEN_W, justifyContent: 'center', alignItems: 'center' }}>
                <Image source={{ uri: url }} style={styles.viewerImg} resizeMode="contain" />
              </View>
            )}
          />
          <Text style={styles.viewerCounter}>
            {(previewIdx ?? 0) + 1} / {pet.images?.length}
          </Text>
        </View>
      </Modal>

      {/* Care Partners */}
      {pet.isOwner && (
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Care Partners</Text>
          {collaborators.filter((c: any) => c.role !== 'OWNER').length === 0 ? (
            <TouchableOpacity
              style={styles.addDiaryLink}
              onPress={() => navigation.navigate('AddPartner', { pet })}
            >
              <Text style={styles.addDiaryText}>+ Add Care Partner</Text>
            </TouchableOpacity>
          ) : (
            collaborators.map((c: any) => (
              <View key={c.id} style={styles.partnerRow}>
                <View style={styles.partnerAvatar}>
                  <Text style={styles.partnerAvatarText}>{c.nickname?.charAt(0) || '?'}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.partnerName}>{c.nickname}</Text>
                  <Text style={styles.partnerRole}>{c.role === 'OWNER' ? 'Owner' : c.role === 'FAMILY' ? 'Care Partner' : c.role === 'FOSTER' ? 'Foster Parent' : c.role}</Text>
                </View>
                {c.role !== 'OWNER' && (
                  <TouchableOpacity onPress={() => {
                    Alert.alert('Remove', `Remove ${c.nickname}?`, [
                      { text: 'Cancel', style: 'cancel' },
                      { text: 'Remove', style: 'destructive', onPress: async () => {
                        try { await api.del(`/pets/${pet.id}/collaborators/${c.userId}`); setCollaborators(prev => prev.filter(x => x.id !== c.id)); } catch {}
                      }},
                    ]);
                  }}>
                    <Text style={styles.partnerRemove}>Remove</Text>
                  </TouchableOpacity>
                )}
              </View>
            ))
          )}
          {collaborators.filter((c: any) => c.role !== 'OWNER').length > 0 && (
            <TouchableOpacity
              style={[styles.addDiaryLink, { borderBottomWidth: 0, paddingTop: 12 }]}
              onPress={() => navigation.navigate('AddPartner', { pet })}
            >
              <Text style={styles.addDiaryText}>+ Add More</Text>
            </TouchableOpacity>
          )}
        </View>
      )}

      {/* Bottom actions — role-based */}
      {(() => {
        const myRole = collaborators.find((c: any) => c.userId === user?.id);
        const canEdit = !myRole || myRole.role === 'OWNER';
        return canEdit ? (
          <View style={styles.actions}>
            <TouchableOpacity
              style={styles.editBtn}
              onPress={() => navigation.navigate('PetEdit', { petId: pet.id, pet })}
            >
              <Text style={styles.editBtnText}>Edit</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.deleteBtn} onPress={handleDelete}>
              <Text style={styles.deleteBtnText}>Delete</Text>
            </TouchableOpacity>
          </View>
        ) : null;
      })()}
    </View>
  );
}

function InfoRow({ label, value }: { label: string; value?: string }) {
  if (!value) return null;
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

const SCREEN_W = Dimensions.get('window').width;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  scroll: { paddingBottom: 24 },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  header: { marginHorizontal: 16, marginTop: 12, padding: 16, backgroundColor: '#fff', borderRadius: 12 },
  headerRow: { flexDirection: 'row', alignItems: 'center' },
  headerInfo: { flex: 1, marginLeft: 16 },
  avatar: { width: 80, height: 80, borderRadius: 40, backgroundColor: '#eee' },
  avatarPlaceholder: { alignItems: 'center', justifyContent: 'center' },
  avatarEmoji: { fontSize: 36 },
  name: { fontSize: 22, fontWeight: 'bold', color: '#333' },
  breed: { fontSize: 14, color: '#999', marginTop: 2 },
  gender: { fontSize: 18, marginTop: 4 },
  card: { backgroundColor: '#fff', marginTop: 12, marginHorizontal: 16, padding: 16, borderRadius: 12 },
  sectionTitle: { fontSize: 16, fontWeight: '600', color: '#333', marginBottom: 12 },
  infoRow: { flexDirection: 'row', paddingVertical: 6 },
  infoLabel: { flex: 1, fontSize: 14, color: '#999' },
  infoValue: { flex: 2, fontSize: 14, color: '#333' },
  quickActions: { flexDirection: 'row', marginHorizontal: 16, marginTop: 12, gap: 12 },
  quickBtn: { flex: 1, backgroundColor: '#fff', padding: 16, borderRadius: 12, alignItems: 'center' },
  quickBtnIcon: { fontSize: 28, marginBottom: 4 },
  quickBtnText: { fontSize: 14, fontWeight: '600', color: '#333' },
  // Swiper carousel
  swiperCard: { backgroundColor: '#fff', paddingBottom: 12, marginTop: 12, marginHorizontal: 16, borderRadius: 12, overflow: 'hidden' },
  swiperImg: { width: SCREEN_W - 32, height: 260, backgroundColor: '#eee' },
  dotsRow: { flexDirection: 'row', justifyContent: 'center', paddingTop: 10, gap: 6 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#ccc' },
  dotActive: { backgroundColor: '#FF8A65', width: 16 },
  // Full-screen viewer
  viewer: { flex: 1, backgroundColor: '#000' },
  viewerClose: { position: 'absolute', top: 50, right: 20, zIndex: 10, padding: 8 },
  viewerCloseText: { color: '#fff', fontSize: 28 },
  viewerImg: { width: SCREEN_W * 0.9, height: SCREEN_W * 0.9 },
  viewerCounter: {
    position: 'absolute', bottom: 60, alignSelf: 'center',
    color: '#fff', fontSize: 14, backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: 12, paddingVertical: 4, borderRadius: 10,
  },
  // Diary section
  sectionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  toggleArrow: { fontSize: 14, color: '#999' },
  addDiaryLink: { paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#f0f0f0' },
  addDiaryText: { fontSize: 14, color: '#FF8A65' },
  diaryCard: { borderBottomWidth: 1, borderBottomColor: '#f0f0f0', paddingVertical: 10 },
  diaryHeader: { flexDirection: 'row', alignItems: 'center', paddingVertical: 4 },
  diaryDate: { fontSize: 14, color: '#333', fontWeight: '500' },
  diaryMood: { fontSize: 16, marginLeft: 8 },
  diaryToggle: { fontSize: 12, color: '#ccc', marginLeft: 'auto' },
  diaryBody: { paddingTop: 8, paddingLeft: 4 },
  diaryContent: { fontSize: 14, color: '#555', lineHeight: 22 },
  diaryImageRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 },
  diaryImg: { width: 80, height: 80, borderRadius: 6, backgroundColor: '#eee' },
  diaryActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 16, marginTop: 10, paddingTop: 8, borderTopWidth: 1, borderTopColor: '#f0f0f0' },
  diaryAction: { fontSize: 13, color: '#FF8A65' },
  diaryEmpty: { textAlign: 'center', color: '#999', fontSize: 13, paddingVertical: 16 },
  // QR code
  qrWrap: { alignItems: 'center', paddingVertical: 12 },
  qrImg: { width: 200, height: 200, borderRadius: 12, backgroundColor: '#f5f5f5' },
  qrHint: { fontSize: 12, color: '#999', marginTop: 8 },
  qrFsBg: { flex: 1, backgroundColor: '#000', alignItems: 'center', justifyContent: 'center', padding: 40 },
  qrFsClose: { position: 'absolute', top: 50, right: 16, zIndex: 10, width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' },
  qrFsCloseText: { color: '#fff', fontSize: 18, lineHeight: 22 },
  qrMiniPet: { width: 46, height: 46, borderRadius: 6, backgroundColor: '#f5f5f5', padding: 3 },
  qrMiniPetImg: { width: 40, height: 40, borderRadius: 4 },
  qrFsImg: { width: SCREEN_W - 80, height: SCREEN_W - 80 },
  qrSaveBtn: { marginTop: 30, paddingVertical: 14, paddingHorizontal: 40, backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: 12, borderWidth: 1, borderColor: 'rgba(255,255,255,0.3)' },
  qrSaveText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  // Partners
  partnerRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#f0f0f0' },
  partnerAvatar: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#4FC3F7', alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  partnerAvatarText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  partnerName: { fontSize: 14, color: '#333' },
  partnerRole: { fontSize: 12, color: '#999' },
  partnerRemove: { fontSize: 13, color: '#e53935' },
  actions: { flexDirection: 'row', padding: 16, gap: 12 },
  editBtn: { flex: 1, paddingVertical: 14, backgroundColor: '#FF8A65', borderRadius: 12, alignItems: 'center' },
  editBtnText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  deleteBtn: { flex: 1, paddingVertical: 14, backgroundColor: '#fff', borderRadius: 12, alignItems: 'center', borderWidth: 1, borderColor: '#ff4444' },
  deleteBtnText: { color: '#ff4444', fontSize: 16, fontWeight: '600' },
});

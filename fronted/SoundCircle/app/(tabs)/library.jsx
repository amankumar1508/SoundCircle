import React, { useState, useEffect, useCallback } from "react";
import { View, Text, StyleSheet, Pressable, FlatList, Image, TextInput, Switch, Modal, Alert } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from '../../services/haptics';
import audioManager from "../../services/audioManager";
import { formatDuration, searchIndianSongs } from '../../services/musicApi';
import {
  getPlaylists,
  createPlaylist,
  updatePlaylist,
  deletePlaylist,
  addSongToPlaylist,
  removeSongFromPlaylist,
  reorderPlaylistSong,
} from '../../services/playlists';
import { COLORS, STORAGE_KEYS } from '../../constants/config';

export default function Library() {
  const [activeTab, setActiveTab] = useState('playlists');
  const [playlists, setPlaylists] = useState([]);
  const [selectedPlaylist, setSelectedPlaylist] = useState(null);
  const [history, setHistory] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [audioState, setAudioState] = useState({ currentSong: null, isPlaying: false });

  // Create / Edit Playlist Modal
  const [modalVisible, setModalVisible] = useState(false);
  const [editingPlaylist, setEditingPlaylist] = useState(null);
  const [plName, setPlName] = useState("");
  const [plPublic, setPlPublic] = useState(true);

  // Add Songs Inside Playlist Modal
  const [addSongsVisible, setAddSongsVisible] = useState(false);
  const [songQuery, setSongQuery] = useState("");
  const [songResults, setSongResults] = useState([]);
  const [searchingSongs, setSearchingSongs] = useState(false);

  useEffect(() => {
    return audioManager.subscribe(setAudioState);
  }, []);

  const loadAll = useCallback(async () => {
    const [pls, h, f] = await Promise.all([
      getPlaylists(),
      AsyncStorage.getItem(STORAGE_KEYS.HISTORY),
      AsyncStorage.getItem(STORAGE_KEYS.FAVORITES),
    ]);
    setPlaylists(pls);
    if (h) setHistory(JSON.parse(h));
    if (f) setFavorites(JSON.parse(f));
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadAll();
    }, [loadAll])
  );

  const togglePlaySong = async (item) => {
    if (!item.previewUrl) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (audioState.currentSong?.trackId === item.trackId && audioState.isPlaying) {
      audioManager.pause();
    } else {
      await audioManager.playSong(item);
    }
  };

  const openCreateModal = () => {
    setEditingPlaylist(null);
    setPlName("");
    setPlPublic(true);
    setModalVisible(true);
  };

  const openEditModal = (pl) => {
    setEditingPlaylist(pl);
    setPlName(pl.name);
    setPlPublic(pl.isPublic);
    setModalVisible(true);
  };

  const handleSavePlaylist = async () => {
    if (!plName.trim()) {
      Alert.alert("Error", "Playlist name is required.");
      return;
    }
    if (editingPlaylist) {
      const updated = await updatePlaylist(editingPlaylist.id, {
        name: plName.trim(),
        isPublic: plPublic,
      });
      if (selectedPlaylist?.id === editingPlaylist.id) setSelectedPlaylist(updated);
    } else {
      await createPlaylist({ name: plName.trim(), isPublic: plPublic });
    }
    setModalVisible(false);
    await loadAll();
  };

  const handleDeletePlaylist = (pl) => {
    Alert.alert("Delete Playlist", `Delete "${pl.name}"?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          await deletePlaylist(pl.id);
          if (selectedPlaylist?.id === pl.id) setSelectedPlaylist(null);
          await loadAll();
        },
      },
    ]);
  };

  const handleChangeCover = async (pl) => {
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!res.canceled && res.assets?.[0]?.uri) {
      const updated = await updatePlaylist(pl.id, { coverUri: res.assets[0].uri });
      if (selectedPlaylist?.id === pl.id) setSelectedPlaylist(updated);
      await loadAll();
    }
  };

  const handleRemoveFromPlaylist = async (trackId) => {
    if (!selectedPlaylist) return;
    const updated = await removeSongFromPlaylist(selectedPlaylist.id, trackId);
    setSelectedPlaylist(updated);
    await loadAll();
  };

  const handleMoveSong = async (fromIdx, toIdx) => {
    if (!selectedPlaylist) return;
    const updated = await reorderPlaylistSong(selectedPlaylist.id, fromIdx, toIdx);
    setSelectedPlaylist(updated);
    await loadAll();
  };

  const openAddSongsModal = async () => {
    setAddSongsVisible(true);
    setSongQuery("");
    setSearchingSongs(true);
    try {
      const defaults = await searchIndianSongs("trending hindi", 15);
      setSongResults(defaults);
    } catch (_e) {
      setSongResults([]);
    } finally {
      setSearchingSongs(false);
    }
  };

  const handleSongSearch = async (text) => {
    setSongQuery(text);
    setSearchingSongs(true);
    try {
      const res = await searchIndianSongs(text.trim() || "trending hindi", 15);
      setSongResults(res);
    } catch (_e) {
      setSongResults([]);
    } finally {
      setSearchingSongs(false);
    }
  };

  const handleAddSongToCurrent = async (song) => {
    if (!selectedPlaylist) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const { added, playlists: updatedList } = await addSongToPlaylist(selectedPlaylist.id, song);
    const refreshed = updatedList.find((p) => p.id === selectedPlaylist.id);
    if (refreshed) setSelectedPlaylist(refreshed);
    setPlaylists(updatedList);
    if (!added) {
      Alert.alert("Already Added", `${song.trackName} is already in this playlist.`);
    }
  };

  const removeFavorite = async (trackId) => {
    Haptics.selectionAsync();
    const updated = favorites.filter((s) => s.trackId !== trackId);
    setFavorites(updated);
    await AsyncStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify(updated));
  };

  const clearHistory = async () => {
    Haptics.selectionAsync();
    setHistory([]);
    await AsyncStorage.removeItem(STORAGE_KEYS.HISTORY);
  };

  const renderTrack = (item, allowRemove) => {
    const isPlaying = audioState.currentSong?.trackId === item.trackId && audioState.isPlaying;
    return (
      <Pressable style={styles.trackItem} onPress={() => togglePlaySong(item)}>
        <Image source={{ uri: item.artworkUrl100 }} style={styles.albumArt} />
        <View style={styles.trackInfo}>
          <Text style={[styles.trackName, isPlaying && { color: COLORS.primary }]} numberOfLines={1}>
            {item.trackName}
          </Text>
          <Text style={styles.artistName} numberOfLines={1}>
            {item.artistName}{item.duration ? ` • ${formatDuration(item.duration)}` : ''}
          </Text>
        </View>
        <Ionicons
          name={isPlaying ? "pause-circle" : "play-circle"}
          size={28}
          color={isPlaying ? COLORS.primary : COLORS.textPrimary}
          style={{ marginRight: allowRemove ? 10 : 0 }}
        />
        {allowRemove && (
          <Pressable onPress={() => removeFavorite(item.trackId)} style={{ padding: 4 }}>
            <Ionicons name="heart" size={24} color={COLORS.primary} />
          </Pressable>
        )}
      </Pressable>
    );
  };

  if (selectedPlaylist) {
    return (
      <View style={styles.container}>
        <View style={styles.plHeaderRow}>
          <Pressable onPress={() => setSelectedPlaylist(null)} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={24} color={COLORS.textPrimary} />
          </Pressable>
          <Text style={styles.plHeaderTitle} numberOfLines={1}>{selectedPlaylist.name}</Text>
          <Pressable onPress={() => openEditModal(selectedPlaylist)}>
            <Ionicons name="create-outline" size={24} color={COLORS.primary} />
          </Pressable>
        </View>

        <View style={styles.plBanner}>
          <Pressable onPress={() => handleChangeCover(selectedPlaylist)}>
            {selectedPlaylist.coverUri ? (
              <Image source={{ uri: selectedPlaylist.coverUri }} style={styles.plBigCover} />
            ) : (
              <View style={[styles.plBigCover, styles.plCoverFallback]}>
                <Ionicons name="musical-notes" size={32} color={COLORS.primary} />
              </View>
            )}
            <Text style={styles.changeCoverText}>Change Cover</Text>
          </Pressable>
          <View style={{ flex: 1, marginLeft: 14 }}>
            <Text style={styles.plMetaBadge}>
              {selectedPlaylist.isPublic ? "🌐 Public Playlist" : "🔒 Private Playlist"}
            </Text>
            <Text style={styles.plSongCount}>{selectedPlaylist.songs.length} songs</Text>
            <Pressable onPress={openAddSongsModal} style={styles.addSongsBtn}>
              <Ionicons name="add-circle" size={18} color={COLORS.background} />
              <Text style={styles.addSongsBtnText}>Add Songs</Text>
            </Pressable>
          </View>
        </View>

        <FlatList
          data={selectedPlaylist.songs}
          keyExtractor={(item, idx) => `${item.trackId}-${idx}`}
          ListEmptyComponent={
            <Text style={styles.emptyText}>No songs yet. Tap Add Songs above to add any song!</Text>
          }
          renderItem={({ item, index }) => {
            const isPlaying = audioState.currentSong?.trackId === item.trackId && audioState.isPlaying;
            return (
              <Pressable style={styles.trackItem} onPress={() => togglePlaySong(item)}>
                <Image source={{ uri: item.artworkUrl100 }} style={styles.albumArt} />
                <View style={styles.trackInfo}>
                  <Text style={[styles.trackName, isPlaying && { color: COLORS.primary }]} numberOfLines={1}>
                    {item.trackName}
                  </Text>
                  <Text style={styles.artistName} numberOfLines={1}>{item.artistName}</Text>
                </View>
                <Pressable onPress={() => handleMoveSong(index, index - 1)} style={styles.smallBtn}>
                  <Ionicons name="arrow-up" size={18} color={COLORS.textSecondary} />
                </Pressable>
                <Pressable onPress={() => handleMoveSong(index, index + 1)} style={styles.smallBtn}>
                  <Ionicons name="arrow-down" size={18} color={COLORS.textSecondary} />
                </Pressable>
                <Pressable onPress={() => handleRemoveFromPlaylist(item.trackId)} style={styles.smallBtn}>
                  <Ionicons name="trash-outline" size={18} color={COLORS.danger} />
                </Pressable>
              </Pressable>
            );
          }}
        />
        {/* ADD SONGS TO PLAYLIST MODAL */}
        <Modal visible={addSongsVisible} animationType="slide" onRequestClose={() => setAddSongsVisible(false)}>
          <View style={styles.container}>
            <View style={styles.plHeaderRow}>
              <Pressable onPress={() => setAddSongsVisible(false)} style={styles.backBtn}>
                <Ionicons name="close" size={26} color={COLORS.textPrimary} />
              </Pressable>
              <Text style={styles.plHeaderTitle}>Add Songs to {selectedPlaylist.name}</Text>
            </View>
            <TextInput
              value={songQuery}
              onChangeText={handleSongSearch}
              placeholder="Search Hindi, Punjabi, Bollywood songs..."
              placeholderTextColor={COLORS.textSecondary}
              style={styles.modalInput}
            />
            <FlatList
              data={songResults}
              keyExtractor={(item, idx) => `${item.trackId}-${idx}`}
              ListEmptyComponent={
                <Text style={styles.emptyText}>
                  {searchingSongs ? "Searching songs..." : "No songs found."}
                </Text>
              }
              renderItem={({ item }) => {
                const alreadyIn = selectedPlaylist.songs.some((s) => s.trackId === item.trackId);
                return (
                  <View style={styles.trackItem}>
                    <Image source={{ uri: item.artworkUrl100 }} style={styles.albumArt} />
                    <View style={styles.trackInfo}>
                      <Text style={styles.trackName} numberOfLines={1}>{item.trackName}</Text>
                      <Text style={styles.artistName} numberOfLines={1}>{item.artistName}</Text>
                    </View>
                    <Pressable
                      onPress={() => handleAddSongToCurrent(item)}
                      style={[styles.addChip, alreadyIn && { backgroundColor: "#333" }]}
                    >
                      <Text style={[styles.addChipText, alreadyIn && { color: COLORS.textSecondary }]}>
                        {alreadyIn ? "Added" : "+ Add"}
                      </Text>
                    </Pressable>
                  </View>
                );
              }}
            />
          </View>
        </Modal>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.titleRow}>
        <Text style={styles.title}>Your Library</Text>
      </View>

      <View style={styles.tabs}>
        {[
          { key: 'playlists', label: `Playlists (${playlists.length})` },
          { key: 'favorites', label: `Liked (${favorites.length})` },
          { key: 'history', label: `History (${history.length})` },
        ].map((t) => (
          <Pressable
            key={t.key}
            style={[styles.tab, activeTab === t.key && styles.activeTab]}
            onPress={() => setActiveTab(t.key)}
          >
            <Text style={[styles.tabText, activeTab === t.key && styles.activeTabText]}>{t.label}</Text>
          </Pressable>
        ))}
      </View>

      {activeTab === 'playlists' && (
        <View style={{ flex: 1 }}>
          {playlists.length === 0 ? (
            <View style={styles.emptyCard}>
              <Ionicons name="albums" size={50} color="#3E3E3E" />
              <Text style={styles.emptyTitle}>No Playlists Yet</Text>
              <Text style={styles.emptyText}>Tap Create Playlist below to make your first playlist.</Text>
            </View>
          ) : (
            <FlatList
              data={playlists}
              keyExtractor={(item) => item.id}
              contentContainerStyle={{ paddingBottom: 80 }}
              renderItem={({ item }) => (
                <Pressable style={styles.plCard} onPress={() => setSelectedPlaylist(item)}>
                  {item.coverUri ? (
                    <Image source={{ uri: item.coverUri }} style={styles.albumArt} />
                  ) : (
                    <View style={[styles.albumArt, styles.plCoverFallback]}>
                      <Ionicons name="musical-notes" size={24} color={COLORS.primary} />
                    </View>
                  )}
                  <View style={styles.trackInfo}>
                    <Text style={styles.trackName} numberOfLines={1}>{item.name}</Text>
                    <Text style={styles.artistName}>
                      {item.isPublic ? "Public" : "Private"} • {item.songs.length} songs
                    </Text>
                  </View>
                  <Pressable onPress={() => openEditModal(item)} style={styles.smallBtn}>
                    <Ionicons name="pencil-outline" size={20} color={COLORS.textSecondary} />
                  </Pressable>
                  <Pressable onPress={() => handleDeletePlaylist(item)} style={styles.smallBtn}>
                    <Ionicons name="trash-outline" size={20} color={COLORS.danger} />
                  </Pressable>
                </Pressable>
              )}
            />
          )}
          <Pressable onPress={openCreateModal} style={styles.bottomCreateBtn}>
            <Ionicons name="add-circle" size={22} color={COLORS.background} />
            <Text style={styles.bottomCreateText}>Create Playlist</Text>
          </Pressable>
        </View>
      )}

      {activeTab === 'favorites' && (
        <View style={{ flex: 1 }}>
          {favorites.length === 0 ? (
            <View style={styles.emptyCard}>
              <Ionicons name="heart" size={50} color="#3E3E3E" />
              <Text style={styles.emptyTitle}>No Liked Songs</Text>
              <Text style={styles.emptyText}>Tap the heart icon on any song to save it here.</Text>
            </View>
          ) : (
            <FlatList
              data={favorites}
              keyExtractor={(item, index) => item.trackId ? `${item.trackId}-${index}` : index.toString()}
              showsVerticalScrollIndicator={false}
              renderItem={({ item }) => renderTrack(item, true)}
            />
          )}
        </View>
      )}

      {activeTab === 'history' && (
        <View style={{ flex: 1 }}>
          {history.length === 0 ? (
            <View style={styles.emptyCard}>
              <Ionicons name="time" size={50} color="#3E3E3E" />
              <Text style={styles.emptyTitle}>No Listening History</Text>
              <Text style={styles.emptyText}>Songs you play will dynamically appear here.</Text>
            </View>
          ) : (
            <>
              <Pressable onPress={clearHistory} style={styles.clearBtn}>
                <Text style={styles.clearText}>Clear History</Text>
              </Pressable>
              <FlatList
                data={history}
                keyExtractor={(item, index) => item.trackId ? `${item.trackId}-${index}` : index.toString()}
                showsVerticalScrollIndicator={false}
                renderItem={({ item }) => renderTrack(item, false)}
              />
            </>
          )}
        </View>
      )}

      {/* CREATE / EDIT PLAYLIST MODAL */}
      <Modal visible={modalVisible} transparent animationType="fade" onRequestClose={() => setModalVisible(false)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>
              {editingPlaylist ? "Edit Playlist" : "Create Playlist"}
            </Text>
            <TextInput
              value={plName}
              onChangeText={setPlName}
              placeholder="Playlist name"
              placeholderTextColor={COLORS.textSecondary}
              style={styles.modalInput}
            />
            <View style={styles.switchRow}>
              <Text style={styles.switchLabel}>Public Playlist</Text>
              <Switch
                value={plPublic}
                onValueChange={setPlPublic}
                trackColor={{ false: "#333", true: COLORS.primary }}
              />
            </View>
            <View style={styles.modalActions}>
              <Pressable onPress={() => setModalVisible(false)} style={styles.cancelBtn}>
                <Text style={styles.cancelText}>Cancel</Text>
              </Pressable>
              <Pressable onPress={handleSavePlaylist} style={styles.saveBtn}>
                <Text style={styles.saveText}>Save</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, padding: 20, paddingTop: 50 },
  titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 },
  title: { fontSize: 30, fontWeight: "800", color: COLORS.textPrimary },
  newPlBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.primary, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20, gap: 4 },
  newPlText: { color: COLORS.background, fontWeight: '800', fontSize: 13 },
  tabs: { flexDirection: 'row', marginBottom: 20, backgroundColor: COLORS.surfaceElevated, borderRadius: 30, padding: 5 },
  tab: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 25 },
  activeTab: { backgroundColor: '#3E3E3E' },
  tabText: { color: COLORS.textSecondary, fontWeight: '600', fontSize: 12 },
  activeTabText: { color: COLORS.textPrimary },
  clearBtn: { alignSelf: 'flex-end', marginBottom: 12 },
  clearText: { color: COLORS.primary, fontWeight: '700', fontSize: 13 },
  trackItem: { flexDirection: "row", alignItems: "center", marginBottom: 16 },
  plCard: { flexDirection: "row", alignItems: "center", marginBottom: 14, backgroundColor: COLORS.surface, padding: 10, borderRadius: 12 },
  albumArt: { width: 55, height: 55, borderRadius: 6 },
  plCoverFallback: { backgroundColor: COLORS.surfaceElevated, justifyContent: 'center', alignItems: 'center' },
  trackInfo: { flex: 1, marginLeft: 12 },
  trackName: { fontSize: 16, color: COLORS.textPrimary, fontWeight: "500", marginBottom: 4 },
  artistName: { fontSize: 13, color: COLORS.textSecondary },
  smallBtn: { padding: 6 },
  emptyCard: { flex: 1, justifyContent: 'center', alignItems: 'center', marginTop: 40 },
  emptyTitle: { fontSize: 20, fontWeight: '700', color: COLORS.textPrimary, marginTop: 15 },
  emptyText: { color: COLORS.textSecondary, marginTop: 5, textAlign: 'center', marginHorizontal: 20 },
  plHeaderRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 },
  backBtn: { padding: 4 },
  plHeaderTitle: { flex: 1, color: COLORS.textPrimary, fontSize: 20, fontWeight: '800', marginHorizontal: 12 },
  plBanner: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.surface, padding: 14, borderRadius: 14, marginBottom: 18 },
  plBigCover: { width: 80, height: 80, borderRadius: 10 },
  changeCoverText: { color: COLORS.primary, fontSize: 11, fontWeight: '700', textAlign: 'center', marginTop: 6 },
  plMetaBadge: { color: COLORS.primary, fontSize: 13, fontWeight: '700', marginBottom: 4 },
  plSongCount: { color: COLORS.textSecondary, fontSize: 13, marginBottom: 10 },
  addSongsBtn: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', backgroundColor: COLORS.primary, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, gap: 6 },
  addSongsBtnText: { color: COLORS.background, fontWeight: '800', fontSize: 13 },
  addChip: { backgroundColor: COLORS.primary, paddingHorizontal: 12, paddingVertical: 7, borderRadius: 16 },
  addChipText: { color: COLORS.background, fontWeight: '800', fontSize: 12 },
  bottomCreateBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    backgroundColor: COLORS.primary, paddingVertical: 14, borderRadius: 28, gap: 8, marginTop: 10,
  },
  bottomCreateText: { color: COLORS.background, fontWeight: '800', fontSize: 15 },
  modalBackdrop: { flex: 1, backgroundColor: "rgba(0,0,0,0.7)", justifyContent: "center", padding: 20 },
  modalCard: { backgroundColor: COLORS.surface, borderRadius: 16, padding: 18, borderWidth: 1, borderColor: "#333" },
  modalTitle: { color: COLORS.textPrimary, fontSize: 18, fontWeight: "800", marginBottom: 14 },
  modalInput: { backgroundColor: COLORS.surfaceElevated, color: COLORS.textPrimary, borderRadius: 8, paddingHorizontal: 12, height: 44, marginBottom: 14 },
  switchRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 },
  switchLabel: { color: COLORS.textPrimary, fontSize: 14, fontWeight: '600' },
  modalActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 12 },
  cancelBtn: { paddingHorizontal: 14, paddingVertical: 10 },
  cancelText: { color: COLORS.textSecondary, fontWeight: '700' },
  saveBtn: { backgroundColor: COLORS.primary, paddingHorizontal: 18, paddingVertical: 10, borderRadius: 8 },
  saveText: { color: COLORS.background, fontWeight: '800' },
});

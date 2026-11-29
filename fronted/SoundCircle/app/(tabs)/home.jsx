import React, { useState, useEffect, useRef, useCallback } from "react";
import { View, Text, StyleSheet, Pressable, FlatList, TextInput, ScrollView, Alert, Share, Modal } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Link, useFocusEffect } from "expo-router";
import * as Haptics from '../../services/haptics';
import AsyncStorage from '@react-native-async-storage/async-storage';
import MusicLoader from "../../components/MusicLoader";
import MusicCard from "../../components/MusicCard";
import Player from "../../components/Player";
import FullPlayerModal from "../../components/FullPlayerModal";
import RoomCard from "../../components/RoomCard";
import useSocket from "../../hooks/useSocket";
import audioManager from "../../services/audioManager";
import { searchIndianSongs } from '../../services/musicApi';
import { getActiveRoom, clearActiveRoom } from '../../services/room';
import { getPlaylists, createPlaylist, addSongToPlaylist } from '../../services/playlists';
import { COLORS, INDIAN_CATEGORIES, DEFAULT_MUSIC_QUERY, STORAGE_KEYS } from '../../constants/config';

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export default function Home() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(DEFAULT_MUSIC_QUERY);
  const searchTimeoutRef = useRef(null);

  const [songs, setSongs] = useState([]);
  const [loadingSongs, setLoadingSongs] = useState(true);
  const songsRef = useRef([]);

  const [audioState, setAudioState] = useState({
    currentSong: null,
    isPlaying: false,
    currentTime: 0,
    duration: 0,
    playbackSpeed: 1.0,
    quality: "160kbps",
    eqPreset: "Normal",
    crossfade: false,
    gapless: true,
    sleepTimerMinutes: 0,
    sleepRemainingSec: 0,
  });
  const [currentIndex, setCurrentIndex] = useState(-1);
  const currentIndexRef = useRef(-1);

  const [isShuffle, setIsShuffle] = useState(false);
  const [isRepeat, setIsRepeat] = useState(false);
  const shuffleRef = useRef(false);
  const repeatRef = useRef(false);
  const loadAndPlayRef = useRef(null);

  useEffect(() => {
    songsRef.current = songs;
    currentIndexRef.current = currentIndex;
    shuffleRef.current = isShuffle;
    repeatRef.current = isRepeat;
  }, [songs, currentIndex, isShuffle, isRepeat]);

  const [fullPlayerVisible, setFullPlayerVisible] = useState(false);
  const [playlistModalSong, setPlaylistModalSong] = useState(null);
  const [playlists, setPlaylists] = useState([]);
  const [newPlaylistName, setNewPlaylistName] = useState("");

  // Sync Configs
  const [activeRoom, setActiveRoom] = useState(null);

  useEffect(() => {
    return audioManager.subscribe(setAudioState);
  }, []);

  const saveToHistory = useCallback(async (song) => {
    try {
      const hJSON = await AsyncStorage.getItem(STORAGE_KEYS.HISTORY);
      let history = hJSON ? JSON.parse(hJSON) : [];
      history = history.filter(s => s.trackId !== song.trackId);
      history.unshift(song);
      await AsyncStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(history.slice(0, 50)));
    } catch (_e) { }
  }, []);

  const remoteLoadAndPlay = useCallback(async (index, remoteSong) => {
    setCurrentIndex(index);
    await audioManager.playSong(remoteSong);
    saveToHistory(remoteSong);
  }, [saveToHistory]);

  const remotePause = useCallback(() => {
    audioManager.pause();
  }, []);

  const { connected, emitPlay, emitPause } = useSocket(activeRoom, {
    onSyncPlay: (data) => {
      if (data?.songData) remoteLoadAndPlay(data.index, data.songData);
    },
    onSyncPause: () => {
      remotePause();
    },
  });

  useFocusEffect(
    useCallback(() => {
      getActiveRoom().then((room) => setActiveRoom(room || null));
    }, [])
  );

  const fetchMusic = useCallback(async (term) => {
    setLoadingSongs(true);
    try {
      const results = await searchIndianSongs(term || DEFAULT_MUSIC_QUERY, 20);
      setSongs(results);
    } catch (_e) {
      setSongs([]);
    } finally {
      setLoadingSongs(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    searchIndianSongs(DEFAULT_MUSIC_QUERY, 20)
      .then((results) => {
        if (!cancelled) setSongs(results);
      })
      .catch(() => {
        if (!cancelled) setSongs([]);
      })
      .finally(() => {
        if (!cancelled) setLoadingSongs(false);
      });

    return () => {
      cancelled = true;
      if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
    };
  }, []);

  const handleSearch = (text) => {
    setSearchQuery(text);
    if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
    searchTimeoutRef.current = setTimeout(() => {
      fetchMusic(text.trim() ? text : selectedCategory);
    }, 500);
  };

  const handleSelectCategory = (categoryQuery) => {
    Haptics.selectionAsync();
    setSelectedCategory(categoryQuery);
    setSearchQuery("");
    fetchMusic(categoryQuery);
  };

  const leaveCircle = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await clearActiveRoom();
    setActiveRoom(null);
  };

  const addToFavorites = async (song) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    try {
      const pJSON = await AsyncStorage.getItem(STORAGE_KEYS.FAVORITES);
      let p = pJSON ? JSON.parse(pJSON) : [];
      if (!p.find(s => s.trackId === song.trackId)) {
        p.unshift(song);
        await AsyncStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify(p));
        Alert.alert("Liked Songs", `${song.trackName} added to your Liked Songs!`);
      } else {
        Alert.alert("Already Liked", "This song is already in your Liked Songs!");
      }
    } catch (_e) { }
  };

  const openAddToPlaylist = async (song) => {
    Haptics.selectionAsync();
    const list = await getPlaylists();
    setPlaylists(list);
    setPlaylistModalSong(song);
  };

  const handlePickPlaylist = async (playlistId) => {
    if (!playlistModalSong) return;
    const { added } = await addSongToPlaylist(playlistId, playlistModalSong);
    setPlaylistModalSong(null);
    Alert.alert(
      added ? "Added" : "Already Added",
      added ? "Song added to playlist!" : "Song is already in this playlist."
    );
  };

  const handleQuickCreatePlaylist = async () => {
    if (!newPlaylistName.trim() || !playlistModalSong) return;
    const created = await createPlaylist({ name: newPlaylistName, isPublic: true });
    await addSongToPlaylist(created.id, playlistModalSong);
    setNewPlaylistName("");
    setPlaylistModalSong(null);
    Alert.alert("Playlist Created", `Added song to "${created.name}".`);
  };

  const shareSong = async (song) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    try {
      await Share.share({
        message: `Listen to "${song.trackName}" by ${song.artistName} on SoundCircle! 🎵\n${song.trackViewUrl || song.previewUrl}`,
        title: 'Share Music'
      });
    } catch (_error) { }
  };

  const loadAndPlay = useCallback(async (index) => {
    const list = songsRef.current;
    if (index < 0 || index >= list.length) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const song = list[index];
    if (!song?.previewUrl) return;

    setCurrentIndex(index);
    emitPlay(index, song);
    saveToHistory(song);

    await audioManager.playSong(song, () => {
      const curIdx = currentIndexRef.current;
      const curList = songsRef.current;
      if (repeatRef.current) {
        loadAndPlayRef.current?.(curIdx);
      } else if (shuffleRef.current && curList.length > 1) {
        loadAndPlayRef.current?.(Math.floor(Math.random() * curList.length));
      } else if (curIdx + 1 < curList.length) {
        loadAndPlayRef.current?.(curIdx + 1);
      }
    });
  }, [emitPlay, saveToHistory]);

  useEffect(() => {
    loadAndPlayRef.current = loadAndPlay;
  }, [loadAndPlay]);

  const togglePlayPause = () => {
    if (!audioState.currentSong) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (audioState.isPlaying) {
      audioManager.pause();
      emitPause();
    } else {
      audioManager.resume();
      emitPlay(currentIndex, audioState.currentSong);
    }
  };

  const playNext = () => {
    if (songs.length === 0) return;
    loadAndPlay(isShuffle ? Math.floor(Math.random() * songs.length) : (currentIndex + 1) % songs.length);
  };

  const playPrevious = () => {
    if (songs.length === 0) return;
    loadAndPlay(currentIndex - 1 < 0 ? songs.length - 1 : currentIndex - 1);
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={{ padding: 15, paddingTop: 50, paddingBottom: 110 }} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.greeting}>{getGreeting()}</Text>
          <View style={styles.headerIcons}>
            <Ionicons name="musical-notes" size={24} color={COLORS.primary} style={styles.iconMargin} />
            <Link href="/(tabs)/profile" asChild>
              <Pressable>
                <Ionicons name="person-circle-outline" size={28} color={COLORS.textPrimary} />
              </Pressable>
            </Link>
          </View>
        </View>

        <RoomCard roomId={activeRoom} connected={connected} onLeave={leaveCircle} />

        <View style={styles.searchBox}>
          <Ionicons name="search" size={20} color={COLORS.textSecondary} />
          <TextInput
            value={searchQuery}
            onChangeText={handleSearch}
            placeholder="Search Hindi, Punjabi, Bollywood songs..."
            placeholderTextColor={COLORS.textSecondary}
            style={styles.searchInput}
          />
          {searchQuery.length > 0 && (
            <Pressable onPress={() => handleSearch("")}>
              <Ionicons name="close-circle" size={20} color={COLORS.textSecondary} />
            </Pressable>
          )}
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipsRow}>
          {INDIAN_CATEGORIES.map((cat) => {
            const active = !searchQuery && selectedCategory === cat.query;
            return (
              <Pressable
                key={cat.query}
                onPress={() => handleSelectCategory(cat.query)}
                style={[styles.chip, active && styles.chipActive]}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>{cat.label}</Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <View style={styles.grid}>
          <Link href="/room/create" asChild>
            <Pressable style={styles.gridItem} onPress={() => Haptics.selectionAsync()}>
              <Ionicons name="headset" size={26} color={COLORS.primary} style={styles.gridIcon} />
              <Text style={styles.gridText}>Start a Circle</Text>
            </Pressable>
          </Link>
          <Link href="/room/join" asChild>
            <Pressable style={styles.gridItem} onPress={() => Haptics.selectionAsync()}>
              <Ionicons name="enter" size={26} color={COLORS.primary} style={styles.gridIcon} />
              <Text style={styles.gridText}>Join a Circle</Text>
            </Pressable>
          </Link>
        </View>

        <Text style={styles.sectionTitle}>
          {searchQuery ? 'Top Indian Results' : INDIAN_CATEGORIES.find(c => c.query === selectedCategory)?.label || 'Made for you'}
        </Text>
        {loadingSongs ? (
          <View style={{ marginTop: 40, marginBottom: 20 }}>
            <MusicLoader color={COLORS.primary} />
          </View>
        ) : (
          <FlatList
            data={songs}
            keyExtractor={(item, index) => item.trackId ? `${item.trackId}-${index}` : index.toString()}
            scrollEnabled={false}
            ListEmptyComponent={
              <Text style={{ color: COLORS.textSecondary, textAlign: 'center', marginTop: 30 }}>
                No Indian songs found. Try another search!
              </Text>
            }
            renderItem={({ item, index }) => (
              <MusicCard
                song={item}
                isActive={audioState.currentSong?.trackId === item.trackId}
                isPlaying={audioState.isPlaying}
                onPress={() => loadAndPlay(index)}
                onAddToPlaylist={() => openAddToPlaylist(item)}
                onLike={() => addToFavorites(item)}
                onShare={() => shareSong(item)}
              />
            )}
          />
        )}
      </ScrollView>

      <Player
        song={audioState.currentSong}
        isPlaying={audioState.isPlaying}
        playbackTime={audioState.currentTime}
        playbackDuration={audioState.duration}
        isShuffle={isShuffle}
        isRepeat={isRepeat}
        onTogglePlay={togglePlayPause}
        onNext={playNext}
        onPrev={playPrevious}
        onToggleShuffle={() => setIsShuffle(!isShuffle)}
        onToggleRepeat={() => setIsRepeat(!isRepeat)}
        onSeek={(sec) => audioManager.seekTo(sec)}
        onOpenFull={() => setFullPlayerVisible(true)}
      />

      <FullPlayerModal
        visible={fullPlayerVisible}
        onClose={() => setFullPlayerVisible(false)}
        audioState={audioState}
        isShuffle={isShuffle}
        isRepeat={isRepeat}
        onTogglePlay={togglePlayPause}
        onNext={playNext}
        onPrev={playPrevious}
        onToggleShuffle={() => setIsShuffle(!isShuffle)}
        onToggleRepeat={() => setIsRepeat(!isRepeat)}
      />

      {/* ADD TO PLAYLIST MODAL */}
      <Modal visible={Boolean(playlistModalSong)} transparent animationType="fade" onRequestClose={() => setPlaylistModalSong(null)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Add to Playlist</Text>
            <View style={styles.quickRow}>
              <TextInput
                value={newPlaylistName}
                onChangeText={setNewPlaylistName}
                placeholder="New playlist name..."
                placeholderTextColor={COLORS.textSecondary}
                style={styles.modalInput}
              />
              <Pressable onPress={handleQuickCreatePlaylist} style={styles.modalAddBtn}>
                <Text style={styles.modalAddText}>Create</Text>
              </Pressable>
            </View>
            <ScrollView style={{ maxHeight: 220 }}>
              {playlists.length === 0 ? (
                <Text style={{ color: COLORS.textSecondary, textAlign: 'center', paddingVertical: 14 }}>
                  No playlists yet. Create one above!
                </Text>
              ) : (
                playlists.map((pl) => (
                  <Pressable key={pl.id} onPress={() => handlePickPlaylist(pl.id)} style={styles.playlistOption}>
                    <Ionicons name="musical-notes" size={20} color={COLORS.primary} />
                    <Text style={styles.playlistOptionText}>{pl.name}</Text>
                    <Text style={styles.playlistCount}>{pl.songs.length} songs</Text>
                  </Pressable>
                ))
              )}
            </ScrollView>
            <Pressable onPress={() => setPlaylistModalSong(null)} style={styles.modalCloseBtn}>
              <Text style={styles.modalCloseText}>Cancel</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 16 },
  greeting: { fontSize: 24, fontWeight: "700", color: COLORS.textPrimary },
  headerIcons: { flexDirection: "row", alignItems: "center" },
  iconMargin: { marginRight: 14 },
  searchBox: { flexDirection: "row", backgroundColor: COLORS.surfaceElevated, alignItems: "center", paddingHorizontal: 15, height: 45, borderRadius: 8, marginBottom: 14 },
  searchInput: { flex: 1, marginLeft: 10, color: COLORS.textPrimary, fontSize: 15 },
  chipsRow: { marginBottom: 18 },
  chip: { backgroundColor: COLORS.surfaceElevated, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, marginRight: 8 },
  chipActive: { backgroundColor: COLORS.primary },
  chipText: { color: COLORS.textPrimary, fontSize: 13, fontWeight: "600" },
  chipTextActive: { color: COLORS.background, fontWeight: "700" },
  grid: { flexDirection: "row", justifyContent: "space-between", marginBottom: 22 },
  gridItem: { flex: 1, backgroundColor: COLORS.surfaceElevated, borderRadius: 8, height: 58, flexDirection: "row", alignItems: "center", marginHorizontal: 4 },
  gridIcon: { marginHorizontal: 12 },
  gridText: { color: COLORS.textPrimary, fontWeight: "700", fontSize: 13, flex: 1 },
  sectionTitle: { fontSize: 22, fontWeight: "700", color: COLORS.textPrimary, marginBottom: 15 },
  modalBackdrop: { flex: 1, backgroundColor: "rgba(0,0,0,0.7)", justifyContent: "center", padding: 20 },
  modalCard: { backgroundColor: COLORS.surface, borderRadius: 16, padding: 18, borderWidth: 1, borderColor: "#333" },
  modalTitle: { color: COLORS.textPrimary, fontSize: 18, fontWeight: "800", marginBottom: 14 },
  quickRow: { flexDirection: "row", alignItems: "center", marginBottom: 14, gap: 8 },
  modalInput: { flex: 1, backgroundColor: COLORS.surfaceElevated, color: COLORS.textPrimary, borderRadius: 8, paddingHorizontal: 12, height: 42 },
  modalAddBtn: { backgroundColor: COLORS.primary, paddingHorizontal: 14, height: 42, borderRadius: 8, justifyContent: "center" },
  modalAddText: { color: COLORS.background, fontWeight: "700" },
  playlistOption: { flexDirection: "row", alignItems: "center", paddingVertical: 12, borderBottomWidth: 0.5, borderColor: "#282828" },
  playlistOptionText: { flex: 1, color: COLORS.textPrimary, fontSize: 15, fontWeight: "600", marginLeft: 10 },
  playlistCount: { color: COLORS.textSecondary, fontSize: 12 },
  modalCloseBtn: { marginTop: 14, alignItems: "center", paddingVertical: 10 },
  modalCloseText: { color: COLORS.textSecondary, fontWeight: "700" },
});

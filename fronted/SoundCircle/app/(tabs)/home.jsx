import React, { useState, useEffect, useRef, useCallback } from "react";
import { createAudioPlayer, setAudioModeAsync } from "expo-audio";
import { View, Text, StyleSheet, Pressable, FlatList, TextInput, ScrollView, Alert, Share } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Link, useFocusEffect } from "expo-router";
import * as Haptics from '../../services/haptics';
import AsyncStorage from '@react-native-async-storage/async-storage';
import MusicLoader from "../../components/MusicLoader";
import MusicCard from "../../components/MusicCard";
import Player from "../../components/Player";
import RoomCard from "../../components/RoomCard";
import useSocket from "../../hooks/useSocket";
import { searchIndianSongs } from '../../services/musicApi';
import { getActiveRoom, clearActiveRoom } from '../../services/room';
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

  // Audio Configs
  const playerRef = useRef(null);
  const subscriptionRef = useRef(null);
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [currentSong, setCurrentSong] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackTime, setPlaybackTime] = useState(0);
  const [playbackDuration, setPlaybackDuration] = useState(0);
  const [isShuffle, setIsShuffle] = useState(false);
  const [isRepeat, setIsRepeat] = useState(false);

  // Sync Configs
  const [activeRoom, setActiveRoom] = useState(null);

  const cleanupPlayer = useCallback(() => {
    if (subscriptionRef.current) {
      subscriptionRef.current.remove();
      subscriptionRef.current = null;
    }
    if (playerRef.current) {
      playerRef.current.remove();
      playerRef.current = null;
    }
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

  const attachStatusListener = useCallback((player, onFinish) => {
    subscriptionRef.current = player.addListener('playbackStatusUpdate', (status) => {
      if (typeof status.currentTime === 'number') setPlaybackTime(status.currentTime);
      if (typeof status.duration === 'number' && status.duration > 0) setPlaybackDuration(status.duration);
      if (status.didJustFinish && onFinish) onFinish();
    });
  }, []);

  const remoteLoadAndPlay = useCallback(async (index, remoteSong) => {
    cleanupPlayer();
    setPlaybackTime(0);
    setPlaybackDuration(remoteSong.duration || 0);
    try {
      const newPlayer = createAudioPlayer({ uri: remoteSong.previewUrl });
      playerRef.current = newPlayer;
      newPlayer.play();
      setCurrentIndex(index);
      setCurrentSong(remoteSong);
      setIsPlaying(true);
      saveToHistory(remoteSong);
      attachStatusListener(newPlayer);
    } catch (_e) { }
  }, [cleanupPlayer, saveToHistory, attachStatusListener]);

  const remotePause = useCallback(async () => {
    if (playerRef.current) {
      playerRef.current.pause();
      setIsPlaying(false);
    }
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
    const configureAudio = async () => {
      try {
        await setAudioModeAsync({
          playsInSilentMode: true,
          shouldPlayInBackground: true,
          interruptionMode: 'doNotMix',
          shouldRouteThroughEarpiece: false,
        });
      } catch (_e) { }
    };
    configureAudio();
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
      cleanupPlayer();
    };
  }, [cleanupPlayer]);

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

  const addToPlaylist = async (song) => {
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

  const shareSong = async (song) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    try {
      await Share.share({
        message: `Listen to "${song.trackName}" by ${song.artistName} on SoundCircle! 🎵\n${song.trackViewUrl || song.previewUrl}`,
        title: 'Share Music'
      });
    } catch (_error) { }
  };

  const loadAndPlay = async (index) => {
    if (index < 0 || index >= songs.length) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const song = songs[index];
    if (!song.previewUrl) return;

    emitPlay(index, song);
    cleanupPlayer();
    setPlaybackTime(0);
    setPlaybackDuration(song.duration || 0);

    try {
      const newPlayer = createAudioPlayer({ uri: song.previewUrl });
      playerRef.current = newPlayer;
      newPlayer.play();
      setCurrentIndex(index);
      setCurrentSong(song);
      setIsPlaying(true);
      saveToHistory(song);

      attachStatusListener(newPlayer, () => {
        if (isRepeat) {
          loadAndPlay(index);
        } else if (isShuffle && songs.length > 1) {
          loadAndPlay(Math.floor(Math.random() * songs.length));
        } else if (index + 1 < songs.length) {
          loadAndPlay(index + 1);
        } else {
          setIsPlaying(false);
        }
      });
    } catch (_e) { }
  };

  const togglePlayPause = async () => {
    if (!playerRef.current) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (isPlaying) {
      playerRef.current.pause();
      setIsPlaying(false);
      emitPause();
    } else {
      playerRef.current.play();
      setIsPlaying(true);
      emitPlay(currentIndex, currentSong);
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
                isActive={currentSong?.trackId === item.trackId}
                isPlaying={isPlaying}
                onPress={() => loadAndPlay(index)}
                onLike={() => addToPlaylist(item)}
                onShare={() => shareSong(item)}
              />
            )}
          />
        )}
      </ScrollView>

      <Player
        song={currentSong}
        isPlaying={isPlaying}
        playbackTime={playbackTime}
        playbackDuration={playbackDuration}
        isShuffle={isShuffle}
        isRepeat={isRepeat}
        onTogglePlay={togglePlayPause}
        onNext={playNext}
        onPrev={playPrevious}
        onToggleShuffle={() => setIsShuffle(!isShuffle)}
        onToggleRepeat={() => setIsRepeat(!isRepeat)}
      />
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
});

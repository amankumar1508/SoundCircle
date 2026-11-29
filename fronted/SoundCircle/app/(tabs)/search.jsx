import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  FlatList,
  Image,
  Pressable,
  Alert
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from '../../services/haptics';
import audioManager from "../../services/audioManager";
import MusicLoader from "../../components/MusicLoader";
import { searchIndianSongs, formatDuration } from "../../services/musicApi";
import { COLORS, STORAGE_KEYS } from "../../constants/config";

const QUICK_INDIAN_SEARCHES = [
  "Arijit Singh",
  "Diljit Dosanjh",
  "Shreya Ghoshal",
  "AP Dhillon",
  "Anirudh",
  "Pritam",
];

export default function Search() {
  const [search, setSearch] = useState("");
  const [songs, setSongs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [audioState, setAudioState] = useState({ currentSong: null, isPlaying: false });

  useEffect(() => {
    return audioManager.subscribe(setAudioState);
  }, []);

  useEffect(() => {
    if (!search.trim()) return;

    const delayDebounceFn = setTimeout(() => {
      setLoading(true);
      searchIndianSongs(search, 20)
        .then(results => setSongs(results))
        .catch(() => setSongs([]))
        .finally(() => setLoading(false));
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [search]);

  const handleSearchChange = (text) => {
    setSearch(text);
    if (!text.trim()) setSongs([]);
  };

  async function togglePlaySong(song) {
    if (!song.previewUrl) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (audioState.currentSong?.trackId === song.trackId && audioState.isPlaying) {
      audioManager.pause();
    } else {
      await audioManager.playSong(song);
    }
  }

  const saveToFavorites = async (song) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEYS.FAVORITES);
      const favs = raw ? JSON.parse(raw) : [];
      if (!favs.find((s) => s.trackId === song.trackId)) {
        favs.unshift(song);
        await AsyncStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify(favs));
        Alert.alert("Liked Songs", `${song.trackName} added to Liked Songs!`);
      } else {
        Alert.alert("Already Liked", "This song is already in your Liked Songs.");
      }
    } catch (_e) { }
  };

  const renderSong = ({ item }) => {
    const isPlaying = audioState.currentSong?.trackId === item.trackId && audioState.isPlaying;
    return (
      <View style={styles.songItem}>
        <Image source={{ uri: item.artworkUrl100 }} style={styles.songImage} />
        <View style={styles.songDetails}>
          <Text style={[styles.songName, isPlaying && { color: COLORS.primary }]} numberOfLines={1}>
            {item.trackName}
          </Text>
          <Text style={styles.songArtist} numberOfLines={1}>
            {item.artistName}{item.duration ? ` • ${formatDuration(item.duration)}` : ''}
          </Text>
        </View>
        <Pressable style={styles.iconBtn} onPress={() => saveToFavorites(item)}>
          <Ionicons name="heart-outline" size={20} color={COLORS.textSecondary} />
        </Pressable>
        {item.previewUrl ? (
          <Pressable style={styles.songPlayBtn} onPress={() => togglePlaySong(item)}>
            <Ionicons name={isPlaying ? "pause" : "play"} size={16} color={COLORS.background} />
          </Pressable>
        ) : null}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Search Indian Music</Text>

      <View style={styles.searchBox}>
        <Ionicons name="search-outline" size={22} color={COLORS.textSecondary} />
        <TextInput
          value={search}
          onChangeText={handleSearchChange}
          placeholder="Search Hindi, Punjabi, Tamil songs..."
          placeholderTextColor={COLORS.textSecondary}
          style={styles.input}
        />
        {search.length > 0 && (
          <Pressable onPress={() => handleSearchChange("")}>
            <Ionicons name="close-circle" size={20} color={COLORS.textSecondary} />
          </Pressable>
        )}
      </View>

      {loading && (
        <View style={{ marginTop: 40, marginBottom: 20 }}>
          <MusicLoader color={COLORS.primary} />
        </View>
      )}

      {search.trim().length > 0 && !loading && (
        <FlatList
          data={songs}
          keyExtractor={(item, index) => item.trackId ? `${item.trackId}-${index}` : index.toString()}
          renderItem={renderSong}
          contentContainerStyle={{ marginTop: 20, paddingBottom: 20 }}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <Text style={{ textAlign: 'center', color: COLORS.textSecondary, marginTop: 20 }}>No songs found.</Text>
          }
        />
      )}

      {!search.trim() && (
        <View style={styles.empty}>
          <Ionicons name="musical-notes-outline" size={45} color={COLORS.primary} />
          <Text style={styles.emptyTitle}>Discover Indian Hits</Text>
          <Text style={styles.emptyText}>Tap an artist or search any Bollywood, Punjabi, or regional track.</Text>
          <View style={styles.tagsWrap}>
            {QUICK_INDIAN_SEARCHES.map((tag) => (
              <Pressable key={tag} style={styles.tagChip} onPress={() => setSearch(tag)}>
                <Text style={styles.tagText}>{tag}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, padding: 20, paddingTop: 50 },
  title: { fontSize: 27, fontWeight: "800", color: COLORS.textPrimary, marginBottom: 20 },
  searchBox: {
    height: 50, backgroundColor: COLORS.surfaceElevated, borderRadius: 12,
    flexDirection: "row", alignItems: "center", paddingHorizontal: 15,
  },
  input: { flex: 1, marginLeft: 10, color: COLORS.textPrimary, fontSize: 15 },
  empty: { alignItems: "center", marginTop: 50 },
  emptyTitle: { fontSize: 18, fontWeight: "700", color: COLORS.textPrimary, marginTop: 15 },
  emptyText: { color: COLORS.textSecondary, fontSize: 13, marginTop: 6, textAlign: "center", paddingHorizontal: 20 },
  tagsWrap: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", marginTop: 22, gap: 10 },
  tagChip: { backgroundColor: COLORS.surfaceElevated, paddingHorizontal: 14, paddingVertical: 9, borderRadius: 20 },
  tagText: { color: COLORS.textPrimary, fontSize: 13, fontWeight: "600" },
  songItem: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.surface,
    padding: 12, borderRadius: 12, marginBottom: 10,
  },
  songImage: { width: 48, height: 48, borderRadius: 8 },
  songDetails: { flex: 1, marginLeft: 12 },
  songName: { fontSize: 14, color: COLORS.textPrimary, fontWeight: '700' },
  songArtist: { fontSize: 12, color: COLORS.textSecondary, marginTop: 3 },
  iconBtn: { padding: 8, marginRight: 4 },
  songPlayBtn: {
    width: 34, height: 34, borderRadius: 17, backgroundColor: COLORS.primary,
    justifyContent: 'center', alignItems: 'center',
  },
});

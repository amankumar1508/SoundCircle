import React, { useState, useEffect, useRef } from "react";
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
import { createAudioPlayer } from "expo-audio";
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from '../../services/haptics';
import MusicLoader from "../../components/MusicLoader";
import { searchIndianSongs, formatDuration } from "../../services/musicApi";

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
  const playerRef = useRef(null);
  const subscriptionRef = useRef(null);
  const [playingId, setPlayingId] = useState(null);

  // Debounce Indian music search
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

  const cleanupPlayer = () => {
    if (subscriptionRef.current) {
      subscriptionRef.current.remove();
      subscriptionRef.current = null;
    }
    if (playerRef.current) {
      playerRef.current.remove();
      playerRef.current = null;
    }
  };

  useEffect(() => {
    return () => cleanupPlayer();
  }, []);

  async function playSound(previewUrl, trackId) {
    if (!previewUrl) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    cleanupPlayer();

    if (playingId === trackId) {
      setPlayingId(null);
      return;
    }

    try {
      const newPlayer = createAudioPlayer({ uri: previewUrl });
      playerRef.current = newPlayer;
      newPlayer.play();
      setPlayingId(trackId);
      subscriptionRef.current = newPlayer.addListener('playbackStatusUpdate', (status) => {
        if (status.didJustFinish) setPlayingId(null);
      });
    } catch (_err) { }
  }

  const saveToFavorites = async (song) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    try {
      const raw = await AsyncStorage.getItem('favorites');
      const favs = raw ? JSON.parse(raw) : [];
      if (!favs.find((s) => s.trackId === song.trackId)) {
        favs.unshift(song);
        await AsyncStorage.setItem('favorites', JSON.stringify(favs));
        Alert.alert("Liked Songs", `${song.trackName} added to Liked Songs!`);
      } else {
        Alert.alert("Already Liked", "This song is already in your Liked Songs.");
      }
    } catch (_e) { }
  };

  const renderSong = ({ item }) => {
    const isPlaying = playingId === item.trackId;
    return (
      <View style={styles.songItem}>
        <Image source={{ uri: item.artworkUrl100 }} style={styles.songImage} />
        <View style={styles.songDetails}>
          <Text style={[styles.songName, isPlaying && { color: '#1DB954' }]} numberOfLines={1}>
            {item.trackName}
          </Text>
          <Text style={styles.songArtist} numberOfLines={1}>
            {item.artistName}{item.duration ? ` • ${formatDuration(item.duration)}` : ''}
          </Text>
        </View>
        <Pressable style={styles.iconBtn} onPress={() => saveToFavorites(item)}>
          <Ionicons name="heart-outline" size={20} color="#A7A7A7" />
        </Pressable>
        {item.previewUrl ? (
          <Pressable style={styles.songPlayBtn} onPress={() => playSound(item.previewUrl, item.trackId)}>
            <Ionicons name={isPlaying ? "stop" : "play"} size={16} color="#121212" />
          </Pressable>
        ) : null}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Search Indian Music</Text>

      <View style={styles.searchBox}>
        <Ionicons name="search-outline" size={22} color="#A7A7A7" />
        <TextInput
          value={search}
          onChangeText={handleSearchChange}
          placeholder="Search Hindi, Punjabi, Tamil songs..."
          placeholderTextColor="#A7A7A7"
          style={styles.input}
        />
        {search.length > 0 && (
          <Pressable onPress={() => handleSearchChange("")}>
            <Ionicons name="close-circle" size={20} color="#A7A7A7" />
          </Pressable>
        )}
      </View>

      {loading && (
        <View style={{ marginTop: 40, marginBottom: 20 }}>
          <MusicLoader color="#1DB954" />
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
            <Text style={{ textAlign: 'center', color: '#A7A7A7', marginTop: 20 }}>No songs found.</Text>
          }
        />
      )}

      {!search.trim() && (
        <View style={styles.empty}>
          <Ionicons name="musical-notes-outline" size={45} color="#1DB954" />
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
  container: { flex: 1, backgroundColor: "#121212", padding: 20, paddingTop: 50 },
  title: { fontSize: 27, fontWeight: "800", color: "#FFFFFF", marginBottom: 20 },
  searchBox: {
    height: 50, backgroundColor: "#282828", borderRadius: 12,
    flexDirection: "row", alignItems: "center", paddingHorizontal: 15,
  },
  input: { flex: 1, marginLeft: 10, color: "#FFFFFF", fontSize: 15 },
  empty: { alignItems: "center", marginTop: 50 },
  emptyTitle: { fontSize: 18, fontWeight: "700", color: "#FFFFFF", marginTop: 15 },
  emptyText: { color: "#A7A7A7", fontSize: 13, marginTop: 6, textAlign: "center", paddingHorizontal: 20 },
  tagsWrap: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", marginTop: 22, gap: 10 },
  tagChip: { backgroundColor: "#282828", paddingHorizontal: 14, paddingVertical: 9, borderRadius: 20 },
  tagText: { color: "#FFFFFF", fontSize: 13, fontWeight: "600" },
  songItem: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#1A1A1A',
    padding: 12, borderRadius: 12, marginBottom: 10,
  },
  songImage: { width: 48, height: 48, borderRadius: 8 },
  songDetails: { flex: 1, marginLeft: 12 },
  songName: { fontSize: 14, color: '#FFFFFF', fontWeight: '700' },
  songArtist: { fontSize: 12, color: '#A7A7A7', marginTop: 3 },
  iconBtn: { padding: 8, marginRight: 4 },
  songPlayBtn: {
    width: 34, height: 34, borderRadius: 17, backgroundColor: '#1DB954',
    justifyContent: 'center', alignItems: 'center',
  },
});

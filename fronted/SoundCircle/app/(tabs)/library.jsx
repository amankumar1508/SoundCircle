import React, { useState, useRef, useEffect, useCallback } from "react";
import { View, Text, StyleSheet, Pressable, FlatList, Image } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "expo-router";
import { createAudioPlayer } from "expo-audio";
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from '../../services/haptics';
import { formatDuration } from '../../services/musicApi';

export default function Library() {
  const [activeTab, setActiveTab] = useState('playlists');
  const [history, setHistory] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [playingId, setPlayingId] = useState(null);

  const playerRef = useRef(null);
  const subscriptionRef = useRef(null);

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

  useEffect(() => {
    return () => cleanupPlayer();
  }, [cleanupPlayer]);

  useFocusEffect(
    useCallback(() => {
      const loadMemory = async () => {
        const h = await AsyncStorage.getItem('history');
        if (h) setHistory(JSON.parse(h));

        const f = await AsyncStorage.getItem('favorites');
        if (f) setFavorites(JSON.parse(f));
      };
      loadMemory();
    }, [])
  );

  const togglePlaySong = (item) => {
    if (!item.previewUrl) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    cleanupPlayer();

    if (playingId === item.trackId) {
      setPlayingId(null);
      return;
    }

    try {
      const newPlayer = createAudioPlayer({ uri: item.previewUrl });
      playerRef.current = newPlayer;
      newPlayer.play();
      setPlayingId(item.trackId);
      subscriptionRef.current = newPlayer.addListener('playbackStatusUpdate', (status) => {
        if (status.didJustFinish) setPlayingId(null);
      });
    } catch (_e) { }
  };

  const removeFavorite = async (trackId) => {
    Haptics.selectionAsync();
    const updated = favorites.filter((s) => s.trackId !== trackId);
    setFavorites(updated);
    await AsyncStorage.setItem('favorites', JSON.stringify(updated));
    if (playingId === trackId) {
      cleanupPlayer();
      setPlayingId(null);
    }
  };

  const clearHistory = async () => {
    Haptics.selectionAsync();
    setHistory([]);
    await AsyncStorage.removeItem('history');
  };

  const renderTrack = (item, allowRemove) => {
    const isPlaying = playingId === item.trackId;
    return (
      <Pressable style={styles.trackItem} onPress={() => togglePlaySong(item)}>
        <Image source={{ uri: item.artworkUrl100 }} style={styles.albumArt} />
        <View style={styles.trackInfo}>
          <Text style={[styles.trackName, isPlaying && { color: '#1DB954' }]} numberOfLines={1}>
            {item.trackName}
          </Text>
          <Text style={styles.artistName} numberOfLines={1}>
            {item.artistName}{item.duration ? ` • ${formatDuration(item.duration)}` : ''}
          </Text>
        </View>
        <Ionicons
          name={isPlaying ? "pause-circle" : "play-circle"}
          size={28}
          color={isPlaying ? "#1DB954" : "#FFFFFF"}
          style={{ marginRight: allowRemove ? 10 : 0 }}
        />
        {allowRemove && (
          <Pressable onPress={() => removeFavorite(item.trackId)} style={{ padding: 4 }}>
            <Ionicons name="heart" size={24} color="#1DB954" />
          </Pressable>
        )}
      </Pressable>
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Your Library</Text>

      <View style={styles.tabs}>
        <Pressable style={[styles.tab, activeTab === 'playlists' && styles.activeTab]} onPress={() => setActiveTab('playlists')}>
          <Text style={[styles.tabText, activeTab === 'playlists' && styles.activeTabText]}>
            Liked Songs ({favorites.length})
          </Text>
        </Pressable>
        <Pressable style={[styles.tab, activeTab === 'history' && styles.activeTab]} onPress={() => setActiveTab('history')}>
          <Text style={[styles.tabText, activeTab === 'history' && styles.activeTabText]}>
            Recent History ({history.length})
          </Text>
        </Pressable>
      </View>

      {activeTab === 'playlists' ? (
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
      ) : (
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
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#121212", padding: 20, paddingTop: 50 },
  title: { fontSize: 32, fontWeight: "800", color: "#FFFFFF", marginBottom: 20 },
  tabs: { flexDirection: 'row', marginBottom: 20, backgroundColor: '#282828', borderRadius: 30, padding: 5 },
  tab: { flex: 1, paddingVertical: 12, alignItems: 'center', borderRadius: 25 },
  activeTab: { backgroundColor: '#3E3E3E' },
  tabText: { color: '#A7A7A7', fontWeight: '600', fontSize: 13 },
  activeTabText: { color: '#FFFFFF' },
  clearBtn: { alignSelf: 'flex-end', marginBottom: 12 },
  clearText: { color: '#1DB954', fontWeight: '700', fontSize: 13 },
  trackItem: { flexDirection: "row", alignItems: "center", marginBottom: 16 },
  albumArt: { width: 55, height: 55, borderRadius: 6 },
  trackInfo: { flex: 1, marginLeft: 12 },
  trackName: { fontSize: 16, color: "#FFF", fontWeight: "500", marginBottom: 4 },
  artistName: { fontSize: 13, color: "#A7A7A7" },
  emptyCard: { flex: 1, justifyContent: 'center', alignItems: 'center', marginTop: 40 },
  emptyTitle: { fontSize: 20, fontWeight: '700', color: '#FFF', marginTop: 15 },
  emptyText: { color: '#A7A7A7', marginTop: 5, textAlign: 'center', marginHorizontal: 20 },
});

import React from "react";
import { View, Text, StyleSheet, Pressable, Image } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { formatDuration } from "../services/musicApi";
import { COLORS } from "../constants/config";

export default function MusicCard({
  song,
  isActive = false,
  isPlaying = false,
  onPress,
  onLike,
  onAddToPlaylist,
  onShare,
}) {
  return (
    <Pressable style={styles.trackItem} onPress={onPress}>
      <Image source={{ uri: song.artworkUrl100 }} style={styles.albumArt} />
      <View style={styles.trackInfo}>
        <Text
          style={[
            styles.trackName,
            isActive && isPlaying && { color: COLORS.primary },
          ]}
          numberOfLines={1}
        >
          {song.trackName}
        </Text>
        <Text style={styles.artistName} numberOfLines={1}>
          {song.artistName}
          {song.duration ? ` • ${formatDuration(song.duration)}` : ""}
        </Text>
      </View>
      <View style={styles.actions}>
        {onAddToPlaylist && (
          <Pressable onPress={onAddToPlaylist} style={styles.actionBtn}>
            <Ionicons name="add-circle-outline" size={22} color={COLORS.textSecondary} />
          </Pressable>
        )}
        {onLike && (
          <Pressable onPress={onLike} style={styles.actionBtn}>
            <Ionicons name="heart-outline" size={22} color={COLORS.textSecondary} />
          </Pressable>
        )}
        {onShare && (
          <Pressable onPress={onShare} style={styles.actionBtn}>
            <Ionicons
              name="share-social-outline"
              size={22}
              color={COLORS.textSecondary}
            />
          </Pressable>
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  trackItem: { flexDirection: "row", alignItems: "center", marginBottom: 16 },
  albumArt: { width: 55, height: 55, borderRadius: 6 },
  trackInfo: { flex: 1, marginLeft: 12 },
  trackName: {
    fontSize: 16,
    color: COLORS.textPrimary,
    fontWeight: "500",
    marginBottom: 4,
  },
  artistName: { fontSize: 13, color: COLORS.textSecondary },
  actions: { flexDirection: "row", alignItems: "center" },
  actionBtn: { padding: 5 },
});

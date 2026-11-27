import React from "react";
import { View, Text, StyleSheet, Pressable, Image } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { formatDuration } from "../services/musicApi";
import { COLORS } from "../constants/config";

export default function Player({
  song,
  isPlaying,
  playbackTime = 0,
  playbackDuration = 0,
  isShuffle = false,
  isRepeat = false,
  onTogglePlay,
  onNext,
  onPrev,
  onToggleShuffle,
  onToggleRepeat,
}) {
  if (!song) return null;

  const progressRatio =
    playbackDuration > 0 ? Math.min(1, playbackTime / playbackDuration) : 0;

  return (
    <View style={styles.playerWrapper}>
      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: `${progressRatio * 100}%` }]} />
      </View>
      <View style={styles.playerBar}>
        <Image source={{ uri: song.artworkUrl100 }} style={styles.playerArt} />
        <View style={styles.playerInfo}>
          <Text style={styles.playerTrack} numberOfLines={1}>
            {song.trackName}
          </Text>
          <Text style={styles.playerArtist} numberOfLines={1}>
            {song.artistName} • {formatDuration(playbackTime)} /{" "}
            {formatDuration(playbackDuration)}
          </Text>
        </View>
        <Pressable onPress={onToggleShuffle} style={styles.playerMiniControl}>
          <Ionicons
            name="shuffle"
            size={18}
            color={isShuffle ? COLORS.primary : COLORS.textSecondary}
          />
        </Pressable>
        <Pressable onPress={onPrev} style={styles.playerControl}>
          <Ionicons name="play-skip-back" size={22} color={COLORS.textPrimary} />
        </Pressable>
        <Pressable onPress={onTogglePlay} style={styles.playerControl}>
          <Ionicons
            name={isPlaying ? "pause" : "play"}
            size={28}
            color={COLORS.textPrimary}
          />
        </Pressable>
        <Pressable onPress={onNext} style={styles.playerControl}>
          <Ionicons name="play-skip-forward" size={22} color={COLORS.textPrimary} />
        </Pressable>
        <Pressable onPress={onToggleRepeat} style={styles.playerMiniControl}>
          <Ionicons
            name="repeat"
            size={18}
            color={isRepeat ? COLORS.primary : COLORS.textSecondary}
          />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  playerWrapper: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "rgba(25, 25, 25, 0.97)",
  },
  progressTrack: { height: 3, backgroundColor: "#333", width: "100%" },
  progressFill: { height: 3, backgroundColor: COLORS.primary },
  playerBar: {
    height: 65,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
  },
  playerArt: { width: 44, height: 44, borderRadius: 6 },
  playerInfo: { flex: 1, marginHorizontal: 10 },
  playerTrack: { color: COLORS.textPrimary, fontSize: 14, fontWeight: "600" },
  playerArtist: { color: COLORS.textSecondary, fontSize: 11, marginTop: 2 },
  playerMiniControl: { paddingHorizontal: 6 },
  playerControl: { paddingHorizontal: 7 },
});


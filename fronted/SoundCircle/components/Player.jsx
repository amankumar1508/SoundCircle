import React, { useState } from "react";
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
  onSeek,
  onOpenFull,
}) {
  const [barWidth, setBarWidth] = useState(1);

  if (!song) return null;

  const progressRatio =
    playbackDuration > 0 ? Math.min(1, playbackTime / playbackDuration) : 0;

  const handleSeek = (e) => {
    if (!onSeek || !playbackDuration || barWidth <= 0) return;
    const x = Math.max(0, Math.min(barWidth, e.nativeEvent.locationX));
    onSeek((x / barWidth) * playbackDuration);
  };

  return (
    <View style={styles.playerWrapper}>
      <Pressable
        onPress={handleSeek}
        onLayout={(e) => setBarWidth(e.nativeEvent.layout.width || 1)}
        style={styles.progressHitbox}
      >
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${progressRatio * 100}%` }]} />
        </View>
      </Pressable>
      <View style={styles.playerBar}>
        <Pressable onPress={onOpenFull} style={styles.songTapArea}>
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
        </Pressable>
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
  progressHitbox: { paddingTop: 4, paddingBottom: 2 },
  progressTrack: { height: 4, backgroundColor: "#333", width: "100%" },
  progressFill: { height: 4, backgroundColor: COLORS.primary },
  playerBar: {
    height: 64,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
  },
  songTapArea: { flex: 1, flexDirection: "row", alignItems: "center" },
  playerArt: { width: 44, height: 44, borderRadius: 6 },
  playerInfo: { flex: 1, marginHorizontal: 10 },
  playerTrack: { color: COLORS.textPrimary, fontSize: 14, fontWeight: "600" },
  playerArtist: { color: COLORS.textSecondary, fontSize: 11, marginTop: 2 },
  playerMiniControl: { paddingHorizontal: 5 },
  playerControl: { paddingHorizontal: 6 },
});

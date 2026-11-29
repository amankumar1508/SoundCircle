import React, { useState, useEffect } from "react";
import {
  Modal,
  View,
  Text,
  Image,
  StyleSheet,
  Pressable,
  ScrollView,
  Switch,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { COLORS } from "../constants/config";
import { fetchSongLyrics, formatDuration } from "../services/musicApi";
import audioManager from "../services/audioManager";

const SPEEDS = [0.5, 0.75, 1.0, 1.25, 1.5, 2.0];
const TIMERS = [
  { label: "Off", mins: 0 },
  { label: "5m", mins: 5 },
  { label: "15m", mins: 15 },
  { label: "30m", mins: 30 },
  { label: "60m", mins: 60 },
];
const QUALITIES = [
  { label: "Low (48k)", value: "48kbps" },
  { label: "Normal (96k)", value: "96kbps" },
  { label: "High (160k)", value: "160kbps" },
  { label: "Ultra (320k)", value: "320kbps" },
];
const EQ_PRESETS = ["Normal", "Bass Boost", "Bollywood", "Pop", "Lo-Fi", "Vocal"];

export default function FullPlayerModal({
  visible,
  onClose,
  audioState,
  isShuffle,
  isRepeat,
  onTogglePlay,
  onNext,
  onPrev,
  onToggleShuffle,
  onToggleRepeat,
}) {
  const {
    currentSong: song,
    isPlaying,
    currentTime,
    duration,
    playbackSpeed,
    quality,
    eqPreset,
    crossfade,
    gapless,
    sleepTimerMinutes,
    sleepRemainingSec,
  } = audioState;

  const [barWidth, setBarWidth] = useState(1);
  const [activePanel, setActivePanel] = useState("controls");
  const [lyricsData, setLyricsData] = useState({ trackId: null, text: null });

  const loadingLyrics =
    visible && activePanel === "lyrics" && Boolean(song?.trackId) && lyricsData.trackId !== song.trackId;
  const lyrics = lyricsData.trackId === song?.trackId ? lyricsData.text : null;

  useEffect(() => {
    if (!visible || activePanel !== "lyrics" || !song?.trackId) return;
    if (lyricsData.trackId === song.trackId) return;
    let cancelled = false;
    fetchSongLyrics(song.trackId).then((res) => {
      if (!cancelled) setLyricsData({ trackId: song.trackId, text: res });
    });
    return () => {
      cancelled = true;
    };
  }, [visible, activePanel, song?.trackId, lyricsData.trackId]);

  if (!song) return null;

  const ratio = duration > 0 ? Math.min(1, currentTime / duration) : 0;

  const handleSeekPress = (e) => {
    if (!duration || barWidth <= 0) return;
    const x = Math.max(0, Math.min(barWidth, e.nativeEvent.locationX));
    const targetSec = (x / barWidth) * duration;
    audioManager.seekTo(targetSec);
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        <View style={styles.topBar}>
          <Pressable onPress={onClose} style={styles.closeBtn}>
            <Ionicons name="chevron-down" size={28} color={COLORS.textPrimary} />
          </Pressable>
          <Text style={styles.topTitle}>Now Playing</Text>
          <View style={{ width: 36 }} />
        </View>

        <Image source={{ uri: song.artworkUrl100 }} style={styles.cover} />

        <Text style={styles.songTitle} numberOfLines={1}>
          {song.trackName}
        </Text>
        <Text style={styles.songArtist} numberOfLines={1}>
          {song.artistName}
        </Text>

        {/* INTERACTIVE TAP-TO-SEEK PROGRESS BAR */}
        <View style={styles.seekSection}>
          <Pressable
            onPress={handleSeekPress}
            onLayout={(e) => setBarWidth(e.nativeEvent.layout.width || 1)}
            style={styles.seekHitbox}
          >
            <View style={styles.seekTrack}>
              <View style={[styles.seekFill, { width: `${ratio * 100}%` }]} />
              <View style={[styles.seekThumb, { left: `${ratio * 100}%` }]} />
            </View>
          </Pressable>
          <View style={styles.timeRow}>
            <Text style={styles.timeText}>{formatDuration(currentTime)}</Text>
            <Text style={styles.timeText}>{formatDuration(duration)}</Text>
          </View>
        </View>

        {/* MAIN TRANSPORT CONTROLS */}
        <View style={styles.controlsRow}>
          <Pressable onPress={onToggleShuffle} style={styles.sideCtrl}>
            <Ionicons
              name="shuffle"
              size={22}
              color={isShuffle ? COLORS.primary : COLORS.textSecondary}
            />
          </Pressable>
          <Pressable onPress={() => audioManager.seekTo(currentTime - 15)} style={styles.sideCtrl}>
            <Ionicons name="play-back" size={22} color={COLORS.textPrimary} />
            <Text style={styles.skipLabel}>15s</Text>
          </Pressable>
          <Pressable onPress={onPrev} style={styles.mainCtrl}>
            <Ionicons name="play-skip-back" size={28} color={COLORS.textPrimary} />
          </Pressable>
          <Pressable onPress={onTogglePlay} style={styles.playCircle}>
            <Ionicons
              name={isPlaying ? "pause" : "play"}
              size={32}
              color={COLORS.background}
            />
          </Pressable>
          <Pressable onPress={onNext} style={styles.mainCtrl}>
            <Ionicons name="play-skip-forward" size={28} color={COLORS.textPrimary} />
          </Pressable>
          <Pressable onPress={() => audioManager.seekTo(currentTime + 15)} style={styles.sideCtrl}>
            <Ionicons name="play-forward" size={22} color={COLORS.textPrimary} />
            <Text style={styles.skipLabel}>15s</Text>
          </Pressable>
          <Pressable onPress={onToggleRepeat} style={styles.sideCtrl}>
            <Ionicons
              name="repeat"
              size={22}
              color={isRepeat ? COLORS.primary : COLORS.textSecondary}
            />
          </Pressable>
        </View>

        {/* CONTROLS / AUDIO SETTINGS / LYRICS TABS */}
        <View style={styles.panelTabs}>
          {[
            { key: "controls", label: "Speed & Timer" },
            { key: "audio", label: "EQ & Quality" },
            { key: "lyrics", label: "Lyrics" },
          ].map((tab) => (
            <Pressable
              key={tab.key}
              onPress={() => setActivePanel(tab.key)}
              style={[styles.panelTab, activePanel === tab.key && styles.panelTabActive]}
            >
              <Text
                style={[
                  styles.panelTabText,
                  activePanel === tab.key && styles.panelTabTextActive,
                ]}
              >
                {tab.label}
              </Text>
            </Pressable>
          ))}
        </View>

        {activePanel === "controls" && (
          <View style={styles.card}>
            <Text style={styles.cardLabel}>Playback Speed ({playbackSpeed}x)</Text>
            <View style={styles.chipsWrap}>
              {SPEEDS.map((spd) => (
                <Pressable
                  key={spd}
                  onPress={() => audioManager.setPlaybackSpeed(spd)}
                  style={[styles.chip, playbackSpeed === spd && styles.chipActive]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      playbackSpeed === spd && styles.chipTextActive,
                    ]}
                  >
                    {spd}x
                  </Text>
                </Pressable>
              ))}
            </View>

            <Text style={[styles.cardLabel, { marginTop: 18 }]}>
              Sleep Timer{" "}
              {sleepRemainingSec > 0 ? `(${formatDuration(sleepRemainingSec)} left)` : ""}
            </Text>
            <View style={styles.chipsWrap}>
              {TIMERS.map((t) => (
                <Pressable
                  key={t.mins}
                  onPress={() => audioManager.setSleepTimer(t.mins)}
                  style={[
                    styles.chip,
                    sleepTimerMinutes === t.mins && styles.chipActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      sleepTimerMinutes === t.mins && styles.chipTextActive,
                    ]}
                  >
                    {t.label}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
        )}

        {activePanel === "audio" && (
          <View style={styles.card}>
            <Text style={styles.cardLabel}>Equalizer Preset ({eqPreset})</Text>
            <View style={styles.chipsWrap}>
              {EQ_PRESETS.map((preset) => (
                <Pressable
                  key={preset}
                  onPress={() => audioManager.setEqPreset(preset)}
                  style={[styles.chip, eqPreset === preset && styles.chipActive]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      eqPreset === preset && styles.chipTextActive,
                    ]}
                  >
                    {preset}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Text style={[styles.cardLabel, { marginTop: 18 }]}>
              Audio Quality ({quality})
            </Text>
            <View style={styles.chipsWrap}>
              {QUALITIES.map((q) => (
                <Pressable
                  key={q.value}
                  onPress={() => audioManager.setQuality(q.value)}
                  style={[styles.chip, quality === q.value && styles.chipActive]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      quality === q.value && styles.chipTextActive,
                    ]}
                  >
                    {q.label}
                  </Text>
                </Pressable>
              ))}
            </View>

            <View style={styles.switchRow}>
              <Text style={styles.switchLabel}>Crossfade</Text>
              <Switch
                value={crossfade}
                onValueChange={(v) => audioManager.setCrossfade(v)}
                trackColor={{ false: "#333", true: COLORS.primary }}
              />
            </View>

            <View style={styles.switchRow}>
              <Text style={styles.switchLabel}>Gapless Playback</Text>
              <Switch
                value={gapless}
                onValueChange={(v) => audioManager.setGapless(v)}
                trackColor={{ false: "#333", true: COLORS.primary }}
              />
            </View>
          </View>
        )}

        {activePanel === "lyrics" && (
          <View style={styles.card}>
            {loadingLyrics ? (
              <ActivityIndicator color={COLORS.primary} style={{ marginVertical: 20 }} />
            ) : lyrics ? (
              <Text style={styles.lyricsText}>{lyrics}</Text>
            ) : (
              <Text style={styles.lyricsEmpty}>
                Lyrics are not available for this track.
              </Text>
            )}
          </View>
        )}
      </ScrollView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 20, paddingTop: 44, paddingBottom: 40 },
  topBar: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 20 },
  closeBtn: { padding: 4 },
  topTitle: { color: COLORS.textPrimary, fontSize: 15, fontWeight: "700" },
  cover: { width: 250, height: 250, borderRadius: 16, alignSelf: "center", marginBottom: 22 },
  songTitle: { color: COLORS.textPrimary, fontSize: 22, fontWeight: "800", textAlign: "center" },
  songArtist: { color: COLORS.textSecondary, fontSize: 14, textAlign: "center", marginTop: 4, marginBottom: 18 },
  seekSection: { marginBottom: 16 },
  seekHitbox: { paddingVertical: 12 },
  seekTrack: { height: 5, backgroundColor: "#333", borderRadius: 3, position: "relative" },
  seekFill: { height: 5, backgroundColor: COLORS.primary, borderRadius: 3 },
  seekThumb: { position: "absolute", top: -4, marginLeft: -6, width: 13, height: 13, borderRadius: 7, backgroundColor: COLORS.primary },
  timeRow: { flexDirection: "row", justifyContent: "space-between" },
  timeText: { color: COLORS.textSecondary, fontSize: 12 },
  controlsRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 24 },
  sideCtrl: { alignItems: "center", padding: 6 },
  skipLabel: { color: COLORS.textSecondary, fontSize: 9, fontWeight: "700" },
  mainCtrl: { padding: 8 },
  playCircle: { width: 64, height: 64, borderRadius: 32, backgroundColor: COLORS.primary, justifyContent: "center", alignItems: "center" },
  panelTabs: { flexDirection: "row", backgroundColor: COLORS.surfaceElevated, borderRadius: 12, padding: 4, marginBottom: 14 },
  panelTab: { flex: 1, paddingVertical: 9, alignItems: "center", borderRadius: 9 },
  panelTabActive: { backgroundColor: COLORS.primary },
  panelTabText: { color: COLORS.textSecondary, fontSize: 12, fontWeight: "700" },
  panelTabTextActive: { color: COLORS.background },
  card: { backgroundColor: COLORS.surface, borderRadius: 14, padding: 16, borderWidth: 1, borderColor: "#282828" },
  cardLabel: { color: COLORS.textPrimary, fontSize: 14, fontWeight: "700", marginBottom: 10 },
  chipsWrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: { backgroundColor: COLORS.surfaceElevated, paddingHorizontal: 12, paddingVertical: 7, borderRadius: 16 },
  chipActive: { backgroundColor: COLORS.primary },
  chipText: { color: COLORS.textPrimary, fontSize: 12, fontWeight: "600" },
  chipTextActive: { color: COLORS.background, fontWeight: "700" },
  switchRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 14 },
  switchLabel: { color: COLORS.textPrimary, fontSize: 14, fontWeight: "600" },
  lyricsText: { color: COLORS.textPrimary, fontSize: 14, lineHeight: 22, textAlign: "center" },
  lyricsEmpty: { color: COLORS.textSecondary, fontSize: 13, textAlign: "center", paddingVertical: 16 },
});

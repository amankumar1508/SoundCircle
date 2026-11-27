import React from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import { COLORS } from "../constants/config";

export default function RoomCard({ roomId, connected = true, onLeave }) {
  if (!roomId) return null;

  return (
    <View style={styles.liveBanner}>
      <Text style={styles.liveBannerText}>
        {connected ? "🟢" : "🟡"} LIVE CIRCLE: {roomId}
      </Text>
      {onLeave && (
        <Pressable onPress={onLeave} style={styles.leaveCircleBtn}>
          <Text style={styles.leaveCircleText}>Leave</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  liveBanner: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: COLORS.primary,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
    marginBottom: 15,
  },
  liveBannerText: { color: COLORS.background, fontWeight: "800", fontSize: 13 },
  leaveCircleBtn: {
    backgroundColor: COLORS.background,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 12,
  },
  leaveCircleText: { color: COLORS.textPrimary, fontWeight: "700", fontSize: 12 },
});


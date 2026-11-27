import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Pressable, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { io } from 'socket.io-client';
import api from '../../services/api';
import { router } from 'expo-router';
import * as Haptics from '../../services/haptics';
import { generateRoomCode, setActiveRoom } from '../../services/room';

export default function CreateRoom() {
    const [roomId] = useState(() => generateRoomCode());

    useEffect(() => {
        const newSocket = io(api.defaults.baseURL);

        newSocket.on('connect', async () => {
            await setActiveRoom(roomId);
            newSocket.emit('join-room', roomId);
        });

        return () => {
            newSocket.disconnect();
        };
    }, [roomId]);

    return (
        <View style={styles.container}>
            <Ionicons name="radio" size={80} color="#1DB954" style={{ marginBottom: 20 }} />
            <Text style={styles.title}>Your Circle is Live</Text>
            <Text style={styles.subtitle}>Ask your friends to scan or enter this code:</Text>

            {roomId ? (
                <View style={styles.codeBox}>
                    <Text style={styles.codeText}>{roomId}</Text>
                </View>
            ) : (
                <ActivityIndicator size="large" color="#1DB954" />
            )}

            <Pressable style={styles.closeBtn} onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); router.back(); }}>
                <Text style={styles.closeText}>End Circle</Text>
            </Pressable>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#121212', justifyContent: 'center', alignItems: 'center', padding: 20 },
    title: { fontSize: 28, fontWeight: '800', color: '#FFF' },
    subtitle: { color: '#A7A7A7', marginTop: 10, marginBottom: 40 },
    codeBox: { backgroundColor: '#1A1A1A', paddingHorizontal: 40, paddingVertical: 20, borderRadius: 20, borderWidth: 2, borderColor: '#1DB954' },
    codeText: { fontSize: 40, fontWeight: '900', color: '#1DB954', letterSpacing: 5 },
    closeBtn: { marginTop: 60, paddingHorizontal: 30, paddingVertical: 15, borderRadius: 25, backgroundColor: '#3E3E3E' },
    closeText: { color: '#FFF', fontWeight: '700', fontSize: 16 }
});

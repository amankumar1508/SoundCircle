import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, Pressable, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import * as Haptics from '../../services/haptics';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function JoinRoom() {
    const [code, setCode] = useState('');

    const handleJoin = async () => {
        if (code.length < 6) return Alert.alert("Invalid Code", "Please enter a valid 6-digit circle code.");
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

        await AsyncStorage.setItem('activeRoom', code);

        Alert.alert("Connected", `Successfully synced to circle: ${code}`);
        router.replace('/(tabs)/home');
    };

    return (
        <View style={styles.container}>
            <Pressable onPress={() => router.back()} style={styles.backBtn}>
                <Ionicons name="arrow-back" size={28} color="#FFF" />
            </Pressable>

            <View style={styles.content}>
                <Ionicons name="enter" size={80} color="#1DB954" style={{ marginBottom: 20 }} />
                <Text style={styles.title}>Join a Circle</Text>
                <Text style={styles.subtitle}>Enter the 6-digit room code to sync music.</Text>

                <TextInput
                    value={code}
                    onChangeText={setCode}
                    placeholder="Code e.g. 123456"
                    placeholderTextColor="#A7A7A7"
                    keyboardType="number-pad"
                    maxLength={6}
                    style={styles.input}
                />

                <Pressable style={styles.joinBtn} onPress={handleJoin}>
                    <Text style={styles.joinText}>Sync Now</Text>
                </Pressable>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#121212', padding: 20 },
    backBtn: { marginTop: 40 },
    content: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    title: { fontSize: 28, fontWeight: '800', color: '#FFF' },
    subtitle: { color: '#A7A7A7', marginTop: 10, marginBottom: 40, textAlign: 'center' },
    input: { backgroundColor: '#1A1A1A', color: '#FFF', fontSize: 24, padding: 20, borderRadius: 15, width: '80%', textAlign: 'center', letterSpacing: 10, marginBottom: 30, borderWidth: 1, borderColor: '#333' },
    joinBtn: { backgroundColor: '#1DB954', paddingHorizontal: 40, paddingVertical: 18, borderRadius: 30 },
    joinText: { color: '#121212', fontWeight: '800', fontSize: 18 }
});

import React from 'react';
import { View, Text, StyleSheet, FlatList, Image, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import * as Haptics from '../services/haptics';

export default function Contacts() {
    const dummyContacts = [
        { id: '1', name: 'Aarav Patel', handle: '@aarav', image: 'https://via.placeholder.com/50' },
        { id: '2', name: 'Sneha Sharma', handle: '@sneha_s', image: 'https://via.placeholder.com/50' },
        { id: '3', name: 'Rohan Gupta', handle: '@rohan.g', image: 'https://via.placeholder.com/50' },
        { id: '4', name: 'Priya Verma', handle: '@priya_v', image: 'https://via.placeholder.com/50' },
    ];

    return (
        <View style={styles.container}>
            <Pressable onPress={() => router.back()} style={styles.backBtn}>
                <Ionicons name="arrow-back" size={28} color="#FFF" />
            </Pressable>

            <View style={styles.header}>
                <Text style={styles.title}>All Contacts</Text>
                <Ionicons name="person-add" size={24} color="#1DB954" />
            </View>

            <FlatList
                data={dummyContacts}
                keyExtractor={item => item.id}
                showsVerticalScrollIndicator={false}
                renderItem={({ item }) => (
                    <Pressable style={styles.contactCard} onPress={() => Haptics.selectionAsync()}>
                        <Image source={{ uri: item.image }} style={styles.avatar} />
                        <View style={styles.info}>
                            <Text style={styles.name}>{item.name}</Text>
                            <Text style={styles.handle}>{item.handle}</Text>
                        </View>
                        <Pressable style={styles.inviteBtn} onPress={() => { Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success); alert(`Invite sent to ${item.name}!`); }}>
                            <Text style={styles.inviteText}>Invite</Text>
                        </Pressable>
                    </Pressable>
                )}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#121212', paddingHorizontal: 20, paddingTop: 50 },
    backBtn: { marginBottom: 20 },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 25 },
    title: { fontSize: 32, fontWeight: '800', color: '#FFF' },
    contactCard: { flexDirection: 'row', alignItems: 'center', marginBottom: 20, backgroundColor: '#1A1A1A', padding: 15, borderRadius: 15 },
    avatar: { width: 50, height: 50, borderRadius: 25 },
    info: { flex: 1, marginLeft: 15 },
    name: { color: '#FFF', fontSize: 16, fontWeight: '600' },
    handle: { color: '#A7A7A7', fontSize: 13, marginTop: 4 },
    inviteBtn: { backgroundColor: '#1DB954', paddingHorizontal: 15, paddingVertical: 8, borderRadius: 20 },
    inviteText: { color: '#121212', fontWeight: '700', fontSize: 13 }
});

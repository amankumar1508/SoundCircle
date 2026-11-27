import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable, Image, TextInput, Alert, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import useAuth from '../../hooks/useAuth';

export default function Profile() {
    const { user, signOut } = useAuth();
    const [image, setImage] = useState(null);
    const [customName, setCustomName] = useState(null);
    const [isEditing, setIsEditing] = useState(false);
    const derivedName = (user?.fname || user?.sname)
        ? `${user.fname || ''} ${user.sname || ''}`.trim()
        : 'SoundCircle User';
    const name = customName ?? derivedName;
    const [tempName, setTempName] = useState('');
    const router = useRouter();

    const pickImage = async () => {
        let result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.8,
        });

        if (!result.canceled) {
            setImage(result.assets[0].uri);
        }
    };

    const handleSaveName = () => {
        if (!tempName.trim()) {
            Alert.alert("Error", "Name cannot be empty");
            return;
        }
        setCustomName(tempName.trim());
        setIsEditing(false);
        Alert.alert("Success", "Profile updated successfully!");
    };

    return (
        <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
            <Text style={styles.title}>Profile</Text>

            <View style={styles.profileCard}>
                <Pressable onPress={pickImage} style={styles.imageContainer}>
                    {image ? (
                        <Image source={{ uri: image }} style={styles.avatar} />
                    ) : (
                        <View style={styles.avatarPlaceholder}>
                            <Ionicons name="person" size={50} color="#FFF" />
                        </View>
                    )}
                    <View style={styles.editBadge}>
                        <Ionicons name="camera" size={14} color="#FFF" />
                    </View>
                </Pressable>

                <View style={styles.nameContainer}>
                    {isEditing ? (
                        <View style={styles.editNameBox}>
                            <TextInput
                                value={tempName}
                                onChangeText={setTempName}
                                style={styles.input}
                                autoFocus
                                placeholder="Enter new name"
                            />
                            <Pressable onPress={handleSaveName} style={styles.saveBtn}>
                                <Ionicons name="checkmark" size={20} color="#FFF" />
                            </Pressable>
                        </View>
                    ) : (
                        <View style={styles.displayNameBox}>
                            <Text style={styles.name}>{name}</Text>
                            <Pressable onPress={() => { setTempName(name); setIsEditing(true); }}>
                                <Ionicons name="pencil" size={18} color="#5B5CE2" style={{ marginLeft: 10 }} />
                            </Pressable>
                        </View>
                    )}
                    <Text style={styles.email}>{user?.email || user?.phone || 'user@soundcircle.com'}</Text>
                </View>
            </View>

            <View style={styles.settingsGroup}>
                <Text style={styles.sectionTitle}>Account Settings</Text>

                <Pressable style={styles.settingItem} onPress={() => Alert.alert("Notice", "Notifications enabled")}>
                    <Ionicons name="notifications-outline" size={24} color="#20252B" />
                    <Text style={styles.settingText}>Notifications</Text>
                    <Ionicons name="chevron-forward" size={20} color="#CCC" />
                </Pressable>

                <Pressable style={styles.settingItem} onPress={() => Alert.alert("Privacy", "All circles are private by default.")}>
                    <Ionicons name="lock-closed-outline" size={24} color="#20252B" />
                    <Text style={styles.settingText}>Privacy & Security</Text>
                    <Ionicons name="chevron-forward" size={20} color="#CCC" />
                </Pressable>

                <Pressable style={styles.settingItem} onPress={() => router.push("/contact")}>
                    <Ionicons name="people-outline" size={24} color="#20252B" />
                    <Text style={styles.settingText}>My Contacts</Text>
                    <Ionicons name="chevron-forward" size={20} color="#CCC" />
                </Pressable>
            </View>

            <Pressable style={styles.logoutBtn} onPress={async () => { await signOut(); Alert.alert("Logged Out", "You have successfully securely logged out."); router.replace('/(auth)/login'); }}>
                <Ionicons name="log-out-outline" size={20} color="#FF3B30" />
                <Text style={styles.logoutText}>Log Out</Text>
            </Pressable>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F4F5FF',
        padding: 20,
    },
    title: {
        fontSize: 27,
        fontWeight: '800',
        color: '#20252B',
        marginTop: 20,
        marginBottom: 20,
    },
    profileCard: {
        backgroundColor: '#FFF',
        borderRadius: 20,
        padding: 20,
        alignItems: 'center',
        elevation: 3,
        marginBottom: 30,
    },
    imageContainer: {
        position: 'relative',
        marginBottom: 15,
    },
    avatar: {
        width: 100,
        height: 100,
        borderRadius: 50,
    },
    avatarPlaceholder: {
        width: 100,
        height: 100,
        borderRadius: 50,
        backgroundColor: '#5B5CE2',
        justifyContent: 'center',
        alignItems: 'center',
    },
    editBadge: {
        position: 'absolute',
        right: 0,
        bottom: 0,
        backgroundColor: '#20252B',
        width: 30,
        height: 30,
        borderRadius: 15,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: '#FFF',
    },
    nameContainer: {
        alignItems: 'center',
        width: '100%',
    },
    displayNameBox: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 5,
    },
    editNameBox: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 5,
        width: '80%',
    },
    name: {
        fontSize: 20,
        fontWeight: '700',
        color: '#20252B',
    },
    input: {
        flex: 1,
        borderBottomWidth: 1,
        borderColor: '#5B5CE2',
        fontSize: 18,
        color: '#20252B',
        paddingVertical: 4,
    },
    saveBtn: {
        backgroundColor: '#5B5CE2',
        padding: 6,
        borderRadius: 15,
        marginLeft: 10,
    },
    email: {
        fontSize: 13,
        color: '#777',
    },
    settingsGroup: {
        marginBottom: 30,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: '#777',
        marginBottom: 15,
        textTransform: 'uppercase',
    },
    settingItem: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFF',
        padding: 16,
        borderRadius: 15,
        marginBottom: 10,
        elevation: 1,
    },
    settingText: {
        flex: 1,
        marginLeft: 15,
        fontSize: 16,
        color: '#20252B',
        fontWeight: '500',
    },
    logoutBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#FFF',
        padding: 16,
        borderRadius: 15,
        borderWidth: 1,
        borderColor: '#FF3B30',
        marginBottom: 40,
    },
    logoutText: {
        marginLeft: 10,
        fontSize: 16,
        fontWeight: '600',
        color: '#FF3B30',
    },
});

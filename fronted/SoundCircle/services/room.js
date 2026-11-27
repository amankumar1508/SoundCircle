import AsyncStorage from "@react-native-async-storage/async-storage";
import { STORAGE_KEYS } from "../constants/config";

export function generateRoomCode() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export async function setActiveRoom(roomId) {
  await AsyncStorage.setItem(STORAGE_KEYS.ACTIVE_ROOM, String(roomId));
}

export async function getActiveRoom() {
  return AsyncStorage.getItem(STORAGE_KEYS.ACTIVE_ROOM);
}

export async function clearActiveRoom() {
  await AsyncStorage.removeItem(STORAGE_KEYS.ACTIVE_ROOM);
}


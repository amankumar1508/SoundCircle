import AsyncStorage from "@react-native-async-storage/async-storage";

const PLAYLISTS_KEY = "userPlaylists";

export async function getPlaylists() {
  try {
    const raw = await AsyncStorage.getItem(PLAYLISTS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (_e) {
    return [];
  }
}

async function savePlaylists(list) {
  await AsyncStorage.setItem(PLAYLISTS_KEY, JSON.stringify(list));
  return list;
}

export async function createPlaylist({ name, isPublic = true, coverUri = null }) {
  const list = await getPlaylists();
  const next = {
    id: `pl_${Date.now()}`,
    name: name.trim(),
    isPublic: Boolean(isPublic),
    coverUri,
    songs: [],
    createdAt: Date.now(),
  };
  list.unshift(next);
  await savePlaylists(list);
  return next;
}

export async function updatePlaylist(playlistId, patch) {
  const list = await getPlaylists();
  const updated = list.map((p) => (p.id === playlistId ? { ...p, ...patch } : p));
  await savePlaylists(updated);
  return updated.find((p) => p.id === playlistId) || null;
}

export async function deletePlaylist(playlistId) {
  const list = await getPlaylists();
  const updated = list.filter((p) => p.id !== playlistId);
  await savePlaylists(updated);
  return updated;
}

export async function addSongToPlaylist(playlistId, song) {
  const list = await getPlaylists();
  let added = false;
  const updated = list.map((p) => {
    if (p.id !== playlistId) return p;
    if (p.songs.some((s) => s.trackId === song.trackId)) return p;
    added = true;
    const coverUri = p.coverUri || song.artworkUrl100 || null;
    return { ...p, coverUri, songs: [...p.songs, song] };
  });
  await savePlaylists(updated);
  return { added, playlists: updated };
}

export async function removeSongFromPlaylist(playlistId, trackId) {
  const list = await getPlaylists();
  const updated = list.map((p) =>
    p.id === playlistId
      ? { ...p, songs: p.songs.filter((s) => s.trackId !== trackId) }
      : p
  );
  await savePlaylists(updated);
  return updated.find((p) => p.id === playlistId) || null;
}

export async function reorderPlaylistSong(playlistId, fromIndex, toIndex) {
  const list = await getPlaylists();
  const updated = list.map((p) => {
    if (p.id !== playlistId) return p;
    if (toIndex < 0 || toIndex >= p.songs.length) return p;
    const nextSongs = [...p.songs];
    const [moved] = nextSongs.splice(fromIndex, 1);
    nextSongs.splice(toIndex, 0, moved);
    return { ...p, songs: nextSongs };
  });
  await savePlaylists(updated);
  return updated.find((p) => p.id === playlistId) || null;
}


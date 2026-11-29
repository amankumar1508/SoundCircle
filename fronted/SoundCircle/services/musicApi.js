const SAAVN_SEARCH = "https://saavn.sumit.co/api/search/songs";
const SAAVN_SONG_BASE = "https://saavn.sumit.co/api/songs";
const ITUNES_INDIA_BASE = "https://itunes.apple.com/search";

const HTML_ENTITIES = {
  "&quot;": '"',
  "&#039;": "'",
  "&apos;": "'",
  "&amp;": "&",
  "&lt;": "<",
  "&gt;": ">",
  "<br>": "\n",
  "<br/>": "\n",
  "<br />": "\n",
};

function decodeHtml(text = "") {
  return String(text).replace(
    /&(quot|#039|apos|amp|lt|gt);|<br\s*\/?>/gi,
    (match) => HTML_ENTITIES[match.toLowerCase()] || HTML_ENTITIES[match] || match
  );
}

function normalizeSaavnSong(item) {
  const images = Array.isArray(item.image) ? item.image : [];
  const bestImage =
    images.find((i) => i.quality === "500x500")?.url ||
    images[images.length - 1]?.url ||
    "https://via.placeholder.com/150";

  const downloads = Array.isArray(item.downloadUrl) ? item.downloadUrl : [];
  const downloadUrls = {};
  downloads.forEach((d) => {
    if (d?.quality && d?.url) downloadUrls[d.quality] = d.url;
  });

  const bestAudio =
    downloadUrls["160kbps"] ||
    downloadUrls["320kbps"] ||
    downloads[downloads.length - 1]?.url ||
    "";

  const primaryArtists = Array.isArray(item.artists?.primary)
    ? item.artists.primary.map((a) => decodeHtml(a.name)).join(", ")
    : "";

  return {
    trackId: String(item.id),
    trackName: decodeHtml(item.name || "Unknown Track"),
    artistName: primaryArtists || "Indian Artist",
    albumName: decodeHtml(item.album?.name || ""),
    artworkUrl100: bestImage,
    previewUrl: bestAudio,
    downloadUrls,
    duration: Number(item.duration) || 0,
    language: item.language || "",
    hasLyrics: Boolean(item.hasLyrics),
    trackViewUrl: item.url || bestAudio,
  };
}

function normalizeItunesSong(item) {
  return {
    trackId: String(item.trackId || Math.random()),
    trackName: item.trackName || "Unknown Track",
    artistName: item.artistName || "Artist",
    albumName: item.collectionName || "",
    artworkUrl100: item.artworkUrl100 || "https://via.placeholder.com/150",
    previewUrl: item.previewUrl || "",
    downloadUrls: item.previewUrl ? { "160kbps": item.previewUrl } : {},
    duration: item.trackTimeMillis ? Math.round(item.trackTimeMillis / 1000) : 30,
    language: "hindi",
    hasLyrics: false,
    trackViewUrl: item.trackViewUrl || item.previewUrl || "",
  };
}

/**
 * Picks the best stream URL for a song given the user's preferred quality.
 */
export function getSongUrlForQuality(song, quality = "160kbps") {
  if (!song) return "";
  const map = song.downloadUrls || {};
  return (
    map[quality] ||
    map["160kbps"] ||
    map["320kbps"] ||
    map["96kbps"] ||
    song.previewUrl ||
    ""
  );
}

/**
 * Searches Indian songs via JioSaavn API with automatic fallback to iTunes India.
 */
export async function searchIndianSongs(query = "trending hindi", limit = 20) {
  const term = (query || "trending hindi").trim();
  try {
    const res = await fetch(
      `${SAAVN_SEARCH}?query=${encodeURIComponent(term)}&limit=${limit}`
    );
    if (res.ok) {
      const json = await res.json();
      const results = json?.data?.results;
      if (Array.isArray(results) && results.length > 0) {
        const normalized = results.map(normalizeSaavnSong).filter((s) => s.previewUrl);
        if (normalized.length > 0) return normalized;
      }
    }
  } catch (_err) {
    // Fallback to iTunes India below
  }

  const fallbackRes = await fetch(
    `${ITUNES_INDIA_BASE}?term=${encodeURIComponent(term)}&country=IN&media=music&limit=${limit}`
  );
  const fallbackJson = await fallbackRes.json();
  return (fallbackJson.results || [])
    .filter((item) => item.previewUrl)
    .map(normalizeItunesSong);
}

/**
 * Fetches lyrics for a JioSaavn song ID if available.
 */
export async function fetchSongLyrics(trackId) {
  if (!trackId) return null;
  try {
    const res = await fetch(`${SAAVN_SONG_BASE}/${encodeURIComponent(trackId)}/lyrics`);
    if (!res.ok) return null;
    const json = await res.json();
    const raw = json?.data?.lyrics;
    return raw ? decodeHtml(raw) : null;
  } catch (_err) {
    return null;
  }
}

/**
 * Formats seconds into mm:ss display string.
 */
export function formatDuration(seconds = 0) {
  const total = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
}

const SAAVN_BASE = "https://saavn.sumit.co/api/search/songs";
const ITUNES_INDIA_BASE = "https://itunes.apple.com/search";

const HTML_ENTITIES = {
  "&quot;": '"',
  "&#039;": "'",
  "&apos;": "'",
  "&amp;": "&",
  "&lt;": "<",
  "&gt;": ">",
};

function decodeHtml(text = "") {
  return String(text).replace(
    /&(quot|#039|apos|amp|lt|gt);/g,
    (match) => HTML_ENTITIES[match] || match
  );
}

function normalizeSaavnSong(item) {
  const images = Array.isArray(item.image) ? item.image : [];
  const bestImage =
    images.find((i) => i.quality === "500x500")?.url ||
    images[images.length - 1]?.url ||
    "https://via.placeholder.com/150";

  const downloads = Array.isArray(item.downloadUrl) ? item.downloadUrl : [];
  const bestAudio =
    downloads.find((d) => d.quality === "160kbps")?.url ||
    downloads[downloads.length - 1]?.url ||
    "";

  const primaryArtists = Array.isArray(item.artists?.primary)
    ? item.artists.primary.map((a) => decodeHtml(a.name)).join(", ")
    : "";

  return {
    trackId: item.id,
    trackName: decodeHtml(item.name || "Unknown Track"),
    artistName: primaryArtists || "Indian Artist",
    albumName: decodeHtml(item.album?.name || ""),
    artworkUrl100: bestImage,
    previewUrl: bestAudio,
    duration: Number(item.duration) || 0,
    language: item.language || "",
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
    duration: item.trackTimeMillis ? Math.round(item.trackTimeMillis / 1000) : 30,
    language: "hindi",
    trackViewUrl: item.trackViewUrl || item.previewUrl || "",
  };
}

/**
 * Searches Indian songs via JioSaavn API with automatic fallback to iTunes India.
 */
export async function searchIndianSongs(query = "trending hindi", limit = 20) {
  const term = (query || "trending hindi").trim();
  try {
    const res = await fetch(
      `${SAAVN_BASE}?query=${encodeURIComponent(term)}&limit=${limit}`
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
 * Formats seconds into mm:ss display string.
 */
export function formatDuration(seconds = 0) {
  const total = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
}


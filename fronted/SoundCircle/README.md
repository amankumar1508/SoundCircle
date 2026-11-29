# SoundCircle

**SoundCircle** is a React Native + Expo mobile music streaming and synchronized listening app built for discovering Indian music, managing personal playlists, and listening together in real time with friends across devices.

---

## Key Features

- **Animated Music Splash Screen**: Custom crimson-red treble-play branding (`#DA2038`) with pulsing sound-wave rings and a 5-bar animated equalizer (`AnimatedSplash.jsx`).
- **OTP Authentication**: Phone-number OTP login with backend generation, 2-minute expiry, auto-fill, and auto-verification (`/api/auth/request-otp` & `/api/auth/verify-otp`), plus Email/Password registration and login (`/api/auth/register` & `/api/auth/login`) backed by MongoDB & JWT.
- **Indian Music Streaming**: Powered by the JioSaavn search API (`saavn.sumit.co`) with automatic fallback to iTunes India (`country=IN&media=music`), featuring category chips (*Trending Hindi, Arijit Singh, Bollywood, Punjabi, Tamil, 90s Hindi, Lo-Fi Hindi*) and quick artist tags.
- **Full Music Player & Controls** (`audioManager.js` + `Player.jsx` + `FullPlayerModal.jsx`):
  - Single-instance `expo-audio` playback engine (prevents overlapping tracks when skipping)
  - Interactive **tap-to-seek** progress bar on both mini and full-screen players + `-15s` / `+15s` skip
  - **Playback Speed** (`0.5x` – `2.0x`)
  - **Sleep Timer** (`Off`, `5m`, `15m`, `30m`, `60m` with live countdown)
  - **Audio Quality** (`48kbps`, `96kbps`, `160kbps`, `320kbps`)
  - **Crossfade**, **Gapless Playback**, and **Equalizer Presets**
  - **Song Lyrics** viewer fetched dynamically per track
- **Playlist Management & Library** (`library.jsx` + `playlists.js`):
  - Create, Edit (rename + **Public / Private** toggle), and Delete playlists
  - Change playlist cover image via gallery (`expo-image-picker`)
  - Add songs from Home or directly inside any playlist (**Add Songs** search modal)
  - Reorder (`↑` / `↓`) and remove songs
  - Playable **Liked Songs** and **Listening History**
- **Real-Time Circle Sync (Multi-Device)**:
  - Create a 6-digit circle code or join a friend's circle
  - Play/pause and track changes sync across connected phones via **Socket.IO**

---

## Tech Stack

### Frontend (`fronted/SoundCircle`)
- **Framework**: React Native (`0.88.1`), Expo SDK `58` (`~58.1.0`), Expo Router (`~58.0.33`)
- **Audio & Media**: `expo-audio`, `expo-image`, `expo-image-picker`, `expo-haptics`, `expo-splash-screen`
- **Networking & Storage**: `axios`, `socket.io-client`, `@react-native-async-storage/async-storage`
- **UI & Navigation**: `@expo/vector-icons`, `@react-navigation/bottom-tabs`, `react-native-safe-area-context`, `react-native-screens`
- **Tooling**: TypeScript, ESLint (`eslint-config-expo`), EAS Build (`eas.json`)

### Backend (`backend`)
- **Runtime & Server**: Node.js, Express (`^5.1.0`), HTTP + `socket.io` (`^4.8.3`)
- **Database & Auth**: `mongoose` (`^8.18.0` / MongoDB Atlas), `bcryptjs`, `jsonwebtoken`, `dotenv`, `cors`
- **Hosting**: Render (`https://soundcircle-591x.onrender.com`)

---

## Folder Structure

```text
SoundCircle/
├── backend/
│   ├── config/
│   │   └── db.js                  # MongoDB connection (IPv4 + safe fallback)
│   ├── controller/
│   │   └── authcontroller.js      # Email/password register & login with JWT
│   ├── modules/
│   │   ├── user.js                # Mongoose User schema
│   │   ├── room.js                # Room schema
│   │   ├── roommember.js          # RoomMember schema
│   │   ├── playlist.js            # Playlist schema
│   │   └── listeningSession.js    # ListeningSession schema
│   ├── routes/
│   │   └── authRoutes.js          # /register, /login, /request-otp, /verify-otp
│   ├── socket/
│   │   └── socket.js              # Socket.IO join-room, sync-play, sync-pause
│   ├── package.json
│   └── server.js                  # Express + Socket.IO entry point & /api/music
│
└── fronted/SoundCircle/
    ├── app/
    │   ├── _layout.tsx            # Root Stack + AnimatedSplash gate
    │   ├── index.jsx              # Welcome / Get Started screen
    │   ├── contact.jsx            # Invite contacts screen
    │   ├── (auth)/
    │   │   ├── _layout.jsx        # Auth stack
    │   │   ├── login.jsx          # Phone OTP auto-fill & auto-verify login
    │   │   └── register.jsx       # Account registration screen
    │   ├── (tabs)/
    │   │   ├── _layout.jsx        # Bottom tabs (Home, Search, Library, Profile)
    │   │   ├── home.jsx           # Indian music feed, categories, sync, player
    │   │   ├── search.jsx         # Indian music search & quick artist tags
    │   │   ├── library.jsx        # Playlists, Liked Songs, Listening History
    │   │   └── profile.jsx        # Profile avatar, editable name, logout
    │   └── room/
    │       ├── create.jsx         # Generate 6-digit circle code
    │       ├── join.jsx           # Join circle by 6-digit code
    │       └── [id].jsx           # Room details route
    ├── assets/images/             # App icon, adaptive icons, splash-icon, backgrounds
    ├── components/
    │   ├── AnimatedSplash.jsx     # Pulsing rings + equalizer splash animation
    │   ├── FullPlayerModal.jsx    # Full-screen player (seek, speed, timer, EQ, lyrics)
    │   ├── MusicCard.jsx          # Reusable song row
    │   ├── MusicLoader.jsx        # Animated 4-bar loader
    │   ├── Player.jsx             # Floating mini player with tappable seek bar
    │   └── RoomCard.jsx           # Live circle status banner
    ├── constants/
    │   └── config.js              # Theme colors, storage keys, Indian categories
    ├── hooks/
    │   ├── useAuth.js             # Auth state, OTP & email auth helpers
    │   └── useSocket.js           # Socket.IO room hook
    ├── services/
    │   ├── api.js                 # Axios client (Render backend)
    │   ├── audioManager.js        # Singleton expo-audio player manager
    │   ├── auth.js                # Auth API + AsyncStorage persistence
    │   ├── haptics.js             # Safe expo-haptics wrapper
    │   ├── musicApi.js            # JioSaavn + iTunes India + lyrics API
    │   ├── playlists.js           # AsyncStorage playlist CRUD & reordering
    │   └── room.js                # Active circle room persistence
    ├── app.json                   # Expo & Android package config (com.soundcircle.app)
    ├── eas.json                   # EAS Build profiles (preview/production APK)
    └── package.json
```

---

## How It Works

1. **Startup & Splash**: `_layout.tsx` hides the native splash screen and displays `AnimatedSplash` exclusively until its ~2.2s animation completes, then mounts the navigation stack (`index.jsx`).
2. **Authentication**: On `login.jsx`, entering a 10-digit phone number calls `POST /api/auth/request-otp` on the Render backend, auto-fills the returned 4-digit OTP, and calls `POST /api/auth/verify-otp` to store the session token and navigate to Home.
3. **Music Discovery & Playback**: `home.jsx` and `search.jsx` fetch Indian tracks via `musicApi.js`. Playing any track goes through the singleton `audioManager.js`, which pauses and replaces the active `expo-audio` stream so tracks never overlap.
4. **Circle Sync**: Creating or joining a 6-digit room saves `activeRoom` and connects `useSocket.js` to the Render Socket.IO server (`join-room`). Local play/pause actions emit `sync-play` / `sync-pause` so all devices in the same room stay synchronized.

---

## Running Locally

### Backend
```powershell
cd backend
npm install
npm run dev
```
Required `.env` variables in `backend/`:
```env
PORT=5000
MONGO_URI=<your-mongodb-connection-string>
JWT_SECRET=<your-jwt-secret>
```

### Frontend (Expo Go)
```powershell
cd fronted\SoundCircle
npm install
npx expo start -c
```

### Build Android APK (EAS)
```powershell
cd fronted\SoundCircle
npx eas-cli build -p android --profile preview
```

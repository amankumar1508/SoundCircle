<div align="center">
# 🎵 SoundCircle
 
### Listen together, even on different phones.
 
A React Native + Expo mobile music app for Indian music with **real-time synchronized listening** powered by Socket.IO.
 
![React Native](https://img.shields.io/badge/React_Native-0.88-61DAFB?logo=react&logoColor=white)
![Expo](https://img.shields.io/badge/Expo-SDK_58-000020?logo=expo&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-Express_5-339933?logo=nodedotjs&logoColor=white)
![Socket.IO](https://img.shields.io/badge/Socket.IO-4.8-010101?logo=socketdotio&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?logo=mongodb&logoColor=white)
![Render](https://img.shields.io/badge/Deployed_on-Render-46E3B7?logo=render&logoColor=white)
 
</div>
---
 
## 📖 About
 
**SoundCircle** brings social listening to mobile music streaming. Instead of listening alone, you can create a **6-digit Circle** (a virtual room), share the code with a friend, and play or pause music in sync across devices, while still enjoying a full-featured personal player, lyrics, liked songs and playlist management.
 
It focuses on **Indian music**: Hindi, Punjabi, Bollywood, Tamil, 90s Hindi and Lo-Fi Hindi.
 
> 💡 **Idea:** make listening to music a shared experience, so two people can enjoy the same song at the same time, wherever they are.
 
---
 
## ✨ Features
 
### 🎧 Real-Time Circle Sync
- Create a 6-digit Circle or join a friend's using their code.
- `sync-play` and `sync-pause` events are broadcast to every device in the room via **Socket.IO**.
- Live Circle banner with a **Leave** button.
### 🎵 Music Player
- **Tap-to-seek** on the mini and full-screen progress bars, plus **-15s / +15s** skip.
- **Playback speed:** 0.5x, 0.75x, 1.0x, 1.25x, 1.5x, 2.0x.
- **Sleep timer:** Off, 5m, 15m, 30m, 60m with a live countdown.
- **Audio quality:** 48, 96, 160 and 320 kbps.
- **Crossfade & gapless** playback.
- **Equalizer presets:** Normal, Bass Boost, Bollywood, Pop, Lo-Fi, Vocal.
- **Lyrics** shown per track in the full-screen player.
- **Shuffle & repeat** from the mini or full player.
- Single-instance audio engine, so skipping tracks never causes overlapping audio.
### 🔎 Discovery & Search
- Streams full-length tracks via the **JioSaavn API** with an **iTunes India** fallback.
- Browse categories: Hindi, Punjabi, Bollywood, Tamil, 90s Hindi, Lo-Fi Hindi.
- Debounced search with one-tap artist tags (Arijit Singh, Diljit Dosanjh, Shreya Ghoshal, AP Dhillon, Anirudh, Pritam) and one-tap **Like & Play**.
### 📀 Playlists & Library
- Create, rename and delete playlists; toggle **Public / Private**.
- Add or remove songs through an in-playlist search modal, or tap **+** on any track on Home.
- Pick and crop a custom **playlist cover** from your gallery.
- **Reorder** songs with ↑ / ↓.
- **Liked Songs** and automatic **Listening History** (clearable).
### 🔐 Authentication
- **OTP phone login:** request a 4-digit OTP (valid for 2 minutes), auto-fill and verify.
- **Email & password** registration and login with **JWT** and **bcryptjs** hashing.
### 👤 Profile & Contacts
- Upload or change your avatar, edit your display name, view contacts, log out.
### ✨ Modern UI
- Custom animated splash screen: crimson treble-play logo (`#DA2038`) with pulsing sound-wave rings and a 5-bar equalizer.
- Welcome screen with a Get Started flow and smooth bottom-tab navigation.
---
 
## 🛠️ Tech Stack
 
| Layer | Technologies |
|---|---|
| **Frontend** | React Native 0.88.1, Expo SDK 58, Expo Router, React 19, TypeScript |
| **Audio & Media** | expo-audio, expo-image, expo-image-picker, expo-haptics, expo-splash-screen |
| **Networking** | axios, socket.io-client |
| **Storage** | @react-native-async-storage/async-storage |
| **Navigation & UI** | @react-navigation/*, react-native-gesture-handler, react-native-screens, @expo/vector-icons |
| **Backend** | Node.js, Express 5, Socket.IO 4.8, cors, dotenv |
| **Database & Security** | MongoDB Atlas, Mongoose 8, bcryptjs, jsonwebtoken |
| **Build & Hosting** | EAS Build, Render |
| **Tooling** | ESLint (eslint-config-expo) |
 
---
 
## 🗂️ Project Structure
 
```text
SoundCircle/
├── backend/
│   ├── config/db.js               # MongoDB Atlas connection
│   ├── controller/authcontroller.js
│   ├── modules/                   # Mongoose models: User, Playlist, Room, RoomMember, ListeningSession
│   ├── routes/authRoutes.js       # /register, /login, /request-otp, /verify-otp
│   ├── socket/socket.js           # join-room, sync-play, sync-pause
│   └── server.js                  # Express + Socket.IO server & /api/music proxy
│
└── fronted/SoundCircle/
    ├── app/                       # Expo Router screens
    │   ├── _layout.tsx            # Root stack + AnimatedSplash gate
    │   ├── index.jsx              # Welcome screen
    │   ├── contact.jsx
    │   ├── (auth)/                # login, register, profile
    │   ├── (tabs)/                # home, search, library, profile
    │   └── room/                  # create, join, [id]
    ├── components/                # AnimatedSplash, FullPlayerModal, Player, MusicCard, MusicLoader, RoomCard
    ├── constants/config.js        # Colors, storage keys, music categories
    ├── hooks/                     # useAuth, useSocket
    ├── services/                  # api, audioManager, auth, haptics, musicApi, playlists, room
    ├── app.json                   # Expo config
    └── eas.json                   # EAS Build config
```
 
---
 
## 🚀 Getting Started
 
### Prerequisites
- [Node.js](https://nodejs.org/) (LTS recommended)
- npm
- [Expo Go](https://expo.dev/go) or an Android/iOS emulator
- A [MongoDB Atlas](https://www.mongodb.com/atlas) cluster
### 1. Clone the repository
```bash
git clone https://github.com/amankumar1508/SoundCircle.git
cd SoundCircle
```
 
### 2. Set up the backend
```bash
cd backend
npm install
```
 
Create a `.env` file in `backend/`:
 
```env
PORT=5000
MONGO_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_secret_key
```
 
Start the server:
```bash
npm start
# or
node server.js
```
 
### 3. Set up the frontend
```bash
cd fronted/SoundCircle
npm install
```
 
Point the API client at your backend by updating the base URL in `services/api.js` (it defaults to the Render deployment). If you run the backend locally, use your machine's LAN IP, e.g. `http://192.168.x.x:5000`.
 
Start Expo:
```bash
npx expo start
```
Scan the QR code with Expo Go, or press `a` (Android) / `i` (iOS) to launch an emulator.
 
> The project uses `legacy-peer-deps=true` (see `.npmrc`) to keep EAS builds working.
 
---
 
## 🔌 API & Socket Reference
 
### REST endpoints
 
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Create an account (email + password) |
| POST | `/api/auth/login` | Sign in and receive a JWT |
| POST | `/api/auth/request-otp` | Send a 4-digit OTP to a phone number |
| POST | `/api/auth/verify-otp` | Verify the OTP and sign in |
| GET | `/api/music/*` | Music proxy for JioSaavn / iTunes data |
 
### Socket.IO events
 
| Event | Purpose |
|---|---|
| `join-room` | Join a Circle using its 6-digit code |
| `sync-play` | Broadcast play (with position) to everyone in the room |
| `sync-pause` | Broadcast pause to everyone in the room |
 
---
 
## 📱 Building the App
 
Builds are configured through EAS (`eas.json`) with preview and production profiles.
 
```bash
npm install -g eas-cli
eas login
eas build --platform android --profile preview
```
 
---
 
## 🧠 What I Learned
 
- Building a cross-platform mobile app with React Native and Expo Router
- Designing REST APIs and JWT/OTP authentication
- Real-time communication with Socket.IO rooms
- Managing audio playback on mobile (single-instance player, seeking, speed, sleep timer)
- Working with MongoDB and Mongoose
- Deploying a Node.js backend to Render
---
 
## 🗺️ Roadmap
 
- [ ] Sync seek position and track changes across the Circle
- [ ] In-Circle chat and reactions
- [ ] Push notifications for Circle invites
- [ ] Sharing public playlists with friends
- [ ] iOS build
---
 
## 🤝 Contributing
 
Contributions, issues and feature requests are welcome!
 
1. Fork the project
2. Create your feature branch: `git checkout -b feature/amazing-feature`
3. Commit your changes: `git commit -m "Add amazing feature"`
4. Push to the branch: `git push origin feature/amazing-feature`
5. Open a Pull Request
---
 
## 📄 License
 
This project is open source. Add a `LICENSE` file (for example MIT) to specify the terms.
 
---
 
## 👨‍💻 Author
 
**Aman Kumar**
GitHub: [@amankumar1508](https://github.com/amankumar1508)
 
---
 
<div align="center">
If you enjoyed SoundCircle, please give it a ⭐ on GitHub!
 
**Made with ❤️ and a lot of music 🎶**
 
</div>
 

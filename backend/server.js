const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const http = require("http");
const connectDB = require("./config/db");
const setupSocket = require("./socket/socket");
const authRoutes = require("./routes/authRoutes");
const localtunnel = require("localtunnel");

dotenv.config();

// Connect to MongoDB
connectDB();

const app = express();
const server = http.createServer(app);

// Setup Socket.IO
setupSocket(server);

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use("/api/auth", authRoutes);

app.get("/api/music", async (req, res) => {
  const term = req.query.q || "trending hindi";
  const limit = req.query.limit || 20;
  try {
    const saavnRes = await fetch(
      `https://saavn.sumit.co/api/search/songs?query=${encodeURIComponent(term)}&limit=${limit}`
    );
    if (saavnRes.ok) {
      const saavnData = await saavnRes.json();
      if (saavnData?.data?.results?.length) {
        return res.json({ source: "jiosaavn", results: saavnData.data.results });
      }
    }
    const itunesRes = await fetch(
      `https://itunes.apple.com/search?term=${encodeURIComponent(term)}&country=IN&media=music&limit=${limit}`
    );
    const itunesData = await itunesRes.json();
    res.json({ source: "itunes-in", results: itunesData.results || [] });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch Indian music" });
  }
});

app.get("/", (req, res) => {
  res.json({
    message: "SoundCircle Backend is running",
    db: connectDB.getStatus(),
  });
});

const PORT = process.env.PORT || 5000;

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running securely on local port ${PORT}`);
});
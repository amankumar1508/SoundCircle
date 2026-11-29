import { createAudioPlayer, setAudioModeAsync } from "expo-audio";
import { getSongUrlForQuality } from "./musicApi";

class AudioManager {
  constructor() {
    this.player = null;
    this.subscription = null;
    this.onFinishCallback = null;
    this.listeners = new Set();

    this.state = {
      currentSong: null,
      isPlaying: false,
      currentTime: 0,
      duration: 0,
      playbackSpeed: 1.0,
      quality: "160kbps",
      eqPreset: "Normal",
      crossfade: false,
      gapless: true,
      sleepTimerMinutes: 0,
      sleepRemainingSec: 0,
    };

    this.sleepInterval = null;
    this.crossfadeTimer = null;
    this.configured = false;
  }

  async ensureAudioMode() {
    if (this.configured) return;
    try {
      await setAudioModeAsync({
        playsInSilentMode: true,
        shouldPlayInBackground: true,
        interruptionMode: "doNotMix",
        shouldRouteThroughEarpiece: false,
      });
      this.configured = true;
    } catch (_e) { }
  }

  subscribe(listener) {
    this.listeners.add(listener);
    listener({ ...this.state });
    return () => this.listeners.delete(listener);
  }

  emit() {
    const snapshot = { ...this.state };
    this.listeners.forEach((fn) => fn(snapshot));
  }

  ensurePlayer() {
    if (this.player) return this.player;
    const player = createAudioPlayer(null, { updateInterval: 250 });
    this.subscription = player.addListener("playbackStatusUpdate", (status) => {
      if (typeof status.currentTime === "number") {
        this.state.currentTime = status.currentTime;
      }
      if (typeof status.duration === "number" && status.duration > 0) {
        this.state.duration = status.duration;
      }
      this.emit();

      if (status.didJustFinish) {
        this.state.isPlaying = false;
        this.emit();
        if (this.onFinishCallback) {
          this.onFinishCallback();
        }
      }
    });
    this.player = player;
    return player;
  }

  stopCurrent() {
    if (this.crossfadeTimer) {
      clearInterval(this.crossfadeTimer);
      this.crossfadeTimer = null;
    }
    if (this.player) {
      try {
        this.player.pause();
      } catch (_e) { }
    }
  }

  async playSong(song, onFinish) {
    if (!song) return;
    const uri = getSongUrlForQuality(song, this.state.quality);
    if (!uri) return;

    await this.ensureAudioMode();
    const player = this.ensurePlayer();

    // Always pause before replacing so previous audio never overlaps
    this.stopCurrent();
    this.onFinishCallback = onFinish || null;

    this.state.currentSong = song;
    this.state.currentTime = 0;
    this.state.duration = song.duration || 0;
    this.state.isPlaying = true;
    this.emit();

    try {
      player.replace({ uri });
      player.setPlaybackRate(this.state.playbackSpeed);
      if (this.state.crossfade) {
        player.volume = 0.15;
        player.play();
        let vol = 0.15;
        this.crossfadeTimer = setInterval(() => {
          vol = Math.min(1.0, vol + 0.17);
          if (this.player) this.player.volume = vol;
          if (vol >= 1.0 && this.crossfadeTimer) {
            clearInterval(this.crossfadeTimer);
            this.crossfadeTimer = null;
          }
        }, 120);
      } else {
        player.volume = 1.0;
        player.play();
      }
    } catch (_e) { }
  }

  pause() {
    if (!this.player) return;
    try {
      this.player.pause();
    } catch (_e) { }
    this.state.isPlaying = false;
    this.emit();
  }

  resume() {
    if (!this.player) return;
    try {
      this.player.play();
    } catch (_e) { }
    this.state.isPlaying = true;
    this.emit();
  }

  async seekTo(seconds) {
    if (!this.player) return;
    const clamped = Math.max(
      0,
      Math.min(seconds, this.state.duration || seconds)
    );
    try {
      await this.player.seekTo(clamped);
      this.state.currentTime = clamped;
      this.emit();
    } catch (_e) { }
  }

  setPlaybackSpeed(rate) {
    this.state.playbackSpeed = rate;
    if (this.player) {
      try {
        this.player.setPlaybackRate(rate);
      } catch (_e) { }
    }
    this.emit();
  }

  setQuality(quality) {
    this.state.quality = quality;
    this.emit();
  }

  setEqPreset(preset) {
    this.state.eqPreset = preset;
    this.emit();
  }

  setCrossfade(enabled) {
    this.state.crossfade = enabled;
    this.emit();
  }

  setGapless(enabled) {
    this.state.gapless = enabled;
    this.emit();
  }

  setSleepTimer(minutes) {
    if (this.sleepInterval) {
      clearInterval(this.sleepInterval);
      this.sleepInterval = null;
    }
    this.state.sleepTimerMinutes = minutes;
    this.state.sleepRemainingSec = minutes > 0 ? minutes * 60 : 0;
    this.emit();

    if (minutes > 0) {
      this.sleepInterval = setInterval(() => {
        this.state.sleepRemainingSec = Math.max(0, this.state.sleepRemainingSec - 1);
        if (this.state.sleepRemainingSec === 0) {
          clearInterval(this.sleepInterval);
          this.sleepInterval = null;
          this.state.sleepTimerMinutes = 0;
          this.pause();
        }
        this.emit();
      }, 1000);
    }
  }
}

const audioManager = new AudioManager();
export default audioManager;


# Family Voice Greeting Audio

This folder is reserved for an optional, family-approved voice greeting recording (for example, a warm welcome message from the Jasud and Mahale families).

No recording is currently present, and **no synthetic or generated voice recording should be placed here**. The website gracefully hides the `<audio>` media element and shows a respectful bilingual notice until a real recording is added.

## Expected Format & Filename

- **Primary file:** `family-greeting.mp3` (universally supported across iOS Safari, Android Chrome, desktop browsers)
- **Optional companion file:** `family-greeting.m4a` (AAC) or `family-greeting.ogg`
- **Suggested duration:** 20–90 seconds
- **Recommended recording quality:**
  - Mono or stereo, **44.1 kHz** or **48 kHz**
  - Bitrate: **96–128 kbps MP3** (keeps file size under ~1 MB for fast mobile loading)
  - Normalize gently around **-16 LUFS**, trim leading/trailing silence, and record in a quiet room

## How to Enable in the Website

1. Place the approved recording at `assets/audio/family-greeting/family-greeting.mp3`.
2. In `assets/js/main.js`, update:
   ```js
   const GREETING_AUDIO = 'assets/audio/family-greeting/family-greeting.mp3';
   ```
3. In `sw.js`, optionally bump `CACHE_VERSION` and decide whether to pre-cache the file (recommended only if under ~1 MB).
4. Verify play/pause, progress scrubbing, keyboard navigation, and English/Marathi labels. Playback is **never** automatic.

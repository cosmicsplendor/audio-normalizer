# Audio Normalization Script - Usage Guide

## Overview

This Node.js script normalizes audio files to optimal loudness levels for short-form content (TikTok, Instagram Reels, YouTube Shorts). It targets -14 LUFS (Loudness Units relative to Full Scale), which is on the louder side and ideal for social media where you want your audio to stand out.

## Prerequisites

### 1. Install Node.js
- Download from [nodejs.org](https://nodejs.org/)
- Verify installation: `node --version`

### 2. Install FFmpeg
FFmpeg is required for audio processing.

**Windows:**
- Download from [ffmpeg.org](https://ffmpeg.org/download.html)
- Extract and add to PATH
- Or use: `winget install FFmpeg`

**macOS:**
```bash
brew install ffmpeg
```

**Linux:**
```bash
sudo apt install ffmpeg  # Debian/Ubuntu
sudo yum install ffmpeg  # RHEL/CentOS
```

Verify installation:
```bash
ffmpeg -version
```

## Installation

1. Save the script as `normalize-audio.js`
2. No additional npm packages needed (uses Node.js built-ins)

## Basic Usage

### Simple Normalization
```bash
node normalize-audio.js input.mp4
```
This creates `input_normalized.mp4` in the same directory.

### Specify Output File
```bash
node normalize-audio.js input.wav output.wav
```

### Batch Processing
Process multiple files:
```bash
# Linux/macOS
for file in *.mp4; do node normalize-audio.js "$file"; done

# Windows PowerShell
Get-ChildItem *.mp4 | ForEach-Object { node normalize-audio.js $_.Name }
```

## Supported Formats

The script works with any audio/video format that FFmpeg supports:
- **Video:** MP4, MOV, AVI, MKV, WebM
- **Audio:** WAV, MP3, AAC, FLAC, OGG, M4A

## Technical Settings

| Setting | Value | Purpose |
|---------|-------|---------|
| Target Loudness | -14 LUFS | Loud, optimized for shorts |
| True Peak | -1.0 dB | Prevents clipping/distortion |
| Sample Rate | 48 kHz | Professional standard |
| LRA (Loudness Range) | 11 | Balanced dynamics |

## Understanding the Output

When you run the script, you'll see:

```
🎵 Processing: video.mp4
📁 Output: video_normalized.mp4

🔍 Analyzing audio loudness...
📊 Current loudness: -23.4 LUFS
📊 Target loudness: -14 LUFS
🎚️  Normalizing audio...
✅ Normalization complete!

📦 Input size: 15.23 MB
📦 Output size: 15.45 MB
```

**What this means:**
- The original audio was at -23.4 LUFS (quiet)
- It's been boosted to -14 LUFS (loud and punchy)
- File size may increase slightly due to higher audio levels

## Use Cases

### TikTok/Instagram Reels
```bash
node normalize-audio.js tiktok_video.mp4
```
Perfect for ensuring your audio is loud and clear against competing content.

### YouTube Shorts
```bash
node normalize-audio.js shorts_video.mp4 shorts_final.mp4
```
Optimized loudness helps your shorts get noticed.

### Podcast Clips
```bash
node normalize-audio.js podcast_clip.wav
```
Makes quiet recordings more engaging for social media.

### Music Clips
```bash
node normalize-audio.js song_snippet.mp3 song_loud.mp3
```
Ensures consistent volume across different tracks.

## Programmatic Usage

You can also use it as a module in your own Node.js scripts:

```javascript
const AudioNormalizer = require('./normalize-audio.js');

const normalizer = new AudioNormalizer();
normalizer.process('input.mp4', 'output.mp4');

// Custom settings
normalizer.targetLUFS = -16; // Slightly quieter
normalizer.process('input.mp4', 'output.mp4');
```

## Troubleshooting

### "FFmpeg is not installed or not in PATH"
- Install FFmpeg following the prerequisites
- Restart your terminal after installation
- On Windows, ensure FFmpeg is in your system PATH

### "Input file not found"
- Check the file path is correct
- Use quotes for paths with spaces: `node normalize-audio.js "my video.mp4"`

### Output is distorted
- This shouldn't happen with default settings
- If it does, the true peak limiter prevents clipping
- Check your source file isn't already corrupted

### Processing is slow
- This is normal for large files
- Two-pass normalization takes time but ensures quality
- First pass analyzes, second pass applies normalization

## Tips for Best Results

1. **Source Quality Matters:** Start with the highest quality source file possible
2. **Don't Stack Normalizations:** Don't normalize already normalized files
3. **Check Results:** Always listen to the output before publishing
4. **Keep Originals:** The script doesn't overwrite your original files
5. **Batch Carefully:** Process test files before batch processing hundreds

## Loudness Standards

For reference:
- **-14 LUFS:** This script (loud, for shorts)
- **-16 LUFS:** YouTube recommended
- **-18 LUFS:** Podcast standard
- **-23 LUFS:** Broadcast TV (EBU R128)

## Advanced: Modifying the Script

To change the target loudness, edit line 13:
```javascript
this.targetLUFS = -14; // Change to -16 for slightly quieter
```

Common alternatives:
- `-12 LUFS` - Very loud (use sparingly)
- `-16 LUFS` - Balanced (YouTube standard)
- `-18 LUFS` - Conservative (podcasts)

## License

This script uses FFmpeg which is licensed under LGPL/GPL. Check FFmpeg's license for commercial use restrictions.

## Support

For issues:
1. Verify FFmpeg is installed: `ffmpeg -version`
2. Test with a small file first
3. Check file format is supported
4. Ensure you have write permissions in the output directory
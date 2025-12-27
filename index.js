const { execSync, spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');

/**
 * Normalizes audio for short-form content (TikTok, Reels, Shorts)
 * Targets -14 LUFS (integrated loudness) which is on the louder side
 * and suitable for social media shorts
 */

class AudioNormalizer {
  constructor() {
    this.targetLUFS = -14; // Loud target for shorts
    this.truePeak = -1.0; // Prevent clipping
  }

  checkFFmpeg() {
    try {
      execSync('ffmpeg -version', { stdio: 'ignore' });
      return true;
    } catch (err) {
      console.error('❌ FFmpeg is not installed or not in PATH');
      console.error('Install from: https://ffmpeg.org/download.html');
      return false;
    }
  }

  analyzeLoudness(inputFile) {
    console.log('🔍 Analyzing audio loudness...');
    
    try {
      // Use spawnSync for better stderr capture on Windows
      const result = spawnSync('ffmpeg', [
        '-i', inputFile,
        '-af', 'loudnorm=print_format=json',
        '-f', 'null',
        '-'
      ], {
        encoding: 'utf8',
        windowsHide: true
      });
      
      // FFmpeg outputs to stderr, not stdout
      const output = result.stderr || result.stdout || '';
      
      // Find JSON block in output
      const lines = output.split('\n');
      let jsonStart = -1;
      let jsonEnd = -1;
      
      for (let i = 0; i < lines.length; i++) {
        if (lines[i].trim() === '{') {
          jsonStart = i;
        }
        if (lines[i].trim() === '}' && jsonStart !== -1) {
          jsonEnd = i;
          break;
        }
      }
      
      if (jsonStart === -1 || jsonEnd === -1) {
        throw new Error('Could not find JSON data in FFmpeg output');
      }
      
      const jsonStr = lines.slice(jsonStart, jsonEnd + 1).join('\n');
      const data = JSON.parse(jsonStr);
      
      console.log(`📊 Current loudness: ${data.input_i} LUFS`);
      console.log(`📊 Target loudness: ${this.targetLUFS} LUFS`);
      
      return data;
    } catch (err) {
      throw new Error('Failed to analyze audio: ' + err.message);
    }
  }

  normalizeAudio(inputFile, outputFile, loudnessData) {
    console.log('🎚️  Normalizing audio...');
    
    const filter = `loudnorm=I=${this.targetLUFS}:TP=${this.truePeak}:LRA=11:` +
                   `measured_I=${loudnessData.input_i}:` +
                   `measured_LRA=${loudnessData.input_lra}:` +
                   `measured_TP=${loudnessData.input_tp}:` +
                   `measured_thresh=${loudnessData.input_thresh}:` +
                   `offset=${loudnessData.target_offset}:` +
                   `linear=true:print_format=summary`;
    
    try {
      const result = spawnSync('ffmpeg', [
        '-i', inputFile,
        '-af', filter,
        '-ar', '48000',
        '-y',
        outputFile
      ], {
        stdio: 'inherit',
        windowsHide: true
      });
      
      if (result.error) {
        throw result.error;
      }
      
      if (result.status !== 0) {
        throw new Error(`FFmpeg exited with code ${result.status}`);
      }
      
      console.log('✅ Normalization complete!');
      return true;
    } catch (err) {
      console.error('❌ Normalization failed:', err.message);
      return false;
    }
  }

  process(inputFile, outputFile = null) {
    if (!this.checkFFmpeg()) {
      return false;
    }

    if (!fs.existsSync(inputFile)) {
      console.error(`❌ Input file not found: ${inputFile}`);
      return false;
    }

    // Generate output filename if not provided
    if (!outputFile) {
      const ext = path.extname(inputFile);
      const base = path.basename(inputFile, ext);
      const dir = path.dirname(inputFile);
      outputFile = path.join(dir, `${base}_normalized${ext}`);
    }

    console.log(`\n🎵 Processing: ${inputFile}`);
    console.log(`📁 Output: ${outputFile}\n`);

    try {
      // Two-pass normalization for best results
      const loudnessData = this.analyzeLoudness(inputFile);
      const success = this.normalizeAudio(inputFile, outputFile, loudnessData);
      
      if (success) {
        const inputSize = fs.statSync(inputFile).size;
        const outputSize = fs.statSync(outputFile).size;
        console.log(`\n📦 Input size: ${(inputSize / 1024 / 1024).toFixed(2)} MB`);
        console.log(`📦 Output size: ${(outputSize / 1024 / 1024).toFixed(2)} MB`);
      }
      
      return success;
    } catch (err) {
      console.error('❌ Error:', err.message);
      return false;
    }
  }
}

// CLI usage
if (require.main === module) {
  const args = process.argv.slice(2);
  
  if (args.length === 0) {
    console.log('🎵 Audio Normalizer for Shorts\n');
    console.log('Usage: node index <input-file> [output-file]\n');
    console.log('Example:');
    console.log('  node index video.mp4');
    console.log('  node index audio.wav output.wav\n');
    console.log('Settings:');
    console.log('  - Target: -14 LUFS (loud, optimized for shorts)');
    console.log('  - Sample rate: 48kHz');
    console.log('  - True peak: -1.0 dB (prevents clipping)\n');
    process.exit(1);
  }

  const normalizer = new AudioNormalizer();
  const success = normalizer.process(args[0], args[1]);
  process.exit(success ? 0 : 1);
}

module.exports = AudioNormalizer;
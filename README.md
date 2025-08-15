# Voice Frequency Analyzer

A real-time frequency spectrum analyzer that captures audio from your computer's microphone and displays the frequency spectrum using WebAssembly-accelerated Fast Fourier Transform (FFT).

## Features

- Real-time audio capture from microphone
- Fast Fourier Transform implemented in WebAssembly (Rust)
- Interactive frequency spectrum visualization
- Logarithmic frequency scale (20Hz - 20kHz)
- Decibel scale visualization (-100dB to -10dB)

## Prerequisites

- Rust and Cargo
- wasm-pack (`cargo install wasm-pack`)
- Python 3 (for local server)
- Modern web browser with WebAssembly support

## Setup and Build

1. **Install wasm-pack** (if not already installed):
   ```bash
   cargo install wasm-pack
   ```

2. **Build the WebAssembly module**:
   ```bash
   ./build.sh
   ```

3. **Start the local server**:
   ```bash
   python3 server.py
   ```

4. **Open your browser** and navigate to:
   ```
   http://localhost:8080
   ```

## Usage

1. Click "Start Analysis" to begin capturing audio
2. Grant microphone permissions when prompted
3. The frequency spectrum will be displayed in real-time
4. Click "Stop Analysis" to stop the visualization

## Technical Details

### WebAssembly FFT
- Implemented in Rust for optimal performance
- Uses Cooley-Tukey FFT algorithm
- 2048-point FFT for good frequency resolution
- Pre-computed trigonometric tables for efficiency

### Audio Processing
- 44.1kHz sample rate
- Real-time audio capture using Web Audio API
- Continuous spectrum updates at ~60fps

### Visualization
- HTML5 Canvas-based rendering
- Logarithmic frequency scale
- Color-coded magnitude representation
- Grid overlay with frequency and amplitude labels

## File Structure

- `index.html` - Main HTML interface
- `app.js` - Main application logic and visualization
- `audio-processor.js` - Audio capture and processing
- `src/lib.rs` - WebAssembly FFT implementation
- `Cargo.toml` - Rust project configuration
- `build.sh` - Build script for WebAssembly
- `server.py` - Simple HTTP server

## Browser Compatibility

Requires a modern browser with support for:
- WebAssembly
- Web Audio API
- getUserMedia API
- Canvas 2D API

Tested on Chrome, Firefox, and Safari.
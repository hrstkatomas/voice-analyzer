#!/bin/bash

# Build WebAssembly module
wasm-pack build --target web --out-dir pkg

# Copy generated files to the main directory
cp pkg/voice_analyzer.js ./
cp pkg/voice_analyzer_bg.wasm ./

echo "WebAssembly build complete!"
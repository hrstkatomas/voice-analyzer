class FrequencyVisualizer {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.width = this.canvas.width;
        this.height = this.canvas.height;
        this.audioProcessor = new AudioProcessor();
        this.animationId = null;
        this.frequencyBins = null;
        this.isInitialized = false;
        
        // Visualization settings
        this.minFreq = 20;      // Hz
        this.maxFreq = 20000;   // Hz
        this.minDb = -100;      // dB
        this.maxDb = -10;       // dB
        
        this.setupEventListeners();
    }

    setupEventListeners() {
        const startBtn = document.getElementById('startBtn');
        const stopBtn = document.getElementById('stopBtn');

        startBtn.addEventListener('click', () => this.start());
        stopBtn.addEventListener('click', () => this.stop());
    }

    async start() {
        try {
            document.getElementById('startBtn').disabled = true;
            document.getElementById('startBtn').textContent = 'Initializing...';

            if (!this.isInitialized) {
                // Initialize audio and FFT
                await this.audioProcessor.initializeAudio();
                await this.audioProcessor.initializeFFT();
                
                this.frequencyBins = this.audioProcessor.getFrequencyBins();
                this.isInitialized = true;
            }

            this.audioProcessor.start();
            this.startVisualization();

            document.getElementById('startBtn').disabled = true;
            document.getElementById('startBtn').textContent = 'Start Analysis';
            document.getElementById('stopBtn').disabled = false;

        } catch (error) {
            console.error('Failed to start:', error);
            alert('Failed to access microphone. Please ensure microphone permissions are granted.');
            
            document.getElementById('startBtn').disabled = false;
            document.getElementById('startBtn').textContent = 'Start Analysis';
        }
    }

    stop() {
        this.audioProcessor.stop();
        this.stopVisualization();

        document.getElementById('startBtn').disabled = false;
        document.getElementById('stopBtn').disabled = true;
    }

    startVisualization() {
        const animate = () => {
            if (!this.audioProcessor.isRunning) {
                return;
            }

            this.draw();
            this.animationId = requestAnimationFrame(animate);
        };

        animate();
    }

    stopVisualization() {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
    }

    draw() {
        // Clear canvas
        this.ctx.fillStyle = '#000000';
        this.ctx.fillRect(0, 0, this.width, this.height);

        // Get audio data and calculate FFT
        const audioData = this.audioProcessor.getAudioData();
        if (!audioData) return;

        const magnitudes = this.audioProcessor.calculateFFT(audioData);
        if (!magnitudes || !this.frequencyBins) return;

        // Draw frequency spectrum
        this.drawFrequencySpectrum(magnitudes, this.frequencyBins);
        
        // Draw grid and labels
        this.drawGrid();
        this.drawLabels();
    }

    drawFrequencySpectrum(magnitudes, frequencies) {
        const barWidth = this.width / magnitudes.length;
        
        // Create gradient
        const gradient = this.ctx.createLinearGradient(0, this.height, 0, 0);
        gradient.addColorStop(0, '#00ff88');
        gradient.addColorStop(0.5, '#ffff00');
        gradient.addColorStop(1, '#ff0044');

        this.ctx.fillStyle = gradient;

        for (let i = 0; i < magnitudes.length; i++) {
            const frequency = frequencies[i];
            
            // Skip frequencies outside our range
            if (frequency < this.minFreq || frequency > this.maxFreq) {
                continue;
            }

            // Convert magnitude to dB
            const magnitude = magnitudes[i];
            const db = magnitude > 0 ? 20 * Math.log10(magnitude) : this.minDb;
            
            // Normalize to 0-1 range
            const normalizedDb = Math.max(0, Math.min(1, (db - this.minDb) / (this.maxDb - this.minDb)));
            
            // Calculate position and height
            const x = this.frequencyToX(frequency);
            const barHeight = normalizedDb * this.height * 0.8;
            const y = this.height - barHeight;

            // Draw bar
            this.ctx.fillRect(x, y, barWidth * 0.8, barHeight);
        }
    }

    drawGrid() {
        this.ctx.strokeStyle = '#333333';
        this.ctx.lineWidth = 1;

        // Horizontal grid lines (dB levels)
        for (let db = this.minDb; db <= this.maxDb; db += 10) {
            const y = this.height - ((db - this.minDb) / (this.maxDb - this.minDb)) * this.height * 0.8;
            this.ctx.beginPath();
            this.ctx.moveTo(0, y);
            this.ctx.lineTo(this.width, y);
            this.ctx.stroke();
        }

        // Vertical grid lines (frequency)
        const frequencies = [50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000];
        frequencies.forEach(freq => {
            if (freq >= this.minFreq && freq <= this.maxFreq) {
                const x = this.frequencyToX(freq);
                this.ctx.beginPath();
                this.ctx.moveTo(x, 0);
                this.ctx.lineTo(x, this.height);
                this.ctx.stroke();
            }
        });
    }

    drawLabels() {
        this.ctx.fillStyle = '#ffffff';
        this.ctx.font = '12px Arial';

        // Frequency labels
        const frequencies = [100, 1000, 10000];
        frequencies.forEach(freq => {
            if (freq >= this.minFreq && freq <= this.maxFreq) {
                const x = this.frequencyToX(freq);
                const label = freq >= 1000 ? `${freq/1000}kHz` : `${freq}Hz`;
                this.ctx.fillText(label, x + 5, this.height - 5);
            }
        });

        // dB labels
        for (let db = this.minDb; db <= this.maxDb; db += 20) {
            const y = this.height - ((db - this.minDb) / (this.maxDb - this.minDb)) * this.height * 0.8;
            this.ctx.fillText(`${db}dB`, 5, y - 5);
        }
    }

    frequencyToX(frequency) {
        // Logarithmic frequency scale
        const logMin = Math.log10(this.minFreq);
        const logMax = Math.log10(this.maxFreq);
        const logFreq = Math.log10(frequency);
        
        return ((logFreq - logMin) / (logMax - logMin)) * this.width;
    }

    cleanup() {
        this.stop();
        this.audioProcessor.cleanup();
    }
}

// Initialize the application
let visualizer;

document.addEventListener('DOMContentLoaded', () => {
    visualizer = new FrequencyVisualizer('frequencyCanvas');
});

// Cleanup on page unload
window.addEventListener('beforeunload', () => {
    if (visualizer) {
        visualizer.cleanup();
    }
});
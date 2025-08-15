class AudioProcessor {
    constructor() {
        this.audioContext = null;
        this.mediaStream = null;
        this.analyser = null;
        this.microphone = null;
        this.isRunning = false;
        this.fftSize = 2048;
        this.sampleRate = 44100;
        this.dataArray = null;
        this.fftProcessor = null;
    }

    async initializeAudio() {
        try {
            // Get user media
            this.mediaStream = await navigator.mediaDevices.getUserMedia({
                audio: {
                    echoCancellation: false,
                    noiseSuppression: false,
                    autoGainControl: false,
                    sampleRate: this.sampleRate
                }
            });

            // Create audio context
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)({
                sampleRate: this.sampleRate
            });

            // Create analyser node
            this.analyser = this.audioContext.createAnalyser();
            this.analyser.fftSize = this.fftSize;
            this.analyser.smoothingTimeConstant = 0.1;

            // Connect microphone to analyser
            this.microphone = this.audioContext.createMediaStreamSource(this.mediaStream);
            this.microphone.connect(this.analyser);

            // Initialize data array
            this.dataArray = new Float32Array(this.analyser.fftSize);

            console.log('Audio initialized successfully');
            console.log('Sample rate:', this.audioContext.sampleRate);
            console.log('FFT size:', this.analyser.fftSize);

            return true;
        } catch (error) {
            console.error('Error initializing audio:', error);
            throw error;
        }
    }

    async initializeFFT() {
        try {
            // Import WebAssembly module
            const module = await import('./voice_analyzer.js');
            await module.default();
            
            // Create FFT processor
            this.fftProcessor = new module.FFTProcessor(this.fftSize);
            console.log('WebAssembly FFT initialized');
            
            return true;
        } catch (error) {
            console.error('Error initializing FFT:', error);
            throw error;
        }
    }

    getAudioData() {
        if (!this.analyser || !this.dataArray) {
            return null;
        }

        // Get time domain data
        this.analyser.getFloatTimeDomainData(this.dataArray);
        return this.dataArray;
    }

    calculateFFT(audioData) {
        if (!this.fftProcessor) {
            return null;
        }

        try {
            // Calculate FFT using WebAssembly
            const magnitudes = this.fftProcessor.fft(audioData);
            return magnitudes;
        } catch (error) {
            console.error('Error calculating FFT:', error);
            return null;
        }
    }

    getFrequencyBins() {
        if (!this.fftProcessor) {
            return null;
        }

        return this.fftProcessor.get_frequency_bins(this.audioContext.sampleRate);
    }

    start() {
        if (this.audioContext && this.audioContext.state === 'suspended') {
            this.audioContext.resume();
        }
        this.isRunning = true;
    }

    stop() {
        this.isRunning = false;
        
        if (this.audioContext) {
            this.audioContext.suspend();
        }
    }

    cleanup() {
        this.stop();
        
        if (this.mediaStream) {
            this.mediaStream.getTracks().forEach(track => track.stop());
        }
        
        if (this.audioContext) {
            this.audioContext.close();
        }
        
        this.audioContext = null;
        this.mediaStream = null;
        this.analyser = null;
        this.microphone = null;
        this.dataArray = null;
        this.fftProcessor = null;
    }
}
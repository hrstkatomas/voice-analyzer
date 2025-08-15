use wasm_bindgen::prelude::*;
use std::f64::consts::PI;

#[wasm_bindgen]
extern "C" {
    #[wasm_bindgen(js_namespace = console)]
    fn log(s: &str);
}

macro_rules! console_log {
    ($($t:tt)*) => (log(&format_args!($($t)*).to_string()))
}

#[wasm_bindgen]
pub struct FFTProcessor {
    size: usize,
    cos_table: Vec<f64>,
    sin_table: Vec<f64>,
}

#[wasm_bindgen]
impl FFTProcessor {
    #[wasm_bindgen(constructor)]
    pub fn new(size: usize) -> FFTProcessor {
        let mut cos_table = Vec::with_capacity(size / 2);
        let mut sin_table = Vec::with_capacity(size / 2);
        
        for i in 0..size / 2 {
            let angle = -2.0 * PI * (i as f64) / (size as f64);
            cos_table.push(angle.cos());
            sin_table.push(angle.sin());
        }
        
        FFTProcessor {
            size,
            cos_table,
            sin_table,
        }
    }
    
    #[wasm_bindgen]
    pub fn fft(&self, real_input: &[f64]) -> Vec<f64> {
        let n = self.size;
        let mut real = real_input.to_vec();
        let mut imag = vec![0.0; n];
        
        // Bit-reverse permutation
        let mut j = 0;
        for i in 1..n {
            let mut bit = n >> 1;
            while j & bit != 0 {
                j ^= bit;
                bit >>= 1;
            }
            j ^= bit;
            
            if i < j {
                real.swap(i, j);
                imag.swap(i, j);
            }
        }
        
        // Cooley-Tukey FFT
        let mut length = 2;
        while length <= n {
            let half_length = length / 2;
            let step = n / length;
            
            for i in (0..n).step_by(length) {
                for j in 0..half_length {
                    let cos_val = self.cos_table[j * step];
                    let sin_val = self.sin_table[j * step];
                    
                    let u_real = real[i + j];
                    let u_imag = imag[i + j];
                    let v_real = real[i + j + half_length] * cos_val - imag[i + j + half_length] * sin_val;
                    let v_imag = real[i + j + half_length] * sin_val + imag[i + j + half_length] * cos_val;
                    
                    real[i + j] = u_real + v_real;
                    imag[i + j] = u_imag + v_imag;
                    real[i + j + half_length] = u_real - v_real;
                    imag[i + j + half_length] = u_imag - v_imag;
                }
            }
            
            length *= 2;
        }
        
        // Calculate magnitude spectrum
        let mut magnitude = Vec::with_capacity(n / 2);
        for i in 0..n / 2 {
            magnitude.push((real[i] * real[i] + imag[i] * imag[i]).sqrt());
        }
        
        magnitude
    }
    
    #[wasm_bindgen]
    pub fn get_frequency_bins(&self, sample_rate: f64) -> Vec<f64> {
        let mut frequencies = Vec::with_capacity(self.size / 2);
        for i in 0..self.size / 2 {
            frequencies.push((i as f64) * sample_rate / (self.size as f64));
        }
        frequencies
    }
}
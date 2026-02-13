import { useState, useEffect, useRef, useCallback } from 'react';

interface UseTextToSpeechOptions {
  text: string;
  rate?: number;
  pitch?: number;
  volume?: number;
  onEnd?: () => void;
  onStart?: () => void;
  onPause?: () => void;
  onResume?: () => void;
}

interface UseTextToSpeechReturn {
  isPlaying: boolean;
  isPaused: boolean;
  progress: number;
  currentTime: number;
  duration: number;
  isSupported: boolean;
  error: string | null;
  speak: () => void;
  pause: () => void;
  resume: () => void;
  stop: () => void;
  seek: (percentage: number) => void;
}

export const useTextToSpeech = ({
  text,
  rate = 1.0,
  pitch = 1.0,
  volume = 1.0,
  onEnd,
  onStart,
  onPause,
  onResume,
}: UseTextToSpeechOptions): UseTextToSpeechReturn => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [error, setError] = useState<string | null>(null);
  
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const startTimeRef = useRef<number>(0);
  const pauseTimeRef = useRef<number>(0);
  const progressIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Check if Web Speech API is supported
  const isSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;

  // Estimate duration based on text length and speech rate
  // Average speaking rate is ~150 words per minute at rate 1.0
  const estimateDuration = useCallback((textContent: string, speechRate: number) => {
    const words = textContent.trim().split(/\s+/).length;
    const baseWordsPerMinute = 150;
    const wordsPerSecond = (baseWordsPerMinute * speechRate) / 60;
    return words / wordsPerSecond;
  }, []);

  // Initialize utterance
  useEffect(() => {
    if (!isSupported || !text) return;

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = rate;
    utterance.pitch = pitch;
    utterance.volume = volume;

    // Estimate total duration
    const estimatedDuration = estimateDuration(text, rate);
    setDuration(estimatedDuration);

    // Event handlers
    utterance.onstart = () => {
      setIsPlaying(true);
      setIsPaused(false);
      startTimeRef.current = Date.now();
      onStart?.();
    };

    utterance.onend = () => {
      setIsPlaying(false);
      setIsPaused(false);
      setProgress(100);
      setCurrentTime(duration);
      if (progressIntervalRef.current) {
        clearInterval(progressIntervalRef.current);
      }
      onEnd?.();
    };

    utterance.onpause = () => {
      setIsPaused(true);
      pauseTimeRef.current = Date.now();
      onPause?.();
    };

    utterance.onresume = () => {
      setIsPaused(false);
      // Adjust start time to account for pause duration
      const pauseDuration = Date.now() - pauseTimeRef.current;
      startTimeRef.current += pauseDuration;
      onResume?.();
    };

    utterance.onerror = (event) => {
      setError(`Speech synthesis error: ${event.error}`);
      setIsPlaying(false);
      setIsPaused(false);
    };

    utteranceRef.current = utterance;

    return () => {
      if (window.speechSynthesis.speaking) {
        window.speechSynthesis.cancel();
      }
    };
  }, [text, rate, pitch, volume, isSupported, estimateDuration, duration, onStart, onEnd, onPause, onResume]);

  // Progress tracking
  useEffect(() => {
    if (isPlaying && !isPaused) {
      progressIntervalRef.current = setInterval(() => {
        const elapsed = (Date.now() - startTimeRef.current) / 1000;
        const currentProgress = Math.min((elapsed / duration) * 100, 100);
        setProgress(currentProgress);
        setCurrentTime(Math.min(elapsed, duration));
      }, 100);
    } else if (progressIntervalRef.current) {
      clearInterval(progressIntervalRef.current);
    }

    return () => {
      if (progressIntervalRef.current) {
        clearInterval(progressIntervalRef.current);
      }
    };
  }, [isPlaying, isPaused, duration]);

  const speak = useCallback(() => {
    if (!isSupported) {
      setError('Speech synthesis is not supported in this browser');
      return;
    }

    if (!utteranceRef.current) return;

    // Cancel any ongoing speech
    window.speechSynthesis.cancel();
    
    // Reset state
    setProgress(0);
    setCurrentTime(0);
    startTimeRef.current = Date.now();

    // Start speaking
    window.speechSynthesis.speak(utteranceRef.current);
  }, [isSupported]);

  const pause = useCallback(() => {
    if (!isSupported || !window.speechSynthesis.speaking) return;
    window.speechSynthesis.pause();
  }, [isSupported]);

  const resume = useCallback(() => {
    if (!isSupported || !window.speechSynthesis.paused) return;
    window.speechSynthesis.resume();
  }, [isSupported]);

  const stop = useCallback(() => {
    if (!isSupported) return;
    window.speechSynthesis.cancel();
    setIsPlaying(false);
    setIsPaused(false);
    setProgress(0);
    setCurrentTime(0);
  }, [isSupported]);

  const seek = useCallback((percentage: number) => {
    // Web Speech API doesn't support seeking directly
    // We need to restart from the beginning and skip to the desired position
    // This is a limitation of the API
    if (!isSupported || !utteranceRef.current) return;

    const targetTime = (percentage / 100) * duration;
    
    // For now, we'll just update the visual progress
    // A full implementation would require splitting the text and resuming from a specific point
    setProgress(percentage);
    setCurrentTime(targetTime);
    
    // Note: True seeking would require more complex implementation
    // involving text chunking and resuming from specific word boundaries
  }, [isSupported, duration]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (window.speechSynthesis?.speaking) {
        window.speechSynthesis.cancel();
      }
      if (progressIntervalRef.current) {
        clearInterval(progressIntervalRef.current);
      }
    };
  }, []);

  return {
    isPlaying,
    isPaused,
    progress,
    currentTime,
    duration,
    isSupported,
    error,
    speak,
    pause,
    resume,
    stop,
    seek,
  };
};

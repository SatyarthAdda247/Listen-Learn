import { useEffect, useCallback } from "react";
import { Play, Pause, Volume2 } from "lucide-react";
import AudioWaveform from "./AudioWaveform";
import { cn } from "@/lib/utils";
import { useTextToSpeech } from "@/hooks/useTextToSpeech";

interface AudioPlayerProps {
  text: string;
  onPlayStateChange?: (playing: boolean) => void;
  onComplete?: () => void;
  onProgressUpdate?: (progress: number, currentTime: number, duration: number) => void;
}

const AudioPlayer = ({ text, onPlayStateChange, onComplete, onProgressUpdate }: AudioPlayerProps) => {
  const {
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
  } = useTextToSpeech({
    text,
    rate: 1.1, // Slightly faster for efficiency
    onEnd: () => {
      onComplete?.();
    },
  });

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  const togglePlay = useCallback(() => {
    if (isPlaying && !isPaused) {
      pause();
    } else if (isPaused) {
      resume();
    } else {
      speak();
    }
  }, [isPlaying, isPaused, pause, resume, speak]);

  // Notify parent of play state changes
  useEffect(() => {
    onPlayStateChange?.(isPlaying && !isPaused);
  }, [isPlaying, isPaused, onPlayStateChange]);

  // Notify parent of progress updates
  useEffect(() => {
    onProgressUpdate?.(progress, currentTime, duration);
  }, [progress, currentTime, duration, onProgressUpdate]);

  // Show error message if browser doesn't support Web Speech API
  if (!isSupported) {
    return (
      <div className="bg-audio-bg rounded-xl p-4 border border-border/60">
        <div className="flex items-center gap-2 mb-3">
          <div className="flex items-center gap-1.5 bg-tag-bg px-2 py-0.5 rounded-md">
            <span className="text-[10px] font-semibold tracking-wide uppercase text-tag-foreground">
              AI Summary
            </span>
          </div>
          <span className="text-xs text-muted-foreground font-medium">
            Revise in 60 seconds
          </span>
        </div>
        <p className="text-sm text-destructive">
          ⚠️ Audio playback is not supported in this browser. Please use Chrome, Safari, or Edge.
        </p>
      </div>
    );
  }

  // Show error if TTS fails
  if (error) {
    return (
      <div className="bg-audio-bg rounded-xl p-4 border border-border/60">
        <div className="flex items-center gap-2 mb-3">
          <div className="flex items-center gap-1.5 bg-tag-bg px-2 py-0.5 rounded-md">
            <span className="text-[10px] font-semibold tracking-wide uppercase text-tag-foreground">
              AI Summary
            </span>
          </div>
          <span className="text-xs text-muted-foreground font-medium">
            Revise in 60 seconds
          </span>
        </div>
        <p className="text-sm text-destructive">
          ⚠️ {error}
        </p>
      </div>
    );
  }

  return (
    <div className="bg-audio-bg rounded-xl p-4 border border-border/60">
      {/* Header */}
      <div className="flex items-center gap-2 mb-3">
        <div className="flex items-center gap-1.5 bg-tag-bg px-2 py-0.5 rounded-md">
          <span className="text-[10px] font-semibold tracking-wide uppercase text-tag-foreground">
            AI Summary
          </span>
        </div>
        <span className="text-xs text-muted-foreground font-medium">
          Revise in {Math.ceil(duration)} seconds
        </span>
      </div>

      {/* Player controls */}
      <div className="flex items-center gap-3">
        {/* Play button */}
        <button
          onClick={togglePlay}
          className={cn(
            "relative flex items-center justify-center w-11 h-11 rounded-full bg-primary text-primary-foreground",
            "hover:scale-105 active:scale-95 transition-all duration-200 shadow-md",
            "focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
          )}
        >
          {isPlaying && !isPaused && (
            <span className="absolute inset-0 rounded-full bg-primary/40 animate-pulse-ring" />
          )}
          {isPlaying && !isPaused ? (
            <Pause className="w-5 h-5 fill-current" />
          ) : (
            <Play className="w-5 h-5 fill-current ml-0.5" />
          )}
        </button>

        {/* Waveform + progress */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1.5">
            <AudioWaveform isPlaying={isPlaying && !isPaused} barCount={5} />
            <Volume2 className="w-3.5 h-3.5 text-muted-foreground" />
          </div>
          <div className="h-1.5 bg-audio-track rounded-full cursor-pointer group">
            <div
              className="h-full bg-audio-progress rounded-full relative transition-all duration-100"
              style={{ width: `${progress}%` }}
            >
              <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-primary shadow-sm opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
          </div>
        </div>

        {/* Time */}
        <span className="text-xs font-medium text-muted-foreground tabular-nums whitespace-nowrap">
          {formatTime(currentTime)} / {formatTime(duration)}
        </span>
      </div>

      {/* Microcopy */}
      {!isPlaying && progress === 0 && (
        <p className="text-xs text-muted-foreground mt-3 text-center italic">
          🎧 Listen before you read — quick exam-focused summary
        </p>
      )}
    </div>
  );
};

export default AudioPlayer;


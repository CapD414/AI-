import { useEffect, useRef } from 'react';
import { usePlayerStore } from '../store/usePlayerStore';

export function AudioPlayer() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const { 
    currentMusic, 
    isPlaying, 
    volume, 
    setCurrentTime, 
    setDuration, 
    playNext,
    setIsPlaying
  } = usePlayerStore();

  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch(() => setIsPlaying(false));
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying, currentMusic]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  const onTimeUpdate = () => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime);
    }
  };

  const onLoadedMetadata = () => {
    if (audioRef.current) {
      setDuration(audioRef.current.duration);
    }
  };

  return (
    <audio
      ref={audioRef}
      src={currentMusic?.audio_url}
      onTimeUpdate={onTimeUpdate}
      onLoadedMetadata={onLoadedMetadata}
      onEnded={playNext}
    />
  );
}

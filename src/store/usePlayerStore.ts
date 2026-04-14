import { create } from 'zustand';
import { Music, User } from '../types';

interface PlayerState {
  currentMusic: Music | null;
  isPlaying: boolean;
  queue: Music[];
  isFullScreen: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  user: User | null;
  
  setCurrentMusic: (music: Music | null) => void;
  setIsPlaying: (isPlaying: boolean) => void;
  setQueue: (queue: Music[]) => void;
  setIsFullScreen: (isFullScreen: boolean) => void;
  setCurrentTime: (time: number) => void;
  setDuration: (duration: number) => void;
  setVolume: (volume: number) => void;
  setUser: (user: User | null) => void;
  playNext: () => void;
  playPrevious: () => void;
}

export const usePlayerStore = create<PlayerState>((set, get) => ({
  currentMusic: null,
  isPlaying: false,
  queue: [],
  isFullScreen: false,
  currentTime: 0,
  duration: 0,
  volume: 1,
  user: null,

  setCurrentMusic: (music) => set({ currentMusic: music, isPlaying: !!music }),
  setIsPlaying: (isPlaying) => set({ isPlaying }),
  setQueue: (queue) => set({ queue }),
  setIsFullScreen: (isFullScreen) => set({ isFullScreen }),
  setCurrentTime: (currentTime) => set({ currentTime }),
  setDuration: (duration) => set({ duration }),
  setVolume: (volume) => set({ volume }),
  setUser: (user) => set({ user }),
  
  playNext: () => {
    const { currentMusic, queue } = get();
    if (!currentMusic || queue.length === 0) return;
    const currentIndex = queue.findIndex((m) => m.id === currentMusic.id);
    const nextIndex = (currentIndex + 1) % queue.length;
    set({ currentMusic: queue[nextIndex], isPlaying: true });
  },
  
  playPrevious: () => {
    const { currentMusic, queue } = get();
    if (!currentMusic || queue.length === 0) return;
    const currentIndex = queue.findIndex((m) => m.id === currentMusic.id);
    const prevIndex = (currentIndex - 1 + queue.length) % queue.length;
    set({ currentMusic: queue[prevIndex], isPlaying: true });
  },
}));

import { Play, Pause, SkipBack, SkipForward, Maximize2 } from 'lucide-react';
import { usePlayerStore } from '../store/usePlayerStore';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

export function MiniPlayer() {
  const { 
    currentMusic, 
    isPlaying, 
    setIsPlaying, 
    playNext, 
    playPrevious, 
    setIsFullScreen,
    currentTime,
    duration
  } = usePlayerStore();

  if (!currentMusic) return null;

  const progress = (currentTime / duration) * 100 || 0;

  return (
    <motion.div 
      initial={{ y: 100 }}
      animate={{ y: 0 }}
      className="fixed bottom-0 left-0 right-0 h-20 glass-surface z-40 px-4 flex items-center justify-between"
    >
      <div className="absolute top-0 left-0 h-1 bg-white/20 w-full">
        <div 
          className="h-full bg-white transition-all duration-100" 
          style={{ width: `${progress}%` }} 
        />
      </div>

      <div 
        className="flex items-center gap-3 cursor-pointer group"
        onClick={() => setIsFullScreen(true)}
      >
        <div className="relative w-12 h-12 rounded-md overflow-hidden shadow-lg">
          <img 
            src={currentMusic.cover_url} 
            alt={currentMusic.title}
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
        </div>
        <div>
          <h4 className="text-sm font-medium line-clamp-1">{currentMusic.title}</h4>
          <p className="text-xs text-white/60 line-clamp-1">{currentMusic.artist}</p>
        </div>
      </div>

      <div className="flex items-center gap-6">
        <button onClick={playPrevious} className="hover:text-white/80 transition-colors">
          <SkipBack size={20} fill="currentColor" />
        </button>
        <button 
          onClick={() => setIsPlaying(!isPlaying)}
          className="w-10 h-10 rounded-full bg-white text-black flex items-center justify-center hover:scale-105 transition-transform"
        >
          {isPlaying ? <Pause size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" className="ml-1" />}
        </button>
        <button onClick={playNext} className="hover:text-white/80 transition-colors">
          <SkipForward size={20} fill="currentColor" />
        </button>
      </div>

      <div className="hidden md:flex items-center gap-4">
        <button 
          onClick={() => setIsFullScreen(true)}
          className="p-2 hover:bg-white/10 rounded-full transition-colors"
        >
          <Maximize2 size={18} />
        </button>
      </div>
    </motion.div>
  );
}

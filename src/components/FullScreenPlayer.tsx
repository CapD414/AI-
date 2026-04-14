import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Play, Pause, SkipBack, SkipForward, Volume2, Share2 } from 'lucide-react';
import { usePlayerStore } from '../store/usePlayerStore';
import { cn, parseLRC } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

export function FullScreenPlayer() {
  const { 
    currentMusic, 
    isPlaying, 
    setIsPlaying, 
    playNext, 
    playPrevious, 
    setIsFullScreen, 
    isFullScreen,
    currentTime,
    duration,
    volume,
    setVolume
  } = usePlayerStore();

  const [lyrics, setLyrics] = useState<{ time: number; text: string }[]>([]);
  const lyricContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (currentMusic?.lyrics_lrc) {
      setLyrics(parseLRC(currentMusic.lyrics_lrc));
    } else {
      setLyrics([]);
    }
  }, [currentMusic]);

  const activeLyricIndex = lyrics.findIndex((l, i) => {
    const next = lyrics[i + 1];
    return currentTime >= l.time && (!next || currentTime < next.time);
  });

  useEffect(() => {
    if (lyricContainerRef.current && activeLyricIndex !== -1) {
      const activeElement = lyricContainerRef.current.children[activeLyricIndex] as HTMLElement;
      if (activeElement) {
        lyricContainerRef.current.scrollTo({
          top: activeElement.offsetTop - lyricContainerRef.current.clientHeight / 2 + activeElement.clientHeight / 2,
          behavior: 'smooth'
        });
      }
    }
  }, [activeLyricIndex]);

  if (!currentMusic) return null;

  const formatTime = (time: number) => {
    const mins = Math.floor(time / 60);
    const secs = Math.floor(time % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <AnimatePresence>
      {isFullScreen && (
        <motion.div
          initial={{ y: '100%' }}
          animate={{ y: 0 }}
          exit={{ y: '100%' }}
          transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          className="fixed inset-0 z-50 bg-[#0a0502] overflow-hidden flex flex-col"
        >
          {/* Background Atmosphere */}
          <div className="absolute inset-0 atmosphere pointer-events-none" />
          <div 
            className="absolute inset-0 opacity-30 blur-3xl pointer-events-none"
            style={{ 
              backgroundImage: `url(${currentMusic.cover_url})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center'
            }}
          />

          {/* Header */}
          <div className="relative z-10 p-6 flex items-center justify-between">
            <button 
              onClick={() => setIsFullScreen(false)}
              className="p-2 hover:bg-white/10 rounded-full transition-colors"
            >
              <ChevronDown size={28} />
            </button>
            <div className="text-center">
              <p className="text-[10px] uppercase tracking-[0.2em] text-white/40 font-bold">Now Playing</p>
              <h3 className="text-sm font-medium">{currentMusic.title}</h3>
            </div>
            <button className="p-2 hover:bg-white/10 rounded-full transition-colors">
              <Share2 size={20} />
            </button>
          </div>

          {/* Content */}
          <div className="relative z-10 flex-1 flex flex-col lg:flex-row items-center justify-center gap-12 px-8 lg:px-24">
            {/* Left: Cover */}
            <div className="w-full max-w-[300px] lg:max-w-[450px] aspect-square relative group">
              <motion.div 
                animate={{ 
                  rotate: isPlaying ? 360 : 0,
                  scale: isPlaying ? 1 : 0.95
                }}
                transition={{ 
                  rotate: { duration: 20, repeat: Infinity, ease: "linear" },
                  scale: { duration: 0.5 }
                }}
                className={cn(
                  "w-full h-full rounded-full overflow-hidden shadow-2xl border-8 border-white/5",
                  !isPlaying && "pause-animation"
                )}
              >
                <img 
                  src={currentMusic.cover_url} 
                  alt={currentMusic.title}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </motion.div>
              {/* Vinyl Hole */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 bg-[#0a0502] rounded-full border-4 border-white/10 flex items-center justify-center">
                <div className="w-2 h-2 bg-white/20 rounded-full" />
              </div>
            </div>

            {/* Right: Lyrics */}
            <div className="flex-1 w-full h-[300px] lg:h-[500px] flex flex-col justify-center">
              <div 
                ref={lyricContainerRef}
                className="lyric-viewport h-full overflow-y-auto scrollbar-hide flex flex-col gap-6 py-20"
              >
                {lyrics.length > 0 ? (
                  lyrics.map((lyric, i) => (
                    <p 
                      key={i}
                      className={cn(
                        "text-2xl lg:text-4xl font-serif transition-all duration-500 cursor-default",
                        i === activeLyricIndex ? "text-white scale-105" : "text-white/20 hover:text-white/40"
                      )}
                    >
                      {lyric.text}
                    </p>
                  ))
                ) : (
                  <p className="text-2xl lg:text-4xl font-serif text-white/20 text-center">No lyrics available</p>
                )}
              </div>
            </div>
          </div>

          {/* Controls */}
          <div className="relative z-10 p-8 lg:p-12 space-y-8">
            {/* Progress */}
            <div className="space-y-2">
              <div className="relative h-1.5 w-full bg-white/10 rounded-full overflow-hidden group cursor-pointer">
                <div 
                  className="absolute top-0 left-0 h-full bg-white rounded-full"
                  style={{ width: `${(currentTime / duration) * 100}%` }}
                />
              </div>
              <div className="flex justify-between text-[10px] font-mono text-white/40 tracking-widest">
                <span>{formatTime(currentTime)}</span>
                <span>{formatTime(duration)}</span>
              </div>
            </div>

            {/* Main Controls */}
            <div className="flex items-center justify-center gap-12">
              <button 
                onClick={playPrevious}
                className="p-4 text-white/60 hover:text-white transition-colors"
              >
                <SkipBack size={32} fill="currentColor" />
              </button>
              <button 
                onClick={() => setIsPlaying(!isPlaying)}
                className="w-20 h-20 rounded-full bg-white text-black flex items-center justify-center hover:scale-110 transition-transform shadow-xl"
              >
                {isPlaying ? <Pause size={36} fill="currentColor" /> : <Play size={36} fill="currentColor" className="ml-2" />}
              </button>
              <button 
                onClick={playNext}
                className="p-4 text-white/60 hover:text-white transition-colors"
              >
                <SkipForward size={32} fill="currentColor" />
              </button>
            </div>

            {/* Volume */}
            <div className="flex items-center justify-center gap-4 max-w-xs mx-auto">
              <Volume2 size={16} className="text-white/40" />
              <input 
                type="range" 
                min="0" 
                max="1" 
                step="0.01" 
                value={volume}
                onChange={(e) => setVolume(parseFloat(e.target.value))}
                className="flex-1 accent-white h-1 bg-white/10 rounded-full appearance-none cursor-pointer"
              />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

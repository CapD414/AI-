import React from 'react';
import { Play, Pause } from 'lucide-react';
import { Music } from '../types';
import { usePlayerStore } from '../store/usePlayerStore';
import { cn } from '../lib/utils';
import { motion } from 'motion/react';

interface MusicCardProps {
  music: Music;
  queue: Music[];
}

export const MusicCard: React.FC<MusicCardProps> = ({ music, queue }) => {
  const { currentMusic, isPlaying, setCurrentMusic, setIsPlaying, setQueue } = usePlayerStore();
  
  const isCurrent = currentMusic?.id === music.id;
  const isActive = isCurrent && isPlaying;

  const handlePlay = () => {
    if (isCurrent) {
      setIsPlaying(!isPlaying);
    } else {
      setQueue(queue);
      setCurrentMusic(music);
    }
  };

  return (
    <motion.div 
      whileHover={{ y: -8 }}
      className="group relative bg-white/5 rounded-2xl p-4 transition-all hover:bg-white/10"
    >
      <div className="relative aspect-square rounded-xl overflow-hidden mb-4 shadow-xl">
        <img 
          src={music.cover_url} 
          alt={music.title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          referrerPolicy="no-referrer"
        />
        <div className={cn(
          "absolute inset-0 bg-black/40 flex items-center justify-center transition-opacity duration-300",
          isActive ? "opacity-100" : "opacity-0 group-hover:opacity-100"
        )}>
          <button 
            onClick={handlePlay}
            className="w-14 h-14 rounded-full bg-white text-black flex items-center justify-center hover:scale-110 transition-transform shadow-2xl"
          >
            {isActive ? <Pause size={28} fill="currentColor" /> : <Play size={28} fill="currentColor" className="ml-1" />}
          </button>
        </div>
      </div>
      
      <div className="space-y-1">
        <h3 className="font-semibold text-lg line-clamp-1 group-hover:text-[#ff4e00] transition-colors">
          {music.title}
        </h3>
        <p className="text-sm text-white/40 line-clamp-1">{music.artist}</p>
      </div>

      {isCurrent && (
        <div className="absolute top-6 right-6 flex gap-1 items-end h-4">
          {[1, 2, 3].map((i) => (
            <motion.div
              key={i}
              animate={{ height: isPlaying ? [4, 16, 8, 16, 4] : 4 }}
              transition={{ duration: 1, repeat: Infinity, delay: i * 0.2 }}
              className="w-1 bg-[#ff4e00] rounded-full"
            />
          ))}
        </div>
      )}
    </motion.div>
  );
}

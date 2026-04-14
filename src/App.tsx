import { useEffect, useState } from 'react';
import { Plus, Music as MusicIcon, Search, User as UserIcon, LogOut } from 'lucide-react';
import { usePlayerStore } from './store/usePlayerStore';
import { Music } from './types';
import { MusicCard } from './components/MusicCard';
import { MiniPlayer } from './components/MiniPlayer';
import { FullScreenPlayer } from './components/FullScreenPlayer';
import { AudioPlayer } from './components/AudioPlayer';
import { UploadModal } from './components/UploadModal';
import { AuthModal } from './components/AuthModal';
import { motion } from 'motion/react';

export default function App() {
  const [musicList, setMusicList] = useState<Music[]>([]);
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const { user, setUser } = usePlayerStore();

  const fetchMusic = async () => {
    try {
      const response = await fetch('/api/music');
      const data = await response.json();
      setMusicList(data);
    } catch (error) {
      console.error('Failed to fetch music:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchMusic();
  }, []);

  return (
    <div className="min-h-screen pb-32">
      {/* Navbar */}
      <nav className="sticky top-0 z-30 glass-surface px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-[#ff4e00] rounded-xl flex items-center justify-center shadow-lg shadow-[#ff4e00]/20">
            <MusicIcon size={24} className="text-white" />
          </div>
          <h1 className="text-xl font-bold tracking-tight">EchoAI</h1>
        </div>

        <div className="hidden md:flex items-center bg-white/5 border border-white/10 rounded-full px-4 py-2 w-full max-w-md mx-8">
          <Search size={18} className="text-white/40 mr-2" />
          <input 
            type="text" 
            placeholder="Search AI music, artists..." 
            className="bg-transparent border-none focus:outline-none text-sm w-full"
          />
        </div>

        <div className="flex items-center gap-4">
          {user ? (
            <>
              <button 
                onClick={() => setIsUploadOpen(true)}
                className="flex items-center gap-2 bg-white text-black px-4 py-2 rounded-full font-bold text-sm hover:scale-105 transition-transform"
              >
                <Plus size={18} />
                <span className="hidden sm:inline">Upload</span>
              </button>
              <div className="flex items-center gap-3 pl-4 border-l border-white/10">
                <div className="text-right hidden sm:block">
                  <p className="text-xs font-bold">{user.name}</p>
                  <button 
                    onClick={() => setUser(null)}
                    className="text-[10px] text-white/40 hover:text-white transition-colors flex items-center gap-1"
                  >
                    <LogOut size={10} /> Logout
                  </button>
                </div>
                <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center border border-white/10">
                  <UserIcon size={20} />
                </div>
              </div>
            </>
          ) : (
            <button 
              onClick={() => setIsAuthOpen(true)}
              className="bg-white text-black px-6 py-2 rounded-full font-bold text-sm hover:scale-105 transition-transform"
            >
              Sign In
            </button>
          )}
        </div>
      </nav>

      {/* Hero Section */}
      <header className="px-6 py-12 lg:px-12">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative rounded-[2rem] overflow-hidden bg-gradient-to-br from-[#3a1510] to-[#0a0502] p-8 lg:p-16 border border-white/5"
        >
          <div className="absolute top-0 right-0 w-1/2 h-full atmosphere opacity-50 pointer-events-none" />
          <div className="relative z-10 max-w-2xl">
            <span className="inline-block px-3 py-1 bg-[#ff4e00]/20 text-[#ff4e00] text-[10px] font-bold uppercase tracking-widest rounded-full mb-6">
              Featured Artist
            </span>
            <h2 className="text-5xl lg:text-7xl font-bold mb-6 leading-tight">
              The Future of <br /> <span className="text-[#ff4e00]">AI Sound</span>
            </h2>
            <p className="text-white/60 text-lg mb-8 max-w-lg">
              Discover the next generation of music created by AI and human collaboration. 
              Immerse yourself in high-quality audio experiences.
            </p>
            <button className="bg-white text-black px-8 py-4 rounded-full font-bold hover:scale-105 transition-transform">
              Explore Now
            </button>
          </div>
        </motion.div>
      </header>

      {/* Music Grid */}
      <main className="px-6 lg:px-12 space-y-12">
        <section>
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold">Latest Releases</h2>
            <button className="text-sm font-bold text-[#ff4e00] hover:underline">View All</button>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="animate-pulse space-y-4">
                  <div className="aspect-square bg-white/5 rounded-2xl" />
                  <div className="h-4 bg-white/5 rounded w-3/4" />
                  <div className="h-3 bg-white/5 rounded w-1/2" />
                </div>
              ))}
            </div>
          ) : musicList.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
              {musicList.map((music) => (
                <MusicCard key={music.id} music={music} queue={musicList} />
              ))}
            </div>
          ) : (
            <div className="text-center py-20 bg-white/5 rounded-3xl border border-dashed border-white/10">
              <MusicIcon size={48} className="mx-auto mb-4 text-white/20" />
              <h3 className="text-xl font-medium mb-2">No music yet</h3>
              <p className="text-white/40 mb-6">Be the first to upload an AI masterpiece!</p>
              <button 
                onClick={() => setIsUploadOpen(true)}
                className="bg-white text-black px-6 py-2 rounded-full font-bold"
              >
                Upload Music
              </button>
            </div>
          )}
        </section>
      </main>

      {/* Player Components */}
      <AudioPlayer />
      <MiniPlayer />
      <FullScreenPlayer />
      
      {/* Modals */}
      <UploadModal 
        isOpen={isUploadOpen} 
        onClose={() => setIsUploadOpen(false)} 
        onSuccess={fetchMusic}
      />
      <AuthModal 
        isOpen={isAuthOpen} 
        onClose={() => setIsAuthOpen(false)} 
      />
    </div>
  );
}

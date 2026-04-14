import React, { useState, useRef } from 'react';
import { X, Upload, Music as MusicIcon, Image as ImageIcon, FileText, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { usePlayerStore } from '../store/usePlayerStore';

interface UploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function UploadModal({ isOpen, onClose, onSuccess }: UploadModalProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [title, setTitle] = useState('');
  const [artist, setArtist] = useState('');
  const [lyrics, setLyrics] = useState('');
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [error, setError] = useState('');

  const audioInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);
  
  const { user } = usePlayerStore();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!audioFile || !coverFile || !title || !artist) {
      setError('Please fill in all required fields and select files.');
      return;
    }

    setIsUploading(true);
    setError('');

    const formData = new FormData();
    formData.append('audio', audioFile);
    formData.append('cover', coverFile);
    formData.append('title', title);
    formData.append('artist', artist);
    formData.append('lyrics', lyrics);
    if (user) {
      formData.append('user_id', user.id);
    }

    try {
      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) throw new Error('Upload failed');

      onSuccess();
      onClose();
      // Reset form
      setTitle('');
      setArtist('');
      setLyrics('');
      setAudioFile(null);
      setCoverFile(null);
    } catch (err) {
      setError('Failed to upload music. Please try again.');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
          />
          
          <motion.div 
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            className="relative w-full max-w-2xl bg-[#1a1a1a] rounded-3xl overflow-hidden shadow-2xl border border-white/10"
          >
            <div className="p-6 border-bottom border-white/5 flex items-center justify-between">
              <h2 className="text-2xl font-bold">Upload AI Music</h2>
              <button onClick={onClose} className="p-2 hover:bg-white/5 rounded-full transition-colors">
                <X size={24} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-8 space-y-6 max-h-[80vh] overflow-y-auto">
              {error && (
                <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-500 rounded-xl text-sm">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-widest text-white/40 mb-2">Song Title *</label>
                    <input 
                      type="text" 
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="Enter song title"
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-[#ff4e00] transition-colors"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-widest text-white/40 mb-2">Artist Name *</label>
                    <input 
                      type="text" 
                      value={artist}
                      onChange={(e) => setArtist(e.target.value)}
                      placeholder="Enter artist name"
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-[#ff4e00] transition-colors"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <div 
                    onClick={() => audioInputRef.current?.click()}
                    className={cn(
                      "group relative h-24 border-2 border-dashed rounded-2xl flex flex-col items-center justify-center cursor-pointer transition-all",
                      audioFile ? "border-green-500/50 bg-green-500/5" : "border-white/10 hover:border-[#ff4e00]/50 hover:bg-white/5"
                    )}
                  >
                    <input 
                      type="file" 
                      ref={audioInputRef} 
                      onChange={(e) => setAudioFile(e.target.files?.[0] || null)}
                      accept="audio/*" 
                      className="hidden" 
                    />
                    <MusicIcon size={24} className={cn("mb-2", audioFile ? "text-green-500" : "text-white/20 group-hover:text-[#ff4e00]")} />
                    <span className="text-xs font-medium">{audioFile ? audioFile.name : 'Select Audio File *'}</span>
                  </div>

                  <div 
                    onClick={() => coverInputRef.current?.click()}
                    className={cn(
                      "group relative h-24 border-2 border-dashed rounded-2xl flex flex-col items-center justify-center cursor-pointer transition-all",
                      coverFile ? "border-green-500/50 bg-green-500/5" : "border-white/10 hover:border-[#ff4e00]/50 hover:bg-white/5"
                    )}
                  >
                    <input 
                      type="file" 
                      ref={coverInputRef} 
                      onChange={(e) => setCoverFile(e.target.files?.[0] || null)}
                      accept="image/*" 
                      className="hidden" 
                    />
                    <ImageIcon size={24} className={cn("mb-2", coverFile ? "text-green-500" : "text-white/20 group-hover:text-[#ff4e00]")} />
                    <span className="text-xs font-medium">{coverFile ? coverFile.name : 'Select Cover Image *'}</span>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-white/40 mb-2">Lyrics (LRC Format)</label>
                <textarea 
                  value={lyrics}
                  onChange={(e) => setLyrics(e.target.value)}
                  placeholder="[00:10.00] Lyric text..."
                  rows={6}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-[#ff4e00] transition-colors font-mono text-sm"
                />
              </div>

              <button 
                type="submit"
                disabled={isUploading}
                className="w-full bg-[#ff4e00] text-white font-bold py-4 rounded-2xl hover:bg-[#ff6a26] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isUploading ? (
                  <>
                    <Loader2 size={20} className="animate-spin" />
                    Uploading...
                  </>
                ) : (
                  <>
                    <Upload size={20} />
                    Publish Song
                  </>
                )}
              </button>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

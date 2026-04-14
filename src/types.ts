export interface Music {
  id: string;
  title: string;
  artist: string;
  audio_url: string;
  cover_url: string;
  lyrics_lrc: string;
  created_at: string;
  user_id?: string;
}

export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
}

export interface LyricLine {
  time: number;
  text: string;
}

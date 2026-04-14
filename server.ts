import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import multer from 'multer';
import Database from 'better-sqlite3';
import { v4 as uuidv4 } from 'uuid';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, 'public', 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Database setup
const db = new Database('music.db');
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    name TEXT NOT NULL,
    avatar TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS music (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    artist TEXT NOT NULL,
    audio_url TEXT NOT NULL,
    cover_url TEXT NOT NULL,
    lyrics_lrc TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    user_id TEXT,
    FOREIGN KEY(user_id) REFERENCES users(id)
  );
`);

const app = express();
const PORT = 3000;

app.use(express.json());

// Auth Routes (Simple for MVP)
app.post('/api/auth/register', (req, res) => {
  const { email, password, name } = req.body;
  try {
    const id = uuidv4();
    db.prepare('INSERT INTO users (id, email, password, name) VALUES (?, ?, ?, ?)').run(id, email, password, name);
    res.json({ id, email, name });
  } catch (error) {
    res.status(400).json({ error: 'User already exists or invalid data' });
  }
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  const user = db.prepare('SELECT * FROM users WHERE email = ? AND password = ?').get(email, password);
  if (user) {
    res.json(user);
  } else {
    res.status(401).json({ error: 'Invalid credentials' });
  }
});

// Multer setup for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${uuidv4()}${ext}`);
  },
});

const upload = multer({ storage });

// API Routes
app.get('/api/music', (req, res) => {
  const music = db.prepare('SELECT * FROM music ORDER BY created_at DESC').all();
  res.json(music);
});

app.get('/api/music/:id', (req, res) => {
  const item = db.prepare('SELECT * FROM music WHERE id = ?').get(req.params.id);
  if (item) {
    res.json(item);
  } else {
    res.status(404).json({ error: 'Music not found' });
  }
});

app.post('/api/upload', upload.fields([
  { name: 'audio', maxCount: 1 },
  { name: 'cover', maxCount: 1 }
]), (req, res) => {
  try {
    const files = req.files as { [fieldname: string]: Express.Multer.File[] };
    const { title, artist, lyrics, user_id } = req.body;

    if (!files.audio || !files.cover) {
      return res.status(400).json({ error: 'Audio and cover files are required' });
    }

    const id = uuidv4();
    const audioUrl = `/uploads/${files.audio[0].filename}`;
    const coverUrl = `/uploads/${files.cover[0].filename}`;

    db.prepare(`
      INSERT INTO music (id, title, artist, audio_url, cover_url, lyrics_lrc, user_id)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(id, title, artist, audioUrl, coverUrl, lyrics || '', user_id || null);

    res.json({ id, title, artist, audioUrl, coverUrl });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ error: 'Failed to upload music' });
  }
});

// Serve static files from public/uploads
app.use('/uploads', express.static(uploadsDir));

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();

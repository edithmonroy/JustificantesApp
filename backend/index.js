const express = require('express');
const app = express();
const port = process.env.PORT || 4000;
app.use(express.json());

const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./data.db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const SECRET = process.env.JWT_SECRET || 'cambiar_esto_por_un_secreto_largo';

// Initialize tables
db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE,
    password TEXT
  )`);
  db.run(`CREATE TABLE IF NOT EXISTS justificantes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    nombre TEXT,
    fecha TEXT,
    motivo TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id)
  )`);
});

// Helper: authenticate middleware
function authenticate(req, res, next){
  const auth = req.headers.authorization;
  if(!auth) return res.status(401).json({ error: 'No token' });
  const parts = auth.split(' ');
  if(parts.length !== 2) return res.status(401).json({ error: 'Token malformed' });
  const token = parts[1];
  try{
    const payload = jwt.verify(token, SECRET);
    req.user = payload;
    next();
  }catch(err){
    return res.status(401).json({ error: 'Token invalido' });
  }
}

// Register
app.post('/api/auth/register', async (req, res) => {
  const { username, password } = req.body;
  if(!username || !password) return res.status(400).json({ error: 'Campos requeridos' });
  const hashed = await bcrypt.hash(password, 10);
  db.run(`INSERT INTO users (username, password) VALUES (?,?)`, [username, hashed], function(err){
    if(err) return res.status(400).json({ error: 'Usuario ya existe o error' });
    const user = { id: this.lastID, username };
    const token = jwt.sign(user, SECRET);
    res.status(201).json({ user, token });
  });
});

// Login
app.post('/api/auth/login', (req,res) => {
  const { username, password } = req.body;
  if(!username || !password) return res.status(400).json({ error: 'Campos requeridos' });
  db.get(`SELECT * FROM users WHERE username = ?`, [username], async (err, row) => {
    if(err) return res.status(500).json({ error: 'Error servidor' });
    if(!row) return res.status(400).json({ error: 'Usuario no encontrado' });
    const ok = await bcrypt.compare(password, row.password);
    if(!ok) return res.status(400).json({ error: 'Contraseña incorrecta' });
    const user = { id: row.id, username: row.username };
    const token = jwt.sign(user, SECRET);
    res.json({ user, token });
  });
});

// Create justificante (protected)
app.post('/api/justificantes', authenticate, (req, res) => {
  const { nombre, fecha, motivo } = req.body;
  if(!nombre || !fecha || !motivo) return res.status(400).json({ error: 'Campos requeridos' });
  const userId = req.user.id;
  db.run(`INSERT INTO justificantes (user_id, nombre, fecha, motivo) VALUES (?,?,?,?)`, [userId, nombre, fecha, motivo], function(err){
    if(err) return res.status(500).json({ error: 'Error al insertar' });
    db.get(`SELECT * FROM justificantes WHERE id = ?`, [this.lastID], (e, row) => {
      res.status(201).json(row);
    });
  });
});

// List justificantes for the user (protected)
app.get('/api/justificantes', authenticate, (req, res) => {
  const userId = req.user.id;
  db.all(`SELECT id, nombre, fecha, motivo, created_at FROM justificantes WHERE user_id = ? ORDER BY created_at DESC`, [userId], (err, rows) => {
    if(err) return res.status(500).json({ error: 'Error al obtener' });
    res.json(rows);
  });
});

app.get('/api/health', (req,res) => res.json({ status: 'ok' }));

if(require.main === module){
  app.listen(port, () => console.log(`Backend escuchando en http://localhost:${port}`));
}

module.exports = app;

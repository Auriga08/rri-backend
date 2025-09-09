// rri-backend/server.js (Versi Baru)

const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const path = require('path'); // Impor path
const db = require('./db');
const staffRoutes = require('./routes/staff');
const scheduleRoutes = require('./routes/schedules');
const eventRoutes = require('./routes/events');
require('dotenv').config();

const app = express();

app.use(cors());
app.use(express.json());

// TAMBAHKAN BARIS INI: Membuat folder 'public' bisa diakses dari browser
// Ini agar gambar di http://localhost:5000/public/uploads/namafile.jpg bisa dilihat
app.use('/public', express.static(path.join(__dirname, 'public')));

// Gunakan Rute
app.use('/api/staff', staffRoutes);
app.use('/api/schedules', scheduleRoutes);
app.use('/api/events', eventRoutes);

// Endpoint Login (tidak berubah)
app.post('/api/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    const [rows] = await db.query('SELECT * FROM admin WHERE username = ?', [username]);

    if (rows.length === 0) {
      return res.status(401).json({ message: 'INVALID DATAMU TIDAK ADA' });
    }

    const user = rows[0];
    const isPasswordMatch = await bcrypt.compare(password, user.password);

    if (!isPasswordMatch) {
      return res.status(401).json({ message: 'INVALID DATAMU TIDAK ADA' });
    }

    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );
    res.json({ message: 'Login berhasil!', token });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'DATAMU TIDAK ADA DI SERVER' });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Dapur (server) berjalan di http://localhost:${PORT}`);
});
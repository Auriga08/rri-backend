// rri-backend/routes/events.js

const express = require('express');
const router = express.Router();
const db = require('../db');
const upload = require('../uploadConfig'); // Mengimpor konfigurasi upload

// GET: Mengambil semua event (tidak berubah)
router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM events ORDER BY event_date DESC');
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: 'Gagal mengambil data event', error });
  }
});

// GET /upcoming: Mengambil event yang akan datang (tidak berubah)
router.get('/upcoming', async (req, res) => {
  try {
    const query = "SELECT id, title, image_url FROM events WHERE status = 'upcoming' ORDER BY event_date ASC";
    const [rows] = await db.query(query);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: 'Gagal mengambil event mendatang', error });
  }
});

// POST: Menambah event baru dengan UPLOAD GAMBAR
router.post('/', upload.single('image'), async (req, res) => {
  try {
    const { title, description, event_date, event_time, location, status } = req.body;
    // Jika ada file yang di-upload, req.file akan berisi infonya.
    // Kita simpan path-nya ke database.
    const image_url = req.file ? `/public/uploads/${req.file.filename}` : null;
    
    if (!title || !event_date || !event_time) {
      return res.status(400).json({ message: 'Judul, tanggal, dan waktu tidak boleh kosong' });
    }
    const query = 'INSERT INTO events (title, description, event_date, event_time, location, image_url, status) VALUES (?, ?, ?, ?, ?, ?, ?)';
    const values = [title, description, event_date, event_time, location, image_url, status];
    const [result] = await db.query(query, values);
    res.status(201).json({ message: 'Event berhasil ditambahkan', insertedId: result.insertId });
  } catch (error) {
    console.error("Error adding event:", error);
    res.status(500).json({ message: 'Gagal menambahkan event', error });
  }
});

// PUT: Memperbarui event dengan UPLOAD GAMBAR
router.put('/:id', upload.single('image'), async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, event_date, event_time, location, status, image_url_existing } = req.body;
    
    let image_url = image_url_existing; // Gunakan path gambar lama secara default
    if (req.file) { // Jika ada file baru di-upload, gunakan path yang baru
      image_url = `/public/uploads/${req.file.filename}`;
    }

    if (!title || !event_date || !event_time) {
      return res.status(400).json({ message: 'Judul, tanggal, dan waktu tidak boleh kosong' });
    }
    const query = 'UPDATE events SET title = ?, description = ?, event_date = ?, event_time = ?, location = ?, image_url = ?, status = ? WHERE id = ?';
    const values = [title, description, event_date, event_time, location, image_url, status, id];
    const [result] = await db.query(query, values);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Event tidak ditemukan' });
    }
    res.json({ message: 'Event berhasil diperbarui' });
  } catch (error) {
    console.error("Error updating event:", error);
    res.status(500).json({ message: 'Gagal memperbarui event', error });
  }
});

// DELETE: Menghapus event (tidak berubah)
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const query = 'DELETE FROM events WHERE id = ?';
    const [result] = await db.query(query, [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Event tidak ditemukan' });
    }
    res.json({ message: 'Event berhasil dihapus' });
  } catch (error) {
    res.status(500).json({ message: 'Gagal menghapus event', error });
  }
});

module.exports = router;
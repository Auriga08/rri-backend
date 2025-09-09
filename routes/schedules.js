// rri-backend/routes/schedules.js

const express = require('express');
const router = express.Router();
const db = require('../db');
const upload = require('../uploadConfig'); // Mengimpor konfigurasi upload

// GET (semua jadwal)
router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM schedules ORDER BY id DESC');
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: 'Gagal mengambil data jadwal', error });
  }
});

// GET (satu jadwal by id)
router.get('/item/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await db.query('SELECT * FROM schedules WHERE id = ?', [id]);
    if (rows.length === 0) {
      return res.status(404).json({ message: 'Jadwal tidak ditemukan' });
    }
    res.json(rows[0]);
  } catch (error) {
    res.status(500).json({ message: 'Gagal mengambil data jadwal', error });
  }
});

// GET (per channel)
router.get('/:channel', async (req, res) => {
  try {
    const { channel } = req.params;
    const query = 'SELECT * FROM schedules WHERE channel = ? ORDER BY time ASC';
    const [rows] = await db.query(query, [channel]);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: 'Gagal mengambil data jadwal', error });
  }
});

// POST: Menambah jadwal baru dengan upload flyer
router.post('/', upload.single('flyer'), async (req, res) => {
  try {
    const { channel, time, event_name, penyiar, description } = req.body;
    const flyer_image_url = req.file ? `/public/uploads/${req.file.filename}` : null;
    if (!channel || !time || !event_name) {
      return res.status(400).json({ message: 'Channel, waktu, dan nama acara tidak boleh kosong' });
    }
    const query = 'INSERT INTO schedules (channel, time, event_name, penyiar, description, flyer_image_url) VALUES (?, ?, ?, ?, ?, ?)';
    const values = [channel, time, event_name, penyiar, description, flyer_image_url];
    const [result] = await db.query(query, values);
    res.status(201).json({ message: 'Jadwal berhasil ditambahkan', insertedId: result.insertId });
  } catch (error) {
    res.status(500).json({ message: 'Gagal menambahkan jadwal', error });
  }
});

// PUT: Memperbarui jadwal dengan upload flyer
router.put('/:id', upload.single('flyer'), async (req, res) => {
  try {
    const { id } = req.params;
    const { channel, time, event_name, penyiar, description, flyer_image_url_existing } = req.body;
    let flyer_image_url = flyer_image_url_existing;
    if (req.file) {
      flyer_image_url = `/public/uploads/${req.file.filename}`;
    }
    const query = 'UPDATE schedules SET channel = ?, time = ?, event_name = ?, penyiar = ?, description = ?, flyer_image_url = ? WHERE id = ?';
    const values = [channel, time, event_name, penyiar, description, flyer_image_url, id];
    const [result] = await db.query(query, values);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Jadwal tidak ditemukan' });
    }
    res.json({ message: 'Jadwal berhasil diperbarui' });
  } catch (error) {
    res.status(500).json({ message: 'Gagal memperbarui jadwal', error });
  }
});

// DELETE: Menghapus jadwal
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const query = 'DELETE FROM schedules WHERE id = ?';
    const [result] = await db.query(query, [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Jadwal tidak ditemukan' });
    }
    res.json({ message: 'Jadwal berhasil dihapus' });
  } catch (error) {
    res.status(500).json({ message: 'Gagal menghapus jadwal', error });
  }
});

module.exports = router;
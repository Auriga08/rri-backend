// rri-backend/routes/staff.js

const express = require('express');
const router = express.Router();
const db = require('../db');
const upload = require('../uploadConfig'); // Mengimpor konfigurasi upload

// GET: Mengambil semua data anggota
router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM organization_members ORDER BY order_index ASC, id ASC');
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: 'Gagal mengambil data staff', error });
  }
});

// POST: Menambah anggota baru dengan upload foto
router.post('/', upload.single('photo'), async (req, res) => {
    try {
        const { name, position, department, order_index } = req.body;
        // Path foto diambil dari req.file jika ada file yang di-upload
        const photo_url = req.file ? `/public/uploads/${req.file.filename}` : null;

        if (!name || !position) {
            return res.status(400).json({ message: 'Nama dan jabatan tidak boleh kosong' });
        }
        const query = 'INSERT INTO organization_members (name, position, department, photo_url, order_index) VALUES (?, ?, ?, ?, ?)';
        const values = [name, position, department, photo_url, order_index || 0];
        const [result] = await db.query(query, values);
        res.status(201).json({ message: 'Anggota berhasil ditambahkan', insertedId: result.insertId });
    } catch (error) {
        res.status(500).json({ message: 'Gagal menambahkan anggota', error });
    }
});

// PUT: Memperbarui data anggota dengan upload foto
router.put('/:id', upload.single('photo'), async (req, res) => {
    try {
        const { id } = req.params;
        const { name, position, department, order_index, photo_url_existing } = req.body;
        
        // Gunakan foto lama secara default, ganti jika ada foto baru yang di-upload
        let photo_url = photo_url_existing;
        if (req.file) {
          photo_url = `/public/uploads/${req.file.filename}`;
        }

        if (!name || !position) {
            return res.status(400).json({ message: 'Nama dan jabatan tidak boleh kosong' });
        }
        const query = 'UPDATE organization_members SET name = ?, position = ?, department = ?, photo_url = ?, order_index = ? WHERE id = ?';
        const values = [name, position, department, photo_url, order_index || 0, id];
        const [result] = await db.query(query, values);
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Anggota tidak ditemukan' });
        }
        res.json({ message: 'Data anggota berhasil diperbarui' });
    } catch (error) {
        res.status(500).json({ message: 'Gagal memperbarui data anggota', error });
    }
});

// DELETE: Menghapus anggota
router.delete('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const query = 'DELETE FROM organization_members WHERE id = ?';
        const [result] = await db.query(query, [id]);
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Anggota tidak ditemukan' });
        }
        res.json({ message: 'Anggota berhasil dihapus' });
    } catch (error) {
        res.status(500).json({ message: 'Gagal menghapus anggota', error });
    }
});

module.exports = router;
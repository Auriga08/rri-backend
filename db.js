// db.js

const mysql = require('mysql2');
require('dotenv').config(); // Memuat semua isi dari file .env

// Membuat koneksi "pool" ke database
// Pool lebih efisien daripada koneksi tunggal untuk banyak permintaan
const pool = mysql.createPool({
  host: process.env.DB_HOST,     // Mengambil host dari file .env
  user: process.env.DB_USER,     // Mengambil user dari file .env
  password: process.env.DB_PASSWORD, // Mengambil password dari file .env
  database: process.env.DB_NAME,   // Mengambil nama db dari file .env
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// === TAMBAHKAN KODE TES INI DI BAWAH ===
pool.getConnection((err, connection) => {
  if (err) {
    console.error('❌ GAGAL TERHUBUNG KE DATABASE:', err);
    return;
  }
  console.log('✅ Berhasil terhubung ke database MySQL!');
  connection.release(); // Lepaskan koneksi
});
// =====================================
// Mengekspor koneksi yang sudah siap digunakan oleh file lain
module.exports = pool.promise();
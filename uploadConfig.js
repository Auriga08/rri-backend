// rri-backend/uploadConfig.js
const multer = require('multer');
const path = require('path');

// Konfigurasi di mana dan bagaimana file akan disimpan
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    // Menentukan folder penyimpanan
    cb(null, 'public/uploads/');
  },
  filename: function (req, file, cb) {
    // Membuat nama file yang unik (tanggal + nama asli)
    cb(null, Date.now() + '-' + file.originalname);
  }
});

const upload = multer({ storage: storage });
module.exports = upload;
const express = require('express');
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const requireAdmin = require('../middleware/requireAdmin');

const router = express.Router();
const ADMIN_FILE = path.join(__dirname, '..', 'data', 'admin.json');
const DEFAULT_PASSWORD = 'changeme123';

function readAdminHash(){
  if (process.env.ADMIN_PASSWORD_HASH) return process.env.ADMIN_PASSWORD_HASH;
  if (!fs.existsSync(ADMIN_FILE)){
    const hash = bcrypt.hashSync(DEFAULT_PASSWORD, 10);
    fs.mkdirSync(path.dirname(ADMIN_FILE), { recursive: true });
    fs.writeFileSync(ADMIN_FILE, JSON.stringify({ hash }, null, 2));
    return hash;
  }
  return JSON.parse(fs.readFileSync(ADMIN_FILE, 'utf8')).hash;
}

function writeAdminHash(hash){
  fs.writeFileSync(ADMIN_FILE, JSON.stringify({ hash }, null, 2));
}

router.post('/login', (req, res)=>{
  const { password } = req.body || {};
  if (!password) return res.status(400).json({ error: 'Password required' });
  const hash = readAdminHash();
  if (!bcrypt.compareSync(password, hash)) return res.status(401).json({ error: 'Incorrect password' });
  const token = jwt.sign({ admin: true }, process.env.JWT_SECRET || 'dev-secret-change-me', { expiresIn: '12h' });
  res.json({ token });
});

router.post('/change-password', requireAdmin, (req, res)=>{
  const { newPassword } = req.body || {};
  if (!newPassword || newPassword.length < 6) return res.status(400).json({ error: 'Password must be at least 6 characters' });
  writeAdminHash(bcrypt.hashSync(newPassword, 10));
  res.json({ ok: true });
});

module.exports = router;

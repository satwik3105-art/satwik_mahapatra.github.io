const express = require('express');
const fs = require('fs');
const path = require('path');
const requireAdmin = require('../middleware/requireAdmin');

const router = express.Router();
const FILE = path.join(__dirname, '..', 'data', 'contacts.json');

function readAll(){
  if (!fs.existsSync(FILE)) return [];
  return JSON.parse(fs.readFileSync(FILE, 'utf8'));
}
function writeAll(list){
  fs.mkdirSync(path.dirname(FILE), { recursive: true });
  fs.writeFileSync(FILE, JSON.stringify(list, null, 2));
}

function escapeHtml(s){
  return String(s || '').replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
}

// Public: anyone can submit the contact form.
router.post('/', (req, res)=>{
  const { name, email, message } = req.body || {};
  if (!name || !email || !message) return res.status(400).json({ error: 'name, email, and message are required' });

  const entry = {
    id: `msg-${Date.now().toString(36)}${Math.random().toString(36).slice(2,6)}`,
    name: escapeHtml(name).slice(0, 200),
    email: escapeHtml(email).slice(0, 200),
    message: escapeHtml(message).slice(0, 5000),
    submittedAt: new Date().toISOString(),
    ip: req.ip
  };
  const all = readAll();
  all.push(entry);
  writeAll(all);
  res.status(201).json({ ok: true });
});

// Owner-only: view stored submissions.
router.get('/', requireAdmin, (req, res)=> res.json(readAll()));

module.exports = router;

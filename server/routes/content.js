const express = require('express');
const fs = require('fs');
const path = require('path');
const requireAdmin = require('../middleware/requireAdmin');

const router = express.Router();
const DATA_DIR = path.join(__dirname, '..', 'data');
const SEED_DIR = path.join(__dirname, '..', '..', 'data'); // frontend's bundled defaults
const ALLOWED = ['site', 'projects', 'posts', 'cv', 'contact', 'campus'];

function filePath(name){ return path.join(DATA_DIR, `${name}.json`); }

function readContent(name){
  const target = filePath(name);
  if (!fs.existsSync(target)){
    const seed = path.join(SEED_DIR, `${name}.json`);
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.copyFileSync(seed, target);
  }
  return JSON.parse(fs.readFileSync(target, 'utf8'));
}

router.get('/:name', (req, res)=>{
  const { name } = req.params;
  if (!ALLOWED.includes(name)) return res.status(404).json({ error: 'Unknown content key' });
  res.json(readContent(name));
});

router.put('/:name', requireAdmin, (req, res)=>{
  const { name } = req.params;
  if (!ALLOWED.includes(name)) return res.status(404).json({ error: 'Unknown content key' });
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(filePath(name), JSON.stringify(req.body, null, 2));
  res.json({ ok: true });
});

module.exports = router;

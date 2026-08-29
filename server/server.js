require('dotenv').config();
const express = require('express');
const cors = require('cors');

const authRoutes = require('./routes/auth');
const contentRoutes = require('./routes/content');
const contactRoutes = require('./routes/contact');

const app = express();
const PORT = process.env.PORT || 4000;

const allowedOrigins = (process.env.CORS_ORIGIN || '*').split(',').map(s=>s.trim());
app.use(cors({
  origin: (origin, cb)=>{
    if (!origin || allowedOrigins.includes('*') || allowedOrigins.includes(origin)) return cb(null, true);
    cb(new Error('Not allowed by CORS'));
  }
}));
app.use(express.json({ limit: '10mb' })); // generous limit: admin edits may embed base64 images

app.use('/api/auth', authRoutes);
app.use('/api/content', contentRoutes);
app.use('/api/contact', contactRoutes);

app.get('/', (req, res)=> res.json({ ok: true, service: 'portfolio-server' }));

app.use((err, req, res, next)=>{
  console.error(err);
  res.status(500).json({ error: 'Server error' });
});

app.listen(PORT, ()=> console.log(`Portfolio backend listening on port ${PORT}`));

import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import mongoose from 'mongoose';
import morgan from 'morgan';
import passport from 'passport';

import { initPassport } from './config/passport.js';
import usersRouter from './routes/users.router.js';
import sessionsRouter from './routes/sessions.router.js';

const app = express();
app.use(express.json());
app.use(morgan('dev'));

app.use(passport.initialize());
initPassport(passport);

app.get('/ping', (req, res) => res.json({ ok: true }));

app.use('/api/users', usersRouter);
app.use('/api/sessions', sessionsRouter);

app.use((req, res) => res.status(404).json({ status: 'error', error: 'Not found' }));
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ status: 'error', error: err.message || 'Internal error' });
});

const PORT = process.env.PORT || 8080;
const MONGO_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/ecommerce';

mongoose.connect(MONGO_URI)
  .then(() => {
    app.listen(PORT, () => console.log(`API up on http://localhost:${PORT}`));
  })
  .catch(err => {
    console.error('Mongo connection error', err);
    process.exit(1);
  });

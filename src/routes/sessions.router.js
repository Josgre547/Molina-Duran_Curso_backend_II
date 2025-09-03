import { Router } from 'express';
import passport from 'passport';
import { login, current } from '../controllers/sessions.controller.js';

const router = Router();

router.post('/login', login);

// /api/sessions/current — usa estrategia "current" (JWT)
router.get('/current', passport.authenticate('current', { session: false }), current);

export default router;

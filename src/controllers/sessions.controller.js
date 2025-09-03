import passport from 'passport';
import { signToken } from '../utils/jwt.js';

export function login(req, res, next) {
  passport.authenticate('login', { session: false }, (err, user, info) => {
    if (err) return next(err);
    if (!user) return res.status(401).json({ error: info?.message || 'Credenciales inválidas' });

    const token = signToken(user);
    res.json({
      token,
      user: {
        _id: user._id,
        first_name: user.first_name,
        last_name: user.last_name,
        email: user.email,
        age: user.age,
        cart: user.cart,
        role: user.role
      }
    });
  })(req, res, next);
}

export function current(req, res) {
  const user = req.user?.toObject ? req.user.toObject() : req.user;
  if (user) delete user.password;
  res.json({ user });
}

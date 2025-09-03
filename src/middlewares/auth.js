import passport from 'passport';

export const authJWT = passport.authenticate('jwt', { session: false });

export function requireRole(roles) {
  const allowed = Array.isArray(roles) ? roles : [roles];
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ error: 'No autenticado' });
    if (!allowed.includes(req.user.role)) return res.status(403).json({ error: 'No autorizado' });
    next();
  };
}

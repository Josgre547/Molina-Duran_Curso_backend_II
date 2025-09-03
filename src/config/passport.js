import { Strategy as LocalStrategy } from 'passport-local';
import { Strategy as JwtStrategy, ExtractJwt } from 'passport-jwt';
import bcrypt from 'bcrypt';
import { User } from '../models/user.model.js';

export function initPassport(passport) {
  // Estrategia Local para login (email + password)
  passport.use('login', new LocalStrategy(
    {
      usernameField: 'email',
      passwordField: 'password',
      session: false
    },
    async (email, password, done) => {
      try {
        const user = await User.findOne({ email: email.toLowerCase() });
        if (!user) return done(null, false, { message: 'Email o contraseña inválidos' });
        const ok = await bcrypt.compare(password, user.password);
        if (!ok) return done(null, false, { message: 'Email o contraseña inválidos' });
        return done(null, user);
      } catch (err) {
        return done(err);
      }
    }
  ));

  const jwtOpts = {
    jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
    secretOrKey: process.env.JWT_SECRET || 'devsecret'
  };

  // JWT para proteger rutas
  const jwtVerify = async (payload, done) => {
    try {
      const user = await User.findById(payload.sub);
      if (!user) return done(null, false, { message: 'Usuario no encontrado' });
      return done(null, user);
    } catch (err) {
      return done(err);
    }
  };

  passport.use('jwt', new JwtStrategy(jwtOpts, jwtVerify));
  // Alias "current" pedido por la consigna (misma estrategia)
  passport.use('current', new JwtStrategy(jwtOpts, jwtVerify));
}

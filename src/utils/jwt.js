import jwt from 'jsonwebtoken';

export function signToken(user) {
  const payload = {
    sub: user._id,
    role: user.role,
    email: user.email,
    first_name: user.first_name,
    last_name: user.last_name,
    age: user.age,
    cart: user.cart
  };
  const secret = process.env.JWT_SECRET || 'devsecret';
  const expiresIn = process.env.JWT_EXPIRES_IN || '1d';
  return jwt.sign(payload, secret, { expiresIn });
}

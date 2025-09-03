import bcrypt from 'bcrypt';
import { User } from '../models/user.model.js';

const SALT_ROUNDS = parseInt(process.env.BCRYPT_SALT_ROUNDS || '10', 10);

function canModify(reqUser, targetId) {
  return reqUser.role === 'admin' || String(reqUser._id) === String(targetId);
}

export async function listUsers(req, res, next) {
  try {
    const users = await User.find().select('-password');
    res.json({ users });
  } catch (err) { next(err); }
}

export async function getUser(req, res, next) {
  try {
    const id = req.params.id;
    if (!canModify(req.user, id)) return res.status(403).json({ error: 'No autorizado' });
    const user = await User.findById(id).select('-password');
    if (!user) return res.status(404).json({ error: 'Usuario no encontrado' });
    res.json({ user });
  } catch (err) { next(err); }
}

export async function createUser(req, res, next) {
  try {
    const { first_name, last_name, email, age, password, cart, role } = req.body;
    if (!first_name || !last_name || !email || !password) {
      return res.status(400).json({ error: 'Campos requeridos: first_name, last_name, email, password' });
    }
    const exists = await User.findOne({ email: email.toLowerCase() });
    if (exists) return res.status(409).json({ error: 'Email ya registrado' });

    // Requisito: usar bcrypt.hashSync
    const hashed = bcrypt.hashSync(password, SALT_ROUNDS);

    const user = await User.create({
      first_name, last_name,
      email: email.toLowerCase(),
      age,
      password: hashed,
      cart,
      role
    });

    const safe = user.toObject();
    delete safe.password;
    res.status(201).json({ user: safe });
  } catch (err) {
    if (err?.code === 11000) return res.status(409).json({ error: 'Email ya registrado' });
    next(err);
  }
}

export async function updateUser(req, res, next) {
  try {
    const id = req.params.id;
    if (!canModify(req.user, id)) return res.status(403).json({ error: 'No autorizado' });

    const updates = { ...req.body };

    if (updates.password) {
      updates.password = bcrypt.hashSync(updates.password, SALT_ROUNDS);
    }
    if (updates.email) {
      updates.email = updates.email.toLowerCase();
    }

    const user = await User.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true
    }).select('-password');

    if (!user) return res.status(404).json({ error: 'Usuario no encontrado' });
    res.json({ user });
  } catch (err) {
    if (err?.code === 11000) return res.status(409).json({ error: 'Email ya registrado' });
    next(err);
  }
}

export async function deleteUser(req, res, next) {
  try {
    const id = req.params.id;
    if (!canModify(req.user, id)) return res.status(403).json({ error: 'No autorizado' });
    const out = await User.findByIdAndDelete(id);
    if (!out) return res.status(404).json({ error: 'Usuario no encontrado' });
    res.json({ status: 'ok' });
  } catch (err) { next(err); }
}

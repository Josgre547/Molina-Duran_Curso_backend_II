import { Router } from 'express';
import * as users from '../controllers/users.controller.js';
import { authJWT, requireRole } from '../middlewares/auth.js';

const router = Router();

// Listado completo: solo admin
router.get('/', authJWT, requireRole(['admin']), users.listUsers);

// Ver un usuario (self o admin)
router.get('/:id', authJWT, users.getUser);

// Crear usuario (registro)
router.post('/', users.createUser);

// Actualizar usuario (self o admin)
router.put('/:id', authJWT, users.updateUser);
router.patch('/:id', authJWT, users.updateUser);

// Borrar usuario (self o admin)
router.delete('/:id', authJWT, users.deleteUser);

export default router;

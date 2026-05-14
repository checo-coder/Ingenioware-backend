import { Router } from 'express';
import { loginLimiter } from '../middlewares/rateLimiter.js';
// 👉 Importamos las funciones del controlador
import { registrar, login } from '../controllers/authController.js';

const router = Router();

// Ruta para crear un usuario nuevo (POST /api/auth/registrar)
router.post('/registrar', registrar);

// Ruta para iniciar sesión, protegida por el Rate Limiter (POST /api/auth/login)
router.post('/login', loginLimiter, login);

export default router;
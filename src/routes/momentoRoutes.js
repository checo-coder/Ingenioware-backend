import { Router } from 'express';
import { registrarMomento } from '../controllers/momentoController.js';

const router = Router();

// 🟢 POST: Crear un nuevo mensaje/recompensa
router.post('/', registrarMomento);

export default router;
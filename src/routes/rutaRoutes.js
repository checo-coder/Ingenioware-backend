import { Router } from 'express';
import { getRutaLiderazgo, completarActividad, getRepasoCanciones, getRepasoCuentos, getRepasoJuegos } from '../controllers/rutaController.js';

const router = Router();

// Endpoint que el frontend consumirá
router.get('/:nino_id/liderazgo', getRutaLiderazgo);


router.post('/:nino_id/actividades/:actividad_id/completar', completarActividad);

// Endpoint específico para Cuentos
router.get('/ninos/:id/repaso/cuentos', getRepasoCuentos);

// Endpoint específico para Canciones
router.get('/ninos/:id/repaso/canciones', getRepasoCanciones);

// Endpoint específico para Juegos
router.get('/ninos/:id/repaso/juegos', getRepasoJuegos);

export default router;
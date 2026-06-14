import { Router } from 'express';
import { getAlertasPadre, marcarLeida } from '../controllers/diarioController.js';

import { getNinosPorPadre } from '../controllers/padreController.js';

const router = Router();

// Obtener la lista de alertas para la burbuja de notificaciones
router.get('/:id/alertas', getAlertasPadre);

// Marcar como vista
router.put('/alertas/:id/leida', marcarLeida);

router.get('/:id/ninos', getNinosPorPadre);



export default router;
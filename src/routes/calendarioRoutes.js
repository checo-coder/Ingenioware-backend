
import express from 'express';
import { obtenerEventos, crearEvento, obtenerEventosHitos } from '../controllers/calendarioController.js';

const router = express.Router();

// Ruta: GET /:padre_id
// Al conectarlo a la app principal, se convertirá en algo como /api/calendario/1
router.get('/:padre_id', obtenerEventos);

router.get('/hitos/:padre_id', obtenerEventosHitos);

router.post('/', crearEvento);

export default router;
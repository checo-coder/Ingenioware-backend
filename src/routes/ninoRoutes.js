import { Router } from 'express';
import { getNinosPorPadre, registrarNino, cambiarPin, actualizarMonedas, loginNino, getNino, getMensajes, marcarLeido, toggleEquipar, getInventario, getMedallas, actualizarPerfil } from '../controllers/ninoController.js';

import { guardarDiario, getHistorialDiario } from '../controllers/diarioController.js';

const router = Router();

// 🟢 GET: Obtener todos los hijos de un padre
router.get('/padre/:id', getNinosPorPadre);


router.post('/', registrarNino);


router.put('/:id/pin', cambiarPin);

router.put('/:id/monedas', actualizarMonedas);

router.post('/login', loginNino);

router.get('/:id', getNino); // Para actualizarDatosNino()

router.get('/:id/mensajes', getMensajes); // Para el buzón de Buenos Momentos

router.put('/mensajes/:id/leido', marcarLeido); // Al tocar la carta

router.put('/inventario/equipar', toggleEquipar);

router.get('/:id/inventario', getInventario);

router.get('/:id/medallas', getMedallas);

router.post('/:id/diario', guardarDiario);


router.get('/:id/historial-diario', getHistorialDiario);

router.put('/:id/perfil', actualizarPerfil);
export default router;
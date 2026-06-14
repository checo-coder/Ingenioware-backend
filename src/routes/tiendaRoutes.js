import { Router } from 'express';
import { getTienda, comprarItem } from '../controllers/tiendaController.js';

const router = Router();

// /api/tienda/items
router.get('/items', getTienda);

// /api/tienda/comprar
router.post('/comprar', comprarItem);

export default router;
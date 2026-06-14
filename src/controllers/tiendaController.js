import { obtenerItemsTienda, procesarCompra } from '../models/tiendaModel.js';

export const getTienda = async (req, res) => {
  try {
    const items = await obtenerItemsTienda();
    res.json({ success: true, items });
  } catch (error) {
    console.error("Error obteniendo tienda:", error);
    res.status(500).json({ success: false, message: 'Error cargando la tienda' });
  }
};

export const comprarItem = async (req, res) => {
  try {
    const { nino_id, item_id, precio } = req.body;

    if (!nino_id || !item_id || precio === undefined) {
      return res.status(400).json({ success: false, message: 'Faltan datos de la compra' });
    }

    await procesarCompra(nino_id, item_id, precio);
    
    // Si no tiró error, todo salió bien
    res.json({ success: true, message: 'Compra exitosa' });

  } catch (error) {
    console.error("Error procesando compra:", error);
    res.status(400).json({ success: false, message: error.message || 'Error en la transacción' });
  }
};
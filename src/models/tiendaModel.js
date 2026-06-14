import { query, pool } from '../config/db.js'; 

export const obtenerItemsTienda = async () => {
  const sql = 'SELECT * FROM items_tienda ORDER BY tipo, precio ASC';
  // Usamos tu método rápido para consultas simples
  const [rows] = await query(sql); 
  return rows;
};

export const procesarCompra = async (ninoId, itemId, precio) => {
  const connection = await pool.getConnection(); 
  
  try {
    // Iniciamos la transacción en ESTA conexión específica
    await connection.beginTransaction();

    // A. Cobramos las monedas
    const cobrarSql = 'UPDATE ninos SET monedas = monedas - ? WHERE id = ? AND monedas >= ?';
    const [updateResult] = await connection.query(cobrarSql, [precio, ninoId, precio]);

    // Validamos que el niño tuviera saldo
    if (updateResult.affectedRows === 0) {
      throw new Error('Saldo insuficiente o niño no existe');
    }

    // B. Guardamos el ítem en su inventario
    const entregarSql = 'INSERT INTO inventario (nino_id, item_id, es_equipado) VALUES (?, ?, 0)';
    await connection.query(entregarSql, [ninoId, itemId]);

    // Confirmamos la compra y guardamos todo en la BD
    await connection.commit();
    return true;

  } catch (error) {
    // Si algo falló, deshacemos todo para que no pierda su dinero
    await connection.rollback();
    throw error;
  } finally {
    // 🔥 Súper importante: liberamos la conexión para que regrese al pool
    connection.release(); 
  }
};
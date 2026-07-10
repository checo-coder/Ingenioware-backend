import { query } from '../config/db.js';

export const obtenerNinosPorPadre = async (padreId) => {
  // En MySQL usamos ? en lugar de $1 para las variables seguras
  const sql = 'SELECT * FROM ninos WHERE padre_id = ? AND estado = 1';
  
  // Como exportaste un wrapper de pool.query, desestructuramos el primer elemento [rows]
  const [rows] = await query(sql, [padreId]);
  
  return rows;
};

export const crearNino = async (datosNino) => {
  const { 
    padre_id, nombre, apodo, fecha_nacimiento, 
    avatar_emoji, pin, color_favorito, nivel_dificultad 
  } = datosNino;

  const sql = `
    INSERT INTO ninos 
    (padre_id, nombre, apodo, fecha_nacimiento, avatar_emoji, pin, color_favorito, nivel_dificultad, monedas, estado) 
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, 1)
  `;

  // Ejecutamos la consulta pasándole el arreglo de parámetros seguros
  const [result] = await query(sql, [
    padre_id, nombre, apodo, fecha_nacimiento, 
    avatar_emoji, pin, color_favorito, nivel_dificultad
  ]);

  return result.insertId; // Retorna el ID del registro recién creado
};

//funcion para actualizar el pin de un niño, recibe el id del niño y el nuevo pin, retorna true si se actualizó correctamente o false si no se encontró el niño
export const actualizarPinNino = async (ninoId, nuevoPin) => {
  const sql = 'UPDATE ninos SET pin = ? WHERE id = ?';
  
  // Ejecutamos la consulta
  const [result] = await query(sql, [nuevoPin, ninoId]);
  
  // affectedRows nos dice cuántas filas se modificaron (debería ser 1 si el ID existe)
  return result.affectedRows > 0;
};

export const modificarMonedasNino = async (ninoId, cantidad, operacion) => {
  // Control estricto del signo por seguridad
  const signo = operacion === 'sumar' ? '+' : '-';
  
  const sql = `UPDATE ninos SET monedas = monedas ${signo} ? WHERE id = ?`;
  
  const [result] = await query(sql, [cantidad, ninoId]);
  
  // Retornamos true si realmente se modificó la fila
  return result.affectedRows > 0;
};


export const verificarCredencialesNino = async (ninoId, pin) => {
  // Solo traemos los datos visuales, no traemos el PIN por seguridad
  const sql = `
    SELECT id, padre_id, nombre, apodo, avatar_emoji, color_favorito, monedas, nivel_dificultad 
    FROM ninos 
    WHERE id = ? AND pin = ? AND activo = 1
  `;
  
  const [rows] = await query(sql, [ninoId, pin]);
  
  // Si encontró un registro con ese ID y ese PIN, devuelve el objeto. Si no, devuelve null.
  return rows.length > 0 ? rows[0] : null;
};

// Obtener el perfil actualizado del niño (para actualizar las monedas en la app)
export const obtenerNinoPorId = async (id) => {
  const sql = `
    SELECT id, padre_id, nombre, apodo, avatar_emoji, color_favorito, monedas 
    FROM ninos 
    WHERE id = ? AND estado = 1
  `;
  const [rows] = await query(sql, [id]);
  return rows.length > 0 ? rows[0] : null;
};

// Obtener todas las cartas/mensajes del niño
export const obtenerMensajesNino = async (ninoId) => {
  const sql = 'SELECT * FROM buenos_momentos WHERE nino_id = ? ORDER BY fecha_envio DESC limit 5';
  const [rows] = await query(sql, [ninoId]);
  return rows;
};

// Marcar un mensaje como leído para quitar la burbuja roja
export const marcarMensajeComoLeido = async (mensajeId) => {
  const sql = 'UPDATE buenos_momentos SET visto_por_nino = 1 WHERE id = ?';
  const [result] = await query(sql, [mensajeId]);
  return result.affectedRows > 0;
};


export const obtenerInventarioNino = async (ninoId) => {
  const sql = `
    SELECT 
      inv.id, 
      inv.item_id, 
      inv.es_equipado, 
      inv.fecha_compra,
      tienda.nombre, 
      tienda.tipo, 
      tienda.descripcion, 
      tienda.imagen_url
    FROM inventario inv
    JOIN items_tienda tienda ON inv.item_id = tienda.id
    WHERE inv.nino_id = ?
    ORDER BY inv.fecha_compra DESC
  `;
  const [rows] = await query(sql, [ninoId]);
  return rows;
};

// Equipar o desequipar un ítem
export const actualizarEstadoEquipado = async (ninoId, inventarioId, tipoItem, equipar) => {
  // Si el niño se va a poner un ítem (equipar = true), primero debemos quitarle 
  // cualquier otro ítem del mismo "tipo" que ya tenga puesto (ej: no puede tener 2 sombreros)
  if (equipar) {
    const desequiparSql = `
      UPDATE inventario inv
      JOIN items_tienda tienda ON inv.item_id = tienda.id
      SET inv.es_equipado = 0
      WHERE inv.nino_id = ? AND tienda.tipo = ? AND inv.es_equipado = 1
    `;
    await query(desequiparSql, [ninoId, tipoItem]);
  }

  // Ahora sí, actualizamos el ítem específico que el niño tocó
  const sql = `
    UPDATE inventario 
    SET es_equipado = ? 
    WHERE id = ? AND nino_id = ?
  `;
  const [result] = await query(sql, [equipar ? 1 : 0, inventarioId, ninoId]);
  return result.affectedRows > 0;
};


// Obtener las medallas que ha ganado el niño
export const obtenerMedallasNino = async (ninoId) => {
  // NOTA: Asumo que tienes una tabla llamada 'valores' que describe qué es el valor_id.
  // Si tu tabla se llama distinto, solo cambia el nombre en el JOIN.
  const sql = `
    SELECT 
      m.id, 
      m.fecha_ganada, 
      c.nombre AS valor_nombre, 
      c.descripcion, 
      c.imagen_url
    FROM medallas m
    JOIN catalogo_medallas c ON m.medalla_id = c.id
    WHERE m.nino_id = ?
    ORDER BY m.fecha_ganada DESC
  `;
  const [rows] = await query(sql, [ninoId]);
  return rows;
};

// Actualizar el perfil del niño (avatar y color favorito)
export const actualizarPerfilNino = async (id, avatar_emoji, color_favorito) => {
  const sql = `
    UPDATE ninos 
    SET avatar_emoji = ?, color_favorito = ? 
    WHERE id = ?
  `;
  
  const result = await query(sql, [avatar_emoji, color_favorito, id]);
  return result;
};
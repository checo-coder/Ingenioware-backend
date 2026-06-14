import { query } from '../config/db.js'; // 

// 1. Guardar el texto del niño (automáticamente se vuelve alerta si nivel > 0)
export const crearEntradaDiario = async (ninoId, texto, emocion, alertaNivel) => {
  const sql = `
    INSERT INTO diario (nino_id, texto, emocion, alerta_nivel, visto_por_padre, fecha)
    VALUES (?, ?, ?, ?, 0, NOW())
  `;
  const [result] = await query(sql, [ninoId, texto, emocion, alertaNivel]);
  return result.insertId;
};

// 2. Obtener las alertas para el Dashboard del papá (burbuja roja)
export const obtenerAlertasNoLeidasPadre = async (padreId) => {
  // Hacemos JOIN con ninos para ver las alertas de SUS hijos
  const sql = `
    SELECT d.id AS diario_id, d.fecha, d.emocion, d.texto, d.alerta_nivel, n.nombre AS nino_nombre
    FROM diario d
    JOIN ninos n ON d.nino_id = n.id
    WHERE n.padre_id = ? AND d.alerta_nivel > 0 AND d.visto_por_padre = 0
    ORDER BY d.fecha DESC
  `;
  const [rows] = await query(sql, [padreId]);
  return rows;
};

// 3. Marcar la alerta como leída (Apaga la burbuja)
export const marcarAlertaComoLeida = async (diarioId) => {
  const sql = 'UPDATE diario SET visto_por_padre = 1 WHERE id = ?';
  const [result] = await query(sql, [diarioId]);
  return result.affectedRows > 0;
};

export const obtenerHistorialNino = async (ninoId) => {
  const sql = `
    SELECT id, fecha, emocion, texto 
    FROM diario 
    WHERE nino_id = ? 
    ORDER BY fecha DESC
  `;
  const [rows] = await query(sql, [ninoId]);
  return rows;
};
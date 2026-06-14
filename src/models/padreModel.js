// models/padreModel.js
import { query } from '../config/db.js';

// Obtener la lista de hijos asignados a este padre
export const obtenerNinosPorPadre = async (padreId) => {
  const sql = `
    SELECT id, nombre, avatar_emoji, fecha_nacimiento 
    FROM ninos 
    WHERE padre_id = ? AND estado = 1
  `;
  const [rows] = await query(sql, [padreId]);
  return rows;
};

// (Opcional) Si Asa y Alexis prefieren tener las alertas aquí en lugar de en diarioModel.js
export const obtenerAlertasPadre = async (padreId) => {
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
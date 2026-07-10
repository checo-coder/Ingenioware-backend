// models/padreModel.js
import { query } from '../config/db.js';

// Obtener la lista de hijos asignados a este padre
export const obtenerNinosPorPadre = async (padreId) => {
  const sql = `
    SELECT id, nombre, avatar_emoji, fecha_nacimiento, color_favorito 
    FROM ninos 
    WHERE padre_id = ? AND estado = 1
  `;
  const [rows] = await query(sql, [padreId]);
  return rows;
};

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

export const obtenerResumenBasico = async (ninoId) => {
  // Obtenemos las monedas del niño
  const sqlMonedas = `SELECT monedas FROM ninos WHERE id = ?`;
  const [ninos] = await query(sqlMonedas, [ninoId]);
  
  // Obtenemos actividades completadas HOY y el TOTAL histórico
  const sqlActividades = `
    SELECT 
      SUM(CASE WHEN DATE(fecha_completado) = CURDATE() THEN 1 ELSE 0 END) as hoy,
      COUNT(*) as total
    FROM progreso_actividades 
    WHERE nino_id = ? AND completado = 1
  `;
  const [actividades] = await query(sqlActividades, [ninoId]);

  return {
    monedas: ninos.length > 0 ? ninos[0].monedas : 0,
    actividades_hoy: actividades[0]?.hoy || 0,
    total_actividades: actividades[0]?.total || 0
  };
};

export const obtenerTotalesDisponiblesPorArea = async () => {
  // Cuántas actividades existen en rutas publicadas, agrupadas por área
  const sql = `
    SELECT r.area, COUNT(ar.id) as total_disponible
    FROM actividades_ruta ar
    JOIN rutas r ON ar.ruta_id = r.id
    WHERE r.estatus = 'publicado'
    GROUP BY r.area
  `;
  const [totales] = await query(sql);
  return totales;
};

export const obtenerCompletadasPorArea = async (ninoId) => {
  // Cuántas actividades ha completado el niño, agrupadas por área
  const sql = `
    SELECT r.area, COUNT(pa.id) as completadas
    FROM progreso_actividades pa
    JOIN actividades_ruta ar ON pa.actividad_id = ar.id
    JOIN rutas r ON ar.ruta_id = r.id
    WHERE pa.nino_id = ? AND pa.completado = 1
    GROUP BY r.area
  `;
  const [completadas] = await query(sql, [ninoId]);
  return completadas;
};

export const obtenerUltimasMedallas = async (ninoId, limite = 4) => {
  // Traemos el catálogo de medallas que el niño ya desbloqueó
  const sql = `
    SELECT m.id, cm.nombre, cm.imagen_url as icono, m.fecha_ganada 
    FROM medallas m
    JOIN catalogo_medallas cm ON m.medalla_id = cm.id
    WHERE m.nino_id = ?
    ORDER BY m.fecha_ganada DESC
    LIMIT ?
  `;
  const [medallas] = await query(sql, [ninoId, limite]);
  return medallas;
};
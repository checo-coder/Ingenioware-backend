
import { query } from '../config/db.js'; 

export const buscarEventosPorPadre = async (padreId) => {
  try {
    // Le llamamos sqlText para que no choque con la función query
    const sqlText = `
      SELECT 
        id, 
        padre_id, 
        titulo, 
        fecha_inicio, 
        fecha_fin, 
        es_hito_app, 
        descripcion 
      FROM eventos_calendario 
      WHERE padre_id = ? 
      and fecha_inicio >= CURDATE() -- Solo eventos futuros o del día actual
      ORDER BY fecha_inicio ASC;
    `;
    
    // 🔥 Usamos directamente tu función exportada
    const [rows] = await query(sqlText, [padreId]);
    
    return rows; 
  } catch (error) {
    console.error('Error en el modelo buscarEventosPorPadre:', error);
    throw error;
  }
};


// Agrega esta función a tu archivo models/calendarioModel.js

export const crearEventoCalendario = async (eventoData) => {
  try {
    const { 
      padre_id, 
      titulo, 
      fecha_inicio, 
      fecha_fin, 
      es_hito_app, 
      descripcion 
    } = eventoData;

    const sqlText = `
      INSERT INTO eventos_calendario 
      (padre_id, titulo, fecha_inicio, fecha_fin, es_hito_app, descripcion) 
      VALUES (?, ?, ?, ?, ?, ?)
    `;
    
    // Si no mandan fecha_fin o es_hito_app, les ponemos valores por defecto (null y 0)
    const valores = [
      padre_id,
      titulo,
      fecha_inicio,
      fecha_fin || null,
      es_hito_app || 0, // 0 = false en MySQL (TINYINT)
      descripcion || null
    ];

    const [result] = await query(sqlText, valores);
    
    // MySQL devuelve insertId con el ID autoincrementable del nuevo registro
    return result.insertId; 
  } catch (error) {
    console.error('Error en el modelo crearEventoCalendario:', error);
    throw error;
  }
};


export const buscarEventosPorPadreHitos = async (padreId) => {
  try {
    // Le llamamos sqlText para que no choque con la función query
    const sqlText = `
      SELECT 
        id, 
        padre_id, 
        titulo, 
        fecha_inicio, 
        fecha_fin, 
        es_hito_app, 
        descripcion 
      FROM eventos_calendario 
      WHERE padre_id = ? AND es_hito_app = 1
      ORDER BY fecha_inicio ASC;
    `;
    
    // 🔥 Usamos directamente tu función exportada
    const [rows] = await query(sqlText, [padreId]);
    
    return rows; 
  } catch (error) {
    console.error('Error en el modelo buscarEventosPorPadre:', error);
    throw error;
  }
};
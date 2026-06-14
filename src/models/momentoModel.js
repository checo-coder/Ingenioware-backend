import { query } from '../config/db.js';

export const crearBuenMomento = async (datosMomento) => {
  const { padre_id, nino_id, mensaje, monedas_regalo } = datosMomento;

  // Insertamos los datos. 'visto_por_nino' lo ponemos en 0 (false) por defecto
  const sql = `
    INSERT INTO buenos_momentos 
    (padre_id, nino_id, mensaje, monedas_regalo, visto_por_nino) 
    VALUES (?, ?, ?, ?, 0)
  `;

  const [result] = await query(sql, [
    padre_id, 
    nino_id, 
    mensaje, 
    monedas_regalo || 0 // Si no mandan monedas, guardamos un 0 por seguridad
  ]);

  return result.insertId;
};
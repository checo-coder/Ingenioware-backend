import { query } from '../config/db.js';

export const obtenerRutaLiderazgoConProgreso = async (ninoId) => {
  // 1. Buscamos la ruta activa asegurándonos de que ESTE niño específico no la haya completado
  const sqlRuta = `
    SELECT id, nombre, color_tema 
    FROM rutas 
    WHERE area = 'gestion_proyectos' 
      AND estatus = 'publicado' 
      AND NOT EXISTS (
        SELECT 1 
        FROM progreso_rutas 
        WHERE progreso_rutas.ruta_id = rutas.id 
          AND progreso_rutas.nino_id = '${ninoId}' 
          AND progreso_rutas.completado = 1
      )
    LIMIT 1
  `;
  
  const [rutas] = await query(sqlRuta);
  
  if (rutas.length === 0) return null;
  const ruta = rutas[0];

  // 2. Traemos las actividades y cruzamos con el progreso del perfil específico
  const sqlActividades = `
    SELECT 
      ar.id, 
      ar.orden, 
      CASE 
        WHEN ar.juego_id IS NOT NULL THEN 'JUEGO'
        WHEN ar.cancion_id IS NOT NULL THEN 'CANCIÓN'
        WHEN ar.cuento_id IS NOT NULL THEN 'CUENTO'
      END as tipo,
      COALESCE(j.titulo, ca.titulo, cu.titulo) as titulo,
      
      -- 🌟 Asignamos la ruta exacta de la pantalla según el tipo
      CASE 
        WHEN ar.juego_id IS NOT NULL THEN j.ruta_local
        WHEN ar.cancion_id IS NOT NULL THEN '/juegos/reproductorCancion'
        WHEN ar.cuento_id IS NOT NULL THEN '/juegos/lectorCuento'
      END as ruta_pantalla,
      
      ca.artista,
      ca.ruta_url as audio_url,
      cu.historia as historia_texto,
      pa.completado
    FROM actividades_ruta ar
    LEFT JOIN juegos j ON ar.juego_id = j.id
    LEFT JOIN canciones ca ON ar.cancion_id = ca.id
    LEFT JOIN cuentos cu ON ar.cuento_id = cu.id
    LEFT JOIN progreso_actividades pa ON ar.id = pa.actividad_id AND pa.nino_id = '${ninoId}'
    WHERE ar.ruta_id = '${ruta.id}'
    ORDER BY ar.orden ASC
  `;
  
  const [actividades] = await query(sqlActividades);

  // 3. Calculamos el estado (bloqueado, actual, completado)
  let nivelActualEncontrado = false;
  
  const nivelesFormateados = actividades.map((act) => {
    let estado = 'bloqueado';
    let icono = 'lock-closed';

    if (act.completado) {
      estado = 'completado';
    } else if (!nivelActualEncontrado) {
      estado = 'actual';
      nivelActualEncontrado = true;
    }

    if (act.tipo === 'JUEGO') icono = 'game-controller';
    if (act.tipo === 'CANCIÓN') icono = 'musical-notes';
    if (act.tipo === 'CUENTO') icono = 'book';

    return {
      id: act.id,
      tipo: act.tipo,
      titulo: act.titulo,
      icono,
      estado,
      ruta_pantalla: act.ruta_pantalla, 
      artista: act.artista,
      audio_url: act.audio_url,
      historia_texto: act.historia_texto
    };
  });

  return { id: ruta.id, titulo: ruta.nombre, color_tema: ruta.color_tema, niveles: nivelesFormateados };
};


export const guardarProgresoYMonedas = async (ninoId, actividadId) => {
  // 1. Verificamos si ya existe el registro y si ya está completado
  const checkSql = `SELECT completado FROM progreso_actividades WHERE nino_id = ? AND actividad_id = ?`;
  const [rows] = await query(checkSql, [ninoId, actividadId]);

  // Si ya existe y 'completado' es 1 (true), cortamos aquí y no damos premio ni revisamos medallas
  if (rows.length > 0 && rows[0].completado) {
    return { yaCompletado: true, monedasGanadas: 0, rutaCompletada: false };
  }

  // 2. Si es la primera vez, generamos las monedas aleatorias (entre 1 y 5)
  const monedasGanadas = Math.floor(Math.random() * 5) + 1;

  // 3. Registramos la actividad como completada 
  const insertProgressSql = `
    INSERT INTO progreso_actividades (nino_id, actividad_id, completado, estrellas, fecha_completado)
    VALUES (?, ?, 1, ?, CURRENT_TIMESTAMP)
    ON DUPLICATE KEY UPDATE 
      completado = 1, 
      estrellas = ?, 
      fecha_completado = CURRENT_TIMESTAMP
  `;
  await query(insertProgressSql, [ninoId, actividadId, monedasGanadas, monedasGanadas]);

  // 4. Sumamos las monedas al total del niño en su tabla
  const updateNinoSql = `
    UPDATE ninos 
    SET monedas = COALESCE(monedas, 0) + ? 
    WHERE id = ?
  `;
  await query(updateNinoSql, [monedasGanadas, ninoId]);

  // =========================================================
  // 🌟 5. NUEVO: LÓGICA DE VERIFICACIÓN DE RUTA Y MEDALLA
  // =========================================================
  let ganoMedalla = false;

  try {
    // A) Descubrimos a qué ruta pertenece esta actividad
    const [[actividad]] = await query(`SELECT ruta_id FROM actividades_ruta WHERE id = ?`, [actividadId]);
    
    if (actividad && actividad.ruta_id) {
      const rutaId = actividad.ruta_id;

      // B) Contamos TODAS las actividades que existen en esta ruta
      const [[totalActividades]] = await query(
        `SELECT COUNT(*) as total FROM actividades_ruta WHERE ruta_id = ?`, 
        [rutaId]
      );

      // C) Contamos cuántas ha completado el niño de esa misma ruta
      const [[completadas]] = await query(
        `SELECT COUNT(*) as completas 
         FROM progreso_actividades pa
         JOIN actividades_ruta ar ON pa.actividad_id = ar.id
         WHERE pa.nino_id = ? AND ar.ruta_id = ? AND pa.completado = 1`, 
        [ninoId, rutaId]
      );

      // D) EL MOMENTO DE LA VERDAD: ¿Las completadas son iguales al total?
      if (completadas.completas === totalActividades.total) {
        
        // Verificamos si la ruta ya estaba marcada como completada antes (prevención de errores)
        const [progresoRutaRows] = await query(
          `SELECT completado FROM progreso_rutas WHERE nino_id = ? AND ruta_id = ?`, 
          [ninoId, rutaId]
        );

        if (progresoRutaRows.length === 0 || progresoRutaRows[0].completado === 0) {
          // ¡Es oficial, acaba de terminar la ruta! La guardamos.
          await query(
            `INSERT INTO progreso_rutas (nino_id, ruta_id, completado, fecha_completado) 
             VALUES (?, ?, 1, CURRENT_TIMESTAMP)
             ON DUPLICATE KEY UPDATE completado = 1, fecha_completado = CURRENT_TIMESTAMP`,
            [ninoId, rutaId]
          );

          // E) Buscamos la medalla premio y se la entregamos
          const [[rutaConfig]] = await query(`SELECT medalla_premio_id FROM rutas WHERE id = ?`, [rutaId]);
          
          if (rutaConfig && rutaConfig.medalla_premio_id) {
            await query(
              `INSERT INTO medallas (nino_id, medalla_id) VALUES (?, ?)`,
              [ninoId, rutaConfig.medalla_premio_id]
            );
            // ¡Activamos la bandera para avisarle al celular!
            ganoMedalla = true; 
          }
        }
      }
    }
  } catch (err) {
    console.error("Error al verificar medallas:", err);
    // Si falla el chequeo de la medalla, no rompemos el juego, el niño igual recibe sus monedas.
  }

  // 6. Retornamos el éxito, las monedas y si debe salir la animación de la medalla
  return { 
    yaCompletado: false, 
    monedasGanadas, 
    rutaCompletada: ganoMedalla 
  };
};

export const obtenerCuentosCompletados = async (ninoId) => {
  const sql = `
    SELECT 
      pa.actividad_id AS actividadId, c.titulo, c.autor AS descripcion, 
      c.historia, r.color_tema
    FROM progreso_actividades pa
    JOIN actividades_ruta ar ON pa.actividad_id = ar.id
    JOIN cuentos c ON ar.cuento_id = c.id
    JOIN rutas r ON ar.ruta_id = r.id
    WHERE pa.nino_id = ? AND pa.completado = 1
    ORDER BY pa.fecha_completado DESC
  `;
  const [rows] = await query(sql, [ninoId]);
  return rows;
};

export const obtenerCancionesCompletadas = async (ninoId) => {
  const sql = `
    SELECT 
      pa.actividad_id AS actividadId, can.titulo, can.artista AS descripcion, 
      can.ruta_url, can.portada_url, r.color_tema
    FROM progreso_actividades pa
    JOIN actividades_ruta ar ON pa.actividad_id = ar.id
    JOIN canciones can ON ar.cancion_id = can.id
    JOIN rutas r ON ar.ruta_id = r.id
    WHERE pa.nino_id = ? AND pa.completado = 1
    ORDER BY pa.fecha_completado DESC
  `;
  const [rows] = await query(sql, [ninoId]);
  return rows;
};

export const obtenerJuegosCompletados = async (ninoId) => {
  const sql = `
    SELECT 
      pa.actividad_id AS actividadId, j.titulo, j.ruta_local AS ruta_pantalla, 
      j.area, r.color_tema
    FROM progreso_actividades pa
    JOIN actividades_ruta ar ON pa.actividad_id = ar.id
    JOIN juegos j ON ar.juego_id = j.id
    JOIN rutas r ON ar.ruta_id = r.id
    WHERE pa.nino_id = ? AND pa.completado = 1
    ORDER BY pa.fecha_completado DESC
  `;
  const [rows] = await query(sql, [ninoId]);
  return rows;
};
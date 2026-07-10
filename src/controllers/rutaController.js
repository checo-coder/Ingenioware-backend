import { obtenerRutaLiderazgoConProgreso, guardarProgresoYMonedas, obtenerCuentosCompletados, obtenerCancionesCompletadas, obtenerJuegosCompletados } from '../models/rutaModel.js';

export const getRutaLiderazgo = async (req, res) => {
  try {
    const { nino_id } = req.params;
    const rutaData = await obtenerRutaLiderazgoConProgreso(nino_id);
    
    if (!rutaData) {
      return res.status(404).json({ success: false, message: 'No hay rutas publicadas en esta área.' });
    }

    res.json({ success: true, ruta: rutaData });
  } catch (error) {
    console.error("Error al obtener la ruta:", error);
    res.status(500).json({ success: false, message: 'Error del servidor' });
  }
};

export const completarActividad = async (req, res) => {
  try {
    const { nino_id, actividad_id } = req.params;

    // Llamamos a nuestra nueva función lógica que ya calcula la medalla
    const resultado = await guardarProgresoYMonedas(nino_id, actividad_id);

    res.json({ 
      success: true, 
      yaCompletado: resultado.yaCompletado,
      monedasGanadas: resultado.monedasGanadas,
      rutaCompletada: resultado.rutaCompletada // 🌟 ESTA ES LA VARIABLE QUE FALTABA
    });

  } catch (error) {
    console.error("Error al registrar progreso y monedas:", error);
    res.status(500).json({ success: false, message: 'Error del servidor al guardar progreso.' });
  }
};


export const getRepasoCuentos = async (req, res) => {
  try {
    const { id } = req.params;
    const cuentos = await obtenerCuentosCompletados(id);

    const actividadesFormateadas = cuentos.map(row => ({
      actividadId: row.actividadId,
      titulo: row.titulo,
      descripcion: row.descripcion || 'Un cuento mágico',
      ruta_pantalla: '/juegos//lectorCuento', // La ruta fija en tu frontend
      datos_json: JSON.stringify({
        actividadId: row.actividadId,
        titulo: row.titulo,
        historia: row.historia,
        color: row.color_tema || '#E0F7FA',
        emoji: '📖'
      })
    }));

    res.json({ success: true, actividades: actividadesFormateadas });
  } catch (error) {
    console.error("❌ Error en getRepasoCuentos:", error);
    res.status(500).json({ success: false, message: 'Error al obtener cuentos' });
  }
};

// 🎵 Controlador de Canciones
export const getRepasoCanciones = async (req, res) => {
  try {
    const { id } = req.params;
    const canciones = await obtenerCancionesCompletadas(id);

    const actividadesFormateadas = canciones.map(row => ({
      actividadId: row.actividadId,
      titulo: row.titulo,
      descripcion: row.descripcion || 'Ritmo genial',
      ruta_pantalla: '/juegos/reproductorCancion', // La ruta fija en tu frontend
      datos_json: JSON.stringify({
        actividadId: row.actividadId,
        titulo: row.titulo,
        artista: row.descripcion,
        ruta_url: row.ruta_url,
        emoji: '🎵',
        colorTema: [row.color_tema || '#0284C7', '#38BDF8', '#E0F2FE']
      })
    }));

    res.json({ success: true, actividades: actividadesFormateadas });
  } catch (error) {
    console.error("❌ Error en getRepasoCanciones:", error);
    res.status(500).json({ success: false, message: 'Error al obtener canciones' });
  }
};

// 🎮 Controlador de Juegos
export const getRepasoJuegos = async (req, res) => {
  try {
    const { id } = req.params;
    const juegos = await obtenerJuegosCompletados(id);

    const actividadesFormateadas = juegos.map(row => ({
      actividadId: row.actividadId,
      titulo: row.titulo,
      descripcion: `Área: ${row.area.replace('_', ' ')}`,
      ruta_pantalla: row.ruta_pantalla, // El juego tiene su propia pantalla en BD
      datos_json: JSON.stringify({
        actividadId: row.actividadId,
        titulo: row.titulo,
        area: row.area
      })
    }));

    res.json({ success: true, actividades: actividadesFormateadas });
  } catch (error) {
    console.error("❌ Error en getRepasoJuegos:", error);
    res.status(500).json({ success: false, message: 'Error al obtener juegos' });
  }
};
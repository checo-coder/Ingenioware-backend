import { 
  crearEntradaDiario, 
  obtenerAlertasNoLeidasPadre, 
  marcarAlertaComoLeida,
  obtenerHistorialNino
} from '../models/diarioModel.js';

// Para cuando el niño guarda su diario
export const guardarDiario = async (req, res) => {
  try {
    const { id } = req.params; // ID del niño
    const { texto, emocion, alerta_nivel } = req.body;

    await crearEntradaDiario(id, texto, emocion, alerta_nivel);
    res.json({ success: true, message: 'Diario guardado' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Error guardando diario' });
  }
};

// Para el dashboard del papá
export const getAlertasPadre = async (req, res) => {
  try {
    const { id } = req.params; // ID del papá
    const alertas = await obtenerAlertasNoLeidasPadre(id);
    res.json({ success: true, alertas });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Error obteniendo alertas' });
  }
};

// Para cuando el papá toca el botón de "Entendido" o "Visto"
export const marcarLeida = async (req, res) => {
  try {
    const { id } = req.params; // ID del registro del diario
    const actualizado = await marcarAlertaComoLeida(id);
    res.json({ success: actualizado });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Error actualizando alerta' });
  }
};

// Para que el niño pueda ver su historial de entradas
export const getHistorialDiario = async (req, res) => {
  try {
    const { id } = req.params;
    const historial = await obtenerHistorialNino(id);
    res.json({ success: true, historial });
  } catch (error) {
    console.error("Error al obtener historial:", error);
    res.status(500).json({ success: false, message: 'Error cargando el diario' });
  }
};
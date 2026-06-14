import { obtenerNinosPorPadre, obtenerAlertasPadre } from '../models/padreModel.js';

// Obtener los hijos del padre
export const getNinosPorPadre = async (req, res) => {
  try {
    const { id } = req.params;
    const ninos = await obtenerNinosPorPadre(id);
    
    res.json({ success: true, ninos });
  } catch (error) {
    console.error("Error cargando los hijos:", error);
    res.status(500).json({ success: false, message: 'Error cargando los hijos' });
  }
};

// Obtener las alertas para la burbuja del Dashboard
export const getAlertasPadre = async (req, res) => {
  try {
    const { id } = req.params;
    const alertas = await obtenerAlertasPadre(id);
    
    res.json({ success: true, alertas });
  } catch (error) {
    console.error("Error cargando alertas:", error);
    res.status(500).json({ success: false, message: 'Error cargando alertas' });
  }
};
import { crearBuenMomento } from '../models/momentoModel.js';

export const registrarMomento = async (req, res) => {
  try {
    const { padre_id, nino_id, mensaje, monedas_regalo } = req.body;

    // Validación de seguridad básica
    if (!padre_id || !nino_id || !mensaje) {
      return res.status(400).json({ 
        success: false, 
        message: 'Faltan datos obligatorios (padre, niño o mensaje)' 
      });
    }

    // Llamamos al modelo
    const momentoId = await crearBuenMomento({
      padre_id, 
      nino_id, 
      mensaje, 
      monedas_regalo
    });

    res.status(201).json({ 
      success: true, 
      message: '¡Momento guardado con éxito!', 
      momentoId 
    });

  } catch (error) {
    console.error("🚩 Error en registrarMomento:", error);
    res.status(500).json({ 
      success: false, 
      message: 'Error interno del servidor al guardar el momento' 
    });
  }
};
// controllers/calendarioController.js
import { buscarEventosPorPadre, crearEventoCalendario, buscarEventosPorPadreHitos } from '../models/calendarioModel.js';

export const obtenerEventos = async (req, res) => {
  try {
    // Extraemos el ID del padre directamente de la URL (ej. /api/calendario/5)
    const { padre_id } = req.params;

    if (!padre_id) {
      return res.status(400).json({ 
        success: false, 
        message: 'El ID del padre es requerido' 
      });
    }

    // Llamamos al modelo
    const eventos = await buscarEventosPorPadre(padre_id);

    // Retornamos el éxito con el arreglo de eventos
    return res.status(200).json({
      success: true,
      eventos: eventos
    });

  } catch (error) {
    console.error('Error en el controlador obtenerEventos:', error);
    return res.status(500).json({ 
      success: false, 
      message: 'Error interno del servidor al cargar el calendario' 
    });
  }
};

export const obtenerEventosHitos = async (req, res) => {
  try {
    const { padre_id } = req.params;

    if (!padre_id) {
      return res.status(400).json({ 
        success: false, 
        message: 'El ID del padre es requerido' 
      });
    }

    // Llamamos al modelo
    const eventosHitos = await buscarEventosPorPadreHitos(padre_id);

    // Retornamos el éxito con el arreglo de eventos
    return res.status(200).json({
      success: true,
      eventos: eventosHitos
    });

  } catch (error) {
    console.error('Error en el controlador obtenerEventosHitos:', error);
    return res.status(500).json({ 
      success: false, 
      message: 'Error interno del servidor al cargar los hitos del calendario' 
    });
  }
};

export const crearEvento = async (req, res) => {
  try {
    // Extraemos los datos del cuerpo de la petición
    const { padre_id, titulo, fecha_inicio, fecha_fin, es_hito_app, descripcion } = req.body;

    // Validación básica: requerimos al menos a quién pertenece, título y cuándo empieza
    if (!padre_id || !titulo || !fecha_inicio) {
      return res.status(400).json({ 
        success: false, 
        message: 'Faltan datos obligatorios: padre_id, titulo o fecha_inicio' 
      });
    }

    // Llamamos al modelo pasándole el objeto completo
    const nuevoEventoId = await crearEventoCalendario({
      padre_id,
      titulo,
      fecha_inicio,
      fecha_fin,
      es_hito_app,
      descripcion
    });

    // Retornamos éxito (201 Created)
    return res.status(201).json({
      success: true,
      message: 'Evento creado exitosamente',
      evento: {
        id: nuevoEventoId,
        padre_id,
        titulo,
        fecha_inicio,
        fecha_fin,
        es_hito_app,
        descripcion
      }
    });

  } catch (error) {
    console.error('Error en el controlador crearEvento:', error);
    return res.status(500).json({ 
      success: false, 
      message: 'Error interno del servidor al crear el evento' 
    });
  }
};
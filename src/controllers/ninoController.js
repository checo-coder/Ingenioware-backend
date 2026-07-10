import { obtenerNinosPorPadre, crearNino, actualizarPinNino, modificarMonedasNino, verificarCredencialesNino ,obtenerNinoPorId, obtenerMensajesNino, marcarMensajeComoLeido, obtenerInventarioNino, actualizarEstadoEquipado, obtenerMedallasNino, actualizarPerfilNino } from '../models/ninoModel.js';

export const getNinosPorPadre = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Llamamos a nuestro modelo
    const ninos = await obtenerNinosPorPadre(id);
    
    // Devolvemos el resultado al frontend
    res.json({ success: true, ninos });

  } catch (error) {
    console.error("🚩 Error en getNinosPorPadre:", error);
    res.status(500).json({ 
      success: false, 
      message: 'Error interno del servidor al consultar la familia' 
    });
  }
};

export const registrarNino = async (req, res) => {
  try {
    const { 
      padre_id, nombre, apodo, fecha_nacimiento, 
      avatar_emoji, pin, color_favorito, nivel_dificultad 
    } = req.body;

    // Validación estricta de campos obligatorios en la BD
    if (!padre_id || !nombre || !fecha_nacimiento || !pin) {
      return res.status(400).json({ 
        success: false, 
        message: 'Faltan datos obligatorios (Nombre, Fecha de nacimiento o PIN)' 
      });
    }

    if (pin.length !== 4) {
      return res.status(400).json({ 
        success: false, 
        message: 'El PIN debe ser exactamente de 4 dígitos' 
      });
    }

    const ninoId = await crearNino({
      padre_id, nombre, apodo, fecha_nacimiento, 
      avatar_emoji, pin, color_favorito, nivel_dificultad
    });

    res.status(201).json({ 
      success: true, 
      message: '¡Perfil de hijo creado exitosamente!', 
      ninoId 
    });

  } catch (error) {
    console.error("🚩 Error en registrarNino:", error);
    res.status(500).json({ 
      success: false, 
      message: 'Error interno del servidor al registrar el perfil' 
    });
  }
};



export const cambiarPin = async (req, res) => {
  try {
    const { id } = req.params; // El ID del niño viene en la URL
    const { pin } = req.body;  // El nuevo PIN viene en el JSON

    // Validación de seguridad
    if (!pin || pin.toString().length !== 4) {
      return res.status(400).json({ 
        success: false, 
        message: 'El PIN debe ser exactamente de 4 dígitos numéricos' 
      });
    }

    // Llamamos al modelo para que actualice la base de datos
    const actualizado = await actualizarPinNino(id, pin);

    if (actualizado) {
      res.json({ 
        success: true, 
        message: 'El PIN se ha actualizado correctamente' 
      });
    } else {
      res.status(404).json({ 
        success: false, 
        message: 'No se encontró el perfil del niño' 
      });
    }

  } catch (error) {
    console.error("🚩 Error en cambiarPin:", error);
    res.status(500).json({ 
      success: false, 
      message: 'Error interno del servidor al actualizar el PIN' 
    });
  }
};

export const actualizarMonedas = async (req, res) => {
  try {
    const { id } = req.params;
    const { cantidad, operacion } = req.body;
    
    // Validación de que nos manden los datos correctos
    if (cantidad === undefined || !operacion) {
      return res.status(400).json({ 
        success: false, 
        message: 'Faltan datos: se requiere la cantidad y la operación (sumar/restar)' 
      });
    }

    const actualizado = await modificarMonedasNino(id, cantidad, operacion);

    if (actualizado) {
      res.json({ 
        success: true, 
        message: 'Saldo de monedas actualizado correctamente' 
      });
    } else {
      res.status(404).json({ 
        success: false, 
        message: 'No se encontró el perfil del niño' 
      });
    }

  } catch (error) {
    console.error("🚩 Error en actualizarMonedas:", error);
    res.status(500).json({ 
      success: false, 
      message: 'Error interno del servidor al actualizar las monedas' 
    });
  }
};


export const loginNino = async (req, res) => {
  try {
    const { nino_id, pin } = req.body;

    // 1. Validar que nos manden los dos datos
    if (!nino_id || !pin) {
      return res.status(400).json({ 
        success: false, 
        message: 'Por favor ingresa el PIN de seguridad' 
      });
    }

    // 2. Ir a la base de datos a revisar
    const nino = await verificarCredencialesNino(nino_id, pin);

    // 3. Responder al celular
    if (nino) {
      res.json({ 
        success: true, 
        message: '¡Bienvenido!', 
        nino: nino // Mandamos toda la info del niño para el contexto
      });
    } else {
      // Código 401 significa "No Autorizado"
      res.status(401).json({ 
        success: false, 
        message: 'El PIN es incorrecto, inténtalo de nuevo.' 
      });
    }

  } catch (error) {
    console.error("🚩 Error en loginNino:", error);
    res.status(500).json({ 
      success: false, 
      message: 'Error interno del servidor al verificar el PIN' 
    });
  }
};

export const getNino = async (req, res) => {
  try {
    const { id } = req.params;
    const nino = await obtenerNinoPorId(id);
    
    if (nino) {
      res.json({ success: true, nino });
    } else {
      res.status(404).json({ success: false, message: 'Niño no encontrado' });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error del servidor' });
  }
};

// 2. Controlador para obtener el buzón de mensajes
export const getMensajes = async (req, res) => {
  try {
    const { id } = req.params;
    const mensajes = await obtenerMensajesNino(id);
    res.json({ success: true, mensajes });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error al obtener mensajes' });
  }
};

// 3. Controlador para marcar como leído (y sumar monedas si hay regalo)
export const marcarLeido = async (req, res) => {
  try {
    const { id } = req.params;
    
    // NOTA PARA BACKEND: Si quieren ser súper estrictos, aquí podrían
    // verificar si el mensaje tenía "monedas_regalo" y sumarlas al niño
    // mediante otra consulta SQL antes de marcarlo como leído.
    
    const actualizado = await marcarMensajeComoLeido(id);
    res.json({ success: actualizado });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error al actualizar mensaje' });
  }
};

// Obtener el armario del niño
export const getInventario = async (req, res) => {
  try {
    const { id } = req.params;
    const inventario = await obtenerInventarioNino(id);
    res.json({ success: true, inventario });
  } catch (error) {
    console.error("Error al obtener inventario:", error);
    res.status(500).json({ success: false, message: 'Error al obtener el armario' });
  }
};

// Equipar / Desequipar
export const toggleEquipar = async (req, res) => {
  try {
    const { nino_id, inventario_id, tipo, equipar } = req.body;
    
    if (!nino_id || !inventario_id || !tipo) {
      return res.status(400).json({ success: false, message: 'Faltan datos requeridos' });
    }

    const actualizado = await actualizarEstadoEquipado(nino_id, inventario_id, tipo, equipar);
    
    res.json({ success: actualizado });
  } catch (error) {
    console.error("Error al equipar ítem:", error);
    res.status(500).json({ success: false, message: 'Error al cambiar la ropa' });
  }
};

export const getMedallas = async (req, res) => {
  try {
    const { id } = req.params;
    const medallas = await obtenerMedallasNino(id);
    res.json({ success: true, medallas });
  } catch (error) {
    console.error("Error al obtener medallas:", error);
    res.status(500).json({ success: false, message: 'Error al cargar los logros' });
  }
};

export const actualizarPerfil = async (req, res) => {
  try {
    const { id } = req.params;
    const { avatar_emoji, color_favorito } = req.body;

    // Validación básica de seguridad
    if (!avatar_emoji || !color_favorito) {
      return res.status(400).json({ 
        success: false, 
        message: 'El emoji y el color son obligatorios.' 
      });
    }


    await actualizarPerfilNino(id, avatar_emoji, color_favorito);

    // Respondemos al celular (Frontend)
    res.json({ 
      success: true, 
      message: '¡Perfil actualizado con éxito!',
      nino: { avatar_emoji, color_favorito } 
    });

  } catch (error) {
    console.error("Error al actualizar el perfil en el controlador:", error);
    res.status(500).json({ success: false, message: 'Error interno en el servidor' });
  }
};
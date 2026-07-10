import { obtenerNinosPorPadre, obtenerAlertasPadre, obtenerResumenBasico, obtenerCompletadasPorArea, obtenerTotalesDisponiblesPorArea, obtenerUltimasMedallas } from '../models/padreModel.js';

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

export const getProgresoNino = async (req, res) => {
  const { ninoId } = req.params;

  try {
    // 1. Ejecutamos todas las consultas en paralelo usando Promise.all
    const [
      resumen, 
      totalesPorArea, 
      completadasPorArea, 
      medallasRecientes
    ] = await Promise.all([
      obtenerResumenBasico(ninoId),
      obtenerTotalesDisponiblesPorArea(),
      obtenerCompletadasPorArea(ninoId),
      obtenerUltimasMedallas(ninoId, 4)
    ]);

    // 2. Estructura base para garantizar que el Frontend siempre reciba las 3 áreas
    const progresoAreas = {
      finanzas: { completadas: 0, total: 0, porcentaje: 0 },
      gestion_proyectos: { completadas: 0, total: 0, porcentaje: 0 },
      valores: { completadas: 0, total: 0, porcentaje: 0 }
    };

    // 3. Mapeamos los totales disponibles en la BD
    totalesPorArea.forEach(row => {
      if (progresoAreas[row.area]) {
        progresoAreas[row.area].total = row.total_disponible;
      }
    });

    // 4. Mapeamos las completadas por el niño y calculamos el porcentaje de avance
    completadasPorArea.forEach(row => {
      if (progresoAreas[row.area]) {
        progresoAreas[row.area].completadas = row.completadas;
        
        const total = progresoAreas[row.area].total;
        // Evitamos dividir por cero si un área aún no tiene actividades publicadas
        progresoAreas[row.area].porcentaje = total > 0 
          ? Math.round((row.completadas / total) * 100) 
          : 0;
      }
    });

    // 5. Formateamos las medallas (agregando un color visual por defecto)
    const medallasFormateadas = medallasRecientes.map(m => ({
      id: m.id,
      nombre: m.nombre,
      icono: m.icono,
      fecha: m.fecha_ganada,
      color: "#F59E0B" 
    }));

    // 6. Enviamos la respuesta final al frontend
    res.json({
      success: true,
      data: {
        resumen: {
          monedas_actuales: resumen.monedas,
          actividades_hoy: parseInt(resumen.actividades_hoy),
          total_actividades: parseInt(resumen.total_actividades)
        },
        progreso_areas: progresoAreas,
        medallas_recientes: medallasFormateadas
      }
    });

  } catch (error) {
    console.error("Error al obtener el dashboard del padre:", error);
    res.status(500).json({ 
      success: false, 
      message: "Error interno al calcular las estadísticas del progreso." 
    });
  }
};
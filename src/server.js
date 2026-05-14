import express from 'express'; // Importa Express para crear el servidor
import dotenv from 'dotenv'; // Importa dotenv para manejar variables de entorno
import cors from 'cors'; // Importa el paquete CORS para manejar las solicitudes desde el frontend
import './config/db.js'; // Importa la configuración de la base de datos (esto ejecutará el código que conecta a PostgreSQL)
import authRoutes from './routes/authRoutes.js';
dotenv.config(); // Carga las variables de tu archivo .env

const app = express();
app.use(cors()); 
app.use(express.json()); 

// --- Middlewares  ---




// --- Rutas ---
// Ruta de prueba para verificar que todo funciona

app.use('/api/auth', authRoutes);


app.get('/api/health', (req, res) => {
    res.status(200).json({ 
        estado: 'OK', 
        mensaje: 'El servidor está en funcionamiento y listo para el WMS.' 
    });
    console.log('Ruta /api/health accedida - Servidor funcionando correctamente');
});

// --- Arranque del Servidor ---
const PORT = process.env.PORT || 4000;

app.listen(PORT, () => {
    console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
});
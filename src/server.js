import express from 'express'; // Importa Express para crear el servidor
import dotenv from 'dotenv'; // Importa dotenv para manejar variables de entorno
import cors from 'cors'; // Importa el paquete CORS para manejar las solicitudes desde el frontend
import './config/db.js'; // Importa la configuración de la base de datos (esto ejecutará el código que conecta a PostgreSQL)
import authRoutes from './routes/authRoutes.js';
import cookieParser from 'cookie-parser';
import calendarioRoutes from './routes/calendarioRoutes.js';
import ninoRoutes from './routes/ninoRoutes.js';
import momentoRoutes from './routes/momentoRoutes.js';
import tiendaRoutes from './routes/tiendaRoutes.js';
import padreRoutes from './routes/padreRoutes.js';
import rutaRoutes from './routes/rutaRoutes.js';
dotenv.config(); // Carga las variables de tu archivo .env

const app = express();
app.use(cors({
  origin: 'http://localhost:3000', // La URL exacta de tu frontend en Vite cuuando lo hagamos en producción, cambiará a la URL de tu hosting
  credentials: true // Permite el intercambio de cookies
}));
app.use(express.json()); 
app.use(cookieParser());

// --- Middlewares  ---




// --- Rutas ---
// Ruta de prueba para verificar que todo funciona

app.use('/api/auth', authRoutes);

app.use('/api/calendario', calendarioRoutes);

app.use('/api/ninos', ninoRoutes);

app.use('/api/momentos', momentoRoutes);

app.use('/api/tienda', tiendaRoutes);

app.use('/api/padres', padreRoutes);

app.use('/api/rutas', rutaRoutes);




app.get('/api/health', (req, res) => {
    res.status(200).json({ 
        estado: 'OK', 
        mensaje: 'El servidor está en funcionamiento y listo para el WMS.' 
    });
    console.log('Ruta /api/health accedida - Servidor funcionando correctamente');
});

app.get('/', (req, res) => {
    res.send('¡El servidor de la API está vivo y conectado al túnel! 🚀');
});

// --- Arranque del Servidor ---
const PORT = process.env.PORT || 4000;

app.listen(PORT, () => {
    console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
});
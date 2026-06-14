import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();



// Creamos un "Pool" de conexiones. 
export const pool = mysql.createPool({
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    database: process.env.DB_NAME,


    waitForConnections: true,    // Si no hay conexiones libres, pone la petición en fila
    connectionLimit: 10,         // Máximo de conexiones simultáneas (10 es ideal para empezar)
    queueLimit: 0              // Sin límite de peticiones en fila (0 significa infinito)
});

// Comprobamos la conexión apenas arranque el servidor
pool.getConnection()
  .then(connection => {
    console.log('✅ Base de datos conectada con éxito');
    connection.release(); // Siempre debemos liberar la conexión inicial
  })
  .catch(err => {
    console.error('❌ Error al conectar con la base de datos:', err.message);
  });

// Exportamos un método para hacer consultas seguras
export const query = (text, params) => pool.query(text, params);
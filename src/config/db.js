import  pg  from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const { Pool } = pg;

// Creamos un "Pool" de conexiones. 
const pool = new Pool({
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    database: process.env.DB_NAME,
});

// Comprobamos la conexión apenas arranque el servidor
pool.connect((err, client, release) => {
    if (err) {
        console.error('❌ Error al conectar con la base de datos:', err.stack);
    } else {
        console.log('📦 Conectado exitosamente a PostgreSQL');
        release(); // Liberamos el cliente temporal
    }
});

// Exportamos un método para hacer consultas seguras
export const query = (text, params) => pool.query(text, params);
import { query } from '../config/db.js';

// En model unicamente definimos querys para la base de datos sergio del futuro, no lógica de negocio ni validaciones. Eso lo hacemos en el controller.

// Función para buscar un usuario por su correo electrónico (usada en el Login)
export const buscarUsuarioPorEmail = async (email) => {
    const text = 'SELECT * FROM usuarios WHERE email = $1 and estado = true';
    const values = [email];
    
    const result = await query(text, values);
    return result.rows[0]; // Retorna el usuario si existe, o undefined si no
};

// Función para crear un nuevo usuario (usada en el Registro)
export const crearUsuario = async (email, passwordHash, rol = 'empleado') => {
    const text = `
        INSERT INTO usuarios (email, password_hash, rol) 
        VALUES ($1, $2, $3) 
        RETURNING id, email, rol, creado_en
    `;
    const values = [email, passwordHash, rol];
    
    const result = await query(text, values);
    return result.rows[0]; // Retornamos los datos del usuario creado 
};
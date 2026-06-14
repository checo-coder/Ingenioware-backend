import { query } from '../config/db.js';

// En model unicamente definimos querys para la base de datos sergio del futuro, no lógica de negocio ni validaciones. Eso lo hacemos en el controller.

// Función para buscar un usuario por su correo electrónico (usada en el Login)
export const buscarUsuarioPorEmail = async (email) => {
    const text = 'SELECT * FROM padres WHERE email = ?';
    const values = [email];
    
    const [result] = await query(text, values);
    return result[0]; // Retorna el usuario si existe, o undefined si no
};


export const buscarUsuarioPorId = async (id) => {
    const text = 'SELECT id, primer_nombre, segundo_nombre, ap_padre, am_padre, email, pin_seguridad FROM padres WHERE id = ?';
    const [result] = await query(text, [id]);
    
    return result[0]; // Retorna el usuario si existe, o undefined si no
};

// Función para crear un nuevo usuario (usada en el Registro)
export const crearUsuario = async (primer_nombre, segundo_nombre, ap_padre, am_padre, email, passwordHash, pin_seguridad) => {
    const text = `
        INSERT INTO padres (primer_nombre, segundo_nombre, ap_padre, am_padre, email, password, pin_seguridad) 
        VALUES (?, ?, ?, ?, ?, ?, ?) 
    `;
    const values = [primer_nombre, segundo_nombre, ap_padre, am_padre, email, passwordHash, pin_seguridad]; // Asegúrate de que el campo en la base de datos se llame "creado_at" o ajusta el nombre aquí

    const [result] = await query(text, values);
    return {
        id: result.insertId,
        primer_nombre: primer_nombre,
        ap_padre: ap_padre,
        email: email
    };
};

// Función para buscar a los hijos asociados a un padre
export const buscarHijosPorPadreId = async (id_padre) => {
    const text = 'SELECT id, nombre, apodo, fecha_nacimiento, avatar_emoji, monedas, pin, color_favorito, nivel_dificultad, genero FROM ninos WHERE padre_id = ?';
    const values = [id_padre];
    
    const [result] = await query(text, values);
    
    // Como un padre puede tener varios hijos, retornamos todo el arreglo completo, no solo el [0]
    return result || []; 
};




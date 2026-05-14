import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { buscarUsuarioPorEmail, crearUsuario } from '../models/userModel.js';

// --- CONTROLADOR DE REGISTRO ---
// SERGIO DEL futuro cuando registremos un usuario hacerlo desde postman o desde el frontend, no desde la base de datos directamente. Esto es para asegurarnos de que el proceso de cifrado de contraseña y validaciones se realicen correctamente. Si insertamos un usuario directamente en la base de datos sin cifrar la contraseña, ese usuario no podrá iniciar sesión porque el sistema espera un hash, no una contraseña en texto plano. Además, al registrar usuarios a través del controlador, podemos implementar validaciones adicionales (como verificar el formato del correo electrónico o la fortaleza de la contraseña) y asegurarnos de que se sigan las reglas de negocio establecidas.
export const registrar = async (req, res) => {
    try {
        const { email, password } = req.body;

        // 1. Verificamos si el usuario ya existe
        const usuarioExistente = await buscarUsuarioPorEmail(email);
        if (usuarioExistente) {
            return res.status(400).json({ error: 'El correo ya está en uso.' });
        }

        // 2. Ciframos la contraseña (El Salt se genera automáticamente con el costo de 10)
        const saltRounds = 10;
        const passwordHash = await bcrypt.hash(password, saltRounds);

        // 3. Guardamos el usuario en la base de datos
        const nuevoUsuario = await crearUsuario(email, passwordHash);

        res.status(201).json({
            mensaje: 'Usuario registrado exitosamente',
            usuario: nuevoUsuario // Retornamos los datos seguros (sin la contraseña)
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
};

// --- CONTROLADOR DE LOGIN ---
export const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        // 1. Buscamos al usuario por su correo
        const usuario = await buscarUsuarioPorEmail(email);
        
        // REGLA DE ORO: Mensaje genérico si falla el correo o la contraseña
        if (!usuario) {
            return res.status(401).json({ error: 'Correo o contraseña incorrectos.' });
        }

        // 2. Comparamos la contraseña en texto plano con el hash de la base de datos
        const passwordValida = await bcrypt.compare(password, usuario.password_hash);
        
        if (!passwordValida) {
            return res.status(401).json({ error: 'Correo o contraseña incorrectos.' });
        }

        // 3. Credenciales correctas: Generamos el Token (JWT)
        const token = jwt.sign(
            { id: usuario.id, email: usuario.email, rol: usuario.rol }, // Payload (datos del token)
            process.env.JWT_SECRET, // Firma con tu llave secreta
            { expiresIn: '2h' } // Tiempo de expiración por seguridad
        );

        // 4. Respondemos con el token y datos básicos
        res.status(200).json({
            mensaje: 'Inicio de sesión exitoso',
            token,
            usuario: {
                id: usuario.id,
                email: usuario.email,
                rol: usuario.rol
            }
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
};
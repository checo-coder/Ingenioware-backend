import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { buscarUsuarioPorEmail, crearUsuario, buscarUsuarioPorId, buscarHijosPorPadreId } from '../models/userModel.js';


// --- CONTROLADOR DE REGISTRO ---
// SERGIO DEL futuro cuando registremos un usuario hacerlo desde postman o desde el frontend, no desde la base de datos directamente. Esto es para asegurarnos de que el proceso de cifrado de contraseña y validaciones se realicen correctamente. Si insertamos un usuario directamente en la base de datos sin cifrar la contraseña, ese usuario no podrá iniciar sesión porque el sistema espera un hash, no una contraseña en texto plano. Además, al registrar usuarios a través del controlador, podemos implementar validaciones adicionales (como verificar el formato del correo electrónico o la fortaleza de la contraseña) y asegurarnos de que se sigan las reglas de negocio establecidas.
export const registrar = async (req, res) => {
    try {
        const {primer_nombre, segundo_nombre, apellido_paterno, apellido_materno, email, password, pin_seguridad, isMobile } = req.body;


        console.log('Datos recibidos para registro:', { primer_nombre, segundo_nombre, apellido_paterno, apellido_materno, email, password: '********', pin_seguridad: '********' });
        // 1. Verificamos si el usuario ya existe
        const usuarioExistente = await buscarUsuarioPorEmail(email);
        if (usuarioExistente) {
            return res.status(400).json({ error: 'El correo ya está en uso.' });
        }

        // 2. Ciframos la contraseña (El Salt se genera automáticamente con el costo de 10)
        const saltRounds = 10;
        const passwordHash = await bcrypt.hash(password, saltRounds);

        // 3. Guardamos el usuario en la base de datos

        const nuevoUsuario = await crearUsuario(primer_nombre, segundo_nombre, apellido_paterno, apellido_materno, email, passwordHash, pin_seguridad);

        if (isMobile) {
            const token = jwt.sign(
                { id: nuevoUsuario.id, email: nuevoUsuario.email, nombre: nuevoUsuario.primer_nombre }, // Payload con la información que quieres incluir en el token
                process.env.JWT_SECRET,
                { expiresIn: '2h' }
            );

        const userData = { 
            id: nuevoUsuario.id, 
            nombre: nuevoUsuario.primer_nombre, 
            ap_padre: nuevoUsuario.ap_padre 
        };

            return res.status(201).json({
                mensaje: 'Usuario registrado exitosamente',
                token: token, // Entregamos el token crudo a la app móvil
                usuario: userData
            });
        }else {

        res.status(201).json({
            mensaje: 'Usuario registrado exitosamente',
            usuario: nuevoUsuario // Retornamos los datos seguros (sin la contraseña)
        });
      }

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
};

// --- CONTROLADOR DE LOGIN ---
export const login = async (req, res) => {
    try {
        const { email, password, isMobile } = req.body;

        // 1. Buscamos al usuario por su correo
        const usuario = await buscarUsuarioPorEmail(email);
        
        // REGLA DE ORO: Mensaje genérico si falla el correo o la contraseña
        if (!usuario) {
            return res.status(401).json({ error: 'Correo o contraseña incorrectos.' });
        }

        // 2. Comparamos la contraseña en texto plano con el hash de la base de datos
        const passwordValida = await bcrypt.compare(password, usuario.password);
        
        if (!passwordValida) {
            return res.status(401).json({ error: 'Correo o contraseña incorrectos.' });
        }

        // 3. Credenciales correctas: Generamos el Token (JWT)
        const token = jwt.sign(
            { id: usuario.id, email: usuario.email }, // Payload (datos del token)
            process.env.JWT_SECRET, // Firma con tu llave secreta
            { expiresIn: '2h' } // Tiempo de expiración por seguridad
        );

        if (isMobile) {
            return res.json({ 
                mensaje: "Login exitoso. Sesión iniciada.", 
                token: token, // La app lo tomará y lo guardará en SecureStore
                user: { 
                    id: usuario.id, 
                    nombre: usuario.primer_nombre, 
                    segundo_nombre: usuario.segundo_nombre, 
                    ap_padre: usuario.ap_padre, 
                    am_padre: usuario.am_padre 
                }
            });
          }else {

        res.cookie('authToken', token, {
    httpOnly: true, // Prohíbe el acceso desde JavaScript (Protección XSS)
    secure: false, // true en producción (HTTPS) ahorita en localhost lo dejamos en false porque si no se destruye la cookie inmediatamente
    sameSite: 'lax', // Protege contra ataques CSRF
    maxAge: 2 * 60 * 60 * 1000 // 2 horas en milisegundos
  });

  // mensaje de éxito
  res.json({ mensaje: "Login exitoso. Sesión iniciada.", user: { id: usuario.id, nombre: usuario.primer_nombre, segundo_nombre: usuario.segundo_nombre, ap_padre: usuario.ap_padre, am_padre: usuario.am_padre } });
}

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
};

export const obtenerSesion = async (req, res) => {
  try {
    // 1. Usamos el modelo para obtener los datos crudos (req.usuarioId viene del middleware)
    const usuarioDB = await buscarUsuarioPorId(req.usuarioId);

    // 2. Si el modelo nos devolvió undefined, el usuario no existe
    if (!usuarioDB) {
      return res.status(404).json({ message: 'Usuario no encontrado' });
    }

    const hijosDB = await buscarHijosPorPadreId(req.usuarioId);

    // 3. Formateamos los datos para React (lógica de negocio)
    res.status(200).json({
      user: {
        id: usuarioDB.id, 
        nombre: `${usuarioDB.primer_nombre} ${usuarioDB.segundo_nombre || ''}`.trim(),
        apellidos: `${usuarioDB.ap_padre || ''} ${usuarioDB.am_padre || ''}`.trim(),
        email: usuarioDB.email,
        pin_seguridad: usuarioDB.pin_seguridad,
        hijos: hijosDB // Array vacío por ahora
      }
    });

  } catch (error) {
    console.error('Error al obtener sesión:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};


export const logout = (req, res) => {
  // clearCookie recibe el nombre exacto de tu cookie
  res.clearCookie('authToken', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax'
  });

  return res.status(200).json({ message: 'Sesión cerrada exitosamente' });
};
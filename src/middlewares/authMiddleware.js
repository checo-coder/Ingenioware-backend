import jwt from 'jsonwebtoken';

export const verificarSesion = (req, res, next) => {
  // 1. Buscamos el token en las Cookies (Perfecto para la versión Web)
  let token = req.cookies ? req.cookies.authToken : null;

  // 2. Si no hay cookie, buscamos en los Headers (Perfecto para tu App Móvil)
  // El formato que envía el celular es: "Bearer eyJhbGciOiJIUz..."
  if (!token && req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1]; // Cortamos la palabra "Bearer " para quedarnos solo con el código
  }

  // 3. Si después de buscar en ambos lados no hay nada, bloqueamos el acceso
  if (!token) {
    return res.status(401).json({ message: 'No autorizado. Por favor, inicia sesión.' });
  }

  try {
    // 4. Verificamos que el token sea auténtico y no haya expirado
    const decodificado = jwt.verify(token, process.env.JWT_SECRET); 
    
    // 5. Le inyectamos el ID del usuario a la petición (req).
    req.usuarioId = decodificado.id; 
    
    // 6. Todo en orden. Dejamos pasar la petición al controlador.
    next(); 

  } catch (error) {
    console.error('Error al verificar el token:', error.message);
    return res.status(401).json({ message: 'Sesión inválida o expirada.' });
  }
};
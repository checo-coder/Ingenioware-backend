// middleware/authMiddleware.js
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';

dotenv.config();
const SECRET_KEY = process.env.JWT_SECRET;



export const verificarToken = (req, res, next) => {
  // El frontend debe enviar el token en los headers como "Bearer <token>"
  const token = req.cookies.token;

  if (!token) {
    return res.status(403).json({ mensaje: "Se requiere un token de autenticación" });
  }

  try {
    // Si el token es válido, extraemos los datos del usuario
    const decoded = jwt.verify(token, SECRET_KEY);
    req.usuario = decoded; 
    next(); // Permite que la petición continúe hacia el controlador de certificados
  } catch (error) {
    return res.status(401).json({ mensaje: "Token inválido o expirado" });
  }
};
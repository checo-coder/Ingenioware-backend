import rateLimit from 'express-rate-limit';

// Creamos un middleware específico para la ruta de login, limitando a 5 intentos por IP cada 15 minutos
export const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // Tiempo: 15 minutos en milisegundos
    max: 5, // Límite: Máximo 5 intentos por IP durante ese tiempo
    message: {
        error: 'Demasiados intentos de inicio de sesión. Por favor, intenta de nuevo después de 15 minutos.'
    },
    standardHeaders: true, // Devuelve la información del límite en los headers (buena práctica)
    legacyHeaders: false,  // Deshabilita los headers antiguos (X-RateLimit-*)
});
// Reglas de identidad (las mismas que aplica el servidor del portal de verano).
// En producción esto se valida SOLO en el servidor, con el token de Google verificado
// (iss, aud, exp, email_verified, hd). Aquí se replica para que el prototipo muestre el comportamiento.

export const DOMINIO = 'continental.edu.pe';

export function esCorreoInstitucional(correo) {
  return /^[^\s@]+@continental\.edu\.pe$/i.test(String(correo).trim());
}

/** Código del estudiante = lo que va antes del @, en MAYÚSCULAS y con ceros a la izquierda hasta 8. */
export function codigoDesdeCorreo(correo) {
  if (!esCorreoInstitucional(correo)) return null;
  return String(correo).trim().split('@')[0].toUpperCase().padStart(8, '0');
}

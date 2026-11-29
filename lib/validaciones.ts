// Reglas de formato que deben coincidir con el backend (kodo-motors-backend).
// Funciones puras: cada validador devuelve el mensaje de error, o null si el valor es válido.

/** Placa peruana: tres caracteres (empieza con letra), guion y tres dígitos. Ej.: ABC-123, A1B-234 (vehiculo.model.js). */
export const FORMATO_PLACA = /^[A-Z][A-Z0-9]{2}-\d{3}$/;

export function validarPlaca(placa: string): string | null {
  const limpia = placa.trim().toUpperCase();
  if (!limpia) return 'La placa es obligatoria';
  if (!FORMATO_PLACA.test(limpia)) return 'La placa debe tener el formato ABC-123';
  return null;
}

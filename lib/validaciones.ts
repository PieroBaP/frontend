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

/** Límites de vehiculo.model.js. */
export const ANIO_MINIMO = 1990;
export const KILOMETRAJE_MAXIMO = 2000000;

/** El año máximo se calcula en cada uso: un modelo del año siguiente ya puede estar en circulación. */
export function anioMaximo(hoy: Date = new Date()): number {
  return hoy.getFullYear() + 1;
}

export function validarAnio(anio: number | '', hoy: Date = new Date()): string | null {
  if (anio === '') return 'El año es obligatorio';
  const maximo = anioMaximo(hoy);
  if (!Number.isInteger(anio) || anio < ANIO_MINIMO || anio > maximo) {
    return `El año debe ser un entero entre ${ANIO_MINIMO} y ${maximo}`;
  }
  return null;
}

export function validarKilometraje(km: number | ''): string | null {
  if (km === '') return 'El kilometraje es obligatorio';
  if (!Number.isInteger(km) || km < 0 || km > KILOMETRAJE_MAXIMO) {
    return `El kilometraje debe ser un entero de 0 a ${KILOMETRAJE_MAXIMO}`;
  }
  return null;
}

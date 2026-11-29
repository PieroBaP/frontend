// Reglas de agenda del flujo "Reservar cita" que deben coincidir con el backend (reserva.service.js).
// Funciones puras: todo se calcula con el reloj LOCAL, igual que el backend lo hace con el suyo.

const dosDigitos = (n: number) => String(n).padStart(2, '0');

/**
 * AAAA-MM-DD según el reloj local.
 * toISOString() usa UTC: en Lima (UTC-5), después de las 19:00 ya devuelve el día siguiente.
 */
export function fechaLocalISO(fecha: Date = new Date()): string {
  return `${fecha.getFullYear()}-${dosDigitos(fecha.getMonth() + 1)}-${dosDigitos(fecha.getDate())}`;
}

/** "AAAA-MM-DD" → Date a medianoche LOCAL, o null si no existe en el calendario (2026-02-30). */
export function parsearFecha(fecha: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(fecha);
  if (!m) return null;
  const [anio, mes, dia] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const d = new Date(anio, mes - 1, dia);
  const existe = d.getFullYear() === anio && d.getMonth() === mes - 1 && d.getDate() === dia;
  return existe ? d : null;
}

/** La fecha de la cita debe existir y no ser anterior a hoy (el atributo min del input no frena lo escrito a mano). */
export function validarFecha(fecha: string, hoy: Date = new Date()): string | null {
  if (!parsearFecha(fecha)) return 'Elige una fecha válida';
  if (fecha < fechaLocalISO(hoy)) return 'La fecha no puede ser anterior a hoy';
  return null;
}

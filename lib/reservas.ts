// Reglas del flujo "Reservar cita" que deben coincidir con el backend (reserva.service.js y la reserva pública).
// Funciones puras: no dependen de React ni de la red.
import { parsearFecha } from './agenda';
import { limpiarNombre } from './validaciones';

/** Las citas se agendan cada 30 minutos (:00 o :30), como exige el backend. */
const PASO_MINUTOS = 30;

const aMinutos = (hora: string) => {
  const [h, m] = hora.slice(0, 5).split(':').map(Number);
  return h * 60 + m;
};
const aHora = (minutos: number) => `${String(Math.floor(minutos / 60)).padStart(2, '0')}:${String(minutos % 60).padStart(2, '0')}`;

/** El backend acepta la hora solo como HH:MM. */
export function horaParaApi(hora: string): string {
  return hora.slice(0, 5);
}

interface HorarioSede {
  hora_apertura: string;
  hora_cierre: string;
  atiende_domingo: boolean | number;
}

/**
 * Turnos de una sede cada 30 minutos en los que el servicio EMPIEZA y TERMINA dentro del horario.
 * Domingo en una sede que no abre → ninguno. Es la misma regla que aplica el backend.
 */
export function turnosDeSede(sede: HorarioSede | undefined, duracionMin: number, fecha: string): string[] {
  if (!sede) return [];
  const dia = parsearFecha(fecha);
  if (!dia || (dia.getDay() === 0 && !sede.atiende_domingo)) return [];
  const apertura = aMinutos(sede.hora_apertura);
  const cierre = aMinutos(sede.hora_cierre);
  const primero = Math.ceil(apertura / PASO_MINUTOS) * PASO_MINUTOS;
  const turnos: string[] = [];
  for (let inicio = primero; inicio + Math.max(duracionMin, 0) <= cierre; inicio += PASO_MINUTOS) {
    turnos.push(aHora(inicio));
  }
  return turnos;
}

/** Un turno de hoy que ya pasó no se puede elegir (el backend lo rechazaría). */
export function turnoYaPaso(fecha: string, hora: string, ahora: Date = new Date()): boolean {
  const dia = parsearFecha(fecha);
  if (!dia) return true;
  const [h, m] = hora.split(':').map(Number);
  dia.setHours(h, m, 0, 0);
  return dia <= ahora;
}

export interface DatosReserva {
  sede_id: number;
  servicio_id: number;
  fecha: string;
  hora: string;
  observacion: string;
  nombre_contacto: string;
  telefono: string;
  email: string;
  acepta_whatsapp: boolean;
  placa: string;
  modelo: string;
  anio: number | '';
  kilometraje: number | '';
}

export interface PayloadReservaPublica {
  sede_id: number;
  servicio_id: number;
  fecha: string;
  hora: string;
  observacion?: string;
  cliente: { nombre: string; telefono: string; email: string | null; acepta_whatsapp: boolean };
  vehiculo: { placa: string; modelo: string; anio: number; kilometraje?: number };
}

/**
 * Cuerpo de POST /api/publico/reservas. Sin "estado" (nace pendiente) ni ids de cliente o vehículo:
 * el backend los busca por celular y placa, y nunca deja reservar con el auto de otra persona.
 */
export function payloadReservaPublica(d: DatosReserva): PayloadReservaPublica {
  const email = d.email.trim();
  const observacion = d.observacion.trim();
  return {
    sede_id: Number(d.sede_id),
    servicio_id: Number(d.servicio_id),
    fecha: d.fecha,
    hora: horaParaApi(d.hora),
    ...(observacion ? { observacion } : {}),
    cliente: {
      nombre: limpiarNombre(d.nombre_contacto),
      telefono: d.telefono.trim(),
      email: email || null,
      acepta_whatsapp: d.acepta_whatsapp,
    },
    vehiculo: {
      placa: d.placa.trim().toUpperCase(),
      modelo: d.modelo,
      anio: Number(d.anio),
      ...(d.kilometraje === '' ? {} : { kilometraje: Number(d.kilometraje) }),
    },
  };
}

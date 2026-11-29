// Reglas del flujo "Reservar cita" que deben coincidir con el backend (kodo-motors-backend).
// Funciones puras: no dependen de React ni de la red.

/** El backend acepta la hora solo como HH:MM (REGEX_HORA en reserva.model.js). */
export function horaParaApi(hora: string): string {
  return hora.slice(0, 5);
}

/** Cuerpo de POST /api/reservas. Sin "estado": el backend la crea como "pendiente" y el taller la confirma. */
export function payloadReserva(d: {
  fecha: string;
  hora: string;
  sede_id: number;
  servicio_id: number;
  vehiculo_id: number;
  observacion?: string;
}) {
  return {
    fecha: d.fecha,
    hora: horaParaApi(d.hora),
    sede_id: Number(d.sede_id),
    servicio_id: Number(d.servicio_id),
    vehiculo_id: Number(d.vehiculo_id),
    observacion: d.observacion || 'Reserva web Agenda Kodo',
  };
}

/** El vehículo cuya placa es EXACTAMENTE la escrita. Si no hay, undefined: nunca se usa "el primero de la lista". */
export function buscarVehiculoPorPlaca<T extends { placa: string }>(vehiculos: T[], placa: string): T | undefined {
  const buscada = placa.trim().toUpperCase();
  if (!buscada) return undefined;
  return vehiculos.find((v) => v.placa.trim().toUpperCase() === buscada);
}

/** Lo mínimo de una reserva que hace falta para saber si ocupa un turno. */
export interface ReservaAgenda {
  fecha: string;
  hora?: string;
  estado: string;
  sede?: { id: number };
  sede_id?: number;
}

/** El backend devuelve la sede anidada (sede.id); se acepta también sede_id por compatibilidad. */
export function sedeDeReserva(r: ReservaAgenda): number | undefined {
  return r.sede?.id ?? r.sede_id;
}

/** Un turno está ocupado si hay una reserva vigente (pendiente o confirmada) en la misma sede, fecha y hora. */
export function turnoOcupado(reservas: ReservaAgenda[], sedeId: number, fecha: string, hora: string): boolean {
  return reservas.some(
    (r) =>
      sedeDeReserva(r) === sedeId &&
      r.fecha === fecha &&
      r.hora?.slice(0, 5) === hora.slice(0, 5) &&
      (r.estado === 'pendiente' || r.estado === 'confirmada')
  );
}

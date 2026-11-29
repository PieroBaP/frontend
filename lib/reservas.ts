// Reglas del flujo "Reservar cita" que deben coincidir con el backend (kodo-motors-backend).
// Funciones puras: no dependen de React ni de la red.

/** El backend acepta la hora solo como HH:MM (REGEX_HORA en reserva.model.js). */
export function horaParaApi(hora: string): string {
  return hora.slice(0, 5);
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

// Reglas del flujo "Reservar cita" que deben coincidir con el backend (kodo-motors-backend).
// Funciones puras: no dependen de React ni de la red.

/** El backend acepta la hora solo como HH:MM (REGEX_HORA en reserva.model.js). */
export function horaParaApi(hora: string): string {
  return hora.slice(0, 5);
}

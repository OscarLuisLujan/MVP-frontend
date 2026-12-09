import http from './http'

export function crear(datos) {
  // { id_salida, cantidad_personas, nombre_contacto, telefono_contacto, observaciones?, participantes: [...] }
  return http.post('/reservas', datos).then((r) => r.data)
}

export function misReservas(params = {}) {
  return http.get('/reservas/mis-reservas', { params }).then((r) => r.data)
}

export function obtener(id) {
  return http.get(`/reservas/${id}`).then((r) => r.data)
}

export function editarContacto(id, datos) {
  return http.patch(`/reservas/${id}/contacto`, datos).then((r) => r.data)
}

export function cancelar(id) {
  return http.patch(`/reservas/${id}/cancelar`).then((r) => r.data)
}

export function listarDeEmpresa(params = {}) {
  return http.get('/reservas/empresa', { params }).then((r) => r.data)
}

export function listarTodas(params = {}) {
  return http.get('/reservas/admin/todas', { params }).then((r) => r.data)
}

export function cambiarEstadoAdmin(id, estado, motivo) {
  return http.patch(`/reservas/${id}/estado`, { estado, motivo }).then((r) => r.data)
}

export const participantes = {
  porReserva: (idReserva) => http.get(`/participantes/reserva/${idReserva}`).then((r) => r.data),
  editar: (id, datos) => http.patch(`/participantes/${id}`, datos).then((r) => r.data),
}

export const ESTADOS_RESERVA = {
  pendiente_pago: { etiqueta: 'Pendiente de pago', clase: 'warn' },
  pendiente_revision: { etiqueta: 'En revisión', clase: 'warn' },
  confirmada: { etiqueta: 'Confirmada', clase: 'ok' },
  rechazada: { etiqueta: 'Comprobante rechazado', clase: 'danger' },
  cancelada: { etiqueta: 'Cancelada', clase: 'danger' },
  anulada: { etiqueta: 'Anulada', clase: 'danger' },
}

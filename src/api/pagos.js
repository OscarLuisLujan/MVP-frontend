import http from './http'

export function registrarAnticipo({ id_reserva, monto, comprobante }) {
  const form = new FormData()
  form.append('id_reserva', id_reserva)
  form.append('monto', monto)
  form.append('comprobante', comprobante)
  return http.post('/pagos', form).then((r) => r.data)
}

export function listarPorReserva(idReserva) {
  return http.get(`/pagos/reserva/${idReserva}`).then((r) => r.data)
}

export function ultimoRechazo(idReserva) {
  return http.get(`/pagos/reserva/${idReserva}/ultimo-rechazo`).then((r) => r.data)
}

export function listarTodos(params = {}) {
  return http.get('/pagos/admin/todos', { params }).then((r) => r.data)
}

export function verificar(id, aprobado, motivo) {
  return http.patch(`/pagos/${id}/verificar`, aprobado ? { aprobado } : { aprobado, motivo }).then((r) => r.data)
}

export function registrarReembolso({ id_reserva, monto, comprobante, observaciones }) {
  const form = new FormData()
  form.append('id_reserva', id_reserva)
  form.append('monto', monto)
  if (comprobante) form.append('comprobante', comprobante)
  if (observaciones) form.append('observaciones', observaciones)
  return http.post('/pagos/reembolso', form).then((r) => r.data)
}

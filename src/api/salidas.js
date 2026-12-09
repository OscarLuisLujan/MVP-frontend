import http from './http'

export function listarPorPaquete(idPaquete, params = {}) {
  return http.get(`/salidas/paquete/${idPaquete}`, { params }).then((r) => r.data)
}

export function obtener(id) {
  return http.get(`/salidas/${id}`).then((r) => r.data)
}

export function crear(datos) {
  return http.post('/salidas', datos).then((r) => r.data)
}

export function editar(id, datos) {
  return http.patch(`/salidas/${id}`, datos).then((r) => r.data)
}

export function cambiarEstado(id, estado) {
  return http.patch(`/salidas/${id}/estado`, { estado }).then((r) => r.data)
}

export function eliminar(id) {
  return http.delete(`/salidas/${id}`).then((r) => r.data)
}

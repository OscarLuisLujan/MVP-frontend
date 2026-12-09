import http from './http'

// Catálogo público (paginado): q, id_departamento, id_municipio, id_empresa, page, limit, orden
export function listarCatalogo(params = {}) {
  return http.get('/paquetes', { params }).then((r) => r.data)
}

export function obtenerPorId(id) {
  return http.get(`/paquetes/${id}`).then((r) => r.data)
}

export function obtenerPorCodigo(codigo) {
  return http.get(`/paquetes/codigo/${codigo}`).then((r) => r.data)
}

// Panel empresa / superadmin
export function listarMios(params = {}) {
  return http.get('/paquetes/mios/lista', { params }).then((r) => r.data)
}

export function obtenerFichaPrivada(id) {
  return http.get(`/paquetes/mios/${id}`).then((r) => r.data)
}

export function crear(datos) {
  return http.post('/paquetes', datos).then((r) => r.data)
}

export function editar(id, datos) {
  return http.patch(`/paquetes/${id}`, datos).then((r) => r.data)
}

export function enviarAprobacion(id) {
  return http.post(`/paquetes/${id}/enviar-aprobacion`).then((r) => r.data)
}

export function archivar(id) {
  return http.patch(`/paquetes/${id}/archivar`).then((r) => r.data)
}

export function actividadesConHorarios(id) {
  return http.get(`/paquetes/${id}/actividades-con-horarios`).then((r) => r.data)
}

// Superadmin
export function listarPendientes(params = {}) {
  return http.get('/paquetes/admin/pendientes', { params }).then((r) => r.data)
}

export function resolverAprobacion(id, aprobado, motivo) {
  return http.patch(`/paquetes/${id}/aprobacion`, { aprobado, motivo }).then((r) => r.data)
}

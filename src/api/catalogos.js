import http from './http'

// Ubicaciones
export const ubicaciones = {
  departamentos: (params = {}) => http.get('/ubicaciones/departamentos', { params }).then((r) => r.data),
  municipios: (idDepartamento) =>
    http
      .get('/ubicaciones/municipios', { params: idDepartamento ? { id_departamento: idDepartamento } : {} })
      .then((r) => r.data),
  crearDepartamento: (datos) => http.post('/ubicaciones/departamentos', datos).then((r) => r.data),
  editarDepartamento: (id, datos) => http.patch(`/ubicaciones/departamentos/${id}`, datos).then((r) => r.data),
  eliminarDepartamento: (id) => http.delete(`/ubicaciones/departamentos/${id}`).then((r) => r.data),
  crearMunicipio: (datos) => http.post('/ubicaciones/municipios', datos).then((r) => r.data),
  editarMunicipio: (id, datos) => http.patch(`/ubicaciones/municipios/${id}`, datos).then((r) => r.data),
  eliminarMunicipio: (id) => http.delete(`/ubicaciones/municipios/${id}`).then((r) => r.data),
}

// Actividades
export const actividades = {
  listar: () => http.get('/actividades').then((r) => r.data),
  obtener: (id) => http.get(`/actividades/${id}`).then((r) => r.data),
  crear: (datos) => http.post('/actividades', datos).then((r) => r.data),
  editar: (id, datos) => http.patch(`/actividades/${id}`, datos).then((r) => r.data),
  eliminar: (id) => http.delete(`/actividades/${id}`).then((r) => r.data),
}

// Servicios
export const servicios = {
  listar: () => http.get('/servicios').then((r) => r.data),
  obtener: (id) => http.get(`/servicios/${id}`).then((r) => r.data),
  crear: (datos) => http.post('/servicios', datos).then((r) => r.data),
  editar: (id, datos) => http.patch(`/servicios/${id}`, datos).then((r) => r.data),
  eliminar: (id) => http.delete(`/servicios/${id}`).then((r) => r.data),
}

// Horarios de actividades dentro de una salida
export const horarios = {
  porSalida: (idSalida) => http.get(`/horarios/salida/${idSalida}`).then((r) => r.data),
  obtener: (id) => http.get(`/horarios/${id}`).then((r) => r.data),
  crear: (datos) => http.post('/horarios', datos).then((r) => r.data),
  editar: (id, datos) => http.patch(`/horarios/${id}`, datos).then((r) => r.data),
  eliminar: (id) => http.delete(`/horarios/${id}`).then((r) => r.data),
}

// Imágenes de paquete
export const imagenes = {
  porPaquete: (idPaquete) => http.get(`/imagenes/paquete/${idPaquete}`).then((r) => r.data),
  subir: (idPaquete, archivos, { descripcion, esPortada } = {}) => {
    const form = new FormData()
    for (const archivo of archivos) form.append('imagenes', archivo)
    if (descripcion) form.append('descripcion', descripcion)
    if (esPortada !== undefined) form.append('es_portada', String(esPortada))
    return http.post(`/imagenes/paquete/${idPaquete}`, form).then((r) => r.data)
  },
  editar: (id, datos) => http.patch(`/imagenes/${id}`, datos).then((r) => r.data),
  eliminar: (id) => http.delete(`/imagenes/${id}`).then((r) => r.data),
}

// Soporte
export const soporte = {
  listarActivos: () => http.get('/soporte').then((r) => r.data),
  listarTodos: (params = {}) => http.get('/soporte/admin/todos', { params }).then((r) => r.data),
  obtener: (id) => http.get(`/soporte/admin/${id}`).then((r) => r.data),
  crear: (datos) => http.post('/soporte', datos).then((r) => r.data),
  editar: (id, datos) => http.patch(`/soporte/${id}`, datos).then((r) => r.data),
  desactivar: (id) => http.patch(`/soporte/${id}/desactivar`).then((r) => r.data),
}

import http from './http'

export const empresas = {
  listar: (params = {}) => http.get('/empresas', { params }).then((r) => r.data),
  obtener: (id) => http.get(`/empresas/${id}`).then((r) => r.data),
  crear: (datos) => http.post('/empresas', datos).then((r) => r.data),
  editar: (id, datos) => http.patch(`/empresas/${id}`, datos).then((r) => r.data),
  verificar: (id, verificada) => http.patch(`/empresas/${id}/verificar`, { verificada }).then((r) => r.data),
  cambiarEstado: (id, estado) => http.patch(`/empresas/${id}/estado`, { estado }).then((r) => r.data),
}

export const usuarios = {
  listar: (params = {}) => http.get('/usuarios', { params }).then((r) => r.data),
  obtener: (id) => http.get(`/usuarios/${id}`).then((r) => r.data),
  crearDeEmpresa: (datos) => http.post('/usuarios/empresa', datos).then((r) => r.data),
  editar: (id, datos) => http.patch(`/usuarios/${id}`, datos).then((r) => r.data),
  cambiarEstado: (id, estado) => http.patch(`/usuarios/${id}/estado`, { estado }).then((r) => r.data),
  restablecerPassword: (id, password) => http.patch(`/usuarios/${id}/reset-password`, { password }).then((r) => r.data),
}

export const liquidaciones = {
  generar: (idSalida) => http.post('/liquidaciones/generar', { id_salida: idSalida }).then((r) => r.data),
  listar: (params = {}) => http.get('/liquidaciones', { params }).then((r) => r.data),
  obtener: (id) => http.get(`/liquidaciones/${id}`).then((r) => r.data),
  transferir: (id, { comprobante, comprobante_transferencia } = {}) => {
    const form = new FormData()
    if (comprobante) form.append('comprobante', comprobante)
    if (comprobante_transferencia) form.append('comprobante_transferencia', comprobante_transferencia)
    return http.patch(`/liquidaciones/${id}/transferir`, form).then((r) => r.data)
  },
}

export const observaciones = {
  porPaquete: (idPaquete, params = {}) => http.get(`/observaciones/paquete/${idPaquete}`, { params }).then((r) => r.data),
  porReserva: (idReserva) => http.get(`/observaciones/reserva/${idReserva}`).then((r) => r.data),
  crear: (datos) => http.post('/observaciones', datos).then((r) => r.data),
  editar: (id, datos) => http.patch(`/observaciones/${id}`, datos).then((r) => r.data),
  eliminar: (id) => http.delete(`/observaciones/${id}`).then((r) => r.data),
}

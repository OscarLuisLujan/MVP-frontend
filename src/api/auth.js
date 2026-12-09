import http from './http'

export function login(correo, password) {
  return http.post('/auth/login', { correo, password }).then((r) => r.data)
}

export function registrar(datos) {
  // datos: { nombres, apellidos, correo, password, telefono? }
  return http.post('/auth/register', datos).then((r) => r.data)
}

export function obtenerPerfil() {
  return http.get('/auth/me').then((r) => r.data)
}

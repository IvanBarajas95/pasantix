/**
 * CP-035 Prueba de ESTRÉS (k6): sube progresivamente hasta 150 usuarios
 * consultando el módulo de estadísticas (5 consultas SQL por petición) con
 * el token del administrador, para encontrar el punto en que el servicio se degrada.
 * Criterios: 95 % < 1000 ms y menos de 1 % de errores con 150 usuarios.
 * Uso: k6 run -e URL=http://localhost:3000 estres-estadisticas.js
 */
import http from 'k6/http';
import { check, sleep } from 'k6';

const URL = __ENV.URL || 'http://localhost:3000';

export const options = {
  stages: [
    { duration: '10s', target: 50 },
    { duration: '10s', target: 100 },
    { duration: '10s', target: 150 },
    { duration: '10s', target: 150 },
    { duration: '5s', target: 0 }
  ],
  thresholds: {
    http_req_duration: ['p(95)<1000'],
    http_req_failed: ['rate<0.01']
  }
};

/** Se inicia sesión UNA vez y todos los usuarios virtuales comparten el token. */
export function setup() {
  const login = http.post(`${URL}/api/auth/login`,
    JSON.stringify({ correo: 'admin@pasantix.co', contrasena: 'Pasantix2026*' }),
    { headers: { 'Content-Type': 'application/json' } });
  return { token: login.json('datos.token') };
}

export default function (datos) {
  const respuesta = http.get(`${URL}/api/estadisticas`, { headers: { Authorization: `Bearer ${datos.token}` } });
  check(respuesta, {
    'estado 200': (r) => r.status === 200,
    'trae indicadores': (r) => r.json('datos.alcance') === 'SISTEMA'
  });
  sleep(0.5);
}

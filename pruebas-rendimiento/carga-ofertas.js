/**
 * CP-034 Prueba de CARGA (k6): 50 usuarios virtuales consultan la lista de
 * ofertas abiertas durante 30 segundos.
 * Criterios: 95 % de las respuestas en menos de 500 ms y menos de 1 % de errores.
 * Uso: k6 run -e URL=http://localhost:3000 carga-ofertas.js
 */
import http from 'k6/http';
import { check, sleep } from 'k6';

const URL = __ENV.URL || 'http://localhost:3000';

export const options = {
  stages: [
    { duration: '5s', target: 50 },   // subida a 50 usuarios
    { duration: '20s', target: 50 },  // carga sostenida
    { duration: '5s', target: 0 }     // bajada
  ],
  thresholds: {
    http_req_duration: ['p(95)<500'],
    http_req_failed: ['rate<0.01']
  }
};

export default function () {
  const respuesta = http.get(`${URL}/api/ofertas?estado=ABIERTA`);
  check(respuesta, {
    'estado 200': (r) => r.status === 200,
    'devuelve ofertas': (r) => r.json('datos').length > 0
  });
  sleep(1);
}

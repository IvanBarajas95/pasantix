/**
 * Archivo   : rutasPorRol.js
 * Propósito : Indicar a qué panel se envía cada rol después de iniciar sesión (GA8).
 */
const PANELES = { APRENDIZ: '/mi-panel', EMPRESA: '/panel-empresa', ADMIN: '/panel-admin' };

export function rutaPanelPorRol(rol) {
  return PANELES[rol] || '/';
}

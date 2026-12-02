package co.edu.sena.pasantix.movil.datos;

import android.content.Context;

/**
 * Archivo   : ProveedorRepositorio.java
 * Capa      : Acceso a datos (patrones Fábrica + Singleton)
 * Propósito : Entregar a las pantallas UNA sola instancia del repositorio
 *             según la configuración: demostración (en memoria) o API real.
 */
public final class ProveedorRepositorio {

    private static Repositorio instancia;
    private static String configuracionActual;

    private ProveedorRepositorio() { }

    public static synchronized Repositorio obtener(Context contexto) {
        GestorSesion gestor = new GestorSesion(contexto);
        String configuracion = gestor.esModoDemo() ? "DEMO" : gestor.obtenerUrlApi();
        if (instancia == null || !configuracion.equals(configuracionActual)) {
            instancia = gestor.esModoDemo() ? new DemoRepositorio() : new ApiRepositorio(gestor.obtenerUrlApi());
            configuracionActual = configuracion;
        }
        return instancia;
    }
}

package co.edu.sena.pasantix.movil.datos;

import android.content.Context;
import android.content.SharedPreferences;

import co.edu.sena.pasantix.movil.modelo.Usuario;

/**
 * Archivo   : GestorSesion.java
 * Capa      : Acceso a datos (almacenamiento local)
 * Propósito : Guardar en SharedPreferences la sesión (token JWT) y la
 *             configuración del servidor (URL de la API y modo demostración).
 */
public class GestorSesion {

    /** 10.0.2.2 es la dirección del computador cuando la app corre en el emulador. */
    public static final String URL_POR_DEFECTO = "http://10.0.2.2:3000/api";
    private static final String ARCHIVO = "pasantix_preferencias";

    private final SharedPreferences preferencias;

    public GestorSesion(Context contexto) {
        preferencias = contexto.getApplicationContext().getSharedPreferences(ARCHIVO, Context.MODE_PRIVATE);
    }

    public void guardarSesion(Usuario usuario) {
        preferencias.edit()
                .putInt("id_usuario", usuario.getIdUsuario())
                .putString("nombre", usuario.getNombre())
                .putString("correo", usuario.getCorreo())
                .putString("rol", usuario.getRol())
                .putString("token", usuario.getToken())
                .apply();
    }

    /** @return el usuario guardado o null si no hay sesión. */
    public Usuario obtenerUsuario() {
        String token = preferencias.getString("token", null);
        if (token == null) return null;
        return new Usuario(preferencias.getInt("id_usuario", 0), preferencias.getString("nombre", ""),
                preferencias.getString("correo", ""), preferencias.getString("rol", ""), token);
    }

    public void cerrarSesion() {
        preferencias.edit().remove("id_usuario").remove("nombre").remove("correo").remove("rol").remove("token").apply();
    }

    public String obtenerUrlApi() { return preferencias.getString("url_api", URL_POR_DEFECTO); }

    public boolean esModoDemo() { return preferencias.getBoolean("modo_demo", true); }

    public void guardarConfiguracion(String urlApi, boolean modoDemo) {
        preferencias.edit().putString("url_api", urlApi.trim()).putBoolean("modo_demo", modoDemo).apply();
    }
}

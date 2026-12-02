package co.edu.sena.pasantix.movil.datos;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;

import co.edu.sena.pasantix.movil.modelo.Oferta;
import co.edu.sena.pasantix.movil.modelo.Postulacion;
import co.edu.sena.pasantix.movil.modelo.RegistroAprendiz;
import co.edu.sena.pasantix.movil.modelo.Usuario;

/**
 * Archivo   : ApiRepositorio.java
 * Capa      : Acceso a datos
 * Propósito : Consumir la API REST de Pasantix (la misma del proyecto web)
 *             con HttpURLConnection y org.json (incluidos en Android, sin
 *             librerías externas). Envía el token JWT en "Authorization".
 */
public class ApiRepositorio implements Repositorio {

    private static final int TIEMPO_ESPERA_MS = 8000;
    private final String urlBase;

    /** @param urlBase por ejemplo "http://10.0.2.2:3000/api" (emulador) o "http://192.168.1.10:3000/api". */
    public ApiRepositorio(String urlBase) {
        this.urlBase = urlBase.endsWith("/") ? urlBase.substring(0, urlBase.length() - 1) : urlBase;
    }

    @Override
    public Usuario iniciarSesion(String correo, String contrasena) throws ExcepcionRepositorio {
        try {
            JSONObject cuerpo = new JSONObject().put("correo", correo.trim()).put("contrasena", contrasena);
            JSONObject datos = peticion("POST", "/auth/login", cuerpo, null).getJSONObject("datos");
            JSONObject usuario = datos.getJSONObject("usuario");
            return new Usuario(usuario.getInt("id_usuario"), usuario.getString("nombre"),
                    usuario.getString("correo"), usuario.getString("rol"), datos.getString("token"));
        } catch (JSONException e) {
            throw new ExcepcionRepositorio("Respuesta inesperada del servidor.", 500);
        }
    }

    @Override
    public void registrarAprendiz(RegistroAprendiz d) throws ExcepcionRepositorio {
        try {
            JSONObject cuerpo = new JSONObject()
                    .put("rol", "APRENDIZ").put("nombres", d.nombres.trim()).put("apellidos", d.apellidos.trim())
                    .put("documento", d.documento.trim()).put("programa", d.programa.trim())
                    .put("ciudad", d.ciudad.trim().isEmpty() ? "Bogotá" : d.ciudad.trim())
                    .put("correo", d.correo.trim()).put("contrasena", d.contrasena);
            peticion("POST", "/auth/registro", cuerpo, null);
        } catch (JSONException e) {
            throw new ExcepcionRepositorio("No se pudieron preparar los datos.", 400);
        }
    }

    @Override
    public List<Oferta> listarOfertasAbiertas() throws ExcepcionRepositorio {
        try {
            JSONArray lista = peticion("GET", "/ofertas?estado=ABIERTA", null, null).getJSONArray("datos");
            List<Oferta> ofertas = new ArrayList<>();
            for (int i = 0; i < lista.length(); i++) ofertas.add(aOferta(lista.getJSONObject(i)));
            return ofertas;
        } catch (JSONException e) {
            throw new ExcepcionRepositorio("Respuesta inesperada del servidor.", 500);
        }
    }

    @Override
    public Oferta obtenerOferta(int idOferta) throws ExcepcionRepositorio {
        try {
            return aOferta(peticion("GET", "/ofertas/" + idOferta, null, null).getJSONObject("datos"));
        } catch (JSONException e) {
            throw new ExcepcionRepositorio("Respuesta inesperada del servidor.", 500);
        }
    }

    @Override
    public void postularse(String token, int idOferta, String comentario) throws ExcepcionRepositorio {
        try {
            JSONObject cuerpo = new JSONObject().put("id_oferta", idOferta);
            if (comentario != null && !comentario.trim().isEmpty()) cuerpo.put("comentario", comentario.trim());
            peticion("POST", "/postulaciones", cuerpo, token);
        } catch (JSONException e) {
            throw new ExcepcionRepositorio("No se pudieron preparar los datos.", 400);
        }
    }

    @Override
    public List<Postulacion> listarMisPostulaciones(String token) throws ExcepcionRepositorio {
        try {
            JSONArray lista = peticion("GET", "/postulaciones", null, token).getJSONArray("datos");
            List<Postulacion> resultado = new ArrayList<>();
            for (int i = 0; i < lista.length(); i++) {
                JSONObject p = lista.getJSONObject(i);
                String fecha = p.optString("fecha_postulacion", "");
                resultado.add(new Postulacion(p.getInt("id_postulacion"), p.getInt("id_oferta"), p.getString("oferta"),
                        p.getString("empresa"), p.getString("estado"),
                        fecha.length() >= 10 ? fecha.substring(0, 10) : fecha,
                        p.isNull("comentario") ? null : p.optString("comentario")));
            }
            return resultado;
        } catch (JSONException e) {
            throw new ExcepcionRepositorio("Respuesta inesperada del servidor.", 500);
        }
    }

    @Override
    public void retirarPostulacion(String token, int idPostulacion) throws ExcepcionRepositorio {
        peticion("DELETE", "/postulaciones/" + idPostulacion, null, token);
    }

    private static Oferta aOferta(JSONObject o) throws JSONException {
        return new Oferta(o.getInt("id_oferta"), o.getString("titulo"), o.getString("descripcion"),
                o.getString("area"), o.getString("modalidad"), o.getInt("cupos"),
                o.getString("fecha_cierre"), o.getString("estado"), o.getString("empresa"), o.optString("ciudad", "Bogotá"));
    }

    /** Ejecuta la petición HTTP y devuelve el JSON. Si la API responde error, lanza su mensaje. */
    private JSONObject peticion(String metodo, String ruta, JSONObject cuerpo, String token) throws ExcepcionRepositorio {
        HttpURLConnection conexion = null;
        try {
            conexion = (HttpURLConnection) new URL(urlBase + ruta).openConnection();
            conexion.setRequestMethod(metodo);
            conexion.setConnectTimeout(TIEMPO_ESPERA_MS);
            conexion.setReadTimeout(TIEMPO_ESPERA_MS);
            conexion.setRequestProperty("Accept", "application/json");
            if (token != null) conexion.setRequestProperty("Authorization", "Bearer " + token);
            if (cuerpo != null) {
                conexion.setDoOutput(true);
                conexion.setRequestProperty("Content-Type", "application/json; charset=utf-8");
                try (OutputStream salida = conexion.getOutputStream()) {
                    salida.write(cuerpo.toString().getBytes(StandardCharsets.UTF_8));
                }
            }
            int codigo = conexion.getResponseCode();
            InputStream flujo = codigo >= 400 ? conexion.getErrorStream() : conexion.getInputStream();
            String texto = leer(flujo);
            JSONObject json = texto.isEmpty() ? new JSONObject() : new JSONObject(texto);
            if (codigo >= 400) {
                String mensaje = json.optString("mensaje", "Error del servidor (" + codigo + ").");
                JSONArray detalles = json.optJSONArray("detalles");
                if (detalles != null && detalles.length() > 0) mensaje = detalles.optString(0, mensaje);
                throw new ExcepcionRepositorio(mensaje, codigo);
            }
            return json;
        } catch (IOException e) {
            throw new ExcepcionRepositorio("No hay conexión con la API. Revise la dirección del servidor en Configuración.", 0);
        } catch (JSONException e) {
            throw new ExcepcionRepositorio("Respuesta inesperada del servidor.", 500);
        } finally {
            if (conexion != null) conexion.disconnect();
        }
    }

    private static String leer(InputStream flujo) throws IOException {
        if (flujo == null) return "";
        StringBuilder sb = new StringBuilder();
        try (BufferedReader lector = new BufferedReader(new InputStreamReader(flujo, StandardCharsets.UTF_8))) {
            String linea;
            while ((linea = lector.readLine()) != null) sb.append(linea);
        }
        return sb.toString();
    }
}

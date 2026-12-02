package co.edu.sena.pasantix.movil.modelo;

/**
 * Archivo   : Usuario.java
 * Capa      : Modelo (entidad)
 * Propósito : Usuario que inició sesión y el token JWT que entrega la API.
 */
public class Usuario {
    private final int idUsuario;
    private final String nombre;
    private final String correo;
    private final String rol;
    private final String token;

    public Usuario(int idUsuario, String nombre, String correo, String rol, String token) {
        this.idUsuario = idUsuario;
        this.nombre = nombre;
        this.correo = correo;
        this.rol = rol;
        this.token = token;
    }

    public int getIdUsuario() { return idUsuario; }
    public String getNombre() { return nombre; }
    public String getCorreo() { return correo; }
    public String getRol() { return rol; }
    public String getToken() { return token; }

    /** La app móvil está pensada para el rol APRENDIZ. */
    public boolean esAprendiz() { return "APRENDIZ".equals(rol); }

    /** Primer nombre para el saludo: "Laura Gómez" -> "Laura". */
    public String getPrimerNombre() {
        if (nombre == null || nombre.trim().isEmpty()) return "";
        return nombre.trim().split("\\s+")[0];
    }
}

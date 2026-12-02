package co.edu.sena.pasantix.movil.modelo;

/**
 * Archivo   : RegistroAprendiz.java
 * Capa      : Modelo (objeto de transferencia de datos - DTO)
 * Propósito : Datos que se envían a POST /api/auth/registro.
 */
public class RegistroAprendiz {
    public final String nombres;
    public final String apellidos;
    public final String documento;
    public final String programa;
    public final String ciudad;
    public final String correo;
    public final String contrasena;

    public RegistroAprendiz(String nombres, String apellidos, String documento, String programa,
                            String ciudad, String correo, String contrasena) {
        this.nombres = nombres;
        this.apellidos = apellidos;
        this.documento = documento;
        this.programa = programa;
        this.ciudad = ciudad;
        this.correo = correo;
        this.contrasena = contrasena;
    }
}

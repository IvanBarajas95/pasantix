package co.edu.sena.pasantix.movil.datos;

/**
 * Archivo   : ExcepcionRepositorio.java
 * Capa      : Acceso a datos
 * Propósito : Error con un mensaje amigable y el código HTTP de la API.
 */
public class ExcepcionRepositorio extends Exception {
    private final int codigoHttp;

    public ExcepcionRepositorio(String mensaje, int codigoHttp) {
        super(mensaje);
        this.codigoHttp = codigoHttp;
    }

    public int getCodigoHttp() { return codigoHttp; }
}

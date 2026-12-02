package co.edu.sena.pasantix.movil.modelo;

/**
 * Archivo   : Postulacion.java
 * Capa      : Modelo (entidad)
 * Propósito : Relación aprendiz - oferta (tabla "postulaciones").
 */
public class Postulacion {
    private final int idPostulacion;
    private final int idOferta;
    private final String oferta;
    private final String empresa;
    private final String estado;
    private final String fecha;
    private final String comentario;

    public Postulacion(int idPostulacion, int idOferta, String oferta, String empresa,
                       String estado, String fecha, String comentario) {
        this.idPostulacion = idPostulacion;
        this.idOferta = idOferta;
        this.oferta = oferta;
        this.empresa = empresa;
        this.estado = estado;
        this.fecha = fecha;
        this.comentario = comentario;
    }

    public int getIdPostulacion() { return idPostulacion; }
    public int getIdOferta() { return idOferta; }
    public String getOferta() { return oferta; }
    public String getEmpresa() { return empresa; }
    public String getEstado() { return estado; }
    public String getFecha() { return fecha; }
    public String getComentario() { return comentario; }
}

package co.edu.sena.pasantix.movil.modelo;

/**
 * Archivo   : Oferta.java
 * Capa      : Modelo (entidad)
 * Propósito : Representar una oferta de pasantía publicada por una empresa.
 *             Corresponde a la tabla "ofertas" de la base de datos.
 */
public class Oferta {
    private final int idOferta;
    private final String titulo;
    private final String descripcion;
    private final String area;
    private final String modalidad;
    private final int cupos;
    private final String fechaCierre;
    private final String estado;
    private final String empresa;
    private final String ciudad;

    public Oferta(int idOferta, String titulo, String descripcion, String area, String modalidad,
                  int cupos, String fechaCierre, String estado, String empresa, String ciudad) {
        this.idOferta = idOferta;
        this.titulo = titulo;
        this.descripcion = descripcion;
        this.area = area;
        this.modalidad = modalidad;
        this.cupos = cupos;
        this.fechaCierre = fechaCierre;
        this.estado = estado;
        this.empresa = empresa;
        this.ciudad = ciudad;
    }

    public int getIdOferta() { return idOferta; }
    public String getTitulo() { return titulo; }
    public String getDescripcion() { return descripcion; }
    public String getArea() { return area; }
    public String getModalidad() { return modalidad; }
    public int getCupos() { return cupos; }
    public String getFechaCierre() { return fechaCierre; }
    public String getEstado() { return estado; }
    public String getEmpresa() { return empresa; }
    public String getCiudad() { return ciudad; }

    /** Solo las ofertas ABIERTAS reciben postulaciones. */
    public boolean estaAbierta() { return "ABIERTA".equals(estado); }
}

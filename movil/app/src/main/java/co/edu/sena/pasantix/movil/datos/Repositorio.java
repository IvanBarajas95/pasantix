package co.edu.sena.pasantix.movil.datos;

import java.util.List;

import co.edu.sena.pasantix.movil.modelo.Oferta;
import co.edu.sena.pasantix.movil.modelo.Postulacion;
import co.edu.sena.pasantix.movil.modelo.RegistroAprendiz;
import co.edu.sena.pasantix.movil.modelo.Usuario;

/**
 * Archivo   : Repositorio.java
 * Capa      : Acceso a datos (patrón Repositorio)
 * Propósito : Contrato que usan las pantallas para obtener los datos sin
 *             saber de dónde vienen. Tiene dos implementaciones:
 *             - ApiRepositorio : consume la API REST de Pasantix (Node/Express).
 *             - DemoRepositorio: datos de ejemplo en memoria (sin servidor).
 *             Los métodos son bloqueantes: la interfaz los llama en segundo plano.
 */
public interface Repositorio {
    Usuario iniciarSesion(String correo, String contrasena) throws ExcepcionRepositorio;

    void registrarAprendiz(RegistroAprendiz datos) throws ExcepcionRepositorio;

    List<Oferta> listarOfertasAbiertas() throws ExcepcionRepositorio;

    Oferta obtenerOferta(int idOferta) throws ExcepcionRepositorio;

    void postularse(String token, int idOferta, String comentario) throws ExcepcionRepositorio;

    List<Postulacion> listarMisPostulaciones(String token) throws ExcepcionRepositorio;

    void retirarPostulacion(String token, int idPostulacion) throws ExcepcionRepositorio;
}

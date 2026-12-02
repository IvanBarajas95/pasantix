package co.edu.sena.pasantix.movil;

import org.junit.Before;
import org.junit.Test;

import co.edu.sena.pasantix.movil.datos.DemoRepositorio;
import co.edu.sena.pasantix.movil.datos.ExcepcionRepositorio;
import co.edu.sena.pasantix.movil.modelo.RegistroAprendiz;
import co.edu.sena.pasantix.movil.modelo.Usuario;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertTrue;
import static org.junit.Assert.fail;

/**
 * Pruebas del repositorio de demostración: verifican las mismas reglas de
 * negocio que la API (login, postulación única, ofertas cerradas, retiro).
 */
public class DemoRepositorioTest {

    private DemoRepositorio repositorio;
    private String token;

    @Before
    public void preparar() throws ExcepcionRepositorio {
        repositorio = new DemoRepositorio();
        token = repositorio.iniciarSesion("laura.gomez@soy.sena.edu.co", DemoRepositorio.CONTRASENA_DEMO).getToken();
    }

    @Test
    public void iniciaSesionComoAprendiz() throws ExcepcionRepositorio {
        Usuario usuario = repositorio.iniciarSesion("LAURA.GOMEZ@soy.sena.edu.co", DemoRepositorio.CONTRASENA_DEMO);
        assertTrue(usuario.esAprendiz());
        assertEquals("Laura", usuario.getPrimerNombre());
    }

    @Test
    public void rechazaContrasenaIncorrecta() {
        try {
            repositorio.iniciarSesion("laura.gomez@soy.sena.edu.co", "Otra2026*");
            fail("Debía lanzar ExcepcionRepositorio");
        } catch (ExcepcionRepositorio e) {
            assertEquals(401, e.getCodigoHttp());
        }
    }

    @Test
    public void listaSoloOfertasAbiertas() {
        assertEquals(5, repositorio.listarOfertasAbiertas().size());
    }

    @Test
    public void postulaUnaVezYRechazaDuplicada() throws ExcepcionRepositorio {
        repositorio.postularse(token, 2, "Tengo bases de Postman");
        assertEquals(3, repositorio.listarMisPostulaciones(token).size());
        try {
            repositorio.postularse(token, 2, null);
            fail("Debía rechazar la postulación duplicada");
        } catch (ExcepcionRepositorio e) {
            assertEquals(409, e.getCodigoHttp());
        }
    }

    @Test
    public void noPermitePostularseAOfertaCerrada() {
        try {
            repositorio.postularse(token, 4, null);
            fail("Debía rechazar la oferta cerrada");
        } catch (ExcepcionRepositorio e) {
            assertEquals(400, e.getCodigoHttp());
        }
    }

    @Test
    public void retiraUnaPostulacion() throws ExcepcionRepositorio {
        repositorio.retirarPostulacion(token, 1);
        assertEquals(1, repositorio.listarMisPostulaciones(token).size());
    }

    @Test
    public void exigeSesionParaVerPostulaciones() {
        try {
            repositorio.listarMisPostulaciones(null);
            fail("Debía exigir el token");
        } catch (ExcepcionRepositorio e) {
            assertEquals(401, e.getCodigoHttp());
        }
    }

    @Test
    public void registraAprendizNuevoYPermiteEntrar() throws ExcepcionRepositorio {
        repositorio.registrarAprendiz(new RegistroAprendiz("Daniela", "Suárez Peña", "1034567890",
                "Análisis y Desarrollo de Software", "Bogotá", "daniela@soy.sena.edu.co", "Segura2026*"));
        assertEquals("Daniela Suárez Peña", repositorio.iniciarSesion("daniela@soy.sena.edu.co", "Segura2026*").getNombre());
    }
}

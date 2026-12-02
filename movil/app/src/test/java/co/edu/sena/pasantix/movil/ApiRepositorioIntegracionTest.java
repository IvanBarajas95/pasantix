package co.edu.sena.pasantix.movil;

import org.junit.Assume;
import org.junit.Before;
import org.junit.Test;

import java.net.HttpURLConnection;
import java.net.URL;
import java.util.List;

import co.edu.sena.pasantix.movil.datos.ApiRepositorio;
import co.edu.sena.pasantix.movil.datos.ExcepcionRepositorio;
import co.edu.sena.pasantix.movil.modelo.Oferta;
import co.edu.sena.pasantix.movil.modelo.Postulacion;
import co.edu.sena.pasantix.movil.modelo.Usuario;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertFalse;
import static org.junit.Assert.assertTrue;
import static org.junit.Assert.fail;

/**
 * PRUEBA DE INTEGRACIÓN móvil <-> API: usa ApiRepositorio contra la API real
 * (backend encendido con "npm start" y base de datos recién creada con
 * "npm run db:init"). Si la API no responde, la prueba se omite.
 * Dirección: variable de entorno PASANTIX_API (por defecto http://localhost:3000/api).
 */
public class ApiRepositorioIntegracionTest {

    private static final String URL_API = System.getenv("PASANTIX_API") != null
            ? System.getenv("PASANTIX_API") : "http://localhost:3000/api";
    private ApiRepositorio repositorio;

    @Before
    public void verificarApi() {
        boolean disponible;
        try {
            HttpURLConnection c = (HttpURLConnection) new URL(URL_API + "/salud").openConnection();
            c.setConnectTimeout(1500);
            disponible = c.getResponseCode() == 200;
        } catch (Exception e) {
            disponible = false;
        }
        Assume.assumeTrue("La API no está encendida: se omite la prueba de integración", disponible);
        repositorio = new ApiRepositorio(URL_API);
    }

    @Test
    public void flujoCompletoDelAprendiz() throws ExcepcionRepositorio {
        Usuario laura = repositorio.iniciarSesion("laura.gomez@soy.sena.edu.co", "Pasantix2026*");
        assertTrue(laura.esAprendiz());
        assertFalse(laura.getToken().isEmpty());

        List<Oferta> ofertas = repositorio.listarOfertasAbiertas();
        assertFalse(ofertas.isEmpty());
        for (Oferta oferta : ofertas) assertTrue(oferta.estaAbierta());

        Oferta detalle = repositorio.obtenerOferta(2);
        assertEquals("Aprendiz de Pruebas de Software", detalle.getTitulo());

        int antes = repositorio.listarMisPostulaciones(laura.getToken()).size();
        repositorio.postularse(laura.getToken(), 2, "Postulación desde la app Android");
        List<Postulacion> despues = repositorio.listarMisPostulaciones(laura.getToken());
        assertEquals(antes + 1, despues.size());

        int idNueva = despues.get(0).getIdPostulacion();
        assertEquals("PENDIENTE", despues.get(0).getEstado());
        repositorio.retirarPostulacion(laura.getToken(), idNueva);
        assertEquals(antes, repositorio.listarMisPostulaciones(laura.getToken()).size());
    }

    @Test
    public void credencialesIncorrectasDevuelven401() {
        try {
            repositorio.iniciarSesion("laura.gomez@soy.sena.edu.co", "Incorrecta1*");
            fail("Debía fallar");
        } catch (ExcepcionRepositorio e) {
            assertEquals(401, e.getCodigoHttp());
        }
    }

    @Test
    public void ofertaInexistenteDevuelve404() {
        try {
            repositorio.obtenerOferta(9999);
            fail("Debía fallar");
        } catch (ExcepcionRepositorio e) {
            assertEquals(404, e.getCodigoHttp());
        }
    }
}

package co.edu.sena.pasantix.movil;

import org.junit.Test;

import java.util.Arrays;
import java.util.List;

import co.edu.sena.pasantix.movil.logica.Formateador;
import co.edu.sena.pasantix.movil.modelo.Oferta;

import static org.junit.Assert.assertEquals;

/** Pruebas unitarias del componente Formateador (presentación de ofertas). */
public class FormateadorTest {

    private final List<Oferta> ofertas = Arrays.asList(
            new Oferta(1, "Aprendiz de Desarrollo Web", "d", "Desarrollo de software", "HIBRIDA", 2,
                    "2026-12-15", "ABIERTA", "Soluciones Andinas TI S.A.S.", "Bogotá"),
            new Oferta(2, "Aprendiz de Pruebas de Software", "d", "Calidad de software", "REMOTA", 1,
                    "2026-12-01", "ABIERTA", "Soluciones Andinas TI S.A.S.", "Bogotá"),
            new Oferta(3, "Aprendiz de Soporte TI", "d", "Infraestructura", "PRESENCIAL", 3,
                    "2026-11-30", "ABIERTA", "Logística Express del Centro", "Bogotá"));

    @Test
    public void traduceCodigosDeLaApi() {
        assertEquals("Híbrida", Formateador.modalidad("HIBRIDA"));
        assertEquals("Aceptada", Formateador.estado("ACEPTADA"));
        assertEquals("1 cupo", Formateador.cupos(1));
        assertEquals("3 cupos", Formateador.cupos(3));
    }

    @Test
    public void formateaFechasIso() {
        assertEquals("15 dic 2026", Formateador.fecha("2026-12-15"));
        assertEquals("1 nov 2026", Formateador.fecha("2026-11-01T10:00:00"));
        assertEquals("sin fecha", Formateador.fecha("sin fecha"));
    }

    @Test
    public void obtieneInicialesDeLaEmpresa() {
        assertEquals("SA", Formateador.iniciales("Soluciones Andinas TI S.A.S."));
        assertEquals("LE", Formateador.iniciales("Logística Express del Centro"));
    }

    @Test
    public void filtraPorTextoYModalidad() {
        assertEquals(3, Formateador.filtrar(ofertas, "", "TODAS").size());
        assertEquals(2, Formateador.filtrar(ofertas, "software", null).size());
        assertEquals(1, Formateador.filtrar(ofertas, "", "REMOTA").size());
        assertEquals(1, Formateador.filtrar(ofertas, "logística", "PRESENCIAL").size());
        assertEquals(0, Formateador.filtrar(ofertas, "web", "REMOTA").size());
    }
}

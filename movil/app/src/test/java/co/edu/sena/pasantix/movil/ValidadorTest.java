package co.edu.sena.pasantix.movil;

import org.junit.Test;

import java.util.List;

import co.edu.sena.pasantix.movil.logica.Validador;
import co.edu.sena.pasantix.movil.modelo.RegistroAprendiz;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertFalse;
import static org.junit.Assert.assertTrue;

/** Pruebas unitarias del componente Validador (módulo de autenticación). */
public class ValidadorTest {

    @Test
    public void correoValidoEInvalido() {
        assertTrue(Validador.esCorreoValido("laura.gomez@soy.sena.edu.co"));
        assertFalse(Validador.esCorreoValido("laura@correo"));
        assertFalse(Validador.esCorreoValido(null));
    }

    @Test
    public void contrasenaSeguraExigeMayusculaNumeroYEspecial() {
        assertTrue(Validador.esContrasenaSegura("Pasantix2026*"));
        assertFalse(Validador.esContrasenaSegura("pasantix2026*"));
        assertFalse(Validador.esContrasenaSegura("Pasantix*"));
        assertFalse(Validador.esContrasenaSegura("Pas1*"));
    }

    @Test
    public void inicioSesionSinDatosDevuelveDosErrores() {
        assertEquals(2, Validador.validarInicioSesion("", "").size());
        assertTrue(Validador.validarInicioSesion("laura.gomez@soy.sena.edu.co", "x").isEmpty());
    }

    @Test
    public void registroValidoNoTieneErrores() {
        RegistroAprendiz datos = new RegistroAprendiz("Mateo", "Ríos Cárdenas", "1012345678",
                "Análisis y Desarrollo de Software", "Bogotá", "mateo@soy.sena.edu.co", "Segura2026*");
        assertTrue(Validador.validarRegistro(datos).isEmpty());
    }

    @Test
    public void registroInvalidoListaCadaError() {
        RegistroAprendiz datos = new RegistroAprendiz("M4teo", "", "12", "", "", "malo", "123");
        List<String> errores = Validador.validarRegistro(datos);
        assertEquals(6, errores.size());
    }
}

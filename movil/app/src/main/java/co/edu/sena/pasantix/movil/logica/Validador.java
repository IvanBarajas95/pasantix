package co.edu.sena.pasantix.movil.logica;

import java.util.ArrayList;
import java.util.List;
import java.util.regex.Pattern;

import co.edu.sena.pasantix.movil.modelo.RegistroAprendiz;

/**
 * Archivo   : Validador.java
 * Capa      : Lógica de negocio
 * Propósito : Validar en el celular los mismos datos que valida la API,
 *             para avisar al aprendiz antes de enviar la petición.
 *             Clase de Java puro: se prueba con JUnit sin emulador.
 */
public final class Validador {

    private static final Pattern PATRON_CORREO = Pattern.compile("^[^\\s@]+@[^\\s@]+\\.[^\\s@]{2,}$");
    private static final Pattern PATRON_NOMBRE = Pattern.compile("^[A-Za-zÁÉÍÓÚáéíóúÑñÜü ]{2,80}$");
    private static final Pattern PATRON_DOCUMENTO = Pattern.compile("^[0-9]{6,10}$");

    private Validador() { }

    public static boolean esCorreoValido(String correo) {
        return correo != null && correo.length() <= 120 && PATRON_CORREO.matcher(correo.trim()).matches();
    }

    /** 8 a 64 caracteres, con al menos una mayúscula, un número y un carácter especial. */
    public static boolean esContrasenaSegura(String clave) {
        if (clave == null || clave.length() < 8 || clave.length() > 64) return false;
        boolean mayuscula = false, numero = false, especial = false;
        for (char c : clave.toCharArray()) {
            if (Character.isUpperCase(c)) mayuscula = true;
            else if (Character.isDigit(c)) numero = true;
            else if (!Character.isLetter(c)) especial = true;
        }
        return mayuscula && numero && especial;
    }

    public static boolean esNombreValido(String nombre) {
        return nombre != null && PATRON_NOMBRE.matcher(nombre.trim()).matches();
    }

    public static boolean esDocumentoValido(String documento) {
        return documento != null && PATRON_DOCUMENTO.matcher(documento.trim()).matches();
    }

    /** Valida el formulario de inicio de sesión. Devuelve la lista de errores (vacía si todo está bien). */
    public static List<String> validarInicioSesion(String correo, String clave) {
        List<String> errores = new ArrayList<>();
        if (!esCorreoValido(correo)) errores.add("Escriba un correo válido.");
        if (clave == null || clave.isEmpty()) errores.add("Escriba su contraseña.");
        return errores;
    }

    /** Valida el formulario de registro del aprendiz. */
    public static List<String> validarRegistro(RegistroAprendiz datos) {
        List<String> errores = new ArrayList<>();
        if (!esNombreValido(datos.nombres)) errores.add("El nombre solo admite letras (2 a 80).");
        if (!esNombreValido(datos.apellidos)) errores.add("El apellido solo admite letras (2 a 80).");
        if (!esDocumentoValido(datos.documento)) errores.add("El documento debe tener de 6 a 10 dígitos.");
        if (datos.programa == null || datos.programa.trim().length() < 3) errores.add("Escriba su programa de formación.");
        if (!esCorreoValido(datos.correo)) errores.add("El correo no tiene un formato válido.");
        if (!esContrasenaSegura(datos.contrasena)) {
            errores.add("La contraseña necesita 8 caracteres, una mayúscula, un número y un carácter especial.");
        }
        return errores;
    }
}

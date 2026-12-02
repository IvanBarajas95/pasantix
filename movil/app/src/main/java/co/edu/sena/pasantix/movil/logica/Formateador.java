package co.edu.sena.pasantix.movil.logica;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

import co.edu.sena.pasantix.movil.modelo.Oferta;

/**
 * Archivo   : Formateador.java
 * Capa      : Lógica de presentación
 * Propósito : Convertir los códigos de la API en textos amigables y
 *             filtrar ofertas en el celular (búsqueda sin conexión).
 */
public final class Formateador {

    private static final String[] MESES = {"ene", "feb", "mar", "abr", "may", "jun",
            "jul", "ago", "sep", "oct", "nov", "dic"};

    private Formateador() { }

    public static String modalidad(String codigo) {
        if ("PRESENCIAL".equals(codigo)) return "Presencial";
        if ("REMOTA".equals(codigo)) return "Remota";
        if ("HIBRIDA".equals(codigo)) return "Híbrida";
        return codigo == null ? "" : codigo;
    }

    public static String estado(String codigo) {
        if (codigo == null) return "";
        switch (codigo) {
            case "ABIERTA": return "Abierta";
            case "CERRADA": return "Cerrada";
            case "PENDIENTE": return "Pendiente";
            case "ACEPTADA": return "Aceptada";
            case "RECHAZADA": return "Rechazada";
            default: return codigo;
        }
    }

    /** "2026-12-15" -> "15 dic 2026". Si el texto no tiene ese formato, lo devuelve igual. */
    public static String fecha(String fechaIso) {
        if (fechaIso == null || !fechaIso.matches("^\\d{4}-\\d{2}-\\d{2}.*")) return fechaIso == null ? "" : fechaIso;
        int mes = Integer.parseInt(fechaIso.substring(5, 7));
        if (mes < 1 || mes > 12) return fechaIso;
        return Integer.parseInt(fechaIso.substring(8, 10)) + " " + MESES[mes - 1] + " " + fechaIso.substring(0, 4);
    }

    public static String cupos(int cupos) {
        return cupos + (cupos == 1 ? " cupo" : " cupos");
    }

    /** Iniciales para el "logo" de la empresa: "Soluciones Andinas TI" -> "SA". */
    public static String iniciales(String nombre) {
        if (nombre == null) return "";
        StringBuilder sb = new StringBuilder();
        for (String parte : nombre.trim().split("\\s+")) {
            if (parte.length() > 2 && sb.length() < 2) sb.append(Character.toUpperCase(parte.charAt(0)));
        }
        return sb.toString();
    }

    /**
     * Filtra las ofertas por texto (título, área o empresa) y por modalidad.
     * @param modalidad código de la API o null/"TODAS" para no filtrar.
     */
    public static List<Oferta> filtrar(List<Oferta> ofertas, String texto, String modalidad) {
        List<Oferta> resultado = new ArrayList<>();
        String buscado = texto == null ? "" : texto.trim().toLowerCase(Locale.ROOT);
        for (Oferta oferta : ofertas) {
            boolean coincideTexto = buscado.isEmpty()
                    || oferta.getTitulo().toLowerCase(Locale.ROOT).contains(buscado)
                    || oferta.getArea().toLowerCase(Locale.ROOT).contains(buscado)
                    || oferta.getEmpresa().toLowerCase(Locale.ROOT).contains(buscado);
            boolean coincideModalidad = modalidad == null || "TODAS".equals(modalidad)
                    || modalidad.equals(oferta.getModalidad());
            if (coincideTexto && coincideModalidad) resultado.add(oferta);
        }
        return resultado;
    }
}

package co.edu.sena.pasantix.movil.datos;

import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Date;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

import co.edu.sena.pasantix.movil.logica.Validador;
import co.edu.sena.pasantix.movil.modelo.Oferta;
import co.edu.sena.pasantix.movil.modelo.Postulacion;
import co.edu.sena.pasantix.movil.modelo.RegistroAprendiz;
import co.edu.sena.pasantix.movil.modelo.Usuario;

/**
 * Archivo   : DemoRepositorio.java
 * Capa      : Acceso a datos
 * Propósito : Implementación en memoria con los mismos datos de prueba de
 *             database/pasantix.sql. Permite revisar la app sin encender la
 *             API (modo demostración) y facilita las pruebas unitarias.
 */
public class DemoRepositorio implements Repositorio {

    public static final String CONTRASENA_DEMO = "Pasantix2026*";
    private static final String PREFIJO_TOKEN = "demo-";

    private final List<Oferta> ofertas = new ArrayList<>();
    private final List<Postulacion> postulaciones = new ArrayList<>();
    /** correo -> [idUsuario, nombre, contraseña] */
    private final Map<String, String[]> usuarios = new HashMap<>();
    private int siguientePostulacion = 6;
    private int siguienteUsuario = 4;

    public DemoRepositorio() {
        usuarios.put("laura.gomez@soy.sena.edu.co", new String[]{"3", "Laura Gómez", CONTRASENA_DEMO});

        ofertas.add(new Oferta(6, "Aprendiz de Bases de Datos", "Apoyo en consultas SQL, respaldos y documentación de procesos.",
                "Desarrollo de software", "PRESENCIAL", 1, "2026-12-10", "ABIERTA", "Logística Express del Centro", "Bogotá"));
        ofertas.add(new Oferta(5, "Aprendiz de Marketing Digital", "Apoyo en campañas digitales, redes sociales y analítica web.",
                "Mercadeo", "HIBRIDA", 2, "2026-12-20", "ABIERTA", "Banco Comunitario Kennedy", "Bogotá"));
        ofertas.add(new Oferta(2, "Aprendiz de Pruebas de Software", "Apoyo en pruebas funcionales y de API con Postman.",
                "Calidad de software", "REMOTA", 1, "2026-12-01", "ABIERTA", "Soluciones Andinas TI S.A.S.", "Bogotá"));
        ofertas.add(new Oferta(1, "Aprendiz de Desarrollo Web", "Apoyo en el desarrollo de módulos web con Node.js y React.",
                "Desarrollo de software", "HIBRIDA", 2, "2026-12-15", "ABIERTA", "Soluciones Andinas TI S.A.S.", "Bogotá"));
        ofertas.add(new Oferta(3, "Aprendiz de Soporte TI", "Mesa de ayuda, inventario de equipos y soporte a usuarios.",
                "Infraestructura", "PRESENCIAL", 3, "2026-11-30", "ABIERTA", "Logística Express del Centro", "Bogotá"));
        ofertas.add(new Oferta(4, "Aprendiz Analista de Datos", "Construcción de reportes y tableros de indicadores.",
                "Análisis de datos", "PRESENCIAL", 1, "2026-09-30", "CERRADA", "Banco Comunitario Kennedy", "Bogotá"));

        postulaciones.add(new Postulacion(1, 1, "Aprendiz de Desarrollo Web", "Soluciones Andinas TI S.A.S.",
                "PENDIENTE", "2026-11-11", "Me interesa trabajar con React."));
        postulaciones.add(new Postulacion(5, 5, "Aprendiz de Marketing Digital", "Banco Comunitario Kennedy",
                "PENDIENTE", "2026-11-11", null));
    }

    @Override
    public synchronized Usuario iniciarSesion(String correo, String contrasena) throws ExcepcionRepositorio {
        String[] datos = usuarios.get(correo == null ? "" : correo.trim().toLowerCase(Locale.ROOT));
        if (datos == null || !datos[2].equals(contrasena)) {
            throw new ExcepcionRepositorio("Correo o contraseña incorrectos.", 401);
        }
        return new Usuario(Integer.parseInt(datos[0]), datos[1], correo.trim().toLowerCase(Locale.ROOT),
                "APRENDIZ", PREFIJO_TOKEN + datos[0]);
    }

    @Override
    public synchronized void registrarAprendiz(RegistroAprendiz datos) throws ExcepcionRepositorio {
        List<String> errores = Validador.validarRegistro(datos);
        if (!errores.isEmpty()) throw new ExcepcionRepositorio(errores.get(0), 400);
        String correo = datos.correo.trim().toLowerCase(Locale.ROOT);
        if (usuarios.containsKey(correo)) throw new ExcepcionRepositorio("El correo ya está registrado.", 409);
        usuarios.put(correo, new String[]{String.valueOf(siguienteUsuario++),
                datos.nombres.trim() + " " + datos.apellidos.trim(), datos.contrasena});
    }

    @Override
    public synchronized List<Oferta> listarOfertasAbiertas() {
        List<Oferta> abiertas = new ArrayList<>();
        for (Oferta oferta : ofertas) if (oferta.estaAbierta()) abiertas.add(oferta);
        return abiertas;
    }

    @Override
    public synchronized Oferta obtenerOferta(int idOferta) throws ExcepcionRepositorio {
        for (Oferta oferta : ofertas) if (oferta.getIdOferta() == idOferta) return oferta;
        throw new ExcepcionRepositorio("La oferta no existe.", 404);
    }

    @Override
    public synchronized void postularse(String token, int idOferta, String comentario) throws ExcepcionRepositorio {
        validarToken(token);
        Oferta oferta = obtenerOferta(idOferta);
        if (!oferta.estaAbierta()) throw new ExcepcionRepositorio("La oferta está cerrada y no recibe postulaciones.", 400);
        for (Postulacion p : postulaciones) {
            if (p.getIdOferta() == idOferta) throw new ExcepcionRepositorio("Ya te postulaste a esta oferta.", 409);
        }
        String hoy = new SimpleDateFormat("yyyy-MM-dd", Locale.ROOT).format(new Date());
        postulaciones.add(0, new Postulacion(siguientePostulacion++, idOferta, oferta.getTitulo(), oferta.getEmpresa(),
                "PENDIENTE", hoy, comentario == null || comentario.trim().isEmpty() ? null : comentario.trim()));
    }

    @Override
    public synchronized List<Postulacion> listarMisPostulaciones(String token) throws ExcepcionRepositorio {
        validarToken(token);
        return new ArrayList<>(postulaciones);
    }

    @Override
    public synchronized void retirarPostulacion(String token, int idPostulacion) throws ExcepcionRepositorio {
        validarToken(token);
        for (int i = 0; i < postulaciones.size(); i++) {
            if (postulaciones.get(i).getIdPostulacion() == idPostulacion) {
                postulaciones.remove(i);
                return;
            }
        }
        throw new ExcepcionRepositorio("Postulación no encontrada.", 404);
    }

    private void validarToken(String token) throws ExcepcionRepositorio {
        if (token == null || !token.startsWith(PREFIJO_TOKEN)) {
            throw new ExcepcionRepositorio("Debe iniciar sesión.", 401);
        }
    }
}

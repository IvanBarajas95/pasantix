package co.edu.sena.pasantix.movil.ui;

import android.os.Handler;
import android.os.Looper;

import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

import co.edu.sena.pasantix.movil.datos.ExcepcionRepositorio;

/**
 * Archivo   : EjecutorTareas.java
 * Capa      : Presentación (utilidad)
 * Propósito : Android no permite usar la red en el hilo principal. Esta clase
 *             ejecuta la tarea en segundo plano y entrega el resultado en el
 *             hilo principal para poder actualizar la pantalla.
 */
public final class EjecutorTareas {

    /** Trabajo que se hace en segundo plano (puede fallar con ExcepcionRepositorio). */
    public interface Tarea<T> { T ejecutar() throws ExcepcionRepositorio; }

    /** Respuesta que recibe la pantalla en el hilo principal. */
    public interface Respuesta<T> {
        void exito(T resultado);
        void error(String mensaje);
    }

    private static final ExecutorService HILOS = Executors.newFixedThreadPool(2);
    private static final Handler HILO_PRINCIPAL = new Handler(Looper.getMainLooper());

    private EjecutorTareas() { }

    public static <T> void ejecutar(final Tarea<T> tarea, final Respuesta<T> respuesta) {
        HILOS.execute(new Runnable() {
            @Override
            public void run() {
                try {
                    final T resultado = tarea.ejecutar();
                    HILO_PRINCIPAL.post(new Runnable() {
                        @Override public void run() { respuesta.exito(resultado); }
                    });
                } catch (final ExcepcionRepositorio e) {
                    HILO_PRINCIPAL.post(new Runnable() {
                        @Override public void run() { respuesta.error(e.getMessage()); }
                    });
                }
            }
        });
    }
}

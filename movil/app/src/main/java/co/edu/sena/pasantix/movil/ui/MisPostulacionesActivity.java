package co.edu.sena.pasantix.movil.ui;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.DialogInterface;
import android.os.Bundle;
import android.view.View;
import android.widget.AdapterView;
import android.widget.ListView;
import android.widget.TextView;
import android.widget.Toast;

import java.util.List;

import co.edu.sena.pasantix.movil.R;
import co.edu.sena.pasantix.movil.datos.ExcepcionRepositorio;
import co.edu.sena.pasantix.movil.datos.GestorSesion;
import co.edu.sena.pasantix.movil.datos.ProveedorRepositorio;
import co.edu.sena.pasantix.movil.datos.Repositorio;
import co.edu.sena.pasantix.movil.modelo.Postulacion;

/**
 * Archivo   : MisPostulacionesActivity.java
 * Módulo    : Postulaciones
 * Propósito : Ver el estado de mis postulaciones (GET /api/postulaciones) y
 *             retirar una pendiente con pulsación larga (DELETE /api/postulaciones/:id).
 */
public class MisPostulacionesActivity extends Activity {

    private Repositorio repositorio;
    private String token;
    private PostulacionAdaptador adaptador;
    private TextView textoEstado;

    @Override
    protected void onCreate(Bundle estadoGuardado) {
        super.onCreate(estadoGuardado);
        setContentView(R.layout.actividad_mis_postulaciones);
        repositorio = ProveedorRepositorio.obtener(this);
        token = new GestorSesion(this).obtenerUsuario().getToken();
        textoEstado = (TextView) findViewById(R.id.texto_estado_lista);
        adaptador = new PostulacionAdaptador(this);

        ListView lista = (ListView) findViewById(R.id.lista_postulaciones);
        lista.setAdapter(adaptador);
        lista.setOnItemLongClickListener(new AdapterView.OnItemLongClickListener() {
            @Override public boolean onItemLongClick(AdapterView<?> padre, View vista, int posicion, long id) {
                confirmarRetiro(adaptador.getItem(posicion));
                return true;
            }
        });
        findViewById(R.id.boton_volver).setOnClickListener(new View.OnClickListener() {
            @Override public void onClick(View v) { finish(); }
        });
        cargar();
    }

    private void cargar() {
        EjecutorTareas.ejecutar(new EjecutorTareas.Tarea<List<Postulacion>>() {
            @Override public List<Postulacion> ejecutar() throws ExcepcionRepositorio {
                return repositorio.listarMisPostulaciones(token);
            }
        }, new EjecutorTareas.Respuesta<List<Postulacion>>() {
            @Override public void exito(List<Postulacion> resultado) {
                adaptador.actualizar(resultado);
                textoEstado.setText(resultado.isEmpty() ? getString(R.string.sin_postulaciones)
                        : getString(R.string.ayuda_retirar));
            }

            @Override public void error(String mensaje) { textoEstado.setText(mensaje); }
        });
    }

    private void confirmarRetiro(final Postulacion postulacion) {
        if (!"PENDIENTE".equals(postulacion.getEstado())) {
            Toast.makeText(this, R.string.solo_pendientes, Toast.LENGTH_SHORT).show();
            return;
        }
        new AlertDialog.Builder(this)
                .setTitle(R.string.retirar_titulo)
                .setMessage(getString(R.string.retirar_mensaje, postulacion.getOferta()))
                .setNegativeButton(R.string.cancelar, null)
                .setPositiveButton(R.string.retirar, new DialogInterface.OnClickListener() {
                    @Override public void onClick(DialogInterface dialogo, int boton) { retirar(postulacion); }
                })
                .show();
    }

    private void retirar(final Postulacion postulacion) {
        EjecutorTareas.ejecutar(new EjecutorTareas.Tarea<Boolean>() {
            @Override public Boolean ejecutar() throws ExcepcionRepositorio {
                repositorio.retirarPostulacion(token, postulacion.getIdPostulacion());
                return Boolean.TRUE;
            }
        }, new EjecutorTareas.Respuesta<Boolean>() {
            @Override public void exito(Boolean r) {
                Toast.makeText(MisPostulacionesActivity.this, R.string.postulacion_retirada, Toast.LENGTH_SHORT).show();
                cargar();
            }

            @Override public void error(String mensaje) {
                Toast.makeText(MisPostulacionesActivity.this, mensaje, Toast.LENGTH_LONG).show();
            }
        });
    }
}

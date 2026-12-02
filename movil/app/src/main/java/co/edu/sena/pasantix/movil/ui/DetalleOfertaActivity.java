package co.edu.sena.pasantix.movil.ui;

import android.app.Activity;
import android.os.Bundle;
import android.view.View;
import android.widget.Button;
import android.widget.EditText;
import android.widget.TextView;
import android.widget.Toast;

import co.edu.sena.pasantix.movil.R;
import co.edu.sena.pasantix.movil.datos.ExcepcionRepositorio;
import co.edu.sena.pasantix.movil.datos.GestorSesion;
import co.edu.sena.pasantix.movil.datos.ProveedorRepositorio;
import co.edu.sena.pasantix.movil.datos.Repositorio;
import co.edu.sena.pasantix.movil.logica.Formateador;
import co.edu.sena.pasantix.movil.modelo.Oferta;

/**
 * Archivo   : DetalleOfertaActivity.java
 * Módulo    : Postulaciones
 * Propósito : Mostrar el detalle de una oferta (GET /api/ofertas/:id) y
 *             permitir postularse con un comentario (POST /api/postulaciones).
 */
public class DetalleOfertaActivity extends Activity {

    public static final String EXTRA_ID_OFERTA = "id_oferta";

    private Repositorio repositorio;
    private int idOferta;
    private Button botonPostularse;
    private EditText campoComentario;

    @Override
    protected void onCreate(Bundle estadoGuardado) {
        super.onCreate(estadoGuardado);
        setContentView(R.layout.actividad_detalle_oferta);
        idOferta = getIntent().getIntExtra(EXTRA_ID_OFERTA, 0);
        repositorio = ProveedorRepositorio.obtener(this);
        botonPostularse = (Button) findViewById(R.id.boton_postularse);
        campoComentario = (EditText) findViewById(R.id.campo_comentario);

        findViewById(R.id.boton_volver).setOnClickListener(new View.OnClickListener() {
            @Override public void onClick(View v) { finish(); }
        });
        botonPostularse.setOnClickListener(new View.OnClickListener() {
            @Override public void onClick(View v) { postularse(); }
        });
        cargarOferta();
    }

    private void cargarOferta() {
        EjecutorTareas.ejecutar(new EjecutorTareas.Tarea<Oferta>() {
            @Override public Oferta ejecutar() throws ExcepcionRepositorio { return repositorio.obtenerOferta(idOferta); }
        }, new EjecutorTareas.Respuesta<Oferta>() {
            @Override public void exito(Oferta o) {
                ((TextView) findViewById(R.id.texto_logo)).setText(Formateador.iniciales(o.getEmpresa()));
                ((TextView) findViewById(R.id.texto_empresa)).setText(o.getEmpresa());
                ((TextView) findViewById(R.id.texto_titulo)).setText(o.getTitulo());
                ((TextView) findViewById(R.id.texto_descripcion)).setText(o.getDescripcion());
                ((TextView) findViewById(R.id.texto_area)).setText(o.getArea());
                ((TextView) findViewById(R.id.texto_modalidad)).setText(Formateador.modalidad(o.getModalidad()));
                ((TextView) findViewById(R.id.texto_cupos)).setText(Formateador.cupos(o.getCupos()));
                ((TextView) findViewById(R.id.texto_ciudad)).setText(o.getCiudad());
                ((TextView) findViewById(R.id.texto_cierre)).setText(Formateador.fecha(o.getFechaCierre()));
                botonPostularse.setEnabled(o.estaAbierta());
            }

            @Override public void error(String mensaje) {
                Toast.makeText(DetalleOfertaActivity.this, mensaje, Toast.LENGTH_LONG).show();
                finish();
            }
        });
    }

    private void postularse() {
        final String token = new GestorSesion(this).obtenerUsuario().getToken();
        final String comentario = campoComentario.getText().toString();
        if (comentario.length() > 255) {
            campoComentario.setError(getString(R.string.comentario_largo));
            return;
        }
        botonPostularse.setEnabled(false);
        EjecutorTareas.ejecutar(new EjecutorTareas.Tarea<Boolean>() {
            @Override public Boolean ejecutar() throws ExcepcionRepositorio {
                repositorio.postularse(token, idOferta, comentario);
                return Boolean.TRUE;
            }
        }, new EjecutorTareas.Respuesta<Boolean>() {
            @Override public void exito(Boolean resultado) {
                Toast.makeText(DetalleOfertaActivity.this, R.string.postulacion_exitosa, Toast.LENGTH_LONG).show();
                botonPostularse.setText(R.string.ya_postulado);
            }

            @Override public void error(String mensaje) {
                Toast.makeText(DetalleOfertaActivity.this, mensaje, Toast.LENGTH_LONG).show();
                botonPostularse.setEnabled(true);
            }
        });
    }
}

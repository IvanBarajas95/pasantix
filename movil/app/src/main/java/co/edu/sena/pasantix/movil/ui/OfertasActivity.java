package co.edu.sena.pasantix.movil.ui;

import android.app.Activity;
import android.content.Intent;
import android.os.Bundle;
import android.text.Editable;
import android.text.TextWatcher;
import android.view.View;
import android.widget.AdapterView;
import android.widget.ArrayAdapter;
import android.widget.EditText;
import android.widget.ListView;
import android.widget.Spinner;
import android.widget.TextView;

import java.util.ArrayList;
import java.util.List;

import co.edu.sena.pasantix.movil.R;
import co.edu.sena.pasantix.movil.datos.ExcepcionRepositorio;
import co.edu.sena.pasantix.movil.datos.GestorSesion;
import co.edu.sena.pasantix.movil.datos.ProveedorRepositorio;
import co.edu.sena.pasantix.movil.datos.Repositorio;
import co.edu.sena.pasantix.movil.logica.Formateador;
import co.edu.sena.pasantix.movil.modelo.Oferta;
import co.edu.sena.pasantix.movil.modelo.Usuario;

/**
 * Archivo   : OfertasActivity.java
 * Módulo    : Ofertas
 * Propósito : Pantalla principal del aprendiz. Lista las ofertas ABIERTAS
 *             (GET /api/ofertas?estado=ABIERTA) con búsqueda y filtro por
 *             modalidad. Desde aquí se abre el detalle y "Mis postulaciones".
 */
public class OfertasActivity extends Activity {

    private static final String[] CODIGOS_MODALIDAD = {"TODAS", "PRESENCIAL", "REMOTA", "HIBRIDA"};

    private final List<Oferta> todas = new ArrayList<>();
    private OfertaAdaptador adaptador;
    private EditText campoBuscar;
    private Spinner selectorModalidad;
    private TextView textoEstado;
    private Usuario usuario;

    @Override
    protected void onCreate(Bundle estadoGuardado) {
        super.onCreate(estadoGuardado);
        usuario = new GestorSesion(this).obtenerUsuario();
        if (usuario == null) {
            startActivity(new Intent(this, BienvenidaActivity.class));
            finish();
            return;
        }
        setContentView(R.layout.actividad_ofertas);
        ((TextView) findViewById(R.id.texto_saludo)).setText(getString(R.string.saludo, usuario.getPrimerNombre()));
        textoEstado = (TextView) findViewById(R.id.texto_estado_lista);
        campoBuscar = (EditText) findViewById(R.id.campo_buscar);
        selectorModalidad = (Spinner) findViewById(R.id.selector_modalidad);

        ArrayAdapter<CharSequence> opciones = ArrayAdapter.createFromResource(this,
                R.array.modalidades, R.layout.elemento_selector);
        opciones.setDropDownViewResource(R.layout.elemento_selector_desplegable);
        selectorModalidad.setAdapter(opciones);

        adaptador = new OfertaAdaptador(this);
        ListView lista = (ListView) findViewById(R.id.lista_ofertas);
        lista.setAdapter(adaptador);
        lista.setOnItemClickListener(new AdapterView.OnItemClickListener() {
            @Override public void onItemClick(AdapterView<?> padre, View vista, int posicion, long id) {
                Intent intencion = new Intent(OfertasActivity.this, DetalleOfertaActivity.class);
                intencion.putExtra(DetalleOfertaActivity.EXTRA_ID_OFERTA, (int) id);
                startActivity(intencion);
            }
        });

        campoBuscar.addTextChangedListener(new TextWatcher() {
            @Override public void beforeTextChanged(CharSequence s, int a, int b, int c) { }
            @Override public void onTextChanged(CharSequence s, int a, int b, int c) { aplicarFiltros(); }
            @Override public void afterTextChanged(Editable s) { }
        });
        selectorModalidad.setOnItemSelectedListener(new AdapterView.OnItemSelectedListener() {
            @Override public void onItemSelected(AdapterView<?> p, View v, int posicion, long id) { aplicarFiltros(); }
            @Override public void onNothingSelected(AdapterView<?> p) { }
        });

        findViewById(R.id.boton_mis_postulaciones).setOnClickListener(new View.OnClickListener() {
            @Override public void onClick(View v) {
                startActivity(new Intent(OfertasActivity.this, MisPostulacionesActivity.class));
            }
        });
        findViewById(R.id.boton_salir).setOnClickListener(new View.OnClickListener() {
            @Override public void onClick(View v) {
                new GestorSesion(OfertasActivity.this).cerrarSesion();
                startActivity(new Intent(OfertasActivity.this, BienvenidaActivity.class));
                finish();
            }
        });
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (usuario != null) cargarOfertas();
    }

    private void cargarOfertas() {
        textoEstado.setText(R.string.cargando);
        textoEstado.setVisibility(View.VISIBLE);
        final Repositorio repositorio = ProveedorRepositorio.obtener(this);
        EjecutorTareas.ejecutar(new EjecutorTareas.Tarea<List<Oferta>>() {
            @Override public List<Oferta> ejecutar() throws ExcepcionRepositorio {
                return repositorio.listarOfertasAbiertas();
            }
        }, new EjecutorTareas.Respuesta<List<Oferta>>() {
            @Override public void exito(List<Oferta> resultado) {
                todas.clear();
                todas.addAll(resultado);
                aplicarFiltros();
            }

            @Override public void error(String mensaje) {
                textoEstado.setText(mensaje);
                textoEstado.setVisibility(View.VISIBLE);
            }
        });
    }

    private void aplicarFiltros() {
        String modalidad = CODIGOS_MODALIDAD[Math.max(0, selectorModalidad.getSelectedItemPosition())];
        List<Oferta> filtradas = Formateador.filtrar(todas, campoBuscar.getText().toString(), modalidad);
        adaptador.actualizar(filtradas);
        textoEstado.setText(filtradas.isEmpty() ? getString(R.string.sin_ofertas)
                : getString(R.string.total_ofertas, filtradas.size()));
        textoEstado.setVisibility(View.VISIBLE);
    }
}

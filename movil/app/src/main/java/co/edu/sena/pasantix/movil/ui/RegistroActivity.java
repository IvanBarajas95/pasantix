package co.edu.sena.pasantix.movil.ui;

import android.app.Activity;
import android.os.Bundle;
import android.view.View;
import android.widget.Button;
import android.widget.EditText;
import android.widget.TextView;
import android.widget.Toast;

import java.util.List;

import co.edu.sena.pasantix.movil.R;
import co.edu.sena.pasantix.movil.datos.ExcepcionRepositorio;
import co.edu.sena.pasantix.movil.datos.ProveedorRepositorio;
import co.edu.sena.pasantix.movil.datos.Repositorio;
import co.edu.sena.pasantix.movil.logica.Validador;
import co.edu.sena.pasantix.movil.modelo.RegistroAprendiz;

/**
 * Archivo   : RegistroActivity.java
 * Módulo    : Autenticación (registro del aprendiz)
 * Propósito : Formulario "Soy pasante" que llama a POST /api/auth/registro.
 */
public class RegistroActivity extends Activity {

    private TextView textoError;
    private Button botonRegistrar;

    @Override
    protected void onCreate(Bundle estadoGuardado) {
        super.onCreate(estadoGuardado);
        setContentView(R.layout.actividad_registro);
        textoError = (TextView) findViewById(R.id.texto_error);
        botonRegistrar = (Button) findViewById(R.id.boton_registrar);
        botonRegistrar.setOnClickListener(new View.OnClickListener() {
            @Override public void onClick(View v) { registrar(); }
        });
    }

    private String texto(int idCampo) {
        return ((EditText) findViewById(idCampo)).getText().toString();
    }

    private void registrar() {
        final RegistroAprendiz datos = new RegistroAprendiz(texto(R.id.campo_nombres), texto(R.id.campo_apellidos),
                texto(R.id.campo_documento), texto(R.id.campo_programa), texto(R.id.campo_ciudad),
                texto(R.id.campo_correo), texto(R.id.campo_clave));
        List<String> errores = Validador.validarRegistro(datos);
        if (!errores.isEmpty()) {
            mostrarError(errores.get(0));
            return;
        }
        mostrarError(null);
        botonRegistrar.setEnabled(false);

        final Repositorio repositorio = ProveedorRepositorio.obtener(this);
        EjecutorTareas.ejecutar(new EjecutorTareas.Tarea<Boolean>() {
            @Override public Boolean ejecutar() throws ExcepcionRepositorio {
                repositorio.registrarAprendiz(datos);
                return Boolean.TRUE;
            }
        }, new EjecutorTareas.Respuesta<Boolean>() {
            @Override public void exito(Boolean resultado) {
                Toast.makeText(RegistroActivity.this, R.string.registro_exitoso, Toast.LENGTH_LONG).show();
                finish();
            }

            @Override public void error(String mensaje) {
                botonRegistrar.setEnabled(true);
                mostrarError(mensaje);
            }
        });
    }

    private void mostrarError(String mensaje) {
        textoError.setText(mensaje == null ? "" : mensaje);
        textoError.setVisibility(mensaje == null ? View.GONE : View.VISIBLE);
    }
}

package co.edu.sena.pasantix.movil.ui;

import android.app.Activity;
import android.content.Intent;
import android.os.Bundle;
import android.view.View;
import android.widget.Button;
import android.widget.EditText;
import android.widget.TextView;

import java.util.List;

import co.edu.sena.pasantix.movil.R;
import co.edu.sena.pasantix.movil.datos.GestorSesion;
import co.edu.sena.pasantix.movil.datos.ProveedorRepositorio;
import co.edu.sena.pasantix.movil.datos.Repositorio;
import co.edu.sena.pasantix.movil.logica.Validador;
import co.edu.sena.pasantix.movil.modelo.Usuario;

/**
 * Archivo   : IniciarSesionActivity.java
 * Módulo    : Autenticación
 * Propósito : Validar las credenciales, llamar a POST /api/auth/login y
 *             guardar el token JWT. Solo el rol APRENDIZ usa la app móvil.
 */
public class IniciarSesionActivity extends Activity {

    private EditText campoCorreo;
    private EditText campoClave;
    private TextView textoError;
    private Button botonIngresar;

    @Override
    protected void onCreate(Bundle estadoGuardado) {
        super.onCreate(estadoGuardado);
        setContentView(R.layout.actividad_iniciar_sesion);
        campoCorreo = (EditText) findViewById(R.id.campo_correo);
        campoClave = (EditText) findViewById(R.id.campo_clave);
        textoError = (TextView) findViewById(R.id.texto_error);
        botonIngresar = (Button) findViewById(R.id.boton_ingresar);

        botonIngresar.setOnClickListener(new View.OnClickListener() {
            @Override public void onClick(View v) { ingresar(); }
        });
        findViewById(R.id.enlace_registro).setOnClickListener(new View.OnClickListener() {
            @Override public void onClick(View v) {
                startActivity(new Intent(IniciarSesionActivity.this, RegistroActivity.class));
            }
        });
    }

    private void ingresar() {
        final String correo = campoCorreo.getText().toString().trim();
        final String clave = campoClave.getText().toString();
        List<String> errores = Validador.validarInicioSesion(correo, clave);
        if (!errores.isEmpty()) {
            mostrarError(errores.get(0));
            return;
        }
        mostrarError(null);
        botonIngresar.setEnabled(false);
        botonIngresar.setText(R.string.ingresando);

        final Repositorio repositorio = ProveedorRepositorio.obtener(this);
        EjecutorTareas.ejecutar(new EjecutorTareas.Tarea<Usuario>() {
            @Override public Usuario ejecutar() throws co.edu.sena.pasantix.movil.datos.ExcepcionRepositorio {
                return repositorio.iniciarSesion(correo, clave);
            }
        }, new EjecutorTareas.Respuesta<Usuario>() {
            @Override public void exito(Usuario usuario) {
                restaurarBoton();
                if (!usuario.esAprendiz()) {
                    mostrarError(getString(R.string.solo_aprendices));
                    return;
                }
                new GestorSesion(IniciarSesionActivity.this).guardarSesion(usuario);
                Intent intencion = new Intent(IniciarSesionActivity.this, OfertasActivity.class);
                intencion.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TASK);
                startActivity(intencion);
            }

            @Override public void error(String mensaje) {
                restaurarBoton();
                mostrarError(mensaje);
            }
        });
    }

    private void restaurarBoton() {
        botonIngresar.setEnabled(true);
        botonIngresar.setText(R.string.ingresar);
    }

    private void mostrarError(String mensaje) {
        textoError.setText(mensaje == null ? "" : mensaje);
        textoError.setVisibility(mensaje == null ? View.GONE : View.VISIBLE);
    }
}

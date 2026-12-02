package co.edu.sena.pasantix.movil.ui;

import android.app.Activity;
import android.content.Intent;
import android.os.Bundle;
import android.view.View;
import android.widget.TextView;

import co.edu.sena.pasantix.movil.R;
import co.edu.sena.pasantix.movil.datos.GestorSesion;

/**
 * Archivo   : BienvenidaActivity.java
 * Propósito : Primera pantalla. Si ya hay sesión abre las ofertas;
 *             si no, ofrece Iniciar sesión, Registrarse o Configuración.
 */
public class BienvenidaActivity extends Activity {

    private GestorSesion gestorSesion;

    @Override
    protected void onCreate(Bundle estadoGuardado) {
        super.onCreate(estadoGuardado);
        gestorSesion = new GestorSesion(this);
        if (gestorSesion.obtenerUsuario() != null) {
            abrir(OfertasActivity.class);
            finish();
            return;
        }
        setContentView(R.layout.actividad_bienvenida);

        findViewById(R.id.boton_iniciar_sesion).setOnClickListener(new View.OnClickListener() {
            @Override public void onClick(View v) { abrir(IniciarSesionActivity.class); }
        });
        findViewById(R.id.boton_registrarse).setOnClickListener(new View.OnClickListener() {
            @Override public void onClick(View v) { abrir(RegistroActivity.class); }
        });
        findViewById(R.id.enlace_configuracion).setOnClickListener(new View.OnClickListener() {
            @Override public void onClick(View v) { abrir(ConfiguracionActivity.class); }
        });
    }

    @Override
    protected void onResume() {
        super.onResume();
        TextView modo = (TextView) findViewById(R.id.texto_modo);
        if (modo != null) {
            modo.setText(gestorSesion.esModoDemo() ? getString(R.string.modo_demo_activo)
                    : getString(R.string.modo_api_activo, gestorSesion.obtenerUrlApi()));
        }
    }

    private void abrir(Class<?> pantalla) {
        startActivity(new Intent(this, pantalla));
    }
}

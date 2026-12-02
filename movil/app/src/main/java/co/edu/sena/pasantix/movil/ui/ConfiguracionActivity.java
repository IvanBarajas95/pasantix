package co.edu.sena.pasantix.movil.ui;

import android.app.Activity;
import android.os.Bundle;
import android.view.View;
import android.widget.EditText;
import android.widget.Switch;
import android.widget.Toast;

import co.edu.sena.pasantix.movil.R;
import co.edu.sena.pasantix.movil.datos.GestorSesion;

/**
 * Archivo   : ConfiguracionActivity.java
 * Propósito : Elegir de dónde salen los datos:
 *             - Modo demostración: datos de ejemplo, sin servidor.
 *             - API real: dirección de la API (emulador: http://10.0.2.2:3000/api;
 *               celular: http://IP-DEL-COMPUTADOR:3000/api en la misma red Wi-Fi).
 */
public class ConfiguracionActivity extends Activity {

    @Override
    protected void onCreate(Bundle estadoGuardado) {
        super.onCreate(estadoGuardado);
        setContentView(R.layout.actividad_configuracion);
        final GestorSesion gestor = new GestorSesion(this);
        final EditText campoUrl = (EditText) findViewById(R.id.campo_url);
        final Switch interruptorDemo = (Switch) findViewById(R.id.interruptor_demo);
        campoUrl.setText(gestor.obtenerUrlApi());
        interruptorDemo.setChecked(gestor.esModoDemo());

        findViewById(R.id.boton_guardar).setOnClickListener(new View.OnClickListener() {
            @Override public void onClick(View v) {
                String url = campoUrl.getText().toString().trim();
                if (!interruptorDemo.isChecked() && !url.matches("^https?://.+/api/?$")) {
                    campoUrl.setError(getString(R.string.url_invalida));
                    return;
                }
                gestor.guardarConfiguracion(url, interruptorDemo.isChecked());
                gestor.cerrarSesion(); // El token de un servidor no sirve en el otro.
                Toast.makeText(ConfiguracionActivity.this, R.string.configuracion_guardada, Toast.LENGTH_SHORT).show();
                finish();
            }
        });
        findViewById(R.id.boton_volver).setOnClickListener(new View.OnClickListener() {
            @Override public void onClick(View v) { finish(); }
        });
    }
}

package co.edu.sena.pasantix.movil.ui;

import android.content.Context;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.BaseAdapter;
import android.widget.TextView;

import java.util.ArrayList;
import java.util.List;

import co.edu.sena.pasantix.movil.R;
import co.edu.sena.pasantix.movil.logica.Formateador;
import co.edu.sena.pasantix.movil.modelo.Postulacion;

/**
 * Archivo   : PostulacionAdaptador.java
 * Componente: Adaptador de la lista "Mis postulaciones" con insignia de estado.
 */
public class PostulacionAdaptador extends BaseAdapter {

    private final LayoutInflater inflador;
    private List<Postulacion> postulaciones = new ArrayList<>();

    public PostulacionAdaptador(Context contexto) {
        inflador = LayoutInflater.from(contexto);
    }

    public void actualizar(List<Postulacion> nuevas) {
        postulaciones = nuevas;
        notifyDataSetChanged();
    }

    @Override public int getCount() { return postulaciones.size(); }
    @Override public Postulacion getItem(int posicion) { return postulaciones.get(posicion); }
    @Override public long getItemId(int posicion) { return postulaciones.get(posicion).getIdPostulacion(); }

    @Override
    public View getView(int posicion, View vista, ViewGroup padre) {
        if (vista == null) vista = inflador.inflate(R.layout.elemento_postulacion, padre, false);
        Postulacion p = getItem(posicion);
        ((TextView) vista.findViewById(R.id.texto_oferta)).setText(p.getOferta());
        ((TextView) vista.findViewById(R.id.texto_empresa)).setText(p.getEmpresa());
        ((TextView) vista.findViewById(R.id.texto_fecha)).setText(
                vista.getContext().getString(R.string.postulado_el, Formateador.fecha(p.getFecha())));
        TextView insignia = (TextView) vista.findViewById(R.id.texto_estado);
        insignia.setText(Formateador.estado(p.getEstado()));
        if ("ACEPTADA".equals(p.getEstado())) insignia.setBackgroundResource(R.drawable.insignia_aceptada);
        else if ("RECHAZADA".equals(p.getEstado())) insignia.setBackgroundResource(R.drawable.insignia_rechazada);
        else insignia.setBackgroundResource(R.drawable.insignia_pendiente);
        return vista;
    }
}

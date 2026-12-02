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
import co.edu.sena.pasantix.movil.modelo.Oferta;

/**
 * Archivo   : OfertaAdaptador.java
 * Componente: Adaptador reutilizable (patrón Adapter + ViewHolder)
 * Propósito : Convertir cada Oferta en una tarjeta de la lista (elemento_oferta.xml).
 */
public class OfertaAdaptador extends BaseAdapter {

    private final LayoutInflater inflador;
    private List<Oferta> ofertas = new ArrayList<>();

    public OfertaAdaptador(Context contexto) {
        inflador = LayoutInflater.from(contexto);
    }

    public void actualizar(List<Oferta> nuevas) {
        ofertas = nuevas;
        notifyDataSetChanged();
    }

    @Override public int getCount() { return ofertas.size(); }
    @Override public Oferta getItem(int posicion) { return ofertas.get(posicion); }
    @Override public long getItemId(int posicion) { return ofertas.get(posicion).getIdOferta(); }

    /** Guarda las referencias de la tarjeta para no buscarlas cada vez (rendimiento). */
    private static class Contenedor {
        TextView logo, empresa, titulo, detalle, cierre;
    }

    @Override
    public View getView(int posicion, View vista, ViewGroup padre) {
        Contenedor c;
        if (vista == null) {
            vista = inflador.inflate(R.layout.elemento_oferta, padre, false);
            c = new Contenedor();
            c.logo = (TextView) vista.findViewById(R.id.texto_logo);
            c.empresa = (TextView) vista.findViewById(R.id.texto_empresa);
            c.titulo = (TextView) vista.findViewById(R.id.texto_titulo);
            c.detalle = (TextView) vista.findViewById(R.id.texto_detalle);
            c.cierre = (TextView) vista.findViewById(R.id.texto_cierre);
            vista.setTag(c);
        } else {
            c = (Contenedor) vista.getTag();
        }
        Oferta oferta = getItem(posicion);
        c.logo.setText(Formateador.iniciales(oferta.getEmpresa()));
        c.empresa.setText(oferta.getEmpresa());
        c.titulo.setText(oferta.getTitulo());
        c.detalle.setText(Formateador.modalidad(oferta.getModalidad()) + " · " + oferta.getArea()
                + " · " + Formateador.cupos(oferta.getCupos()));
        c.cierre.setText(vista.getContext().getString(R.string.cierra_el, Formateador.fecha(oferta.getFechaCierre())));
        return vista;
    }
}

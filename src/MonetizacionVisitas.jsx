import React, { useEffect, useState } from 'react';
import { supabase } from './supabaseClient';
import { Eye, TrendingUp } from 'lucide-react';

export function ContadorVisitas({ esAdmin }) {
  const [visitas, setVisitas] = useState(0);

  useEffect(() => {
    registrarYSumarVisita();
  }, []);

  async function registrarYSumarVisita() {
    const { data } = await supabase
      .from('estadisticas_web')
      .select('visitas_totales')
      .eq('id', 'global')
      .single();

    const actual = Number(data?.visitas_totales || 0);
    const yaContada = sessionStorage.getItem('dpg_visita_contada');

    if (!yaContada) {
      const nuevoTotal = actual + 1;
      sessionStorage.setItem('dpg_visita_contada', '1');
      await supabase
        .from('estadisticas_web')
        .update({ visitas_totales: nuevoTotal })
        .eq('id', 'global');
      setVisitas(nuevoTotal);
    } else {
      setVisitas(actual);
    }
  }

  return (
    <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#0F1522] border border-cyan-500/30 text-xs font-black text-cyan-300">
      <Eye className="w-3.5 h-3.5 text-[#00F0FF]" />
      <span>{visitas.toLocaleString('es-CL')} Visitas</span>
      {esAdmin && <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />}
    </div>
  );
}

export function BloqueAnuncioPublicitario({ slotId = 'BANNER-PRINCIPAL' }) {
  useEffect(() => {
    // 1. Cargar Social Bar (1 sola vez por sesion)
    if (!document.getElementById('adsterra-social-bar')) {
      const socialScript = document.createElement('script');
      socialScript.id = 'adsterra-social-bar';
      socialScript.setAttribute('data-cfasync', 'false');
      socialScript.src = 'https://czernik.org/14/f753ea03808f3d5f954d608f0b0edeed';
      document.body.appendChild(socialScript);
    }

    // 2. Cargar Banner 320x50 dentro de la caja publicitaria
    const contenedor = document.getElementById(`ad-container-${slotId}`);
    if (!contenedor || contenedor.dataset.cargado === '1') return;
    contenedor.dataset.cargado = '1';
    contenedor.innerHTML = '';

    const conf = document.createElement('script');
    conf.type = 'text/javascript';
    conf.innerHTML = `
      atOptions = {
        'key' : '59c0f8df6b1b80f0463e2531f7ce5163',
        'format' : 'iframe',
        'height' : 50,
        'width' : 320,
        'params' : {}
      };
    `;

    const bannerScript = document.createElement('script');
    bannerScript.setAttribute('data-cfasync', 'false');
    bannerScript.src = 'https://czernik.org/22/59c0f8df6b1b80f0463e2531f7ce5163';

    contenedor.appendChild(conf);
    contenedor.appendChild(bannerScript);
  }, [slotId]);

  return (
    <div className="my-5 bg-[#0B0F19] border border-white/10 rounded-2xl p-3 text-center space-y-1.5 overflow-hidden">
      <span className="text-[9px] font-black uppercase tracking-widest text-gray-500 block">
        Publicidad Oficial • {slotId}
      </span>
      <div id={`ad-container-${slotId}`} className="min-h-[55px] flex items-center justify-center overflow-x-auto" />
    </div>
  );
}

import React, { useState, useEffect } from 'react';
import { supabase } from './supabaseClient';
import { Users, Plus, KeyRound, Share2, Copy, Check, Trash2, ShieldAlert } from 'lucide-react';

export function VistaEquipos({ usuario, perfilActual, JUEGOS, codigoInvitacionUrl, limpiarCodigoUrl }) {
  const [equipos, setEquipos] = useState([]);
  const [miembros, setMiembros] = useState([]);
  const [nombreNuevo, setNombreNuevo] = useState('');
  const [tagNuevo, setTagNuevo] = useState('');
  const [juegoNuevo, setJuegoNuevo] = useState('Valorant Mobile');
  const [codigoUnirse, setCodigoUnirse] = useState(codigoInvitacionUrl || '');
  const [copiado, setCopiado] = useState(false);
  const [cargando, setCargando] = useState(false);

  useEffect(() => { cargarEquipos(); }, []);

  useEffect(() => {
    if (codigoInvitacionUrl && usuario && perfilActual) {
      unirsePorCodigoDirecto(codigoInvitacionUrl);
      limpiarCodigoUrl();
    }
  }, [codigoInvitacionUrl, usuario, perfilActual]);

  async function cargarEquipos() {
    const { data: eq } = await supabase.from('equipos').select('*').order('creado_en', { ascending: true });
    const { data: mb } = await supabase.from('miembros_equipo').select('*').order('unido_en', { ascending: true });
    setEquipos(eq || []);
    setMiembros(mb || []);
  }

  async function handleCrearEquipo(e) {
    e.preventDefault();
    if (!usuario || !perfilActual) return alert('Debes iniciar sesion primero');
    if (!nombreNuevo.trim()) return;
    setCargando(true);

    const { data, error } = await supabase.from('equipos').insert([{
      nombre: nombreNuevo.trim(),
      tag: tagNuevo.trim().toUpperCase() || nombreNuevo.trim().slice(0, 3).toUpperCase(),
      juego_principal: juegoNuevo,
      capitan_id: usuario.id,
      capitan_gamertag: perfilActual.gamertag
    }]).select();

    if (!error && data && data[0]) {
      await supabase.from('miembros_equipo').insert([{
        equipo_id: data[0].id,
        usuario_id: usuario.id,
        gamertag: perfilActual.gamertag,
        rol_equipo: 'Capitan'
      }]);
      setNombreNuevo('');
      setTagNuevo('');
      cargarEquipos();
    } else {
      alert('Error al crear equipo: ' + error?.message);
    }
    setCargando(false);
  }

  async function unirsePorCodigoDirecto(cod) {
    const codigoLimpio = cod.trim().padStart(6, '0');
    const { data: eqDb } = await supabase.from('equipos').select('*').eq('codigo', codigoLimpio).single();
    if (!eqDb) return alert('Codigo de equipo no valido: ' + codigoLimpio);

    const { error } = await supabase.from('miembros_equipo').insert([{
      equipo_id: eqDb.id,
      usuario_id: usuario.id,
      gamertag: perfilActual.gamertag,
      rol_equipo: 'Jugador'
    }]);

    if (!error) {
      alert('Te uniste exitosamente al equipo ' + eqDb.nombre + '!');
      setCodigoUnirse('');
      cargarEquipos();
    } else {
      alert('Ya perteneces a este equipo o hubo un error.');
    }
  }

  async function handleUnirseSubmit(e) {
    e.preventDefault();
    if (!usuario || !perfilActual) return alert('Inicia sesion o create una cuenta primero');
    if (!codigoUnirse.trim()) return;
    await unirsePorCodigoDirecto(codigoUnirse);
  }

  async function expulsarMiembro(miembroId) {
    if (!confirm('Quitar a este jugador del equipo?')) return;
    await supabase.from('miembros_equipo').delete().eq('id', miembroId);
    cargarEquipos();
  }

  async function eliminarEquipo(equipoId) {
    if (!confirm('Eliminar este equipo permanentemente?')) return;
    await supabase.from('equipos').delete().eq('id', equipoId);
    cargarEquipos();
  }

  function compartirWhatsApp(eq) {
    const urlInvitacion = window.location.origin + '/?equipo=' + eq.codigo;
    const texto = `Unete a mi equipo *${eq.nombre}* en DALEPLAYGO!\n\n1. Entra con este enlace: ${urlInvitacion}\n2. O ingresa el codigo unico: *${eq.codigo}*`;
    window.open('https://wa.me' + encodeURIComponent(texto), '_blank');
  }

  function copiarCodigo(cod) {
    navigator.clipboard.writeText(cod);
    setCopiado(cod);
    setTimeout(() => setCopiado(false), 2000);
  }

  const misIdsEquipos = usuario ? miembros.filter(m => m.usuario_id === usuario.id).map(m => m.equipo_id) : [];
  const misEquipos = equipos.filter(eq => misIdsEquipos.includes(eq.id));
  

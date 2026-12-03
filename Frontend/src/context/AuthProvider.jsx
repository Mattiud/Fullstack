import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AuthContext } from './authContext';
import { setUnauthorizedHandler, setVencimientoHandler } from '../api/client';
import { login, logout, obtenerSesion, registrarActividad } from '../api/auth';

// Interacciones del usuario que cuentan como actividad: mouse, clics, teclado, rueda,
// pantalla táctil, desplazamiento y navegación con los botones atrás/adelante.
const EVENTOS_ACTIVIDAD = [
  'pointerdown',
  'pointermove',
  'keydown',
  'wheel',
  'touchstart',
  'scroll',
  'popstate',
];
// Margen tras el vencimiento antes de comprobarlo con el servidor.
const MARGEN_COMPROBACION_MS = 1000;
// Si el servidor confirma que la sesión sigue vigente sin un vencimiento nuevo (el reloj
// local va adelantado), se vuelve a comprobar tras este intervalo como mínimo.
const REVISION_MINIMA_MS = 5 * 1000;
// Si la comprobación falla por un problema de conexión, se reintenta...
const REINTENTO_MS = 15 * 1000;
// ...pero, vencida la sesión, sin poder confirmarla con el servidor se cierra localmente.
const GRACIA_SIN_CONEXION_MS = 60 * 1000;
// Intervalo mínimo entre dos avisos de actividad (evita repetirlos si fallan por la
// conexión o si el reloj local difiere del servidor).
const ESPERA_ACTIVIDAD_MS = 15 * 1000;
// Canal entre pestañas del mismo navegador: un cierre en una se aplica en todas.
const CANAL_SESION = 'sgp-sesion';
const OPCIONES_EVENTO = { passive: true, capture: true };

// Estado centralizado de la sesión. Al cargar la aplicación consulta /api/auth/me para
// recuperar la sesión desde la cookie HttpOnly; no se guarda nada en localStorage.
//
// Cierre por inactividad: el servidor renueva la sesión con cada actividad e informa en
// cada respuesta el vencimiento y el instante desde el que puede renovarse (la duración
// solo se configura en el backend). Al llegar el vencimiento se comprueba con el
// servidor (otra pestaña pudo renovarla) y, si venció, se cierra la sesión local con el
// aviso correspondiente.
export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [sesionVence, setSesionVence] = useState(null);
  // 'inactividad' cuando la sesión se cerró por vencimiento.
  const [motivoCierre, setMotivoCierre] = useState(null);
  const usuarioRef = useRef(null);
  usuarioRef.current = usuario;
  const sesionVenceRef = useRef(null);
  sesionVenceRef.current = sesionVence;
  const renovableRef = useRef(null);
  const canalRef = useRef(null);

  // Limpia la sesión local (la interfaz vuelve al inicio de sesión) y, si había una
  // abierta, avisa a las demás pestañas.
  const cerrarLocal = useCallback((motivo, { difundir = true } = {}) => {
    const habiaSesion = Boolean(usuarioRef.current);
    // Un rechazo tardío de una solicitud en curso no borra el aviso de inactividad.
    if (!habiaSesion && !motivo) return;
    usuarioRef.current = null;
    renovableRef.current = null;
    setMotivoCierre(motivo);
    setUsuario(null);
    setSesionVence(null);
    if (habiaSesion && difundir) {
      canalRef.current?.postMessage({ tipo: 'cierre', motivo });
    }
  }, []);

  const cerrarPorInactividad = useCallback(
    () => cerrarLocal('inactividad'),
    [cerrarLocal]
  );

  useEffect(() => {
    let vigente = true;
    obtenerSesion()
      .then((usuarioSesion) => {
        if (vigente) setUsuario(usuarioSesion);
      })
      .catch(() => {
        if (vigente) setUsuario(null);
      })
      .finally(() => {
        if (vigente) setCargando(false);
      });
    return () => {
      vigente = false;
    };
  }, []);

  useEffect(() => {
    setUnauthorizedHandler((codigo) => {
      // Sin cookie (el navegador la descarta al vencer) el servidor no puede indicar
      // que fue por inactividad; se deduce del vencimiento conocido.
      const vence = sesionVenceRef.current;
      if (codigo === 'SESION_EXPIRADA' || (vence && Date.now() >= vence)) {
        cerrarPorInactividad();
      } else {
        cerrarLocal(null);
      }
    });
    setVencimientoHandler(({ vence, renovable }) => {
      const instante = Date.parse(vence);
      if (!Number.isNaN(instante)) setSesionVence(instante);
      const desde = Date.parse(renovable);
      renovableRef.current = Number.isNaN(desde) ? null : desde;
    });
    return () => {
      setUnauthorizedHandler(null);
      setVencimientoHandler(null);
    };
  }, [cerrarPorInactividad, cerrarLocal]);

  // Cierre de sesión en otra pestaña (manual o por inactividad).
  useEffect(() => {
    if (typeof BroadcastChannel === 'undefined') return undefined;
    const canal = new BroadcastChannel(CANAL_SESION);
    canalRef.current = canal;
    canal.onmessage = ({ data }) => {
      if (data?.tipo === 'cierre' && usuarioRef.current) {
        cerrarLocal(data.motivo ?? null, { difundir: false });
      }
    };
    return () => {
      canal.close();
      canalRef.current = null;
    };
  }, [cerrarLocal]);

  // Comprobación al llegar el vencimiento conocido.
  useEffect(() => {
    if (!usuario || !sesionVence) return undefined;
    let vigente = true;
    let enCurso = false;
    let temporizador;

    function programar(espera) {
      clearTimeout(temporizador);
      temporizador = setTimeout(comprobar, espera);
    }

    function comprobar() {
      if (enCurso) return;
      enCurso = true;
      clearTimeout(temporizador);
      obtenerSesion()
        .then((usuarioSesion) => {
          if (!vigente) return;
          if (!usuarioSesion) {
            cerrarPorInactividad();
            return;
          }
          // Sigue vigente. Si otra pestaña la renovó, el nuevo vencimiento llega en la
          // respuesta y reinicia este efecto; si no (reloj local adelantado), se vuelve
          // a comprobar hasta que el servidor la dé por vencida.
          programar(
            Math.max(sesionVence - Date.now(), REVISION_MINIMA_MS) +
              MARGEN_COMPROBACION_MS
          );
        })
        .catch(() => {
          if (!vigente) return;
          // Sin conexión no se puede confirmar si otra pestaña la renovó. Pasado un
          // margen tras el vencimiento se cierra igualmente: la pantalla no debe seguir
          // mostrando datos de una sesión probablemente vencida.
          if (Date.now() >= sesionVence + GRACIA_SIN_CONEXION_MS) {
            cerrarPorInactividad();
          } else {
            programar(REINTENTO_MS);
          }
        })
        .finally(() => {
          enCurso = false;
        });
    }

    // Al volver a la pestaña (o tras suspender el equipo) se comprueba de inmediato si
    // el vencimiento ya pasó, sin esperar al temporizador.
    function alVolver() {
      if (document.visibilityState === 'visible' && Date.now() >= sesionVence) {
        comprobar();
      }
    }

    programar(Math.max(0, sesionVence - Date.now()) + MARGEN_COMPROBACION_MS);
    document.addEventListener('visibilitychange', alVolver);
    return () => {
      vigente = false;
      clearTimeout(temporizador);
      document.removeEventListener('visibilitychange', alVolver);
    };
  }, [usuario, sesionVence, cerrarPorInactividad]);

  // Actividad en la pantalla sin solicitudes al servidor (por ejemplo, al redactar un
  // informe): se informa cuando el servidor admite renovar la sesión.
  useEffect(() => {
    if (!usuario) return undefined;
    let enviando = false;
    let ultimoEnvio = 0;

    function alInteractuar() {
      const renovable = renovableRef.current;
      const ahora = Date.now();
      if (
        !renovable ||
        enviando ||
        ahora < renovable ||
        ahora - ultimoEnvio < ESPERA_ACTIVIDAD_MS
      ) {
        return;
      }
      enviando = true;
      ultimoEnvio = ahora;
      // Si falla por la conexión, la siguiente interacción lo reintenta. Si la sesión
      // ya venció, el rechazo del servidor cierra la sesión (no la revive).
      registrarActividad()
        .catch(() => {})
        .finally(() => {
          enviando = false;
        });
    }

    for (const evento of EVENTOS_ACTIVIDAD) {
      window.addEventListener(evento, alInteractuar, OPCIONES_EVENTO);
    }
    return () => {
      for (const evento of EVENTOS_ACTIVIDAD) {
        window.removeEventListener(evento, alInteractuar, OPCIONES_EVENTO);
      }
    };
  }, [usuario]);

  const iniciarSesion = useCallback(async (email, password) => {
    const usuarioSesion = await login(email, password);
    setMotivoCierre(null);
    setUsuario(usuarioSesion);
    return usuarioSesion;
  }, []);

  const cerrarSesion = useCallback(async () => {
    try {
      await logout();
    } finally {
      cerrarLocal(null);
    }
  }, [cerrarLocal]);

  const tienePermiso = useCallback(
    (permiso) => Boolean(usuario?.permisos?.includes(permiso)),
    [usuario]
  );

  const valor = useMemo(
    () => ({
      usuario,
      cargando,
      motivoCierre,
      iniciarSesion,
      cerrarSesion,
      tienePermiso,
      actualizarSesion: setUsuario,
    }),
    [usuario, cargando, motivoCierre, iniciarSesion, cerrarSesion, tienePermiso]
  );

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}

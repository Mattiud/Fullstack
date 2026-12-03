import { Suspense, useEffect, useRef, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import styled, { css } from 'styled-components';
import { useAuth } from '../context/useAuth';
import { NOMBRES_ROLES, PERMISOS } from '../constants/auth';
import { iniciales } from '../utils/formato';
import {
  Avatar,
  BotonAccion,
  BotonIcono,
  Cargando,
  estadosInteractivos,
} from './ui';
import Icono from './Icono';
import IconoNavegacion from './IconoNavegacion';

// Estructura común: barra lateral fija a la izquierda y contenido a la derecha.
// La barra mide lo mismo que la ventana (100dvh) y queda fija mientras el
// contenido se desplaza; si las opciones no caben, solo la lista se desplaza por
// dentro y la cuenta con "Cerrar sesión" queda siempre visible abajo.
// Bajo theme.tabletVertical la barra pasa a ser un menú desplegable que se abre
// desde una barra superior.

const Estructura = styled.div`
  display: flex;
  min-height: 100vh;
  min-height: 100dvh;

  @media (max-width: ${({ theme }) => theme.tabletVertical}) {
    flex-direction: column;
  }
`;

const SaltarContenido = styled.a`
  position: absolute;
  left: 12px;
  top: -100px;
  z-index: 100;
  padding: 10px 16px;
  border-radius: ${({ theme }) => theme.radioControl};
  background: ${({ theme }) => theme.colores.texto};
  color: ${({ theme }) => theme.colores.textoInverso};
  font-weight: ${({ theme }) => theme.peso.semi};
  text-decoration: none;

  &:focus {
    top: 12px;
    color: ${({ theme }) => theme.colores.textoInverso};
  }
`;

const BarraSuperior = styled.header`
  display: none;

  @media (max-width: ${({ theme }) => theme.tabletVertical}) {
    position: sticky;
    top: 0;
    z-index: 30;
    display: flex;
    align-items: center;
    gap: ${({ theme }) => theme.espacio[3]};
    height: 56px;
    padding: 0 ${({ theme }) => theme.espacio[3]};
    background: ${({ theme }) => theme.colores.superficie};
    border-bottom: 1px solid ${({ theme }) => theme.colores.bordeSuave};
  }
`;

const Marca = styled.div`
  display: flex;
  align-items: baseline;
  gap: 8px;
  min-width: 0;

  strong {
    font-size: 1.25rem;
    font-weight: ${({ theme }) => theme.peso.negrita};
    letter-spacing: 0.02em;
    color: ${({ theme }) => theme.colores.primario};
  }

  span {
    font-size: ${({ theme }) => theme.texto.sm};
    font-weight: ${({ theme }) => theme.peso.medio};
    color: ${({ theme }) => theme.colores.textoSuave};
  }
`;

const MarcaSuperior = styled(Marca)`
  flex: 1;
`;

const Fondo = styled.div`
  display: none;

  @media (max-width: ${({ theme }) => theme.tabletVertical}) {
    display: block;
    position: fixed;
    inset: 0;
    z-index: 45;
    background: ${({ theme }) => theme.overlay};
  }
`;

const Lateral = styled.aside`
  width: ${({ theme }) => theme.anchoLateral};
  flex: none;
  position: sticky;
  top: 0;
  align-self: flex-start;
  height: 100vh;
  height: 100dvh;
  display: flex;
  flex-direction: column;
  background: ${({ theme }) => theme.colores.lateral};
  border-right: 1px solid ${({ theme }) => theme.colores.bordeTarjeta};

  @media (max-width: ${({ theme }) => theme.tabletVertical}) {
    position: fixed;
    inset: 0 auto 0 0;
    z-index: 50;
    width: min(300px, 86vw);
    box-shadow: ${({ theme }) => theme.sombraElevada};
    transform: translateX(-105%);
    visibility: hidden;
    transition:
      transform 0.22s cubic-bezier(0.22, 1, 0.36, 1),
      visibility 0.22s;

    ${({ $abierto }) =>
      $abierto &&
      css`
        transform: none;
        visibility: visible;
      `}
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

const CabeceraLateral = styled.div`
  flex: none;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.espacio[2]};
  height: 64px;
  padding: 0 ${({ theme }) => theme.espacio[3]} 0
    ${({ theme }) => theme.espacio[5]};
  border-bottom: 1px solid ${({ theme }) => theme.colores.bordeTarjeta};
`;

const CerrarMenu = styled(BotonIcono)`
  display: none;

  @media (max-width: ${({ theme }) => theme.tabletVertical}) {
    display: inline-flex;
  }
`;

const estiloEnlaceLateral = css`
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 40px;
  padding: 8px 12px;
  border-radius: ${({ theme }) => theme.radioControl};
  color: ${({ theme }) => theme.colores.texto};
  font-weight: ${({ theme }) => theme.peso.medio};
  text-decoration: none;
  ${estadosInteractivos}

  svg {
    flex: none;
    color: ${({ theme }) => theme.colores.textoSuave};
    transition: color 0.16s ease;
  }

  &:hover {
    background: ${({ theme }) => theme.colores.lateralActivo};
    color: ${({ theme }) => theme.colores.texto};
  }

  &.active {
    background: ${({ theme }) => theme.colores.lateralActivo};
    color: ${({ theme }) => theme.colores.primarioOscuro};
    font-weight: ${({ theme }) => theme.peso.semi};
  }

  &.active svg {
    color: ${({ theme }) => theme.colores.primario};
  }

  @media (max-width: ${({ theme }) => theme.tabletVertical}) {
    min-height: 44px;
  }
`;

const Navegacion = styled.nav`
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
  padding: ${({ theme }) => theme.espacio[3]};
  display: flex;
  flex-direction: column;
  gap: 2px;

  a {
    ${estiloEnlaceLateral}
  }
`;

const GrupoNavegacion = styled.p`
  margin: ${({ theme }) => `${theme.espacio[4]} 0 ${theme.espacio[1]}`};
  padding: 0 12px;
  font-size: ${({ theme }) => theme.texto.xs};
  font-weight: ${({ theme }) => theme.peso.semi};
  color: ${({ theme }) => theme.colores.textoSuave};
`;

const Cuenta = styled.div`
  flex: none;
  padding: ${({ theme }) => theme.espacio[3]};
  border-top: 1px solid ${({ theme }) => theme.colores.bordeTarjeta};
  display: grid;
  gap: 2px;
`;

const Persona = styled.div`
  display: flex;
  gap: 10px;
  align-items: center;
  padding: 6px 12px 10px;
  min-width: 0;
`;

const DatosPersona = styled.span`
  display: grid;
  min-width: 0;
  font-weight: ${({ theme }) => theme.peso.semi};
  line-height: 1.3;

  span {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
`;

const Rol = styled.span`
  color: ${({ theme }) => theme.colores.textoSuave};
  font-size: ${({ theme }) => theme.texto.sm};
  font-weight: ${({ theme }) => theme.peso.normal};
`;

const EnlaceCuenta = styled(NavLink)`
  ${estiloEnlaceLateral}
  min-height: 36px;

  @media (max-width: ${({ theme }) => theme.tabletVertical}) {
    min-height: 44px;
  }
  font-size: ${({ theme }) => theme.texto.sm};

  .icono {
    width: 18px;
    height: 18px;
  }
`;

const CerrarSesion = styled(BotonAccion)`
  justify-content: flex-start;
  gap: 10px;
  min-height: 36px;

  @media (max-width: ${({ theme }) => theme.tabletVertical}) {
    min-height: 44px;
  }
  padding: 8px 12px;
  color: ${({ theme }) => theme.colores.texto};

  .icono {
    width: 18px;
    height: 18px;
    color: ${({ theme }) => theme.colores.textoSuave};
  }

  &:hover:not(:disabled) {
    border-color: transparent;
  }
`;

const Principal = styled.main`
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;

  &:focus {
    outline: none;
  }
`;

// Con el menú desplegable abierto el foco queda dentro de él (Tab y Mayús+Tab
// recorren solo sus elementos).
const SELECTOR_ENFOCABLES =
  'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

export default function AppLayout() {
  const { usuario, cerrarSesion, tienePermiso } = useAuth();
  const [cerrando, setCerrando] = useState(false);
  const [menuAbierto, setMenuAbierto] = useState(false);
  const { pathname } = useLocation();
  const lateralRef = useRef(null);
  const botonMenuRef = useRef(null);

  // El menú se cierra al navegar a otra pantalla.
  useEffect(() => {
    setMenuAbierto(false);
  }, [pathname]);

  // Abierto: bloquea el desplazamiento de la página y enfoca el primer enlace.
  useEffect(() => {
    if (!menuAbierto) return undefined;
    const anterior = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    lateralRef.current?.querySelector(SELECTOR_ENFOCABLES)?.focus();
    return () => {
      document.body.style.overflow = anterior;
    };
  }, [menuAbierto]);

  function cerrarMenu() {
    setMenuAbierto(false);
    botonMenuRef.current?.focus();
  }

  function handleKeyDownLateral(evento) {
    if (!menuAbierto) return;
    if (evento.key === 'Escape') {
      evento.preventDefault();
      cerrarMenu();
      return;
    }
    if (evento.key !== 'Tab') return;
    const enfocables = [
      ...lateralRef.current.querySelectorAll(SELECTOR_ENFOCABLES),
    ];
    if (enfocables.length === 0) return;
    const primero = enfocables[0];
    const ultimo = enfocables[enfocables.length - 1];
    if (evento.shiftKey && document.activeElement === primero) {
      evento.preventDefault();
      ultimo.focus();
    } else if (!evento.shiftKey && document.activeElement === ultimo) {
      evento.preventDefault();
      primero.focus();
    }
  }

  async function handleCerrarSesion() {
    setCerrando(true);
    try {
      await cerrarSesion();
    } catch {
      // La sesión local se cierra igualmente aunque falle la solicitud.
    }
  }

  const habilitado = !usuario.debeCambiarPassword;
  const administra =
    tienePermiso(PERMISOS.DIAGNOSTICOS_TIPOS) ||
    tienePermiso(PERMISOS.INFORMES_CONFIGURAR) ||
    tienePermiso(PERMISOS.USUARIOS_GESTIONAR);

  return (
    <Estructura>
      <SaltarContenido href="#contenido">Ir al contenido</SaltarContenido>

      <BarraSuperior>
        <BotonIcono
          ref={botonMenuRef}
          type="button"
          $variante="fantasma"
          aria-label="Abrir menú"
          aria-expanded={menuAbierto}
          aria-controls="menu-lateral"
          onClick={() => setMenuAbierto(true)}
        >
          <Icono nombre="menu" />
        </BotonIcono>
        <MarcaSuperior>
          <strong>SGP</strong>
          <span>Psicopedagogía</span>
        </MarcaSuperior>
        <Avatar aria-hidden="true">{iniciales(usuario.nombre)}</Avatar>
      </BarraSuperior>

      {menuAbierto && <Fondo aria-hidden="true" onClick={cerrarMenu} />}

      <Lateral
        id="menu-lateral"
        ref={lateralRef}
        $abierto={menuAbierto}
        onKeyDown={handleKeyDownLateral}
      >
        <CabeceraLateral>
          <Marca>
            <strong>SGP</strong>
            <span>Psicopedagogía</span>
          </Marca>
          <CerrarMenu
            type="button"
            $variante="fantasma"
            aria-label="Cerrar menú"
            onClick={cerrarMenu}
          >
            <Icono nombre="cerrar" />
          </CerrarMenu>
        </CabeceraLateral>

        <Navegacion aria-label="Principal">
          {habilitado && (
            <>
              <NavLink to="/" end>
                <IconoNavegacion nombre="inicio" />
                Inicio
              </NavLink>
              {tienePermiso(PERMISOS.EXPEDIENTES_LEER) && (
                <NavLink to="/menores">
                  <IconoNavegacion nombre="menores" />
                  Menores
                </NavLink>
              )}
              {tienePermiso(PERMISOS.EXPEDIENTES_LEER) && (
                <NavLink to="/diagnosticos">
                  <IconoNavegacion nombre="diagnosticos" />
                  Diagnósticos
                </NavLink>
              )}
              {tienePermiso(PERMISOS.EXPEDIENTES_LEER) && (
                <NavLink to="/sesiones">
                  <IconoNavegacion nombre="sesiones" />
                  Sesiones
                </NavLink>
              )}
              {tienePermiso(PERMISOS.EXPEDIENTES_LEER) && (
                <NavLink to="/calendario">
                  <IconoNavegacion nombre="calendario" />
                  Calendario
                </NavLink>
              )}
              {tienePermiso(PERMISOS.INFORMES_EMITIR) && (
                <NavLink to="/informes">
                  <IconoNavegacion nombre="informes" />
                  Informes
                </NavLink>
              )}
              {administra && (
                <GrupoNavegacion aria-hidden="true">
                  Administración
                </GrupoNavegacion>
              )}
              {tienePermiso(PERMISOS.DIAGNOSTICOS_TIPOS) && (
                <NavLink to="/tipos-diagnostico">
                  <IconoNavegacion nombre="tiposDiagnostico" />
                  Tipos de diagnóstico
                </NavLink>
              )}
              {tienePermiso(PERMISOS.INFORMES_CONFIGURAR) && (
                <NavLink to="/configuracion-informes">
                  <IconoNavegacion nombre="configuracionInformes" />
                  Configuración de informes
                </NavLink>
              )}
              {tienePermiso(PERMISOS.USUARIOS_GESTIONAR) && (
                <NavLink to="/usuarios">
                  <IconoNavegacion nombre="usuarios" />
                  Usuarios
                </NavLink>
              )}
            </>
          )}
        </Navegacion>

        <Cuenta>
          <Persona>
            <Avatar aria-hidden="true">{iniciales(usuario.nombre)}</Avatar>
            <DatosPersona>
              <span>{usuario.nombre}</span>
              <Rol>{NOMBRES_ROLES[usuario.rol] ?? usuario.rol}</Rol>
            </DatosPersona>
          </Persona>
          <EnlaceCuenta to="/cambiar-password">
            <Icono nombre="llave" />
            Cambiar contraseña
          </EnlaceCuenta>
          {tienePermiso(PERMISOS.INFORMES_EMITIR) && habilitado && (
            <EnlaceCuenta to="/datos-profesionales">
              <Icono nombre="perfil" />
              Datos profesionales
            </EnlaceCuenta>
          )}
          <CerrarSesion
            type="button"
            onClick={handleCerrarSesion}
            disabled={cerrando}
          >
            <Icono nombre="salir" />
            {cerrando ? 'Cerrando…' : 'Cerrar sesión'}
          </CerrarSesion>
        </Cuenta>
      </Lateral>

      <Principal id="contenido" tabIndex={-1}>
        <Suspense fallback={<Cargando role="status">Cargando…</Cargando>}>
          <Outlet />
        </Suspense>
      </Principal>
    </Estructura>
  );
}

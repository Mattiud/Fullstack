import { createElement } from 'react';
import { Link } from 'react-router-dom';
import styled, { css, keyframes } from 'styled-components';
import Icono from './Icono';

// Componentes base del sistema (tokens en styles/theme.js). Los paneles son
// superficies blancas con borde fino neutro sobre el fondo de la aplicación; el
// rosado queda para acciones, selección, foco y marca.

// ---------------------------------------------------------------------------
// Superficies
// ---------------------------------------------------------------------------

const superficie = css`
  background: ${({ theme }) => theme.colores.superficie};
  border: 1px solid ${({ theme }) => theme.colores.bordeSuave};
  border-radius: ${({ theme }) => theme.radio};
  box-shadow: ${({ theme }) => theme.sombraPanel};
`;

export const Tarjeta = styled.section`
  ${superficie}
  padding: ${({ theme }) => theme.espacio[5]};
`;

// Panel con encabezado de sección ("Matriz de permisos" en el mockup 1k).
export const Panel = styled.section`
  ${superficie}
  min-width: 0;
`;

export const EncabezadoPanel = styled.div`
  min-height: 56px;
  padding: ${({ theme }) => `${theme.espacio[3]} ${theme.espacio[5]}`};
  border-bottom: 1px solid ${({ theme }) => theme.colores.bordeSuave};
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: ${({ theme }) => `${theme.espacio[2]} ${theme.espacio[3]}`};

  @media (max-width: ${({ theme }) => theme.movil}) {
    padding: ${({ theme }) => `${theme.espacio[3]} ${theme.espacio[4]}`};
  }
`;

export const CuerpoPanel = styled.div`
  padding: ${({ theme }) => theme.espacio[5]};

  @media (max-width: ${({ theme }) => theme.movil}) {
    padding: ${({ theme }) => theme.espacio[4]};
  }
`;

export const TituloSeccion = styled.h2`
  margin: 0;
  font-size: ${({ theme }) => theme.texto.md};
  font-weight: ${({ theme }) => theme.peso.semi};
  color: ${({ theme }) => theme.colores.texto};
`;

export const Titulo = styled.h1`
  margin: 0 0 ${({ theme }) => theme.espacio[4]};
  font-size: ${({ theme }) => theme.texto.lg};
  font-weight: ${({ theme }) => theme.peso.semi};
`;

export const Subtitulo = styled.h2`
  margin: 0 0 ${({ theme }) => theme.espacio[4]};
  font-size: ${({ theme }) => theme.texto.md};
  font-weight: ${({ theme }) => theme.peso.semi};
`;

// ---------------------------------------------------------------------------
// Formularios
// ---------------------------------------------------------------------------

export const Formulario = styled.form`
  display: grid;
  gap: ${({ theme }) => theme.espacio[5]};
`;

export const Campo = styled.div`
  display: grid;
  gap: 6px;
  align-content: start;
  min-width: 0;
`;

export const Etiqueta = styled.label`
  font-size: ${({ theme }) => theme.texto.sm};
  font-weight: ${({ theme }) => theme.peso.semi};
  color: ${({ theme }) => theme.colores.texto};
`;

// Campos en columnas que se reacomodan según el ancho disponible.
export const GrillaCampos = styled.div`
  display: grid;
  gap: ${({ theme }) => `${theme.espacio[4]} ${theme.espacio[5]}`};
  grid-template-columns: repeat(
    auto-fit,
    minmax(min(${({ $minimo = '220px' }) => $minimo}, 100%), 1fr)
  );
  align-items: start;
`;

const estiloControl = css`
  width: 100%;
  min-height: 40px;
  padding: 8px 12px;
  border: 1px solid
    ${({ theme, $invalido }) =>
      $invalido ? theme.colores.error : theme.colores.borde};
  border-radius: ${({ theme }) => theme.radioControl};
  background: ${({ theme, $invalido }) =>
    $invalido ? theme.colores.errorFondo : theme.colores.superficie};
  color: ${({ theme }) => theme.colores.texto};
  line-height: 1.4;
  transition:
    border-color 0.16s ease,
    box-shadow 0.16s ease,
    background-color 0.16s ease;

  &:hover:not(:disabled):not(:focus) {
    border-color: ${({ theme, $invalido }) =>
      $invalido ? theme.colores.errorOscuro : theme.colores.texto};
  }

  /* Foco visible: borde de 2 px (el segundo píxel es una sombra interior, para
     no mover el texto) en el acento o en rojo si hay error, más un halo suave. */
  &:focus {
    outline: 2px solid transparent;
    border-color: ${({ theme, $invalido }) =>
      $invalido ? theme.colores.error : theme.colores.primario};
    box-shadow:
      inset 0 0 0 1px
        ${({ theme, $invalido }) =>
          $invalido ? theme.colores.error : theme.colores.primario},
      0 0 0 3px
        ${({ theme, $invalido }) =>
          $invalido
            ? theme.colores.errorPresionado
            : theme.colores.lateralActivo};
  }

  &:disabled,
  &[readonly] {
    background: ${({ theme }) => theme.colores.superficieSuave};
    border-color: ${({ theme }) => theme.colores.bordeSuave};
    color: ${({ theme }) => theme.colores.textoSuave};
  }

  &:disabled {
    cursor: not-allowed;
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }

  @media (max-width: ${({ theme }) => theme.movil}) {
    min-height: 44px;
  }
`;

export const Entrada = styled.input`
  ${estiloControl}

  &[type='checkbox'],
  &[type='radio'] {
    width: auto;
    min-height: 0;
    accent-color: ${({ theme }) => theme.colores.primario};
  }
`;

// Selector con flecha propia para que se vea igual en todos los navegadores.
export const Selector = styled.select`
  ${estiloControl}
  appearance: none;
  padding-right: 36px;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%236a6065' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 12px center;
  cursor: pointer;
`;

export const TextoAyuda = styled.span`
  font-size: ${({ theme }) => theme.texto.sm};
  color: ${({ theme }) => theme.colores.textoSuave};
`;

export const ErrorCampo = styled.span`
  font-size: ${({ theme }) => theme.texto.sm};
  font-weight: ${({ theme }) => theme.peso.medio};
  color: ${({ theme }) => theme.colores.error};
`;

// Botones al pie de un formulario: a la derecha en escritorio y apilados a todo
// el ancho en celular (mismo orden que el DOM, para que el foco siga la vista).
export const PieFormulario = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  align-items: center;
  gap: ${({ theme }) => theme.espacio[3]};

  @media (max-width: ${({ theme }) => theme.movil}) {
    flex-direction: column;
    align-items: stretch;

    > * {
      width: 100%;
    }
  }
`;

// Grupo de acciones en una cabecera o barra de herramientas.
export const FilaAcciones = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: ${({ theme }) => `${theme.espacio[2]} ${theme.espacio[3]}`};
`;

// ---------------------------------------------------------------------------
// Botones. Todo botón del sistema parte de estos componentes para que tamaño,
// colores, íconos y estados (hover, presionado, foco, deshabilitado y carga)
// sean iguales en todos los módulos.
//
// - Boton / BotonPequeno: acciones con texto (y, si aporta, un <Icono> antes).
//   $variante:
//   · primario (por defecto): la acción principal de la zona (Guardar, Nuevo…).
//   · secundario: acciones de apoyo o de navegación (Cancelar, Volver…).
//   · edicion: abrir la edición de un registro (Editar, Modificar…).
//   · informativo: consultar sin modificar (Vista previa, Ampliar, Descargar…).
//   · peligro: acción destructiva fuera de una confirmación (Desactivar ficha…).
//   · destructivo: confirmar una acción destructiva (modal de confirmación).
//   · fantasma: discreto, sin borde (cerrar ventanas y avisos).
// - BotonIcono: solo ícono, cuadrado; exige aria-label.
// - BotonAccion: acción compacta de filas y listas (Editar, Eliminar…).
// - BotonEnlace: acción dentro de una frase, con aspecto de enlace.
// - BotonFiltro: píldora que se activa o desactiva (aria-pressed).
// - BotonEnlazado: Boton que navega a otra ruta.
// ---------------------------------------------------------------------------

const girar = keyframes`
  to {
    transform: rotate(360deg);
  }
`;

// Transiciones, foco visible y cursor comunes a cualquier elemento pulsable. El
// foco se dibuja como anillo (box-shadow); el outline transparente lo mantiene
// visible en el modo de alto contraste de Windows.
export const estadosInteractivos = css`
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  transition:
    background-color 0.16s ease,
    border-color 0.16s ease,
    color 0.16s ease,
    box-shadow 0.16s ease,
    transform 0.16s ease;

  &:focus-visible {
    outline: 2px solid transparent;
    outline-offset: 2px;
    box-shadow: ${({ theme }) => theme.anilloFoco};
  }

  &:disabled {
    cursor: not-allowed;
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

// Variante sólida: se eleva levemente al pasar el cursor y se hunde al presionar.
function solido(fondo, hover, presionado, sombra, sombraHover) {
  return css`
    background: ${({ theme }) => theme.colores[fondo]};
    border-color: ${({ theme }) => theme.colores[fondo]};
    color: ${({ theme }) => theme.colores.textoInverso};
    box-shadow: ${({ theme }) => theme[sombra]};

    &:hover:not(:disabled) {
      background: ${({ theme }) => theme.colores[hover]};
      border-color: ${({ theme }) => theme.colores[hover]};
      box-shadow: ${({ theme }) => theme[sombraHover]};
      transform: translateY(-1px);
    }

    &:active:not(:disabled) {
      background: ${({ theme }) => theme.colores[presionado]};
      border-color: ${({ theme }) => theme.colores[presionado]};
      box-shadow: ${({ theme }) => theme[sombra]};
      transform: translateY(0);
    }
  `;
}

const variantesBoton = {
  primario: solido(
    'primario',
    'primarioOscuro',
    'primarioPresionado',
    'sombraBoton',
    'sombraBotonHover'
  ),
  destructivo: solido(
    'error',
    'errorOscuro',
    'errorOscuro',
    'sombraBotonPeligro',
    'sombraBotonPeligro'
  ),
  secundario: css`
    background: ${({ theme }) => theme.colores.superficie};
    border-color: ${({ theme }) => theme.colores.bordeBoton};
    color: ${({ theme }) => theme.colores.texto};
    box-shadow: ${({ theme }) => theme.sombraSuave};

    &:hover:not(:disabled) {
      background: ${({ theme }) => theme.colores.lateral};
      border-color: ${({ theme }) => theme.colores.primario};
      color: ${({ theme }) => theme.colores.primarioOscuro};
    }

    &:active:not(:disabled) {
      background: ${({ theme }) => theme.colores.lateralActivo};
    }
  `,
  edicion: css`
    background: ${({ theme }) => theme.colores.edicionFondo};
    border-color: ${({ theme }) => theme.colores.edicionFondo};
    color: ${({ theme }) => theme.colores.enlace};

    &:hover:not(:disabled) {
      background: ${({ theme }) => theme.colores.edicionHover};
      border-color: ${({ theme }) => theme.colores.edicionHover};
      color: ${({ theme }) => theme.colores.primarioOscuro};
    }

    &:active:not(:disabled) {
      background: ${({ theme }) => theme.colores.lateralPresionado};
      border-color: ${({ theme }) => theme.colores.lateralPresionado};
    }
  `,
  informativo: css`
    background: ${({ theme }) => theme.colores.informativoFondo};
    border-color: ${({ theme }) => theme.colores.informativoFondo};
    color: ${({ theme }) => theme.colores.texto};

    &:hover:not(:disabled) {
      background: ${({ theme }) => theme.colores.informativoHover};
      border-color: ${({ theme }) => theme.colores.informativoHover};
    }

    &:active:not(:disabled) {
      background: ${({ theme }) => theme.colores.bordeSuave};
      border-color: ${({ theme }) => theme.colores.bordeSuave};
    }
  `,
  peligro: css`
    background: ${({ theme }) => theme.colores.superficie};
    border-color: ${({ theme }) => theme.colores.errorBorde};
    color: ${({ theme }) => theme.colores.error};
    box-shadow: ${({ theme }) => theme.sombraSuave};

    &:hover:not(:disabled) {
      background: ${({ theme }) => theme.colores.error};
      border-color: ${({ theme }) => theme.colores.error};
      color: ${({ theme }) => theme.colores.textoInverso};
      box-shadow: ${({ theme }) => theme.sombraBotonPeligro};
    }

    &:active:not(:disabled) {
      background: ${({ theme }) => theme.colores.errorOscuro};
      border-color: ${({ theme }) => theme.colores.errorOscuro};
      color: ${({ theme }) => theme.colores.textoInverso};
    }
  `,
  fantasma: css`
    background: transparent;
    border-color: transparent;
    color: ${({ theme }) => theme.colores.textoSuave};

    &:hover:not(:disabled) {
      background: ${({ theme }) => theme.colores.lateral};
      color: ${({ theme }) => theme.colores.texto};
    }

    &:active:not(:disabled) {
      background: ${({ theme }) => theme.colores.lateralActivo};
    }
  `,
};

// Con $cargando el botón muestra un indicador giratorio en lugar de su ícono y se
// marca aria-busy. No lo deshabilita: cada pantalla mantiene su disabled y su texto.
const indicadorCarga = css`
  &[aria-busy='true'] {
    cursor: progress;
  }

  &[aria-busy='true']:disabled {
    opacity: 0.85;
  }

  &[aria-busy='true'] .icono {
    display: none;
  }

  &[aria-busy='true']::before {
    content: '';
    flex-shrink: 0;
    width: 1em;
    height: 1em;
    border: 2px solid currentColor;
    border-right-color: transparent;
    border-radius: 50%;
    animation: ${girar} 0.7s linear infinite;
  }

  @media (prefers-reduced-motion: reduce) {
    &[aria-busy='true']::before {
      animation-duration: 2s;
    }
  }
`;

export const Boton = styled.button.attrs(({ $cargando }) => ({
  'aria-busy': $cargando ? true : undefined,
}))`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 40px;
  padding: 0 18px;
  border: 1px solid transparent;
  border-radius: ${({ theme }) => theme.radioBoton};
  font-size: ${({ theme }) => theme.texto.base};
  font-weight: ${({ theme }) => theme.peso.semi};
  letter-spacing: 0.01em;
  line-height: 1.2;
  text-align: center;
  text-decoration: none;
  white-space: nowrap;
  ${estadosInteractivos}
  ${({ $variante = 'primario' }) =>
    variantesBoton[$variante] ?? variantesBoton.primario}

  .icono {
    width: 18px;
    height: 18px;
    flex-shrink: 0;
  }

  &:focus-visible:not(:disabled) {
    box-shadow: ${({ theme }) => theme.anilloFoco};
  }

  &:disabled {
    opacity: 0.5;
    box-shadow: none;
    transform: none;
  }

  ${indicadorCarga}

  @media (max-width: ${({ theme }) => theme.movil}) {
    min-height: 44px;
  }
`;

export const BotonPequeno = styled(Boton)`
  gap: 6px;
  min-height: 34px;
  padding: 0 12px;
  font-size: ${({ theme }) => theme.texto.sm};

  .icono {
    width: 16px;
    height: 16px;
  }

  @media (max-width: ${({ theme }) => theme.movil}) {
    min-height: 44px;
  }
`;

// Botón cuadrado de solo ícono (‹ ›, ↑ ↓, cerrar…). Siempre con aria-label. Por
// defecto es secundario; mide lo mismo que Boton (o BotonPequeno con $pequeno)
// para alinearse con los botones de texto vecinos.
const ladoIcono = ({ $pequeno }) => ($pequeno ? '34px' : '40px');
const ladoIconoMovil = '44px';

export const BotonIcono = styled(Boton).attrs(({ $variante }) => ({
  $variante: $variante ?? 'secundario',
}))`
  width: ${ladoIcono};
  min-height: ${ladoIcono};
  height: ${ladoIcono};
  padding: 0;

  .icono {
    width: ${({ $pequeno }) => ($pequeno ? '16px' : '18px')};
    height: ${({ $pequeno }) => ($pequeno ? '16px' : '18px')};
  }

  @media (max-width: ${({ theme }) => theme.movil}) {
    width: ${ladoIconoMovil};
    min-height: ${ladoIconoMovil};
    height: ${ladoIconoMovil};
  }
`;

// Boton que navega a otra ruta (react-router), con las mismas variantes.
export const BotonEnlazado = styled(Boton).attrs({ as: Link })``;

// Acción compacta de filas, tablas y listas (Editar, Desactivar, Eliminar, Ver…):
// ícono + texto, sin fondo en reposo y con fondo tonal al pasar el cursor. Con
// $peligro se muestra en rojo; con $soloIcono es un cuadrado (requiere aria-label).
export const BotonAccion = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-height: 32px;
  ${({ $soloIcono }) =>
    $soloIcono
      ? css`
          width: 32px;
          padding: 0;
        `
      : css`
          padding: 0 10px;
        `}
  border: 1px solid transparent;
  border-radius: 6px;
  background: transparent;
  color: ${({ theme, $peligro }) =>
    $peligro ? theme.colores.error : theme.colores.enlace};
  font-size: ${({ theme }) => theme.texto.sm};
  font-weight: ${({ theme }) => theme.peso.medio};
  line-height: 1.2;
  white-space: nowrap;
  ${estadosInteractivos}

  .icono {
    width: 16px;
    height: 16px;
    flex-shrink: 0;
  }

  &:hover:not(:disabled) {
    background: ${({ theme, $peligro }) =>
      $peligro ? theme.colores.errorFondo : theme.colores.lateral};
    border-color: ${({ theme, $peligro }) =>
      $peligro ? theme.colores.errorBorde : theme.colores.bordeTarjeta};
    color: ${({ theme, $peligro }) =>
      $peligro ? theme.colores.errorOscuro : theme.colores.primarioOscuro};
  }

  &:active:not(:disabled) {
    background: ${({ theme, $peligro }) =>
      $peligro ? theme.colores.errorPresionado : theme.colores.lateralActivo};
  }

  &:disabled {
    color: ${({ theme }) => theme.colores.deshabilitado};
  }

  @media (max-width: ${({ theme }) => theme.movil}) {
    min-height: 44px;
    ${({ $soloIcono }) => $soloIcono && 'width: 44px;'}
  }
`;

// BotonAccion que navega a otra ruta ("Ver" en los listados).
export const EnlaceAccion = styled(BotonAccion).attrs({ as: Link })`
  text-decoration: none;
`;

// Agrupa BotonAccion en una fila. El margen negativo evita que las acciones
// agranden la altura de la fila de la tabla.
export const GrupoAcciones = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 2px 4px;
  margin-block: -5px;
`;

// Acción dentro de una frase ("Ver la versión actual", "Reintentar"), con aspecto
// de enlace. El relleno y el fondo al pasar el cursor agrandan el área de toque;
// el margen negativo lo compensa para que el texto no se desplace.
export const BotonEnlace = styled.button`
  display: inline-flex;
  align-items: center;
  min-height: 28px;
  margin: -4px -5px;
  padding: 2px 5px;
  border: none;
  border-radius: 4px;
  background: transparent;
  color: ${({ theme, $peligro }) =>
    $peligro ? theme.colores.error : theme.colores.enlace};
  text-align: left;
  text-decoration: underline;
  text-decoration-thickness: 1px;
  text-underline-offset: 2px;
  ${estadosInteractivos}

  &:hover:not(:disabled) {
    background: ${({ theme, $peligro }) =>
      $peligro ? theme.colores.errorFondo : theme.colores.lateral};
    text-decoration-thickness: 2px;
  }

  &:active:not(:disabled) {
    background: ${({ theme, $peligro }) =>
      $peligro ? theme.colores.errorPresionado : theme.colores.lateralActivo};
  }

  &:disabled {
    color: ${({ theme }) => theme.colores.deshabilitado};
  }

  @media (max-width: ${({ theme }) => theme.movil}) {
    min-height: 44px;
    margin-block: -10px;
  }
`;

// Opción en forma de píldora que se activa o desactiva (filtros, áreas,
// asistencia). Indicar su estado con aria-pressed. Con $tono (ver TONOS_SESION),
// la opción activa toma esos colores.
export const BotonFiltro = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 32px;
  padding: 0 14px;
  border: 1px solid
    ${({ theme, $activo }) =>
      $activo ? theme.colores.primario : theme.colores.bordeBoton};
  border-radius: 999px;
  font-size: ${({ theme }) => theme.texto.sm};
  font-weight: ${({ $activo }) => ($activo ? 600 : 500)};
  background: ${({ theme, $activo }) =>
    $activo ? theme.colores.lateralActivo : theme.colores.superficie};
  color: ${({ theme, $activo }) =>
    $activo ? theme.colores.primarioOscuro : theme.colores.texto};
  box-shadow: ${({ theme, $activo }) => ($activo ? 'none' : theme.sombraSuave)};
  white-space: nowrap;
  ${estadosInteractivos}

  &:hover:not(:disabled) {
    border-color: ${({ theme }) => theme.colores.primario};
    color: ${({ theme }) => theme.colores.primarioOscuro};
    background: ${({ theme, $activo }) =>
      $activo ? theme.colores.lateralActivo : theme.colores.lateral};
  }

  &:active:not(:disabled) {
    background: ${({ theme }) => theme.colores.lateralPresionado};
  }

  ${({ theme, $activo, $tono }) =>
    $activo &&
    $tono &&
    css`
      &,
      &:hover:not(:disabled) {
        border-color: ${theme.colores[$tono.borde]};
        color: ${theme.colores[$tono.texto]};
        background: ${theme.colores[$tono.fondo]};
      }
    `}

  &:disabled {
    opacity: 0.55;
  }

  @media (max-width: ${({ theme }) => theme.movil}) {
    min-height: 44px;
  }
`;

// ---------------------------------------------------------------------------
// Estado e información
// ---------------------------------------------------------------------------

// Tonos de chips y alertas: claves de theme.colores para texto, fondo y borde.
const TONOS = {
  neutro: {
    texto: 'textoSuave',
    fondo: 'superficieSuave',
    borde: 'bordeSuave',
  },
  primario: {
    texto: 'primarioOscuro',
    fondo: 'lateral',
    borde: 'bordeTarjeta',
  },
  exito: { texto: 'exito', fondo: 'exitoFondo', borde: 'exitoBorde' },
  advertencia: {
    texto: 'advertencia',
    fondo: 'advertenciaFondo',
    borde: 'advertenciaBorde',
  },
  error: { texto: 'error', fondo: 'errorFondo', borde: 'errorBorde' },
  info: { texto: 'info', fondo: 'infoFondo', borde: 'infoBorde' },
};

// $tono acepta un nombre de TONOS o un objeto { texto, fondo, borde } (TONOS_SESION).
function resolverTono($tono) {
  if ($tono && typeof $tono === 'object') return $tono;
  return TONOS[$tono] ?? TONOS.neutro;
}

// Etiqueta de estado o categoría. Con $tono comunica el estado (Vigente = exito,
// Borrador = advertencia…); sin él es una etiqueta neutra.
export const Chip = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 24px;
  padding: 2px 10px;
  border: 1px solid
    ${({ theme, $tono }) => theme.colores[resolverTono($tono).borde]};
  border-radius: ${({ theme }) => theme.radioPildora};
  background: ${({ theme, $tono }) => theme.colores[resolverTono($tono).fondo]};
  color: ${({ theme, $tono }) => theme.colores[resolverTono($tono).texto]};
  font-size: ${({ theme }) => theme.texto.sm};
  font-weight: ${({ theme }) => theme.peso.medio};
  line-height: 1.3;
  white-space: nowrap;
`;

const CajaAlerta = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 12px 14px;
  border-radius: ${({ theme }) => theme.radioControl};
  border: 1px solid
    ${({ theme, $tipo = 'error' }) => theme.colores[resolverTono($tipo).borde]};
  background: ${({ theme, $tipo = 'error' }) =>
    theme.colores[resolverTono($tipo).fondo]};
  color: ${({ theme, $tipo = 'error' }) =>
    theme.colores[resolverTono($tipo).texto]};
  font-weight: ${({ theme }) => theme.peso.medio};

  .icono {
    width: 18px;
    height: 18px;
    flex-shrink: 0;
    margin-top: 2px;
  }

  > .contenido {
    flex: 1;
    min-width: 0;
    overflow-wrap: anywhere;
  }
`;

const ICONOS_ALERTA = {
  exito: 'exito',
  advertencia: 'advertencia',
  error: 'error',
  info: 'info',
};

// Mensaje dentro de la página, con el ícono de su tipo.
export function Alerta({ $tipo = 'error', children, ...props }) {
  return createElement(
    CajaAlerta,
    { $tipo, ...props },
    createElement(Icono, { nombre: ICONOS_ALERTA[$tipo] ?? 'info' }),
    createElement('div', { className: 'contenido' }, children)
  );
}

export const Cargando = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.colores.textoSuave};
  text-align: center;
  padding: ${({ theme }) => `${theme.espacio[8]} ${theme.espacio[4]}`};
`;

// ---------------------------------------------------------------------------
// Tablas
// ---------------------------------------------------------------------------

// Contenedor con desplazamiento horizontal propio: la página nunca se desplaza
// de lado aunque la tabla sea más ancha que la pantalla.
// Con $tarjeta la tabla se presenta sobre una superficie blanca; si además es
// $apilable, en celular la superficie desaparece porque cada fila ya es tarjeta.
export const ContenedorTabla = styled.div`
  overflow-x: auto;
  max-width: 100%;
  -webkit-overflow-scrolling: touch;

  ${({ $tarjeta }) =>
    $tarjeta &&
    css`
      ${superficie}
    `}

  ${({ $tarjeta, $apilable, theme }) =>
    $tarjeta &&
    $apilable &&
    css`
      @media (max-width: ${theme.movil}) {
        border: none;
        border-radius: 0;
        background: none;
        box-shadow: none;
        overflow: visible;
      }
    `}
`;

// Tabla de listados. Con $apilable, bajo el ancho de celular cada fila pasa a
// ser una tarjeta y cada celda muestra su columna con data-label.
export const Tabla = styled.table`
  width: 100%;
  border-collapse: collapse;

  th {
    text-align: left;
    font-size: ${({ theme }) => theme.texto.sm};
    font-weight: ${({ theme }) => theme.peso.semi};
    color: ${({ theme }) => theme.colores.textoSuave};
    padding: 10px 14px;
    background: ${({ theme }) => theme.colores.superficieSuave};
    border-bottom: 1px solid ${({ theme }) => theme.colores.bordeSuave};
    white-space: nowrap;
  }

  th:first-child {
    border-top-left-radius: ${({ theme }) => theme.radioControl};
  }

  th:last-child {
    border-top-right-radius: ${({ theme }) => theme.radioControl};
  }

  td {
    padding: 12px 14px;
    border-bottom: 1px solid ${({ theme }) => theme.colores.bordeSuave};
    vertical-align: middle;
    overflow-wrap: break-word;
  }

  tbody tr {
    transition: background-color 0.16s ease;
  }

  tbody tr:hover {
    background: ${({ theme }) => theme.colores.superficieHover};
  }

  tbody tr:last-child td {
    border-bottom: none;
  }

  ${({ $apilable, theme }) =>
    $apilable &&
    css`
      @media (max-width: ${theme.movil}) {
        thead {
          position: absolute;
          width: 1px;
          height: 1px;
          overflow: hidden;
          clip: rect(0, 0, 0, 0);
        }

        tbody,
        tr,
        td {
          display: block;
        }

        tbody {
          display: grid;
          gap: ${theme.espacio[3]};
        }

        tr {
          padding: ${theme.espacio[3]} ${theme.espacio[4]};
          border: 1px solid ${theme.colores.bordeSuave};
          border-radius: ${theme.radioControl};
          background: ${theme.colores.superficie};
        }

        tbody tr:last-child td,
        td {
          position: relative;
          min-height: 32px;
          padding: 6px 0 6px 36%;
          border-bottom: none;
        }

        td::before {
          content: attr(data-label);
          position: absolute;
          left: 0;
          top: 7px;
          width: calc(36% - ${theme.espacio[3]});
          font-size: ${theme.texto.sm};
          font-weight: ${theme.peso.semi};
          color: ${theme.colores.textoSuave};
        }

        tbody tr:last-child td[data-label=''],
        td[data-label=''] {
          padding-left: 0;
          padding-top: ${theme.espacio[2]};
        }

        td[data-label='']::before {
          display: none;
        }
      }
    `}
`;

// ---------------------------------------------------------------------------
// Navegación y personas
// ---------------------------------------------------------------------------

// Ruta de navegación (Menores › Ficha › Informe) sobre el título de la página.
export const Migas = styled.nav.attrs({ 'aria-label': 'Ruta de navegación' })`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 2px 6px;
  font-size: ${({ theme }) => theme.texto.sm};
  color: ${({ theme }) => theme.colores.textoSuave};

  a {
    color: ${({ theme }) => theme.colores.textoSuave};
    text-decoration: none;
  }

  a:hover {
    color: ${({ theme }) => theme.colores.primarioOscuro};
    text-decoration: underline;
  }
`;

// Iniciales de una persona o de un menor en un círculo.
export const Avatar = styled.span`
  width: ${({ $tamano = 32 }) => `${$tamano}px`};
  height: ${({ $tamano = 32 }) => `${$tamano}px`};
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: ${({ theme }) => theme.colores.lateralActivo};
  color: ${({ theme }) => theme.colores.primarioOscuro};
  font-size: ${({ $tamano = 32 }) => `${Math.round($tamano * 0.4)}px`};
  font-weight: ${({ theme }) => theme.peso.semi};
  letter-spacing: 0.02em;
`;

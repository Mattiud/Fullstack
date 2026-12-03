// Sistema visual de SGP Psicopedagogía. Parte de la paleta de los mockups
// (docs/mockups): el rosado es el acento y se reserva para acciones principales,
// navegación activa, pestañas, foco y marca. Las superficies usan neutros con un
// leve tinte rosado para que el acento destaque sin repetirse en cada borde.
//
// Contraste comprobado (WCAG AA): texto 14,4:1 sobre fondoApp; textoSuave ≥5,5:1
// sobre blanco, fondoApp y lateral; textoTenue 4,8:1; borde de campos 3,9:1.
export const theme = {
  colores: {
    // Acento
    primario: '#b8496f',
    primarioOscuro: '#9e3b60',
    primarioPresionado: '#86324f',
    enlace: '#a13c63',

    // Superficies
    fondo: '#ffffff',
    fondoApp: '#faf7f8',
    superficie: '#ffffff',
    superficieSuave: '#f6f2f4',
    superficieHover: '#fbf6f8',
    lateral: '#fdf1f5',
    lateralActivo: '#f8dde8',
    lateralPresionado: '#f2cddc',

    // Texto
    texto: '#2b2328',
    textoInverso: '#ffffff',
    textoSuave: '#6a6065',
    textoTenue: '#7a6f74',
    deshabilitado: '#8f868a',

    // Bordes
    borde: '#8a7f84',
    bordeSuave: '#e7dfe3',
    bordeTarjeta: '#ead6de',
    bordeBoton: '#dccbd2',

    // Variantes de botón (components/ui.js)
    edicionFondo: '#fbe9f0',
    edicionHover: '#f6d8e4',
    informativoFondo: '#f3f0f1',
    informativoHover: '#e8e2e5',

    // Estados
    exito: '#05603a',
    exitoFondo: '#ecfdf3',
    exitoBorde: '#a6dcbf',
    advertencia: '#93370d',
    advertenciaFondo: '#fffaeb',
    advertenciaBorde: '#f5c26b',
    error: '#a33333',
    errorOscuro: '#8a2828',
    errorFondo: '#fdf5f5',
    errorBorde: '#e2b4b4',
    errorPresionado: '#f6e0e0',
    info: '#1d4f86',
    infoFondo: '#eef4fb',
    infoBorde: '#b6cde8',
  },

  // Tipografía: una sola familia de alta legibilidad (distingue 0/O e I/l/1 en
  // RUT, fechas y correos) y una escala fija de roles.
  fuente:
    "'Atkinson Hyperlegible Next', system-ui, 'Segoe UI', Roboto, Arial, sans-serif",
  texto: {
    xs: '0.75rem', // 12 px: metadatos mínimos
    sm: '0.8125rem', // 13 px: etiquetas, encabezados de tabla, ayudas
    base: '0.9375rem', // 15 px: cuerpo y controles
    md: '1.0625rem', // 17 px: títulos de panel y de modal
    lg: '1.3125rem', // 21 px: título de página
    xl: '1.75rem', // 28 px: cifras destacadas
  },
  peso: { normal: 400, medio: 500, semi: 600, negrita: 700 },

  // Espaciado en múltiplos de 4 px.
  espacio: {
    1: '4px',
    2: '8px',
    3: '12px',
    4: '16px',
    5: '20px',
    6: '24px',
    8: '32px',
    10: '40px',
  },

  // Radios: controles (campos y botones), paneles y ventanas, píldoras.
  radio: '12px',
  radioControl: '8px',
  radioBoton: '8px',
  radioPildora: '999px',

  // Profundidad
  sombra: '0 1px 2px rgba(43, 35, 40, 0.04), 0 1px 3px rgba(43, 35, 40, 0.05)',
  sombraPanel:
    '0 1px 2px rgba(43, 35, 40, 0.04), 0 2px 8px rgba(43, 35, 40, 0.04)',
  sombraElevada:
    '0 4px 12px rgba(43, 35, 40, 0.08), 0 16px 40px rgba(43, 35, 40, 0.14)',
  sombraBoton:
    '0 1px 2px rgba(110, 30, 60, 0.16), 0 2px 6px rgba(184, 73, 111, 0.18)',
  sombraBotonHover:
    '0 2px 4px rgba(110, 30, 60, 0.18), 0 6px 14px rgba(184, 73, 111, 0.26)',
  sombraBotonPeligro:
    '0 1px 2px rgba(120, 30, 30, 0.18), 0 2px 6px rgba(163, 51, 51, 0.2)',
  sombraSuave: '0 1px 2px rgba(43, 35, 40, 0.06)',
  overlay: 'rgba(43, 35, 40, 0.45)',
  // Foco: contorno sólido en el acento (≥3:1 contra las superficies).
  anilloFoco: '0 0 0 2px #ffffff, 0 0 0 4px #b8496f',

  // Puntos de corte: celular y tablet vertical (bajo este ancho la barra lateral
  // pasa a ser un menú desplegable).
  movil: '768px',
  tabletVertical: '1023px',
  anchoLateral: '232px',
  anchoContenido: '1280px',
};

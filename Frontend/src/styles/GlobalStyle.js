import { createGlobalStyle } from 'styled-components';

const GlobalStyle = createGlobalStyle`
  *, *::before, *::after {
    box-sizing: border-box;
  }

  html {
    -webkit-text-size-adjust: 100%;
    scrollbar-color: ${({ theme }) => theme.colores.bordeTarjeta} transparent;
  }

  body {
    margin: 0;
    font-family: ${({ theme }) => theme.fuente};
    font-size: ${({ theme }) => theme.texto.base};
    line-height: 1.5;
    background: ${({ theme }) => theme.colores.fondoApp};
    color: ${({ theme }) => theme.colores.texto};
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
    text-rendering: optimizeLegibility;
  }

  h1, h2, h3, h4 {
    line-height: 1.25;
    text-wrap: balance;
  }

  p {
    text-wrap: pretty;
  }

  button, input, select, textarea {
    font: inherit;
    color: inherit;
  }

  textarea {
    resize: vertical;
  }

  input, textarea {
    caret-color: ${({ theme }) => theme.colores.primario};
  }

  ::placeholder {
    color: ${({ theme }) => theme.colores.textoTenue};
    opacity: 1;
  }

  ::selection {
    background: ${({ theme }) => theme.colores.lateralActivo};
    color: ${({ theme }) => theme.colores.texto};
  }

  a {
    color: ${({ theme }) => theme.colores.enlace};
    text-decoration-thickness: 1px;
    text-underline-offset: 3px;
  }

  a:hover {
    color: ${({ theme }) => theme.colores.primarioOscuro};
  }

  a:focus-visible,
  [tabindex]:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colores.primario};
    outline-offset: 2px;
    border-radius: 4px;
  }

  /* Fechas, horas, RUT y cifras alineadas en columnas. */
  table, time {
    font-variant-numeric: tabular-nums;
  }

  /* Texto visible solo para lectores de pantalla. */
  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border: 0;
  }

  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after {
      scroll-behavior: auto !important;
    }
  }
`;

export default GlobalStyle;

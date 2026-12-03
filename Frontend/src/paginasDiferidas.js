import { lazy } from 'react';

// Pantallas que se cargan bajo demanda (React.lazy) para que el paquete inicial
// no incluya los módulos de administración, informes y calendario.
export const Usuarios = lazy(() => import('./pages/admin/Usuarios'));
export const TiposDiagnostico = lazy(
  () => import('./pages/admin/TiposDiagnostico')
);
export const ConfiguracionInformes = lazy(
  () => import('./pages/admin/ConfiguracionInformes')
);
export const ListadoInformes = lazy(
  () => import('./pages/informes/ListadoInformes')
);
export const FormularioInforme = lazy(
  () => import('./pages/informes/FormularioInforme')
);
export const DatosProfesionales = lazy(
  () => import('./pages/DatosProfesionales')
);
export const FormularioSesion = lazy(
  () => import('./pages/sesiones/FormularioSesion')
);
export const CalendarioSesiones = lazy(
  () => import('./pages/sesiones/CalendarioSesiones')
);

# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Psicopedagogo (usuario principal).** Profesional de una Pyme de psicopedagogía que atiende a menores con necesidades de apoyo en el aprendizaje. Registra y consulta antecedentes, diagnósticos, planificaciones de sesiones e informes de los menores que tiene asignados. No necesariamente está familiarizado con sistemas informáticos. Trabaja principalmente en un computador en la consulta, y además consulta o registra desde tablet o celular, por ejemplo durante o entre sesiones.
- **Administrador.** Gestiona las cuentas internas, los roles, las categorías de tipos de diagnóstico y la configuración institucional de los informes PDF. Consulta los expedientes, pero no accede a los informes ni crea diagnósticos.
- **Comisión evaluadora del título (audiencia secundaria).** El prototipo se presenta y se defiende ante profesores. Deben poder comprobar que cumple los requisitos funcionales y el objetivo de seguridad OE5, con evidencia verificable.
- **Familias y apoderados.** No usan el sistema; reciben los informes PDF que genera.

## Product Purpose

Prototipo web académico, titulado «Diseño y Desarrollo de un Prototipo Web para la Gestión de Información Psicopedagógica en una Pyme», que centraliza en un repositorio único los antecedentes de cada menor, sus diagnósticos, la planificación de sesiones y los informes.

Reemplaza la gestión actual, basada en papel, planillas, documentos de Word y archivos dispersos en el computador de cada profesional. Esa gestión provoca pérdida y duplicación de antecedentes, falta de trazabilidad y demoras: según entrevistas en la Pyme, elaborar o actualizar un informe a mano puede tomar hasta 2 horas.

El éxito se mide así:
- La información de cada caso se encuentra y se actualiza en un solo lugar.
- Los cambios quedan trazados.
- Los informes se generan a partir de los datos ya registrados.
- El acceso a datos sensibles de menores queda restringido y verificado en el backend.

## Positioning

Es una herramienta hecha a la medida de la práctica psicopedagógica, no un software genérico de oficina ni un sistema comercial de otro dominio:
- Los módulos siguen el flujo propio de la disciplina: antecedentes, diagnóstico versionado, sesiones con objetivos y asistencia, e informe estructurado por secciones.
- La trazabilidad por expediente es una característica central.
- Cada psicopedagogo solo accede a los menores que tiene asignados.

## Operating Context

- **Flujo de trabajo:** el profesional registra la ficha del menor y del apoderado, registra diagnósticos (borrador o vigente, con versiones), planifica sesiones en un calendario y completa el registro posterior a la sesión (asistencia, logro de objetivos, observaciones). Luego elabora el informe psicopedagógico por secciones y genera versiones inmutables en PDF.
- **Documentos externos:** se adjuntan al expediente y se pueden importar informes PDF elaborados fuera de la plataforma.
- **Administrador:** gestiona usuarios, asigna profesionales a los menores y define el encabezado, el pie y el logo de los informes.
- **Sesión:** se cierra tras 20 minutos de inactividad (configurable entre 15 y 30 con `SESION_INACTIVIDAD_MINUTOS` en el backend).
- **Idioma y formatos:** español de Chile, con fechas DD/MM/AAAA y RUT chileno.
- **Desarrollo:** individual con Kanban. La validación se hace con los casos de prueba T01–T12 del documento del proyecto.

## Capabilities and Constraints

- **Stack existente:** React (JSX) con styled-components en el frontend; Node.js, Express y una API REST en el backend; MongoDB con Mongoose. Despliegue previsto en Render y MongoDB Atlas.
- **Módulos:**
  - Autenticación y gestión de usuarios y roles (admin, psicopedagogo).
  - Perfiles de menores.
  - Diagnósticos.
  - Planificación de sesiones y calendario.
  - Informes con exportación a PDF.
  - Documentos adjuntos.
  - Consulta y trazabilidad (historial y registro de auditoría).
- **Seguridad:**
  - La autorización se valida en el backend y se aplica el mínimo privilegio.
  - No existe registro público de usuarios.
  - Los archivos se cifran en reposo y no hay enlaces públicos permanentes.
  - Los logs no registran contraseñas, tokens, diagnósticos ni contenido de informes.
  - Las decisiones se alinean con la Ley N.º 21.719 sin afirmar que se la cumple íntegramente.
- **Alcance:**
  - Sin inteligencia artificial ni generación automática de contenido.
  - Sin app móvil nativa, pagos en línea ni integraciones externas de salud o educación.
  - Sin infraestructura de alta disponibilidad ni módulos ajenos a la gestión psicopedagógica.
- **Diseño:** los mockups del proyecto están en `docs/mockups/Mockups SGP Psicopedagogia.dc.html` (pantallas 1a–1k).

## Brand Commitments

- Nombre actual del prototipo en la interfaz: «SGP Psicopedagogía» (sigla «SGP»).
- La Pyme tiene nombre y logo propios que más adelante reemplazarán la marca del prototipo. **Decisión abierta:** aún no se han entregado el nombre ni el archivo del logo. El Login ya reserva un espacio que carga `/marca/logo.webp` si existe. No se debe inventar el nombre ni el logo de la Pyme.

## Evidence on Hand

- Documento del proyecto: `Proyecto_Final_2026_corregido3.docx`. Contiene los objetivos (incluido OE5), los controles de seguridad, el plan de pruebas T01–T12 y la matriz de riesgos.
- Hallazgo de las entrevistas en la Pyme: actualizar un informe a mano puede tomar hasta 2 horas, y se observaron pérdidas de información y falta de trazabilidad.
- **No hay** testimonios, métricas de uso real, clientes ni datos reales de menores. Las pruebas, capturas y demostraciones usan solo datos ficticios, y no se deben inventar resultados de adopción.

## Product Principles

1. **Confidencialidad primero.** Ante cualquier duda gana la protección de los datos de los menores: mostrar solo lo necesario para la tarea y validar siempre el acceso en el servidor.
2. **Un expediente, una verdad.** Toda la información del menor está relacionada y se encuentra desde su ficha, sin duplicados ni referencias huérfanas.
3. **Todo cambio deja rastro.** Quién cambió qué y cuándo debe poder consultarse, y los documentos emitidos no se alteran.
4. **Claridad para quien no es experto en informática.** Los flujos y los textos deben entenderse sin capacitación y usar el vocabulario de la disciplina.
5. **Verificable ante la comisión.** Cada funcionalidad debe poder demostrarse con pruebas reales y datos ficticios.

## Accessibility & Inclusion

- **Público:** profesionales no necesariamente familiarizados con sistemas informáticos.
- **Calidad:** se evalúa usabilidad según ISO/IEC 25010.
- **Dispositivos:** la interfaz debe funcionar en computador y también en tablet y celular mediante el navegador.
- **No exigido aún:** el proyecto no fija un nivel formal de WCAG.

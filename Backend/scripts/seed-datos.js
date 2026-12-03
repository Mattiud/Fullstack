// Datos de ejemplo para desarrollo: categorías de diagnóstico, configuración de
// informes y un expediente completo (menor, diagnóstico, sesiones, documento e
// informe con su PDF). Todo es ficticio: nunca se usan datos reales de menores.
//
// Solo inserta: no modifica ni borra nada. Cada bloque se omite si ya existe
// (categorías por nombre, configuración por su clave y el expediente por el RUT de
// prueba), así que se puede ejecutar varias veces sin duplicar.
const fs = require('fs');
const path = require('path');
const config = require('../src/config/env');
const User = require('../src/models/User');
const Menor = require('../src/models/Menor');
const Diagnostico = require('../src/models/Diagnostico');
const Sesion = require('../src/models/Sesion');
const Informe = require('../src/models/Informe');
const Documento = require('../src/models/Documento');
const TipoDiagnostico = require('../src/models/TipoDiagnostico');
const ConfiguracionInforme = require('../src/models/ConfiguracionInforme');
const AuditLog = require('../src/models/AuditLog');
const { AUDIT_ACTIONS } = AuditLog;
const { guardarCifrado } = require('../src/utils/almacenamiento');
const { camposFaltantes, documentoDeInforme } = require('../src/utils/contenidoInforme');
const { generarInformePdf } = require('../src/utils/informePdf');
const { hoyEnChile, normalizarRut, parsearFecha } = require('../src/utils/validators');

const EMAIL_ADMIN = 'admin.prueba@sgp.test';
const EMAIL_PSICO = 'psicopedagogo.prueba@sgp.test';
const RUT_PRUEBA = '12.345.678-5';
const PDF_PRUEBA = path.join(__dirname, '..', 'tests', 'fixtures', 'documento-prueba.pdf');

const CATEGORIAS = [
  'Dificultad específica del aprendizaje',
  'Dificultad de atención',
  'Dificultades del lenguaje',
  'Dificultad en el razonamiento matemático',
];

const CONFIGURACION = {
  nombreInstitucion: 'Centro Psicopedagógico de Prueba',
  textoPie: 'Dirección ficticia 123, Santiago · contacto@centro-prueba.test',
};

// Fecha AAAA-MM-DD a `dias` de hoy en Chile (negativo = pasado).
function enDias(dias) {
  const fecha = new Date(`${hoyEnChile()}T00:00:00.000Z`);
  fecha.setUTCDate(fecha.getUTCDate() + dias);
  return fecha.toISOString().slice(0, 10);
}

// Momento del pasado para la auditoría: los eventos quedan en orden cronológico.
function haceDias(dias, hora = 10) {
  const fecha = new Date();
  fecha.setDate(fecha.getDate() - dias);
  fecha.setHours(hora, 0, 0, 0);
  return fecha;
}

function auditar(fecha, accion, { usuario, recurso, recursoId, detalle }) {
  return AuditLog.create({
    fecha,
    accion,
    resultado: 'exito',
    usuario,
    recurso,
    recursoId: recursoId ? String(recursoId) : undefined,
    detalle,
  });
}

async function sembrarCategorias(admin, resumen) {
  for (const [i, nombre] of CATEGORIAS.entries()) {
    const nombreNormalizado = nombre.trim().replace(/\s+/g, ' ').toLowerCase();
    if (await TipoDiagnostico.exists({ nombreNormalizado })) continue;
    const tipo = await TipoDiagnostico.create({ nombre, creadoPor: admin._id });
    await auditar(haceDias(40, 9 + i), AUDIT_ACTIONS.TIPO_DIAGNOSTICO_CREADO, {
      usuario: admin._id,
      recurso: 'tipoDiagnostico',
      recursoId: tipo._id,
    });
    resumen.categorias += 1;
  }
}

async function sembrarConfiguracion(admin, resumen) {
  const clave = ConfiguracionInforme.CLAVE;
  if (await ConfiguracionInforme.exists({ clave })) return;
  await ConfiguracionInforme.create({
    clave,
    ...CONFIGURACION,
    actualizadoPor: admin._id,
  });
  await auditar(haceDias(39), AUDIT_ACTIONS.CONFIG_INFORMES_ACTUALIZADA, {
    usuario: admin._id,
    recurso: 'configuracionInforme',
    recursoId: clave,
    detalle: { campos: Object.keys(CONFIGURACION) },
  });
  resumen.configuracion = true;
}

// Expediente completo del menor de prueba, asignado solo al primer psicopedagogo.
async function sembrarExpediente(psico, resumen) {
  const rut = normalizarRut(RUT_PRUEBA);
  if (await Menor.exists({ rut })) {
    resumen.expedienteOmitido = true;
    return;
  }
  const historial = (dias, accion, detalle, hora) =>
    auditar(haceDias(dias, hora), accion, {
      usuario: psico._id,
      recurso: 'menor',
      recursoId: menor._id,
      detalle,
    });

  const menor = await Menor.create({
    nombre: 'Menor Ficticio Uno',
    rut,
    fechaNacimiento: parsearFecha('2016-03-12'),
    establecimiento: 'Escuela Ficticia',
    curso: '4° básico',
    fechaIngreso: parsearFecha(enDias(-35)),
    apoderado: {
      nombre: 'Apoderado Ficticio',
      parentesco: 'Madre',
      telefono: '+56 9 1234 5678',
    },
    antecedentesRelevantes:
      'Antecedentes de ejemplo sin datos reales. Derivado por el establecimiento para evaluación de lectura y atención.',
    profesionalesAsignados: [psico._id],
    creadoPor: psico._id,
    actualizadoPor: psico._id,
  });
  await historial(35, AUDIT_ACTIONS.MENOR_CREADO);

  const diagnostico = await Diagnostico.create({
    menor: menor._id,
    estado: 'vigente',
    version: 1,
    tipo: CATEGORIAS[0],
    fechaEvaluacion: parsearFecha(enDias(-30)),
    instrumento: 'Instrumento de evaluación ficticio',
    descripcion:
      'Hallazgos ficticios: dificultad en la decodificación lectora y en la atención sostenida durante tareas largas.',
    areasAfectadas: ['Lectura', 'Atención'],
    creadoPor: psico._id,
    actualizadoPor: psico._id,
  });
  await historial(30, AUDIT_ACTIONS.DIAGNOSTICO_CREADO, {
    diagnosticoId: String(diagnostico._id),
    estado: 'vigente',
    version: 1,
  });

  const base = {
    menor: menor._id,
    profesional: psico._id,
    diagnostico: diagnostico._id,
    diagnosticoVersion: 1,
    creadoPor: psico._id,
    actualizadoPor: psico._id,
  };
  const sesiones = [
    {
      dias: -14,
      creada: 21,
      datos: {
        estado: 'planificada',
        horaInicio: '09:00',
        horaFin: '09:45',
        objetivos: [
          { descripcion: 'Reconocer sílabas directas', logrado: true },
          { descripcion: 'Mantener la atención en una tarea de 10 minutos', logrado: false },
        ],
        actividades: ['Lectura de tarjetas silábicas', 'Juego de atención con cronómetro'],
        asistencia: 'asistio',
        observaciones: 'Observación ficticia: buena disposición; se distrae al final de la sesión.',
      },
    },
    {
      dias: -7,
      creada: 14,
      datos: {
        estado: 'planificada',
        horaInicio: '09:00',
        horaFin: '09:45',
        objetivos: [{ descripcion: 'Leer palabras bisílabas', logrado: false }],
        actividades: ['Lectura guiada de palabras'],
        asistencia: 'inasistencia',
        observaciones: 'Observación ficticia: el apoderado avisó la inasistencia.',
      },
    },
    {
      dias: 7,
      creada: 3,
      datos: {
        estado: 'planificada',
        horaInicio: '10:00',
        horaFin: '10:45',
        objetivos: [{ descripcion: 'Leer palabras bisílabas' }],
        actividades: ['Lectura guiada de palabras', 'Ejercicio de atención auditiva'],
      },
    },
    {
      dias: 14,
      creada: 2,
      datos: {
        estado: 'borrador',
        horaInicio: '10:00',
        objetivos: [{ descripcion: 'Comprensión de oraciones simples' }],
        actividades: [],
      },
    },
  ];
  for (const { dias, creada, datos } of sesiones) {
    const conRegistro = Boolean(datos.asistencia);
    const sesion = await Sesion.create({
      ...base,
      ...datos,
      fecha: parsearFecha(enDias(dias)),
    });
    await historial(creada, AUDIT_ACTIONS.SESION_CREADA, {
      sesionId: String(sesion._id),
      estado: datos.estado,
    });
    if (conRegistro) {
      // Registro posterior a la sesión, el mismo día en que ocurrió.
      await historial(-dias, AUDIT_ACTIONS.SESION_ACTUALIZADA, {
        sesionId: String(sesion._id),
        estado: datos.estado,
        campos: ['asistencia', 'logroObjetivos', 'observaciones'],
      }, 12);
    }
    resumen.sesiones += 1;
  }

  const archivo = fs.readFileSync(PDF_PRUEBA);
  const almacenado = await guardarCifrado(archivo);
  const documento = await Documento.create({
    menor: menor._id,
    nombreOriginal: 'informe-escolar-ficticio.pdf',
    tipo: 'pdf',
    mimeType: 'application/pdf',
    tamano: archivo.length,
    ...almacenado,
    subidoPor: psico._id,
  });
  await historial(28, AUDIT_ACTIONS.DOCUMENTO_SUBIDO, {
    documentoId: String(documento._id),
    tipo: 'pdf',
  });

  const informe = await Informe.create({
    menor: menor._id,
    fechaInforme: parsearFecha(enDias(-2)),
    curso: '4° básico',
    establecimiento: 'Escuela Ficticia',
    antecedentesRelevantes:
      'Antecedentes ficticios del menor.\nDerivado por el establecimiento durante el primer semestre.',
    motivoConsulta: 'Derivación y motivo de consulta ficticios: dificultades en lectura y atención.',
    instrumentoEvaluativo: 'Instrumento de evaluación ficticio.',
    areasEvaluacion: '- Lectura\n- Atención',
    analisisCuantitativo: 'Comentario general ficticio de los resultados.',
    tablasCuantitativas: [
      {
        titulo: 'Resultados ficticios por área',
        descripcion: 'Tabla de ejemplo sin datos reales.',
        columnas: ['Área de evaluación', 'Total de ítems', 'Logrados', '% de logro'],
        filas: [
          ['Lectura', '10', '6', '60%'],
          ['Atención', '12', '9', '75%'],
        ],
      },
    ],
    objetivoEvaluacion: 'Objetivo ficticio de la evaluación.',
    analisisCualitativo: '',
    areasCualitativas: [
      {
        titulo: 'Lenguaje y lectura',
        apartados: [
          {
            titulo: 'Decodificación',
            texto: 'Observación ficticia.\n- Fortaleza ficticia.\n- Dificultad ficticia.',
          },
        ],
      },
    ],
    conclusion: 'Conclusión psicopedagógica ficticia.',
    sugerencias: {
      familia: 'Sugerencia ficticia para la familia.',
      escuela: '- Sugerencia ficticia para la escuela.',
      nino: 'Sugerencia ficticia para el niño.',
    },
    contenidoActualizadoEn: haceDias(2, 11),
    creadoPor: psico._id,
    actualizadoPor: psico._id,
  });
  await historial(2, AUDIT_ACTIONS.INFORME_CREADO, { informeId: String(informe._id) }, 11);

  const faltantes = camposFaltantes(informe);
  if (Object.keys(faltantes).length > 0) {
    throw new Error(`El informe de prueba está incompleto: ${Object.keys(faltantes).join(', ')}`);
  }
  const profesional = await User.findById(psico._id).select('nombre datosProfesionales').lean();
  const configuracion = await ConfiguracionInforme.obtenerVigente({ conLogo: true });
  const pdf = await generarInformePdf({
    configuracion,
    ...documentoDeInforme({ informe, menor, profesional }),
  });
  const pdfAlmacenado = await guardarCifrado(pdf);
  informe.pdfs.push({
    version: 1,
    ...pdfAlmacenado,
    tamano: pdf.length,
    generadoPor: psico._id,
    fecha: haceDias(2, 12),
  });
  await informe.save();
  await historial(2, AUDIT_ACTIONS.INFORME_PDF_GENERADO, {
    informeId: String(informe._id),
    version: 1,
  }, 12);

  resumen.expediente = true;
}

// Devuelve un resumen de lo creado. Requiere que los usuarios de prueba existan
// (sembrarUsuarios en seed-usuarios.js).
async function sembrarDatosEjemplo({ entorno = config.env } = {}) {
  if (entorno === 'production') {
    throw new Error('El seed no puede ejecutarse en producción');
  }
  const admin = await User.findOne({ email: EMAIL_ADMIN });
  const psico = await User.findOne({ email: EMAIL_PSICO });
  if (!admin || !psico) {
    throw new Error('Faltan los usuarios de prueba: ejecute primero sembrarUsuarios');
  }

  const resumen = {
    categorias: 0,
    configuracion: false,
    expediente: false,
    expedienteOmitido: false,
    sesiones: 0,
  };
  await sembrarCategorias(admin, resumen);
  await sembrarConfiguracion(admin, resumen);
  await sembrarExpediente(psico, resumen);
  return resumen;
}

module.exports = { sembrarDatosEjemplo, CATEGORIAS, RUT_PRUEBA };

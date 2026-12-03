const request = require('supertest');
const User = require('../src/models/User');
const Menor = require('../src/models/Menor');
const Diagnostico = require('../src/models/Diagnostico');
const Sesion = require('../src/models/Sesion');
const Informe = require('../src/models/Informe');
const Documento = require('../src/models/Documento');
const TipoDiagnostico = require('../src/models/TipoDiagnostico');
const ConfiguracionInforme = require('../src/models/ConfiguracionInforme');
const AuditLog = require('../src/models/AuditLog');
const { ROLES } = require('../src/config/roles');
const { hoyEnChile } = require('../src/utils/validators');
const { sembrarUsuarios } = require('../scripts/seed-usuarios');
const { sembrarDatosEjemplo, CATEGORIAS } = require('../scripts/seed-datos');
const { app, usarBaseDeDatosDePrueba } = require('./helpers');

usarBaseDeDatosDePrueba();

const CREDENCIALES = [
  ['admin.prueba@sgp.test', 'AdminPrueba1', ROLES.ADMIN],
  ['psicopedagogo.prueba@sgp.test', 'PsicoPrueba1', ROLES.PSICOPEDAGOGO],
  ['psicopedagogo2.prueba@sgp.test', 'PsicoPrueba2', ROLES.PSICOPEDAGOGO],
];

async function sembrarTodo() {
  await sembrarUsuarios();
  return sembrarDatosEjemplo();
}

async function sesionDe(email, password) {
  const agent = request.agent(app);
  const res = await agent.post('/api/auth/login').send({ email, password });
  expect(res.status).toBe(200);
  return agent;
}

// Supertest no convierte los PDF: se reciben como Buffer.
function comoBuffer(res, callback) {
  const partes = [];
  res.on('data', (parte) => partes.push(parte));
  res.on('end', () => callback(null, Buffer.concat(partes)));
}

describe('Seed de usuarios de prueba', () => {
  test('inserta 1 administrador y 2 psicopedagogos que pueden iniciar sesión', async () => {
    const creados = await sembrarUsuarios();

    expect(creados.map((u) => u.rol).sort()).toEqual([
      ROLES.ADMIN,
      ROLES.PSICOPEDAGOGO,
      ROLES.PSICOPEDAGOGO,
    ]);
    for (const [email, password, rol] of CREDENCIALES) {
      const res = await request(app).post('/api/auth/login').send({ email, password });
      expect(res.status).toBe(200);
      expect(res.body.usuario.rol).toBe(rol);
    }
  });

  test('registra la creación de las cuentas de psicopedagogo por el administrador', async () => {
    await sembrarUsuarios();
    const admin = await User.findOne({ email: 'admin.prueba@sgp.test' });
    const registros = await AuditLog.find({ accion: 'USUARIO_CREADO' }).lean();

    expect(registros).toHaveLength(2);
    for (const registro of registros) {
      expect(String(registro.usuario)).toBe(String(admin._id));
      expect(registro.detalle).toEqual({ rol: ROLES.PSICOPEDAGOGO });
    }
  });

  test('no duplica usuarios si se ejecuta de nuevo', async () => {
    await sembrarUsuarios();
    const segunda = await sembrarUsuarios();

    expect(segunda).toHaveLength(0);
    expect(await User.countDocuments()).toBe(3);
  });

  test('se niega a ejecutarse en producción', async () => {
    await expect(sembrarUsuarios({ entorno: 'production' })).rejects.toThrow('producción');
    await expect(sembrarDatosEjemplo({ entorno: 'production' })).rejects.toThrow('producción');
    expect(await User.countDocuments()).toBe(0);
    expect(await Menor.countDocuments()).toBe(0);
  });
});

describe('Seed de datos de ejemplo', () => {
  test('exige que existan los usuarios de prueba', async () => {
    await expect(sembrarDatosEjemplo()).rejects.toThrow('usuarios de prueba');
  });

  test('crea categorías, configuración y un expediente completo', async () => {
    const resumen = await sembrarTodo();

    expect(resumen).toMatchObject({
      categorias: CATEGORIAS.length,
      configuracion: true,
      expediente: true,
      sesiones: 4,
    });
    expect(await TipoDiagnostico.countDocuments({ activo: true })).toBe(CATEGORIAS.length);
    expect(await ConfiguracionInforme.countDocuments()).toBe(1);

    const menor = await Menor.findOne();
    const psico = await User.findOne({ email: 'psicopedagogo.prueba@sgp.test' });
    expect(menor.profesionalesAsignados.map(String)).toEqual([String(psico._id)]);

    const diagnostico = await Diagnostico.findOne({ menor: menor._id });
    expect(diagnostico).toMatchObject({ estado: 'vigente', version: 1, tipo: CATEGORIAS[0] });

    const hoy = hoyEnChile();
    const sesiones = await Sesion.find({ menor: menor._id }).lean();
    const pasadas = sesiones.filter(
      (s) => s.estado === 'planificada' && s.fecha.toISOString().slice(0, 10) < hoy
    );
    expect(pasadas.map((s) => s.asistencia).sort()).toEqual(['asistio', 'inasistencia']);
    expect(
      sesiones.filter((s) => s.estado === 'planificada' && s.fecha.toISOString().slice(0, 10) > hoy)
    ).toHaveLength(1);
    expect(sesiones.filter((s) => s.estado === 'borrador')).toHaveLength(1);
    for (const sesion of sesiones) {
      expect(String(sesion.diagnostico)).toBe(String(diagnostico._id));
      expect(sesion.diagnosticoVersion).toBe(1);
    }

    expect(await Documento.countDocuments({ menor: menor._id })).toBe(1);
    const informe = await Informe.findOne({ menor: menor._id });
    expect(informe.pdfs.map((p) => p.version)).toEqual([1]);
  });

  test('el primer psicopedagogo abre el expediente, su historial, el documento y el PDF', async () => {
    await sembrarTodo();
    const agent = await sesionDe('psicopedagogo.prueba@sgp.test', 'PsicoPrueba1');
    const menor = await Menor.findOne();
    const base = `/api/menores/${menor._id}`;

    expect((await agent.get(base)).status).toBe(200);

    const historial = await agent.get(`${base}/historial`);
    expect(historial.status).toBe(200);
    expect(historial.body.historial.map((e) => e.accion)).toEqual(
      expect.arrayContaining([
        'MENOR_CREADO',
        'DIAGNOSTICO_CREADO',
        'SESION_CREADA',
        'SESION_ACTUALIZADA',
        'DOCUMENTO_SUBIDO',
        'INFORME_CREADO',
        'INFORME_PDF_GENERADO',
      ])
    );

    const documentos = await agent.get(`${base}/documentos`);
    const [documento] = documentos.body.documentos;
    const descarga = await agent
      .get(`${base}/documentos/${documento._id}/descarga`)
      .buffer(true)
      .parse(comoBuffer);
    expect(descarga.status).toBe(200);
    expect(descarga.body.subarray(0, 5).toString()).toBe('%PDF-');

    const informe = await Informe.findOne({ menor: menor._id });
    const pdf = await agent
      .get(`${base}/informes/${informe._id}/pdfs/1`)
      .buffer(true)
      .parse(comoBuffer);
    expect(pdf.status).toBe(200);
    expect(pdf.body.subarray(0, 5).toString()).toBe('%PDF-');
  });

  test('el segundo psicopedagogo no ve ni abre el expediente ajeno (T03)', async () => {
    await sembrarTodo();
    const agent = await sesionDe('psicopedagogo2.prueba@sgp.test', 'PsicoPrueba2');
    const menor = await Menor.findOne();

    const listado = await agent.get('/api/menores');
    expect(listado.status).toBe(200);
    expect(listado.body.menores).toHaveLength(0);
    expect((await agent.get(`/api/menores/${menor._id}`)).status).toBe(403);
  });

  test('no duplica nada ni agrega auditoría si se ejecuta de nuevo', async () => {
    await sembrarTodo();
    const antes = {
      usuarios: await User.countDocuments(),
      categorias: await TipoDiagnostico.countDocuments(),
      menores: await Menor.countDocuments(),
      diagnosticos: await Diagnostico.countDocuments(),
      sesiones: await Sesion.countDocuments(),
      informes: await Informe.countDocuments(),
      documentos: await Documento.countDocuments(),
      auditoria: await AuditLog.countDocuments(),
    };

    const resumen = await sembrarTodo();

    expect(resumen).toMatchObject({
      categorias: 0,
      configuracion: false,
      expediente: false,
      expedienteOmitido: true,
    });
    expect({
      usuarios: await User.countDocuments(),
      categorias: await TipoDiagnostico.countDocuments(),
      menores: await Menor.countDocuments(),
      diagnosticos: await Diagnostico.countDocuments(),
      sesiones: await Sesion.countDocuments(),
      informes: await Informe.countDocuments(),
      documentos: await Documento.countDocuments(),
      auditoria: await AuditLog.countDocuments(),
    }).toEqual(antes);
    expect(antes).toMatchObject({ usuarios: 3, menores: 1, diagnosticos: 1, sesiones: 4, informes: 1 });
  });
});

// Inserta los usuarios de prueba (1 administrador y 2 psicopedagogos) y los datos
// de ejemplo de seed-datos.js. Uso: npm run seed
// Credenciales fijas, solo para desarrollo: el seed no se ejecuta en producción.
const config = require('../src/config/env');
const { connectDB, disconnectDB } = require('../src/config/db');
const User = require('../src/models/User');
const AuditLog = require('../src/models/AuditLog');
const { ROLES } = require('../src/config/roles');
const { hashPassword } = require('../src/utils/password');
const { sembrarDatosEjemplo } = require('./seed-datos');

const USUARIOS_PRUEBA = [
  {
    nombre: 'Admin Prueba',
    email: 'admin.prueba@sgp.test',
    rol: ROLES.ADMIN,
    password: 'AdminPrueba1',
  },
  {
    nombre: 'Psicopedagogo Prueba',
    email: 'psicopedagogo.prueba@sgp.test',
    rol: ROLES.PSICOPEDAGOGO,
    password: 'PsicoPrueba1',
    // Aparecen en el pie de los PDF de sus informes.
    datosProfesionales: {
      tituloProfesional: 'Psicopedagogo',
      registro: 'REG-0000 (ficticio)',
      correo: 'psicopedagogo.prueba@sgp.test',
      telefono: '+56 9 0000 0001',
    },
  },
  {
    nombre: 'Psicopedagoga Prueba Dos',
    email: 'psicopedagogo2.prueba@sgp.test',
    rol: ROLES.PSICOPEDAGOGO,
    password: 'PsicoPrueba2',
  },
];

// Devuelve los usuarios insertados; omite los que ya existen. Las cuentas que no
// son de administrador quedan registradas como creadas por el administrador.
async function sembrarUsuarios({ entorno = config.env } = {}) {
  if (entorno === 'production') {
    throw new Error('El seed no puede ejecutarse en producción');
  }

  const creados = [];
  for (const { password, ...datos } of USUARIOS_PRUEBA) {
    if (await User.exists({ email: datos.email })) continue;
    const admin =
      datos.rol === ROLES.ADMIN ? null : await User.findOne({ rol: ROLES.ADMIN, email: USUARIOS_PRUEBA[0].email });
    const usuario = await User.create({
      ...datos,
      passwordHash: await hashPassword(password),
      creadoPor: admin?._id,
    });
    if (admin) {
      await AuditLog.create({
        accion: AuditLog.AUDIT_ACTIONS.USUARIO_CREADO,
        resultado: 'exito',
        usuario: admin._id,
        recurso: 'usuario',
        recursoId: String(usuario._id),
        detalle: { rol: usuario.rol },
      });
    }
    creados.push({ nombre: datos.nombre, email: datos.email, rol: datos.rol, password });
  }
  return creados;
}

async function main() {
  await connectDB(config.mongodbUri);
  const creados = await sembrarUsuarios();
  if (creados.length === 0) {
    console.log('Los usuarios de prueba ya existen; no se insertó ninguno.');
  } else {
    console.log('Usuarios de prueba creados:');
    for (const { rol, email, password } of creados) {
      console.log(`  ${rol.padEnd(14)} ${email.padEnd(32)} ${password}`);
    }
  }

  const datos = await sembrarDatosEjemplo();
  console.log(`Categorías de diagnóstico creadas: ${datos.categorias}`);
  console.log(
    datos.configuracion
      ? 'Configuración de informes creada.'
      : 'La configuración de informes ya existía; no se modificó.'
  );
  console.log(
    datos.expedienteOmitido
      ? 'El menor de prueba ya existe; no se insertaron datos del expediente.'
      : `Expediente de prueba creado: 1 menor, 1 diagnóstico, ${datos.sesiones} sesiones, 1 documento y 1 informe con PDF.`
  );
}

if (require.main === module) {
  main()
    .catch((err) => {
      console.error(`No se pudo ejecutar el seed: ${err.message}`);
      process.exitCode = 1;
    })
    .finally(() => disconnectDB());
}

module.exports = { sembrarUsuarios, USUARIOS_PRUEBA };

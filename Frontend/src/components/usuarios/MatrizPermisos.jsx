import styled from 'styled-components';
import { MATRIZ_PERMISOS, PERMISOS_POR_ROL, ROLES } from '../../constants/auth';
import { ContenedorTabla, EncabezadoPanel, Panel, TituloSeccion } from '../ui';
import Icono from '../Icono';

const TablaMatriz = styled.table`
  width: 100%;
  border-collapse: collapse;

  th,
  td {
    padding: 12px 20px;
    border-bottom: 1px solid ${({ theme }) => theme.colores.bordeSuave};
    text-align: left;
  }

  tbody tr:last-child th,
  tbody tr:last-child td {
    border-bottom: none;
  }

  thead th,
  thead td {
    background: ${({ theme }) => theme.colores.superficieSuave};
  }

  th[scope='col'] {
    color: ${({ theme }) => theme.colores.textoSuave};
    font-size: ${({ theme }) => theme.texto.sm};
    font-weight: ${({ theme }) => theme.peso.semi};
    text-align: center;
  }

  th[scope='row'] {
    font-weight: ${({ theme }) => theme.peso.normal};
  }

  td {
    text-align: center;
  }

  .icono {
    width: 18px;
    height: 18px;
    vertical-align: middle;
  }
`;

const Si = styled.span`
  color: ${({ theme }) => theme.colores.exito};
`;

const No = styled.span`
  color: ${({ theme }) => theme.colores.deshabilitado};
`;

function Marca({ permitido }) {
  return permitido ? (
    <Si role="img" aria-label="Permitido">
      <Icono nombre="confirmar" />
    </Si>
  ) : (
    <No role="img" aria-label="No permitido">
      —
    </No>
  );
}

export default function MatrizPermisos() {
  return (
    <Panel aria-labelledby="titulo-matriz">
      <EncabezadoPanel>
        <TituloSeccion id="titulo-matriz">Matriz de permisos</TituloSeccion>
      </EncabezadoPanel>
      <ContenedorTabla>
        <TablaMatriz>
          <thead>
            <tr>
              <td aria-hidden="true" />
              <th scope="col">Admin</th>
              <th scope="col">Psicoped.</th>
            </tr>
          </thead>
          <tbody>
            {MATRIZ_PERMISOS.map(({ accion, permiso }) => (
              <tr key={permiso}>
                <th scope="row">{accion}</th>
                <td>
                  <Marca
                    permitido={PERMISOS_POR_ROL[ROLES.ADMIN].includes(permiso)}
                  />
                </td>
                <td>
                  <Marca
                    permitido={PERMISOS_POR_ROL[ROLES.PSICOPEDAGOGO].includes(
                      permiso
                    )}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </TablaMatriz>
      </ContenedorTabla>
    </Panel>
  );
}

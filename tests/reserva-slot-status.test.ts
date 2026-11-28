import assert from 'node:assert/strict';
import test from 'node:test';
import { reservaSlotStatusCopy } from '../src/components/organisms/reservaSlotStatusClass.ts';

test('solo el estado libre usa text-cyan-orbital; el resto sigue en text-gris-medio', () => {
  const libre = reservaSlotStatusCopy({ checking: false, conflict: false, checked: true });
  const revisando = reservaSlotStatusCopy({ checking: true, conflict: false, checked: true });
  const ocupado = reservaSlotStatusCopy({ checking: false, conflict: true, checked: true });
  const sinVerificar = reservaSlotStatusCopy({ checking: false, conflict: false, checked: false });
  const sinDatos = reservaSlotStatusCopy({ checking: false });

  assert.equal(libre.className, 'text-cyan-orbital');
  assert.equal(libre.text, 'La suite está libre en ese horario, con la hora de aseo.');
  assert.equal(revisando.className, 'text-gris-medio');
  assert.equal(revisando.text, 'Revisando si la suite está libre en ese horario…');
  assert.equal(ocupado.className, 'text-gris-medio');
  assert.equal(ocupado.text, 'Esa suite se cruza con otra reserva. Elige otra suite u otra hora.');
  assert.equal(sinVerificar.className, 'text-gris-medio');
  assert.equal(sinVerificar.text, 'Todavía no podemos verificar el cruce de horarios desde aquí. El equipo confirma la suite.');
  assert.equal(sinDatos.className, 'text-gris-medio');

  for (const estado of [revisando, ocupado, sinVerificar, sinDatos]) {
    assert.notEqual(estado.className, 'text-cyan-orbital');
  }
});

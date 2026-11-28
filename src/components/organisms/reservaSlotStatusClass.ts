export type ReservaSlotStatusInput = {
  checking: boolean;
  conflict?: boolean;
  checked?: boolean;
};

export type ReservaSlotStatusCopy = {
  text: string;
  className: 'text-cyan-orbital' | 'text-gris-medio';
};

const CHECKING_TEXT = 'Revisando si la suite está libre en ese horario…';
const CONFLICT_TEXT = 'Esa suite se cruza con otra reserva. Elige otra suite u otra hora.';
const FREE_TEXT = 'La suite está libre en ese horario, con la hora de aseo.';
const UNVERIFIED_TEXT = 'Todavía no podemos verificar el cruce de horarios desde aquí. El equipo confirma la suite.';

/** Copy y color del aviso de cupo. Solo el horario libre usa el cyan del precio. */
export function reservaSlotStatusCopy(input: ReservaSlotStatusInput): ReservaSlotStatusCopy {
  if (input.checking) {
    return { text: CHECKING_TEXT, className: 'text-gris-medio' };
  }
  if (input.conflict) {
    return { text: CONFLICT_TEXT, className: 'text-gris-medio' };
  }
  if (input.checked) {
    return { text: FREE_TEXT, className: 'text-cyan-orbital' };
  }
  return { text: UNVERIFIED_TEXT, className: 'text-gris-medio' };
}

export const pathTools = ['corridor', 'vent', 'trace'];
export const pathChoices = [
  ['corridor', 'Corredor'],
  ['vent', 'Ventilação'],
  ['path', 'Caminho'],
  ['sidewalk', 'Calçada'],
  ['road', 'Rua'],
  ['pipe', 'Tubulação'],
  ['cable', 'Fiação'],
  ['cableTray', 'Eletrocalha'],
  ['rail', 'Trilhos'],
  ['fence', 'Cerca de curral'],
  ['belt', 'Esteira transportadora'],
  ['rollerBelt', 'Transportador de roletes'],
  ['coveredBelt', 'Esteira coberta'],
  ['channel', 'Canaleta'],
  ['gratedChannel', 'Canaleta gradeada'],
  ['hazardLine', 'Faixa de segurança'],
  ['walkwayLine', 'Faixa de circulação'],
  ['river', 'Rio'],
  ['talus', 'Talude'],
  ['cliff', 'Penhasco'],
  ['canyon', 'Cânion'],
  ['ledge', 'Borda de desnível'],
];
export function pathPreset(value) {
  if (!pathChoices.some(([id]) => id === value)) throw new Error('Percurso desconhecido.');
  const widths = {
    corridor: 2,
    vent: 1,
    path: 1.5,
    sidewalk: 2,
    road: 6,
    pipe: 0.5,
    cable: 0.25,
    cableTray: 0.5,
    rail: 0.9,
    fence: 0.25,
    belt: 1.2,
    rollerBelt: 1.2,
    coveredBelt: 1.2,
    channel: 0.4,
    gratedChannel: 0.4,
    hazardLine: 0.3,
    walkwayLine: 1.2,
    river: 3,
    ledge: 1,
    talus: 4,
    cliff: 4,
    canyon: 8,
  };
  return {
    tool: ['corridor', 'vent'].includes(value) ? value : 'trace',
    width: widths[value],
    style: { traceType: value, rounded: value !== 'fence', side: 1 },
  };
}


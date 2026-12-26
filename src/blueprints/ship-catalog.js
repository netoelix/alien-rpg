import { shipTemplates } from './ship-modules.js';

const groups = [
  [
    'Circulação',
    [
      'corridor',
      'junction',
      'elbow',
      'crossroads',
      'servicePassage',
      'cargoPassage',
      'vestibule',
      'transfer',
    ],
  ],
  ['Comando e segurança', ['bridge', 'communications', 'ai', 'corporateArchive', 'recorderRoom', 'security', 'custodyPost', 'holdingCell', 'interrogation']],
  ['Alojamentos e higiene', ['cabin', 'captainCabin', 'quarters', 'quarters5', 'sanitary', 'laundry']],
  ['Alimentação e convívio', ['galley', 'mess', 'mess12', 'lounge', 'gym']],
  [
    'Medicina e hipersono',
    ['medical', 'emergency', 'observation', 'isolation', 'triage', 'laboratory', 'morgue', 'autopsy', 'bioContainment', 'cryo', 'cryo12'],
  ],
  ['EVA e evacuação', ['eva', 'eva13', 'evaLock', 'rescueStore', 'decon', 'escape', 'evacHub', 'lifeboat']],
  ['Engenharia e propulsão', ['engineering', 'lifeSupport', 'workshop', 'reactorBay', 'driveControl', 'engineBay', 'switchgear', 'hullService', 'incinerator', 'wasteProcessing', 'industrialRecycling']],
  ['Hangar e acoplamento', ['vehicleHangar', 'vehicleDock', 'auxiliaryWorkshop']],
  ['Carga e recuperação', ['cargo', 'cargoLift', 'salvageIntake', 'recoveryOps', 'towBay', 'reserves']],
];
const normalize = (s) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
export function moduleFolders(search = '') {
  const query = normalize(search);
  return groups
    .map(([name, keys]) => ({
      name,
      items: keys
        .map((key) => shipTemplates.find((t) => t.selectedId === key))
        .filter((t) => t && normalize(name + ' ' + t.name).includes(query)),
    }))
    .filter((g) => g.items.length);
}

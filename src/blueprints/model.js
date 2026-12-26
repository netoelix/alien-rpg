import { barricades } from './barricades.js';
import { layerFor } from './element-layer.js';
export { layerFor } from './element-layer.js';
import { remapPathAnchor } from './path-anchor.js';
import { openingNames } from './opening-types.js';
import { projectPointToSegment } from './segment-geometry.js';
import { uid } from './ids.js';
export { uid } from './ids.js';
import { isClosedVent } from './vent-cycle.js';
import { normalizeProjectMode } from './project-mode.js';
import { presetEquipment } from './preset-layouts.js';
import { isCirculation, normalizeCirculation } from './circulation.js';
import { normalizeVentLinks } from './vent-links.js';
import { normalizeVentPorts, remapVentPorts } from './vent-ports.js';
import { vehicleAssets } from './vehicle-assets.js';
import { colonyAssets } from './colony-assets.js';
import { floorKinds, normalizeFloorFinish } from './floor-finishes.js';
import { visualLayers } from './visual-layers.js';
import { validEndpoint } from './connections.js';
import { rotatePoint } from './orientation.js';
import { selectionBounds } from './selection.js';
export const wallTypes = {
  internal: 'Divisória interna',
  structural: 'Parede estrutural',
  hull: 'Casco externo',
  rock: 'Rocha escavada',
  glass: 'Vidro',
  open: 'Abertura livre',
};
export function setWallArc(project, id, start, end, type) {
  const source = project.elements.find((element) => element.id === id);
  if (
    source?.kind !== 'ellipse' ||
    !Number.isFinite(start) ||
    !Number.isFinite(end) ||
    start < 0 ||
    start >= 360 ||
    end <= start ||
    end > start + 360
  )
    throw new Error('Informe um arco de até 360°, com fim maior que o início.');
  let result = project;
  const step = 360 / 64;
  for (let index = Math.floor(start / step); index < Math.ceil(end / step); index++) {
    result = setWallSection(result, id, {
      segment: index % 64,
      start: Math.max(0, (start - index * step) / step),
      end: Math.min(1, (end - index * step) / step),
      type,
    });
  }
  return result;
}
export function wallSections(element) {
  return (element.walls || [])
    .map((wall) => {
      const edge = wallSegments(element)[wall.segment];
      if (!edge) return null;
      const [a, b] = edge;
      const at = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
      return { ...wall, a: at(wall.start), b: at(wall.end) };
    })
    .filter(Boolean);
}
export function setWallSection(project, id, section) {
  const source = project.elements.find((e) => e.id === id);
  const layer = project.layers.find((l) => l.id === 'structure');
  if (!source || !layer?.visible || layer.locked)
    throw new Error('Mostre e desbloqueie a estrutura para editar paredes.');
  if (
    !Number.isInteger(section.segment) ||
    !wallSegments(source)[section.segment] ||
    !Number.isFinite(section.start) ||
    !Number.isFinite(section.end) ||
    section.start < 0 ||
    section.end > 1 ||
    section.end <= section.start ||
    (section.type !== 'auto' && !Object.hasOwn(wallTypes, section.type))
  )
    throw new Error('Trecho de parede inválido.');
  // Paint only the requested interval, preserving both sides of existing sections.
  const walls = (source.walls || []).flatMap((wall) => {
    if (wall.segment !== section.segment || wall.end <= section.start || wall.start >= section.end)
      return [wall];
    const remaining = [];
    if (wall.start < section.start) remaining.push({ ...wall, end: section.start });
    if (wall.end > section.end) remaining.push({ ...wall, start: section.end });
    return remaining;
  });
  if (section.type !== 'auto') walls.push(section);
  walls.sort((a, b) => a.segment - b.segment || a.start - b.start);
  const merged = [];
  for (const wall of walls) {
    const previous = merged.at(-1);
    if (
      previous?.segment === wall.segment &&
      previous.type === wall.type &&
      previous.end === wall.start
    )
      previous.end = wall.end;
    else merged.push({ ...wall });
  }
  const next = { ...source };
  delete next.joinWalls;
  if (merged.length) next.walls = merged;
  else delete next.walls;
  return parseProject(
    JSON.stringify({ ...project, elements: project.elements.map((e) => (e.id === id ? next : e)) }),
  );
}
export const assetTypes = [
  ...Object.keys(barricades),
  'shipTowBase','shipTensioner','shipDockRing','shipEvaStation','shipCargoHatch','shipPlainDesk', 'shipSuitRack', 'shipEscapePod', 'shipServiceRail', 'shipFixedDesk', 'shipConsole', 'shipTechnicalLiner', 'shipSpine',
  ...new Set([
    'surveillanceCamera',
    'crtStation',
    'communicationsRadio',
    'reportPrinter',
    'dataTapeCabinet',
    ...Object.keys(colonyAssets),
    ...Object.keys(vehicleAssets),
    'raisedPlatform',
    'gratedPlatform',
    'shortSteps',
    'stairFlight',
    'accessRamp',
    'levelEdge',
    'hazardStripe',
    'floorArrow',
    'loadingZone',
    'walkwayMark',
    'pottedPalm',
    'broadleafPot',
    'roundShrub',
    'gardenTree',
    'longPlanter',
    'roundPlanter',
    'hydroponicBed',
    'gardenRocks',
    'gardenPond',
    'parkBench',
    'picnicTable',
    'sunParasol',
    'safetyBollard',
    'floodlightStand',
    'outdoorCabinet',
    'solarPanelArray',
    'dishAntenna',
    'concreteBarrier',
    'drainGrate',
    'wovenRug',
    'floorLamp',
    'displayPlinth',
    'displayCase',
    'aquariumTank',
    'labIncubator',
    'sampleFreezer',
    'tubeRack',
    'securityMonitor',
    'securitySafe',
    'protectionShield',
    'weaponLocker',
    'gearStand',
    'inspectionBench',
    'labCentrifuge',
    'labMicroscope',
    'sampleAnalyzer',
    'dissectionTable',
    'loungeSofa',
    'loungeArmchair',
    'sideTable',
    'lowCabinet',
    'labSinkBench',
    'sampleFridge',
    'analysisCabinet',
    'securityLocker',
    'cargoContainer',
    'reinforcedCrate',
    'horizontalTank',
    'airCompressor',
    'cryoPodPlan',
    'surgeryTable',
    'medicalTrolley',
    'serverCabinet',
    'briefingTable',
    'sanitaryToilet',
    'washBasin',
    'showerTray',
    'galleySink',
    'galleyHob',
    'powerUnit',
    'pumpUnit',
    'verticalTank',
    'serviceBench',
    'cargoPallet',
    'storageShelf',
    'crewBed',
    'wallLocker',
    'crewBench',
    'diningTable',
    'examBed',
    'medicalCabinet',
    'commandBench',
    'deskTerminal',
    'operatorSeat',
    'stairs',
    'elevator',
    'console',
    'bed',
    'cryo',
    'table',
    'crate',
    'reactor',
    'chair',
    'medical',
    'locker',
    'hatch',
    'engine',
    'tank',
    'rack',
    'workbench',
    'kitchen',
    'sofa',
  ]),
];
export const moduleNames = {
  shipCanteen: 'Refeitório de bordo',
  propulsionBay: 'Sala de propulsão',
  pitBridge: 'Ponte com poço de comando',
  freighterBridge: 'Ponte de cargueiro',
  dutyQuarters: 'Alojamento de turno',
  bridge: 'Ponte de comando',
  medical: 'Enfermaria',
  quarters: 'Alojamento',
  cargo: 'Depósito de carga',
  engineering: 'Engenharia',
  mess: 'Refeitório',
  laboratory: 'Laboratório de análise',
  security: 'Segurança e arsenal',
};
export const layers = [
  { id: 'structure', name: 'Estrutura' },
  { id: 'doors', name: 'Portas e janelas' },
  { id: 'equipment', name: 'Equipamentos' },
  { id: 'vents', name: 'Ventilação' },
  { id: 'labels', name: 'Anotações' },
];
export function newProject() {
  return {
    version: 1,
    mode: 'construction',
    name: 'Planta sem título',
    width: 80,
    height: 60,
    grid: 1,
    theme: 'green',
    layers: layers.map((layer) => ({ ...layer, visible: true, locked: false, opacity: 1 })),
    elements: [],
  };
}
export const snap = (n, step) => Math.round(n / step) * step;
export function wallSegments(element) {
  if (element.kind === 'partition')
    return [[element.points[0], element.points[1]].map((p) => [p.x, p.y])];
  if (['room', 'ellipse'].includes(element.kind) && element.rotation) {
    return wallSegments({ ...element, rotation: 0 }).map((edge) =>
      edge.map(([x, y]) => {
        const p = rotatePoint(element, x, y);
        return [p.x, p.y];
      }),
    );
  }
  if (element.kind === 'polygon')
    return element.points.map((point, index) => {
      const next = element.points[(index + 1) % element.points.length];
      return [
        [point.x, point.y],
        [next.x, next.y],
      ];
    });
  if (element.kind === 'room') {
    const { x, y, w, h } = element;
    return [
      [
        [x, y],
        [x + w, y],
      ],
      [
        [x + w, y],
        [x + w, y + h],
      ],
      [
        [x + w, y + h],
        [x, y + h],
      ],
      [
        [x, y + h],
        [x, y],
      ],
    ];
  }
  if (element.kind === 'corridor') {
    const sides = element.points.slice(1).flatMap((b, i) => {
      const a = element.points[i],
        length = Math.hypot(b.x - a.x, b.y - a.y);
      if (!length) return [];
      const dx = ((-(b.y - a.y) / length) * element.width) / 2,
        dy = (((b.x - a.x) / length) * element.width) / 2;
      return [
        [
          [a.x + dx, a.y + dy],
          [b.x + dx, b.y + dy],
        ],
        [
          [a.x - dx, a.y - dy],
          [b.x - dx, b.y - dy],
        ],
      ];
    });
    if (!sides.length) return [];
    const ends = [];
    if (element.closedStart) ends.push([sides[1][0], sides[0][0]]);
    if (element.closedEnd) ends.push([sides.at(-2)[1], sides.at(-1)[1]]);
    return [...sides, ...ends];
  }
  // Paredes curvas são aproximadas por segmentos para ancoragem das portas.
  if (element.kind === 'ellipse') {
    return Array.from({ length: 64 }, (_, i) =>
      [i, i + 1].map((j) => [
        element.x + element.w / 2 + (Math.cos((j * Math.PI) / 32) * element.w) / 2,
        element.y + element.h / 2 + (Math.sin((j * Math.PI) / 32) * element.h) / 2,
      ]),
    );
  }
  return [];
}
export function doorPosition(door, elements) {
  const wall = elements.find((e) => e.id === door.wallId);
  const segment = wall && wallSegments(wall)[door.segment];
  if (!segment) return null;
  const [a, b] = segment;
  return {
    x: a[0] + (b[0] - a[0]) * door.t,
    y: a[1] + (b[1] - a[1]) * door.t,
    rotation: (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI,
  };
}
const openingEndClearance = 0.12;
function fittedOpeningPosition(opening, edge) {
  const length = Math.hypot(edge[1][0] - edge[0][0], edge[1][1] - edge[0][1]);
  const margin = (opening.width / 2 + openingEndClearance) / length;
  if (margin > 0.5)
    throw new Error(
      'A porta ou janela não cabe nesta borda. Reduza a largura ou escolha outra parede.',
    );
  return Math.max(margin, Math.min(1 - margin, opening.t));
}
export function fitOpenings(project) {
  return {
    ...project,
    elements: project.elements.map((opening) => {
      if (opening.kind !== 'door') return opening;
      const parent = project.elements.find((element) => element.id === opening.wallId);
      // Ellipse segments approximate a continuous curve, not physical corners.
      if (parent?.kind === 'ellipse') return opening;
      const edge = parent && wallSegments(parent)[opening.segment];
      if (!edge) return opening;
      return { ...opening, t: fittedOpeningPosition(opening, edge) };
    }),
  };
}
export function nearestWall(elements, point, maxDistance = 2) {
  let best = null;
  elements.forEach((wall) =>
    wallSegments(wall).forEach(([a, b], segment) => {
      const projection = projectPointToSegment(point, { x: a[0], y: a[1] }, { x: b[0], y: b[1] });
      if (!projection) return;
      const { t, distance } = projection;
      if (distance <= maxDistance && (!best || distance < best.distance))
        best = { wallId: wall.id, segment, t, distance };
    }),
  );
  return best;
}
export function openingHasWall(opening, elements) {
  if (elements.find((e) => e.id === opening.wallId)?.joinWalls)
    return joinedOpeningHasWall(opening, elements);
  const parent = elements.find((element) => element.id === opening.wallId);
  const edge = parent && wallSegments(parent)[opening.segment];
  if (!edge) return false;
  const [a, b] = edge,
    dx = b[0] - a[0],
    dy = b[1] - a[1],
    length = Math.hypot(dx, dy);
  const count = Math.max(2, Math.ceil(opening.width / 0.025));
  for (let i = 0; i <= count; i++) {
    const t = opening.t + ((i / count - 0.5) * opening.width) / length;
    const explicit = parent.walls?.find(
      (wall) => wall.segment === opening.segment && t >= wall.start && t <= wall.end,
    );
    if (explicit?.type === 'open') return false;
  }
  return true;
}
function joinedOpeningHasWall(opening, elements) {
  const parent = elements.find((element) => element.id === opening.wallId);
  const edge = parent && wallSegments(parent)[opening.segment];
  if (!edge) return false;
  const contains = (shape, x, y) => {
    if (['room', 'ellipse'].includes(shape.kind) && shape.rotation) {
      const p = rotatePoint(shape, x, y, true);
      x = p.x;
      y = p.y;
    }
    if (shape.kind === 'room')
      return x > shape.x && x < shape.x + shape.w && y > shape.y && y < shape.y + shape.h;
    if (shape.kind === 'ellipse')
      return (
        ((x - shape.x - shape.w / 2) / (shape.w / 2)) ** 2 +
          ((y - shape.y - shape.h / 2) / (shape.h / 2)) ** 2 <
        1
      );
    if (shape.kind === 'polygon') {
      let inside = false;
      shape.points.forEach((a, index) => {
        const b = shape.points[(index + 1) % shape.points.length];
        if (a.y > y !== b.y > y && x < ((b.x - a.x) * (y - a.y)) / (b.y - a.y) + a.x)
          inside = !inside;
      });
      return inside;
    }
    if (shape.kind === 'corridor')
      return shape.points.slice(1).some((b, index) => {
        const a = shape.points[index],
          dx = b.x - a.x,
          dy = b.y - a.y;
        const t = ((x - a.x) * dx + (y - a.y) * dy) / (dx * dx + dy * dy);
        if ((index === 0 && t < 0) || (index === shape.points.length - 2 && t > 1)) return false;
        const clamped = Math.max(0, Math.min(1, t));
        return Math.hypot(x - a.x - clamped * dx, y - a.y - clamped * dy) < shape.width / 2;
      });
    return false;
  };
  const [a, b] = edge,
    dx = b[0] - a[0],
    dy = b[1] - a[1],
    length = Math.hypot(dx, dy);
  const count = Math.max(2, Math.ceil(opening.width / 0.025));
  for (let i = 0; i <= count; i++) {
    const t = opening.t + ((i / count - 0.5) * opening.width) / length;
    const explicit = parent.walls?.find(
      (wall) => wall.segment === opening.segment && t >= wall.start && t <= wall.end,
    );
    if (explicit?.type === 'open') return false;
    if (explicit && !parent.joinWalls) continue;
    const x = a[0] + dx * t,
      y = a[1] + dy * t;
    const nx = (-dy / length) * 0.01,
      ny = (dx / length) * 0.01;
    if (
      (elements.some((shape) => shape.id !== parent.id && contains(shape, x + nx, y + ny)) &&
        elements.some((shape) => contains(shape, x - nx, y - ny))) ||
      (elements.some((shape) => shape.id !== parent.id && contains(shape, x - nx, y - ny)) &&
        elements.some((shape) => contains(shape, x + nx, y + ny)))
    )
      return false;
  }
  return true;
}
export function removeElement(project, id) {
  return { ...project, elements: project.elements.filter((e) => e.id !== id && e.wallId !== id) };
}
export function moveElement(element, dx, dy) {
  return element.points
    ? { ...element, points: element.points.map((p) => ({ x: p.x + dx, y: p.y + dy })) }
    : { ...element, x: element.x + dx, y: element.y + dy };
}
export function duplicateRoomContents(project, id, dx, dy) {
  if (dx === 0 && dy === 0) throw new Error('Informe um deslocamento para posicionar a cópia.');
  return transformRoomContents(project, id, dx, dy, true);
}
export function moveRoomContents(project, id, dx, dy) {
  return transformRoomContents(project, id, dx, dy, false);
}
export function rotateRoomContents(project, id, direction = 1) {
  if (direction !== 1 && direction !== -1) throw new Error('Rotação inválida.');
  return transformRoomContents(project, id, 0, 0, false, direction);
}
function transformRoomContents(project, id, dx, dy, duplicate, rotation = 0) {
  const room = project.elements.find((element) => element.id === id);
  if (room?.kind !== 'room' || !Number.isFinite(dx) || !Number.isFinite(dy))
    throw new Error('Selecione uma sala retangular e informe um deslocamento válido.');
  const inside = (asset) => {
    const angle = ((asset.rotation || 0) * Math.PI) / 180;
    const cx = asset.x + asset.w / 2,
      cy = asset.y + asset.h / 2;
    return [-1, 1].every((sx) =>
      [-1, 1].every((sy) => {
        const x =
          cx + ((sx * asset.w) / 2) * Math.cos(angle) - ((sy * asset.h) / 2) * Math.sin(angle);
        const y =
          cy + ((sx * asset.w) / 2) * Math.sin(angle) + ((sy * asset.h) / 2) * Math.cos(angle);
        const local = rotatePoint(room, x, y, true);
        return (
          local.x >= room.x - 1e-8 &&
          local.x <= room.x + room.w + 1e-8 &&
          local.y >= room.y - 1e-8 &&
          local.y <= room.y + room.h + 1e-8
        );
      }),
    );
  };
  const members = project.elements.filter(
    (element) =>
      element.id === id || element.wallId === id || (element.kind === 'asset' && inside(element)),
  );
  if (
    members.some((element) => {
      const layer = project.layers.find((item) => item.id === layerFor(element.kind));
      return !layer?.visible || layer.locked;
    })
  )
    throw new Error('Mostre e desbloqueie as camadas da sala, equipamentos e aberturas.');
  const ids = new Set(members.map((element) => element.id));
  if (rotation) {
    const cx = room.x + room.w / 2,
      cy = room.y + room.h / 2;
    const segment = (value) => (value + (rotation === 1 ? 1 : 3)) % 4;
    return parseProject(
      JSON.stringify({
        ...project,
        elements: project.elements.map((element) => {
          if (!ids.has(element.id)) return element;
          if (element.kind === 'door') return { ...element, segment: segment(element.segment) };
          if (element.id === id)
            return {
              ...element,
              x: cx - room.h / 2,
              y: cy - room.w / 2,
              w: room.h,
              h: room.w,
              ...(element.walls
                ? {
                    walls: element.walls.map((wall) => ({
                      ...wall,
                      segment: segment(wall.segment),
                    })),
                  }
                : {}),
            };
          const ox = element.x + element.w / 2 - cx;
          const oy = element.y + element.h / 2 - cy;
          return {
            ...element,
            x: cx - rotation * oy - element.w / 2,
            y: cy + rotation * ox - element.h / 2,
            rotation: (((element.rotation + rotation * 90) % 360) + 360) % 360,
          };
        }),
      }),
    );
  }
  if (duplicate) {
    const copiedIds = new Map(members.map((element) => [element.id, uid()]));
    const copies = members.map((element) =>
      element.kind === 'door'
        ? { ...element, id: copiedIds.get(element.id), wallId: copiedIds.get(element.wallId) }
        : { ...moveElement(element, dx, dy), id: copiedIds.get(element.id) },
    );
    return {
      project: parseProject(
        JSON.stringify({ ...project, elements: [...project.elements, ...copies] }),
      ),
      selectedId: copiedIds.get(id),
    };
  }
  return parseProject(
    JSON.stringify({
      ...project,
      elements: project.elements.map((element) =>
        ids.has(element.id) && element.kind !== 'door' ? moveElement(element, dx, dy) : element,
      ),
    }),
  );
}
export function moveVertex(element, index, point) {
  if (!element.points || !Number.isInteger(index) || index < 0 || index >= element.points.length)
    throw new Error('Vértice inválido.');
  return {
    ...element,
    points: element.points.map((current, position) =>
      position === index ||
      (isClosedVent(element) &&
        [0, element.points.length - 1].includes(index) &&
        [0, element.points.length - 1].includes(position))
        ? { ...point }
        : current,
    ),
  };
}
// Mudanças na quantidade de pontos renumeram as bordas. Remapeamos as portas
// pela geometria, preservando as que continuam na mesma parede.
function validatePathSpacing(points) {
  if (
    points.some((p, i) => i > 0 && Math.hypot(p.x - points[i - 1].x, p.y - points[i - 1].y) < 0.25)
  ) {
    throw new Error(
      'Os pontos consecutivos do traçado precisam estar separados por pelo menos 0,25 m.',
    );
  }
}
export function changeVertexCount(project, id, index, action) {
  const source = project.elements.find((element) => element.id === id);
  if (!source?.points || !Number.isInteger(index) || index < 0 || index >= source.points.length)
    throw new Error('Vértice inválido.');
  if (!['insert', 'remove'].includes(action)) throw new Error('Operação de vértice inválida.');
  const attachedDoors = project.elements.filter((element) => element.wallId === id);
  for (const element of [source, ...attachedDoors]) {
    const layer = project.layers.find((item) => item.id === layerFor(element.kind));
    if (!layer?.visible || layer.locked)
      throw new Error(
        'Mostre e desbloqueie a camada do traçado e de suas portas para alterar os vértices.',
      );
  }
  if (source.walls?.length)
    throw new Error(
      'Restaure as paredes automáticas antes de adicionar ou remover vértices. Mover vértices continua disponível.',
    );
  const points = [...source.points];
  const closedVent = isClosedVent(source);
  const minimum = closedVent ? 4 : ['polygon', 'floorRegion'].includes(source.kind) ? 3 : 2;
  if (action === 'remove') {
    if (points.length <= minimum)
      throw new Error(`Este traçado precisa manter pelo menos ${minimum} vértices.`);
    if (closedVent && [0, points.length - 1].includes(index)) {
      points.pop();
      points.shift();
      points.push({ ...points[0] });
    } else points.splice(index, 1);
  } else {
    if (points.length >= 500) throw new Error('Limite de 500 vértices atingido.');
    if (!['polygon', 'floorRegion'].includes(source.kind) && index === points.length - 1)
      throw new Error('Escolha um segmento anterior ao último ponto para inserir um vértice.');
    const a = points[index],
      b = points[(index + 1) % points.length];
    if (source.kind === 'polygon' || source.kind === 'corridor') {
      const length = Math.hypot(b.x - a.x, b.y - a.y);
      const inTheCut = attachedDoors.some((opening) => {
        const run = source.kind === 'corridor' ? Math.floor(opening.segment / 2) : opening.segment;
        return (
          run === index &&
          Math.abs(opening.t - 0.5) * length + 1e-8 < opening.width / 2 + openingEndClearance
        );
      });
      if (inTheCut)
        throw new Error(
          'O novo vértice ficaria perto demais de uma porta ou janela. Afaste a abertura do meio da parede antes de dividir o trecho.',
        );
    }
    points.splice(index + 1, 0, { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
  }
  if (source.kind === 'corridor' || source.kind === 'vent') validatePathSpacing(points);
  const changed = {
    ...source,
    points,
    ...(source.kind === 'vent' && source.ports
      ? { ports: remapVentPorts(source, points, index, action, closedVent) }
      : {}),
  };
  const nextSegments = wallSegments(changed);
  const updatedDoors = new Map(
    attachedDoors.map((door) => {
      if (source.kind === 'corridor') {
        const oldSideCount = (source.points.length - 1) * 2;
        if (door.segment >= oldSideCount) {
          const cap = door.segment - oldSideCount;
          return [door.id, { ...door, segment: (points.length - 1) * 2 + cap }];
        }
        const side = door.segment % 2;
        const anchor = remapPathAnchor(
          Math.floor(door.segment / 2),
          door.t,
          source.points.length,
          index,
          action,
          false,
          (successor) => {
            const edge = nextSegments[successor * 2 + side];
            if (!edge) throw new Error('Não foi possível manter a porta na lateral do corredor.');
            return {
              point: doorPosition(door, project.elements),
              a: { x: edge[0][0], y: edge[0][1] },
              b: { x: edge[1][0], y: edge[1][1] },
            };
          },
        );
        return [door.id, { ...door, segment: anchor.segment * 2 + side, t: anchor.t }];
      }
      // Polygon walls include the edge from the last vertex back to the first.
      if (source.kind === 'polygon') {
        const anchor = remapPathAnchor(
          door.segment,
          door.t,
          source.points.length + 1,
          index,
          action,
          true,
          (successor) => ({
            point: doorPosition(door, project.elements),
            a: points[successor],
            b: points[(successor + 1) % points.length],
          }),
        );
        return [door.id, { ...door, ...anchor }];
      }
      const position = doorPosition(door, project.elements);
      const hit = nearestWall([changed], position, Infinity);
      if (!hit) throw new Error('Não foi possível manter uma porta vinculada ao traçado.');
      return [door.id, { ...door, segment: hit.segment, t: hit.t }];
    }),
  );
  if (action === 'remove' && attachedDoors.length > 1) {
    // Compare only openings brought together from different walls by this edit.
    const intervalsByEdge = new Map();
    for (const original of attachedDoors) {
      const moved = updatedDoors.get(original.id);
      const edge = nextSegments[moved.segment];
      const length = Math.hypot(edge[1][0] - edge[0][0], edge[1][1] - edge[0][1]);
      const center = fittedOpeningPosition(moved, edge) * length;
      const start = center - moved.width / 2,
        end = center + moved.width / 2;
      const intervals = intervalsByEdge.get(moved.segment) ?? [];
      if (
        intervals.some(
          (other) =>
            other.segment !== original.segment &&
            Math.min(end, other.end) - Math.max(start, other.start) > 1e-8,
        )
      ) {
        throw new Error(
          'As aberturas ficariam sobrepostas na nova parede. Afaste uma delas antes de remover o vértice.',
        );
      }
      intervals.push({ start, end, segment: original.segment });
      intervalsByEdge.set(moved.segment, intervals);
    }
  }
  return parseProject(
    JSON.stringify({
      ...project,
      elements: project.elements.map((element) =>
        element.id === id ? changed : updatedDoors.get(element.id) || element,
      ),
    }),
  );
}
// A cópia mantém suas próprias portas; nunca compartilha vínculos com a sala original.
export function duplicateElement(project, id) {
  const source = project.elements.find((element) => element.id === id);
  if (!source || source.kind === 'door')
    throw new Error('Para inserir outra porta, use a ferramenta Porta na parede desejada.');
  const attachedDoors = project.elements.filter((element) => element.wallId === id);
  const parts = [source, ...attachedDoors];
  if (
    parts.some((element) => {
      const layer = project.layers.find((item) => item.id === layerFor(element.kind));
      return !layer?.visible || layer.locked;
    })
  )
    throw new Error('Mostre e desbloqueie as camadas da peça e de suas portas para duplicar.');

  const step = project.grid;
  // Procura um deslocamento válido perto das bordas, sem alterar o tamanho da planta.
  for (const [dx, dy] of [
    [step, step],
    [-step, -step],
    [step, 0],
    [-step, 0],
    [0, step],
    [0, -step],
  ]) {
    const copy = { ...moveElement(source, dx, dy), id: uid() };
    const copies = [
      copy,
      ...attachedDoors.map((door) => ({ ...door, id: uid(), wallId: copy.id })),
    ];
    try {
      const next = parseProject(
        JSON.stringify({ ...project, elements: [...project.elements, ...copies] }),
      );
      return { project: next, selectedId: copy.id };
    } catch {
      // Tenta o próximo deslocamento; a validação também impõe o limite de objetos.
    }
  }
  throw new Error(
    'Não há espaço para a cópia ou o limite de objetos foi atingido. Amplie a planta ou remova peças.',
  );
}
export function makeModule(type, x, y) {
  if (!Object.hasOwn(moduleNames, type)) throw new Error('Módulo desconhecido.');
  const room = {
    id: uid(),
    kind: 'room',
    name: moduleNames[type],
    x,
    y,
    w: 10,
    h: 8,
    floorFinish: {
      type: ['medical', 'laboratory', 'mess', 'shipCanteen'].includes(type) ? 'tiles' : 'plates',
      size: 2,
      opacity: 0.12,
    },
  };
  const equipment = presetEquipment(type, x, y, uid);
  return [
    room,
    ...equipment,
    { id: uid(), kind: 'door', wallId: room.id, segment: 2, t: 0.5, width: 1.5 },
  ];
}
// Projeta uma lista explícita de campos: um arquivo importado nunca vira HTML ou código.
export function parseProject(text) {
  if (text.length > 5_000_000) throw new Error('Projeto acima de 5 MB.');
  return normalizeProjectData(JSON.parse(text));
}
// Receives decoded JSON only. Keep file limits at the public parsing boundary.
// Inactive floors reuse validation without serializing and parsing each snapshot.
function normalizeProjectData(raw) {
  const result = newProject();
  const number = (n, min, max) => {
    if (typeof n !== 'number' || !Number.isFinite(n) || n < min || n > max)
      throw new Error('Medida inválida no projeto.');
    return n;
  };
  const string = (s, max) => {
    if (typeof s !== 'string' || s.length > max) throw new Error('Texto inválido no projeto.');
    return s;
  };
  if (raw.version !== 1 || !Array.isArray(raw.elements) || raw.elements.length > 3000)
    throw new Error('Formato de projeto não suportado (máximo de 3000 objetos).');
  result.mode = normalizeProjectMode(raw.mode);
  result.name = string(raw.name, 120);
  result.width = number(raw.width, 10, result.mode === 'colony' ? 10000 : 2000);
  result.height = number(raw.height, 10, result.mode === 'colony' ? 10000 : 2000);
  result.grid = number(raw.grid, 0.25, 50);
  result.theme = ['green', 'blue', 'print'].includes(raw.theme) ? raw.theme : 'green';
  if (!Array.isArray(raw.layers)) throw new Error('Camadas inválidas.');
  result.layers = result.layers.map((layer) => {
    const found = raw.layers.find((l) => l?.id === layer.id);
    return {
      ...layer,
      visible: found?.visible !== false,
      locked: found?.locked === true,
      opacity: number(found?.opacity ?? 1, 0.1, 1),
    };
  });
  const ids = new Set();
  result.elements = raw.elements.map((e) => {
    if (!e || !layerFor(e.kind)) throw new Error('Objeto desconhecido.');
    const id = string(e.id, 100);
    if (!id || ids.has(id)) throw new Error('Identificador repetido.');
    ids.add(id);
    const base = { id, kind: e.kind };
    for (const flag of ['hidden', 'locked']) {
      if (e[flag] !== undefined) {
        if (typeof e[flag] !== 'boolean') throw new Error('Estado de objeto inválido.');
        base[flag] = e[flag];
      }
    }
    if (e.visualLayer !== undefined) {
      if (!Object.hasOwn(visualLayers, e.visualLayer)) throw Error('Camada visual inválida.');
      base.visualLayer = e.visualLayer;
    }
    for (const flag of ['flipX', 'flipY']) {
      if (e[flag] !== undefined) {
        if (e.kind !== 'asset' || typeof e[flag] !== 'boolean')
          throw new Error('Espelhamento de objeto inválido.');
        base[flag] = e[flag];
      }
    }
    if (e.stackOrder !== undefined) {
      if (e.kind !== 'asset') throw new Error('Ordem de sobreposição inválida.');
      base.stackOrder = number(e.stackOrder, -1000000, 1000000);
    }
    if (e.connectionLabel !== undefined) {
      const label = e.connectionLabel;
      if (
        e.kind !== 'asset' ||
        e.asset !== 'stairs' ||
        !label ||
        typeof label !== 'object' ||
        (label.hidden !== undefined && typeof label.hidden !== 'boolean') ||
        (label.export !== undefined && typeof label.export !== 'boolean')
      )
        throw new Error('Legenda de conexão inválida.');
      base.connectionLabel = {
        dx: number(label.dx ?? 0, -2000, 2000),
        dy: number(label.dy ?? 0, -2000, 2000),
        hidden: label.hidden === true,
        export: label.export !== false,
      };
    }
    if (e.destinationOffsets !== undefined) {
      if (
        !e.destinationOffsets ||
        typeof e.destinationOffsets !== 'object' ||
        Array.isArray(e.destinationOffsets) ||
        Object.keys(e.destinationOffsets).length > 102
      )
        throw new Error('Posições de legendas inválidas.');
      base.destinationOffsets = Object.fromEntries(
        Object.entries(e.destinationOffsets).map(([key, value]) => {
          if (key.length > 180 || !value) throw new Error('Posição de legenda inválida.');
          return [key, { dx: number(value.dx, -2000, 2000), dy: number(value.dy, -2000, 2000) }];
        }),
      );
    }
    if (e.name !== undefined) base.name = string(e.name, 80);
    if (e.shipOwner !== undefined) base.shipOwner = string(e.shipOwner, 100);
    if (e.shipModule !== undefined) {
      if (!['polygon', 'room'].includes(e.kind)) throw Error('Estrutura de módulo naval inválida.');
      base.shipModule = string(e.shipModule, 80);
    }
    if (e.shipPort !== undefined) {
      if (e.kind !== 'door') throw Error('Encaixe naval inválido.');
      base.shipPort = string(e.shipPort, 80);
    }
    if (e.groupId !== undefined) {
      base.groupId = string(e.groupId, 100);
      if (!base.groupId.trim()) throw new Error('Identificador de grupo inválido.');
    }
    if (layerFor(e.kind) === 'structure' && e.joinWalls === true) base.joinWalls = true;
    if (e.wallLining !== undefined) {
      if (!['room','polygon','ellipse','corridor'].includes(e.kind) || !['none','technical','panels','padded','ducts','servers'].includes(e.wallLining)) throw new Error('Revestimento de parede inválido.');
      base.wallLining=e.wallLining;
    }
    if (e.floorFinish !== undefined) {
      if (!floorKinds.includes(e.kind)) throw new Error('Este objeto não possui piso.');
      base.floorFinish = normalizeFloorFinish(e.floorFinish);
      if (base.floorFinish.type === 'hive' && e.kind !== 'floorRegion')
        throw new Error('Desenhe uma região de piso para aplicar resina de colmeia.');
      if (['pool', 'lake'].includes(base.floorFinish.type) && e.kind !== 'floorRegion')
        throw new Error('Desenhe água com a ferramenta de regiões.');
    }
    if (e.walls !== undefined) {
      if (
        e.kind === 'floorRegion' ||
        layerFor(e.kind) !== 'structure' ||
        !Array.isArray(e.walls) ||
        e.walls.length > 1000
      )
        throw new Error('Trechos de parede inválidos.');
      base.walls = e.walls.map((wall) => {
        if (
          !wall ||
          !Object.hasOwn(wallTypes, wall.type) ||
          !Number.isInteger(wall.segment) ||
          wall.segment < 0
        )
          throw new Error('Tipo ou segmento de parede inválido.');
        const start = number(wall.start, 0, 1),
          end = number(wall.end, 0, 1);
        if (end <= start) throw new Error('O fim do trecho deve ser maior que o início.');
        return { segment: wall.segment, start, end, type: wall.type };
      });
      const ordered = [...base.walls].sort((a, b) => a.segment - b.segment || a.start - b.start);
      if (
        ordered.some(
          (wall, index) =>
            index > 0 &&
            ordered[index - 1].segment === wall.segment &&
            ordered[index - 1].end > wall.start,
        )
      )
        throw new Error('Trechos da mesma borda não podem se sobrepor.');
    }
    if (e.kind === 'door') {
      if (e.openingType !== undefined && !Object.hasOwn(openingNames, e.openingType))
        throw new Error('Tipo de abertura inválido.');
      return {
        ...base,
        ...(e.openingType ? { openingType: e.openingType } : {}),
        wallId: string(e.wallId, 100),
        segment: number(e.segment, 0, 10000),
        t: number(e.t, 0, 1),
        width: number(e.width, 0.25, 20),
      };
    }
    if (e.kind === 'partition') {
      if (!Array.isArray(e.points) || e.points.length !== 2)
        throw new Error('A parede precisa de duas extremidades.');
      const points = e.points.map((p) => ({
        x: number(p.x, 0, result.width),
        y: number(p.y, 0, result.height),
      }));
      if (Math.hypot(points[1].x - points[0].x, points[1].y - points[0].y) < 0.25)
        throw new Error('Parede muito curta.');
      return { ...base, points };
    }
    if (e.kind === 'dimension') {
      if (!Array.isArray(e.points) || e.points.length !== 2)
        throw new Error('A cota precisa de dois pontos.');
      const points = e.points.map((p) => ({
        x: number(p.x, 0, result.width),
        y: number(p.y, 0, result.height),
      }));
      if (Math.hypot(points[1].x - points[0].x, points[1].y - points[0].y) < 0.25)
        throw new Error('A cota precisa medir pelo menos 0,25 m.');
      if (e.mode !== undefined && !['direct', 'horizontal', 'vertical'].includes(e.mode))
        throw new Error('Tipo de cota inválido.');
      return {
        ...base,
        points,
        ...(e.mode ? { mode: e.mode } : {}),
        ...(e.offset !== undefined ? { offset: number(e.offset, -2000, 2000) } : {}),
      };
    }
    if (['vent', 'corridor', 'polygon', 'trace', 'floorRegion'].includes(e.kind)) {
      if (
        !Array.isArray(e.points) ||
        e.points.length < (['polygon', 'floorRegion'].includes(e.kind) ? 3 : 2) ||
        e.points.length > 500
      )
        throw new Error('Traçado inválido.');
      if (
        e.kind === 'vent' &&
        e.accesses !== undefined &&
        (!Array.isArray(e.accesses) ||
          e.accesses.length !== 2 ||
          e.accesses.some(
            (t) => !['auto', 'grille', 'hatch', 'ceiling', 'floor', 'open', 'cap'].includes(t),
          ))
      )
        throw new Error('Acessos de ventilação inválidos.');
      const points = e.points.map((p) => ({
        x: number(p.x, 0, result.width),
        y: number(p.y, 0, result.height),
      }));
      if (e.kind === 'vent' && e.ports !== undefined)
        base.ports = normalizeVentPorts(e.ports, points);
      if (e.kind === 'trace') {
        if (
          ![
            'pipe',
            'cable',
            'cableTray',
            'rail',
            'ledge',
            'talus',
            'cliff',
            'canyon',
            'channel',
            'gratedChannel',
            'river',
            'hazardLine',
            'walkwayLine',
            'bootTrail',
            'bloodDrag',
            'path',
            'sidewalk',
            'road',
            'fence',
            'belt',
            'rollerBelt',
            'coveredBelt',
          ].includes(e.traceType) ||
          (e.rounded !== undefined && typeof e.rounded !== 'boolean') ||
          (e.side !== undefined && ![1, -1].includes(e.side))
        )
          throw new Error('Traçado decorativo inválido.');
        base.traceType = e.traceType;
        if (
          ['bootTrail', 'fence', 'belt', 'rollerBelt', 'coveredBelt'].includes(e.traceType) &&
          e.repeatSpacing !== undefined
        )
          base.repeatSpacing = number(e.repeatSpacing, 0.25, 10);
        if (['hazardLine', 'walkwayLine'].includes(e.traceType) && e.signageColor !== undefined)
          base.signageColor = e.signageColor === 'green' ? 'green' : 'amber';
        if (isCirculation(e)) Object.assign(base, normalizeCirculation(e));
        base.rounded = e.rounded === true;
        base.side = e.side === -1 ? -1 : 1;
      }
      if (['polygon', 'floorRegion'].includes(e.kind)) validatePolygon(points);
      else validatePathSpacing(points);
      return {
        ...base,
        ...(e.kind === 'vent' && e.accesses ? { accesses: [...e.accesses] } : {}),
        ...(e.kind === 'corridor'
          ? {
              ...(e.closedStart === true ? { closedStart: true } : {}),
              ...(e.closedEnd === true ? { closedEnd: true } : {}),
            }
          : {}),
        ...(['polygon', 'floorRegion'].includes(e.kind)
          ? {}
          : { width: number(e.width, 0.25, 50) }),
        points,
      };
    }
    const overflow = result.mode === 'colony' && e.kind === 'asset';
    const position = {
      x: number(e.x, overflow ? -2000 : 0, result.width),
      y: number(e.y, overflow ? -2000 : 0, result.height),
    };
    if (e.kind === 'label') {
      if (e.align !== undefined && !['start', 'middle', 'end'].includes(e.align))
        throw new Error('Alinhamento inválido.');
      if (e.bold !== undefined && typeof e.bold !== 'boolean') throw new Error('Estilo inválido.');
      return {
        ...base,
        ...position,
        text: string(e.text, 1000),
        size: number(e.size, 0.25, 20),
        ...(e.align ? { align: e.align } : {}),
        ...(e.bold !== undefined ? { bold: e.bold } : {}),
      };
    }
    if (e.kind === 'asset' && !assetTypes.includes(e.asset))
      throw new Error('Equipamento desconhecido.');
    return {
      ...base,
      ...position,
      w: number(e.w, 0.25, 2000),
      h: number(e.h, 0.25, 2000),
      ...(e.kind === 'asset' ? { asset: e.asset, rotation: number(e.rotation, -360, 360) } : {}),
      ...(['room', 'ellipse'].includes(e.kind) && e.rotation !== undefined
        ? { rotation: number(e.rotation, -360, 360) }
        : {}),
    };
  });
  for (const e of result.elements) {
    const segments = wallSegments(e);
    if (e.walls?.some((wall) => !segments[wall.segment]))
      throw new Error('Trecho sem borda válida.');
    if (e.kind === 'door') {
      const parent = result.elements.find((wall) => wall.id === e.wallId);
      const edge = parent && wallSegments(parent)[e.segment];
      if (edge) {
        const length = Math.hypot(edge[1][0] - edge[0][0], edge[1][1] - edge[0][1]);
        const half = e.width / (2 * length);
        if (
          parent.walls?.some(
            (wall) =>
              wall.type === 'open' &&
              wall.segment === e.segment &&
              e.t + half > wall.start &&
              e.t - half < wall.end,
          )
        )
          throw new Error(
            'Há uma porta neste trecho. Remova ou reposicione a porta antes de criar a abertura livre.',
          );
      }
    }
    if (e.kind === 'door' && (!Number.isInteger(e.segment) || !doorPosition(e, result.elements)))
      throw new Error('Porta sem parede válida.');
    if (['room', 'ellipse'].includes(e.kind) && e.rotation) {
      const box = selectionBounds(e);
      if (
        box.x < -1e-8 ||
        box.y < -1e-8 ||
        box.x + box.w > result.width + 1e-8 ||
        box.y + box.h > result.height + 1e-8
      )
        throw new Error('Objeto girado ultrapassa o tamanho da planta.');
    }
    if (
      !(result.mode === 'colony' && e.kind === 'asset') &&
      e.w &&
      (e.x + e.w > result.width || e.y + e.h > result.height)
    )
      throw new Error('Objeto ultrapassa o tamanho da planta.');
  }
  if (raw.floors !== undefined) {
    if (!Array.isArray(raw.floors) || !raw.floors.length || raw.floors.length > 20)
      throw new Error('Lista de pavimentos inválida (máximo 20).');
    const floorIds = new Set();
    result.activeFloor = string(raw.activeFloor || raw.floors[0]?.id, 100);
    result.floors = raw.floors.map((floor) => {
      const id = string(floor?.id, 100);
      const name = string(floor?.name, 80).trim();
      if (!id || !name || floorIds.has(id)) throw new Error('Pavimento inválido ou repetido.');
      floorIds.add(id);
      if (id === result.activeFloor) return { id, name };
      const { floors, activeFloor, connections, ventLinks, ...base } = raw;
      const parsed = normalizeProjectData({ ...base, elements: floor.elements || [] });
      return { id, name, elements: parsed.elements };
    });
    if (raw.groundFloor !== undefined) {
      if (!floorIds.has(raw.groundFloor)) throw Error('Térreo não encontrado.');
      result.groundFloor = raw.groundFloor;
    }
    if (!floorIds.has(result.activeFloor)) throw new Error('Pavimento ativo não encontrado.');
  }
  if (raw.connections !== undefined) {
    if (!Array.isArray(raw.connections) || raw.connections.length > 3000)
      throw new Error('Conexões inválidas.');
    const linkIds = new Set();
    result.connections = raw.connections.map((link) => {
      const id = string(link?.id, 100);
      if (!id || linkIds.has(id)) throw new Error('Conexão repetida.');
      linkIds.add(id);
      const endpoint = (value) => ({
        floorId: string(value?.floorId, 100),
        elementId: string(value?.elementId, 100),
      });
      const from = endpoint(link.from),
        to = endpoint(link.to);
      if (from.floorId === to.floorId || !validEndpoint(result, from) || !validEndpoint(result, to))
        throw new Error('Conexão sem destino válido.');
      return { id, from, to };
    });
  }
  if (raw.ventLinks !== undefined) result.ventLinks = normalizeVentLinks(result, raw.ventLinks);
  return result;
}
export function validatePolygon(points) {
  const cross = (a, b, c) => (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
  const onSegment = (a, b, p) =>
    Math.abs(cross(a, b, p)) < 1e-8 &&
    p.x >= Math.min(a.x, b.x) &&
    p.x <= Math.max(a.x, b.x) &&
    p.y >= Math.min(a.y, b.y) &&
    p.y <= Math.max(a.y, b.y);
  const intersects = (a, b, c, d) =>
    (cross(a, b, c) * cross(a, b, d) < 0 && cross(c, d, a) * cross(c, d, b) < 0) ||
    onSegment(a, b, c) ||
    onSegment(a, b, d) ||
    onSegment(c, d, a) ||
    onSegment(c, d, b);
  let area = 0;
  for (let i = 0; i < points.length; i++) {
    const a = points[i],
      b = points[(i + 1) % points.length];
    if (Math.hypot(b.x - a.x, b.y - a.y) < 0.25)
      throw new Error('Cada parede da sala precisa ter pelo menos 0,25 m.');
    area += a.x * b.y - b.x * a.y;
    for (let j = i + 2; j < points.length; j++) {
      if (i === 0 && j === points.length - 1) continue;
      if (intersects(a, b, points[j], points[(j + 1) % points.length]))
        throw new Error(
          'O contorno da sala não pode cruzar ou tocar a si mesmo. Remova o último ponto e ajuste o traçado.',
        );
    }
  }
  if (Math.abs(area) < 0.125)
    throw new Error('A sala precisa fechar uma área de pelo menos 0,0625 m².');
}
export function exampleProject() {
  const elements = [];
  const types = [
    'bridge',
    'medical',
    'laboratory',
    'security',
    'quarters',
    'mess',
    'engineering',
    'cargo',
  ];
  types.forEach((type, i) => {
    const x = 4 + (i % 4) * 14,
      y = i < 4 ? 4 : 20;
    elements.push(...makeModule(type, x, y));
    elements.push({
      id: uid(),
      kind: 'label',
      x: x + 0.5,
      y: y - 0.6,
      text: moduleNames[type].toUpperCase(),
      size: 0.32,
    });
    elements.push({
      id: uid(),
      kind: 'corridor',
      width: 2,
      joinWalls: true,
      points: [
        { x: x + 5, y: y + 8 },
        { x: x + 5, y: y + 11 },
      ],
    });
  });
  elements.push({
    id: uid(),
    kind: 'corridor',
    width: 2,
    joinWalls: true,
    closedStart: true,
    closedEnd: true,
    walls: [
      { segment: 6, start: 0, end: 1, type: 'internal' },
      { segment: 7, start: 0, end: 1, type: 'internal' },
    ],
    points: [
      { x: 53, y: 15 },
      { x: 2, y: 15 },
      { x: 2, y: 31 },
      { x: 53, y: 31 },
    ],
  });
  // A service duct runs through the rear of the technical sectors, with explicit room accesses.
  elements.push({
    id: uid(),
    kind: 'vent',
    width: 0.8,
    points: [
      { x: 10, y: 7 },
      { x: 10, y: 2 },
      { x: 38, y: 2 },
      { x: 38, y: 7 },
    ],
    accesses: ['ceiling', 'ceiling'],
    destinationOffsets: { 'end-0': { dx: 0, dy: 0.5 }, 'end-1': { dx: 0, dy: 0.5 } },
    ports: [
      {
        id: uid(),
        segment: 1,
        t: 0.5,
        type: 'grille',
        side: 1,
        size: 0.7,
        connectWall: true,
        label: 'Enfermaria',
      },
    ],
  });
  elements.push({
    id: uid(),
    kind: 'label',
    x: 4,
    y: 36,
    text: 'ESTAÇÃO DE PESQUISA / DECK 01',
    size: 0.8,
  });
  elements.push({
    id: uid(),
    kind: 'label',
    x: 4,
    y: 38,
    text: '8 setores · equipamentos em escala · circulação e manutenção',
    size: 0.4,
  });
  return {
    ...newProject(),
    name: 'Estação de pesquisa · demonstração',
    width: 60,
    height: 42,
    grid: 0.5,
    elements,
  };
}

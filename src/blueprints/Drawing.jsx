import { WallLining } from './WallLining.jsx';
import { wallMaskBounds } from './wall-mask-bounds.js';
import { redundantShipDoors } from './ship-modules.js';
import { OpeningSymbol } from './OpeningSymbol.jsx';
import { isWindow } from './opening-types.js';
import { CirculationNetwork } from './CirculationNetwork.jsx';
import { isCirculation } from './circulation.js';
import { VentDestinationLabels } from './VentDestinationLabels.jsx';
import { FloorRegion } from './FloorRegion.jsx';
import { Trace } from './Trace.jsx';
import { mineCutouts } from './mine-cutouts.js';
import { RockWall } from './RockWall.jsx';
import { fenceGeometry } from './fence-geometry.js';
import { StairDestinationLabels } from './StairDestinationLabels.jsx';
import { assetOrder } from './asset-order.js';
import { Shape } from './FloorShape.jsx';
import { FloorFinish } from './FloorFinish.jsx';
import { VentilationNetwork } from './Ventilation.jsx';
import { visualLayer, visualLayers } from './visual-layers.js';
import { AssetDefinitions, DrawingAsset } from './DrawingAsset.jsx';
import { createElementSelector } from './element-selector.js';
import { Fragment, memo, useMemo, useId } from 'react';
const emptyPreview = [];
import { labelBounds } from './label-bounds.js';
import { Dimension } from './Dimension.jsx';
import { LabelText } from './LabelText.jsx';
import { objectVisible } from './objects.js';
import { shapeTransform } from './orientation.js';
import { resizeHandles } from './resize.js';
import {
  corridorCorners,
  openingGeometry,
  wallRuns,
  wallTransitions,
  sharedWallJunctions,
  partitionEndCaps,
  wallWidths,
} from './wall-geometry.js';
import { sharedWallStructures, persistentWallStructure } from './shared-walls.js';
import { doorPosition, layerFor, wallSections } from './model.js';
export const palettes = {
  green: { background: '#04120d', floor: '#102c24', ink: '#78ebae', accent: '#f1c46c' },
  blue: { background: '#071421', floor: '#102c40', ink: '#71d9f4', accent: '#f5cd7c' },
  print: { background: '#ffffff', floor: '#f1f3f4', ink: '#14252c', accent: '#555555' },
};
export const Drawing = memo(function Drawing({
  project,
  grid = false,
  gridStep = project.grid,
  selected,
  preview = emptyPreview,
  interactive = false,
  wallSelection = null,
  arcSelection = null,
  editVertices = false,
  handleRadius = 0.4,
}) {
  const assetPrefix = 'asset-' + useId().replaceAll(':', '');
  const palette = palettes[project.theme];
  const elements = useMemo(
    () => [...project.elements, ...preview].filter((element) => objectVisible(project, element)),
    [project.elements, preview],
  );
  const visible = (id) => project.layers.find((l) => l.id === id)?.visible;
  const redundantDoors = useMemo(() => redundantShipDoors({ elements }), [elements]);
  const reliefCutouts = useMemo(() => mineCutouts(elements), [elements]);
  const fences = useMemo(() => fenceGeometry(elements), [elements]);
  const opacity = (id) => project.layers.find((l) => l.id === id)?.opacity ?? 1;
  const selectWallElements = useMemo(
    () =>
      createElementSelector(
        (e) => e.kind === 'door' || (layerFor(e.kind) === 'structure' && e.kind !== 'floorRegion'),
      ),
    [],
  );
  const selectVentElements = useMemo(
    () =>
      createElementSelector((e) =>
        ['room', 'polygon', 'ellipse', 'partition', 'corridor', 'door', 'vent'].includes(e.kind),
      ),
    [],
  );
  const wallElements = selectWallElements(elements);
  const ventElements = selectVentElements(elements);
  const { structure, sharedStructure, sections, doors, openings, junctions, runs, transitions } =
    useMemo(() => {
      const structure = wallElements
        .filter((e) => layerFor(e.kind) === 'structure' && e.kind !== 'floorRegion')
        .map(persistentWallStructure);
      const sharedStructure = sharedWallStructures(structure);
      const doors = wallElements.filter((e) => e.kind === 'door');
      return {
        structure,
        sharedStructure,
        doors,
        sections: structure.flatMap((element) =>
          wallSections(element).map((wall) => ({ ...wall, id: element.id })),
        ),
        openings: new Map(
          doors.map((e) => [e.id, openingGeometry(e, wallElements, sharedStructure)]),
        ),
        junctions: sharedWallJunctions(structure),
        runs: sharedStructure.map((e) => [...partitionEndCaps(e, structure), ...wallRuns(e)]),
        transitions: structure.map(wallTransitions),
      };
    }, [wallElements]);
  const byPlane = useMemo(() => {
    const groups = new Map();
    for (const e of elements) {
      const key = visualLayer(e);
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(e);
    }
    return groups;
  }, [elements]);
  const structureById = useMemo(() => new Map(structure.map((e) => [e.id, e])), [structure]);
  const wallPlanes = useMemo(() => [...new Set(structure.map(visualLayer))], [structure]);
  const getGeometry = (e) => openings.get(e.id);
  const line = (wall) => ({ x1: wall.a[0], y1: wall.a[1], x2: wall.b[0], y2: wall.b[1] });
  const position = (e) => {
    const p = getGeometry(e);
    return p ? `translate(${p.x} ${p.y}) rotate(${p.rotation})` : '';
  };
  // Reuse SVG masks and lined walls while equipment moves or labels change.
  const masks = useMemo(
    () => (
      <defs>
        <pattern
          id="blueprint-grid"
          width={gridStep}
          height={gridStep}
          patternUnits="userSpaceOnUse"
        >
          <path
            d={`M ${gridStep} 0 H 0 V ${gridStep}`}
            fill="none"
            stroke={palette.ink}
            strokeOpacity=".16"
            strokeWidth=".045"
          />
        </pattern>
        <mask
          id="blueprint-junction-outside"
          maskUnits="userSpaceOnUse"
          x="0"
          y="0"
          width={project.width}
          height={project.height}
        >
          <rect width={project.width} height={project.height} fill="white" />
          <g color="black">
            {structure.map((element) => (
              <Shape key={element.id} element={element} />
            ))}
          </g>
        </mask>
        {structure.map((element, index) =>
          element.walls?.length ? (
            <mask
              key={element.id}
              id={'blueprint-replace-' + index}
              maskUnits="userSpaceOnUse"
              {...wallMaskBounds(element, project.width, project.height)}
            >
              <rect width={project.width} height={project.height} fill="white" />
              {wallSections(element).map((wall) => (
                <line
                  key={`${wall.segment}:${wall.start}`}
                  {...line(wall)}
                  stroke="black"
                  strokeWidth=".8"
                />
              ))}
              {corridorCorners(element).map((corner, cornerIndex) => (
                <path
                  key={`corner-${cornerIndex}`}
                  d={corner.d}
                  fill="none"
                  stroke="black"
                  strokeWidth=".8"
                />
              ))}
            </mask>
          ) : null,
        )}
        {wallPlanes.map((plane) => (
          <mask
            key={plane}
            id={'blueprint-walls-' + plane}
            maskUnits="userSpaceOnUse"
            x="0"
            y="0"
            width={project.width}
            height={project.height}
          >
            <g color="white">
              {structure.map(
                (e, index) =>
                  visualLayer(e) === plane && (
                    <g
                      key={e.id}
                      mask={e.walls?.length ? 'url(#blueprint-replace-' + index + ')' : undefined}
                    >
                      <Shape element={e} outer />
                    </g>
                  ),
              )}
            </g>
            <g color="black">
              {structure.map((e) => (
                <g key={e.id}>
                  <Shape element={e} seamOverlap />
                </g>
              ))}
            </g>
            {doors.map(
              (e) =>
                doorPosition(e, wallElements) && (
                  <rect
                    key={e.id}
                    transform={position(e)}
                    x={-e.width / 2}
                    y={-getGeometry(e).frameDepth}
                    width={e.width}
                    height={2 * getGeometry(e).frameDepth}
                    fill="black"
                  />
                ),
            )}
          </mask>
        ))}
        <mask
          id="blueprint-section-cuts"
          maskUnits="userSpaceOnUse"
          x="0"
          y="0"
          width={project.width}
          height={project.height}
        >
          <rect width={project.width} height={project.height} fill="white" />
          {sections
            .filter((wall) => wall.type === 'open')
            .map((wall) => (
              <line
                key={wall.id + ':' + wall.segment + ':' + wall.start}
                {...line(wall)}
                stroke="black"
                strokeWidth="1.2"
              />
            ))}
          {doors.map(
            (door) =>
              doorPosition(door, wallElements) && (
                <rect
                  key={door.id}
                  transform={position(door)}
                  x={-door.width / 2}
                  y={-getGeometry(door).frameDepth}
                  width={door.width}
                  height={2 * getGeometry(door).frameDepth}
                  fill="black"
                />
              ),
          )}
        </mask>
        {structure.map((element, index) =>
          element.walls?.length ? (
            <mask
              key={element.id}
              id={'blueprint-outside-' + index}
              maskUnits="userSpaceOnUse"
              {...wallMaskBounds(element, project.width, project.height)}
            >
              <rect width={project.width} height={project.height} fill="white" />
              <g color="black">
                {(element.joinWalls ? structure : [element]).map((floor) => (
                  <Shape key={floor.id} element={floor} seamOverlap={element.joinWalls} />
                ))}
              </g>
            </mask>
          ) : null,
        )}
      </defs>
    ),
    [wallElements, project.width, project.height, gridStep, palette],
  );
  const structureOpacity = opacity('structure');
  const wallArtwork = useMemo(() => {
    const planes = new Set([...wallPlanes, ...doors.map(visualLayer)]);
    return new Map(
      [...planes].map((plane) => [
        plane,
        <g data-layer="structure" opacity={structureOpacity} pointerEvents="none">
          {wallPlanes.includes(plane) && (
            <rect
              width={project.width}
              height={project.height}
              fill={palette.ink}
              mask={'url(#blueprint-walls-' + plane + ')'}
            />
          )}
          {structure
            .filter((e) => visualLayer(e) === plane && e.wallLining)
            .map((e) => (
              <WallLining
                key={e.id}
                element={e}
                elements={wallElements}
                ink={palette.ink}
                floor={palette.floor}
              />
            ))}
          <g mask="url(#blueprint-section-cuts)" fill="none" stroke={palette.ink}>
            <g mask="url(#blueprint-junction-outside)" fill={palette.ink} stroke="none">
              {junctions
                .filter((j) => plane === visualLayer(structureById.get(j.owner)))
                .map((joint, index) => (
                  <rect
                    key={index}
                    x={joint.x - joint.radius}
                    y={joint.y - joint.radius}
                    width={2 * joint.radius}
                    height={2 * joint.radius}
                  />
                ))}
            </g>
            {sharedStructure.map(
              (element, index) =>
                visualLayer(element) === plane && (
                  <g
                    key={element.id}
                    mask={
                      element.walls?.length ? 'url(#blueprint-outside-' + index + ')' : undefined
                    }
                    strokeLinejoin="round"
                    strokeLinecap="butt"
                  >
                    {transitions[index].map((joint, jointIndex) => (
                      <rect
                        key={`transition-${jointIndex}`}
                        x={joint.x - joint.radius}
                        y={joint.y - joint.radius}
                        width={2 * joint.radius}
                        height={2 * joint.radius}
                        fill={palette.ink}
                        stroke="none"
                      />
                    ))}
                    {runs[index].map((run, runIndex) => (
                      <g key={runIndex}>
                        <path
                          d={run.d}
                          strokeWidth={
                            (element.kind === 'partition' ? 1 : 2) * wallWidths[run.type]
                          }
                        />
                        {run.type === 'hull' && (
                          <>
                            <path
                              d={run.d}
                              stroke={palette.floor}
                              strokeWidth={element.kind === 'partition' ? 0.475 : 0.95}
                            />
                            <path
                              d={run.d}
                              strokeWidth={element.kind === 'partition' ? 0.14 : 0.28}
                            />
                          </>
                        )}
                        {run.type === 'rock' && (
                          <RockWall
                            run={run}
                            partition={element.kind === 'partition'}
                            floor={palette.floor}
                          />
                        )}
                        {run.type === 'glass' && (
                          <path
                            d={run.d}
                            stroke={palette.accent}
                            strokeWidth={element.kind === 'partition' ? 0.2 : 0.4}
                            strokeDasharray=".3 .2"
                          />
                        )}
                      </g>
                    ))}
                  </g>
                ),
            )}
          </g>
          {doors
            .filter((e) => visualLayer(e) === plane)
            .map((door) => {
              const geometry = getGeometry(door);
              if (!geometry) return null;
              const reach = geometry.depth / 2 + 0.03;
              return (
                <rect
                  key={`threshold-${door.id}`}
                  transform={position(door)}
                  x={-door.width / 2}
                  y={geometry.floorSide > 0 ? 0 : -reach}
                  width={door.width}
                  height={reach}
                  fill={palette.floor}
                />
              );
            })}
        </g>,
      ]),
    );
  }, [wallElements, project.width, project.height, palette, structureOpacity]);
  // Dimension handles are drawn in their own layer. Other selections only affect the overlay.
  const selectedDimension =
    interactive && elements.some((e) => e.id === selected && e.kind === 'dimension')
      ? selected
      : null;
  const artwork = useMemo(
    () => (
      <>
        <rect
          data-background="true"
          width={project.width}
          height={project.height}
          fill={palette.background}
        />
        <AssetDefinitions elements={elements} prefix={assetPrefix} floor={palette.floor} />
        {masks}
        {grid && (
          <rect
            data-editor-only="true"
            width={project.width}
            height={project.height}
            fill="url(#blueprint-grid)"
          />
        )}
        {Object.keys(visualLayers).map((plane) => {
          const items = byPlane.get(plane) || emptyPreview;
          if (!items.length && plane !== 'floor' && plane !== 'annotations') return null;
          return (
            <Fragment key={plane}>
              {visible('structure') && (
                <g data-layer="structure" opacity={opacity('structure')}>
                  <g color={palette.floor}>
                    {(plane === 'floor' ? structure : []).map((e) => (
                      <Shape key={e.id} element={e} seamOverlap />
                    ))}
                  </g>
                  {(plane === 'floor' ? structure : []).map((e) => (
                    <FloorFinish key={'finish-' + e.id} element={e} ink={palette.ink} />
                  ))}
                  {items
                    .filter((e) => e.kind === 'floorRegion')
                    .map((e) => (
                      <FloorRegion key={e.id} element={e} floor={palette.floor} ink={palette.ink} />
                    ))}
                </g>
              )}
              {interactive && (
                <g data-editor-only="true">
                  {visible('structure') &&
                    structure
                      .filter((e) =>
                        e.kind === 'partition' ? visualLayer(e) === plane : plane === 'floor',
                      )
                      .map((e) => (
                        <g key={e.id} data-object={e.id} opacity="0" color="white">
                          {e.kind === 'partition' ? (
                            <polyline
                              points={e.points.map((p) => p.x + ',' + p.y).join(' ')}
                              fill="none"
                              stroke="white"
                              strokeWidth=".8"
                            />
                          ) : (
                            <Shape element={e} />
                          )}
                        </g>
                      ))}
                  {visible('structure') &&
                    items
                      .filter((e) => e.kind === 'floorRegion')
                      .map((e) => (
                        <g key={e.id} data-object={e.id} opacity="0">
                          <Shape element={e} />
                        </g>
                      ))}
                </g>
              )}
              {visible('equipment') && (
                <g data-layer="equipment" opacity={opacity('equipment')}>
                  <CirculationNetwork elements={items} floor={palette.floor} ink={palette.ink} />
                  <g stroke={palette.ink} color={palette.ink}>
                    {items
                      .filter((e) => e.kind === 'trace' && !isCirculation(e))
                      .map((e) => (
                        <g key={e.id} data-object={e.id}>
                          <Trace
                            element={e}
                            floor={palette.floor}
                            cutouts={reliefCutouts}
                            fences={fences}
                          />
                        </g>
                      ))}
                  </g>
                  {items
                    .filter((e) => e.kind === 'asset')
                    .sort((a, b) => assetOrder(a) - assetOrder(b))
                    .map((e) => (
                      <DrawingAsset key={e.id} element={e} prefix={assetPrefix} palette={palette} />
                    ))}
                </g>
              )}
              {visible('structure') && wallArtwork.get(plane)}
              {visible('doors') && (
                <g
                  data-layer="doors"
                  opacity={opacity('doors')}
                  stroke={palette.accent}
                  fill="none"
                  strokeWidth=".12"
                >
                  {items
                    .filter((e) => e.kind === 'door' && !redundantDoors.has(e.id))
                    .map(
                      (e) =>
                        doorPosition(e, elements) && (
                          <g key={e.id} data-object={e.id} transform={position(e)}>
                            <OpeningSymbol
                              type={e.openingType}
                              width={e.width}
                              depth={getGeometry(e).frameDepth}
                              stroke={isWindow(e.openingType) ? palette.ink : palette.accent}
                            />
                            <rect
                              x={-e.width / 2}
                              y={-getGeometry(e).frameDepth}
                              width={e.width}
                              height={2 * getGeometry(e).frameDepth}
                              fill="transparent"
                              stroke="none"
                            />
                          </g>
                        ),
                    )}
                </g>
              )}
              {plane === 'annotations' && visible('equipment') && (
                <g data-layer="equipment" opacity={opacity('equipment')}>
                  <StairDestinationLabels
                    project={project}
                    elements={elements}
                    ink={palette.accent}
                    background={palette.background}
                  />
                </g>
              )}
              {items.some((e) => e.kind === 'vent') && visible('vents') && (
                <g
                  data-layer="vents"
                  opacity={opacity('vents')}
                  fill="none"
                  stroke={palette.accent}
                >
                  <VentilationNetwork
                    elements={ventElements}
                    displayedVents={items.filter((e) => e.kind === 'vent')}
                    floor={palette.floor}
                    contextual
                    width={project.width}
                    height={project.height}
                  />
                </g>
              )}
              {plane === 'annotations' && visible('vents') && (
                <g data-layer="vents" opacity={opacity('vents')}>
                  <VentDestinationLabels
                    project={project}
                    elements={elements}
                    ink={palette.accent}
                  />
                </g>
              )}
              {visible('labels') && (
                <g
                  data-layer="labels"
                  opacity={opacity('labels')}
                  fill={palette.ink}
                  fontFamily="monospace"
                >
                  {items
                    .filter((e) => e.kind === 'dimension')
                    .map((e) => (
                      <Dimension
                        key={e.id}
                        element={e}
                        editable={e.id === selectedDimension}
                        data-object={e.id}
                        color={palette.ink}
                      />
                    ))}
                  {items
                    .filter((e) => e.kind === 'label')
                    .map((e) => (
                      <LabelText key={e.id} data-object={e.id} element={e} />
                    ))}
                </g>
              )}
            </Fragment>
          );
        })}
      </>
    ),
    [project, elements, grid, masks, wallArtwork, interactive, selectedDimension, assetPrefix],
  );
  return (
    <>
      {artwork}
      {interactive && (
        <g data-editor-only="true">
          {elements
            .filter((e) => e.id === selected)
            .map((e) => {
              const p =
                e.kind === 'door' ? getGeometry(e) : e.kind === 'label' ? labelBounds(e) : e;
              if (!p) return null;
              return e.points ? (
                <polyline
                  key={e.id}
                  points={(e.kind === 'polygon' ? [...e.points, e.points[0]] : e.points)
                    .map((p) => `${p.x},${p.y}`)
                    .join(' ')}
                  fill="none"
                  stroke="#fff"
                  strokeWidth=".15"
                  strokeDasharray=".4 .3"
                  pointerEvents="none"
                />
              ) : (
                <rect
                  key={e.id}
                  transform={
                    ['room', 'ellipse', 'asset'].includes(e.kind) ? shapeTransform(e) : undefined
                  }
                  x={p.x - 0.3}
                  y={p.y - 0.3}
                  width={(p.w || 1) + 0.6}
                  height={(p.h || 1) + 0.6}
                  fill="none"
                  stroke="#fff"
                  strokeWidth=".12"
                  strokeDasharray=".4 .3"
                  pointerEvents="none"
                />
              );
            })}
        </g>
      )}
      {arcSelection &&
        visible('structure') &&
        (() => {
          const element = elements.find((item) => item.id === arcSelection.id);
          const { start, end } = arcSelection;
          if (
            element?.kind !== 'ellipse' ||
            !Number.isFinite(start) ||
            !Number.isFinite(end) ||
            start < 0 ||
            start >= 360 ||
            end <= start ||
            end > start + 360
          )
            return null;
          const at = (angle) => {
            const radians = (angle * Math.PI) / 180;
            return `${element.x + element.w / 2 + (Math.cos(radians) * element.w) / 2} ${element.y + element.h / 2 + (Math.sin(radians) * element.h) / 2}`;
          };
          const middle = (start + end) / 2;
          const arc = (angle) => `A ${element.w / 2} ${element.h / 2} 0 0 1 ${at(angle)}`;
          return (
            <path
              data-editor-only="true"
              d={`M ${at(start)} ${arc(middle)} ${arc(end)}`}
              transform={shapeTransform(element)}
              fill="none"
              stroke="#fff"
              strokeWidth=".18"
              strokeDasharray=".3 .2"
              pointerEvents="none"
            />
          );
        })()}
      {wallSelection &&
        !arcSelection &&
        visible('structure') &&
        (() => {
          const element = elements.find((e) => e.id === wallSelection.id);
          const section = element && wallSections({ ...element, walls: [wallSelection] })[0];
          return section ? (
            <line
              data-editor-only="true"
              {...line(section)}
              stroke="#fff"
              strokeWidth=".18"
              strokeDasharray=".3 .2"
              pointerEvents="none"
            />
          ) : null;
        })()}
      {interactive && editVertices && (
        <g data-editor-only="true">
          {elements
            .filter((element) => element.id === selected && element.points)
            .flatMap((element) =>
              element.points.map((point, index) => (
                <circle
                  key={`${element.id}-${index}`}
                  data-vertex={index}
                  data-object={element.id}
                  cx={point.x}
                  cy={point.y}
                  r={handleRadius}
                  fill={palette.background}
                  stroke="#fff"
                  strokeWidth={handleRadius / 4}
                  style={{ cursor: 'crosshair' }}
                >
                  <title>Vértice {index + 1}: arraste para ajustar</title>
                </circle>
              )),
            )}
        </g>
      )}
      {interactive &&
        editVertices &&
        elements
          .filter(
            (element) =>
              element.id === selected && ['room', 'ellipse', 'asset'].includes(element.kind),
          )
          .map((element) => (
            <g
              key={`handles-${element.id}`}
              data-editor-only="true"
              data-object={element.id}
              transform={shapeTransform(element)}
            >
              {resizeHandles
                .filter((handle) => {
                  if (element.kind === 'asset' || Math.min(element.w, element.h) < handleRadius * 4)
                    return handle.id === 'se';
                  if (handle.id.length === 2) return true;
                  return (
                    (['n', 's'].includes(handle.id) ? element.w : element.h) >= handleRadius * 8
                  );
                })
                .map((handle) => (
                  <rect
                    key={handle.id}
                    data-transform="resize"
                    data-resize-handle={handle.id}
                    x={element.x + element.w * handle.x - handleRadius}
                    y={element.y + element.h * handle.y - handleRadius}
                    width={handleRadius * 2}
                    height={handleRadius * 2}
                    fill={palette.accent}
                    stroke={palette.background}
                    strokeWidth=".1"
                    style={{ cursor: handle.cursor }}
                  >
                    <title>
                      {handle.label}: arraste para redimensionar. Shift nos cantos mantém a
                      proporção. Equipamentos internos mantêm suas medidas e posições.
                    </title>
                  </rect>
                ))}
              {true && (
                <g data-transform="rotate" style={{ cursor: 'pointer' }}>
                  <circle
                    cx={element.x + element.w / 2}
                    cy={element.y - handleRadius * 3}
                    r={handleRadius * 1.5}
                    fill={palette.background}
                    stroke={palette.accent}
                    strokeWidth=".1"
                  />
                  <text
                    x={element.x + element.w / 2}
                    y={element.y - handleRadius * 3}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill={palette.accent}
                    fontSize={handleRadius * 2}
                  >
                    ↻
                  </text>
                  <title>{'Arraste para girar; Shift: passos de 15°. Escape cancela.'}</title>
                </g>
              )}
            </g>
          ))}
    </>
  );
});

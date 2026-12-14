import { ModuleThumbnail, ModulePlacementPreview } from './ModulePreview.jsx';
import { shipTemplates, shipPlacement, shipPorts, shipConnections, editShipInterior, separateShipModule } from './ship-modules.js';

export function ShipModulePanel({project,selected,disabled,onPlace,onChange,onError}) {
  const element=project.elements.find(e=>e.id===selected);
  const root=project.elements.find(e=>e.id===(element?.shipOwner||selected)&&e.shipModule);
  const links=shipConnections(project);
  const linked=new Set(links.flatMap(c=>[c.from,c.to]));
  const ports=shipPorts(project);
  function change(fn){try{onChange(fn());}catch(e){onError(e.message);}}
  return <section className="blueprint-ship-library" aria-label="Módulos de naves e estações">
    <h3>Naves e estações</h3>
    <p>Kit industrial · pequeno / médio</p>
    <p className="blueprint-ship-hint">Escolha uma peça e aproxime as entradas. R gira; Escape cancela. Verde indica um encaixe alinhado. Entradas livres mantêm a porta estanque.</p>
    <div className="blueprint-ship-cards">{shipTemplates.map(module=><button key={module.selectedId} disabled={disabled} onClick={()=>onPlace(module)}>
      <ModuleThumbnail module={module}/><span>{module.name}</span>
    </button>)}</div>
    <p role="status">{project.elements.filter(e=>e.shipModule).length} módulos · {links.length} encaixes diretos · {ports.filter(p=>!linked.has(p.id)).length} entradas livres</p>
    {root&&<div className="blueprint-ship-controls">
      <strong>{root.name}</strong>
      <button disabled={disabled} onClick={()=>change(()=>editShipInterior(project,root.id,!!root.groupId))}>
        {root.groupId?'Editar interior':'Concluir edição do interior'}
      </button>
      <button disabled={disabled} onClick={()=>change(()=>separateShipModule(project,root.id))}>Separar módulo</button>
      <p className="blueprint-ship-hint">{root.groupId?'Mova e gire o conjunto pelas ferramentas de seleção.':'Peças liberadas para edição individual. Selecione a estrutura para concluir.'} Para módulos afastados, desenhe um corredor entre suas portas.</p>
    </div>}
  </section>;
}
export function ShipPlacementPreview({project,module,point,snap}) {
  const placement=shipPlacement(project,module,point.x,point.y,snap);
  return <g data-editor-only="true" pointerEvents="none">
    <ModulePlacementPreview project={project} module={module} point={placement.point} options={{rows:1,columns:1,gap:0}}/>
    {placement.target&&<circle cx={placement.target.x} cy={placement.target.y} r=".5" fill={placement.valid?'#78ebae':'#ff7373'} stroke="#04120d" strokeWidth=".12"/>}
    <text x={placement.point.x} y={placement.point.y-.7} fontSize=".65" fill={placement.valid?'#78ebae':'#ff7373'}>
      {!placement.valid?'Sem espaço para o módulo':placement.target?'Encaixe alinhado':'Posicionamento livre'}
    </text>
  </g>;
}
export function ShipPortsOverlay({project}) {
  const used=new Set(shipConnections(project).flatMap(c=>[c.from,c.to]));
  return <g data-editor-only="true" pointerEvents="none">{shipPorts(project).map(p=><circle key={p.id} cx={p.x} cy={p.y} r=".22" fill={used.has(p.id)?'#78ebae':'#f1c46c'} stroke="#04120d" strokeWidth=".08"/>)}</g>;
}

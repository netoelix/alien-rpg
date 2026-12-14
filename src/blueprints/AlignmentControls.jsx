import { useRef } from 'react';
const groups = [
  ['Alinhar pelos lados', [['left','Esquerda','Encostar as bordas esquerdas no limite esquerdo da seleção.'],['centerX','Centro','Colocar os centros na mesma linha vertical.'],['right','Direita','Encostar as bordas direitas no limite direito da seleção.']]],
  ['Alinhar pela altura', [['top','Topo','Igualar as bordas superiores ao topo da seleção.'],['centerY','Meio','Colocar os centros na mesma linha horizontal.'],['bottom','Base','Igualar as bordas inferiores à base da seleção.']]],
  ['Igualar os espaços', [['distributeX','Lado a lado','Manter as extremidades e igualar os espaços entre objetos, da esquerda para a direita.'],['distributeY','Um sobre o outro','Manter as extremidades e igualar os espaços entre objetos, de cima para baixo.']]],
];
export function AlignmentDiagram({mode}) {
  const vertical=['top','centerY','bottom','distributeY'].includes(mode);
  const distribution=mode.startsWith('distribute');
  const widths=[12,20,16];
  const anchor=['left','top'].includes(mode)?5:['right','bottom'].includes(mode)?29:17;
  return <svg width="38" height="38" viewBox="0 0 34 34" aria-hidden="true" focusable="false">
    <g transform={vertical?'translate(34 0) rotate(90)':undefined} stroke="currentColor" strokeWidth="1.4" fill="none">
      {distribution?<>
        {[3,14,25].map(x=><rect key={x} x={x} y="8" width="6" height="18" rx="1"/>)}
        <path d="M9 5H14M20 5H25M9 3V7M14 3V7M20 3V7M25 3V7"/>
      </>:<>
        <path d={`M${anchor} 2V32`} strokeDasharray="2 2"/>
        {widths.map((w,i)=><rect key={i} x={anchor===5?5:anchor===29?29-w:17-w/2} y={5+i*9} width={w} height="5" rx="1" fill="currentColor" fillOpacity=".2"/>)}
      </>}
    </g>
  </svg>;
}
export function AlignmentControls({count,disabled,onAlign}) {
  const details=useRef(null);
  return <details className="blueprint-alignment-menu" ref={details} onKeyDown={e=>{
    if(e.key==='Escape'){e.stopPropagation();details.current.open=false;details.current.querySelector('summary').focus();}
  }}>
    <summary>Alinhar e espaçar</summary>
    <div className="blueprint-alignment-panel">
      <p>Organizar {count} objetos · referência: limites da seleção</p>
      {groups.map(([heading,actions])=><fieldset key={heading} disabled={disabled}>
        <legend>{heading}</legend>
        <div className="blueprint-alignment-options">
          {actions.map(([mode,label,hint])=><button type="button" key={mode}
            disabled={mode.startsWith('distribute')&&count<3}
            aria-label={`${heading}: ${label}`} title={hint}
            onClick={()=>{onAlign(mode);details.current.open=false;}}>
            <AlignmentDiagram mode={mode}/><span>{label}</span>
          </button>)}
        </div>
      </fieldset>)}
      <small>Espaços iguais exigem 3 ou mais objetos. Ctrl+Z desfaz.</small>
    </div>
  </details>;
}

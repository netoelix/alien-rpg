export function ShipFurniture({type,w,h}) {
  const rows=Math.max(1,Math.floor(h/.6));
  return <g strokeWidth={.025} strokeLinejoin="round">
    <rect x={.02} y={.02} width={w-.04} height={h-.04} rx={.04}/>
    {type==='shipTowBase' && <g transform={`scale(${w/240} ${h/240})`} strokeWidth={2.5}>
      <path d="M48 10H192L230 48V192L192 230H48L10 192V48Z"/>
      {[0,90,180,270].map(r=><g key={r} transform={`rotate(${r} 120 120)`}>
        <path d="M20 58L64 97M58 20L97 64M78 18H162L147 51H93Z" fill="none"/>
        <circle cx="47" cy="47" r="10"/><path d="M41 47H53M47 41V53M102 28H138M106 38H134"/>
      </g>)}
      {[68,54,31].map(r=><circle key={r} cx="120" cy="120" r={r}/>)}
      <rect x="79" y="109" width="82" height="22" rx="9"/>
      <path d="M90 120H150"/>
    </g>}
    {type==='shipTensioner' && <g transform={`scale(${w/240} ${h/140})`} strokeWidth={2.5}>
      <rect x="12" y="17" width="65" height="106" rx="12"/>
      <circle cx="44" cy="70" r="24"/><circle cx="44" cy="70" r="14"/>
      <path d="M28 30H61M28 110H61M77 62H230M77 78H230"/>
      {[0,1].map(i=><g key={i} transform={`translate(0 ${i*68})`}>
        <rect x="88" y="14" width="89" height="44" rx="6"/>
        {[98,108,118,128,138,148,158,168].map(x=><path key={x} d={`M${x} 18l-5 36`}/>)}
        <rect x="189" y="11" width="33" height="49" rx="10"/>
        <circle cx="205" cy="35" r="8"/>
      </g>)}
    </g>}
    {type==='shipDockRing' && <g transform={`scale(${w/300} ${h/160})`} strokeWidth={2.5}>
      <path d="M11 12H289V32H11ZM60 32V123L80 149H220L240 123V32M78 32V116L91 133H209L222 116V32" fill="none"/>
      {[0,1].map(i=><g key={i} transform={i?'translate(300 0) scale(-1 1)':undefined}>
        <rect x="13" y="43" width="36" height="85" rx="5"/>
        <circle cx="31" cy="64" r="10"/>
        <path d="M20 88H42M20 97H42M20 106H42M49 77H78M49 91H78M85 22H142"/>
      </g>)}
      {[47,59,71,83,95].map(y=><path key={y} d={`M80 ${y}H220`}/>)}
      <path d="M135 122L150 108L165 122" fill="none"/>
    </g>}
    {type==='shipEvaStation' && <g transform={`scale(${w/200} ${h/120})`} strokeWidth={2.2}>
      <rect x="9" y="9" width="182" height="40" rx="4"/>
      <rect x="18" y="16" width="50" height="26" rx="3"/>
      <path d="M22 30H32L38 23L45 36L50 30H64M78 18H112M78 25H112M78 32H112" fill="none"/>
      {[136,168].map(x=><g key={x}><circle cx={x} cy="29" r="12"/><path d={`M${x} 30l5 -6`}/></g>)}
      <path d="M13 59H68V109H13ZM21 67H60V101H21ZM87 56V76C87 117 131 117 131 80V62M145 62V86Q145 111 174 104V70" fill="none"/>
      {[87,131,145,174].map(x=><rect key={x} x={x-5} y="54" width="10" height="17" rx="2"/>)}
    </g>}
    {type==='shipCargoHatch' && <>
      <rect x={.15} y={.15} width={w-.3} height={h-.3} rx={.08}/>
      <rect x={.3} y={.3} width={w-.6} height={h-.6} rx={.06}/>
      <path d={`M${w/2} .3V${h-.3}`} fill="none"/>
      {[.36,w/2+.08].map(x=><rect key={x} x={x} y={.4} width={w/2-.44} height={h-.8} rx={.05}/>)}
      {[.2,.4,.6,.8].flatMap(t=>[.07,w-.18].map(x=><rect key={t+'-'+x} x={x} y={h*t} width={.11} height={.2}/>))}
      {[.22,.4,.6,.78].flatMap(t=>[.2,h-.2].map(y=><path key={t+'-'+y} d={`M${w*t-.1} ${y-.05}l.2 .1`} fill="none"/>))}
      {/* Overhead lifting rail is dashed to distinguish it from the floor hatch. */}
      <path d={`M.05 ${h*.38}H${w-.05} M.05 ${h*.62}H${w-.05}`} strokeDasharray=".12 .09" fill="none"/>
      <rect x={w*.5-.22} y={h*.5-.22} width={.44} height={.44} rx={.04}/>
      <circle cx={w/2} cy={h/2} r={.11}/>
      <path d={`M${w/2} ${h/2+.11}v.18q0 .18 .15 .18q.15 0 .15-.15`} fill="none"/>
    </>}
    {type==='shipPlainDesk' && <>
      <rect x={.07} y={.07} width={w-.14} height={h-.14} rx={.05}/>
      {[.12,.88].flatMap(x=>[.16,.84].map(y=><circle key={x+'-'+y} cx={w*x} cy={h*y} r={.025}/>))}
      <path d={`M${w*.42} ${h-.07}h${w*.16}`} fill="none"/>
    </>}
    {type==='shipSuitRack' && <>
      {/* Plan of a suspended suit: backpack, shoulders, helmet crown and front visor. */}
      <path d={`M${w*.1} ${h*.12}H${w*.9} M${w*.5} ${h*.12}V${h*.24}`} fill="none"/>
      <rect x={w*.29} y={h*.2} width={w*.42} height={h*.24} rx={.04}/>
      <ellipse cx={w*.5} cy={h*.47} rx={w*.38} ry={h*.19}/>
      <ellipse cx={w*.5} cy={h*.44} rx={w*.22} ry={h*.16}/>
      <path d={`M${w*.32} ${h*.5}Q${w*.5} ${h*.62} ${w*.68} ${h*.5} M${w*.11} ${h*.76}H${w*.89} M${w*.11} ${h*.86}H${w*.89}`} fill="none"/>
      {[.15,.85].map(x=><circle key={x} cx={w*x} cy={h*.48} r={.055}/>)}
    </>}
    {type==='shipEscapePod' && <>
      <path d={`M${w*.25} ${h*.05}H${w*.75}L${w*.94} ${h*.22}V${h*.83}L${w*.75} ${h*.96}H${w*.25}L${w*.06} ${h*.83}V${h*.22}Z`}/>
      <path d={`M${w*.28} ${h*.1}H${w*.72}L${w*.86} ${h*.25}V${h*.8}L${w*.7} ${h*.9}H${w*.3}L${w*.14} ${h*.8}V${h*.25}Z`}/>
      <rect x={w*.23} y={h*.24} width={w*.54} height={h*.5} rx={w*.18}/>
      <rect x={w*.32} y={h*.28} width={w*.36} height={h*.09} rx={.04}/>
      <path d={`M${w*.3} ${h*.4}L${w*.7} ${h*.62} M${w*.7} ${h*.4}L${w*.3} ${h*.62} M${w*.3} ${h*.66}H${w*.7}`} fill="none"/>
      <circle cx={w*.5} cy={h*.51} r={.06}/>
      {[.32,.52,.72].flatMap(y=>[.09,.83].map(x=><rect key={x+'-'+y} x={w*x} y={h*y} width={w*.08} height={h*.055} rx={.01}/>))}
      {[.79,.82,.85].map(y=><path key={y} d={`M${w*.34} ${h*y}H${w*.66}`} fill="none"/>)}
      <path d={`M${w*.38} ${h*.2}V${h*.14}H${w*.62}V${h*.2}Z`} fill="none"/>
      {[.3,.7].map(x=><circle key={x} cx={w*x} cy={h*.93} r={.045}/>)}
    </>}
    {type==='shipServiceRail' && <>
      <path d={`M.03 ${h*.3}H${w-.03} M.03 ${h*.7}H${w-.03}`} fill="none"/>
      {Array.from({length:4},(_,i)=><g key={i}>
        <rect x={(i+.5)*w/4-.07} y={h*.15} width={.14} height={h*.7}/>
        <circle cx={(i+.5)*w/4} cy={h*.5} r={.035}/>
      </g>)}
    </>}
    {type==='shipFixedDesk' && <>
      <rect x={w*.08} y={h*.08} width={w*.5} height={h*.35} rx={.03}/>
      <rect x={w*.08} y={h*.57} width={w*.5} height={h*.18} rx={.02}/>
      <path d={`M${w*.65} ${h*.15}h${w*.22} M${w*.65} ${h*.27}h${w*.22} M${w*.65} ${h*.39}h${w*.22}`} fill="none"/>
      {[.08,.92].flatMap(x=>[.12,.88].map(y=><circle key={x+'-'+y} cx={w*x} cy={h*y} r={.035}/>))}
    </>}
    {type==='shipConsole' && <>
      <path d={`M${w*.18} .04V${h-.04} M${w*.85} .04V${h-.04}`} fill="none"/>
      {Array.from({length:rows},(_,i)=><g key={i} transform={`translate(0 ${i*h/rows})`}>
        <rect x={w*.25} y={.08} width={w*.46} height={h/rows*.38} rx={.03}/>
        <path d={`M${w*.28} ${h/rows*.65}H${w*.7} M${w*.28} ${h/rows*.76}H${w*.7}`} fill="none"/>
        <circle cx={w*.78} cy={h/rows*.5} r={.035}/>
      </g>)}
    </>}
    {type==='shipTechnicalLiner' && <>
      {[.24,.4,.56].map(x=><path key={x} d={`M${w*x} .04V${h-.04}`} fill="none"/>)}
      {Array.from({length:rows+1},(_,i)=><rect key={i} x={.03} y={.04+i*(h-.18)/rows} width={w-.06} height={.1}/>)}
    </>}
    {type==='shipSpine' && <>
      <path d={`M${w/2} .05V${h-.05}`} fill="none"/>
      {Array.from({length:rows},(_,i)=><path key={i} d={`M.03 ${(i+.5)*h/rows}H${w-.03}`}/>)}
    </>}
  </g>;
}

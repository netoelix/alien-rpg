import { useId } from 'react';
import { wallSegments, doorPosition } from './model.js';
import { Shape } from './FloorShape.jsx';
import { wallWidths } from './wall-geometry.js';
import { corridorOutline,insetLoop,loopPath,loopSamples,liningRayDepth } from './wall-lining-geometry.js';
import { validWallLining, wallLinings } from './wall-linings.js';

export function WallLining({element,elements,ink,floor}) {
 const id=useId().replace(/:/g,'');
 if (!validWallLining(element.kind, element.wallLining) || element.wallLining === 'none') return null;
 const profile = wallLinings[element.wallLining];
 const corridor=element.kind==="corridor";
 const edges=wallSegments(element);
 if(!edges.length)return null;
 const points=corridor?corridorOutline(element):edges.map(e=>e[0]);
 if(points.length<3)return null;
 const base=Math.max(.2,...(element.walls||[]).map(w=>wallWidths[w.type]||0));
 const depth=Math.min(base+(profile.depth ?? .32),corridor?element.width*.4:Infinity);
 if(depth<=base+.03)return null;
 const outer=insetLoop(points,base),inner=insetLoop(points,depth);
 const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
 const bounds={x:Math.min(...xs)-2,y:Math.min(...ys)-2,width:Math.max(...xs)-Math.min(...xs)+4,height:Math.max(...ys)-Math.min(...ys)+4};
 const cuts=[];
 for(const opening of elements.filter(e=>e.kind==='door')) {
  const p=doorPosition(opening,elements);if(!p)continue;
  if(opening.wallId!==element.id&&!edges.some(([a,b])=>{
   const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy),t=((p.x-a[0])*dx+(p.y-a[1])*dy)/(l*l);
   return t>=0&&t<=1&&Math.abs((p.x-a[0])*dy-(p.y-a[1])*dx)/l<.05;
  }))continue;
  const rad=p.rotation*Math.PI/180,reach=opening.width/2+.08;
  cuts.push([[p.x-Math.cos(rad)*reach,p.y-Math.sin(rad)*reach],[p.x+Math.cos(rad)*reach,p.y+Math.sin(rad)*reach]]);
 }
 for(const w of element.walls||[])if(['open','glass'].includes(w.type)&&edges[w.segment]){
  const [a,b]=edges[w.segment];cuts.push([w.start,w.end].map(t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]));
 }
 const lerp=(loop,{edge,t})=>{const a=loop[edge],b=loop[(edge+1)%loop.length];return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];};
 const style=element.wallLining;

 return <g pointerEvents="none">
  <defs>
   <clipPath id={id+'clip'}>{corridor?<path d={loopPath(points)}/>:<Shape element={element}/>}</clipPath>
   <mask id={id+'cuts'} maskUnits="userSpaceOnUse" {...bounds}>
    {corridor?<Shape element={element} paint="white"/>:<rect {...bounds} fill="white"/>}
    {corridor && element.joinWalls && elements.filter(e=>e.id!==element.id && !e.hidden && ["room","polygon","ellipse","corridor"].includes(e.kind)).map(e=><Shape key={e.id} element={e} paint="black"/>)}
    {cuts.map(([a,b],i)=><path key={i} d={'M'+a.join(' ')+'L'+b.join(' ')} stroke="black" strokeWidth={2*(depth*2+.15)} strokeLinecap="butt"/>)}
   </mask>
  </defs>
  <g clipPath={'url(#'+id+'clip)'} mask={'url(#'+id+'cuts)'} stroke={ink} fill="none" strokeWidth={.025} strokeLinejoin="round">
   <path d={loopPath(points)} stroke={floor} strokeWidth={depth*2}/>
   <path d={loopPath(points)} stroke={ink} strokeWidth={base*2}/>
   <path d={loopPath(inner)} strokeWidth={.045}/>
   <path d={loopPath(outer)} strokeWidth={.035}/>
   {(style==='technical'?[base+.08,base+.16,base+.24]:['ducts','servers'].includes(style)?[base+.06,depth-.06]:[]).map(d=><path key={d} d={loopPath(insetLoop(points,Math.min(d,depth)))} strokeWidth={style==='technical'?.045:.025}/>)}
   {profile.rails?.map(fraction=><path key={fraction}
     d={loopPath(insetLoop(points,base+(depth-base)*fraction))}
     strokeDasharray={style==='weathered'?'.45 .2 .13 .32':style==='retail'?'.72 .12':undefined}
     strokeWidth={style==='retail'?.085:.025}/>)}
   {loopSamples(points,profile.pitch).map((sample,i)=>{
    const a=lerp(outer,sample),b=lerp(inner,sample);
    return <g key={i}>
      <path d={'M'+a.join(' ')+'L'+b.join(' ')} strokeWidth={style==='padded'?.045:.035}/>
      {profile.rails && <g transform={'translate('+a.join(' ')+') rotate('+Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI+')'}>
        {style==='concrete'&&[-.1,.1].map(y=><circle key={y} cx=".15" cy={y} r=".032"/>)}
        {style==='weathered'&&<path d={i%2?'M.04 0l.1 .12-.04 .09 .16 .14':'M.26 0l-.15 -.14 .09 -.08 -.14 -.1'}/>}
        {['heavy','panoramic','retail','residential'].includes(style)&&<rect x=".01" y="-.045" width={Math.hypot(b[1]-a[1],b[0]-a[0])} height=".09" rx=".02" fill={floor}/>}
      </g>}
      {style==='servers'&&[.25,.45,.65,.8].map(t=><circle key={t} cx={a[0]+(b[0]-a[0])*t} cy={a[1]+(b[1]-a[1])*t} r={.035}/>)}
    </g>;
   })}
   {style==='padded'&&<path d={loopPath(insetLoop(points,depth-.06))} strokeWidth={.018}/>}
  </g>
  <g clipPath={'url(#'+id+'clip)'} mask={'url(#'+id+'cuts)'} stroke={ink} fill={floor} strokeWidth={.025}>
   {cuts.map(([a,b],i)=>{
    const angle=Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI;
    return [a,b].map((point,end)=><g key={i+'-'+end} transform={`translate(${point[0]} ${point[1]}) rotate(${angle})`}>
     {[-1,1].map(side=>{
      const rad=angle*Math.PI/180,direction=[-Math.sin(rad)*side,Math.cos(rad)*side];
      const endDepth=liningRayDepth(point,direction,inner),startDepth=liningRayDepth(point,direction,outer);
      if(!Number.isFinite(startDepth)||startDepth>=endDepth||!Number.isFinite(endDepth)||endDepth>depth*2+.15)return null;
      return <g key={side} transform={`scale(${end?1:-1} ${side})`}>
      <rect x=".005" y={startDepth-.015} width=".11" height={endDepth-startDepth+.03} rx={style==='padded'?.04:.012}/>
      {style==='technical'?<>
       {[.08,.16,.24].map(d=><rect key={d} x=".115" y={base+d-.035} width=".075" height=".07" rx=".018"/>)}
      </>:style==='ducts'?<path d={`M.045 ${base+.035}V${depth-.035} M.08 ${base+.035}V${depth-.035}`} fill="none"/>:
       <path d={`M.06 ${startDepth+.045}V${endDepth-.045}`} fill="none"/>}
     </g>;})}
    </g>);
   })}
  </g>
 </g>;
}

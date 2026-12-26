// Inward offsets meet at shared vertices, including concave and chamfered corners.
export function insetLoop(points, distance) {
 const area=points.reduce((s,a,i)=>{const c=points[(i+1)%points.length];return s+a[0]*c[1]-c[0]*a[1];},0);
 const side=area>=0?1:-1;
 const normals=points.map((a,i)=>{const c=points[(i+1)%points.length],l=Math.hypot(c[0]-a[0],c[1]-a[1])||1;return [-(c[1]-a[1])/l*side,(c[0]-a[0])/l*side];});
 return points.map((p,i)=>{
  const a=normals[(i+points.length-1)%points.length],c=normals[i];
  const denominator=1+a[0]*c[0]+a[1]*c[1];
  const scale=distance/Math.max(.25,denominator);
  return [p[0]+(a[0]+c[0])*scale,p[1]+(a[1]+c[1])*scale];
 });
}
export const loopPath=points=>points.map((p,i)=>(i?'L':'M')+p.join(' ')).join(' ')+'Z';
// Distance to the first contour hit along an opening's inward jamb.
export function liningRayDepth(point, direction, loop) {
 const cross=(a,b)=>a[0]*b[1]-a[1]*b[0];
 let nearest=Infinity;
 loop.forEach((a,i)=>{
  const b=loop[(i+1)%loop.length],edge=[b[0]-a[0],b[1]-a[1]],delta=[a[0]-point[0],a[1]-point[1]];
  const denominator=cross(direction,edge);
  if(Math.abs(denominator)<1e-8)return;
  const distance=cross(delta,edge)/denominator,t=cross(delta,direction)/denominator;
  if(distance>=0&&t>=-1e-8&&t<=1+1e-8)nearest=Math.min(nearest,distance);
 });
 return nearest;
}
export function loopSamples(points, spacing) {
 const lengths=points.map((p,i)=>Math.hypot(p[0]-points[(i+1)%points.length][0],p[1]-points[(i+1)%points.length][1]));
 const total=lengths.reduce((a,b)=>a+b,0),count=Math.max(1,Math.ceil(total/spacing)),out=[];
 let edge=0,start=0;
 for(let i=0;i<count;i++){
  const d=(i+.5)*total/count;
  while(edge<lengths.length-1&&start+lengths[edge]<d){start+=lengths[edge++];}
  out.push({edge,t:(d-start)/(lengths[edge]||1)});
 }
 return out;
}

// Walk both sides in perimeter order. Extend open ends past the clipping mask
// so that the return stroke never draws a bulkhead across a passage.
export function corridorOutline(element) {
  const radius = element.width / 2;
  const axis = element.points;
  const normals = axis.slice(1).map((b,i)=>{
    const a=axis[i], dx=b.x-a.x, dy=b.y-a.y, len=Math.hypot(dx,dy)||1;
    return [-dy/len,dx/len];
  });
  function side(sign) {
    const out=[];
    axis.forEach(({x,y},i)=>{
      const a=normals[i-1], b=normals[i];
      if(!a || !b){
        const [nx,ny]=a||b;
        const ext=!a ? (element.closedStart?0:-1) : (element.closedEnd?0:1);
        out.push([x+sign*radius*nx+ext*ny,y+sign*radius*ny-ext*nx]);
        return;
      }
      const turn=Math.atan2(a[0]*b[1]-a[1]*b[0],a[0]*b[0]+a[1]*b[1]);
      if(sign*turn<0){
        const count=Math.ceil(Math.abs(turn)/(Math.PI/24));
        for(let j=0;j<=count;j++){
          const theta=Math.atan2(a[1],a[0])+turn*j/count;
          out.push([x+sign*radius*Math.cos(theta),y+sign*radius*Math.sin(theta)]);
        }
      } else {
        const k=sign*radius/Math.max(.25,1+Math.cos(turn));
        out.push([x+(a[0]+b[0])*k,y+(a[1]+b[1])*k]);
      }
    });
    return out;
  }
  return [...side(1),...side(-1).reverse()];
}

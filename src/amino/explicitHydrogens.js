/**
 * Add bonded H atoms to the existing free-amino-acid heavy-atom graph.
 * 2D and 3D H coordinates are schematic placements around RDKit-derived
 * heavy-atom geometry; they are not newly minimized 3D conformers.
 * The 20 input structures represent predominant states near neutral pH.
 */
const norm=(v)=>{const len=Math.hypot(...v)||1;return v.map(x=>x/len);};
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
export function bondedHydrogenCount(atoms,bonds,i,one){
 const [symbol,charge]=atoms[i];
 const connected=bonds.filter(b=>b[0]===i||b[1]===i);
 const valence=connected.reduce((sum,b)=>sum+(b[2]===3?1.5:b[2]/2),0);
 if(symbol==='C')return Math.max(0,Math.round(4-valence));
 if(symbol==='O'||symbol==='S'||symbol==='Se')return charge<0?0:Math.max(0,Math.round(2-valence));
 if(symbol==='N'){
  // The indole and imidazole pyrrole-like nitrogens bear one [nH].
  // The other imidazole nitrogen is pyridine-like and bears no H.
  if((one==='H'&&i===3)||(one==='W'&&i===4))return 1;
  if(connected.filter(b=>b[2]===3).length>=2)return 0;
  return Math.max(0,Math.round((charge>0?4:3)-valence));
 }
 return 0;
}
export function withExplicitHydrogens(graph,one){
 const [heavy,bonds]=graph;
 const atoms=heavy.map(atom=>[...atom]);
 const allBonds=bonds.map(b=>[...b]);
 for(let i=0;i<heavy.length;i++){
  const parent=heavy[i],count=bondedHydrogenCount(heavy,bonds,i,one);
  if(!count)continue;
  const neighbors=bonds.filter(b=>b[0]===i||b[1]===i).map(b=>heavy[b[0]===i?b[1]:b[0]]);
  const v2=neighbors.map(n=>norm([n[2]-parent[2],n[3]-parent[3]]));
  let sx=-v2.reduce((s,v)=>s+v[0],0),sy=-v2.reduce((s,v)=>s+v[1],0);
  if(Math.hypot(sx,sy)<.1){sx=0;sy=1;}
  const angle=Math.atan2(sy,sx);
  const away=neighbors.map(n=>norm([n[4]-parent[4],n[5]-parent[5],n[6]-parent[6]]));
  let base=norm([0,1,0].map((_,k)=>-away.reduce((s,v)=>s+v[k],0)));
  if(away.length===0)base=[0,0,1];
  if(Math.hypot(...base)<.1)base=[0,0,1];
  let axis=Math.abs(base[2])<.8?[0,0,1]:[0,1,0];
  let perpendicular=norm(cross(base,axis));
  let other=norm(cross(base,perpendicular));
  for(let j=0;j<count;j++){
   const spread=count===1?0:count===2?(j===0?-.7:.7):(j-1)*Math.PI/3;
   const a=angle+spread;
   const xy=[parent[2]+10.2*Math.cos(a),parent[3]+10.2*Math.sin(a)];
   const spin=2*Math.PI*j/count;
   const a3=count===1?1:count===2?.7:.52;
   const b3=count===1?0:Math.sqrt(1-a3*a3);
   const point=base.map((t,k)=>t*a3+b3*(perpendicular[k]*Math.cos(spin)+other[k]*Math.sin(spin)));
   const h=[parent[4]+8.8*point[0],parent[5]+8.8*point[1],parent[6]+8.8*point[2]];
   allBonds.push([i,atoms.length,2]);
   atoms.push(['H',0,xy[0],xy[1],...h]);
  }
 }
 return [atoms,allBonds];
}

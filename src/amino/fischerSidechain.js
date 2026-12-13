import {moleculeGraphs} from './moleculeGraphs.js';
import {bondedHydrogenCount} from './explicitHydrogens.js';

// Molecular atom indices and bonds are taken from the same graphs as Topic 4.1's
// detailed 2D/3D views. The carboxylate and alpha-amino group remain in one
// fixed Fischer-style orientation; only the connected side-chain atoms move.
const CENTER={x:400,y:145};
const BACKBONE_N={x:305,y:145};
const SCALE=4.05;
const neighbors=(bonds,i)=>bonds.filter(b=>b[0]===i||b[1]===i).map(b=>b[0]===i?b[1]:b[0]);

export function identifyAminoBackbone(graph){
 const [atoms,bonds]=graph;
 const carboxyls=atoms.map((a,i)=>a[0]==='C'&&neighbors(bonds,i).filter(j=>atoms[j][0]==='O').length===2?i:null).filter(i=>i!==null);
 for(const carboxyl of carboxyls){
  for(const alpha of neighbors(bonds,carboxyl)){
   if(atoms[alpha][0]!=='C')continue;
   const amino=neighbors(bonds,alpha).find(i=>atoms[i][0]==='N'&&atoms[i][1]===1);
   if(amino!==undefined)return {alpha,amino,carboxyl};
  }
 }
 throw Error('Cannot identify the free amino-acid backbone');
}

export function atomChemicalLabel(graph,i,one){
 const [atoms,bonds]=graph,[symbol,charge]=atoms[i];
 const h=bondedHydrogenCount(atoms,bonds,i,one);
 const aromatic=bonds.some(b=>(b[0]===i||b[1]===i)&&b[2]===3);
 // Standard skeletal notation: aromatic carbon vertices are unlabelled.
 if(symbol==='C'&&aromatic)return '';
 const sub=n=>String(n).replace(/0/g,'₀').replace(/1/g,'₁').replace(/2/g,'₂').replace(/3/g,'₃').replace(/4/g,'₄');
 const label=symbol+(h===0?'':h===1?'H':'H'+sub(h));
 return label+(charge===1?'⁺':charge===-1?'⁻':charge>1?'⁺':charge< -1?'⁻':'');
}

function aromaticDoubleEdges(atoms,bonds,sideIndices,one){
 const aromatic=bonds.filter(b=>b[2]===3&&sideIndices.has(b[0])&&sideIndices.has(b[1]));
 // A valid Kekulé-style subset of aromatic bonds. Pyrrolic [nH] does
 // not receive a double bond; every other vertex receives at most one.
 const eligible=i=>!(atoms[i][0]==='N'&&bondedHydrogenCount(atoms,bonds,i,one)>0);
 const edges=aromatic.filter(([a,b])=>eligible(a)&&eligible(b));
 let best=[],chosen=[],used=new Set();
 const search=k=>{
  if(k===edges.length){if(chosen.length>best.length)best=[...chosen];return;}
  if(chosen.length+edges.length-k<=best.length)return;
  const [a,b]=edges[k];
  if(!used.has(a)&&!used.has(b)){
   used.add(a);used.add(b);chosen.push(k);
   search(k+1);
   chosen.pop();used.delete(a);used.delete(b);
  }
  search(k+1);
 };
 search(0);
 return new Set(best.map(k=>[Math.min(...edges[k].slice(0,2)),Math.max(...edges[k].slice(0,2))].join('-')));
}

export function fischerSidechain(one='A'){
 const graph=moleculeGraphs[one]||moleculeGraphs.A;
 const [atoms,bonds]=graph;
 const {alpha,amino,carboxyl}=identifyAminoBackbone(graph);
 const blocked=new Set([alpha,amino,carboxyl]);
 const root=neighbors(bonds,alpha).find(i=>!blocked.has(i));
 const selected=new Set(),queue=root===undefined?[]:[root];
 while(queue.length){
  const i=queue.shift();
  if(selected.has(i)||blocked.has(i))continue;
  selected.add(i);
  for(const j of neighbors(bonds,i))if(!selected.has(j)&&!blocked.has(j))queue.push(j);
 }
 const positions=new Map([[alpha,CENTER],[amino,BACKBONE_N]]);
 if(root!==undefined){
  const dx=atoms[root][2]-atoms[alpha][2];
  const dy=-(atoms[root][3]-atoms[alpha][3]);
  const radians=Math.PI/2-Math.atan2(dy,dx);
  const co=Math.cos(radians),si=Math.sin(radians);
  for(const i of selected){
   const x=atoms[i][2]-atoms[alpha][2],y=-(atoms[i][3]-atoms[alpha][3]);
   positions.set(i,{x:CENTER.x+SCALE*(x*co-y*si),y:CENTER.y+SCALE*(x*si+y*co)});
  }
 }
 // In proline the side chain returns to the backbone N. Keeping all four
 // non-core atoms in one loop makes the five-membered ring clear to novices.
 if(one==='P'){
  const sidePath=[root];
  while(sidePath.length<3){
   const prev=sidePath[sidePath.length-1];
   const next=neighbors(bonds,prev).find(j=>selected.has(j)&&!sidePath.includes(j));
   if(next===undefined)break;
   sidePath.push(next);
  }
  const ringPoints=[{x:422,y:215},{x:378,y:266},{x:309,y:225}];
  sidePath.forEach((i,k)=>positions.set(i,ringPoints[k]));
 }
 const allowed=new Set([alpha,...selected]);
 if(one==='P')allowed.add(amino);
 const kekule=aromaticDoubleEdges(atoms,bonds,selected,one);
 const sideBonds=bonds.filter(([a,b])=>allowed.has(a)&&allowed.has(b)&&!(a===alpha&&b===amino)&&!(a===amino&&b===alpha)).map(([from,to,order])=>{
  const key=[Math.min(from,to),Math.max(from,to)].join('-');
  return {from,to,order:order===3?(kekule.has(key)?4:2):order};
 });
 const nodes=[...selected].map(i=>({index:i,...positions.get(i),element:atoms[i][0],label:atomChemicalLabel(graph,i,one)}));
 if(root===undefined)nodes.push({index:-1,x:CENTER.x,y:214,element:'H',label:'H'});
 if(root===undefined)sideBonds.push({from:alpha,to:-1,order:2});
 positions.set(-1,{x:CENTER.x,y:214});
 return {nodes,bonds:sideBonds,positions,alpha,amino,carboxyl,root,
  proline:one==='P',glycine:one==='G'};
}

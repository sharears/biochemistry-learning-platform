import React from 'react';
import PlotExportToolbar from '../water/PlotExportToolbar.jsx';
import {aminoByLetter} from './aminoData.js';
import {fischerSidechain} from './fischerSidechain.js';

// Draw the actual bonded side-chain graph, including branches, carbonyl double
// bonds and Kekulé-style aromatic rings. Condensed C/H atom labels keep the
// first teaching view legible; the detailed structures below show every H.
function ChemicalBond({from,to,order}){
 const dx=to.x-from.x,dy=to.y-from.y,dist=Math.hypot(dx,dy)||1;
 const ox=dy/dist*3.5,oy=-dx/dist*3.5;
 const props={stroke:'#4b806b',strokeWidth:2.8,strokeLinecap:'round'};
 if(order===4)return <g>
  <line x1={from.x+ox} y1={from.y+oy} x2={to.x+ox} y2={to.y+oy} {...props}/>
  <line x1={from.x-ox} y1={from.y-oy} x2={to.x-ox} y2={to.y-oy} {...props}/>
 </g>;
 return <line x1={from.x} y1={from.y} x2={to.x} y2={to.y} {...props}/>;
}
function ChemicalAtom({node}){
 if(!node.label)return null;
 const {x,y,label,element}=node;
 const width=Math.max(28,label.length*11+10);
 const color=element==='O'?'#b34450':element==='N'?'#345aaf':element==='S'?'#aa7436':'#245f48';
 return <g>
  <rect x={x-width/2} y={y-13} width={width} height="26" rx="5" fill="#eaf6ee"/>
  <text x={x} y={y+5.5} textAnchor="middle" fontSize="17" fontWeight="750" fill={color}>{label}</text>
 </g>;
}
export default function FischerOverview({one='A'}){
 const amino=aminoByLetter[one]||aminoByLetter.A;
 const d=fischerSidechain(one);
 return <section className="aa-fischer-overview" aria-label={'Fischer projection and structural side-chain drawing of '+amino.name}>
  <div className="aa-fischer-heading">
   <span className="aa-label">START HERE · SAME BACKBONE, DIFFERENT SIDE CHAIN</span>
   <h3>Fischer projection: {amino.name}</h3>
   <p>Watch the R group change as you select different amino acids. Atoms, bonds, branching and aromatic rings are drawn from the same molecular graph used in the detailed views below.</p>
  </div>
  <div className="aa-fischer-figure">
   <svg viewBox="0 0 800 500" role="img"
    aria-label={'Fixed Fischer-style zwitterionic backbone of '+amino.name+' with the full connected two-dimensional structure of its variable side chain shown below the alpha carbon'}>
    <rect x="3" y="3" width="794" height="494" rx="15" fill="#f7fbf8" stroke="#d9e9df"/>
    <rect x="70" y="179" width="660" height="270" rx="15" fill="#eaf6ee" stroke="#a6d4b7" strokeWidth="1.4"/>
    <text x="90" y="205" fontSize="13" fontWeight="800" fill="#348669" letterSpacing=".5">VARIABLE SIDE CHAIN · CHEMICAL STRUCTURE</text>
    <g stroke="#5c9c7a" strokeWidth="3.3" strokeLinecap="round">
     <path d="M400 145 V76 M400 145 H305 M400 145 H491"/>
    </g>
    <text x="400" y="55" textAnchor="middle" fontSize="23" fontWeight="800" fill="#2a644d">COO⁻</text>
    <rect x="266" y="132" width="77" height="27" rx="5" fill="#f7fbf8"/>
    <text x="305" y="152" textAnchor="middle" fontSize="21" fontWeight="800" fill="#346f56">{d.proline?'H₂N⁺':'H₃N⁺'}</text>
    <rect x="483" y="133" width="34" height="27" rx="5" fill="#f7fbf8"/>
    <text x="500" y="153" textAnchor="middle" fontSize="22" fontWeight="800" fill="#346f56">H</text>
    <g>
     {d.bonds.map((bond,i)=><ChemicalBond key={i} from={d.positions.get(bond.from)} to={d.positions.get(bond.to)} order={bond.order}/>)}
    </g>
    <circle cx="400" cy="145" r="7" fill="#d7f0e1" stroke="#2a8961" strokeWidth="2"/>
    <text x="421" y="134" textAnchor="middle" fontSize="13" fontWeight="800" fill="#246b4a">Cα</text>
    {d.nodes.map(node=><ChemicalAtom key={node.index} node={node}/>)}
    <text x="400" y="475" textAnchor="middle" fontSize="12" fill="#728e7c">Fixed L-amino-acid Fischer scaffold · side-chain bond connectivity shown in 2D</text>
   </svg>
   <PlotExportToolbar noun="diagram" fileBase={'chapter-4-'+one+'-fischer-overview'} title={amino.name+' Fischer projection with connected side-chain chemical structure'}/>
  </div>
  <p className="aa-fischer-footnote">
   The vertical and horizontal bonds on the central Fischer scaffold indicate bonds pointing away from and toward the viewer, respectively. The R group is drawn as a flat structural formula: line corners of aromatic rings represent carbon, and carbon hydrogens within those rings are implicit. {d.glycine?'Glycine has H as its side chain and an achiral alpha carbon. ':''}{d.proline?'For proline, the side chain closes onto the backbone nitrogen to form a five-membered ring. ':''}For full atom-by-atom hydrogen visibility and 3D geometry, use the linked structures below.
  </p>
 </section>;
}

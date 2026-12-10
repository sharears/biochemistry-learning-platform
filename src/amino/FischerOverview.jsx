import React from 'react';
import PlotExportToolbar from '../water/PlotExportToolbar.jsx';
import {aminoByLetter} from './aminoData.js';

/** Condensed chemical side-chain structures at approximately neutral pH.
 * The fixed Fischer scaffold makes the R-group difference unmistakable.
 * Full atom-by-atom connectivity is immediately below in the 2D viewer.
 */
const SIDE_CHAINS={
 A:'–CH₃',R:'–(CH₂)₃–NH–C(=NH₂⁺)–NH₂',N:'–CH₂–C(=O)–NH₂',
 D:'–CH₂–COO⁻',C:'–CH₂–SH',Q:'–(CH₂)₂–C(=O)–NH₂',
 E:'–(CH₂)₂–COO⁻',G:'–H',H:'–CH₂–imidazol-4-yl',
 I:'–CH(CH₃)–CH₂–CH₃',L:'–CH₂–CH(CH₃)₂',
 K:'–(CH₂)₄–NH₃⁺',M:'–CH₂–CH₂–S–CH₃',
 F:'–CH₂–C₆H₅',P:'–(CH₂)₃–N (ring closure)',
 S:'–CH₂–OH',T:'–CH(OH)–CH₃',
 W:'–CH₂–indol-3-yl',Y:'–CH₂–C₆H₄–OH (para)',
 V:'–CH(CH₃)₂'
};
export default function FischerOverview({one='A'}){
 const a=aminoByLetter[one]||aminoByLetter.A;
 const chain=SIDE_CHAINS[one]||SIDE_CHAINS.A;
 const proline=one==='P',glycine=one==='G';
 return <section className="aa-fischer-overview" aria-label={'Fischer projection and side chain of '+a.name}>
  <div className="aa-fischer-heading">
   <span className="aa-label">START HERE · SAME BACKBONE, DIFFERENT SIDE CHAIN</span>
   <h3>Fischer projection: {a.name}</h3>
   <p>The α-amino-acid framework remains in the same orientation. Compare the highlighted side chain as you select each amino acid above.</p>
  </div>
  <div className="aa-fischer-figure">
   <svg viewBox="0 0 720 345" role="img" aria-label={'Fischer-style depiction of L-'+a.name+' with carboxylate above, amino group to the left, hydrogen to the right, and side chain '+chain+' below the alpha carbon'}>
    <rect x="3" y="3" width="714" height="339" rx="15" fill="#f7fbf8" stroke="#d9e9df"/>
    <path d="M360 65 V204 M287 132 H433" stroke="#659981" strokeWidth="3.6" strokeLinecap="round"/>
    <circle cx="360" cy="132" r="8" fill="#e0f4e9" stroke="#348963" strokeWidth="2"/>
    <text x="360" y="120" textAnchor="middle" fontSize="12" fontWeight="800" fill="#246b4a">Cα</text>
    <text x="360" y="48" textAnchor="middle" fontSize="23" fontWeight="800" fill="#2a644d">COO⁻</text>
    <text x="246" y="140" textAnchor="middle" fontSize="23" fontWeight="800" fill="#346f56">{proline?'H₂N⁺':'H₃N⁺'}</text>
    <text x="466" y="140" textAnchor="middle" fontSize="23" fontWeight="800" fill="#346f56">H</text>
    <rect x="37" y="205" width="646" height="107" rx="12" fill="#e9f5ed" stroke="#81bb96" strokeWidth="1.7"/>
    <text x="360" y="230" textAnchor="middle" fontSize="14" fontWeight="800" fill="#328365">VARIABLE SIDE CHAIN (R)</text>
    <text x="360" y="265" textAnchor="middle" fontSize={chain.length>28?17:21} fontWeight="800" fill="#205b44">{chain}</text>
    {proline&&<text x="360" y="291" textAnchor="middle" fontSize="13" fill="#54806a">The chain reconnects to the backbone N, forming a five-membered ring.</text>}
    {glycine&&<text x="360" y="291" textAnchor="middle" fontSize="13" fill="#54806a">Glycine has H as its side chain, so its α carbon is achiral.</text>}
    <text x="360" y="329" textAnchor="middle" fontSize="12" fill="#769483">Horizontal Fischer bonds project toward you; vertical bonds project away.</text>
   </svg>
   <PlotExportToolbar noun="diagram" fileBase={'chapter-4-'+one+'-fischer-overview'} title={a.name+' Fischer projection with chemical R group'}/>
  </div>
  <p className="aa-fischer-footnote">This fixed Fischer-style view depicts the common L-amino-acid configuration and typical free-amino-acid ionization near neutral pH. Glycine is achiral; proline is cyclic. Ring abbreviations are expanded in the detailed 2D and 3D structures below.</p>
 </section>;
}

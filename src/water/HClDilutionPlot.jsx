import React from 'react';
import CurveDragTarget,{dilutionPowerFromX,concentrationFromPower,dilutionPower} from './CurveDragTarget.jsx';
import PlotExportToolbar from './PlotExportToolbar.jsx';
import {strongAcidPH,KW_25C} from './waterChemistry.js';
import {PH_STOPS,phIndicatorColor} from './phIndicator.js';

/** Logarithmic HCl dilution checkpoints. Retains the old concentrations and
 * adds the extreme-dilution region where water autoionization becomes visible. */
export const HCL_DILUTION_STEPS=[
 ['.1','0.100 M'],['.01','0.010 M'],['.001','0.001 M'],
 ['.0001','0.0001 M'],['.00001','1 × 10⁻⁵ M'],['.000001','1 × 10⁻⁶ M'],
 ['.0000001','1 × 10⁻⁷ M'],['.00000001','1 × 10⁻⁸ M'],
 ['.000000001','1 × 10⁻⁹ M'],['.0000000001','1 × 10⁻¹⁰ M'],
 ['.000000000001','1 × 10⁻¹² M'],['.00000000000001','1 × 10⁻¹⁴ M'],
 ['0','Pure water (0 M added HCl)']
];
const scientific=value=>value===0?'0 M':value.toExponential(2)+' M';

export default function HClDilutionPlot({concentrationM,onConcentrationChange}){
 const left=64,top=38,width=530,height=224,pureX=635;
 const x=c=>c===0?pureX:left+Math.max(0,Math.min(14,-Math.log10(c)))*width/14;
 const y=ph=>top+(14-ph)*height/14;
 const concentrations=Array.from({length:169},(_,i)=>10**(-14*i/168));
 const corrected=concentrations.map((c,i)=>(i?'L':'M')+x(c).toFixed(2)+' '+y(strongAcidPH(c)).toFixed(2)).join(' ')+' L'+pureX+' '+y(7);
 const naive=concentrations.map((c,i)=>(i?'L':'M')+x(c).toFixed(2)+' '+y(-Math.log10(c)).toFixed(2)).join(' ');
 const ph=strongAcidPH(concentrationM), h=10**(-ph), waterContribution=KW_25C/h;
 const raw=concentrationM>0?-Math.log10(concentrationM):null;
 return <div className="wa-dilution">
  <figure className="wa-dilution-chart">
   <svg viewBox="0 0 705 339" className="bm-wide-svg" role="group" aria-label={'pH versus HCl dilution. The model including water approaches pH 7 from below. Selected HCl concentration '+scientific(concentrationM)+', calculated pH '+ph.toFixed(2)+'. The dashed simple calculation incorrectly rises above 7 at very low concentrations.'}>
    <defs><linearGradient id="wa-hcl-ph-curve" x1="0" y1={y(14)} x2="0" y2={y(0)} gradientUnits="userSpaceOnUse">
     {PH_STOPS.slice().reverse().map(([p,c])=><stop key={p} offset={(14-p)/14*100+'%'} stopColor={c}/>)}
    </linearGradient></defs>
    <rect x={left} y={top} width={pureX-left} height={224} rx="8" fill="#fff" stroke="#d9e6df"/>
    {[0,2,4,6,7,8,10,12,14].map(v=><g key={v}>
     <line x1={left} x2={pureX} y1={y(v)} y2={y(v)} stroke={v===7?'#538da0':'#e6efea'} strokeWidth={v===7?2:1} strokeDasharray={v===7?'7 5':undefined}/>
     <text x={left-13} y={y(v)+4} textAnchor="end" fontSize="13" fill="#496f5a">{v}</text>
    </g>)}
    {[0,2,4,6,8,10,12,14].map(power=><g key={power}>
     <line x1={x(10**(-power))} x2={x(10**(-power))} y1={top} y2={top+224} stroke="#edf3ef"/>
     <text x={x(10**(-power))} y="283" textAnchor="middle" fontSize="13" fill="#557963">{power===0?"1":"10⁻"+power}</text>
    </g>)}
    <path d={naive} fill="none" stroke="#c08042" strokeWidth="3" strokeDasharray="8 6" strokeLinejoin="round"/>
    <path d={corrected} fill="none" stroke="url(#wa-hcl-ph-curve)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
    <line x1={x(concentrationM)} x2={x(concentrationM)} y1={top} y2={top+224} stroke="#8056a5" strokeWidth="2" strokeDasharray="5 4"/>
    <circle cx={x(concentrationM)} cy={y(ph)} r="7" stroke="#243b37" strokeWidth="2" fill={phIndicatorColor(ph)}/>
    <CurveDragTarget left={left} right={pureX} top={top} bottom={top+height}
     value={dilutionPower(concentrationM)} min={0} max={15} step={.25}
     fromX={px=>dilutionPowerFromX(px,left,width,pureX)}
     onChange={power=>onConcentrationChange?.(concentrationFromPower(power))}
     label="Drag to select HCl concentration on dilution curve"
     valueText={scientific(concentrationM)}/>
    <text x={left} y="24" fontSize="15" fontWeight="800" fill="#386d53">pH</text>
    <text x={pureX} y="283" textAnchor="middle" fontSize="13" fill="#557963">0 M</text>
    <text x="350" y="322" textAnchor="middle" fontSize="14" fill="#436a56">HCl concentration (M) — increasing dilution →</text>
   </svg>
   <div className="wa-dilution-legend">
    <span><i className="wa-dilution-swatch corrected"/>Includes water autoionization</span>
    <span><i className="wa-dilution-swatch naive"/>−log₁₀(C) only (not valid at extreme dilution)</span>
    <span><i className="wa-dilution-swatch chosen"/>Selected concentration</span>
   </div>
   <PlotExportToolbar fileBase="chapter-2-hcl-dilution" title="HCl dilution and pH"/>
   <figcaption>Click or drag anywhere in the graph to change the selected concentration. At 25 °C in ideal, solute-free water, diluting HCl raises pH toward 7, never above it. The dashed curve neglects water's contribution and becomes incorrect near pH 7.</figcaption>
  </figure>
  <div className="wa-dilution-stats">
   <div><small>H⁺ from dissolved HCl (C)</small><strong>{scientific(concentrationM)}</strong></div>
   <div><small>H⁺ from water at equilibrium</small><strong>{scientific(waterContribution)}</strong></div>
   <div><small>Total equilibrium [H⁺]</small><strong>{scientific(h)}</strong></div>
   <div><small>Ignoring water predicts pH</small><strong>{raw===null?'Undefined at 0 M':raw.toFixed(2)}</strong></div>
  </div>
  <div className="wa-math">
   At 25 °C, K<sub>w</sub> = 1 × 10⁻¹⁴. Charge balance gives [H⁺] = C<sub>HCl</sub> + [OH⁻],
   and water equilibrium gives [H⁺][OH⁻] = K<sub>w</sub>.
   Therefore, <strong>[H⁺] = (C + √(C² + 4K<sub>w</sub>)) / 2</strong> and <strong>pH = −log₁₀[H⁺]</strong>.
  </div>
  <p className="wa-dilution-explanation">
   {concentrationM===0?'With no added HCl, pure water contributes equal H⁺ and OH⁻ concentrations (approximately 10⁻⁷ M each) and pH is 7 at 25 °C.':concentrationM<=1e-7?'At this extreme dilution, water autoionization is important. The simple −log₁₀(C) formula exaggerates the pH and can even give an impossible basic result for an acid-only solution.':'At this concentration, HCl supplies nearly all the H⁺; the familiar pH ≈ −log₁₀(C) is a good approximation.'}
  </p>
 </div>;
}

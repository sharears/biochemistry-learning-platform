import React,{useMemo,useState} from 'react';
import HClDilutionPlot from './HClDilutionPlot.jsx';
import CurveDragTarget,{dilutionPowerFromX,concentrationFromPower,dilutionPower} from './CurveDragTarget.jsx';
import PlotExportToolbar from './PlotExportToolbar.jsx';
import {DEFAULT_STEPS,calculateSolution,solutionKinds} from './solutionCalculators.js';
import {PH_STOPS,PH_GRADIENT,phChipStyle,phIndicatorColor} from './phIndicator.js';

const fmt=v=>v===0?'0 M':v.toExponential(2)+' M';
const PH_TYPES=Object.entries(solutionKinds);
const NUM_RE=/^(?:(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)$/;
function parseCustom(raw){
 const s=raw.trim();
 if(!s)return {value:null,error:null};
 if(!NUM_RE.test(s))return {value:null,error:'Enter a nonnegative number, such as 0.025 or 1e-8.'};
 const value=Number(s);
 if(!Number.isFinite(value)||value<0||value>1)return {value:null,error:'For this idealized teaching model, enter 0–1 M.'};
 return {value,error:null};
}
function PHBadge({ph,small=false,label='Calculated pH'}){
 return <span className={'wa-ph-chip'+(small?' small':'')} style={phChipStyle(ph)} aria-label={label+' '+ph.toFixed(2)}>
  <span>{label}</span><strong>{ph.toFixed(2)}</strong>
 </span>;
}
function PHGradientRange({value,onChange,min=0,max=14,step=.1,id}){
 const stops=[min,...PH_STOPS.map(([p])=>p).filter(p=>p>min&&p<max),max];
 const gradient=min===0&&max===14?PH_GRADIENT:'linear-gradient(to right,'+stops.map(p=>phIndicatorColor(p)+' '+((p-min)/(max-min)*100).toFixed(3)+'%').join(',')+')';
 return <input type="range" className="wa-ph-gradient-slider" id={id} min={min} max={max} step={step} value={value} onChange={e=>onChange(Number(e.target.value))} style={{background:gradient}}/>;
}
export {PHBadge,PHGradientRange};

function OtherDilutionPlot({kind,concentrationM,result,onConcentrationChange}){
 const label=solutionKinds[kind].title;
 const left=63,top=36,bottom=265,width=544,height=224,zeroX=644;
 const x=c=>c===0?zeroX:left+Math.max(0,Math.min(14,-Math.log10(c)))*width/14;
 const y=p=>bottom-Math.max(0,Math.min(14,p))/14*height;
 const points=useMemo(()=>Array.from({length:141},(_,i)=>{
  const c=10**(-14*i/140);
  const model=calculateSolution(kind,c);
  return {c,ph:model.ph,approx:model.approxPH};
 }),[kind]);
 const corrected=points.map((p,i)=>(i?'L':'M')+x(p.c).toFixed(2)+' '+y(p.ph).toFixed(2)).join(' ')+' L'+zeroX+' '+y(7);
 const classroom=points.map((p,i)=>(i?'L':'M')+x(p.c).toFixed(2)+' '+y(p.approx).toFixed(2)).join(' ');
 const gradientId='wa-solution-gradient';
 return <figure className="wa-dilution-chart">
  <svg viewBox="0 0 710 345" className="bm-wide-svg" role="group" aria-label={'Concentration versus pH for '+label+'. As the solution is diluted, pH approaches 7. The dotted curve shows the limiting textbook approximation. Current pH: '+result.ph.toFixed(2)}>
   <defs><linearGradient id={gradientId} x1="0" y1={y(14)} x2="0" y2={y(0)} gradientUnits="userSpaceOnUse">
    {PH_STOPS.slice().reverse().map(([p,c])=><stop key={p} offset={((14-p)/14*100).toFixed(3)+'%'} stopColor={c}/>)}
   </linearGradient></defs>
   <rect x={left} y={top} width={zeroX-left} height={bottom-top} fill="white" rx="8" stroke="#d9e7de"/>
   {[0,2,4,6,7,8,10,12,14].map(p=><g key={p}>
    <line x1={left} x2={zeroX} y1={y(p)} y2={y(p)} stroke={p===7?'#659d73':'#e9f1ea'} strokeWidth={p===7?2:1} strokeDasharray={p===7?'6 5':undefined}/>
    <text x={left-12} y={y(p)+5} textAnchor="end" fontSize="13" fill="#526d5b">{p}</text>
   </g>)}
   {[0,2,4,6,8,10,12,14].map(power=><g key={power}>
    <line x1={x(10**(-power))} x2={x(10**(-power))} y1={top} y2={bottom} stroke="#eaf2ed"/>
    <text x={x(10**(-power))} y="289" textAnchor="middle" fontSize="12" fill="#526d5b">{power===0?'1':'10⁻'+power}</text>
   </g>)}
   <path d={classroom} stroke="#bd8550" strokeWidth="3" strokeDasharray="7 7" fill="none"/>
   <path d={corrected} stroke={'url(#'+gradientId+')'} strokeWidth="4" strokeLinecap="round" fill="none"/>
   <line x1={x(concentrationM)} x2={x(concentrationM)} y1={top} y2={bottom} stroke="#445d6b" strokeWidth="2" strokeDasharray="4 5"/>
   <circle cx={x(concentrationM)} cy={y(result.ph)} r="8" fill={phIndicatorColor(result.ph)} stroke="#243b37" strokeWidth="2"/>
   <CurveDragTarget left={left} right={zeroX} top={top} bottom={bottom}
    value={dilutionPower(concentrationM)} min={0} max={15} step={.25}
    fromX={px=>dilutionPowerFromX(px,left,width,zeroX)}
    onChange={power=>onConcentrationChange(concentrationFromPower(power))}
    label={'Drag to choose '+label+' concentration on dilution curve'}
    valueText={fmt(concentrationM)}/>
   <text x={left} y="23" fontSize="15" fill="#39735a" fontWeight="800">pH</text>
   <text x={zeroX} y="289" textAnchor="middle" fontSize="12" fill="#526d5b">0 M</text>
   <text x="352" y="327" textAnchor="middle" fontSize="14" fill="#496e59">Analytical concentration (M) — increasing dilution →</text>
  </svg>
  <div className="wa-dilution-legend">
   <span><i className="wa-dilution-swatch corrected"/>Full equilibrium model (pH colored)</span>
   <span><i className="wa-dilution-swatch naive"/>Simple classroom approximation</span>
   <span><i className="wa-dilution-swatch chosen"/>Selected concentration</span>
  </div>
  <PlotExportToolbar fileBase={'chapter-2-'+kind+'-dilution'} title={label+' dilution and pH'}/>
  <figcaption>Click or drag in the graph to change the concentration; the calculator updates immediately. Assumes an ideal, isolated aqueous {label.toLowerCase()} at about 25 °C, with no other acid/base solutes. The dashed shortcut becomes unreliable as the solution gets extremely dilute{kind.startsWith('weak')?' and when ionization is not sufficiently small':''}.</figcaption>
 </figure>;
}
function CalculationDetail({kind,C,r}){
 const prefix=kind==='strong-acid'?'H⁺':kind==='strong-base'?'OH⁻':kind==='weak-acid'?'H⁺':'OH⁻';
 const base=kind.endsWith('base'),weak=kind.startsWith('weak');
 return <div className="wa-solution-math">
  <div className="wa-solution-equation">{solutionKinds[kind].equation}</div>
  {kind==='strong-acid'&&<p>At equilibrium, [H⁺] = C + [OH⁻] and K<sub>w</sub> = [H⁺][OH⁻] = 10⁻¹⁴. Solve <strong>[H⁺] = (C + √(C² + 4K<sub>w</sub>)) / 2</strong>; then pH = −log₁₀[H⁺].</p>}
  {kind==='strong-base'&&<p>At equilibrium, [OH⁻] = C + [H⁺] and K<sub>w</sub> = [H⁺][OH⁻]. Solve <strong>[OH⁻] = (C + √(C² + 4K<sub>w</sub>)) / 2</strong>; then pOH = −log₁₀[OH⁻] and pH = 14 − pOH (25 °C).</p>}
  {kind==='weak-acid'&&<p>With K<sub>a</sub> = 10<sup>−4.76</sup>, mass balance is C = [HA] + [A⁻], and charge balance is [H⁺] = [A⁻] + [OH⁻]. Solve <strong>[H⁺] = C K<sub>a</sub>/(K<sub>a</sub> + [H⁺]) + K<sub>w</sub>/[H⁺]</strong> for [H⁺]; then pH = −log₁₀[H⁺].</p>}
  {kind==='weak-base'&&<p>With K<sub>b</sub> = 10<sup>−4.75</sup> and K<sub>a</sub>(NH₄⁺) = K<sub>w</sub>/K<sub>b</sub>, mass balance is C = [NH₃] + [NH₄⁺]. Solve <strong>[OH⁻] = C[H⁺]/(K<sub>a</sub> + [H⁺]) + [H⁺]</strong> with [OH⁻] = K<sub>w</sub>/[H⁺]; then pH = −log₁₀[H⁺].</p>}
  <div className="wa-calculation-values">
   <span>Analytical concentration C = <b>{fmt(C)}</b></span>
   {weak&&<span>{base?'Kᵦ':'Kₐ'} = <b>{(base?r.Kb:r.Ka).toExponential(2)}</b></span>}
   <span>[H⁺] = <b>{fmt(r.H)}</b></span>
   <span>[OH⁻] = <b>{fmt(r.OH)}</b></span>
   <span>Calculated pH = <b>{r.ph.toFixed(4)}</b></span>
  </div>
  <p className="wa-model-note">Model limits: ideal dilute aqueous behavior, ≈25 °C, complete dissociation of the strong electrolyte, one monoprotic equilibrium for the weak species, and no CO₂, added salts, or other buffers. Real activity coefficients and temperature can change measured pH. At 1 M, ideality is especially poor.</p>
 </div>;
}
export default function PHCalculator({compactHeading=false}){
 const [kind,setKind]=useState('strong-acid');
 const [preset,setPreset]=useState('0.01');
 const [custom,setCustom]=useState('');
 const [showMath,setShowMath]=useState(false);
 const parsed=parseCustom(custom);
 const customActive=custom.trim().length>0;
 const inputError=customActive?parsed.error:null;
 const C=customActive?parsed.value:Number(preset);
 const valid= !inputError && C!==null && C!==undefined;
 const r=valid?calculateSolution(kind,C):null;
 const current=solutionKinds[kind];
 const chooseCurveConcentration=value=>setCustom(String(value));
 const nearestPreset=valid?DEFAULT_STEPS.reduce((best,[v],i)=>Math.abs(dilutionPower(Number(v))-dilutionPower(C))<Math.abs(dilutionPower(Number(DEFAULT_STEPS[best][0]))-dilutionPower(C))?i:best,0):0;
 return <div className="wa-ph-calculator" id="wa-ph-calculator">
  {!compactHeading&&<><span className="aa-label">FOUR-MODULE pH CALCULATOR</span>
  <h3>Calculate pH from concentration</h3>
  <p>Select a solution class. Enter a known analytical concentration—or choose a preset—to compare strong and weak acids and bases with water autoionization included.</p></>}
  <div className="wa-calculator-tiles" role="group" aria-label="Choose an acid or base class">
   {PH_TYPES.map(([id,item])=><button key={id} type="button" className={kind===id?'chosen':''} aria-pressed={kind===id} onClick={()=>setKind(id)}>
    <strong>{item.title}</strong><span>{item.short}</span>
   </button>)}
  </div>
  <div className="wa-calculator-inner">
   <h4>{current.compound}</h4>
   <p>{current.description}</p>
   <div className="wa-calculator-inputs">
    <label>Concentration preset
     <select value={preset} onChange={e=>{setPreset(e.target.value);setCustom('');}}>
      {DEFAULT_STEPS.map(([value,label])=><option key={value} value={value}>{label}</option>)}
     </select>
    </label>
    <label>Or enter your own concentration (M)
     <input type="text" inputMode="decimal" value={custom} placeholder="e.g., 0.025 or 1e-8" onChange={e=>setCustom(e.target.value)}
      aria-invalid={Boolean(inputError)} aria-describedby="wa-concentration-hint wa-concentration-error"/>
    </label>
   </div>
   <p id="wa-concentration-hint" className="wa-input-hint">Enter 0 to 1 M, including scientific notation (such as 2.5e-8). Selecting a preset clears the custom entry. Pure water is 0 M.</p>
   {inputError&&<p role="alert" className="wa-input-error" id="wa-concentration-error">{inputError}</p>}
   {valid&&<>
    <label className="wa-slider-label" htmlFor="wa-calculator-dilution">Explore dilution <strong>{C===0?'Pure water':fmt(C)}</strong></label>
    <input type="range" className="wa-slider" id="wa-calculator-dilution" min={0} max={DEFAULT_STEPS.length-1} step="1"
     value={nearestPreset}
     onChange={e=>{setPreset(DEFAULT_STEPS[Number(e.target.value)][0]);setCustom('');}} aria-label="Dilute the selected solution across logarithmic concentration steps"/>
    <div className="wa-range-hints"><span>More concentrated</span><span>More dilute → pure water</span></div>
    {customActive&&<p className="wa-input-hint">Custom concentration is active. The slider shows the nearest preset; move it or select a preset to snap to a checkpoint.</p>}
    <div className="wa-calculator-results">
     <PHBadge ph={r.ph}/>
     <div><small>ANALYTICAL CONCENTRATION</small><strong>{fmt(C)}</strong></div>
     <div><small>{kind==='weak-acid'?'IONIZED CH₃COO⁻':kind==='weak-base'?'IONIZED NH₄⁺':'DISSOCIATED SOLUTE'}</small>
      <strong>{r.ionizedFraction===null?'No solute':(r.ionizedFraction*100).toFixed(2)+'%'}</strong></div>
    </div>
    <details className="wa22-depth wa22-dilution"><summary>Optional: view dilution curve and detailed concentrations</summary>
    {kind==='strong-acid'?<HClDilutionPlot concentrationM={C} onConcentrationChange={chooseCurveConcentration}/>:<OtherDilutionPlot kind={kind} concentrationM={C} result={r} onConcentrationChange={chooseCurveConcentration}/>}
    {kind==='strong-acid'||kind==='strong-base'?<div className="wa-dilution-stats">
      <div><small>Strong-electrolyte {kind==='strong-acid'?'H⁺':'OH⁻'} equivalent</small><strong>{fmt(C)}</strong></div>
      <div><small>Water autoionization contribution to {kind==='strong-acid'?'[H⁺]':'[OH⁻]'}</small><strong>{fmt(r.waterIonM)}</strong></div>
     </div>:<div className="wa-dilution-stats">
      <div><small>Ionized solute concentration {kind==='weak-acid'?'[CH₃COO⁻]':'[NH₄⁺]'}</small><strong>{fmt(r.ionizedM)}</strong></div>
      <div><small>Un-ionized solute concentration</small><strong>{fmt(C-r.ionizedM)}</strong></div>
     </div>}
    </details>
    <div className="bm-insight"><strong>What does this mean?</strong><p>
     {C===0?'No solute is added, so pH is approximately 7 at 25 °C in the idealized pure-water model.':
      kind==='strong-acid'?'Fully dissociated HCl increases [H⁺], so pH is below 7. At extreme dilution, water autoionization prevents the pH from rising above 7.':
      kind==='strong-base'?'Fully dissociated NaOH increases [OH⁻], so pH is above 7. At extreme dilution, water autoionization prevents the pH from dropping below 7.':
      kind==='weak-acid'?'Acetic acid only partially dissociates. The percentage ionized depends on its pKa and the equilibrium pH; it is not 100% at all concentrations.':
      'Ammonia accepts protons from water to form NH₄⁺ and OH⁻. The protonated fraction depends on pKa(NH₄⁺) and the equilibrium pH.'}
    </p></div>
    <button type="button" className="wa-math-toggle" aria-expanded={showMath} onClick={()=>setShowMath(v=>!v)}>{showMath?'Hide':'Show'} step-by-step equilibrium calculation</button>
    {showMath&&<CalculationDetail kind={kind} C={C} r={r}/>}
   </>}
  </div>
  <p className="wa-indicator-caption">Displayed pH colors use the approximate universal indicator scale: red for acidic, green near neutral (pH 7 at 25 °C), and blue–purple for basic conditions. Actual solutions do not have these colors unless an indicator is added.</p>
 </div>;
}

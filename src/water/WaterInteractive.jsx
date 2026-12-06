import React,{useMemo,useState} from 'react';
import {
 acidPairs,acidSpecies,strongAcidPH,bufferSystems,bufferTargetRatio,
 hendersonPH,bufferPH,bufferSeries,saltBridgeExample
} from './waterChemistry.js';
import PHCalculator,{PHBadge,PHGradientRange} from './PHCalculator.jsx';
import CurveDragTarget from './CurveDragTarget.jsx';
import PlotExportToolbar from './PlotExportToolbar.jsx';
import {ActivityGuide,ActivityFrame} from '../components/ActivityGuide.jsx';
import {Topic22Overview,Topic22Activity} from './Topic22Layout.jsx';
import {BufferStockLab} from './QuantitativeActivities.jsx';
import {PolyproticSpeciesLab,AdvancedTitrationLab,PolyproticBufferLab} from './Phase2Activities.jsx';
import {phChipStyle,phIndicatorColor,PH_STOPS} from './phIndicator.js';
import './water.css';

const percent=v=>(100*v).toFixed(1)+'%';
const ratioLabel=v=>v>=.01&&v<=999?v.toFixed(2):v.toExponential(2);
const signed=v=>v>0?'+'+v.toFixed(1):v.toFixed(1);

function WaterMolecule({x,y,scale=1}){
 return <g transform={'translate('+x+' '+y+') scale('+scale+')'}>
  <path d="M0 0 L-42 34 M0 0 L42 34" fill="none" stroke="#829b9f" strokeWidth="7" strokeLinecap="round"/>
  <circle cx="0" cy="0" r="25" fill="#d96069" stroke="white" strokeWidth="2"/>
  <text x="0" y="6" fontSize="17" textAnchor="middle" fontWeight="800" fill="white">O</text>
  <circle cx="-42" cy="34" r="15" fill="#eef2f5" stroke="#7e94a3" strokeWidth="2"/>
  <circle cx="42" cy="34" r="15" fill="#eef2f5" stroke="#7e94a3" strokeWidth="2"/>
  <text x="-42" y="39" fontSize="14" textAnchor="middle" fill="#365a6c" fontWeight="800">H</text>
  <text x="42" y="39" fontSize="14" textAnchor="middle" fill="#365a6c" fontWeight="800">H</text>
 </g>;
}
function WaterExplorer(){
 const [mode,setMode]=useState('water'),[bonds,setBonds]=useState(true);
 const options=[
  ['water','Water–water H bonding'],['cation','Hydration of Na⁺'],['anion','Hydration of Cl⁻'],
  ['polar','Polar glucose-like solute'],['nonpolar','Nonpolar hydrocarbon']
 ];
 const notes={
  water:'Water oxygen is an H-bond acceptor; an O–H hydrogen can be a donor. Each molecule can participate in multiple dynamic hydrogen bonds. The dashed line indicates a possible intermolecular hydrogen bond, not a covalent bond.',
  cation:'The partially negative oxygen end of a nearby water molecule tends to face an aqueous cation. Real hydration shells contain many water molecules and fluctuate continuously.',
  anion:'Water hydrogen δ+ ends tend to orient toward an anion. Ion–dipole hydration competes with other interactions and helps stabilize dissolved ions.',
  polar:'A polyhydroxy solute can donate and accept H bonds with water, often promoting hydration. The solute shown here represents an OH-bearing surface rather than a complete glucose structure.',
  nonpolar:'A hydrocarbon-like region lacks strongly polar O–H or charged groups. Water near its surface reorganizes; reducing the exposed nonpolar area can make aggregation favorable under many conditions.'
 };
 return <section className="bm-lab wa-lab">
  <span className="aa-label">WATER AND HYDRATION EXPLORER</span><h3>Explore water’s polarity and its neighbors</h3>
  <div className="wa-controls">
   <label>Interaction to investigate
    <select value={mode} onChange={e=>setMode(e.target.value)}>{options.map(([id,label])=><option key={id} value={id}>{label}</option>)}</select>
   </label>
   <label className="wa-checkbox"><input type="checkbox" checked={bonds} onChange={e=>setBonds(e.target.checked)}/> Show proposed H-bond contacts</label>
  </div>
  <div className="bm-figure">
   <svg viewBox="0 0 640 290" className="bm-wide-svg" role="img" aria-label={options.find(o=>o[0]===mode)?.[1]+' conceptual molecular arrangement'}>
    <rect width="640" height="290" rx="13" fill="#f5faf8"/>
    {mode==='water'&&<g>
      <WaterMolecule x={205} y={92} scale={1.25}/>
      <WaterMolecule x={439} y={185} scale={1.1}/>
      {bonds&&<path d="M258 135 Q344 172 435 182" stroke="#b28338" strokeWidth="3.5" strokeDasharray="8 7" fill="none"/>}
      <text x="205" y="42" textAnchor="middle" fontSize="14" fill="#517a6d">O: δ−</text>
      <text x="151" y="207" textAnchor="middle" fontSize="14" fill="#517a6d">H: δ+</text>
      {bonds&&<text x="341" y="127" textAnchor="middle" fill="#a17536" fontSize="13">H-bond···</text>}
      <text x="320" y="266" fontSize="13" textAnchor="middle" fill="#678579">H–O–H angle ≈ 104.5° · bent polar molecule</text>
    </g>}
    {(mode==='cation'||mode==='anion')&&<g>
      <circle cx="320" cy="145" r="36" fill={mode==='cation'?'#4f8dbb':'#cf9763'} stroke="white" strokeWidth="3"/>
      <text x="320" y="152" fill="white" textAnchor="middle" fontSize="23" fontWeight="800">{mode==='cation'?'Na⁺':'Cl⁻'}</text>
      {[[162,113,0],[481,102,180],[315,255,-95]].map(([x,y,rotation],i)=><g key={i} transform={'translate('+x+' '+y+') rotate('+(mode==='cation'?rotation:rotation+180)+')'}>
       {mode==='cation'?<g>
        <line x1="0" y1="0" x2="-38" y2="-39" stroke="#81989e" strokeWidth="6"/>
        <line x1="0" y1="0" x2="-38" y2="38" stroke="#81989e" strokeWidth="6"/>
        <circle r="20" fill="#d96069"/><text x="0" y="6" textAnchor="middle" fill="white" fontSize="16" fontWeight="800">O</text>
        <circle cx="-38" cy="-39" r="12" fill="#e5ebf2" stroke="#91a2ad"/><circle cx="-38" cy="38" r="12" fill="#e5ebf2" stroke="#91a2ad"/>
       </g>:<g>
        <line x1="0" y1="0" x2="44" y2="-28" stroke="#81989e" strokeWidth="6"/><line x1="0" y1="0" x2="44" y2="28" stroke="#81989e" strokeWidth="6"/>
        <circle r="13" fill="#e5ebf2" stroke="#8499a4" strokeWidth="2"/><text x="0" y="5" fontSize="13" textAnchor="middle" fill="#4b647a" fontWeight="800">H</text>
        <circle cx="44" cy="0" r="20" fill="#d96069"/><text x="44" y="5" fontSize="16" fill="white" fontWeight="800" textAnchor="middle">O</text>
       </g>}
      </g>)}
      <text x="320" y="279" textAnchor="middle" fill="#618675" fontSize="13">Ion–dipole hydration: orient the oppositely polarized water end inward</text>
    </g>}
    {mode==='polar'&&<g>
      <rect x="218" y="104" width="202" height="81" rx="27" fill="#e4edfa" stroke="#7a9dc3" strokeWidth="2"/>
      <text x="319" y="136" textAnchor="middle" fontSize="18" fill="#3b6b97" fontWeight="800">–C–C–C–</text>
      <text x="319" y="164" textAnchor="middle" fontSize="17" fill="#3b6b97">OH · OH · OH</text>
      <WaterMolecule x={156} y={75} scale={.95}/><WaterMolecule x={489} y={205} scale={.95}/>
      {bonds&&<g stroke="#b58a4f" strokeWidth="3" strokeDasharray="7 7"><path d="M197 107 L238 125"/><path d="M421 165 L464 199"/></g>}
      <text x="320" y="264" fontSize="13" textAnchor="middle" fill="#618675">OH-bearing groups can donate or accept H bonds</text>
    </g>}
    {mode==='nonpolar'&&<g>
      <rect x="225" y="103" width="190" height="78" rx="39" fill="#eddfc9" stroke="#b19571" strokeWidth="3"/>
      <text x="320" y="150" textAnchor="middle" fontSize="22" fontWeight="800" fill="#8d6948">–CH₂–CH₃</text>
      <WaterMolecule x={170} y={38} scale={.8}/><WaterMolecule x={487} y={48} scale={.8}/><WaterMolecule x={185} y={229} scale={.8}/><WaterMolecule x={459} y={230} scale={.8}/>
      <text x="320" y="263" textAnchor="middle" fontSize="13" fill="#618675">Nonpolar surface · no direct strong water H-bond donor or acceptor</text>
    </g>}
   </svg><PlotExportToolbar noun="diagram" fileBase={'chapter-2-water-'+mode} title={options.find(x=>x[0]===mode)?.[1]+' hydration schematic'}/>
   <span className="bm-figure-caption">Conceptual diagrams, not optimized hydration geometries or quantitative hydrogen-bond populations.</span>
  </div>
  <div className="wa-stat-row"><div><small>H–O–H ANGLE</small><strong>≈104.5°</strong></div><div><small>H-BOND DONORS</small><strong>2 per H₂O</strong></div><div><small>H-BOND ACCEPTORS</small><strong>2 per H₂O</strong></div></div>
  <div className="bm-insight"><strong>Interpretation</strong><p>{notes[mode]}</p></div>
 </section>;
}

function PopulationBar({acid,base,acidName,baseName}){
 return <div className="wa-population">
  <div className="wa-population-bar" aria-label={acidName+' '+percent(acid)+', '+baseName+' '+percent(base)}>
    <div className="wa-acid-segment" style={{width:acid*100+'%'}}/>
    <div className="wa-base-segment" style={{width:base*100+'%'}}/>
  </div>
  <div className="wa-population-labels"><span><i className="wa-dot acid"/>{acidName}: {percent(acid)}</span><span><i className="wa-dot base"/>{baseName}: {percent(base)}</span></div>
 </div>;
}
function AcidBaseExplorer(){
 const [selected,setSelected]=useState('acetate'),[ph,setPH]=useState(7);
 const pair=acidPairs[selected],state=acidSpecies(ph,pair.pKa);
 return <div className="wa22-topic"><Topic22Overview/><Topic22Activity itemId="protonation">
  <div className="wa-controls"><label>Conjugate acid/base pair
    <select value={selected} onChange={e=>setSelected(e.target.value)}>{Object.entries(acidPairs).map(([k,v])=><option value={k} key={k}>{v.name}</option>)}</select>
   </label><label>pH checkpoint<button className="wa-secondary" onClick={()=>setPH(pair.pKa)} style={{...phChipStyle(pair.pKa),borderColor:'#52685a'}}>Set pH = pKa ({pair.pKa.toFixed(2)})</button></label></div>
  <div className="wa-ph-readout"><label className="wa-slider-label" htmlFor="wa-acid-ph">Solution pH</label><PHBadge ph={ph} small label="Selected pH"/></div>
  <PHGradientRange value={ph} onChange={setPH} id="wa-acid-ph"/>
  <div className="wa-range-hints"><span>Strongly acidic</span><span>Neutral (7)</span><span>Strongly basic</span></div>
  <p className="wa-indicator-caption">Approximate universal indicator colors: red indicates acidic pH, green indicates neutral pH (7 at 25 °C), and blue–purple indicates basic pH.</p>
  <div className="wa-equilibrium-diagram" aria-label="Two-state acid dissociation equilibrium">
   <div><small>Protonated form (acid)</small><strong>{pair.acid}</strong></div><span className="wa-equilibrium-arrow">⇌<small>− H⁺ / + H⁺</small></span>
   <div><small>Deprotonated form (base)</small><strong>{pair.base}</strong></div>
  </div>
  <PopulationBar acid={state.acidFraction} base={state.baseFraction} acidName={pair.acid} baseName={pair.base}/>
  <div className="bm-result-grid"><div><small>MODEL pKa</small><strong>{pair.pKa.toFixed(2)}</strong></div>
    <div><small>[BASE] / [ACID]</small><strong>{ratioLabel(state.ratio)} : 1</strong></div></div>
  <p className="wa22-subtitle" aria-live="polite">At pH {ph.toFixed(1)}, {state.predominant==='equal'?'both forms are present in equal proportions':state.predominant==='acid'?'the protonated acid form predominates':'the deprotonated conjugate base predominates'}.</p>
  <details className="wa22-depth"><summary>See the Henderson–Hasselbalch explanation</summary>
   <p>pH = pKa + log₁₀([base]/[acid]). Here, [base]/[acid] = 10<sup>({ph.toFixed(2)} − {pair.pKa.toFixed(2)})</sup> = <b>{ratioLabel(state.ratio)}</b>.</p>
   <p>At the pKa, the two forms have equal populations. Higher pH favors the deprotonated form; lower pH favors the protonated form.</p>
  </details>
  <p className="bm-disclaimer">This activity sets solution pH externally. It does not calculate the pH produced by adding an arbitrary amount of acid. To calculate pH from concentration, use the independent calculator below.</p>
 </Topic22Activity>
 <Topic22Activity itemId="calculator"><PHCalculator compactHeading/></Topic22Activity>
 <Topic22Activity itemId="polyprotic"><PolyproticSpeciesLab compactHeading/></Topic22Activity>
 </div>;
}

function TitrationCurve({options,ratio,totalM,selectedDose,selectedPH,onDoseChange}){
 const series=useMemo(()=>bufferSeries({pKa:options.pKa,totalM,ratio},89),[options.pKa,totalM,ratio]);
 const span=totalM*1000*1.2;
 const x=dose=>56+(dose+span)/(2*span)*582;
 const y=ph=>260-(Math.min(14,Math.max(0,ph))/14)*215;
 const path=series.map((p,i)=>(i?'L':'M')+x(p.addedStrongMm).toFixed(2)+' '+y(p.ph).toFixed(2)).join(' ');
 const ticks=[0,2,4,6,8,10,12,14];
 return <div className="wa-curve">
  <svg viewBox="0 0 680 316" className="bm-wide-svg" role="group" aria-label={'Buffer titration curve; selected pH '+selectedPH.toFixed(2)+' after '+selectedDose.toFixed(1)+' millimolar strong acid or base'}>
   <defs><linearGradient id="wa-titration-ph" x1="0" y1={y(14)} x2="0" y2={y(0)} gradientUnits="userSpaceOnUse">
    {PH_STOPS.slice().reverse().map(([p,c])=><stop key={p} offset={(14-p)/14*100+'%'} stopColor={c}/>)}
   </linearGradient></defs>
   <rect x="56" y="45" width="582" height="215" rx="7" fill="#fff" stroke="#d3e4d9"/>
   {ticks.map(t=><g key={t}><line x1="56" y1={y(t)} x2="638" y2={y(t)} stroke="#e6efe9" strokeWidth="1"/><text x="44" y={y(t)+4} textAnchor="end" fontSize="12" fill="#638875">{t}</text></g>)}
   <line x1={x(0)} y1="45" x2={x(0)} y2="260" stroke="#94bca6" strokeDasharray="5 5" strokeWidth="2"/>
   <path d={path} stroke="url(#wa-titration-ph)" strokeWidth="3.7" fill="none" strokeLinejoin="round" strokeLinecap="round"/>
   <line x1={x(selectedDose)} y1={y(selectedPH)} x2={x(selectedDose)} y2="260" stroke="#b27e45" strokeDasharray="5 5" strokeWidth="2.2"/>
   <circle cx={x(selectedDose)} cy={y(selectedPH)} r="7" fill={phIndicatorColor(selectedPH)} stroke="white" strokeWidth="2.5"/>
   <CurveDragTarget left={56} right={638} top={45} bottom={260}
    value={selectedDose} min={-span} max={span} step={1}
    onChange={v=>onDoseChange(Math.round(v))}
    label="Change added HCl or NaOH directly on the buffer titration plot"
    valueText={signed(selectedDose)+' mM'}/>
   <text x="55" y="28" fontSize="14" fontWeight="800" fill="#547c69">pH</text>
   <text x="56" y="277" fontSize="12" fill="#668777">−{span.toFixed(0)}</text><text x={x(0)} y="277" fontSize="12" textAnchor="middle" fill="#668777">0</text>
   <text x="638" y="277" fontSize="12" textAnchor="end" fill="#668777">+{span.toFixed(0)}</text>
   <text x="346" y="301" textAnchor="middle" fontSize="13" fill="#5b7e6b">Added HCl (−) or NaOH (+), mM · fixed volume</text>
  </svg>
  <PlotExportToolbar fileBase="chapter-2-buffer-titration" title={options.name+' buffer titration'}/>
  <p className="wa-plot-drag-hint">Click or drag the graph to change the acid/base dose; the pH updates with the slider.</p>
 </div>;
}
function BufferExplorer(){
 const [buffer,setBuffer]=useState('phosphate'),[totalMm,setTotalMm]=useState(50),[ratio,setRatio]=useState(1),[dose,setDose]=useState(0),[target,setTarget]=useState(7.4);
 const p=bufferSystems[buffer],totalM=totalMm/1000;
 const currentPH=bufferPH({pKa:p.pKa,totalM,ratio,addedStrongMm:dose});
 const initialPH=bufferPH({pKa:p.pKa,totalM,ratio,addedStrongMm:0});
 const idealPH=hendersonPH(p.pKa,ratio),recommended=bufferTargetRatio(target,p.pKa);
 const maxDose=totalMm*1.2;
 const inRange=Math.abs(target-p.pKa)<=1;
 const setTargetRatio=()=>{setRatio(Math.min(10,Math.max(.1,Number(recommended.toFixed(3)))));setDose(0);};
 const guide=[
  {id:'response',title:'Change the buffer composition and challenge it',description:'Set buffer ratio, then add HCl or NaOH and inspect the titration curve.'},
  {id:'stock',title:'Prepare a buffer from stock solutions',description:'Calculate stock volumes and predict the effect of adding real volumes of acid or base.'},
  {id:'titration',title:'Titrate a triprotic acid',description:'Add NaOH to phosphate or citrate and inspect the three-dissociation titration curve.'},
  {id:'polybuffer',title:'Prepare a polyprotic buffer',description:'Use full triprotic equilibrium to plan a buffer and challenge its pH.'}
 ];
 return <div className="ag-topic"><ActivityGuide activities={guide}/>
 <ActivityFrame index={1} total={4} title={guide[0].title} description={guide[0].description}>
 <section className="bm-lab wa-lab">
  <span className="aa-label">BUFFER PREPARATION AND TITRATION SIMULATOR</span><h3>Prepare a buffer, then challenge its pH</h3>
  <p>Select a conjugate pair, prepare a total concentration, set its base:acid ratio, and add a known amount of strong acid or base. Observe how total buffer capacity alters the pH response.</p>
  <div className="wa-controls wa-double"><label>Buffer system
   <select value={buffer} onChange={e=>{setBuffer(e.target.value);setDose(0);}}>{Object.entries(bufferSystems).map(([k,v])=><option key={k} value={k}>{v.name}</option>)}</select>
  </label><label>Total analytical buffer concentration
   <select value={totalMm} onChange={e=>{setTotalMm(Number(e.target.value));setDose(0);}}>{[10,25,50,100,200].map(v=><option key={v} value={v}>{v} mM</option>)}</select>
  </label></div>
  <div className="wa-controls"><label>Target pH for preparation
   <input type="number" min="2" max="12" step=".1" value={target} onChange={e=>{const v=Number(e.target.value);if(e.target.value!==''&&Number.isFinite(v))setTarget(Math.min(12,Math.max(2,v)));}}/>
  </label><div className="wa-target"><span>Required [base]/[acid] ≈ <strong>{ratioLabel(recommended)} : 1</strong></span>
   <button className="wa-secondary" onClick={setTargetRatio}>Use ratio for target pH</button>
  </div></div>
  <div className="wa-ph-target-preview"><PHBadge ph={target} small label="Target pH"/></div>
  {!inRange&&<p className="wa-warning">This target is more than one pH unit from the selected buffer pKa; choose a better-matched buffer for substantial capacity. The ratio control is limited to 0.1–10.</p>}
  <label className="wa-slider-label" htmlFor="wa-buffer-ratio">Base : acid concentration ratio <strong>{ratio.toFixed(2)} : 1</strong></label>
  <input type="range" id="wa-buffer-ratio" className="wa-slider" min=".1" max="10" step=".05" value={ratio} onChange={e=>{setRatio(Number(e.target.value));setDose(0);}}/>
  <div className="wa-range-hints"><span>More conjugate acid</span><span>1 : 1 at pKa</span><span>More conjugate base</span></div>
  <div className="wa-equilibrium-diagram"><div><small>Conjugate acid</small><strong>{p.acid}</strong></div><span className="wa-equilibrium-arrow">⇌<small>H⁺</small></span><div><small>Conjugate base</small><strong>{p.base}</strong></div></div>
  <div className="bm-result-grid wa-three">
   <div><small>BASELINE pH · BEFORE ADDITION</small><strong className="wa-color-number" style={phChipStyle(initialPH)}>{initialPH.toFixed(2)}</strong></div>
   <div><small>IDEAL H–H pH</small><strong className="wa-color-number" style={phChipStyle(idealPH)}>{idealPH.toFixed(2)}</strong></div>
   <div><small>SELECTED pKa</small><strong>{p.pKa.toFixed(2)}</strong></div>
  </div>
  <label className="wa-slider-label" htmlFor="wa-buffer-dose">Add strong acid (− HCl) or base (+ NaOH) <strong>{signed(dose)} mM</strong></label>
  <input className="wa-slider" type="range" id="wa-buffer-dose" min={-maxDose} max={maxDose} step="1" value={dose} onChange={e=>setDose(Number(e.target.value))}/>
  <div className="wa-range-hints"><span>HCl added</span><button type="button" onClick={()=>setDose(0)} className="wa-small-reset">Reset addition to 0</button><span>NaOH added</span></div>
  <div className="wa-buffer-outcome"><div><small>pH AFTER ADDITION</small><strong className="wa-color-number" style={phChipStyle(currentPH)}>{currentPH.toFixed(2)}</strong></div>
   <div><small>CHANGE FROM BASELINE</small><strong>{currentPH-initialPH>=0?'+':''}{(currentPH-initialPH).toFixed(2)} pH units</strong></div></div>
  <p className="wa-indicator-caption">Curve and pH readout colors follow the approximate universal indicator scale; these are reference colors, not the observed color of a solution without indicator.</p>
  <TitrationCurve options={p} ratio={ratio} totalM={totalM} selectedDose={dose} selectedPH={currentPH} onDoseChange={setDose}/>
  <div className="bm-insight"><strong>Why is the pH changing?</strong><p>
   {dose<0?'Added H⁺ consumes available conjugate base and increases conjugate acid.':dose>0?'Added OH⁻ consumes available conjugate acid and increases conjugate base.':'No strong acid or base is added, so the initial acid/base ratio determines the pH.'}
   {' '}The fixed-volume model solves equilibrium plus mass and charge balance (including water autoionization). It continues through buffer exhaustion; simply extending the Henderson–Hasselbalch approximation past exhaustion would be misleading. {p.description}
  </p></div>
  <details className="wa-method"><summary>How are these values calculated?</summary>
    <p>First prepare total buffer C = {totalMm} mM with base fraction r/(1+r), where r = {ratio.toFixed(2)}. Initial [base] ≈ {(totalMm*ratio/(1+ratio)).toFixed(2)} mM; initial [acid] ≈ {(totalMm/(1+ratio)).toFixed(2)} mM.</p>
    <p>Henderson–Hasselbalch predicts pH ≈ pKa + log₁₀(r) = {p.pKa.toFixed(2)} + log₁₀({ratio.toFixed(2)}) = {idealPH.toFixed(2)}. After addition, a monotone charge-balance equation is solved for pH using the same pKa, the total analytical buffer concentration, the counterion equivalents, and K<sub>w</sub> = 10⁻¹⁴.</p>
    <p>Counterion bookkeeping treats the selected pair as an isolated effective two-state system. This is not a full multi-pKa phosphate or ionic-activity model; actual mixing changes volume and activity coefficients, and HEPES pKa depends on temperature.</p>
  </details>
  <p className="bm-disclaimer">Idealized closed, fixed-volume aqueous buffer model at approximately 25 °C. “Add 5 mM” means an analytical final concentration increment, not a literal volume of concentrated stock. Bicarbonate/CO₂ in blood is an open, physiologically regulated system and is deliberately not represented by this isolated-pair simulator.</p>
 </section></ActivityFrame>
 <ActivityFrame index={2} total={4} title={guide[1].title} description={guide[1].description}><BufferStockLab/></ActivityFrame>
 <ActivityFrame index={3} total={4} title={guide[2].title} description={guide[2].description}><AdvancedTitrationLab/></ActivityFrame>
 <ActivityFrame index={4} total={4} title={guide[3].title} description={guide[3].description}><PolyproticBufferLab/></ActivityFrame>
 </div>;
}

const interactionTypes={
 hydrogen:{name:'Hydrogen bond',heading:'Donor–H···acceptor',note:'An H attached to an electronegative donor can align with a lone-pair acceptor. Directionality and competition with solvent influence stabilization.'},
 ionic:{name:'Ionic / salt bridge',heading:'HisH⁺···Glu⁻',note:'A charged imidazolium group may contact a carboxylate; whether the contact is populated depends on protonation, geometry, solvent and salt.'},
 dipole:{name:'Ion–dipole',heading:'Na⁺···Oδ−–Hδ⁺',note:'Water’s permanent dipole is oriented by a nearby ion. It is a noncovalent hydration interaction, not a new covalent bond.'},
 vdw:{name:'Van der Waals contacts',heading:'Atomic packing',note:'London dispersion favors favorable close contacts, while short-range repulsion opposes overlap. Many weak contacts can contribute collectively.'},
 hydrophobic:{name:'Hydrophobic association',heading:'Nonpolar surfaces in water',note:'Clustering nonpolar surfaces can reduce unfavorable exposed area through solvent-mediated free energy; this is not a universal pairwise “hydrophobic bond.”'}
};
function InteractionSketch({type}){
 return <svg viewBox="0 0 640 240" className="bm-wide-svg" role="img" aria-label={interactionTypes[type].name+' conceptual diagram'}>
  <rect width="640" height="240" rx="13" fill="#f7fbf8"/>
  {type==='hydrogen'&&<g>
   <circle cx="155" cy="110" r="36" fill="#5c9bcb"/><text x="155" y="118" textAnchor="middle" fill="white" fontSize="24" fontWeight="800">N</text>
   <path d="M192 110 L266 110" stroke="#617e83" strokeWidth="8"/>
   <circle cx="278" cy="110" r="20" fill="#e6eff6" stroke="#78929b" strokeWidth="3"/><text x="278" y="117" textAnchor="middle" fontSize="21" fill="#487084">H</text>
   <path d="M302 110 L424 110" stroke="#b78542" strokeWidth="4" strokeDasharray="10 8"/>
   <circle cx="461" cy="110" r="34" fill="#d96d72"/><text x="461" y="118" fontSize="24" fontWeight="800" textAnchor="middle" fill="white">O</text>
   <text x="365" y="82" textAnchor="middle" fontSize="15" fill="#9c6d37">H-bond</text>
   <text x="318" y="209" textAnchor="middle" fill="#638372" fontSize="14">X–H donor · acceptor with lone pair</text>
  </g>}
  {type==='ionic'&&<g>
   <circle cx="190" cy="118" r="56" fill="#5c90bb"/><text x="190" y="126" textAnchor="middle" fontSize="26" fill="white" fontWeight="750">HisH⁺</text>
   <circle cx="455" cy="118" r="56" fill="#d18b8d"/><text x="455" y="126" textAnchor="middle" fontSize="24" fill="white" fontWeight="750">Glu⁻</text>
   <path d="M250 118 L396 118" stroke="#a57f56" strokeWidth="4" strokeDasharray="9 9"/>
   <text x="325" y="99" textAnchor="middle" fontSize="13" fill="#997247">Possible ionic contact</text>
   <text x="320" y="221" textAnchor="middle" fontSize="14" fill="#60816e">Protonation and screening can weaken the ionic component</text>
  </g>}
  {type==='dipole'&&<g>
   <circle cx="207" cy="113" r="47" fill="#6798c4"/><text x="207" y="123" textAnchor="middle" fill="white" fontSize="29" fontWeight="800">Na⁺</text>
   <path d="M262 113 L353 113" stroke="#b78a51" strokeDasharray="7 7" strokeWidth="3.5"/>
   <circle cx="395" cy="113" r="35" fill="#d96a72"/><text x="395" y="124" textAnchor="middle" fontSize="28" fill="white" fontWeight="800">O</text>
   <path d="M418 96 L478 53 M418 134 L478 177" stroke="#829d9b" strokeWidth="6"/>
   <circle cx="494" cy="46" r="20" fill="#e8eef4" stroke="#81959d"/><text x="494" y="53" fontSize="20" textAnchor="middle" fill="#476d7f">H</text>
   <circle cx="494" cy="182" r="20" fill="#e8eef4" stroke="#81959d"/><text x="494" y="188" fontSize="20" textAnchor="middle" fill="#476d7f">H</text>
   <text x="420" y="221" fontSize="14" textAnchor="middle" fill="#668878">Oδ− end faces cation</text>
  </g>}
  {type==='vdw'&&<g>
   {Array.from({length:3},(_,i)=><g key={i}><circle cx={184+i*42} cy={125+Math.sin(i)*10} r="36" fill="#86a5af" opacity=".88"/>
      <circle cx={369+i*42} cy={125+Math.sin(i+2)*10} r="36" fill="#b8a38f" opacity=".88"/></g>)}
   <text x="320" y="218" textAnchor="middle" fill="#638675" fontSize="14">Attractive dispersion at contact; strong repulsion on overlap</text>
  </g>}
  {type==='hydrophobic'&&<g>
   {Array.from({length:11},(_,i)=>{const angle=i/11*Math.PI*2;return <circle key={i} cx={320+142*Math.cos(angle)} cy={117+90*Math.sin(angle)} r="10" fill="#d6eafa" stroke="#6babc8"/>;})}
   <rect x="246" y="85" width="70" height="68" rx="28" fill="#b9a082" stroke="#977452" strokeWidth="3"/>
   <rect x="326" y="85" width="70" height="68" rx="28" fill="#b9a082" stroke="#977452" strokeWidth="3"/>
   <text x="320" y="227" textAnchor="middle" fontSize="14" fill="#638675">Nearby nonpolar surfaces share less water-exposed area</text>
  </g>}
 </svg>;
}
function InteractionExplorer(){
 const [kind,setKind]=useState('ionic'),[ph,setPH]=useState(6),[salt,setSalt]=useState(.15);
 const data=interactionTypes[kind],status=saltBridgeExample(ph,salt);
 return <section className="bm-lab wa-lab"><span className="aa-label">NONCOVALENT INTERACTION EXPLORER</span><h3>What controls molecular interactions?</h3>
  <div className="bm-choice-row">{Object.entries(interactionTypes).map(([id,v])=><button key={id} onClick={()=>setKind(id)} className={kind===id?'active':''} aria-pressed={kind===id}>{v.name}</button>)}</div>
  <div className="bm-figure"><InteractionSketch type={kind}/><PlotExportToolbar noun="diagram" fileBase={'chapter-2-noncovalent-'+kind} title={data.name+' interaction schematic'}/><span className="bm-figure-caption">Teaching schematic only; not a molecular dynamics or free-energy prediction.</span></div>
  <div className="bm-insight"><strong>{data.heading}</strong><p>{data.note}</p></div>
  {kind==='ionic'&&<>
   <h4 className="wa-subheading">Challenge a model His–Glu ionic contact</h4>
   <div className="wa-ph-readout"><label className="wa-slider-label" htmlFor="wa-ion-ph">Solution pH</label><PHBadge ph={ph} small label="Selected pH"/></div>
   <PHGradientRange value={ph} onChange={setPH} id="wa-ion-ph" min={3} max={10}/>
   <p className="wa-indicator-caption">Approximate universal indicator pH colors; shown only over this slider’s pH 3–10 range.</p>
   <label className="wa-slider-label" htmlFor="wa-salt">Monovalent electrolyte ionic strength <strong>{salt.toFixed(2)} M</strong></label>
   <input className="wa-slider" type="range" id="wa-salt" min=".01" max=".30" step=".01" value={salt} onChange={e=>setSalt(Number(e.target.value))}/>
   <div className="wa-stat-row"><div><small>HisH⁺ FRACTION · pKa 6</small><strong>{percent(status.hisProtonated)}</strong></div>
    <div><small>Glu COO⁻ FRACTION · pKa 4.3</small><strong>{percent(status.gluDeprotonated)}</strong></div>
    <div><small>BOTH IONIZED · INDEPENDENT MODEL</small><strong>{percent(status.bothCharged)}</strong></div></div>
   <div className="bm-insight"><strong>Salt screening versus protonation</strong>
    <p>Increasing pH reduces the modeled fraction of positively charged histidine. Salt screening is a separate effect: with a dilute monovalent electrolyte at ≈25 °C, the ideal Debye length is ~<b>{status.debyeLengthNm.toFixed(2)} nm</b> at {salt.toFixed(2)} M. More salt shortens this screening length. The “both ionized” fraction assumes independent titration; it is <b>not a binding probability</b> or a predicted interaction energy.</p></div>
   <p className="bm-disclaimer">pKa values here are illustrative isolated-group values. Actual protein pKa values, ionic strength, hydration, proximity and geometry can change contact populations substantially. Debye-length approximation assumes dilute solution with monovalent ions.</p>
  </>}
 </section>;
}
export default function WaterInteractive({topicId}){
 if(topicId==='properties-of-water')return <WaterExplorer/>;
 if(topicId==='acids-bases-and-ph')return <AcidBaseExplorer/>;
 if(topicId==='buffers-in-biology')return <BufferExplorer/>;
 if(topicId==='noncovalent-interactions')return <InteractionExplorer/>;
 return null;
}

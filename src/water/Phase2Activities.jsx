import React,{useMemo,useState} from 'react';
import {PHBadge,PHGradientRange} from './PHCalculator.jsx';
import CurveDragTarget from './CurveDragTarget.jsx';
import PlotExportToolbar from './PlotExportToolbar.jsx';
import {phIndicatorColor} from './phIndicator.js';
import {
 triproticSystems,polyproticDistribution,triproticTitration,triproticTitrationSeries,
 planPolyproticBuffer,challengePolyproticBuffer,unknownMonoproticTitration
} from './polyproticChemistry.js';
import './phase2.css';

const fmt=(v,n=3)=>Number(v).toPrecision(n);
const num=(text,max,min=0)=>text.trim()!==''&&Number.isFinite(Number(text))&&Number(text)>=min&&Number(text)<=max?Number(text):null;
const percent=f=>(100*f).toFixed(1)+'%';
const colorStripStyle=(colors)=>({background:colors[0]});
const PolyColors=({model,distribution})=><div className="wa-p2-species-cards">
 {model.species.map((name,i)=><div key={name} className={distribution.dominantIndex===i?'dominant':''} style={{'--species-color':model.colors[i]}}>
  <span>{name}</span><strong>{percent(distribution.fractions[i])}</strong>
  <small>{fmt(distribution.concentrations[i],3)} M</small>
  <div className="wa-p2-fraction-track" aria-label={name+' percentage'}><span style={{width:percent(distribution.fractions[i]),backgroundColor:model.colors[i]}}/></div>
 </div>)}
 </div>;
function FractionChart({system,ph,onPhChange}){
 const model=triproticSystems[system],w=750,h=314,left=48,right=18,top=24,bottom=42;
 const gx=x=>left+(x/14)*(w-left-right),gy=f=>top+(1-f)*(h-top-bottom);
 const data=useMemo(()=>Array.from({length:141},(_,i)=>polyproticDistribution(system,i/10)),[system]);
 const lines=model.species.map((_,k)=>data.map((d,i)=>(i===0?'M':'L')+gx(d.pH).toFixed(2)+','+gy(d.fractions[k]).toFixed(2)).join(' '));
 return <div className="wa-p2-graph-wrap">
  <svg viewBox={'0 0 '+w+' '+h} role="group" aria-label={'Fractional abundance of four '+model.label.toLowerCase()+' species over pH 0 to 14, with selected pH marked'} className="wa-p2-graph">
   <text x={left} y={top-9} textAnchor="start" fontSize="13" fontWeight="700" fill="#4d685b">Species fraction (%)</text>
   {[0,.25,.5,.75,1].map(f=><g key={f}><line x1={left} y1={gy(f)} x2={w-right} y2={gy(f)} stroke="#dfe9e2" strokeWidth="1"/><text x={left-8} y={gy(f)+4} textAnchor="end" fontSize="12" fill="#607967">{(f*100).toFixed(0)}%</text></g>)}
   {Array.from({length:8},(_,i)=>i*2).map(x=><g key={x}><text x={gx(x)} y={h-bottom+21} fontSize="12" textAnchor="middle" fill="#607967">{x}</text></g>)}
   {model.pKas.map((p,i)=><g key={i}><line x1={gx(p)} y1={top} x2={gx(p)} y2={h-bottom} stroke="#97ac9d" strokeDasharray="4 5" strokeWidth="1.2"/><text x={gx(p)+4} y={top+11+i*15} fontSize="12" fill="#61796d">{'pKa'+(i+1)+' '+p.toFixed(2)}</text></g>)}
   {lines.map((path,i)=><path key={i} d={path} fill="none" stroke={model.colors[i]} strokeWidth="3.4" strokeLinejoin="round"/>)}
   <line x1={gx(ph)} y1={top} x2={gx(ph)} y2={h-bottom} stroke="#204d40" strokeWidth="2.2" strokeDasharray="3 4"/>
   {model.species.map((name,i)=>{
    const d=polyproticDistribution(system,ph);
    return <circle key={name} cx={gx(ph)} cy={gy(d.fractions[i])} r="5" stroke="white" strokeWidth="2" fill={model.colors[i]}/>;
   })}
   <CurveDragTarget left={left} right={w-right} top={top} bottom={h-bottom}
    value={ph} min={0} max={14} step={.1}
    onChange={v=>onPhChange(Math.round(v*10)/10)}
    label="Select solution pH directly on species distribution plot"
    valueText={'pH '+ph.toFixed(1)}/>
   <text x={(left+w-right)/2} y={h-7} textAnchor="middle" fill="#4d685b" fontWeight="700" fontSize="14">Solution pH</text>
  </svg>
  <PlotExportToolbar fileBase={'chapter-2-'+system+'-species-distribution'} title={model.label+' species distribution versus pH'}/>
  <p className="wa-plot-drag-hint">Click or drag within the plot to select a pH and update the species percentages.</p>
   <div className="wa-p2-legend">{model.species.map((s,i)=><span key={s}><i style={colorStripStyle([model.colors[i]])}/>{s}</span>)}</div>
 </div>;
}
export function PolyproticSpeciesLab({compactHeading=false}){
 const [system,setSystem]=useState('phosphate');
 const [ph,setPh]=useState(7.2),[totalMm,setTotalMm]=useState('20');
 const concentration=num(totalMm,1000,.001);
 const model=triproticSystems[system];
 const data=polyproticDistribution(system,ph,(concentration??20)/1000);
 const preset=[0,2,4,5.2,6,7.2,8,10,12,14];
 return <section className="bm-lab wa-lab wa-p2-lab" aria-label="Polyprotic acid species explorer">
  {!compactHeading&&<><span className="aa-label">PHASE 2 · POLYPROTIC ACID EQUILIBRIA</span>
  <h3>Phosphate and citrate: all four protonation states</h3></>}
  <p>Each triprotic acid releases three protons in successive equilibria. Set the pH and examine how the total analytical concentration is divided among the <strong>four species</strong>. These fractions are calculated using all three pKa values—not three separate Henderson–Hasselbalch approximations.</p>
  <div className="wa-p2-controls">
   <label>Choose an acid system<select value={system} onChange={e=>{setSystem(e.target.value);setPh(e.target.value==='phosphate'?7.2:5.2);}}><option value="phosphate">Phosphate · H₃PO₄</option><option value="citrate">Citrate · H₃Cit</option></select></label>
   <label>Total analytical concentration (mM)<input type="number" min=".001" max="1000" step="any" value={totalMm} onChange={e=>setTotalMm(e.target.value)} /></label>
  </div>
  {concentration===null&&<p role="alert" className="wa-input-error">Enter a total concentration between 0.001 and 1000 mM. The graph uses 20 mM until the input is valid.</p>}
  <label className="wa-slider-label" htmlFor="wa-p2-ph">Solution pH <PHBadge ph={ph} small/></label>
  <PHGradientRange id="wa-p2-ph" min={0} max={14} step={.1} value={ph} onChange={setPh}/>
  {compactHeading?<details className="wa22-depth"><summary>Optional: jump to a preset pH</summary>
    <div className="wa-p2-ph-buttons" role="group" aria-label="Quick pH selections">{preset.map(v=><button type="button" key={v} className={Math.abs(ph-v)<.01?'selected':''} onClick={()=>setPh(v)} aria-pressed={Math.abs(ph-v)<.01}>pH {v}</button>)}</div>
   </details>:<div className="wa-p2-ph-buttons" role="group" aria-label="Quick pH selections">
   {preset.map(v=><button type="button" key={v} className={Math.abs(ph-v)<.01?'selected':''} onClick={()=>setPh(v)} aria-pressed={Math.abs(ph-v)<.01}>pH {v}</button>)}
  </div>}
  <p className="wa-indicator-caption">Slider colors approximate a universal pH indicator. They indicate pH, not the color of a phosphate or citrate solution.</p>
  <PolyColors model={model} distribution={data}/>
  {compactHeading?<details className="wa22-depth"><summary>Optional: see the full distribution curves across pH</summary><FractionChart system={system} ph={ph} onPhChange={setPh}/></details>:<FractionChart system={system} ph={ph} onPhChange={setPh}/>} 
  <p className="wa-p2-emphasis">Dominant species at pH {ph.toFixed(1)}: <strong>{data.dominant}</strong>. Mean number of protons released per acid molecule: <strong>{data.meanCharge.toFixed(3)}</strong>.</p>
  <details className="wa-p2-explanation"><summary>Show the equilibrium equations and calculation</summary>
   <p>H₃A ⇌ H⁺ + H₂A⁻ (pKa₁ = {model.pKas[0].toFixed(2)})</p>
   <p>H₂A⁻ ⇌ H⁺ + HA²⁻ (pKa₂ = {model.pKas[1].toFixed(2)})</p>
   <p>HA²⁻ ⇌ H⁺ + A³⁻ (pKa₃ = {model.pKas[2].toFixed(2)})</p>
   <p>At fixed pH, let r₁ = 10^(pH − pKa₁), r₂ = 10^(pH − pKa₂), r₃ = 10^(pH − pKa₃). The relative population weights are <strong>1 : r₁ : r₁r₂ : r₁r₂r₃</strong>. Divide every weight by their sum to find α₀, α₁, α₂ and α₃. Multiply each fraction by the total analytical concentration for molarity.</p>
   <p>At pH {ph.toFixed(2)} the fractions sum to {data.sumFractions.toFixed(7)}; the four concentrations sum to {fmt(data.concentrations.reduce((a,b)=>a+b,0))} M.</p>
  </details>
  <details className="wa-p2-explanation"><summary>Practice table: phosphate/citrate distribution across pH</summary>
   <div className="wa-p2-table-scroll"><table className="wa-p2-table"><thead><tr><th scope="col">pH</th>{model.species.map(s=><th key={s} scope="col">{s}</th>)}</tr></thead><tbody>
    {[0,2,4,6,8,10,12].map(p=>{const d=polyproticDistribution(system,p,data.totalM);return <tr key={p}><th scope="row">{p}</th>{d.fractions.map((v,i)=><td key={i}>{percent(v)}</td>)}</tr>;})}
   </tbody></table></div>
   <p>These entries are fractional percentages, not molar concentrations. Multiply by your chosen total acid concentration to calculate each molarity.</p>
  </details>
  <p className="bm-disclaimer">Ideal dilute 25 °C model. This activity sets solution pH externally, as if an appropriate pH-adjusting system maintains it; changing total concentration alone does not change the ideal distribution at fixed pH. The numerical pKa values are approximate and depend on solution conditions.</p>
 </section>;
}
function TitrationChart({system,options,selected,onEquivalentsChange}){
 const series=useMemo(()=>triproticTitrationSeries({system,...options},91),[system,options.initialAcidM,options.initialVolumeL,options.baseStockM]);
 const w=760,h=335,left=48,right=18,top=23,bottom=47;
 const gx=eq=>left+(eq/3.5)*(w-left-right),gy=ph=>top+((14.5-Math.max(0,Math.min(14.5,ph)))/14.5)*(h-top-bottom);
 const current=triproticTitration({system,...options,equivalents:selected});
 const model=triproticSystems[system];
 return <div className="wa-p2-graph-wrap">
  <svg className="wa-p2-graph" viewBox={'0 0 '+w+' '+h} role="group" aria-label={'Charge-balanced '+model.label.toLowerCase()+' acid titration curve, pH versus 0 to 3.5 moles NaOH per mole of acid'}>
   <text x={left} y={top-8} textAnchor="start" fontSize="14" fontWeight="700" fill="#476d58">pH</text>
   {[0,2,4,6,8,10,12,14].map(p=><g key={p}><line x1={left} x2={w-right} y1={gy(p)} y2={gy(p)} stroke="#dce9e1"/><text x={left-10} y={gy(p)+4} textAnchor="end" fontSize="12" fill="#657c6d">{p}</text></g>)}
   {[0,.5,1,1.5,2,2.5,3,3.5].map(eq=><text key={eq} x={gx(eq)} y={h-bottom+22} textAnchor="middle" fontSize="12" fill="#657c6d">{eq}</text>)}
   {[1,2,3].map(eq=><g key={eq}><line x1={gx(eq)} x2={gx(eq)} y1={top} y2={h-bottom} stroke="#8aa896" strokeDasharray="4 5"/><text x={gx(eq)+4} y={top+14} fill="#547662" fontSize="11">{eq} eq</text></g>)}
   {series.slice(1).map((p,i)=><line key={i} x1={gx(series[i].equivalents)} x2={gx(p.equivalents)} y1={gy(series[i].pH)} y2={gy(p.pH)} stroke={phIndicatorColor((p.pH+series[i].pH)/2)} strokeWidth="3.6" strokeLinecap="round"/>)}
   <line x1={gx(selected)} x2={gx(selected)} y1={top} y2={h-bottom} stroke="#24493e" strokeWidth="1.7" strokeDasharray="3 5"/>
   <circle cx={gx(selected)} cy={gy(current.pH)} r="7" fill={phIndicatorColor(current.pH)} stroke="#163b30" strokeWidth="2"/>
   <CurveDragTarget left={left} right={w-right} top={top} bottom={h-bottom}
    value={selected} min={0} max={3.5} step={.05}
    onChange={v=>onEquivalentsChange(Math.round(v*20)/20)}
    label="Select NaOH equivalents directly on triprotic titration plot"
    valueText={selected.toFixed(2)+' equivalents'}/>
   <text x={(left+w-right)/2} y={h-6} textAnchor="middle" fontSize="14" fill="#476d58" fontWeight="700">NaOH equivalents per mole of H₃A</text>
  </svg>
  <PlotExportToolbar fileBase={'chapter-2-'+system+'-titration'} title={model.label+' titration with NaOH'}/>
  <p className="wa-p2-figure-note">Click or drag along the plot to change the NaOH equivalents; the volume, pH and species readouts update. Vertical guides mark 1, 2, and 3 stoichiometric equivalents. The true curve is obtained from all three acid dissociations, water ionization, sodium counterions, and changing volume. Its inflection points can overlap for acids such as citrate.</p>
 </div>;
}
export function AdvancedTitrationLab(){
 const [system,setSystem]=useState('phosphate'),[acidText,setAcidText]=useState('0.050');
 const [acidMl,setAcidMl]=useState('100'),[baseText,setBaseText]=useState('0.10');
 const [eq,setEq]=useState(1.5),[guess,setGuess]=useState(''),[checked,setChecked]=useState(false);
 const model=triproticSystems[system],acid=num(acidText,1,.000001),volume=num(acidMl,10000,.001),base=num(baseText,5,.000001);
 const valid=[acid,volume,base].every(v=>v!==null);
 const options={initialAcidM:acid??.05,initialVolumeL:(volume??100)/1000,baseStockM:base??.1};
 const current=triproticTitration({system,...options,equivalents:eq});
 const unknown=unknownMonoproticTitration;
 const guessValue=num(guess,14,0);
 return <section className="bm-lab wa-lab wa-p2-lab" aria-label="Advanced triprotic acid titration laboratory">
  <span className="aa-label">PHASE 2 · ADVANCED TITRATION LAB</span>
  <h3>Titrate a triprotic acid with NaOH</h3>
  <p>Start with pure phosphoric or citric acid, then add measured NaOH in equivalent amounts. Watch the changing pH and species abundances. Unlike an idealized one-step titration, each molecule can donate <strong>three protons</strong>.</p>
  <div className="wa-p2-controls">
   <label>Acid<select value={system} onChange={e=>{setSystem(e.target.value);setEq(1.5);}}><option value="phosphate">H₃PO₄ (phosphoric acid)</option><option value="citrate">H₃Cit (citric acid)</option></select></label>
   <label>Initial acid concentration (M)<input type="number" min=".000001" max="1" step="any" value={acidText} onChange={e=>setAcidText(e.target.value)}/></label>
   <label>Initial acid volume (mL)<input type="number" min=".001" max="10000" step="any" value={acidMl} onChange={e=>setAcidMl(e.target.value)}/></label>
   <label>NaOH stock concentration (M)<input type="number" min=".000001" max="5" step="any" value={baseText} onChange={e=>setBaseText(e.target.value)}/></label>
  </div>
  {!valid&&<p role="alert" className="wa-input-error">Please enter positive concentrations and volumes within the input ranges. The example defaults remain visible until corrected.</p>}
  <label className="wa-slider-label" htmlFor="wa-p2-eq">NaOH added <strong>{eq.toFixed(2)} equivalents</strong></label>
  <input id="wa-p2-eq" className="wa-slider" type="range" min="0" max="3.5" step=".05" value={eq} onChange={e=>setEq(Number(e.target.value))}/>
  <div className="wa-range-hints"><span>Pure H₃A (0 eq)</span><span>3 protons neutralized (3 eq)</span><span>Excess base (3.5 eq)</span></div>
  <div className="wa-p2-metrics">
   <div><small>CHARGE-BALANCED pH</small><PHBadge ph={current.pH} small/></div>
   <div><small>NaOH VOLUME ADDED</small><strong>{(current.addedBaseVolumeL*1000).toFixed(2)} mL</strong></div>
   <div><small>NEW TOTAL VOLUME</small><strong>{(current.finalVolumeL*1000).toFixed(2)} mL</strong></div>
   <div><small>ANALYTICAL ACID CONCENTRATION</small><strong>{fmt(current.totalM)} M</strong></div>
  </div>
  <TitrationChart system={system} options={options} selected={eq} onEquivalentsChange={setEq}/>
  <PolyColors model={model} distribution={current}/>
  <div className="wa-p2-explanation-panel">
   <h4>Read this point on the curve</h4>
   <p>Added base = {eq.toFixed(2)} × ({fmt(options.initialAcidM)} M × {fmt(options.initialVolumeL)} L) = {fmt(current.addedNaOHMoles)} mol. New volume = {fmt(current.finalVolumeL)} L. At this pH, the major species is <strong>{current.dominant}</strong>, but the other forms may also be appreciable.</p>
   <p><strong>Interpreting pKa:</strong> For widely separated acid dissociations, pH near the midpoint of a buffering region is approximately its pKa. This is not an exact rule for overlapping triprotic equilibria, especially citrate. Use the species graph and all three pKa values for a reliable interpretation.</p>
  </div>
  <div className="wa-p2-unknown">
   <span className="aa-label">DATA INTERPRETATION CHALLENGE</span>
   <h4>Estimate pKa from an unknown monoprotic weak-acid titration</h4>
   <p>The following are <strong>original simulated observations</strong> for a monoprotic acid, not the phosphate or citrate curve above. Identify pKa from the measured pH near <strong>0.50 equivalent</strong> of base.</p>
   <div className="wa-p2-table-scroll"><table className="wa-p2-table"><thead><tr><th>Base equivalents</th>{unknown.equivalents.map(v=><th key={v}>{v.toFixed(2)}</th>)}</tr></thead><tbody><tr><th>Observed pH</th>{unknown.pH.map((v,i)=><td key={i}>{v.toFixed(2)}</td>)}</tr></tbody></table></div>
   <form className="wa-p2-guess" onSubmit={e=>{e.preventDefault();setChecked(true);}}>
    <label htmlFor="wa-p2-guess-pka">Your estimated pKa</label><input id="wa-p2-guess-pka" inputMode="decimal" type="number" min="0" max="14" step="any" value={guess} onChange={e=>{setGuess(e.target.value);setChecked(false);}} placeholder="e.g. 4.75"/>
    <button type="submit" disabled={guessValue===null}>Check estimate</button>
   </form>
   {checked&&<p role="status" className={'wa-p2-guess-feedback '+(Math.abs(guessValue-unknown.referencePKa)<.15?'good':'try')}>{Math.abs(guessValue-unknown.referencePKa)<.15?'Correct.':'Try again.'} At 0.50 equivalent of base, [HA] ≈ [A⁻], so pH ≈ pKa ≈ {unknown.referencePKa.toFixed(2)}. This rule applies most directly to an isolated monoprotic weak acid.</p>}
  </div>
  <p className="bm-disclaimer">Ideal, completely mixed dilute aqueous solutions at 25 °C; NaOH is fully dissociated and sample volume increases as base is added. pKa values are approximate; no activity-coefficient or CO₂ exchange corrections. Colored pH curve approximates universal indicator colors, not an actual indicator reading.</p>
 </section>;
}
export function PolyproticBufferLab(){
 const [system,setSystem]=useState('phosphate'),[pairId,setPairId]=useState('middle');
 const [ph,setPh]=useState('7.40'),[totalMm,setTotalMm]=useState('40'),[volumeMl,setVolumeMl]=useState('250');
 const [acidStock,setAcidStock]=useState('0.10'),[baseStock,setBaseStock]=useState('0.10');
 const [addedHCl,setAddedHCl]=useState('0'),[addedNaOH,setAddedNaOH]=useState('0');
 const model=triproticSystems[system],pair=model.stockPairs.find(p=>p.id===pairId)||model.stockPairs[0];
 const params={system,pairId:pair.id,targetPH:num(ph,14,0),totalM:(num(totalMm,1000,.001)??NaN)/1000,
  finalVolumeL:(num(volumeMl,10000,1)??NaN)/1000,
  acidStockM:num(acidStock,5,.000001),baseStockM:num(baseStock,5,.000001)};
 let plan=null,after=null,error='';
 try{
  plan=planPolyproticBuffer(params);
  const h=num(addedHCl,10000,0),n=num(addedNaOH,10000,0);
  if(h===null||n===null)throw new RangeError('Enter valid nonnegative volumes for HCl/NaOH additions.');
  after=challengePolyproticBuffer(plan,{HClVolumeL:h/1000,NaOHVolumeL:n/1000});
 }catch(e){error=e.message;}
 return <section className="bm-lab wa-lab wa-p2-lab" aria-label="Full equilibrium polyprotic buffer preparation">
  <span className="aa-label">PHASE 2 · MULTI-PROTON BUFFER PREPARATION</span>
  <h3>Prepare and challenge a polyprotic buffer</h3>
  <p>Mix two forms of the same triprotic acid at a chosen target pH. The recipe is calculated from <strong>full three-step equilibrium and counterion balance</strong>, not a two-state approximation. Test how adding known volumes of 0.10 M HCl or NaOH changes the pH and the final solution composition.</p>
  <div className="wa-p2-controls">
   <label>Buffer family<select value={system} onChange={e=>{setSystem(e.target.value);setPairId(e.target.value==='phosphate'?'middle':'extremes');setPh(e.target.value==='phosphate'?'7.40':'5.20');}}><option value="phosphate">Phosphate</option><option value="citrate">Citrate</option></select></label>
   <label>Available stock forms<select value={pair.id} onChange={e=>setPairId(e.target.value)}>{model.stockPairs.map(p=><option key={p.id} value={p.id}>{p.label}</option>)}</select></label>
   <label>Target pH<input type="number" min="0" max="14" step="any" value={ph} onChange={e=>setPh(e.target.value)}/></label>
   <label>Final analytical concentration (mM)<input type="number" min=".001" max="1000" step="any" value={totalMm} onChange={e=>setTotalMm(e.target.value)}/></label>
   <label>Final preparation volume (mL)<input type="number" min="1" max="10000" step="any" value={volumeMl} onChange={e=>setVolumeMl(e.target.value)}/></label>
   <label>{pair.acidStock} stock (M)<input type="number" min=".000001" max="5" step="any" value={acidStock} onChange={e=>setAcidStock(e.target.value)}/></label>
   <label>{pair.baseStock} stock (M)<input type="number" min=".000001" max="5" step="any" value={baseStock} onChange={e=>setBaseStock(e.target.value)}/></label>
  </div>
  {error?<p role="alert" className="wa-input-error">{error}</p>:<>
   <div className="wa-p2-metrics">
    <div><small>{pair.acidStock} STOCK</small><strong>{(plan.acidVolumeL*1000).toFixed(2)} mL</strong></div>
    <div><small>{pair.baseStock} STOCK</small><strong>{(plan.baseVolumeL*1000).toFixed(2)} mL</strong></div>
    <div><small>WATER TO FINAL MARK*</small><strong>{(plan.waterVolumeL*1000).toFixed(2)} mL</strong></div>
    <div><small>CALCULATED pH</small><PHBadge ph={plan.pH} small/></div>
   </div>
   <p className="wa-p2-figure-note">Total acid-family solute = {fmt(plan.totalAcidMoles)} mol. The base-form stock provides {(100*plan.fractionBase).toFixed(1)}% of those moles, supplying the sodium counterions required by the target charge balance. This mixing fraction is <strong>not</strong> the final fractional abundance of a particular acid species.</p>
   <div className="wa-p2-controls">
    <label>Additional 0.10 M HCl (mL)<input type="number" min="0" max="10000" step="any" value={addedHCl} onChange={e=>setAddedHCl(e.target.value)}/></label>
    <label>Additional 0.10 M NaOH (mL)<input type="number" min="0" max="10000" step="any" value={addedNaOH} onChange={e=>setAddedNaOH(e.target.value)}/></label>
   </div>
   <div className="wa-p2-metrics">
    <div><small>pH AFTER ADDITION</small><PHBadge ph={after.pH} small/></div>
    <div><small>FINAL VOLUME</small><strong>{(after.finalVolumeL*1000).toFixed(2)} mL</strong></div>
    <div><small>FINAL SOLUTE CONCENTRATION</small><strong>{fmt(after.totalM)} M</strong></div>
    <div><small>MEAN PROTONS RELEASED</small><strong>{after.meanCharge.toFixed(3)} / 3</strong></div>
   </div>
   <PolyColors model={model} distribution={after}/>
   <details className="wa-p2-explanation"><summary>How was the stock ratio determined?</summary>
    <p>At the chosen pH, calculate each α fraction and the mean charge z̄ = α₁ + 2α₂ + 3α₃. With acid-family concentration C, electroneutrality requires [Na⁺] = C z̄ + [OH⁻] − [H⁺].</p>
    <p>For stocks carrying {pair.acidIndex} or {pair.baseIndex} Na⁺ per acid-family molecule, solve for the fraction of molecules contributed by the more basic stock. For a known total amount C × V, convert each mole quantity into a stock volume using n/Cstock, and bring the prepared solution to the exact final volume.</p>
    <p>After HCl or NaOH addition, solve charge balance again using all four species, the added counterions, and the new total volume.</p>
   </details>
  </>}
  <p className="bm-disclaimer">*Volume-additivity approximation: in an actual laboratory, use a volumetric flask and make up to the final mark; verify pH. Model assumes isolated, fully dissociated sodium salts and strong acids/bases at 25 °C. pKa values are illustrative. For a phosphate-buffered system, activity, ionic strength and added ions can shift the measured pH. This advanced model complements rather than replaces the earlier effective two-state buffer tool.</p>
 </section>;
}

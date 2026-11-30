import React,{useState} from 'react';
import {problemForTopic} from './quantitativeProblems.js';
import {weakAcidKaFromPH,planBufferRecipe,mixedBufferPH,bufferRecipeSystems,hhPH} from './quantitativeChemistry.js';
import {PHBadge} from './PHCalculator.jsx';
import './quantitative.css';

const fmt=(n,digits=3)=>Number(n).toPrecision(digits);
const mm=n=>Number(n*1000).toFixed(2);
const allowedNumber=/^[+-]?(?:(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)$/;
const numericalInput=s=>{
 if(!allowedNumber.test(s.trim()))return null;
 const n=Number(s.trim());
 return Number.isFinite(n)?n:null;
};
const lessonTopic=id=>id==='acids-bases-and-ph'||id==='buffers-in-biology';

export function WorkedQuantitativeExamples({topicId}){
 if(!lessonTopic(topicId))return null;
 const acid=weakAcidKaFromPH(.020,3.70);
 return <section className="wa-quant-worked">
  <span className="aa-label">QUANTITATIVE TOOLBOX · WORKED EXAMPLES</span>
  <h3>How to solve the calculation</h3>
  {topicId==='acids-bases-and-ph'?<div className="wa-worked-grid">
   <article className="wa-worked-card"><h4>1 · Molarity, pH and pOH</h4>
    <p>Convert 0.075 mM HCl to M, then calculate its approximate pH.</p>
    <div className="wa-math-line">0.075 mM × (10⁻³ M / mM) = 7.5 × 10⁻⁵ M</div>
    <div className="wa-math-line">pH ≈ −log₁₀(7.5 × 10⁻⁵) = 4.12</div>
    <p>For a strong base, first calculate pOH from [OH⁻], then use pH = 14 − pOH at about 25 °C.</p>
   </article>
   <article className="wa-worked-card"><h4>2 · Reverse the logarithm</h4>
    <p>Given pH 3.40, determine the approximate hydrogen-ion concentration.</p>
    <div className="wa-math-line">[H⁺] ≈ 10⁻³·⁴⁰ = 3.98 × 10⁻⁴ M</div>
    <p>For an alkaline sample, use [OH⁻] ≈ 10⁻⁽¹⁴⁻ᵖᴴ⁾. Use M, rather than mM, inside the logarithm.</p>
   </article>
   <article className="wa-worked-card"><h4>3 · Find Ka and pKa from observed pH</h4>
    <p>A 0.020 M pure monoprotic weak-acid solution has measured pH 3.70.</p>
    <div className="wa-math-line">[H⁺] = 10⁻³·⁷⁰ = {fmt(acid.h)} M</div>
    <div className="wa-math-line">[A⁻] = [H⁺] − [OH⁻] ≈ {fmt(acid.ionized)} M</div>
    <div className="wa-math-line">[HA] = C − [A⁻] ≈ {fmt(acid.undissociated)} M</div>
    <div className="wa-math-line">Ka = [H⁺][A⁻]/[HA] ≈ {fmt(acid.Ka)} M</div>
    <div className="wa-math-line">pKa = −log₁₀(Ka) ≈ {acid.pKa.toFixed(2)}</div>
    <p>Use an ICE table or mass balance. The shortcut [H⁺] ≈ √(Ka C) is only justified when acid dissociation is small and water contribution is negligible.</p>
   </article>
  </div>:<div className="wa-worked-grid">
   <article className="wa-worked-card"><h4>1 · Target pH → base:acid ratio</h4>
    <p>Prepare acetate buffer at pH 5.06; pKa = 4.76.</p>
    <div className="wa-math-line">r = [A⁻]/[HA] = 10^(5.06 − 4.76) ≈ 2.00</div>
    <p>Approximately two-thirds of the analytical acetate should be supplied as conjugate base and one-third as conjugate acid.</p>
   </article>
   <article className="wa-worked-card"><h4>2 · Calculate the two stock volumes</h4>
    <p>For 250 mL of 0.060 M acetate, total moles = 0.060 × 0.250 = 0.015 mol.</p>
    <div className="wa-math-line">n(acid) ≈ 0.015/3 = 0.005 mol</div>
    <div className="wa-math-line">n(base) ≈ 0.010 mol</div>
    <p>With 0.20 M acid and 0.20 M sodium-acetate stocks, use approximately 25 mL acid stock and 50 mL base stock, then add water <strong>to a final volume</strong> of 250 mL.</p>
   </article>
   <article className="wa-worked-card"><h4>3 · Add strong acid or base: moles first</h4>
    <p>Start with 5 mmol HA and 5 mmol A⁻. Add 1 mmol HCl.</p>
    <div className="wa-math-line">H⁺ + A⁻ → HA</div>
    <div className="wa-math-line">n(A⁻) = 4 mmol; n(HA) = 6 mmol</div>
    <div className="wa-math-line">pH ≈ pKa + log₁₀(4/6)</div>
    <p>Recalculate the <strong>final volume</strong> when reporting concentrations. This stoichiometric Henderson–Hasselbalch shortcut works only while appreciable acid and base forms remain; the separate mixing lab solves the equilibrium when a buffer is exhausted.</p>
   </article>
  </div>}
  <p className="wa-quant-footnote">Unless stated otherwise, examples assume ideal dilute aqueous solutions at approximately 25 °C. Logarithms use molar concentrations in the introductory approximation; measured pH is formally based on hydrogen-ion activity.</p>
 </section>;
}

/** A separate, real-volume buffer preparation lab, complementing the
 * existing fixed-volume titration activity rather than replacing it. */
export function BufferStockLab(){
 const [system,setSystem]=useState('acetate');
 const [targetPH,setTargetPH]=useState('5.06');
 const [totalMm,setTotalMm]=useState('60');
 const [finalMl,setFinalMl]=useState('250');
 const [acidStock,setAcidStock]=useState('0.20');
 const [baseStock,setBaseStock]=useState('0.20');
 const [hclMl,setHclMl]=useState('0');
 const [naohMl,setNaohMl]=useState('0');
 const pair=bufferRecipeSystems[system];
 const cleanPositive=(s,max)=>{const v=Number(s);return s.trim()!==''&&Number.isFinite(v)&&v>0&&v<=max?v:null;};
 const cleanNonneg=(s,max)=>{const v=Number(s);return s.trim()!==''&&Number.isFinite(v)&&v>=0&&v<=max?v:null;};
 const ph=cleanPositive(targetPH,12),cMm=cleanPositive(totalMm,1000),volumeMl=cleanPositive(finalMl,5000);
 const stockA=cleanPositive(acidStock,2),stockB=cleanPositive(baseStock,2),acidAddedMl=cleanNonneg(hclMl,2000),baseAddedMl=cleanNonneg(naohMl,2000);
 let recipe=null,mixture=null,error='';
 try{
  if([ph,cMm,volumeMl,stockA,stockB,acidAddedMl,baseAddedMl].some(v=>v===null))throw new Error('Enter valid positive preparation values and nonnegative acid/base additions within the displayed limits.');
  recipe=planBufferRecipe({pKa:pair.pKa,targetPH:ph,totalM:cMm/1000,finalVolumeL:volumeMl/1000,acidStockM:stockA,baseStockM:stockB});
  const addedHClMoles=acidAddedMl/1000*.1,addedNaOHMoles=baseAddedMl/1000*.1;
  mixture=mixedBufferPH({pKa:pair.pKa,acidMoles:recipe.acidMoles,baseMoles:recipe.baseMoles,addedHClMoles,addedNaOHMoles,finalVolumeL:recipe.finalVolumeL+(acidAddedMl+baseAddedMl)/1000});
 }catch(e){error=e.message;}
 return <section className="bm-lab wa-lab wa-stock-lab">
  <span className="aa-label">VIRTUAL LAB · ACTUAL STOCK VOLUMES</span><h3>Prepare a buffer from stock solutions</h3>
  <p>Plan real stock volumes for a chosen pH, concentration and final volume. Then add measured volumes of strong acid or base to observe the combined effects of neutralization <em>and dilution</em>.</p>
  <div className="wa-stock-form">
   <label>Buffer system<select value={system} onChange={e=>{setSystem(e.target.value);setTargetPH(e.target.value==='acetate'?'5.06':'7.40');}}>{Object.entries(bufferRecipeSystems).map(([id,p])=><option key={id} value={id}>{p.name}</option>)}</select></label>
   <label>Target pH<input type="number" min="1" max="12" step=".01" value={targetPH} onChange={e=>setTargetPH(e.target.value)}/></label>
   <label>Final buffer concentration (mM)<input type="number" min=".001" max="1000" step="any" value={totalMm} onChange={e=>setTotalMm(e.target.value)}/></label>
   <label>Final preparation volume (mL)<input type="number" min="1" max="5000" step="any" value={finalMl} onChange={e=>setFinalMl(e.target.value)}/></label>
   <label>{pair.stockAcid} stock (M)<input type="number" min=".001" max="2" step="any" value={acidStock} onChange={e=>setAcidStock(e.target.value)}/></label>
   <label>{pair.stockBase} stock (M)<input type="number" min=".001" max="2" step="any" value={baseStock} onChange={e=>setBaseStock(e.target.value)}/></label>
  </div>
  {error?<p className="wa-input-error" role="alert">{error}</p>:<>
   <div className="wa-stock-recipe">
    <h4>1 · Proposed preparation recipe</h4>
    <div className="wa-stock-results">
     <div><small>ACID : BASE MOLE RATIO</small><strong>1 : {recipe.ratio.toFixed(3)}</strong></div>
     <div><small>{pair.stockAcid.toUpperCase()} STOCK</small><strong>{mm(recipe.acidVolumeL)} mL</strong></div>
     <div><small>{pair.stockBase.toUpperCase()} STOCK</small><strong>{mm(recipe.baseVolumeL)} mL</strong></div>
     <div><small>WATER TO FINAL VOLUME</small><strong>{mm(recipe.waterVolumeL)} mL*</strong></div>
    </div>
    <p>Required total buffer = {fmt(recipe.totalMoles)} mol. Acid form = {fmt(recipe.acidMoles)} mol; base form = {fmt(recipe.baseMoles)} mol. Base/acid ratio = 10^({Number(targetPH).toFixed(2)} − {pair.pKa.toFixed(2)}) ≈ {recipe.ratio.toFixed(3)}.</p>
    <p className="wa-quant-footnote">*Calculated using additive liquid volumes. In a laboratory, mix the stocks, add less water than estimated, then bring to the specified final volume in a volumetric flask and verify pH.</p>
   </div>
   <div className="wa-stock-mixing">
    <h4>2 · Challenge the prepared buffer</h4>
    <p>After preparation, add 0.10 M HCl and/or 0.10 M NaOH. These extra solutions increase the actual final volume; they are not treated as fixed-volume concentration increments.</p>
    <div className="wa-stock-form two">
     <label>Added 0.10 M HCl (mL)<input type="number" min="0" max="2000" step="any" value={hclMl} onChange={e=>setHclMl(e.target.value)}/></label>
     <label>Added 0.10 M NaOH (mL)<input type="number" min="0" max="2000" step="any" value={naohMl} onChange={e=>setNaohMl(e.target.value)}/></label>
    </div>
    <div className="wa-stock-results">
     <div><small>NEW TOTAL VOLUME</small><strong>{(mixture.finalVolumeL*1000).toFixed(2)} mL</strong></div>
     <div><small>NEW TOTAL BUFFER CONC.</small><strong>{fmt(mixture.totalM)} M</strong></div>
     <div><small>EQUILIBRIUM pH</small><PHBadge ph={mixture.pH} small label="After addition"/></div>
     <div><small>STOICHIOMETRIC H–H ESTIMATE</small><strong>{mixture.hhEstimate===null?'Not valid after exhaustion':mixture.hhEstimate.toFixed(3)}</strong></div>
    </div>
    <p>Charge-balanced equilibrium concentrations: [{pair.acid}] ≈ {fmt(mixture.acidConcentration)} M; [{pair.base}] ≈ {fmt(mixture.baseConcentration)} M.</p>
   </div>
  </>}
  <p className="bm-disclaimer">Ideal 25 °C, isolated monoprotic two-state model. The phosphate calculation only represents the H₂PO₄⁻/HPO₄²⁻ pair (not full polyprotic speciation). Strong-acid/base stock solutions are assumed fully dissociated. Activity effects, volume contraction, temperature and CO₂ contamination can affect measured pH. Target pH may differ slightly after solving full equilibrium.</p>
 </section>;
}

export function GuidedNumericalPractice({topicId,level='practice'}){
 const problems=problemForTopic(topicId,level);
 const [index,setIndex]=useState(0),[stepIndex,setStepIndex]=useState(0);
 const [raw,setRaw]=useState(''),[feedback,setFeedback]=useState(null);
 const [statuses,setStatuses]=useState({});
 const [hint,setHint]=useState(false);
 if(problems.length===0)return null;
 const problem=problems[Math.min(index,problems.length-1)],current=problem.steps[stepIndex],key=problem.id+':'+stepIndex;
 const currentStatus=statuses[key],canAdvance=currentStatus==='correct'||currentStatus==='revealed';
 const solvedCount=problems.filter(p=>p.steps.every((_,i)=>['correct','revealed'].includes(statuses[p.id+':'+i]))).length;
 const totalSteps=problem.steps.length,finish=stepIndex===totalSteps-1;
 const resetTo=(newIndex,newStep=0)=>{setIndex(newIndex);setStepIndex(newStep);setRaw('');setFeedback(null);setHint(false);};
 const check=e=>{
  e.preventDefault();
  const value=numericalInput(raw);
  if(value===null){setFeedback({good:false,text:'Enter a finite numeric answer; scientific notation such as 1.2e-5 is supported.'});return;}
  const acceptable=Math.abs(value-current.answer)<=current.tolerance;
  if(acceptable){setStatuses(prev=>({...prev,[key]:'correct'}));setFeedback({good:true,text:'Correct within the stated numerical tolerance. Nice work—review the reasoning below.'});}
  else setFeedback({good:false,text:'Not quite. Check the units, the formula and whether you converted mM or mL to base units.'});
 };
 const reveal=()=>{setStatuses(prev=>({...prev,[key]:'revealed'}));setFeedback({good:true,text:'Solution revealed. Try the next step independently.'});};
 return <section className="wa-quant-practice" aria-label={level==='practice'?'Guided numerical practice':'Applied numerical challenges'}>
  <span className="aa-label">{level==='apply'?'APPLY · INTEGRATED QUANTITATIVE CHALLENGES':'PRACTICE · STEP-BY-STEP NUMERICAL PROBLEMS'}</span>
  <h3>{level==='apply'?'Work through an integrated challenge':'Solve with feedback, not just an answer key'}</h3>
  <p>These are original problems inspired by the skills needed for textbook-level biochemistry. Enter a number for each step, use a hint if necessary, and reveal the worked method only when ready. Decimal and scientific-notation entries are accepted. Progress within this activity lasts for this page visit.</p>
  <div className="wa-quant-question-menu" role="group" aria-label="Choose a quantitative problem">
   {problems.map((item,i)=><button key={item.id} type="button" className={index===i?'active':''} aria-pressed={index===i} onClick={()=>resetTo(i)}>
    {item.steps.every((_,j)=>statuses[item.id+':'+j])?'✓ ':''}{i+1}. {item.title}
   </button>)}
  </div>
  <div className="wa-quant-progress" aria-label={solvedCount+' of '+problems.length+' problems reviewed'}>
   <strong>{solvedCount} / {problems.length} problems completed</strong>
   <span>{problem.steps.length} calculation {problem.steps.length===1?'step':'steps'} in this problem</span>
  </div>
  <div className="wa-quant-question">
   <div className="wa-quant-question-head"><h4>{problem.title}</h4><span>Step {stepIndex+1} / {totalSteps}</span></div>
   <p>{problem.scenario}</p>
   <div className="wa-quant-step-track" aria-label="Steps completed">{problem.steps.map((_,i)=><span key={i} className={statuses[problem.id+':'+i]?'done':i===stepIndex?'current':''}/>)}</div>
   <form onSubmit={check} className="wa-quant-answer-form">
    <label htmlFor="wa-quant-answer">{current.prompt}</label>
    <div><input id="wa-quant-answer" type="text" inputMode="decimal" value={raw} onChange={e=>{setRaw(e.target.value);setFeedback(null);}} placeholder="Your numerical answer" autoComplete="off"/><span className="wa-quant-unit">{current.unit}</span>
     <button type="submit">Check answer</button></div>
   </form>
   <div className="wa-quant-actions">
    <button type="button" className="wa-quant-muted" onClick={()=>setHint(v=>!v)} aria-expanded={hint}>{hint?'Hide hint':'Give me a hint'}</button>
    <button type="button" className="wa-quant-muted" onClick={reveal} disabled={Boolean(currentStatus)}>Show worked solution</button>
   </div>
   {hint&&<div className="wa-quant-hint"><strong>Hint</strong><p>{current.hint}</p></div>}
   {feedback&&<p role="status" className={'wa-quant-feedback '+(feedback.good?'good':'try')}>{feedback.text}</p>}
   {canAdvance&&<div className="wa-quant-solution"><strong>Worked calculation</strong><p>{current.worked}</p><p className="wa-quant-exact">Expected: {fmt(current.answer,5)} {current.unit} · accepted numerical tolerance ±{fmt(current.tolerance,3)}</p></div>}
   <div className="wa-quant-navigation">
    <button type="button" className="wa-quant-muted" disabled={stepIndex===0} onClick={()=>resetTo(index,stepIndex-1)}>← Previous step</button>
    {!finish?<button type="button" disabled={!canAdvance} onClick={()=>resetTo(index,stepIndex+1)}>Next step →</button>:
     <button type="button" disabled={!canAdvance||index===problems.length-1} onClick={()=>resetTo(index+1)}>Next problem →</button>}
   </div>
   {finish&&canAdvance&&index===problems.length-1&&<p className="wa-quant-complete">You've reviewed all available problems in this set. You can revisit any problem from the selector above.</p>}
  </div>
  <p className="wa-quant-footnote">Numerical tolerances accommodate rounding. Revealing an answer marks a step as reviewed, not independently correct. Calculator models use ideal dilute aqueous chemistry at 25 °C; they are not substitutes for laboratory pH measurements.</p>
 </section>;
}

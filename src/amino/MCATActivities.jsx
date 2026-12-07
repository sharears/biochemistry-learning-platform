import React,{useMemo,useState} from 'react';
import PlotExportToolbar from '../water/PlotExportToolbar.jsx';
import CurveDragTarget from '../water/CurveDragTarget.jsx';
import {PHGradientRange} from '../water/PHCalculator.jsx';
import {PH_STOPS,phIndicatorColor} from '../water/phIndicator.js';
import '../water/water.css';
import MoleculeViewer from './MoleculeViewer.jsx';
import {aminoAcids,aminoByLetter,ionizationExamples,netCharge,isoelectricPoint} from './aminoData.js';
import {TITRATION_CHOICES,alphaStereoByLetter,peptideCharge,peptidePI,normalizePeptide,freeAminoTitration} from './mcatChemistry.js';
import './mcat.css';

const fmt=(v,n=3)=>Number(v).toPrecision(n);
const accepted=(v,target,tol=.12)=>String(v).trim()!==''&&Number.isFinite(Number(v))&&Math.abs(Number(v)-target)<=tol;
function SelectIdentity({item,locked,onAnswer}){
 const index=aminoAcids.findIndex(a=>a.one===item.one);
 const opts=[item.one,aminoAcids[(index+3)%20].one,aminoAcids[(index+8)%20].one,aminoAcids[(index+13)%20].one];
 return <div className="aa-mcat-answers">{opts.map((one,i)=><button key={one} type="button" onClick={()=>onAnswer(one)} disabled={locked!==null} className={locked===one?(one===item.one?'right':'wrong'):''}>{'ABCD'[i]}. {aminoByLetter[one].name}</button>)}</div>;
}
export function StructureRecognitionChallenge(){
 const [index,setIndex]=useState(0),[answer,setAnswer]=useState(null);
 const item=aminoAcids[index];
 const next=()=>{setIndex(i=>(i+1)%aminoAcids.length);setAnswer(null);};
 return <section className="aa-mcat-lab" aria-label="Amino acid molecular structure identification challenge">
  <span className="aa-label">MCAT FOUNDATION · MOLECULAR RECOGNITION</span>
  <h3>Identify the amino acid from its molecular structure</h3>
  <p>Examine the <strong>atom-and-bond connectivity</strong>, not a memorized letter code. Identify the α-carbon, α-amino group, carboxylate and R group. You can switch the molecule between 2D and 3D before answering.</p>
  <p className="aa-mcat-subtle">Structure {index+1} of 20 · all 20 standard amino acids included</p>
  <MoleculeViewer key={item.one} one={item.one} compact maskIdentity={answer===null}/>
  <SelectIdentity item={item} locked={answer} onAnswer={setAnswer}/>
  {answer!==null&&<div role="status" className={'aa-mcat-feedback '+(answer===item.one?'good':'try')}>
    <strong>{answer===item.one?'Correct!':'Not quite.'} {item.name} ({item.three}; {item.one}).</strong>
    <p>{item.property}. {item.note}</p>
  </div>}
  <div className="aa-mcat-actions"><button type="button" onClick={next}>Next structure →</button><button type="button" className="muted" onClick={()=>{setIndex(0);setAnswer(null);}}>Start again</button></div>
  <p className="aa-mcat-note">The underlying molecular drawing is the existing computational structure. Other hydrogens may be implicit; identifying a structure from its connectivity is distinct from predicting its protonation at a selected pH.</p>
 </section>;
}
function Fischer({one,configuration}){
 const left=configuration==='L'?'NH₃⁺':'H',right=configuration==='L'?'H':'NH₃⁺',name=aminoByLetter[one].sidechain;
 return <div className="aa-mcat-fischer">
  <svg viewBox="0 0 330 320" role="img" aria-label="Fischer projection with carboxyl group above alpha carbon, R group below, and horizontal amine/hydrogen substituents">
   <path d="M165 65 V255 M76 160 H254" fill="none" stroke="#769c87" strokeWidth="3" strokeLinecap="round"/>
   <circle cx="165" cy="160" r="9" fill="#398b66"/>
   <text x="165" y="42" textAnchor="middle" fontSize="18" fill="#275b43" fontWeight="800">COO⁻</text>
   <text x="165" y="279" textAnchor="middle" fontSize="18" fill="#275b43" fontWeight="800">R</text>
   <text x="165" y="304" textAnchor="middle" fontSize="12" fill="#708c79">{name.length>35?name.slice(0,33)+'…':name}</text>
   <text x="61" y="166" textAnchor="middle" fontSize="18" fill="#275b43" fontWeight="800">{left}</text>
   <text x="271" y="166" textAnchor="middle" fontSize="18" fill="#275b43" fontWeight="800">{right}</text>
   <text x="165" y="190" textAnchor="middle" fontSize="13" fill="#61846c">Cα</text>
  </svg>
  <PlotExportToolbar noun="diagram" fileBase={'chapter-4-'+one+'-'+configuration+'-fischer'} title={aminoByLetter[one].name+' '+configuration+' Fischer projection'}/>
  <p className="aa-mcat-note">Fischer convention: vertical bonds point away, horizontal bonds toward the viewer. The carboxylate is drawn at the top and R at the bottom.</p>
 </div>;
}
export function StereochemistryChallenge(){
 const stereos=['A','C','V','S','I','T','L','D','E','G'];
 const [idx,setIdx]=useState(0),[config,setConfig]=useState('L'),[guess,setGuess]=useState(null),[cip,setCip]=useState(null);
 const one=stereos[idx],a=alphaStereoByLetter[one];
 const correct=a.chiral?config:'achiral';
 const cipCorrect=a.chiral?a[config.toLowerCase()]:'achiral';
 const next=()=>{setIdx(i=>(i+1)%stereos.length);setConfig(c=>c==='L'?'D':'L');setGuess(null);setCip(null);};
 return <section className="aa-mcat-lab" aria-label="Amino acid stereochemistry challenge">
  <span className="aa-label">MCAT FOUNDATION · STEREOCHEMISTRY</span>
  <h3>Read the Fischer projection: L/D and α-carbon R/S</h3>
  <p>Use the projection to classify the <strong>α-carbon</strong>. Try L/D first, then assign the CIP R/S designation. Note that cysteine reverses the common L→S rule, and glycine is achiral.</p>
  <div className="aa-mcat-two">
   <div><p className="aa-mcat-subtle">Example {idx+1} of {stereos.length} · {a.name}</p><Fischer one={one} configuration={config}/></div>
   <div className="aa-mcat-challenge-steps">
    <h4>1 · What is its L/D configuration?</h4>
    <div className="aa-mcat-answers">{['L','D','achiral'].map(x=><button type="button" key={x} disabled={guess!==null} className={guess===x?(guess===correct?'right':'wrong'):''} onClick={()=>setGuess(x)}>{x}</button>)}</div>
    {guess!==null&&<p className={'aa-mcat-feedback '+(guess===correct?'good':'try')}>{guess===correct?'Correct.':'Try the next example.'} The α-center is {correct}.</p>}
    <h4>2 · What is the α-carbon CIP assignment?</h4>
    <div className="aa-mcat-answers">{['R','S','achiral'].map(x=><button type="button" key={x} disabled={cip!==null} className={cip===x?(cip===cipCorrect?'right':'wrong'):''} onClick={()=>setCip(x)}>{x}</button>)}</div>
    {cip!==null&&<div className={'aa-mcat-feedback '+(cip===cipCorrect?'good':'try')} role="status"><strong>α-carbon: {cipCorrect}</strong><p>{a.note||'Most L proteinogenic amino acids have an S α-carbon. Cysteine is the important R exception. D/L uses relative stereochemistry, not the sign of optical rotation.'}</p></div>}
    <div className="aa-mcat-actions"><button onClick={next} type="button">Next Fischer projection →</button></div>
   </div>
  </div>
  <p className="aa-mcat-note">This exercise assigns only the α-carbon. Isoleucine and threonine have an additional stereogenic center that is not shown or assigned by this projection; full molecular stereochemistry requires both centers.</p>
 </section>;
}
export function ChargePredictionChallenge(){
 const species=['G','D','K','H','E','R','C','Y','A'];
 const [idx,setIdx]=useState(0),[ph,setPh]=useState(7),[guess,setGuess]=useState(''),[checked,setChecked]=useState(false);
 const one=species[idx],n=netCharge(one,ph);
 return <section className="aa-mcat-lab" aria-label="Predict charge before revealing result">
  <span className="aa-label">PREDICT → CALCULATE → EXPLAIN</span>
  <h3>Predict an amino acid's average charge</h3>
  <p>Choose a free amino acid and pH. Predict the net charge to two decimal places <strong>before revealing</strong> the independent-site equilibrium model result.</p>
  <div className="aa-mcat-two">
   <label>Amino acid<select value={one} onChange={e=>{setIdx(species.indexOf(e.target.value));setChecked(false);setGuess('');}}>{species.map(k=><option key={k} value={k}>{aminoByLetter[k].name}</option>)}</select></label>
   <label>Solution pH <strong>{ph.toFixed(1)}</strong><PHGradientRange id="aa-mcat-charge-prediction-ph" min={0} max={14} step={.1} value={ph} onChange={v=>{setPh(v);setChecked(false);setGuess('');}}/></label>
  </div>
  <form className="aa-mcat-prediction" onSubmit={e=>{e.preventDefault();setChecked(true);}}><label htmlFor="aa-predicted-charge">Average net charge (e.g. −0.90)</label><div><input id="aa-predicted-charge" type="number" step="any" min="-3" max="3" value={guess} onChange={e=>{setGuess(e.target.value);setChecked(false);}}/><button disabled={guess.trim()===''||!Number.isFinite(Number(guess))} type="submit">Check prediction</button></div></form>
  {checked&&<div role="status" className={'aa-mcat-feedback '+(accepted(guess,n,.12)?'good':'try')}><strong>{accepted(guess,n,.12)?'Correct within rounding!':'Compare your prediction with the model.'} Average net charge: {n>=0?'+':''}{n.toFixed(3)}.</strong><p>The protonated α-amino group contributes positive charge, the deprotonated α-carboxyl group contributes negative charge, and ionizable side chains add their population-weighted contributions. A single molecule still has an integer formal charge.</p></div>}
 </section>;
}
function Curve({one,c,v,b,eq,onEquivalentsChange}){
 const totalSites=ionizationExamples[one].side?3:2,end=totalSites+.5;
 const curve=useMemo(()=>Array.from({length:75},(_,i)=>freeAminoTitration(one,c,v,b,end*i/74)),[one,c,v,b,end]);
 const w=750,h=300,l=58,r=22,t=18,bottom=43;
 const X=x=>l+x/end*(w-l-r),Y=y=>t+(14-Math.max(0,Math.min(14,y)))/14*(h-t-bottom);
 const points=curve.map((s,i)=>(i?'L':'M')+X(s.equivalents).toFixed(1)+' '+Y(s.pH).toFixed(1)).join(' ');
 const selected=freeAminoTitration(one,c,v,b,eq);
 return <div className="aa-mcat-chart-scroller"><svg viewBox={'0 0 '+w+' '+h} role="group" aria-label={'Calculated pH versus NaOH equivalents for '+aminoByLetter[one].name+' fully protonated amino-acid chloride salt. The curve is colored by the universal pH indicator scale.'}>
  <defs><linearGradient id="aa-mcat-titration-ph-gradient" x1="0" y1={Y(14)} x2="0" y2={Y(0)} gradientUnits="userSpaceOnUse">
    {PH_STOPS.slice().reverse().map(([p,color])=><stop key={p} offset={((14-p)/14*100).toFixed(3)+'%'} stopColor={color}/>)}
  </linearGradient></defs>
  <text x="18" y={(t+h-bottom)/2} transform={'rotate(-90 18 '+((t+h-bottom)/2)+')'} textAnchor="middle" fontSize="15" fontWeight="700" fill="#436d55">pH</text>
  {[0,2,4,6,8,10,12,14].map(p=><g key={p}><line x1={l} x2={w-r} y1={Y(p)} y2={Y(p)} stroke="#e1e9e2"/><text x={l-7} y={Y(p)+4} textAnchor="end" fontSize="12" fill="#567963">{p}</text></g>)}
  {Array.from({length:totalSites+1},(_,i)=>i).map(n=><g key={n}><line x1={X(n)} x2={X(n)} y1={t} y2={h-bottom} stroke="#b4d1c0" strokeDasharray="4 5"/><text x={X(n)} y={h-bottom+17} textAnchor="middle" fontSize="12" fill="#5d806b">{n}</text></g>)}
  <path d={points} fill="none" stroke="url(#aa-mcat-titration-ph-gradient)" strokeWidth="3.8" strokeLinejoin="round" strokeLinecap="round"/>
  <line x1={X(eq)} x2={X(eq)} y1={t} y2={h-bottom} stroke="#264f41" strokeWidth="1.8" strokeDasharray="4 4"/>
  <circle cx={X(eq)} cy={Y(selected.pH)} r="7" fill={phIndicatorColor(selected.pH)} stroke="#284f41" strokeWidth="2"/>
  <CurveDragTarget left={l} right={w-r} top={t} bottom={h-bottom}
    value={eq} min={0} max={end} step={.05}
    onChange={v=>onEquivalentsChange(Math.round(v*20)/20)}
    label="Choose NaOH equivalents directly on the amino acid titration curve"
    valueText={eq.toFixed(2)+' NaOH equivalents'}/>
  <text x={w/2} y={h-7} textAnchor="middle" fontSize="14" fontWeight="700" fill="#436d55">NaOH equivalents per mole of amino acid</text>
 </svg><PlotExportToolbar fileBase={'chapter-4-'+one+'-amino-acid-titration'} title={aminoByLetter[one].name+' titration with NaOH'}/>
 <p className="aa-plot-interaction-hint">Click or drag along the curve to change the NaOH equivalents. The external slider stays synchronized. Curve colors follow the approximate universal pH indicator scale; they do not represent the color of a solution without an indicator.</p>
 </div>;
}
export function AminoTitrationLab(){
 const [one,setOne]=useState('G'),[c,setC]=useState('0.050'),[v,setV]=useState('100'),[b,setB]=useState('0.100'),[eq,setEq]=useState(1);
 const conc=Number(c),vol=Number(v),base=Number(b),valid=[c,v,b].every(s=>s.trim()!==''&&Number.isFinite(Number(s)))&&conc>=.000001&&conc<=1&&vol>=.1&&vol<=1000&&base>=.000001&&base<=5;
 const opts={c:valid?conc:.05,v:valid?vol/1000:.1,b:valid?base:.1};
 const sites=ionizationExamples[one].side?3:2,end=sites+.5;
 const now=freeAminoTitration(one,opts.c,opts.v,opts.b,Math.min(eq,end));
 const p=ionizationExamples[one],pKas=[p.carboxyl,p.amino,...(p.side?[p.side.pKa]:[])].sort((a,b)=>a-b);
 return <section className="aa-mcat-lab" aria-label="Free amino acid titration laboratory">
  <span className="aa-label">PHASE 1 · AMINO ACID TITRATION LAB</span>
  <h3>Titrate a free amino acid: pH versus base added</h3>
  <p>Start with an idealized <strong>fully protonated amino-acid chloride salt</strong>, then add NaOH. The model conserves the amino acid, chloride counterions, sodium and water charge as solution volume increases. It reuses the free-amino-acid pKa model from Chapter 4, building on the mass/charge-balance principles from Chapter 2.</p>
  <div className="aa-mcat-controls">
   <label>Free amino acid<select value={one} onChange={e=>{setOne(e.target.value);setEq(1);}}>{TITRATION_CHOICES.map(x=><option key={x} value={x}>{aminoByLetter[x].name}</option>)}</select></label>
   <label>Initial concentration (M)<input type="number" min=".000001" max="1" step="any" value={c} onChange={e=>setC(e.target.value)}/></label>
   <label>Initial volume (mL)<input type="number" min=".1" max="1000" step="any" value={v} onChange={e=>setV(e.target.value)}/></label>
   <label>NaOH stock (M)<input type="number" min=".000001" max="5" step="any" value={b} onChange={e=>setB(e.target.value)}/></label>
  </div>
  {!valid&&<p className="aa-mcat-feedback try" role="alert">Enter valid positive concentrations and volumes. The example model is displayed until corrected.</p>}
  <label className="aa-mcat-slider">NaOH added: <strong>{Math.min(eq,end).toFixed(2)} equivalents</strong><input type="range" min="0" max={end} step=".05" value={Math.min(eq,end)} onChange={e=>setEq(Number(e.target.value))}/></label>
  <Curve one={one} c={opts.c} v={opts.v} b={opts.b} eq={Math.min(eq,end)} onEquivalentsChange={setEq}/>
  <div className="aa-mcat-metrics"><div><small>Calculated pH</small><strong>{now.pH.toFixed(2)}</strong></div><div><small>NaOH volume added</small><strong>{(now.baseVolumeL*1000).toFixed(2)} mL</strong></div><div><small>Final volume</small><strong>{(now.finalVolumeL*1000).toFixed(2)} mL</strong></div><div><small>Mean net charge</small><strong>{now.net.toFixed(2)}</strong></div></div>
  <div className="aa-mcat-group-list">{pKas.map((pk,i)=><span key={i}>pKa {i+1}: {pk.toFixed(2)}</span>)}<span>Estimated free-amino-acid pI: {isoelectricPoint(one).toFixed(2)}</span></div>
  <details className="aa-mcat-explain"><summary>How does this differ from merely selecting a pH?</summary><p>The pH slider above in the original Charge Lab chooses the pH externally and reports equilibrium fractions. Here, the independent variable is NaOH equivalents. For each NaOH addition, the model solves electroneutrality with Na⁺, Cl⁻, H⁺ and OH⁻, along with all amino-acid groups. Titrant addition increases total volume. Apparent midpoint pH values need not exactly equal every isolated pKa when ionizations overlap.</p><p>Computed charge is a population mean; actual molecules have integer charges. The illustrative free-amino-acid site pKa values are not those of residues in a protein. A real preparation may differ through activity, counterions, concentration, solvation and temperature.</p></details>
 </section>;
}
export function PeptideChargeLab(){
 const [seq,setSeq]=useState('GHK'),[ph,setPh]=useState(7),[guess,setGuess]=useState(''),[checked,setChecked]=useState(false),[reveal,setReveal]=useState(false);
 let model=null,pi=null,error='';
 try{model=peptideCharge(seq,ph);pi=peptidePI(seq);}catch(e){error=e.message;}
 const active=reveal||checked,changeSeq=e=>{setSeq(e.target.value.toUpperCase());setGuess('');setChecked(false);setReveal(false);};
 return <section className="aa-mcat-lab" aria-label="Short peptide charge and isoelectric point laboratory">
  <span className="aa-label">PHASE 1 · PEPTIDE CHARGE AND pI</span><h3>Predict the charge of an entire peptide</h3>
  <p>Enter a short N→C sequence using one-letter amino-acid codes. This model counts each <strong>ionizable side chain</strong> and the <strong>two free termini only once</strong>. Internal peptide backbone amides are not free amino or carboxyl groups.</p>
  <div className="aa-mcat-controls">
   <label>Peptide sequence (1–12 letters)<input type="text" maxLength={24} value={seq} onChange={changeSeq} placeholder="GHK, KED, GG" autoCapitalize="characters"/></label>
   <label>Solution pH: <strong>{ph.toFixed(1)}</strong><input type="range" min="0" max="14" step=".1" value={ph} onChange={e=>{setPh(Number(e.target.value));setGuess('');setChecked(false);setReveal(false);}}/></label>
  </div>
  <div className="aa-mcat-examples" role="group" aria-label="Try an example peptide">{['GHK','KED','GG','DDK','CWHY'].map(s=><button key={s} type="button" onClick={()=>changeSeq({target:{value:s}})}>{s}</button>)}</div>
  {error?<p className="aa-mcat-feedback try" role="alert">{error}</p>:<>
   <p className="aa-mcat-subtle">N → {model.sequence.split('').join(' – ')} → C · {model.sequence.length} residues · {model.sequence.length-1} backbone peptide bonds</p>
   <form className="aa-mcat-prediction" onSubmit={e=>{e.preventDefault();setChecked(true);}}><label htmlFor="aa-peptide-charge-guess">Predict mean net charge at pH {ph.toFixed(1)}</label><div><input id="aa-peptide-charge-guess" type="number" step="any" min="-14" max="14" value={guess} onChange={e=>{setGuess(e.target.value);setChecked(false);setReveal(false);}} placeholder="e.g. +0.35"/><button type="submit" disabled={guess.trim()===''||!Number.isFinite(Number(guess))}>Check charge</button><button type="button" className="muted" onClick={()=>setReveal(true)}>Reveal calculation</button></div></form>
   {active&&<div className="aa-mcat-revealed" role="status">
    {checked&&<p className={'aa-mcat-feedback '+(accepted(guess,model.net,.15)?'good':'try')}>{accepted(guess,model.net,.15)?'Correct within rounding.':'Review the separate group contributions below.'}</p>}
    <div className="aa-mcat-metrics"><div><small>Mean net charge</small><strong>{model.net.toFixed(3)}</strong></div><div><small>Predominant-site charge</small><strong>{model.dominantCharge}</strong></div><div><small>Estimated pI</small><strong>{pi.toFixed(2)}</strong></div><div><small>Ionizable side chains</small><strong>{model.sideChains}</strong></div></div>
    <div className="aa-mcat-table-scroll"><table className="aa-mcat-table"><thead><tr><th>Site</th><th>pKa</th><th>Protonated</th><th>Deprotonated</th><th>Mean charge contribution</th></tr></thead><tbody>{model.contributions.map(g=><tr key={g.id}><th scope="row">{g.label}</th><td>{g.pKa.toFixed(2)}</td><td>{(g.protonatedFraction*100).toFixed(1)}%</td><td>{(g.deprotonatedFraction*100).toFixed(1)}%</td><td>{g.contribution>0?'+':''}{g.contribution.toFixed(3)}</td></tr>)}</tbody></table></div>
    <p className="aa-mcat-note">The predicted pI is the pH where the <em>sum of mean charges</em> equals zero, calculated by bisection; it is not necessarily the mean of two preselected pKa values for a peptide.</p>
   </div>}
  </>}
  <p className="aa-mcat-note">Approximate independent-site model: free N-terminus pKa 9.0, C-terminus pKa 2.2, side-chain pKa values from Chapter 4. These are not universal measurements: sequence and tertiary context can shift pKa values. This assumes a linear unmodified peptide with free N/C termini, not capped peptides or crosslinks.</p>
 </section>;
}

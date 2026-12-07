import React,{useState} from 'react';
import {PHGradientRange} from '../water/PHCalculator.jsx';
import PlotExportToolbar from '../water/PlotExportToolbar.jsx';
import {aminoAcids,aminoByLetter} from './aminoData.js';
import {
 peptideReaction,disulfideReaction,aminoSubstitution,separationPrediction,
 ionExchangeReference,aminoSynthesisReference
} from './phase2Chemistry.js';
import './phase2.css';

const formatted=v=>(v>0?'+':'')+v.toFixed(3);

export function PeptideReactionLab(){
 const [seq,setSeq]=useState('GAS'),[mode,setMode]=useState('formation'),[progress,setProgress]=useState(1);
 const [answer,setAnswer]=useState(''),[checked,setChecked]=useState(false);
 let result=null,error='';
 try{result=peptideReaction(seq,mode,Math.min(progress,Math.max(0,seq.replace(/[\s-]/g,'').length-1)));}
 catch(e){error=e.message;}
 const changeSequence=e=>{setSeq(e.target.value.toUpperCase());setProgress(0);setAnswer('');setChecked(false);};
 const changeMode=which=>{setMode(which);setProgress(0);setAnswer('');setChecked(false);};
 const status=result?mode==='formation'?'Connect residues from N to C and release one H₂O per new peptide bond.':'Cleave peptide bonds from the C end; each bond hydrolysis formally consumes one H₂O.':'';
 const target=result?(mode==='formation'?result.waterReleased:result.waterConsumed):0;
 return <section className="aa-mcat-lab aa-p2-lab" aria-label="Interactive peptide bond formation and hydrolysis laboratory">
  <span className="aa-label">CHAPTER 4 · PHASE 2 · REACTION CHEMISTRY</span>
  <h3>Peptide bond formation and hydrolysis</h3>
  <p>Follow a linear N→C peptide through stepwise <strong>condensation</strong> or <strong>hydrolysis</strong>. Learn how the number of amide bonds, independent molecular fragments and water molecules are related.</p>
  <div className="aa-p2-controls">
   <label>Peptide sequence (2–12 residues)<input type="text" maxLength="16" value={seq} onChange={changeSequence} placeholder="GAS" autoCapitalize="characters"/></label>
   <label>Reaction direction<select value={mode} onChange={e=>changeMode(e.target.value)}><option value="formation">Condensation: build peptide</option><option value="hydrolysis">Hydrolysis: cleave peptide</option></select></label>
  </div>
  {result?.sequence.length<2&&<p role="alert" className="aa-p2-error">Enter at least two residues to explore peptide bond chemistry.</p>}
  {error?<p role="alert" className="aa-p2-error">{error}</p>:result&&<>
   <div className="aa-p2-equation"><strong>{mode==='formation'?'Overall condensation':'Overall hydrolysis'}</strong><span>{mode==='formation'
    ? result.sequence.length+' free amino acids → '+result.sequence.length+'-residue peptide + '+result.completePeptideBonds+' H₂O'
    :result.sequence.length+'-residue peptide + '+result.completePeptideBonds+' H₂O → '+result.sequence.length+' free amino acids'}</span>
   </div>
   <label className="aa-p2-range">Reaction steps completed: <strong>{result.steps} of {result.maximumSteps}</strong><input type="range" min="0" max={result.maximumSteps} step="1" value={result.steps} onChange={e=>{setProgress(Number(e.target.value));setAnswer('');setChecked(false);}}/></label>
   <div className="aa-p2-fragments" aria-label={'Current fragments: '+result.fragments.join(', ')}>
    {result.fragments.map((fragment,i)=><span key={i}><small>{fragment.length>1?'Connected peptide':'Free amino acid'}</small><strong>N–{fragment.split('').map(one=>aminoByLetter[one].three).join('–')}–C</strong></span>)}
   </div>
   <div className="aa-p2-metrics">
    <div><small>Existing peptide bonds</small><strong>{result.formedBonds}</strong></div>
    <div><small>Separate molecules</small><strong>{result.fragmentCount}</strong></div>
    <div><small>Steps completed</small><strong>{result.steps}</strong></div>
   </div>
   <form className="aa-p2-predict" onSubmit={e=>{e.preventDefault();setChecked(true);}}>
    <label htmlFor="aa-p2-water-predict">Predict how many H₂O molecules have been {mode==='formation'?'released':'consumed'} so far.</label>
    <div><input id="aa-p2-water-predict" type="number" min="0" max="12" step="1" value={answer} onChange={e=>{setAnswer(e.target.value);setChecked(false);}} placeholder="Your prediction"/>
    <button type="submit" disabled={answer.trim()===''||!Number.isInteger(Number(answer))}>Check</button></div>
   </form>
   {checked&&<p role="status" className={'aa-p2-feedback '+(Number(answer)===target?'good':'try')}>
    {Number(answer)===target?'Correct.':'Not quite.'} {target} H₂O molecule(s) {mode==='formation'?'released':'consumed'}; each new or cleaved amide bond corresponds to one water molecule in the overall reaction.
   </p>}
   <div className="aa-p2-chemistry"><strong>Which atoms are involved?</strong>
    <p>Condensation: R¹–C(=O)–<u>OH</u> + <u>H</u>–N(H)–R² → R¹–C(=O)–N(H)–R² + H₂O. The carboxyl OH and an amino H account for the water in this bookkeeping equation. Hydrolysis reverses the connectivity change, with water incorporated across the cleaved amide bond.</p>
    <p>{status} This is an overall stoichiometric diagram; spontaneous uncatalyzed synthesis in water is not implied. In cells, peptide synthesis requires ribosomal machinery and activated substrates.</p>
   </div>
  </>}
  <p className="aa-mcat-note">Each peptide bond is an amide with resonance-restricted rotation. This schematic counts bonds and water, not atom-complete reaction intermediates or reaction rates.</p>
 </section>;
}

export function DisulfideRedoxLab(){
 const [count,setCount]=useState(4),[pairs,setPairs]=useState(1);
 const state=disulfideReaction(count,Math.min(pairs,Math.floor(count/2)));
 return <section className="aa-mcat-lab aa-p2-lab" aria-label="Cysteine oxidation and disulfide reduction laboratory">
  <span className="aa-label">CHAPTER 4 · PHASE 2 · DISULFIDE CHEMISTRY</span>
  <h3>Oxidize cysteine thiols to disulfides</h3>
  <p>Two cysteine thiols (R–SH) can be oxidized to form one S–S bond. Reversing the redox process reduces the disulfide back to two thiols. <strong>Neither reaction hydrolyzes a peptide bond.</strong></p>
  <div className="aa-p2-controls">
   <label>Available cysteine thiols<select value={count} onChange={e=>{setCount(Number(e.target.value));setPairs(0);}}>{[2,4,6,8].map(n=><option key={n} value={n}>{n} cysteine –SH groups</option>)}</select></label>
   <label>Disulfide links formed<select value={state.linkedPairs} onChange={e=>setPairs(Number(e.target.value))}>{Array.from({length:state.maxPairs+1},(_,i)=><option key={i} value={i}>{i} link{i===1?'':'s'}</option>)}</select></label>
  </div>
  <div className="aa-p2-disulfide-layout">
   <div className="aa-p2-chain-visual" aria-label={state.linkedPairs+' disulfide bonds and '+state.freeThiols+' free thiols'}>
    {Array.from({length:state.linkedPairs},(_,i)=><div className="aa-p2-bond-pair" key={i}><span>R–S</span><b>–</b><span>S–R</span><small>Disulfide {i+1}</small></div>)}
    {Array.from({length:state.freeThiols},(_,i)=><span className="aa-p2-thiol" key={i}>R–SH</span>)}
   </div>
   <div className="aa-p2-metrics">
    <div><small>S–S bonds</small><strong>{state.linkedPairs}</strong></div>
    <div><small>Free –SH groups</small><strong>{state.freeThiols}</strong></div>
    <div><small>Thiols oxidized</small><strong>{state.oxidizedThiols}</strong></div>
   </div>
  </div>
  <div className="aa-p2-equation"><strong>Balanced oxidation half-reaction (acidic-solution bookkeeping)</strong>
   <span>2 R–SH → R–S–S–R + 2 H⁺ + 2 e⁻</span>
   <strong>Reduction is the reverse: add 2 H⁺ and 2 e⁻ per disulfide.</strong>
  </div>
  <p className="aa-p2-explain">For {state.linkedPairs} formed links, {state.oxidizedThiols} thiols have been oxidized and the half-reaction produces {state.hydrogenIonsReleased} H⁺ and {state.electronsReleased} e⁻. Disulfides may connect two positions in one chain or two chains; geometry and redox environment determine which pairs can actually form.</p>
  <p className="aa-mcat-note">This is chemical stoichiometry, not a prediction that all cysteine residues in a protein pair. At physiological pH, protonation and redox partners affect the mechanism; chemical reductants such as DTT or TCEP are commonly used to break disulfides.</p>
 </section>;
}

export function MutationExplorer(){
 const [sequence,setSequence]=useState('AKD'),[position,setPosition]=useState(2);
 const [replacement,setReplacement]=useState('E'),[pH,setPH]=useState(7);
 const [reveal,setReveal]=useState(false),[prediction,setPrediction]=useState('');
 let result=null,error='';
 try{result=aminoSubstitution(sequence,Math.min(position,Math.max(1,sequence.replace(/[\s-]/g,'').length)),replacement,pH);}
 catch(e){error=e.message;}
 const change=e=>{setSequence(e.target.value.toUpperCase());setPosition(1);setReveal(false);setPrediction('');};
 return <section className="aa-mcat-lab aa-p2-lab" aria-label="Amino acid substitution explorer">
  <span className="aa-label">CHAPTER 4 · PHASE 2 · STRUCTURE–FUNCTION REASONING</span>
  <h3>Replace one residue and predict what changes</h3>
  <p>Compare the functional groups and estimated charge/pI of a short peptide before and after one amino-acid substitution. Start with chemical predictions; <strong>protein folding and function require structural and experimental context</strong>.</p>
  <div className="aa-p2-controls">
   <label>Original peptide (1–12 residues)<input type="text" maxLength="16" value={sequence} onChange={change} autoCapitalize="characters"/></label>
   <label>Position to replace<select value={result?.position??position} disabled={!result} onChange={e=>{setPosition(Number(e.target.value));setReveal(false);setPrediction('');}}>{result&&[...result.sequence].map((aa,i)=><option key={i} value={i+1}>{i+1} · {aminoByLetter[aa].name}</option>)}</select></label>
   <label>Replacement amino acid<select value={replacement} onChange={e=>{setReplacement(e.target.value);setReveal(false);setPrediction('');}}>{aminoAcids.map(a=><option key={a.one} value={a.one}>{a.name} ({a.one})</option>)}</select></label>
   <label>pH <strong>{pH.toFixed(1)}</strong><PHGradientRange id="aa-substitution-ph" min={0} max={14} step={.1} value={pH} onChange={v=>{setPH(v);setReveal(false);setPrediction('');}}/></label>
  </div>
  {error?<p role="alert" className="aa-p2-error">{error}</p>:result&&<>
   <div className="aa-p2-mutation-seq">
    <div><small>BEFORE</small><strong>N – {result.sequence.split('').join(' – ')} – C</strong></div>
    <div><small>AFTER</small><strong>N – {result.mutatedSequence.split('').join(' – ')} – C</strong></div>
   </div>
   <div className="aa-p2-profile-cards">
    {[['Original residue',result.from,result.beforeFeature],['Replacement residue',result.to,result.afterFeature]].map(([label,aa,feature])=><div key={label}>
     <small>{label}</small><h4>{aa.name} ({aa.three})</h4><p><strong>{feature.group}</strong> · {feature.type}</p><p>{feature.interactions}</p>
    </div>)}
   </div>
   <fieldset className="aa-p2-forecast"><legend>Before seeing the prediction, which way should the peptide's net charge change?</legend>
    {['more positive','more negative','negligible change'].map(x=><label key={x}><input type="radio" name="aa-p2-mutation-prediction" value={x} checked={prediction===x} onChange={()=>{setPrediction(x);setReveal(false);}}/>{x}</label>)}
   </fieldset>
   <div className="aa-mcat-actions"><button type="button" onClick={()=>setReveal(true)}>Compare modeled charges and pI</button></div>
   {reveal&&<div role="status">
    <div className="aa-p2-metrics">
     <div><small>Charge before at pH {pH.toFixed(1)}</small><strong>{formatted(result.beforeNet)}</strong></div>
     <div><small>Charge after</small><strong>{formatted(result.afterNet)}</strong></div>
     <div><small>Δ mean charge</small><strong>{formatted(result.deltaNet)}</strong></div>
     <div><small>pI: before → after</small><strong>{result.beforePI.toFixed(2)} → {result.afterPI.toFixed(2)}</strong></div>
    </div>
    <p className={'aa-p2-feedback '+(!prediction?'try':(prediction===(result.deltaNet>.1?'more positive':result.deltaNet<-.1?'more negative':'negligible change')?'good':'try'))}>
     {prediction?(prediction===(result.deltaNet>.1?'more positive':result.deltaNet<-.1?'more negative':'negligible change')?'Your prediction matches the model.':'Review your prediction using the charge difference.'):'You can make a prediction first next time.'}
     {' '}The modeled change is {formatted(result.deltaNet)} charge units, and ΔpI = {formatted(result.deltaPI)}.
    </p>
   </div>}
   <p className="aa-p2-explain">{result.unchanged?'This is an unchanged control sequence.':'The substitution changes the side-chain functional group from '+result.beforeFeature.group+' to '+result.afterFeature.group+'.'} {result.afterFeature.note} The mean charge and pI are approximate; the substitution might or might not affect real protein stability or activity depending on burial, partners and local conformation.</p>
  </>}
  <p className="aa-mcat-note">The model assumes an unmodified linear peptide with free N/C termini and independent-site pKa values; local protein structure, ion binding and sequence interactions are not predicted. A mutation never guarantees improved or impaired function by itself.</p>
 </section>;
}

const samplesDefault=['KK','EE','GHK'];
export function PeptideSeparationLab(){
 const [samples,setSamples]=useState(samplesDefault),[pH,setPH]=useState(7),[mode,setMode]=useState('gel');
 const parsed=samples.map(s=>{try{return separationPrediction(s,pH);}catch(e){return {error:e.message,sequence:s};}});
 const valid=parsed.every(p=>!p.error);
 const choose=(i,value)=>setSamples(prev=>prev.map((x,j)=>j===i?value.toUpperCase():x));
 const width=740,height=mode==='ief'?335:310,cx=369,left=95,right=638;
 return <section className="aa-mcat-lab aa-p2-lab" aria-label="Virtual peptide electrophoresis and isoelectric focusing lab">
  <span className="aa-label">CHAPTER 4 · PHASE 2 · ELECTROPHORETIC SEPARATION</span>
  <h3>Predict peptide migration from charge and pI</h3>
  <p>Choose three unmodified peptides and a buffer pH. Predict the <strong>direction</strong> of migration in an electric field. Compare conventional electrophoresis with a conceptual isoelectric focusing (IEF) gradient, then examine ion-exchange binding.</p>
  <div className="aa-p2-controls">
   {samples.map((s,i)=><label key={i}>Peptide {i+1} (1–12 residues)<input value={s} maxLength="16" type="text" onChange={e=>choose(i,e.target.value)} autoCapitalize="characters"/></label>)}
   <label>Buffer pH <strong>{pH.toFixed(1)}</strong><PHGradientRange id="aa-separation-buffer-ph" min={0} max={14} step={.1} value={pH} onChange={setPH}/></label>
  </div>
  <div className="aa-p2-view-modes" role="group" aria-label="Choose a separation view">
   <button type="button" className={mode==='gel'?'active':''} aria-pressed={mode==='gel'} onClick={()=>setMode('gel')}>Electrophoresis</button>
   <button type="button" className={mode==='ief'?'active':''} aria-pressed={mode==='ief'} onClick={()=>setMode('ief')}>Isoelectric focusing</button>
  </div>
  {!valid?<p className="aa-p2-error" role="alert">Enter 1–12 standard one-letter codes for each peptide. {parsed.filter(x=>x.error).map((x,i)=>x.error).join(' ')}</p>:
   <>
    <div className="aa-p2-separation-visual">
     <svg viewBox={'0 0 '+width+' '+height} role="img" aria-label={mode==='gel'?'Illustrative electrophoresis: negative cathode left, positive anode right; bands based on peptide charge sign.':'Illustrative isoelectric focusing: acidic anode on the left, basic cathode on the right; bands focus at their pI.'}>
      <rect x="67" y="62" width="620" height="210" rx="11" fill="#f0f7f3" stroke="#bad8c4" strokeWidth="2"/>
      {mode==='gel'?<>
       <text x="72" y="30" fontSize="17" fontWeight="800" fill="#426a56">− Cathode</text>
       <text x="670" y="30" textAnchor="end" fontSize="17" fontWeight="800" fill="#426a56">+ Anode</text>
       <line x1={cx} x2={cx} y1="62" y2="272" stroke="#799e8a" strokeDasharray="5 5" strokeWidth="2"/>
       <text x={cx} y="290" fontSize="12" fill="#6f8d78" textAnchor="middle">Loading origin</text>
      </>:<>
       <text x="72" y="30" fontSize="16" fontWeight="800" fill="#426a56">+ Anode · acidic</text>
       <text x="670" y="30" fontSize="16" fontWeight="800" textAnchor="end" fill="#426a56">− Cathode · basic</text>
       {Array.from({length:9},(_,i)=>i).map(i=><g key={i}><line x1={left+(right-left)*i/8} x2={left+(right-left)*i/8} y1="62" y2="272" stroke="#d1e2d5"/><text x={left+(right-left)*i/8} y="291" textAnchor="middle" fontSize="12" fill="#708d79">{2+i*1.25}</text></g>)}
       <text x={(left+right)/2} y="320" textAnchor="middle" fontSize="13" fontWeight="700" fill="#436d55">pH gradient (2–12)</text>
      </>}
      {parsed.map((s,i)=>{
       const y=105+i*59;
       const focusX=left+Math.max(0,Math.min(1,(s.pI-2)/10))*(right-left);
       const x=mode==='gel'?cx+(s.direction==='anode'?1:s.direction==='cathode'?-1:0)*s.extent*205:focusX;
       return <g key={i}>
        <line x1="72" x2="686" y1={y+21} y2={y+21} stroke="#d0e0d5"/>
        <text x="79" y={y-9} fontSize="12" fontWeight="800" fill="#527966">{s.sequence}</text>
        <rect x={x-21} y={y-4} rx="7" width="42" height="16" fill={['#3e91a2','#b88643','#7c7ab7'][i]} fillOpacity=".88" stroke="#fff" strokeWidth="1"/>
        <text x={x} y={y+8} fontSize="11" textAnchor="middle" fill="#fff" fontWeight="700">{i+1}</text>
       </g>;
      })}
     </svg>
     <PlotExportToolbar noun="diagram" fileBase={'chapter-4-peptide-'+(mode==='gel'?'electrophoresis':'isoelectric-focusing')} title={mode==='gel'?'Illustrative peptide electrophoresis':'Illustrative peptide isoelectric focusing'}/>
     <p className="aa-mcat-note">{mode==='gel'?
      'Visualization encodes charge sign and a capped qualitative trend, not actual speed, mass-to-charge mobility or distance. Bands start at the center and move toward the oppositely charged electrode.':
      'The pH gradient runs from pH 2 to 12, acidic at the anode and basic at the cathode. Bands are placed at modeled pI; a pI outside the displayed range is clamped to an edge, not truly focused there.'}</p>
    </div>
    <div className="aa-p2-metrics">
     {parsed.map((s,i)=><div key={i}><small>Peptide {i+1}: {s.sequence}</small><strong>pI {s.pI.toFixed(2)}</strong><span>Charge {formatted(s.charge)}</span><span>{mode==='gel'?s.direction==='anode'?'To + anode':s.direction==='cathode'?'To − cathode':'Near origin':s.pI<2||s.pI>12?'Outside displayed pH gradient':'At pH ≈ '+s.pI.toFixed(2)}</span></div>)}
    </div>
    <div className="aa-p2-explain"><strong>What about ion-exchange chromatography at pH {pH.toFixed(1)}?</strong>
     {parsed.map((s,i)=><p key={i}>{s.sequence}: predicted charge {formatted(s.charge)}. {s.direction==='cathode'?'Net positive: binding to a negatively charged cation exchanger is favored.':s.direction==='anode'?'Net negative: binding to a positively charged anion exchanger is favored.':'Near zero net charge: neither exchanger is strongly favored on net-charge grounds alone.'}</p>)}
    </div>
   </>
  }
  <details className="aa-p2-method"><summary>Compare electrophoresis, IEF and ion exchange</summary>
   <p><strong>Electrophoresis:</strong> a positive species travels toward the negative cathode; a negative species travels toward the positive anode. Magnitude depends on shape, size, charge, buffer and electric field, so charge alone cannot predict exact travel distance or band order.</p>
   <p><strong>Isoelectric focusing:</strong> ampholytes travel along a pH gradient until their net charge approaches zero at pH ≈ pI. The acidic end is the positive anode, while the basic end is the negative cathode.</p>
   {ionExchangeReference.map(x=><p key={x.name}><strong>{x.name}:</strong> {x.matrix}. {x.prefer}. {x.elution}</p>)}
  </details>
  <p className="aa-mcat-note">This is an introductory qualitative teaching tool—not a model of SDS-PAGE (which coats proteins with detergent and alters native charge). Full electrophoresis and chromatography methods will belong in Chapter 12.</p>
 </section>;
}

export function AminoAcidSynthesisConnections(){
 return <section className="aa-mcat-lab aa-p2-lab" aria-label="Introductory amino acid synthesis connections">
  <span className="aa-label">OPTIONAL MCAT ORGANIC CHEMISTRY CONNECTION</span>
  <h3>Two classic routes to α-amino acids</h3>
  <p>These are conceptual recognition notes rather than synthetic protocols. They connect the amino-acid structures of Chapter 4 to organic chemistry topics students may meet during MCAT preparation.</p>
  {aminoSynthesisReference.map(x=><details className="aa-p2-method" key={x.id}><summary>{x.title}</summary><p>{x.summary}</p><p><strong>What to recognize:</strong> {x.focus}</p></details>)}
  <p className="aa-mcat-note">Classic non-stereoselective routes often give racemic products. Biological translation predominantly incorporates L-amino acids through specialized enzymes and machinery; a racemic laboratory product is not automatically suitable for translation.</p>
 </section>;
}

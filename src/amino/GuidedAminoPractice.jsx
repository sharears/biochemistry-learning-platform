import React,{useState} from 'react';
import {mcatFor} from './mcatProblems.js';
import {phase2For} from './phase2Problems.js';
import './mcat.css';

export default function GuidedAminoPractice({topicId,stage,answers,onAnswer,phase=1}){
 const problems=phase===2?phase2For(topicId,stage):mcatFor(topicId,stage);
 const keyPrefix=phase===2?'4/mcat2/':'4/mcat/';
 const [index,setIndex]=useState(0),[stepIndex,setStepIndex]=useState(0);
 const [raw,setRaw]=useState(''),[hint,setHint]=useState(false),[feedback,setFeedback]=useState(null);
 if(!problems.length)return null;
 const problem=problems[Math.min(index,problems.length-1)],step=problem.steps[stepIndex],key=keyPrefix+problem.id+'/'+stepIndex;
 const result=answers[key],solved=result?.solved===true,revealed=result?.revealed===true,complete=solved||revealed;
 const count=problems.filter(p=>p.steps.every((_,i)=>answers[keyPrefix+p.id+'/'+i]?.solved||answers[keyPrefix+p.id+'/'+i]?.revealed)).length;
 const select=(nextIndex,nextStep=0)=>{setIndex(nextIndex);setStepIndex(nextStep);setRaw('');setFeedback(null);setHint(false);};
 const send=()=>{
  const number=Number(raw),valid=raw.trim()!==''&&Number.isFinite(number);
  if(step.kind==='numeric'&&!valid){setFeedback({good:false,message:'Enter a valid number; scientific notation (such as 1.0e-3) is allowed.'});return;}
  const correct=step.kind==='choice'?raw===String(step.correct):Math.abs(number-step.answer)<=step.tolerance;
  if(correct)onAnswer(key,{solved:true,revealed:false,value:raw});
  setFeedback({good:correct,message:correct?'Correct! The worked explanation is now available.':'Not yet. Check the relevant functional group, charge or units, and try again.'});
 };
 const reveal=()=>{onAnswer(key,{solved:false,revealed:true,value:raw});setFeedback({good:true,message:'Solution revealed; this counts as reviewed rather than independently correct.'});};
 return <section className="aa-mcat-lab aa-mcat-practice" aria-label={'MCAT preparation '+stage}>
  <span className="aa-label">CHAPTER 4 PHASE {phase} · {stage==='apply'?'APPLY: MULTISTEP REASONING':'PRACTICE: GUIDED ORIGINAL QUESTIONS'}</span>
  <h3>{phase===2?(stage==='apply'?'Apply reactions, separation and substitutions':'Practice peptide reactions and biochemical applications'):(stage==='apply'?'Apply the chemistry to a new situation':'Build exam-level foundational reasoning')}</h3>
  <p>{phase===2?'Original problems connect amino-acid reactions, structural substitutions, native peptide separation and redox chemistry.':'Original problems progress from structure and stereochemistry to charge, titration and peptide chemistry.'} Work independently, request a hint, or reveal a worked explanation. Answers are saved in this browser.</p>
  <div className="aa-mcat-question-list">{problems.map((p,i)=><button type="button" key={p.id} className={index===i?'active':''} aria-pressed={index===i} onClick={()=>select(i)}>{p.steps.every((_,j)=>answers[keyPrefix+p.id+'/'+j]?.solved||answers[keyPrefix+p.id+'/'+j]?.revealed)?'✓ ':''}{i+1}. {p.title}</button>)}</div>
  <div className="aa-mcat-quiz-meta"><strong>{count} / {problems.length} exercises reviewed</strong><span>Step {stepIndex+1} / {problem.steps.length}</span></div>
  <div className="aa-mcat-quiz-card">
   <h4>{problem.title}</h4><p>{problem.scenario}</p>
   <div className="aa-mcat-step-bands">{problem.steps.map((_,i)=><span className={answers[keyPrefix+problem.id+'/'+i]?.solved||answers[keyPrefix+problem.id+'/'+i]?.revealed?'done':i===stepIndex?'current':''} key={i}/>)}</div>
   <form onSubmit={e=>{e.preventDefault();send();}}>
    <label htmlFor="aa-mcat-current-answer">{step.prompt}</label>
    {step.kind==='choice'?<div className="aa-mcat-answers">{step.options.map((opt,i)=><button type="button" key={i} disabled={complete} className={raw===String(i)?'selected':''} onClick={()=>{setRaw(String(i));setFeedback(null);}}>{'ABCD'[i]}. {opt}</button>)}</div>:
     <div className="aa-mcat-number-row"><input id="aa-mcat-current-answer" type="text" inputMode="decimal" value={raw} onChange={e=>{setRaw(e.target.value);setFeedback(null);}} placeholder="Enter your numerical answer"/><span>{step.unit}</span></div>}
    <div className="aa-mcat-actions"><button type="submit" disabled={complete||(step.kind==='choice'&&raw==='')}>Check answer</button><button type="button" className="muted" onClick={()=>setHint(x=>!x)}>{hint?'Hide hint':'Show hint'}</button><button type="button" className="muted" onClick={reveal} disabled={complete}>Reveal worked solution</button></div>
   </form>
   {hint&&<p className="aa-mcat-feedback hint"><strong>Hint:</strong> {step.hint}</p>}
   {feedback&&<p role="status" className={'aa-mcat-feedback '+(feedback.good?'good':'try')}>{feedback.message}</p>}
   {complete&&<div className="aa-mcat-worked"><strong>Worked explanation</strong><p>{step.explain}</p>
    {step.kind==='numeric'&&<p>Numerical answer: {step.answer.toPrecision(5)} {step.unit} (accepted tolerance ±{step.tolerance.toPrecision(2)}).</p>}
    {step.kind==='choice'&&<p>Correct answer: {'ABCD'[step.correct]}. {step.options[step.correct]}</p>}
   </div>}
   <div className="aa-mcat-actions"><button type="button" className="muted" disabled={stepIndex===0} onClick={()=>select(index,stepIndex-1)}>← Previous step</button>
    {stepIndex<problem.steps.length-1?<button type="button" disabled={!complete} onClick={()=>select(index,stepIndex+1)}>Next step →</button>:
     <button type="button" disabled={!complete||index===problems.length-1} onClick={()=>select(index+1)}>Next question →</button>}
   </div>
  </div>
  <p className="aa-mcat-note">These are original teaching questions, not official AAMC exam questions. Introductory chemistry models make explicit assumptions: pKa values are approximate; peptide charges use independent sites; electrophoretic mobility, protein folding and experimental reaction conditions require additional information.</p>
 </section>;
}

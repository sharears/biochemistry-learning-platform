import React,{useState} from 'react';
import PlotExportToolbar from '../water/PlotExportToolbar.jsx';
import {michaelisMenten,hillRate,inhibitionParameters,phosphorylatedFraction,cleavedFraction,syntheticRates,fitError} from './enzymeModels.js';

const fmt=(x,d=1)=>Number(x).toFixed(d);
function Slider({label,value,set,min=0,max=20,step=.5,unit=''}){return <label>{label}: <b>{fmt(value,step<.1?2:1)} {unit}</b><input type="range" min={min} max={max} step={step} value={value} onChange={e=>set(Number(e.target.value))}/></label>;}
function Select({label,value,set,options}){return <label>{label}<select value={value} onChange={e=>set(e.target.value)}>{options.map(([id,name])=><option value={id} key={id}>{name}</option>)}</select></label>;}
function Plot({title,xLabel,yLabel,curves,point,observations=[],xMax=20,yMax=120,file}){
 const x=s=>68+s/xMax*468,y=v=>238-v/yMax*204;
 const colors=['#167b57','#7b55ab','#db822f'];
 const path=fn=>Array.from({length:101},(_,i)=>{const s=xMax*i/100;return (i?'L':'M')+x(s).toFixed(2)+' '+y(fn(s)).toFixed(2);}).join(' ');
 return <div className="bm-figure" style={{marginTop:16}}>
  <strong>{title}</strong><svg className="bm-wide-svg" viewBox="0 0 560 310" role="img" aria-label={title+'; '+xLabel+' versus '+yLabel}>
   {[0,.25,.5,.75,1].map(f=><g key={f}><line x1={68} x2={536} y1={y(yMax*f)} y2={y(yMax*f)} stroke="#dce9e2"/><text x={60} y={y(yMax*f)+4} textAnchor="end" fontSize="12" fill="#416e5c">{Number((yMax*f).toFixed(2))}</text><text x={x(xMax*f)} y={255} textAnchor="middle" fontSize="12" fill="#416e5c">{Number((xMax*f).toFixed(2))}</text></g>)}
   <path d="M68 34 V238 H536" fill="none" stroke="#315e48" strokeWidth="1.5"/>
   <text x="302" y="276" textAnchor="middle" fontSize="13" fill="#315e48">{xLabel}</text><text transform="translate(17 136) rotate(-90)" textAnchor="middle" fontSize="13" fill="#315e48">{yLabel}</text>
   {curves.map((c,i)=><path key={c.name} d={path(c.fn)} fill="none" stroke={colors[i]} strokeWidth="2.5" strokeDasharray={i?'6 4':undefined}/>)}
   {observations.map(p=><circle key={p.s} cx={x(p.s)} cy={y(p.v)} r="4.5" fill="#fff" stroke="#242f29" strokeWidth="1.6"/>)}
   {point&&<g><line x1={x(point.s)} x2={x(point.s)} y1={238} y2={y(point.v)} stroke="#55776a" strokeDasharray="4 3"/><circle cx={x(point.s)} cy={y(point.v)} r="5.5" fill="#167b57" stroke="#fff" strokeWidth="1.5"/></g>}
   {curves.map((c,i)=><g key={c.name}><line x1={75+i*155} x2={91+i*155} y1={294} y2={294} stroke={colors[i]} strokeWidth="2.5" strokeDasharray={i?'6 4':undefined}/><text x={95+i*155} y={298} fontSize="11" fill="#315e48">{c.name}</text></g>)}
   {!!observations.length&&<g><circle cx="230" cy="294" r="3.5" fill="white" stroke="#242f29"/><text x="240" y="298" fontSize="11" fill="#315e48">Synthetic data</text></g>}
  </svg><PlotExportToolbar fileBase={file} title={title}/></div>;
}
function Kinetics({topicId}){
 const [s,setS]=useState(4),[km,setKm]=useState(4),[vmax,setVmax]=useState(100),[ratio,setRatio]=useState(2),[mode,setMode]=useState('competitive'),[effector,setEffector]=useState('none'),[n,setN]=useState(2);
 const inhibition=topicId==='enzyme-inhibition',allo=topicId==='allosteric-regulation',coop=topicId==='cooperativity-and-sigmoidal-kinetics',fit=topicId==='interpreting-kinetic-data';
 const pars=inhibition?inhibitionParameters(km,vmax,ratio,mode):{km:allo?km*({positive:.5,none:1,negative:2}[effector]):km,vmax};
 const fn=x=>allo||coop?hillRate(x,pars.km,pars.vmax,allo?2:n):michaelisMenten(x,pars.km,pars.vmax);
 const curves=[{name:fit?'Candidate fit':'Selected model',fn}];
 if(inhibition||allo||coop)curves.push({name:inhibition?'No inhibitor':allo?'No effector':'Hill n = 1',fn:x=>allo?hillRate(x,km,vmax,2):michaelisMenten(x,km,vmax)});
 return <div className="bm-lab">
 <h3>{fit?'Explore a candidate fit':inhibition?'Compare inhibition models':allo?'Explore an allosteric effector':coop?'Change curve steepness':'Explore enzyme saturation'}</h3>
 <p>{fit?'Open circles are simulated observations, not experimental measurements. Adjust the model to minimize root-mean-square error (RMSE).':allo?'Illustrative Hill model: effectors shift K₀.₅ without changing Vmax. Actual enzymes may also change Vmax.':'Idealized initial-rate model; all concentrations and parameters are illustrative.'}</p>
 <div className="bm-controls">
 {!fit&&<Slider label="Substrate" value={s} set={setS} unit="mM"/>}
 <Slider label={allo||coop?'K₀.₅ (control)':'Km (control)'} value={km} set={setKm} min={.5} max={10} unit="mM"/>
 <Slider label="Vmax (control)" value={vmax} set={setVmax} min={20} max={150} step={5} unit="µM/min"/>
 {inhibition&&<><Select label="Inhibition" value={mode} set={setMode} options={ [['competitive','Competitive'],['uncompetitive','Uncompetitive'],['noncompetitive','Pure noncompetitive'],['mixed','Mixed (Ki′ = 2Ki)']] }/><Slider label="[I] / Ki (Ki′ for uncompetitive)" value={ratio} set={setRatio} max={5}/></>}
 {allo&&<Select label="Effector" value={effector} set={setEffector} options={ [['none','None'],['positive','Activator'],['negative','Inhibitor']] }/>}
 {coop&&<Slider label="Hill coefficient" value={n} set={setN} min={.5} max={4} step={.1}/>}
 </div>
 <Plot title={fit?'Candidate model and synthetic rates':'Initial rate versus substrate'} xLabel="Substrate (mM)" yLabel="Initial rate (µM/min)" curves={curves} point={fit?null:{s,v:fn(s)}} observations={fit?syntheticRates:[]} yMax={Math.max(100,vmax)*1.1} file={'chapter11-'+topicId}/>
 <div className="bm-insight" aria-live="polite">{fit?<><strong>RMSE: {fmt(fitError(km,vmax),2)} µM/min</strong>Compare residual error between different parameter combinations; the controls do not perform an automatic fit.</>:<><strong>Initial rate: {fmt(fn(s),2)} µM/min</strong>{allo||coop?'K₀.₅':'Apparent Km'} = {fmt(pars.km,2)} mM · Vmax = {fmt(pars.vmax,2)} µM/min</>}</div>
 </div>;
}
const signals={
 feedback:{name:'End-product feedback (conceptual)',message:'Higher end-product signal reduces modeled upstream enzyme activity.',fn:x=>100/(1+4*x)},
 energy:{name:'Low-energy activation (conceptual AMP signal)',message:'Higher activating signal increases modeled activity; this is not a measured PFK-1 curve.',fn:x=>20+80*x/(.25+x)},
 feedforward:{name:'Feedforward activation (conceptual)',message:'An upstream metabolite can stimulate a downstream enzyme, e.g., fructose-1,6-bisphosphate and some pyruvate kinase isoforms.',fn:x=>15+85*x/(.3+x)}
};
function Regulation(){
 const [mode,setMode]=useState('feedback'),[signal,setSignal]=useState(.5);const m=signals[mode],v=m.fn(signal);
 return <div className="bm-lab"><h3>Explore metabolic control signals</h3><p>Qualitative enzyme activity models; not measured kinetic constants or predictions of whole-pathway flux.</p><div className="bm-controls"><Select label="Control scenario" value={mode} set={setMode} options={Object.entries(signals).map(([k,a])=>[k,a.name])}/><Slider label="Relative signal" value={signal} set={setSignal} max={1} step={.05}/></div><Plot title="Enzyme response to signal" xLabel="Relative signal (arbitrary units)" yLabel="Relative activity (%)" curves={[{name:'Modeled response',fn:m.fn}]} point={{s:signal,v}} xMax={1} yMax={100} file="chapter11-regulatory-signals"/><div className="bm-insight" aria-live="polite"><strong>Relative activity: {fmt(v)}%</strong>{m.message}</div></div>;
}
function FractionBars({fraction,first,second}){return <div className="bm-figure"><svg viewBox="0 0 540 125" className="bm-wide-svg" role="img" aria-label={first+' '+fmt(fraction*100)+' percent, '+second+' '+fmt((1-fraction)*100)+' percent'}><rect x="20" y="38" width="500" height="34" rx="6" fill="#dfcde9"/><rect x="20" y="38" width={500*fraction} height="34" rx="4" fill="#21875f"/><text x="20" y="23" fill="#315e48" fontSize="13">{first}: {fmt(fraction*100)}%</text><text x="20" y="95" fill="#315e48" fontSize="13">{second}: {fmt((1-fraction)*100)}%</text></svg></div>;}
function Modification(){
 const [kinase,setKinase]=useState(1),[phosphatase,setPhosphatase]=useState(1),[mode,setMode]=useState('activate');const f=phosphorylatedFraction(kinase,phosphatase),activity=mode==='activate'?20+80*f:100-80*f;
 return <div className="bm-lab"><h3>Reversible phosphorylation</h3><p>Two-state first-order steady-state model; fully active state = 100%, less active state = 20%. Rates represent effective modification rates, not individual catalytic constants.</p><div className="bm-controls"><Slider label="Kinase rate" value={kinase} set={setKinase} min={.1} max={5} step={.1} unit="min⁻¹"/><Slider label="Phosphatase rate" value={phosphatase} set={setPhosphatase} min={.1} max={5} step={.1} unit="min⁻¹"/><Select label="Effect of phosphorylation" value={mode} set={setMode} options={ [['activate','Activates'],['inhibit','Inhibits']] }/></div><FractionBars fraction={f} first="Phosphorylated" second="Unphosphorylated"/><div className="bm-insight" aria-live="polite"><strong>Relative activity: {fmt(activity)}%</strong>Phosphorylated fraction = k kinase / (k kinase + k phosphatase).</div></div>;
}
function Cleavage(){
 const [rate,setRate]=useState(.5),[time,setTime]=useState(2);const f=cleavedFraction(rate,time);
 return <div className="bm-lab"><h3>Zymogen activation over time</h3><p>Illustrative irreversible first-order conversion with no replenishment or degradation; assumes active product is stable.</p><div className="bm-controls"><Slider label="Cleavage rate" value={rate} set={setRate} max={2} step={.1} unit="min⁻¹"/><Slider label="Elapsed time" value={time} set={setTime} max={10} step={.5} unit="min"/></div><Plot title="Zymogen activation" xLabel="Time (min)" yLabel="Fraction of total enzyme (%)" curves={[{name:'Activated',fn:t=>100*cleavedFraction(rate,t)},{name:'Zymogen',fn:t=>100*(1-cleavedFraction(rate,t))}]} point={{s:time,v:100*f}} xMax={10} yMax={100} file="chapter11-zymogen-activation"/><div className="bm-insight" aria-live="polite"><strong>Activated: {fmt(100*f)}% · Zymogen remaining: {fmt(100*(1-f))}%</strong>Activated fraction = 1 − exp(−kt). No reverse reaction is included.</div></div>;
}
export default function EnzymeInteractive({topicId}){
 if(topicId==='regulatory-enzymes-and-their-roles')return <Regulation/>;
 if(topicId==='regulation-by-covalent-modification')return <Modification/>;
 if(topicId==='regulation-by-proteolytic-cleavage')return <Cleavage/>;
 return <Kinetics key={topicId} topicId={topicId}/>;
}

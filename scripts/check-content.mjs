import assert from 'node:assert/strict';
import {topicsForChapter,findTopic,learningStages} from '../src/topicCatalog.js';
import {aminoAcids,aminoByLetter,aminoLesson,netCharge,isoelectricPoint,phPresets,explainChargeAtPh,ionizationExamples} from '../src/amino/aminoData.js';
import {chargeBreakdown,protonationAtomLabels,TITRATABLE_ATOM_INDICES,displayCharge} from '../src/amino/protonation.js';
import {moleculeGraphs} from '../src/amino/moleculeGraphs.js';
import {MODEL_TERMINI,normalizePeptide,peptideSites,peptideCharge,peptidePI,TITRATION_CHOICES,freeAminoTitration,alphaStereochemistry,alphaStereoByLetter} from '../src/amino/mcatChemistry.js';
import {mcatProblems,mcatFor} from '../src/amino/mcatProblems.js';
import {residueFeatures,sideChainCharge,peptideReaction,disulfideReaction,aminoSubstitution,separationPrediction,ionExchangeReference,aminoSynthesisReference} from '../src/amino/phase2Chemistry.js';
import {phase2Problems,phase2For} from '../src/amino/phase2Problems.js';
import {parts,chapters,pathwayCatalog,metabolicCategories} from '../src/courseCatalog.js';
import {biomoleculeLessons,chapterIntroductions} from '../src/biomolecules/biomoleculeLessons.js';
import {waterLessons,waterIntroduction} from '../src/water/waterLessons.js';
import {calculateSolution,solutionKinds,DEFAULT_STEPS} from '../src/water/solutionCalculators.js';
import {hydrogenFromPH,hydroxideFromPH,pHFromHydrogen,pHFromHydroxide,mmToM,
 pKaFromKa,KaFromPKa,hhRatio,hhPH,weakAcidKaFromPH,weakAcidPH,
 planBufferRecipe,mixedBufferPH,bufferRecipeSystems} from '../src/water/quantitativeChemistry.js';
import {quantitativeProblems,problemForTopic} from '../src/water/quantitativeProblems.js';
import {triproticSystems,polyproticDistribution,solvePolyproticMixture,triproticTitration,triproticTitrationSeries,planPolyproticBuffer,challengePolyproticBuffer,unknownMonoproticTitration} from '../src/water/polyproticChemistry.js';
import {PH_STOPS,phIndicatorColor,PH_GRADIENT,phChipStyle} from '../src/water/phIndicator.js';
import {acidPairs,acidSpecies,bufferSystems,bufferTargetRatio,hendersonPH,strongAcidPH,bufferPH,bufferSeries,saltBridgeExample,KW_25C} from '../src/water/waterChemistry.js';
import {SIDEBAR_WIDTH_KEY,DEFAULT_SIDEBAR_WIDTH,MIN_SIDEBAR_WIDTH,MAX_SIDEBAR_WIDTH,clampSidebarWidth,parseStoredSidebarWidth} from '../src/sidebarResize.js';
import {readFileSync} from 'node:fs';
import {glycolysis,sumEnergy} from '../src/metabolism/pathways.js';

assert.equal(parts.length,6,'Six textbook parts');
assert.equal(chapters.length,28,'28 chapters');
assert.equal(new Set(chapters.map(c=>c.number)).size,28,'Every chapter has one number');
for(let i=1;i<=28;i++)assert(chapters.some(c=>c.number===i),'Missing chapter '+i);

assert.equal(glycolysis.reactions.length,10,'Glycolysis should have ten reactions');
assert.equal(glycolysis.metaboliteIds.length,11);
assert.equal(new Set(glycolysis.reactions.map(r=>r.id)).size,10,'Reaction IDs are unique');
assert.equal(new Set(glycolysis.metaboliteIds).size,11,'Metabolite IDs are unique');
for(const [index,r] of glycolysis.reactions.entries()){
  assert.equal(r.number,index+1,'Steps are ordered 1–10');
  assert(r.inputs.length>0&&r.outputs.length>0,'Every reaction needs substrates and products');
  for(const id of [...r.inputs,...r.outputs])assert(glycolysis.metabolites[id],'Unknown metabolite: '+id);
  assert(['investment','payoff'].includes(r.phase),'A known phase is required');
  assert.equal(r.multiplicity,index>=5?2:1,'Two triose molecules in steps 6–10');
  assert(typeof r.energy.atp==='number'&&typeof r.energy.nadh==='number','Energy contributions are numeric');
}
for(const id of glycolysis.metaboliteIds){
  const m=glycolysis.metabolites[id];
  assert(m&&m.id===id,'Metabolite key and ID must agree');
  assert(Number.isInteger(m.carbon)&&m.carbon>0,'Every metabolite has carbon count');
  for(const linked of m.connections)assert(pathwayCatalog.some(p=>p.id===linked),'Unknown planned pathway: '+linked);
}
assert.equal(glycolysis.reactions[3].outputs.length,2,'Aldolase should yield two three-carbon products');
assert.equal(glycolysis.reactions[4].inputs[0],'dhap');
assert.equal(glycolysis.reactions[4].outputs[0],'g3p');
assert.equal(sumEnergy(glycolysis.reactions).atp,2,'Net ATP per glucose');
assert.equal(sumEnergy(glycolysis.reactions).nadh,2,'NADH per glucose');
assert.equal(glycolysis.reactions.filter(r=>r.energy.atp<0).reduce((s,r)=>s+r.energy.atp,0),-2,'Two ATP invested');
assert.equal(glycolysis.reactions.filter(r=>r.energy.atp>0).reduce((s,r)=>s+r.energy.atp,0),4,'Four ATP produced');
assert.equal(sumEnergy(glycolysis.reactions,5).atp,-2);
assert.equal(sumEnergy(glycolysis.reactions,7).atp,0);
assert.equal(glycolysis.reactions.at(-1).outputs[0],'pyruvate');
assert.equal(pathwayCatalog.filter(p=>p.status==='active').length,1);
assert.equal(metabolicCategories.length,5);
for(const p of pathwayCatalog){
  assert(metabolicCategories.some(c=>c.id===p.category),'Unknown category: '+p.category);
  assert(chapters.some(c=>c.number===p.chapter),'Pathway links to missing chapter '+p.chapter);
}
console.log('Content checks passed: 28 chapters, 16 pathway entries, 10 glycolysis steps, balanced ATP/NADH accounting.');

/* Topic-first curriculum contract */
assert.equal(learningStages.map(s=>s.id).join(','),'learn,explore,practice,apply,review');
for(let n=1;n<=28;n++){
 const t=topicsForChapter(n);
 assert(t.length>=3,'Chapter '+n+' needs multiple topics');
 assert.equal(new Set(t.map(x=>x.id)).size,t.length,'Unique topic IDs for chapter '+n);
 for(const topic of t){
  assert(topic.title&&topic.number.startsWith(n+'.'),'Invalid topic structure');
  assert.equal(findTopic(n,topic.id).id,topic.id);
 }
}
const topics=topicsForChapter(4);
assert.equal(topics.length,5);
for(const t of topics){
 const lesson=aminoLesson[t.id];
 assert(lesson,'Topic 4.'+t.id+' missing lesson content');
 assert(lesson.points.length>=4,'Insufficient learning notes for '+t.id);
 assert(lesson.key.length>=3,'Missing review takeaways for '+t.id);
 assert(lesson.questions.length>=2,'Missing practice questions for '+t.id);
 assert(lesson.apply,'Missing application for '+t.id);
 for(const q of lesson.questions){
  assert(q.options.length>=3&&q.correct>=0&&q.correct<q.options.length,'Bad question choices');
 }
}
assert.equal(aminoAcids.length,20,'20 standard amino acids');
assert.equal(new Set(aminoAcids.map(x=>x.one)).size,20,'Unique residue codes');
assert.equal(Object.keys(moleculeGraphs).length,20,'2D and 3D molecular data for all 20');
for(const a of aminoAcids){
 const [atoms,bonds]=moleculeGraphs[a.one]||[];
 assert(Array.isArray(atoms)&&atoms.length>3,'Atom data for '+a.one);
 assert(Array.isArray(bonds)&&bonds.length>2,'Bond data for '+a.one);
 assert(atoms.every(atom=>atom.length===7&&atom.slice(2).every(Number.isFinite)),'Invalid molecular coords '+a.one);
 assert(bonds.every(([i,j,order])=>Number.isInteger(i)&&Number.isInteger(j)&&i>=0&&j>=0&&i<atoms.length&&j<atoms.length&&i!==j&&[2,3,4].includes(order)),'Invalid bonds '+a.one);
}
assert(Math.abs(isoelectricPoint('G')-5.97)<.005);
assert(netCharge('G',2)>0.5&&netCharge('G',12)<-.95);
assert(netCharge('D',7)<-0.9&&netCharge('K',7)>0.9);
console.log('Topic checks passed: all 28 chapters contain topics, 5 amino-acid lessons, 20 2D/3D structures, and charge/pI models.');

/* Quick pH buttons must agree with the live charge model and have useful explanations. */
assert.deepEqual(phPresets,[2,7,12]);
for(const letter of Object.keys({G:1,D:1,K:1,H:1})){
 for(const ph of phPresets){
  const note=explainChargeAtPh(letter,ph);
  assert(note.summary.includes('pH '+ph.toFixed(1)),'Preset explanation must show selected pH');
  assert(note.summary.includes('α-carboxyl')&&note.summary.includes('α-amino'),'Explain both backbone groups');
  assert(Math.abs(note.netCharge-netCharge(letter,ph))<1e-9,'Charge explanation matches model');
  assert(note.carboxylPercent>=0&&note.carboxylPercent<=100);
  assert(note.aminoPercent>=0&&note.aminoPercent<=100);
 }
}
assert(explainChargeAtPh('G',2).netCharge>0.5);
assert(Math.abs(explainChargeAtPh('G',7).netCharge)<0.01);
assert(explainChargeAtPh('G',12).netCharge<-.99);
console.log('pH preset checks passed for acidic, neutral, and basic conditions.');


/* Interactive calculation and molecular protonation: one consistent model. */
assert.equal(Object.keys(TITRATABLE_ATOM_INDICES).length,Object.keys(ionizationExamples).length);
for(const [one,model] of Object.entries(ionizationExamples)){
 const mapping=TITRATABLE_ATOM_INDICES[one];
 assert(mapping,'Missing pH-sensitive structure mapping for '+one);
 assert(Object.keys(mapping).length===2+(model.side?1:0),'Incorrect group count for '+one);
 const [atoms,bonds]=moleculeGraphs[one];
 for(const [id,index] of Object.entries(mapping)){
  assert(Number.isInteger(index)&&index>=0&&index<atoms.length,'Invalid atom index '+one+' '+id);
  const symbol=atoms[index][0];
  assert(symbol===(id==='amino'?'N':id==='carboxyl'?'O':({C:'S',Y:'O',D:'O',E:'O',K:'N',R:'N',H:'N'}[one])),'Wrong titratable atom '+one+' '+id);
 }
 for(const ph of [0,0.6,2,2.34,3.65,6,7,9.6,12,14]){
  const b=chargeBreakdown(one,ph);
  const labels=protonationAtomLabels(one,ph);
  assert.equal(b.groups.length,Object.keys(mapping).length);
  assert(Math.abs(b.meanCharge-b.modelCharge)<1e-10,'Breakdown disagrees with live charge');
  assert(Object.keys(labels).length===b.groups.length,'All ionizable groups visible');
  assert(b.groups.every(g=>Math.abs(g.protonatedFraction+g.deprotonatedFraction-1)<1e-10),'HH fractions must sum to one');
  assert(b.groups.every(g=>g.predominantlyProtonated===(ph<=g.pKa)),'Majority switch at pKa');
  assert(b.groups.every(g=>g.type==='base'?g.contribution>=0:g.contribution<=0),'Expected charge sign');
 }
}
assert.equal(protonationAtomLabels('G',0.6)[0].text,'NH₃⁺');
assert.equal(protonationAtomLabels('G',0.6)[4].text,'OH');
assert.equal(chargeBreakdown('G',0.6).dominantCharge,1);
assert(Math.abs(chargeBreakdown('G',0.6).meanCharge-.9821)<.001);
assert.equal(protonationAtomLabels('G',7)[4].text,'O⁻');
assert.equal(protonationAtomLabels('G',12)[0].text,'NH₂');
assert.equal(chargeBreakdown('G',7).dominantCharge,0);
assert.equal(protonationAtomLabels('D',7)[0].text,'O⁻');
assert.equal(protonationAtomLabels('K',2)[0].text,'NH₃⁺');
assert.equal(protonationAtomLabels('K',12)[0].text,'NH₂');
assert.equal(protonationAtomLabels('H',2)[1].text,'NH⁺');
assert(chargeBreakdown('G',2.34).nearTransition,'pKa midpoint requires population note');
assert.equal(displayCharge(0,2),'0.00');
console.log('Ionization structure checks passed: nine amino acids, 2D/3D atom mappings, pH-dependent species, and group-level math.');


/* Chapters 7 and 8 now have complete, topic-specific five-stage lessons. */
for(const number of [7,8]){
 const chapter=chapters.find(ch=>ch.number===number);
 assert(chapter?.implemented,'Chapters 7 and 8 must be marked available');
 assert(chapterIntroductions[number]?.length>50,'Chapter description missing');
 const topics=topicsForChapter(number);
 assert.equal(topics.length,4,'Four topics per new chapter');
 for(const topic of topics){
  assert(topic.implemented,'Topic '+topic.number+' should be marked available');
  const lesson=biomoleculeLessons[number]?.[topic.id];
  assert(lesson,'Missing lesson for '+topic.number+' '+topic.id);
  assert(lesson.intro.length>=120,'Detailed intro missing '+topic.id);
  assert(lesson.points.length>=5,'At least five explanatory learning ideas per topic '+topic.id);
  assert(lesson.points.every(p=>p.length>=70),'Each core idea must be substantive '+topic.id);
  assert(lesson.caseStudy?.text.length>70,'Real-world connection missing '+topic.id);
  assert(lesson.callout?.length>70,'Guided interactive explanation missing '+topic.id);
  assert(lesson.explore?.length>70,'Open-ended investigation missing '+topic.id);
  assert(lesson.questions.length>=3,'Practice set missing '+topic.id);
  for(const q of lesson.questions){
   assert(q.options?.length===4&&Number.isInteger(q.correct)&&q.correct>=0&&q.correct<4,'Invalid multiple-choice question '+topic.id);
   assert(q.why?.length>35,'Explanatory feedback required '+topic.id);
  }
  assert(lesson.apply?.title&&lesson.apply?.prompt&&lesson.apply?.why,'Applied exercise missing '+topic.id);
  assert(['choice','number'].includes(lesson.apply.kind),'Unsupported application type '+topic.id);
  if(lesson.apply.kind==='choice')assert(lesson.apply.options.length===4&&Number.isInteger(lesson.apply.correct));
  if(lesson.apply.kind==='number')assert(Number.isFinite(lesson.apply.answer)&&lesson.apply.tolerance===0);
  assert(lesson.key.length>=4,'Review checklist needs four takeaways '+topic.id);
 }
}
const interactives=readFileSync(new URL('../src/biomolecules/BiomoleculeInteractive.jsx',import.meta.url),'utf8');
for(const chapterNumber of [7,8])for(const topic of topicsForChapter(chapterNumber)){
 assert(interactives.includes("if(topicId==='"+topic.id+"')"),'No interactive for '+topic.number);
}
const biomoleculeUI=readFileSync(new URL('../src/biomolecules/BiomoleculeChapter.jsx',import.meta.url),'utf8');
for(const stage of learningStages)assert(biomoleculeUI.includes("stage==='"+stage.id+"'"),'Stage missing in new chapter UI: '+stage.id);
assert(chapters.find(ch=>ch.number===4).implemented,'Existing amino acid chapter must remain available');
assert(!chapters.find(ch=>ch.number===17).implemented,'Metabolic carbohydrate chapter 17 remains planned');
assert(!chapters.find(ch=>ch.number===18).implemented,'Metabolic lipid chapter 18 remains planned');
console.log('Biomolecule chapter checks passed: 8 topics, 40 learning stages, 8 embedded interactives, 24 practice questions and 8 applications.');


/* Chapter 2 has independent lesson content and demonstrably functional chemistry. */
const waterChapter=chapters.find(ch=>ch.number===2);
assert(waterChapter?.implemented,'Water and biological buffers chapter must be available');
assert.equal(waterChapter.title,'Water, pH, and Biological Buffers');
assert(waterIntroduction.length>=100);
const chapter2Topics=topicsForChapter(2);
assert.equal(chapter2Topics.length,4,'Chapter 2 should keep its four original topics');
for(const topic of chapter2Topics){
 assert(topic.implemented,'Topic 2 must be available: '+topic.id);
 const lesson=waterLessons[topic.id];
 assert(lesson,'Missing water chapter lesson: '+topic.id);
 assert(lesson.intro.length>=130);
 assert(lesson.points.length>=5,'Detailed content for '+topic.id);
 assert(lesson.points.every(s=>s.length>=95),'Substantive chemistry explanations for '+topic.id);
 assert(lesson.caseStudy?.text.length>=100,'Biochemistry case study required for '+topic.id);
 assert(lesson.callout?.length>=110&&lesson.explore?.length>=110,'Interactive prompt required for '+topic.id);
 assert(lesson.questions.length>=3,'Practice questions required for '+topic.id);
 for(const q of lesson.questions){
  assert(q.options?.length===4&&q.correct>=0&&q.correct<4&&Number.isInteger(q.correct),'Practice options invalid');
  assert(q.why?.length>=50,'Explanatory answer key required');
 }
 assert(lesson.apply?.title&&lesson.apply?.prompt&&lesson.apply?.why,'Application activity required');
 if(lesson.apply.kind==='choice')assert(lesson.apply.options?.length===4&&Number.isInteger(lesson.apply.correct));
 else assert(lesson.apply.kind==='number'&&Number.isFinite(lesson.apply.answer)&&Number.isFinite(lesson.apply.tolerance));
 assert(lesson.key.length>=4,'Review checklist missing');
}
const waterUI=readFileSync(new URL('../src/water/WaterInteractive.jsx',import.meta.url),'utf8');
for(const topic of chapter2Topics)assert(waterUI.includes("if(topicId==='"+topic.id+"')"),'Missing interactive for Chapter 2 topic '+topic.id);
const reusableUI=readFileSync(new URL('../src/biomolecules/BiomoleculeChapter.jsx',import.meta.url),'utf8');
assert(reusableUI.includes('chapter===2?<WaterInteractive'),'Chapter 2 must use actual interactive lessons');
const platformUI=readFileSync(new URL('../src/Platform.jsx',import.meta.url),'utf8');
assert(platformUI.includes('[2,7,8,11].includes(Number(numberMatch[1]))'),'Chapter 2 chapter routing missing');
assert(platformUI.includes('[2,7,8,11].includes(Number(topicMatch[1]))'),'Chapter 2 topic routing missing');
assert(platformUI.includes('[2,7,8,11].map(n=>'),'Chapter 2 progress reporting missing');
assert(platformUI.includes('/chapters/2/topics/acids-bases-and-ph/practice'),'Practice page must include Chapter 2');

assert.equal(KW_25C,1e-14,'25 C water Kw');
assert.equal(Object.keys(acidPairs).length,3);
assert.equal(Object.keys(bufferSystems).length,3);
for(const pair of Object.values(acidPairs)){
 const at=acidSpecies(pair.pKa,pair.pKa);
 const plus=acidSpecies(pair.pKa+1,pair.pKa);
 const minus=acidSpecies(pair.pKa-1,pair.pKa);
 assert(Math.abs(at.acidFraction-.5)<1e-12);
 assert(Math.abs(at.baseFraction-.5)<1e-12);
 assert(Math.abs(plus.ratio-10)<1e-9);
 assert(Math.abs(plus.baseFraction-10/11)<1e-12);
 assert(Math.abs(minus.acidFraction-10/11)<1e-12);
}
assert(Math.abs(strongAcidPH(.01)-2)<.001,'10 mM HCl should be pH 2');
assert(Math.abs(strongAcidPH(0)-7)<.001,'Pure water pH 7 near 25 C');
assert(Math.abs(strongAcidPH(.000001)-5.996)<.01);

/* Water autoionization must keep acid-only solutions below neutral pH. */
const dilutionSeries=[.1,.01,.001,.0001,1e-5,1e-6,1e-7,1e-8,1e-9,1e-10,1e-12,1e-14,0];
for(let i=0;i<dilutionSeries.length;i++){
 const current=strongAcidPH(dilutionSeries[i]);
 assert(Number.isFinite(current)&&current<=7+1e-12,'Diluting HCl cannot exceed pH 7 at 25 C');
 if(i>0)assert(current>=strongAcidPH(dilutionSeries[i-1]),'Dilution should not decrease pH');
}
assert(Math.abs(strongAcidPH(1e-8)-6.978)<.002,'At 10^-8 M water matters: pH near 6.98, not 8');
assert(Math.abs(strongAcidPH(1e-10)-6.99978)<.0003,'At 10^-10 M pH approaches 7 from below');
const phCalcUI=readFileSync(new URL('../src/water/PHCalculator.jsx',import.meta.url),'utf8');
assert(waterUI.includes('<PHCalculator compactHeading/>'),'Topic 2.2 must render the independently framed pH calculator');
assert(phCalcUI.includes('<HClDilutionPlot'),'Preserve existing HCl dilution visualization');
assert(phCalcUI.includes('<OtherDilutionPlot'),'Other acid/base modules need visualizations');
assert(phCalcUI.includes('parseCustom(custom)')&&phCalcUI.includes('inputMode="decimal"'),'Allow custom concentration and scientific notation');
const dilutionUI=readFileSync(new URL('../src/water/HClDilutionPlot.jsx',import.meta.url),'utf8');
assert(dilutionUI.includes('KW_25C/h')&&dilutionUI.includes('water autoionization'),'Graph must explain water-derived H+');

assert(Math.abs(bufferTargetRatio(7.4,7.21)-1.5488166)<.00001);
assert(Math.abs(hendersonPH(7.21,bufferTargetRatio(7.4,7.21))-7.4)<1e-10);
const phosphate={pKa:7.21,totalM:.05,ratio:1};
const baseline=bufferPH(phosphate);
const acidAdded=bufferPH({...phosphate,addedStrongMm:-5});
const baseAdded=bufferPH({...phosphate,addedStrongMm:5});
assert(Math.abs(baseline-7.21)<.003,'50 mM phosphate at 1:1 ~ pKa');
assert(acidAdded<baseline&&baseAdded>baseline,'Strong acid/base additions move pH correctly');
const dilute={...phosphate,totalM:.01};
const diluteShift=Math.abs(bufferPH({...dilute,addedStrongMm:-5})-bufferPH(dilute));
const concentratedShift=Math.abs(acidAdded-baseline);
assert(diluteShift>concentratedShift,'Lower total buffer concentration resists less');
const curve=bufferSeries(phosphate,81);
assert.equal(curve.length,81,'Titration chart data points');
assert(curve.every((p,i)=>Number.isFinite(p.ph)&&(i===0||p.ph>=curve[i-1].ph)),'Buffer pH must rise monotonically with base addition');
assert(Math.abs(curve[40].addedStrongMm)<1e-8);
assert(Math.abs(curve[40].ph-baseline)<1e-6);
const hisAt5=saltBridgeExample(5,.01),hisAt8=saltBridgeExample(8,.15);
assert(hisAt5.hisProtonated>.9&&hisAt8.hisProtonated<.02,'pH affects histidinium protonation');
assert(hisAt5.debyeLengthNm>hisAt8.debyeLengthNm,'Electrostatic screening length decreases with ionic strength');
console.log('Chapter 2 checks passed: 4 detailed topics, 20 learning stages, 16 questions, acid/base equilibria, buffer titration and noncovalent interactions.');


/* Four pH modules: mass and charge balance, dilution, universal-indicator colors. */
assert.deepEqual(Object.keys(solutionKinds),['strong-acid','strong-base','weak-acid','weak-base']);
assert.equal(DEFAULT_STEPS.at(-1)[0],'0','Pure-water preset must be available');
assert(DEFAULT_STEPS.some(([c])=>Number(c)===1e-8),'Extreme-dilution checkpoint');
for(const kind of Object.keys(solutionKinds)){
 const values=[1,.1,.01,.001,1e-5,1e-6,1e-7,1e-8,1e-9,1e-12,1e-14,0];
 let last=null;
 for(const c of values){
  const r=calculateSolution(kind,c);
  assert(Number.isFinite(r.ph)&&r.ph>=-1e-8&&r.ph<=14+1e-8,'Finite pH in 0..14, within numerical rounding, for '+kind+' '+c);
  assert(Math.abs(r.H*r.OH-KW_25C)<1e-19,'Water ion product should be conserved');
  if(c===0)assert(Math.abs(r.ph-7)<1e-7,'Pure water should be neutral');
  if(kind.endsWith('acid'))assert(r.ph<=7+1e-8,'Acid-only water should not become basic');
  else assert(r.ph>=7-1e-8,'Base-only water should not become acidic');
  if(last!==null){
   if(kind.endsWith('acid'))assert(r.ph>=last-1e-8,'Acid dilutes toward neutrality');
   else assert(r.ph<=last+1e-8,'Base dilutes toward neutrality');
  }
  last=r.ph;
  if(kind==='strong-acid')assert(Math.abs(r.H-r.OH-c)<1e-9,'Strong acid charge balance');
  if(kind==='strong-base')assert(Math.abs(r.OH-r.H-c)<1e-9,'Strong base charge balance');
  if(kind==='weak-acid')assert(Math.abs(r.H-r.OH-r.ionizedM)<1e-9,'Weak acid mass/charge balance');
  if(kind==='weak-base')assert(Math.abs(r.OH-r.H-r.ionizedM)<1e-9,'Weak base mass/charge balance');
  if(r.ionizedFraction!==null)assert(r.ionizedFraction>=0&&r.ionizedFraction<=1,'Ionized fraction must be a probability');
 }
}
assert(Math.abs(calculateSolution('strong-acid',.01).ph-2)<.001);
assert(Math.abs(calculateSolution('strong-base',.01).ph-12)<.001);
assert(Math.abs(calculateSolution('weak-acid',.01).ph-3.39)<.03,'0.01 M acetic acid pH near 3.39');
assert(Math.abs(calculateSolution('weak-base',.01).ph-10.62)<.03,'0.01 M ammonia pH near 10.62');
assert(Math.abs(calculateSolution('strong-base',1e-8).ph-7.022)<.002,'10^-8 M NaOH includes water');
assert(Math.abs(calculateSolution('weak-acid',1e-8).ph-6.978)<.002,'10^-8 M acetic acid includes water');
assert(calculateSolution('weak-acid',.01).ionizedFraction<.1);
assert(calculateSolution('weak-base',.01).ionizedFraction<.1);
for(const invalid of [-1,1.01,NaN,Infinity])assert.throws(()=>calculateSolution('strong-acid',invalid));
assert.throws(()=>calculateSolution('not-a-kind',.1));
assert.equal(PH_STOPS.length,11,'Same 11 pH indicator stops as amino acids');
assert.equal(phIndicatorColor(0),'#d83a3a');
assert.equal(phIndicatorColor(7),'#39a94d');
assert.equal(phIndicatorColor(14),'#903da7');
assert.equal(PH_GRADIENT.includes('#39a94d'),true);
assert.equal(phChipStyle(7).backgroundColor,'#39a94d');
assert(phCalcUI.includes('PHBadge'),'Calculated pH must use indicator scale');
assert(!phCalcUI.includes('PHColorLegend')&&!waterUI.includes('PHColorLegend'),'Remove redundant universal pH scale bars');
assert(waterUI.includes('className="wa-indicator-caption"')&&phCalcUI.includes('className="wa-indicator-caption"'),'Replace redundant bar with clear captions');
assert(waterUI.includes('<PHGradientRange')&&waterUI.includes('phChipStyle(currentPH)'),'pH sliders and buffer output must use indicator scale');
console.log('Four-module pH checks passed: strong/weak acid/base, preset and custom input, water correction, concentration graphs, and universal pH scale.');


/* Typography regression: active style sheets should not use unreadably small
 * fixed CSS font sizes; larger titles and responsive clamps retain hierarchy. */
for(const sheet of ['styles.css','platform.css','amino/amino.css','biomolecules/biomolecules.css','water/water.css']){
 const content=readFileSync(new URL('../src/'+sheet,import.meta.url),'utf8');
 const sizes=[...content.matchAll(/font-size\s*:\s*(\d+(?:\.\d+)?)px/gi)].map(m=>Number(m[1]));
 assert(sizes.length>10,'Expected typography declarations in '+sheet);
 assert(sizes.every(px=>px>=12),'Tiny text remains in '+sheet+': '+Math.min(...sizes)+'px');
}
const waterStyle=readFileSync(new URL('../src/water/water.css',import.meta.url),'utf8');
assert(waterStyle.includes('.wa-indicator-caption'),'pH explanatory caption style required');
assert(!waterStyle.includes('.wa-indicator-strip'),'Redundant color bar style should be removed');
console.log('Readability checks passed: improved text sizing and no duplicate Chapter 2 pH indicator bars.');


/* Phase 1: quantitative worked chemistry, real stock-volume buffer
 * preparation, and 18 original stepwise numerical practice problems. */
assert.equal(mmToM(.08),.00008);
assert(Math.abs(hydrogenFromPH(3.25)-10**(-3.25))<1e-15);
assert(Math.abs(hydroxideFromPH(8.65)-10**(-5.35))<1e-15);
assert(Math.abs(pHFromHydrogen(.0008)-3.09691)<.0001);
assert(Math.abs(pHFromHydroxide(.006)-11.77815)<.0001);
assert(Math.abs(KaFromPKa(4.76)-10**(-4.76))<1e-12);
assert(Math.abs(pKaFromKa(3.16e-6)-5.5003)<.001);
assert(Math.abs(hhRatio(5.36,4.76)-3.98107)<.0001);
assert(Math.abs(hhPH(4.76,1.5)-4.93609)<.0001);
const weakMeasured=weakAcidKaFromPH(.015,3.8);
assert(weakMeasured.Ka>0&&weakMeasured.pKa>0);
assert(Math.abs(weakMeasured.h-weakMeasured.oh-weakMeasured.ionized)<1e-15);
assert(Math.abs(weakMeasured.ionized+weakMeasured.undissociated-.015)<1e-12);
assert(Math.abs(weakAcidPH(.015,weakMeasured.Ka)-3.8)<.00001,'Ka inverse calculation');
assert.throws(()=>weakAcidKaFromPH(.015,7.5),'Invalid pH input for pure weak acid should be rejected');
assert.throws(()=>weakAcidKaFromPH(.0001,2.0),'Ionized concentration cannot exceed analytical concentration');
assert.throws(()=>planBufferRecipe({pKa:4.76,targetPH:5.06,totalM:.3,finalVolumeL:1,acidStockM:.1,baseStockM:.1}),'Impossible dilution must be caught');
assert.equal(Object.keys(bufferRecipeSystems).length,2,'Stock lab covers acetate and effective-pair phosphate');
const acetatePlan=planBufferRecipe({pKa:4.76,targetPH:5.06,totalM:.06,finalVolumeL:.25,acidStockM:.2,baseStockM:.2});
assert(Math.abs(acetatePlan.totalMoles-.015)<1e-12);
assert(Math.abs(acetatePlan.acidMoles+acetatePlan.baseMoles-.015)<1e-12);
assert(Math.abs(acetatePlan.acidVolumeL+acetatePlan.baseVolumeL+acetatePlan.waterVolumeL-.25)<1e-12);
assert(Math.abs(acetatePlan.acidVolumeL-.025)<.0001);
assert(Math.abs(acetatePlan.baseVolumeL-.05)<.0001);
const phosphatePlan=planBufferRecipe({pKa:7.21,targetPH:7.21,totalM:.04,finalVolumeL:.5,acidStockM:.1,baseStockM:.1});
assert(Math.abs(phosphatePlan.acidVolumeL-.1)<1e-12);
assert(Math.abs(phosphatePlan.baseVolumeL-.1)<1e-12);
assert(Math.abs(phosphatePlan.waterVolumeL-.3)<1e-12);
const noAddition=mixedBufferPH({pKa:4.76,acidMoles:acetatePlan.acidMoles,baseMoles:acetatePlan.baseMoles,finalVolumeL:.25});
const withHCl=mixedBufferPH({pKa:4.76,acidMoles:acetatePlan.acidMoles,baseMoles:acetatePlan.baseMoles,addedHClMoles:.001,finalVolumeL:.26});
const withNaOH=mixedBufferPH({pKa:4.76,acidMoles:acetatePlan.acidMoles,baseMoles:acetatePlan.baseMoles,addedNaOHMoles:.001,finalVolumeL:.26});
assert(Math.abs(noAddition.pH-5.06)<.002,'Exact mixing baseline matches ideal HH');
assert(withHCl.pH<noAddition.pH&&withNaOH.pH>noAddition.pH,'Actual addition changes pH in expected directions');
assert(Math.abs(withHCl.totalM-.015/.26)<1e-10,'Adding 10 mL changes buffer concentration');
for(const r of [noAddition,withHCl,withNaOH]){
 assert(Math.abs(r.acidConcentration+r.baseConcentration-r.totalM)<1e-12,'Buffer mass conservation');
 assert(Math.abs(r.h*r.oh-KW_25C)<1e-19,'Kw in stock-volume mixing');
}
const exhausted=mixedBufferPH({pKa:4.76,acidMoles:.004,baseMoles:.001,addedHClMoles:.002,finalVolumeL:.11});
assert.equal(exhausted.hhEstimate,null,'HH shortcut cannot extend beyond buffer exhaustion');
assert(exhausted.pH<4.76,'Excess strong acid lowers pH');
assert.equal(quantitativeProblems.length,30,'Thirty original numeric problems across Phases 1 and 2');
assert.equal(new Set(quantitativeProblems.map(p=>p.id)).size,30,'Unique numerical problem IDs');
for(const topic of ['acids-bases-and-ph','buffers-in-biology']){
 assert.equal(quantitativeProblems.filter(q=>q.topic===topic).length,15,'Fifteen numerical problems per topic');
 assert.equal(problemForTopic(topic,'practice').length,10);
 assert.equal(problemForTopic(topic,'apply').length,5);
}
for(const p of quantitativeProblems){
 assert(['practice','apply'].includes(p.level)&&p.scenario.length>45&&p.steps.length>=1,'Numerical problem metadata');
 for(const step of p.steps){
  assert(step.prompt.length>12&&step.hint.length>=15&&step.worked.length>=15,'Each step requires a useful prompt, hint, and explanation');
  assert(Number.isFinite(step.answer)&&Number.isFinite(step.tolerance)&&step.tolerance>0,'Finite numeric key and tolerance');
  assert(typeof step.unit==='string'&&step.unit.length>=1,'Clear answer units');
 }
}
const practiceUI=readFileSync(new URL('../src/water/QuantitativeActivities.jsx',import.meta.url),'utf8');
const chapterUI=readFileSync(new URL('../src/biomolecules/BiomoleculeChapter.jsx',import.meta.url),'utf8');
assert(practiceUI.includes('function BufferStockLab')&&practiceUI.includes('mixedBufferPH'),'Real stock-volume mixer must be functional');
assert(practiceUI.includes('function GuidedNumericalPractice')&&practiceUI.includes('numericalInput(raw)'),'Stepwise numeric answer checking required');
assert(practiceUI.includes('Show worked solution')&&practiceUI.includes('Give me a hint'),'Hints and worked answers must be available');
assert(practiceUI.includes('function WorkedQuantitativeExamples'),'Worked examples required on Learn');
assert(waterUI.includes('<BufferStockLab/>'),'Stock mixing laboratory should be visible with buffer explorer');
assert(chapterUI.includes('<WorkedQuantitativeExamples')&&chapterUI.includes('level="practice"')&&chapterUI.includes('level="apply"'),'Learn, Practice, Apply stage integration required');
const quantitativeCSS=readFileSync(new URL('../src/water/quantitative.css',import.meta.url),'utf8');
assert(quantitativeCSS.includes('.wa-stock-form')&&quantitativeCSS.includes('.wa-quant-answer-form'),'Responsive lab and practice styling required');
assert(waterLessons['acids-bases-and-ph'].points.some(x=>x.includes('ICE-table mass balance')),'Weak acid quantitative explanation missing');
assert(waterLessons['buffers-in-biology'].points.some(x=>x.includes('stock volume')),'Buffer stock recipe lesson missing');
console.log('Phase 1 checks passed: foundational guided quantitative problems and stock mixing remain available in Learn/Explore/Practice/Apply.');


/* Resizeable, persistent course contents sidebar (desktop only). */
assert.equal(SIDEBAR_WIDTH_KEY,'biochem-course-sidebar-width-v1');
assert.equal(DEFAULT_SIDEBAR_WIDTH,258);
assert.equal(MIN_SIDEBAR_WIDTH,210);
assert.equal(MAX_SIDEBAR_WIDTH,480);
assert.equal(clampSidebarWidth(390,1400),390);
assert.equal(clampSidebarWidth(100,1400),210,'Cannot shrink sidebar too far');
assert.equal(clampSidebarWidth(800,1400),480,'Cannot expand sidebar past global max');
assert.equal(clampSidebarWidth(480,900),380,'Narrow desktop reserves minimum space for learning content');
assert.equal(clampSidebarWidth(258,801),258,'Default width works just above the mobile breakpoint');
assert.equal(parseStoredSidebarWidth(null),258,'Missing saved width defaults normally');
assert.equal(parseStoredSidebarWidth('348'),348,'Numeric persisted sidebar width is restored');
assert.equal(parseStoredSidebarWidth('not-a-number'),258,'Invalid stored values are ignored');
assert.equal(parseStoredSidebarWidth('-80'),210,'Saved widths cannot break the page');
assert.equal(parseStoredSidebarWidth('900'),480,'Saved widths have a maximum');
const platformResizeUI=readFileSync(new URL('../src/Platform.jsx',import.meta.url),'utf8');
const platformResizeCSS=readFileSync(new URL('../src/platform.css',import.meta.url),'utf8');
for(const token of ['role="separator"','aria-orientation="vertical"','aria-valuenow={displayedSidebarWidth}','setPointerCapture','onPointerMove={moveSidebarResize}','onKeyDown={resizeSidebarWithKeyboard}','onDoubleClick={()=>setSidebarWidth(DEFAULT_SIDEBAR_WIDTH)}','localStorage.setItem(SIDEBAR_WIDTH_KEY']){
 assert(platformResizeUI.includes(token),'Desktop sidebar resize feature missing '+token);
}
assert(platformResizeCSS.includes('.pl-sidebar-resize{')&&platformResizeCSS.includes('cursor:col-resize'),'Resize grip must be visible and discoverable');
assert(platformResizeCSS.includes('.pl-shell .pl-sidebar{width:100%;flex:none;position:relative}')&&platformResizeCSS.includes('.pl-sidebar-resize{display:none}'),'Mobile sidebar must remain full-width without resize grip');
console.log('Sidebar resize checks passed: drag and keyboard affordances, width limits, persistence, and mobile layout.');


/* Phase 2: complete triprotic phosphate/citrate speciation, charge-balanced
 * titrations with growing volume, and exact stock recipes plus additions. */
assert.deepEqual(Object.keys(triproticSystems),['phosphate','citrate']);
assert.deepEqual(triproticSystems.phosphate.pKas,[2.15,7.20,12.35]);
assert.deepEqual(triproticSystems.citrate.pKas,[3.13,4.76,6.40]);
for(const id of Object.keys(triproticSystems)){
 let previous=null;
 for(let pH=0;pH<=14;pH+=.25){
  const d=polyproticDistribution(id,pH,.020);
  assert.equal(d.fractions.length,4,'Four phosphate/citrate species required');
  assert(Math.abs(d.sumFractions-1)<1e-12,'Fractions must sum to unity');
  assert(Math.abs(d.concentrations.reduce((a,b)=>a+b,0)-.020)<1e-12,'Total mass conserved');
  assert(d.fractions.every(f=>f>=0&&f<=1),'Species fractions must be bounded');
  assert(d.meanCharge>=0&&d.meanCharge<=3,'Mean ionization must be between 0 and 3');
  if(previous!==null)assert(d.meanCharge+1e-12>=previous,'Proton loss must increase with pH');
  previous=d.meanCharge;
 }
}
const phosphateMiddle=polyproticDistribution('phosphate',7.20,.02);
assert(Math.abs(phosphateMiddle.fractions[1]-phosphateMiddle.fractions[2])<1e-8,'Adjacent species equal at their pKa');
const citrateAt52=polyproticDistribution('citrate',5.20,.02);
assert(citrateAt52.fractions[2]>citrateAt52.fractions[0],'Most citrate is not fully protonated at pH 5.2');
assert(Math.abs(citrateAt52.concentrations.reduce((a,b)=>a+b,0)-.020)<1e-12);
assert.throws(()=>polyproticDistribution('unknown',7),'Unknown acid rejected');
assert.throws(()=>polyproticDistribution('citrate',18),'Invalid pH rejected');
for(const id of ['phosphate','citrate']){
 const series=triproticTitrationSeries({system:id,initialAcidM:.05,initialVolumeL:.1,baseStockM:.1},71);
 assert.equal(series.length,71);
 for(let i=0;i<series.length;i++){
  const x=series[i],V=x.finalVolumeL;
  assert(Number.isFinite(x.pH)&&x.pH>=0&&x.pH<=14,'Titration points must have reasonable pH');
  assert(Math.abs(x.concentrations.reduce((a,b)=>a+b,0)-x.totalM)<1e-11,'Mass conserved during titration');
  assert(Math.abs(x.chargeResidual)<1e-9,'Charge balance must close throughout titration');
  assert(Math.abs(x.totalAcidMoles-x.totalM*V)<1e-11,'Dilution must preserve analytical acid moles');
  assert(Math.abs(x.addedBaseVolumeL-x.addedNaOHMoles/.1)<1e-12,'Titrant volume must follow stock molarity');
  if(i)assert(x.pH+1e-8>=series[i-1].pH,'pH should not fall as NaOH is added');
 }
 assert(series.at(-1).pH>series[0].pH,'Added base must increase pH overall');
}
const exactPhosphate=planPolyproticBuffer({system:'phosphate',pairId:'middle',targetPH:7.4,totalM:.04,finalVolumeL:.25,acidStockM:.1,baseStockM:.1});
const exactPhosphateMixed=challengePolyproticBuffer(exactPhosphate,{HClVolumeL:.010});
assert(Math.abs(exactPhosphate.pH-7.4)<1e-6,'Target pH reached by full-speciation mixture');
assert(Math.abs(exactPhosphate.acidVolumeL+exactPhosphate.baseVolumeL+exactPhosphate.waterVolumeL-.25)<1e-12,'Make-up-to-volume recipe');
assert(Math.abs(exactPhosphate.acidMoles+exactPhosphate.baseMoles-exactPhosphate.totalAcidMoles)<1e-12,'Stock moles conserved');
assert(Math.abs(exactPhosphateMixed.finalVolumeL-.26)<1e-12,'Adding acid increases volume');
assert(exactPhosphateMixed.pH<exactPhosphate.pH,'Adding strong acid decreases pH');
const exactPhosphateBase=challengePolyproticBuffer(exactPhosphate,{NaOHVolumeL:.010});
assert(exactPhosphateBase.pH>exactPhosphate.pH,'Adding strong base increases pH');
assert(Math.abs(exactPhosphateMixed.chargeResidual)<1e-8&&Math.abs(exactPhosphateBase.chargeResidual)<1e-8);
const extremePhosphate=planPolyproticBuffer({system:'phosphate',pairId:'extremes',targetPH:7.5,totalM:.04,finalVolumeL:1,acidStockM:.1,baseStockM:.1});
assert(Math.abs(extremePhosphate.pH-7.5)<1e-6,'H3PO4+Na3PO4 preparation achieves target');
assert(Math.abs(extremePhosphate.sodiumMoles-3*extremePhosphate.baseMoles)<1e-12,'Three sodium ions per sodium phosphate');
const citrateRecipe=planPolyproticBuffer({system:'citrate',pairId:'extremes',targetPH:5.2,totalM:.02,finalVolumeL:.5,acidStockM:.1,baseStockM:.1});
assert(Math.abs(citrateRecipe.pH-5.2)<1e-6,'Citric acid+trisodium citrate preparation reaches target');
assert(Math.abs(citrateRecipe.distribution.concentrations.reduce((a,b)=>a+b,0)-.02)<1e-12,'Citrate mass conservation');
assert.throws(()=>planPolyproticBuffer({system:'phosphate',pairId:'middle',targetPH:2,totalM:.04,finalVolumeL:.25,acidStockM:.1,baseStockM:.1}),'Impossible low pH with H2PO4/HPO4 stocks rejected');
assert.throws(()=>planPolyproticBuffer({system:'phosphate',pairId:'middle',targetPH:7.4,totalM:.5,finalVolumeL:.25,acidStockM:.1,baseStockM:.1}),'Too-dilute stocks rejected');
assert.equal(unknownMonoproticTitration.equivalents.length,unknownMonoproticTitration.pH.length);
assert(unknownMonoproticTitration.equivalents.includes(.50));
assert.equal(unknownMonoproticTitration.pH[unknownMonoproticTitration.equivalents.indexOf(.5)],unknownMonoproticTitration.referencePKa);
const phase2UI=readFileSync(new URL('../src/water/Phase2Activities.jsx',import.meta.url),'utf8');
const phase2CSS=readFileSync(new URL('../src/water/phase2.css',import.meta.url),'utf8');
for(const name of ['PolyproticSpeciesLab','AdvancedTitrationLab','PolyproticBufferLab','FractionChart','TitrationChart']){
 assert(phase2UI.includes(name),'Missing Phase 2 lab '+name);
}
for(const name of ['<PolyproticSpeciesLab compactHeading/>','<AdvancedTitrationLab/>','<PolyproticBufferLab/>']){
 assert(waterUI.includes(name),'Phase 2 lab must be rendered in Chapter 2: '+name);
}
assert(triproticSystems.phosphate.stockPairs.some(p=>p.label.includes('NaH₂PO₄'))&&triproticSystems.citrate.stockPairs.some(p=>p.label.includes('trisodium citrate'))&&phase2UI.includes('triproticSystems'),'Advanced tools must support both acid families and their stock types');
assert(phase2CSS.includes('.wa-p2-controls')&&phase2CSS.includes('@media(max-width:620px)'),'Phase 2 controls must be responsive');
assert(waterLessons['acids-bases-and-ph'].points.some(p=>p.includes('triprotic')),'Species mass balance concepts required');
assert(waterLessons['buffers-in-biology'].points.some(p=>p.includes('triprotic titration')),'Advanced titration interpretation required');
for(const id of ['a10','a11','a12','a13','a14','a15','b10','b11','b12','b13','b14','b15']){
 assert(quantitativeProblems.some(q=>q.id===id),'Phase 2 original problem missing '+id);
}
console.log('Phase 2 checks passed: complete four-state distributions, charge-balanced titration curves, counterion-aware phosphate/citrate recipes, and 12 guided numerical problems.');


/* Chapter 4 Phase 1: amino acid/peptide MCAT foundations (all original items). */
assert.equal(alphaStereochemistry.length,20,'All 20 stereochemical profiles');
assert.equal(alphaStereochemistry.filter(a=>a.chiral).length,19,'Only glycine has no stereogenic alpha-carbon');
assert.equal(alphaStereoByLetter.G.l,'achiral');
assert.equal(alphaStereoByLetter.G.d,'achiral');
assert.equal(alphaStereoByLetter.C.l,'R','L-cysteine is R at alpha-carbon');
assert.equal(alphaStereoByLetter.C.d,'S','D-cysteine is S at alpha-carbon');
for(const a of alphaStereochemistry){
 assert(a.name===aminoByLetter[a.one]?.name||aminoAcids.some(x=>x.name===a.name),'Stereochemistry references known amino acid');
 if(a.chiral){
  assert(['R','S'].includes(a.l)&&['R','S'].includes(a.d),'Chiral alpha-center must be R/S');
  assert.notEqual(a.l,a.d,'D and L stereochemistry are mirror alpha-configurations');
 }
}
assert.equal(MODEL_TERMINI.n,9);
assert.equal(MODEL_TERMINI.c,2.2);
assert.equal(normalizePeptide('G-H K'),'GHK');
assert.throws(()=>normalizePeptide(''),'Empty sequences rejected');
assert.throws(()=>normalizePeptide('XYZ'),'Unsupported codes rejected');
assert.throws(()=>normalizePeptide('G'.repeat(13)),'Peptides limited to 12 residues');
assert.equal(peptideSites('GG').length,2,'Neutral Gly-Gly has only two titratable termini');
assert.equal(peptideSites('GHK').length,4,'GHK has two termini plus histidine and lysine');
assert.equal(peptideSites('KED').length,5,'KED has two termini plus 3 side chains');
assert.equal(peptideCharge('GG',7).sequence,'GG');
assert(Math.abs(peptidePI('GG')-5.6)<.01,'GG pI equals midpoint of 2.2 and 9.0 in independent-site model');
assert(peptideCharge('KED',7).net<-.9,'KED is approximately -1 at physiological pH');
assert(peptideCharge('GHK',2).net>1,'GHK is positive at pH 2');
assert(peptideCharge('GHK',12).net<0,'GHK negative at high pH');
for(const seq of ['GG','GHK','KED','DDK','CWHY','KKDD']){
 const pi=peptidePI(seq);
 assert(pi>=0&&pi<=14&&Number.isFinite(pi),'Peptide pI finite and bounded');
 assert(Math.abs(peptideCharge(seq,pi).net)<1e-9,'Peptide pI solves mean charge = 0');
 let prev=null;
 for(let ph=0;ph<=14;ph+=.5){
  const model=peptideCharge(seq,ph);
  assert(Math.abs(model.contributions.reduce((sum,g)=>sum+g.contribution,0)-model.net)<1e-11,'Mean charge is sum of sites');
  assert(model.contributions.every(g=>g.protonatedFraction>=0&&g.protonatedFraction<=1),'Every protonated fraction bounded');
  if(prev!==null)assert(model.net<=prev+1e-12,'Peptide becomes no more positive as pH increases');
  prev=model.net;
 }
}
assert.throws(()=>peptideCharge('GG',15),'Peptide pH out of bounds');
assert.equal(TITRATION_CHOICES.length,9);
for(const one of TITRATION_CHOICES){
 const sites=ionizationExamples[one].side?3:2;
 let prior=-Infinity;
 for(let i=0;i<=12;i++){
  const eq=i/12*(sites+.5),x=freeAminoTitration(one,.05,.1,.1,eq);
  assert(Number.isFinite(x.pH)&&x.pH>=0&&x.pH<=14,'Titration pH in teaching plot range');
  assert(x.pH>=prior-1e-9,'Adding NaOH increases or maintains pH');
  assert(Math.abs(x.chargeResidual)<2e-9,'Titration electroneutrality');
  assert(Math.abs(x.analyticalM*x.finalVolumeL-x.totalMoles)<1e-12,'Titration peptide mass balance');
  assert(Math.abs(x.addedNaOHMoles-x.baseVolumeL*.1)<1e-12,'Volume of added base matches moles');
  assert(Math.abs(x.net-netCharge(one,x.pH))<1e-10,'Uses existing free amino acid charge model');
  prior=x.pH;
 }
}
assert.throws(()=>freeAminoTitration('Z'),'Unmodeled titration rejected');
assert.throws(()=>freeAminoTitration('G',.05,.1,.1,4),'Too many equivalents rejected');
assert.equal(mcatProblems.length,25,'25 original Chapter 4 Phase 1 questions');
assert.equal(new Set(mcatProblems.map(p=>p.id)).size,25,'All IDs unique');
assert.equal(mcatProblems.filter(p=>p.stage==='practice').length,19);
assert.equal(mcatProblems.filter(p=>p.stage==='apply').length,6);
for(const [topic,count] of [['structure',5],['side-chains',5],['ionization',8],['peptides',5],['modifications',2]]){
 assert.equal(mcatProblems.filter(p=>p.topic===topic).length,count,'Complete Chapter 4 question coverage: '+topic);
 assert(mcatFor(topic,'practice').length>=1,'At least one practice exercise in '+topic);
 assert(mcatFor(topic,'apply').length>=1,'At least one applied exercise in '+topic);
}
for(const q of mcatProblems){
 assert(typeof q.scenario==='string'&&q.scenario.length>=55,'Context-rich original exercise '+q.id);
 assert(q.steps.length>=1,'At least one step '+q.id);
 for(const x of q.steps){
  assert(x.prompt.length>=20&&x.hint.length>=20&&x.explain.length>=20,'Each guided step needs a clear prompt, hint and worked explanation '+q.id);
  if(x.kind==='numeric'){
   assert(Number.isFinite(x.answer)&&Number.isFinite(x.tolerance)&&x.tolerance>0,'Numerical solution finite '+q.id);
  }else{
   assert(x.kind==='choice'&&x.options.length===4&&Number.isInteger(x.correct)&&x.correct>=0&&x.correct<4,'Multiple-choice key '+q.id);
  }
 }
}
const aminoMCATUI=readFileSync(new URL('../src/amino/MCATActivities.jsx',import.meta.url),'utf8');
const aminoMCATQuestions=readFileSync(new URL('../src/amino/GuidedAminoPractice.jsx',import.meta.url),'utf8');
const aminoMCATCSS=readFileSync(new URL('../src/amino/mcat.css',import.meta.url),'utf8');
const aminoMCATChapter=readFileSync(new URL('../src/amino/AminoChapter.jsx',import.meta.url),'utf8');
const moleculeViewerSource=readFileSync(new URL('../src/amino/MoleculeViewer.jsx',import.meta.url),'utf8');
for(const component of ['StructureRecognitionChallenge','StereochemistryChallenge','ChargePredictionChallenge','AminoTitrationLab','PeptideChargeLab']){
 assert(aminoMCATUI.includes('function '+component),'Missing Chapter 4 lab: '+component);
 assert(aminoMCATChapter.includes('<'+component+'/>'),'Learning stages should render '+component);
}
assert(moleculeViewerSource.includes('maskIdentity=false')&&moleculeViewerSource.includes('maskIdentity?'),'Molecule quiz must conceal correct identity');
assert(aminoMCATQuestions.includes('mcatFor(topicId,stage)')&&aminoMCATQuestions.includes('Reveal worked solution'),'Guided practice must have original questions and optional solutions');
assert(aminoMCATChapter.includes('<GuidedAminoPractice topicId={topic.id} stage="practice"')&&aminoMCATChapter.includes('<GuidedAminoPractice topicId={topic.id} stage="apply"'),'Original practice and apply stages both integrated');
assert(aminoMCATCSS.includes('.aa-mcat-lab')&&aminoMCATCSS.includes('@media(max-width:680px)'),'Responsive Chapter 4 additions required');
assert(aminoLesson.structure.points.some(p=>p.includes('Fischer projection')),'Stereo instructional text required');
assert(aminoLesson.ionization.points.some(p=>p.includes('NaOH equivalents')),'Actual titration interpretation required');
assert(aminoLesson.peptides.points.some(p=>p.includes('Peptide pI')),'Peptide charge/pI theory required');
console.log('Chapter 4 Phase 1 checks passed: 25 original exercises, alpha stereochemistry, amino-acid titration mass/charge balance, peptide charge and pI, and all learning-stage integrations.');


/* Chapter 4 Phase 2: reactions, electrostatic separation, mutations, MCAT
 * synthesis connections and separate guided Practice / Apply questions.
 * Preserve the original Phase 1 models and locally stored question keys. */
assert.equal(Object.keys(residueFeatures).length,20,'Functional group properties for all standard residues');
for(const a of aminoAcids)assert(residueFeatures[a.one]?.group?.length>1,'Residue feature missing '+a.one);
assert(sideChainCharge('E',7)<-.99,'Glu mostly negative at pH 7');
assert(sideChainCharge('K',7)>.99,'Lys mostly positive at pH 7');
assert.equal(sideChainCharge('N',7),0,'Asn carboxamide neutral in model');
assert.equal(sideChainCharge('M',7),0,'Met thioether neutral in model');
assert.throws(()=>sideChainCharge('Z',7),'Invalid side-chain code rejected');
assert.throws(()=>sideChainCharge('K',20),'Side-chain pH outside model rejected');

for(const seq of ['GG','GASLKV','GHK','KED','CWHY']){
 const n=seq.length;
 for(let b=0;b<n;b++){
  const formation=peptideReaction(seq,'formation',b);
  assert.equal(formation.completePeptideBonds,n-1,'Max bonds = n−1');
  assert.equal(formation.formedBonds,b,'Each condensation forms one amide');
  assert.equal(formation.waterReleased,b,'One H2O released per peptide amide');
  assert.equal(formation.waterConsumed,0,'Condensation does not consume water overall');
  assert.equal(formation.fragmentCount,n-b,'Formation merges exactly two fragments');
  assert.equal(formation.fragments.join(''),seq,'Fragment order and total sequence conserved');
  const hydro=peptideReaction(seq,'hydrolysis',b);
  assert.equal(hydro.remainingBonds,n-1-b,'Hydrolysis breaks one amide per step');
  assert.equal(hydro.waterConsumed,b,'One water added to each hydrolyzed amide');
  assert.equal(hydro.fragmentCount,b+1,'Each cleavage increases fragment count');
  assert.equal(hydro.fragments.join(''),seq,'Hydrolysis keeps all residues');
 }
}
assert.throws(()=>peptideReaction('ZED'),'Reject unknown residues');
assert.throws(()=>peptideReaction('GAS','oxidation',1),'Reject unsupported backbone reaction');
assert.throws(()=>peptideReaction('GG','hydrolysis',2),'Reject excess hydrolysis');
for(let cysteines=0;cysteines<=24;cysteines+=2){
 for(let pairs=0;pairs<=cysteines/2;pairs++){
  const d=disulfideReaction(cysteines,pairs);
  assert.equal(d.linkedPairs,pairs);
  assert.equal(d.freeThiols+2*d.linkedPairs,cysteines,'Sulfurs conserved');
  assert.equal(d.electronsReleased,2*pairs,'Two electrons released per S-S oxidation');
  assert.equal(d.hydrogenIonsReleased,2*pairs,'Half-reaction conserves hydrogen');
 }
}
assert.throws(()=>disulfideReaction(3,2),'Cannot form two bridges from three thiols');
assert.throws(()=>disulfideReaction(-1,0),'Negative number of thiols is invalid');
const sameSub=aminoSubstitution('AKD',2,'K',7);
assert(sameSub.unchanged,'Identity substitution recognized');
assert.equal(sameSub.sequence,sameSub.mutatedSequence);
assert(Math.abs(sameSub.deltaNet)<1e-12,'Unchanged residue has no charge effect');
assert(Math.abs(sameSub.deltaPI)<1e-12,'Unchanged residue has no pI effect');
for(const [seq,pos,one] of [['AKD',2,'E'],['KED',3,'N'],['GAS',2,'E'],['GHK',1,'D'],['G',1,'K']]){
 const m=aminoSubstitution(seq,pos,one,7);
 assert.equal(m.mutatedSequence.length,seq.length,'Mutation preserves peptide length');
 assert.equal(m.mutatedSequence[pos-1],one,'Only selected position changes');
 assert.equal(m.beforeNet,peptideCharge(seq,7).net,'Original charge model matches Phase 1');
 assert.equal(m.afterNet,peptideCharge(m.mutatedSequence,7).net,'Mutated charge model matches Phase 1');
 assert(Math.abs(m.deltaNet-(m.afterNet-m.beforeNet))<1e-12);
 assert(Math.abs(m.deltaPI-(m.afterPI-m.beforePI))<1e-12);
 assert(Number.isFinite(m.beforePI)&&Number.isFinite(m.afterPI));
}
assert(aminoSubstitution('AKD',2,'E',7).deltaNet<-1.9,'Lys→Glu reverses positive side-chain charge');
assert(aminoSubstitution('GAS',2,'E',7).deltaNet<-.99,'Ala→Glu makes the peptide more negative');
assert.throws(()=>aminoSubstitution('KED',4,'A',7),'Out-of-range mutation index rejected');
assert.throws(()=>aminoSubstitution('KED',1,'Z',7),'Unknown replacement rejected');

const kk=separationPrediction('KK',7),ee=separationPrediction('EE',7),neutral=separationPrediction('GG',peptidePI('GG'));
assert.equal(kk.direction,'cathode','Net positive peptide goes toward negative electrode');
assert.equal(ee.direction,'anode','Net negative peptide goes toward positive electrode');
assert.equal(neutral.direction,'minimal','pI predicts minimal drift');
assert(Math.abs(neutral.charge)<1e-9,'Peptide pI solves zero mean charge');
assert(kk.cationExchange==='favored','Cation exchanger binds net-positive peptide');
assert(ee.anionExchange==='favored','Anion exchanger binds net-negative peptide');
assert(kk.extent>0&&kk.extent<=1,'Illustrative gel extent limited');
assert(ee.extent>0&&ee.extent<=1,'Illustrative gel extent limited');
assert.throws(()=>separationPrediction('ABC',7),'Invalid sequence rejected');
assert.equal(ionExchangeReference.length,2,'Ion exchange reference covers both signs');
assert.equal(aminoSynthesisReference.length,2,'Conceptual synthesis reference covers Strecker and Gabriel');
assert.equal(phase2Problems.length,25,'25 original Chapter 4 Phase 2 exercises');
assert.equal(new Set(phase2Problems.map(x=>x.id)).size,25,'Unique Phase 2 question IDs');
assert(phase2Problems.every(x=>!mcatProblems.some(old=>old.id===x.id)),'Phase 2 IDs do not collide with Phase 1');
assert.equal(phase2Problems.filter(x=>x.stage==='practice').length,17);
assert.equal(phase2Problems.filter(x=>x.stage==='apply').length,8);
for(const [topic,count] of [['structure',3],['side-chains',7],['ionization',5],['peptides',6],['modifications',4]]){
 assert.equal(phase2Problems.filter(x=>x.topic===topic).length,count,'Coverage of '+topic);
 assert(phase2For(topic,'practice').length>0,'Practice has Phase 2 '+topic);
 assert(phase2For(topic,'apply').length>0,'Apply has Phase 2 '+topic);
}
for(const problem of phase2Problems){
 assert(problem.scenario.length>=55,'Each Phase 2 problem should have a descriptive scenario: '+problem.id);
 assert(problem.steps.length>=1,'Missing guided step '+problem.id);
 for(const step of problem.steps){
  assert(step.prompt.length>=20&&step.hint.length>=20&&step.explain.length>=20,'Complete step guidance '+problem.id);
  if(step.kind==='numeric')assert(Number.isFinite(step.answer)&&step.tolerance>0,'Finite key and tolerance '+problem.id);
  else assert(step.kind==='choice'&&step.options.length===4&&step.correct>=0&&step.correct<4,'Multiple-choice options '+problem.id);
 }
}
const aminoPhase2Chem=readFileSync(new URL('../src/amino/phase2Chemistry.js',import.meta.url),'utf8');
const aminoPhase2UI=readFileSync(new URL('../src/amino/Phase2Activities.jsx',import.meta.url),'utf8');
const aminoPhase2CSS=readFileSync(new URL('../src/amino/phase2.css',import.meta.url),'utf8');
const updatedAminoChapter=readFileSync(new URL('../src/amino/AminoChapter.jsx',import.meta.url),'utf8');
const updatedGuidedPractice=readFileSync(new URL('../src/amino/GuidedAminoPractice.jsx',import.meta.url),'utf8');
for(const x of ['PeptideReactionLab','DisulfideRedoxLab','MutationExplorer','PeptideSeparationLab','AminoAcidSynthesisConnections']){
 assert(aminoPhase2UI.includes('function '+x),'Missing Phase 2 React lab '+x);
 assert(updatedAminoChapter.includes('<'+x+'/>'),'Unrendered Phase 2 lab '+x);
}
assert(updatedAminoChapter.includes('phase={2} answers={state.answers}'),'Phase 2 practice/rendering integration required');
assert(updatedGuidedPractice.includes("phase===2?'4/mcat2/':'4/mcat/'"),'Phase 2 answer keys must not overwrite Phase 1');
assert(updatedGuidedPractice.includes('phase2For(topicId,stage)'),'Phase 2 question bank integrated into guided practice');
assert(aminoPhase2Chem.includes('peptideCharge')&&aminoPhase2Chem.includes('peptidePI'),'Both separation and mutation tools reuse Phase 1 chemistry');
assert(aminoPhase2CSS.includes('.aa-p2-separation-visual')&&aminoPhase2CSS.includes('@media(max-width:680px)'),'New activities need responsive styles');
for(const key of ['structure','side-chains','ionization','peptides','modifications'])assert(aminoLesson[key].points.length>=6,'New theory for '+key);
assert(aminoLesson.ionization.points.some(x=>x.includes('native electrophoresis')),'Electrophoresis lesson required');
assert(aminoLesson.peptides.points.some(x=>x.includes('Complete hydrolysis')),'Hydrolysis lesson required');
assert(aminoLesson.modifications.points.some(x=>x.includes('Two cysteine thiols')),'Disulfide oxidation lesson required');
console.log('Chapter 4 Phase 2 checks passed: reaction mass/fragment stoichiometry, disulfide redox balancing, charge/IEF/ion exchange predictions, 25 original questions, and separate saved progress.');


/* Topic 2.2 first-pass layout trial. Must not alter chemistry or other topics. */
const topic22UI=readFileSync(new URL('../src/water/Topic22Layout.jsx',import.meta.url),'utf8');
const topic22CSS=readFileSync(new URL('../src/water/topic22.css',import.meta.url),'utf8');
const topic22Start=waterUI.indexOf('function AcidBaseExplorer(){');
const topic22End=waterUI.indexOf('function TitrationCurve(',topic22Start);
const topic22Block=waterUI.slice(topic22Start,topic22End);
assert(topic22Start>=0&&topic22End>topic22Start,'Topic 2.2 lab still exists');
assert(topic22Block.includes('<Topic22Overview/>'),'Topic 2.2 activity map required');
for(const key of ['protonation','calculator','polyprotic']){
 assert(topic22Block.includes('<Topic22Activity itemId="'+key+'">'),'All three activities must have their own independent frames: '+key);
 assert(topic22UI.includes("id:'"+key+"'"),'Overview includes activity '+key);
}
assert((topic22Block.match(/<Topic22Activity itemId=/g)||[]).length===3,'Exactly three individual activity frames');
assert((topic22Block.match(/<\/Topic22Activity>/g)||[]).length===3,'All topic activity frames close');
assert(topic22Block.indexOf('itemId="protonation"')<topic22Block.indexOf('itemId="calculator"')&&
 topic22Block.indexOf('itemId="calculator"')<topic22Block.indexOf('itemId="polyprotic"'),'Activities arranged as one vertical scroll');
assert(!topic22Block.includes('wa-sub-lab'),'The calculator is no longer nested inside the protonation experiment');
assert(topic22UI.includes('do not')||topic22UI.includes('does not'),'Activity independence explained clearly');
assert(topic22UI.includes('does not')&&topic22UI.includes('independently'),'No false shared input or automatic transfer implication');
assert(topic22UI.includes('export const TOPIC22_ACTIVITIES'),'Layout-only source includes activity metadata');
assert(topic22UI.includes('Activity')&&topic22UI.includes('children'),'Framing must not replace underlying tools');
assert(phCalcUI.includes('compactHeading=false'),'pH calculator supports removing duplicate titles');
assert(phCalcUI.includes('useState(false)'),'Optional detailed calculations should be closed by default for the initial view');
assert(phCalcUI.includes('Optional: view dilution curve and detailed concentrations'),'Graph and detailed stats remain accessible');
assert(phCalcUI.includes('<HClDilutionPlot')&&phCalcUI.includes('<OtherDilutionPlot'),'Both full dilution-graph types preserved');
assert(phase2UI.includes('PolyproticSpeciesLab({compactHeading=false})'),'Polyprotic lab preserves default rendering outside Topic 2.2');
assert(phase2UI.includes('Optional: see the full distribution curves across pH'),'Four-species chart preserved on demand');
assert(phase2UI.includes('<PolyColors')&&phase2UI.includes('data.dominant'),'Core live speciation data remains visible');
assert(topic22CSS.includes('.wa22-topic')&&topic22CSS.includes('@media(max-width:650px)'),'Responsive visual changes scoped to Topic 2.2');
assert(topic22CSS.includes(':focus-visible'),'Interactive controls retain visible keyboard focus');
for(const id of ['properties-of-water','buffers-in-biology','noncovalent-interactions']){
 assert(waterUI.includes("if(topicId==='"+id+"')"),'Other Chapter 2 topics preserved: '+id);
}
console.log('Topic 2.2 visual-organization checks passed: three independent activities, clear purpose and input isolation, optional deep dives, and all prior chemistry labs preserved.');


/* Chapter 2 plot exports: every scientific plot must offer both vector and raster formats.
 * The export serializes the CURRENT SVG rather than a static reference image. */
const plotExporterUI=readFileSync(new URL('../src/water/PlotExportToolbar.jsx',import.meta.url),'utf8');
const plotExporterCSS=readFileSync(new URL('../src/water/plotExport.css',import.meta.url),'utf8');
const hclPlotUI=readFileSync(new URL('../src/water/HClDilutionPlot.jsx',import.meta.url),'utf8');
for(const action of ['copy-png','save-png','copy-svg','save-svg']){
 assert(plotExporterUI.includes("'"+action+"'"),'Plot export supports '+action);
}
for(const mechanism of ['XMLSerializer','image/svg+xml','image/png','ClipboardItem','navigator.clipboard.writeText','canvas.toBlob','URL.createObjectURL']){
 assert(plotExporterUI.includes(mechanism),'Plot export preserves '+mechanism);
}
assert(plotExporterUI.includes("querySelectorAll('.wa-curve-drag-target')"),'Transparent drag targets are omitted from saved plot');
assert(plotExporterUI.includes('.wa-dilution-legend span,.wa-p2-legend span'),'Plot exports retain available legend entries');
assert(plotExporterUI.includes("const scale=2"),'PNG render is high resolution');
assert(plotExporterCSS.includes(':focus-visible')&&plotExporterCSS.includes('@media'),'Export controls are keyboard- and mobile-friendly');
assert(hclPlotUI.includes('<PlotExportToolbar'),'HCl dilution graph has export controls');
assert(phCalcUI.includes('<PlotExportToolbar'),'Other three pH dilution graphs have export controls');
assert(phase2UI.includes("species-distribution'")&&phase2UI.includes("titration'"),'Speciation and triprotic titration graphs have export controls');
assert(waterUI.includes('chapter-2-buffer-titration'),'Fixed-volume buffer titration graph has export controls');
console.log('Chapter 2 plot export checks passed: five plots, four actions, high-resolution PNG, standalone SVG, and keyboard/mobile controls.');


/* December 6 cross-chapter navigation clarity and scientific figure export.
 * Exclude planned/empty chapters: chapters 2, 4, 7, 8 and 11 have these active topic components. */
const commonActivityUI=readFileSync(new URL('../src/components/ActivityGuide.jsx',import.meta.url),'utf8');
const commonActivityCSS=readFileSync(new URL('../src/components/activityGuide.css',import.meta.url),'utf8');
const aminoLayoutV2UI=readFileSync(new URL('../src/amino/AminoChapter.jsx',import.meta.url),'utf8');
const biomoleculeLayoutV2UI=readFileSync(new URL('../src/biomolecules/BiomoleculeChapter.jsx',import.meta.url),'utf8');
const biomoleculeDiagramV2UI=readFileSync(new URL('../src/biomolecules/BiomoleculeInteractive.jsx',import.meta.url),'utf8');
const aminoTitrationDiagramV2UI=readFileSync(new URL('../src/amino/MCATActivities.jsx',import.meta.url),'utf8');
const aminoPhase2DiagramV2UI=readFileSync(new URL('../src/amino/Phase2Activities.jsx',import.meta.url),'utf8');
const aminoMoleculeV2UI=readFileSync(new URL('../src/amino/MoleculeViewer.jsx',import.meta.url),'utf8');
const glycolysisDiagramV2UI=readFileSync(new URL('../src/metabolism/PathwayCanvas.jsx',import.meta.url),'utf8');
const glycolysisExplorerV2UI=readFileSync(new URL('../src/metabolism/MetabolicExplorer.jsx',import.meta.url),'utf8');
assert(commonActivityUI.includes('export function ActivityGuide')&&commonActivityUI.includes('export function ActivityFrame'),'Shared activity map and contextual frame available');
assert(commonActivityUI.includes('Controls within the same activity may work together'),'State linkage explained instead of falsely claiming all controls independent');
assert(commonActivityUI.includes('Scroll naturally')||commonActivityUI.includes('Scroll naturally'.toLowerCase())||commonActivityUI.includes('Scroll naturally'.replace('Scroll','scroll')),'Activities are on one scrolling page');
assert(commonActivityCSS.includes('@media(max-width:680px)'),'Activity maps responsive on small screens');
assert(aminoLayoutV2UI.includes('<ActivityGuide')&&aminoLayoutV2UI.includes('<ActivityFrame'),'Amino acid interactive activities are individually framed');
for(const t of ['structure','side-chains','ionization','peptides','modifications'])
 assert(aminoLayoutV2UI.includes(t+':')||aminoLayoutV2UI.includes("'"+t+"':"),'Amino acid activity map exists for '+t);
assert(aminoLayoutV2UI.includes('selector and molecular diagram are connected')||aminoLayoutV2UI.includes('connected molecular viewer'),'Amino acid selector/viewer relationship is explained');
assert(biomoleculeLayoutV2UI.includes('INTERACTIVE_OVERVIEWS'),'Developed carbohydrate, lipid, and other water topics receive orientation');
for(const t of ['monosaccharides-and-stereochemistry','glycosidic-linkages','polysaccharides','glycoconjugates','fatty-acids-and-lipid-classes','membrane-organization','membrane-transport','membrane-proteins'])
 assert(biomoleculeLayoutV2UI.includes(t+':')||biomoleculeLayoutV2UI.includes("'"+t+"':"),'Filled Topic '+t+' retains purpose text');
assert((biomoleculeDiagramV2UI.match(/<PlotExportToolbar/g)||[]).length===9,'All nine chapter 7–8 SVG schematics offer PNG/SVG copying and saving');
assert(aminoTitrationDiagramV2UI.includes('<CurveDragTarget')&&aminoTitrationDiagramV2UI.includes('onEquivalentsChange={setEq}'),'Amino acid titration curve can be directly dragged');
assert((aminoTitrationDiagramV2UI.match(/<PlotExportToolbar/g)||[]).length>=2,'Amino titration and stereochemistry figures can be exported');
assert(aminoPhase2DiagramV2UI.includes('<PlotExportToolbar'),'Amino acid electrophoresis / IEF figure can be exported');
assert(aminoMoleculeV2UI.includes('<PlotExportToolbar'),'Live 2D/3D amino acid molecule can be exported without changing its model');
assert(aminoMoleculeV2UI.includes("maskIdentity?'chapter-4-unidentified-amino-acid'"),'Unknown structure export does not leak the hidden answer through filename');
assert((waterUI.match(/<PlotExportToolbar/g)||[]).length>=3,'Chapter 2 noncovalent and water diagrams offer exports alongside buffer titration');
assert(waterUI.includes('<ActivityGuide activities={guide}/>')&&waterUI.includes('<ActivityFrame index={4}'),'Chapter 2 buffer activities are explained as separate tools');
assert(glycolysisDiagramV2UI.includes('<PlotExportToolbar'),'Existing glycolysis pathway has PNG/SVG export');
assert(glycolysisExplorerV2UI.includes('the connected details and energy accounting'),'Glycolysis linked controls are explained honestly');
assert([1,3,5,6,9,14,28].every(n=>topicsForChapter(n).every(t=>!t.implemented)),'Empty textbook chapters remain placeholders, not fake interactive content');
console.log('Cross-chapter activity organization and export checks passed: filled topics in chapters 2,4,7,8 plus active glycolysis tool; placeholders untouched.');


/* Chapter 4, Topic 4.3: keep both pH visuals consistent with Chapter 2. */
assert(aminoMCATUI.includes('<PHGradientRange id="aa-mcat-charge-prediction-ph"'),'Charge prediction uses the shared universal-indicator pH slider');
assert(aminoMCATUI.includes('onChange={v=>{setPh(v);setChecked(false);setGuess(\'\');}}'),'Updating the prediction pH resets the revealed/entered answer');
assert(aminoMCATUI.includes("import {PH_STOPS,phIndicatorColor} from '../water/phIndicator.js';"),'Titration reuses the shared indicator color model');
assert(aminoMCATUI.includes('id="aa-mcat-titration-ph-gradient"')&&aminoMCATUI.includes('PH_STOPS.slice().reverse()'),'Titration curve has a top-basic/bottom-acidic SVG indicator gradient');
assert(aminoMCATUI.includes('stroke="url(#aa-mcat-titration-ph-gradient)"'),'Titration curve uses the universal-indicator gradient');
assert(aminoMCATUI.includes('<text x="18" y={(t+h-bottom)/2} textAnchor="middle"')&&aminoMCATUI.includes('>pH</text>'),'Titration Y-axis label is horizontal, readable without rotation');
assert(!aminoMCATUI.includes("rotate(-90 18"),'Titration Y-axis label must not be rotated');
const chapter4MCATCSS=readFileSync(new URL('../src/amino/mcat.css',import.meta.url),'utf8');
assert(chapter4MCATCSS.includes('.aa-mcat-two input.wa-ph-gradient-slider{')&&chapter4MCATCSS.includes('min-height:12px;')&&chapter4MCATCSS.includes('height:12px;'),'Charge-prediction slider matches slim 12px universal indicator track');
assert(chapter4MCATCSS.includes('width:21px;')&&chapter4MCATCSS.includes('height:21px;'),'Charge-prediction slider thumb matches Chapter 4 pH slider');
assert(aminoMCATUI.includes('fill={phIndicatorColor(selected.pH)}'),'Draggable titration marker uses the correct selected pH color');
assert(aminoMCATUI.includes('onEquivalentsChange={setEq}')&&aminoMCATUI.includes('<PlotExportToolbar'),'Titration dragging and PNG/SVG export remain available');
console.log('Topic 4.3 visual consistency checks passed: matching slim pH slider, titration colors, horizontal pH axis, preserved chemistry and exports.');


/* Six requested refinements: three matching 0–14 pH sliders and three horizontal chart-axis labels. */
assert(aminoMCATUI.includes('<PHGradientRange id="aa-peptide-charge-ph" min={0} max={14}'),'Peptide-charge lab uses the shared pH indicator slider');
assert(aminoMCATUI.includes("onChange={v=>{setPh(v);setGuess('');setChecked(false);setReveal(false);}}"),'Peptide-charge slider still resets predictions on change');
assert(aminoPhase2UI.includes('<PHGradientRange id="aa-substitution-ph" min={0} max={14}'),'Amino acid substitution lab uses the shared pH indicator slider');
assert(aminoPhase2UI.includes("onChange={v=>{setPH(v);setReveal(false);setPrediction('');}}"),'Residue-substitution slider still resets the prediction');
assert(aminoPhase2UI.includes('<PHGradientRange id="aa-separation-buffer-ph" min={0} max={14}'),'Peptide separation lab uses the shared pH indicator slider');
assert(aminoPhase2UI.includes('onChange={setPH}'),'Peptide separation maintains its pH state updates');
assert(chapter4MCATCSS.includes('.aa-mcat-controls input.wa-ph-gradient-slider{')&&chapter4MCATCSS.includes('min-height:12px;'),'Peptide-charge form grid cannot stretch its slim indicator slider');
assert(aminoPhase2CSS.includes('.aa-p2-controls input.wa-ph-gradient-slider{')&&aminoPhase2CSS.includes('min-height:12px;'),'Amino Phase 2 form grid cannot stretch its slim indicator sliders');
const fractionChartSix=phase2UI.slice(phase2UI.indexOf('function FractionChart'),phase2UI.indexOf('export function PolyproticSpeciesLab'));
const titrationChartSix=phase2UI.slice(phase2UI.indexOf('function TitrationChart'),phase2UI.indexOf('export function AdvancedTitrationLab'));
assert(fractionChartSix.includes('>Species fraction (%)</text>')&&fractionChartSix.includes('y={top-9}'),'Distribution chart labels percentage Y-axis horizontally');
assert(titrationChartSix.includes('>pH</text>')&&titrationChartSix.includes('y={top-8}'),'Triprotic titration Y-axis pH label is horizontal');
assert(!fractionChartSix.includes('rotate(')&&!titrationChartSix.includes('rotate('),'New chart-axis labels are not rotated');
const iefChartSix=aminoPhase2UI.slice(aminoPhase2UI.indexOf('export function PeptideSeparationLab'),aminoPhase2UI.indexOf('export function AminoAcidSynthesisConnections'));
assert(iefChartSix.includes('>pH gradient (2–12)</text>'),'IEF chart labels its x-axis pH gradient');
assert(iefChartSix.includes("height=mode==='ief'?335:310"),'IEF chart height keeps x-axis title fully visible without affecting gel view');
assert(phase2UI.includes('stroke={phIndicatorColor((p.pH+series[i].pH)/2)}')&&aminoMCATUI.includes('stroke="url(#aa-mcat-titration-ph-gradient)"'),'Existing titration pH color scales preserved');
console.log('Six visual refinements passed: 3 matching pH sliders and 3 horizontal plot labels; chemistry and color curves retained.');


/* Chapter 7 and 8: extend diagram interaction and export consistency to populated content. */
const carbohydrateLipidUI=readFileSync(new URL('../src/biomolecules/BiomoleculeInteractive.jsx',import.meta.url),'utf8');
const carbohydrateLipidCSS=readFileSync(new URL('../src/biomolecules/biomolecules.css',import.meta.url),'utf8');
assert(carbohydrateLipidUI.includes('onToggleAnomer={()=>setAnomer(current=>current===\'alpha\'?\'beta\':\'alpha\')}'),'Haworth C1 direct interaction updates the same state as the anomer dropdown');
assert(carbohydrateLipidUI.includes('role={c.n===1?\'button\':undefined}')&&carbohydrateLipidUI.includes("event.key==='Enter'||event.key===' '"),'Haworth C1 interaction is accessible to keyboard users');
assert(carbohydrateLipidUI.includes('className={c.n===1?\'bm-haworth-anomer-target\':undefined}'),'Haworth C1 direct interaction has keyboard-focus styling');
assert((carbohydrateLipidUI.match(/<CurveDragTarget/g)||[]).length===3,'Lipid packing and two transport concentration bars are directly adjustable');
assert(carbohydrateLipidUI.includes("setUnsaturation(Math.round(value/10)*10)")&&carbohydrateLipidUI.includes("min={0} max={100} step={10} value={unsaturation}"),'Membrane diagram drag synchronizes the existing percentage slider and respects its step');
assert(carbohydrateLipidUI.includes("value={outside}")&&carbohydrateLipidUI.includes("value={inside}")&&carbohydrateLipidUI.includes("setOutside(Math.round(value))")&&carbohydrateLipidUI.includes("setInside(Math.round(value))"),'Diagram concentration bars synchronize the two existing mM sliders');
assert(carbohydrateLipidUI.includes("30 mM</text>")&&carbohydrateLipidUI.includes("0</text>"),'Membrane concentration diagram has numeric units and endpoint labels');
assert((carbohydrateLipidUI.match(/<PlotExportToolbar/g)||[]).length===9,'All original carbohydrate and lipid SVG export menus are preserved');
for(const key of ['chapter-7-glycosidic-linkage-','chapter-7-polysaccharide-','chapter-7-glycoconjugate-','chapter-8-membrane-packing-','chapter-8-membrane-transport-','chapter-8-membrane-proteins-']){
 assert(carbohydrateLipidUI.includes(key),'Diagram export filenames describe their selected state: '+key);
}
assert(carbohydrateLipidCSS.includes('height:12px;')&&carbohydrateLipidCSS.includes('min-height:12px;')&&carbohydrateLipidCSS.includes('width:21px;'),'Lipids use the same slim track and thumb dimensions as the pH slider, without pH colors');
assert(carbohydrateLipidCSS.includes('.bm-figure .wa-curve-drag-target:focus-visible')&&carbohydrateLipidCSS.includes('.bm-haworth-anomer-target:focus-visible'),'Figure keyboard controls have visible focus indicators');
console.log('Chapters 7 and 8 checks passed: C1 anomer direct interaction, linked membrane and transport controls, slim sliders, annotated concentrations, and nine exportable diagrams.');


/* Chapter 4.1: common Fischer scaffold precedes complete 2D/3D structural views. */
import {moleculeGraphs as chapter41Graphs} from '../src/amino/moleculeGraphs.js';
import {withExplicitHydrogens,bondedHydrogenCount} from '../src/amino/explicitHydrogens.js';
const chapter41UI=readFileSync(new URL('../src/amino/AminoChapter.jsx',import.meta.url),'utf8');
const chapter41Viewer=readFileSync(new URL('../src/amino/MoleculeViewer.jsx',import.meta.url),'utf8');
const chapter41Fischer=readFileSync(new URL('../src/amino/FischerOverview.jsx',import.meta.url),'utf8');
assert(chapter41UI.includes('<FischerOverview one={selected}/>'),'Topic 4.1 displays the fixed Fischer scaffold');
assert(chapter41UI.indexOf('<FischerOverview one={selected}/>')<chapter41UI.indexOf('<LinkedStructurePair key={selected} one={selected}/>'),'Fischer remains the first molecular visualization in Topic 4.1');
assert(chapter41UI.includes('viewMode="2d" hideViewToggle showHydrogens')&&chapter41UI.includes('viewMode="3d" hideViewToggle showHydrogens'),'Both expanded 2D and 3D representations appear together below Fischer');
assert(chapter41Fischer.includes('fischerSidechain(one)')&&chapter41Fischer.includes('d.nodes.map')&&chapter41Fischer.includes('d.bonds.map'),'Fischer now draws the side-chain molecular graph instead of a text formula');
assert(chapter41Fischer.includes('d.proline')&&chapter41Fischer.includes('d.glycine'),'Proline and glycine special cases remain explained in the Fischer overview');
assert(chapter41Viewer.includes('withExplicitHydrogens(data,one)')&&chapter41Viewer.includes('showHydrogens=false'),'Hydrogen expansion is opt-in and does not disturb earlier topic viewers');
assert(chapter41Viewer.includes('viewMode=null')&&chapter41Viewer.includes("mode==='3d'"),'2D and rotatable 3D modes remain supported');
assert(chapter41Fischer.includes('<PlotExportToolbar')&&chapter41Viewer.includes('<PlotExportToolbar'),'Fischer, 2D and 3D preserve image exports');
const chapter41ExpectedH={A:7,R:15,N:8,D:6,C:7,Q:10,E:8,G:5,H:9,I:13,L:13,K:15,M:11,F:11,P:9,S:7,T:9,W:12,Y:11,V:11};
for(const [one,expected] of Object.entries(chapter41ExpectedH)){
 const input=chapter41Graphs[one],originalLength=input[0].length;
 assert(input,'Missing molecular graph for '+one);
 const [atoms,bonds]=withExplicitHydrogens(input,one);
 const added=atoms.slice(originalLength);
 assert.equal(added.length,expected,one+' must show its chemically expected count of bonded hydrogens near neutral pH');
 assert.deepEqual(atoms.slice(0,originalLength),input[0],one+' retains existing heavy-atom geometry and ordering');
 assert.deepEqual(bonds.slice(0,input[1].length),input[1],one+' retains existing bonds');
 for(let i=originalLength;i<atoms.length;i++){
  assert.equal(atoms[i][0],'H',one+' added atom must be H');
  assert(atoms[i].slice(2).every(Number.isFinite),one+' added hydrogen coordinates must be finite');
  const hb=bonds.filter(b=>b[0]===i||b[1]===i);
  assert.equal(hb.length,1,one+' added H must have exactly one bond');
  assert.equal(hb[0][2],2,one+' added hydrogen bond is single');
  assert(hb[0][0]<originalLength,one+' hydrogen bonds to a heavy atom, not another hydrogen');
 }
 for(let i=0;i<originalLength;i++){
  assert.equal(bonds.filter(b=>b[0]===i&&b[1]>=originalLength).length,bondedHydrogenCount(input[0],input[1],i,one),'Hydrogen count matches the valence of heavy atom '+i+' in '+one);
 }
}
assert.equal(bondedHydrogenCount(chapter41Graphs.G[0],chapter41Graphs.G[1],1,'G'),2,'Glycine alpha carbon has two explicit hydrogens');
assert.equal(bondedHydrogenCount(chapter41Graphs.P[0],chapter41Graphs.P[1],7,'P'),2,'Proline protonated ring nitrogen has two explicit hydrogens');
console.log('Chapter 4.1 Fischer/2D/3D and explicit-H checks passed for all 20 standard amino acids.');


/* Chapter 4.1 follow-up: responsive parallel structure views and shared atom selection. */
const chapter41CSS=readFileSync(new URL('../src/amino/amino.css',import.meta.url),'utf8');
assert(chapter41CSS.includes('.aa-full-structure-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr))'),'2D and 3D appear in two columns on wide screens');
assert(chapter41CSS.includes('@media(max-width:900px)')&&chapter41CSS.includes('.aa-full-structure-grid{grid-template-columns:minmax(0,1fr)}'),'2D and 3D stack on narrow screens');
const pairSource=chapter41UI.slice(chapter41UI.indexOf('function LinkedStructurePair'),chapter41UI.indexOf('function TheInteractive'));
assert(pairSource.includes('const [selectedAtom,setSelectedAtom]=useState(null)'),'Linked viewers have one shared selection state');
assert((pairSource.match(/selectedAtom={selectedAtom} onAtomSelect={setSelectedAtom}/g)||[]).length===2,'Both 2D and 3D views receive the same selection and setter');
assert(pairSource.includes('viewMode="2d" hideViewToggle showHydrogens')&&pairSource.includes('viewMode="3d" hideViewToggle showHydrogens'),'Both linked views retain all explicit hydrogens');
assert(chapter41UI.includes('<LinkedStructurePair key={selected} one={selected}/>'),'Changing amino acids resets selected atom by remounting linked pair');
assert(chapter41Viewer.includes('selectedAtom=null,onAtomSelect=null'),'Viewer supports optional controlled atom selection');
assert(chapter41Viewer.includes('const activeSelection=onAtomSelect?selectedAtom:selected')&&chapter41Viewer.includes('const pickAtom=onAtomSelect||setSelected'),'Linked selections update the shared index while standalone viewers retain local state');
assert(chapter41Viewer.includes('onPick={pickAtom}')&&chapter41Viewer.includes('selected={safeSelected}'),'Atom taps and highlights both use the same selected index');
assert(chapter41Viewer.includes("mode==='3d'")&&chapter41Viewer.includes("setAngles({x:d.angles.x+"),'3D dragging and its rotation state are preserved');
console.log('Chapter 4.1 linked viewer checks passed: responsive 2-column layout, shared 2D/3D atom highlighting, hydrogen support, and 3D rotation.');


/* Topic 4.1 R-group structural bonds, branching, carbonyl and aromatic rings. */
import {fischerSidechain,identifyAminoBackbone} from '../src/amino/fischerSidechain.js';
const all20Codes='ARNDCQEGHILKMFPSTWYV'.split('');
assert.equal(all20Codes.length,20);
for(const one of all20Codes){
 const source=chapter41Graphs[one];
 const d=fischerSidechain(one);
 const backbone=identifyAminoBackbone(source);
 assert.equal(d.alpha,backbone.alpha,one+' side chain uses the correct alpha carbon');
 assert(source[0][d.amino][0]==='N'&&source[0][d.carboxyl][0]==='C',one+' keeps the amino and carboxyl group fixed');
 const selected=new Set(d.nodes.filter(n=>n.index>=0).map(n=>n.index));
 assert.equal(selected.size,d.nodes.filter(n=>n.index>=0).length,one+' has no duplicated chemical atoms in its side-chain drawing');
 for(const atom of d.nodes){
  assert(Number.isFinite(atom.x)&&Number.isFinite(atom.y),one+' side-chain atom has finite SVG coordinates');
  assert(atom.x>70&&atom.x<730&&atom.y>175&&atom.y<449,one+' side-chain atom fits the highlighted chemical-drawing area');
 }
 for(const bond of d.bonds){
  assert(d.positions.has(bond.from)&&d.positions.has(bond.to),one+' every drawn bond connects two displayed atom positions');
  assert([2,4].includes(bond.order),one+' bonds are drawn as single or chemical double bonds');
  assert(bond.from===d.alpha||bond.to===d.alpha||bond.from===d.amino||bond.to===d.amino||
    (selected.has(bond.from)&&selected.has(bond.to)),one+' every side-chain bond stays within its graph');
 }
 if(one!=='G'){
  assert(d.root!==undefined&&selected.has(d.root),one+' has a connected R-group attachment to the alpha carbon');
  assert(d.bonds.some(b=>(b.from===d.alpha&&b.to===d.root)||(b.from===d.root&&b.to===d.alpha)),one+' Fischer R group is bonded directly to C-alpha');
 }else{
  assert.equal(d.root,undefined,'Glycine side chain has no additional heavy atom');
  assert.equal(d.nodes.length,1,'Glycine displays H as its entire variable side chain');
  assert.equal(d.nodes[0].label,'H');
 }
}
const prolineDrawing=fischerSidechain('P');
assert(prolineDrawing.bonds.some(b=>b.from===prolineDrawing.amino||b.to===prolineDrawing.amino),'Proline side chain visibly closes its ring onto the backbone N');
for(const one of ['F','Y','H','W']){
 const drawing=fischerSidechain(one);
 assert(drawing.bonds.filter(b=>b.order===4).length>=2,one+' aromatic side chain has recognizable alternating double bonds');
}
for(const one of ['D','E','N','Q']){
 const d=fischerSidechain(one);
 assert(d.bonds.some(b=>b.order===4),one+' side-chain carbonyl C=O must be drawn as a double bond');
}
for(const one of ['V','I','L','T']){
 const d=fischerSidechain(one);
 assert(d.bonds.some(b=>d.nodes.some(n=>n.index>=0&&d.bonds.filter(bond=>bond.from===n.index||bond.to===n.index).length>=3)),one+' retains branched side-chain connectivity');
}
const valineGraph=chapter41Graphs.V[1];
assert(valineGraph.some(b=>b[0]===3&&b[1]===5&&b[2]===2),'Valine carboxylate must bond to alpha carbon');
assert(!valineGraph.some(b=>(b[0]===4&&b[1]===5)||(b[0]===5&&b[1]===4)),'Valine carboxylate must not be incorrectly bonded to amino nitrogen');
assert(chapter41Fischer.includes('The R group is drawn as a flat structural formula')&&chapter41Fischer.includes('full atom-by-atom hydrogen visibility'),'Fischer projection distinguishes chemically connected 2D R-group drawing from all-H molecular views');
console.log('Fischer connected side-chain diagrams passed: all 20 amino acids, correct alpha attachments, aromatic/double bonds, branching and proline ring.');


/* The Fischer side-chain heading stays outside the atom/bond drawing region. */
assert(chapter41Fischer.includes('<text x="30" y="32" fontSize="13" fontWeight="800" fill="#348669" letterSpacing=".5">VARIABLE SIDE CHAIN · CHEMICAL STRUCTURE</text>'),'Fischer variable side-chain heading is in the upper-left reserved area, clear of all 20 R-group structures');
assert(!chapter41Fischer.includes('<text x="90" y="205"'),'Fischer heading is no longer positioned over the R-group chemical drawing');
console.log('Fischer side-chain heading placement check passed: label is outside the chemical structure area.');

// Chapter 11: complete lesson data, model checks, and live routing.
import {enzymeLessons,enzymeIntroduction} from '../src/enzymes/enzymeLessons.js';
import {michaelisMenten,hillRate,inhibitionParameters,phosphorylatedFraction,cleavedFraction,fitError} from '../src/enzymes/enzymeModels.js';
assert(chapters.find(c=>c.number===11).implemented);
assert(enzymeIntroduction.length>100);
assert.equal(topicsForChapter(11).length,8);
assert.equal(Object.keys(enzymeLessons).length,8);
for(const topic of topicsForChapter(11)){
 assert(topic.implemented);
 const l=enzymeLessons[topic.id];
 assert(l&&l.intro.length>100&&l.points.length>=5&&l.key.length>=4);
 assert(l.caseStudy.text.length>70&&l.callout.length>50&&l.explore.length>70);
 assert(l.questions.length>=3&&l.questions.every(q=>q.options.length===4&&Number.isInteger(q.correct)&&q.correct>=0&&q.correct<4&&q.why.length>20));
 assert(l.apply.kind==='choice'?l.apply.options.length===4&&Number.isInteger(l.apply.correct):Number.isFinite(l.apply.answer));
}
assert.equal(michaelisMenten(4,4,100),50);
assert.equal(hillRate(4,4,100,3),50);
assert.equal(hillRate(2,4,100,2),20);
assert.deepEqual(inhibitionParameters(4,100,1,'competitive'),{km:8,vmax:100});
assert.deepEqual(inhibitionParameters(4,100,1,'uncompetitive'),{km:2,vmax:50});
assert.deepEqual(inhibitionParameters(4,100,1,'noncompetitive'),{km:4,vmax:50});
assert.equal(phosphorylatedFraction(3,1),.75);
assert.equal(cleavedFraction(0,5),0);
assert(Math.abs(cleavedFraction(1,1)-(1-Math.exp(-1)))<1e-10);
assert(fitError(4,100)<fitError(8,100));
assert(reusableUI.includes('chapter===11?<EnzymeInteractive'));
console.log('Chapter 11 checks passed: eight topics, 40 stages, 24 practice questions and eight applications.');

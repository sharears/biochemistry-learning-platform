import {aminoAcids,aminoByLetter,ionizationExamples,acidFraction,baseFraction,netCharge,isoelectricPoint} from './aminoData.js';

/** Chapter 4 Phase 1: classroom approximations for unmodified peptides.
 * pKa values are for free amino acid functional groups; real terminal and
 * protein-residue values depend on sequence, environment and ionic strength.
 */
export const MODEL_TERMINI={n:9.0,c:2.2};
const validatePH=pH=>{if(!Number.isFinite(pH)||pH<0||pH>14)throw new RangeError('pH must be between 0 and 14.');};
export function normalizePeptide(sequence){
 const clean=String(sequence??'').toUpperCase().replace(/[\s-]/g,'');
 if(clean.length<1||clean.length>12||[...clean].some(x=>!aminoByLetter[x])){
  throw new RangeError('Enter 1–12 standard amino-acid one-letter codes (e.g. KED or GHK).');
 }
 return clean;
}
export function peptideSites(sequence){
 const seq=normalizePeptide(sequence);
 const groups=[
  {id:'N',label:'Free N-terminus',pKa:MODEL_TERMINI.n,type:'base',residue:null},
  {id:'C',label:'Free C-terminus',pKa:MODEL_TERMINI.c,type:'acid',residue:null}
 ];
 for(let i=0;i<seq.length;i++){
  const one=seq[i],side=ionizationExamples[one]?.side;
  if(!side)continue;
  groups.push({id:'side-'+(i+1),label:aminoByLetter[one].name+' side chain ('+(i+1)+')',
   pKa:side.pKa,type:side.type,residue:one});
 }
 return groups;
}
export function peptideCharge(sequence,pH){
 validatePH(pH);
 const seq=normalizePeptide(sequence);
 const contributions=peptideSites(seq).map(g=>{
  const protonatedFraction=baseFraction(pH,g.pKa);
  const deprotonatedFraction=acidFraction(pH,g.pKa);
  return {...g,protonatedFraction,deprotonatedFraction,
   contribution:g.type==='base'?protonatedFraction:-deprotonatedFraction};
 });
 const net=contributions.reduce((s,g)=>s+g.contribution,0);
 const integerLike=contributions.reduce((s,g)=>s+(g.type==='base'?(pH<g.pKa?1:0):(pH>g.pKa?-1:0)),0);
 return {sequence:seq,pH,net,contributions,dominantCharge:integerLike,sideChains:contributions.length-2};
}
export function peptidePI(sequence){
 const seq=normalizePeptide(sequence);
 let lo=0,hi=14;
 for(let i=0;i<90;i++){
  const mid=(lo+hi)/2;
  if(peptideCharge(seq,mid).net>0)lo=mid;
  else hi=mid;
 }
 return (lo+hi)/2;
}
export function freeAminoTitration(one,concentrationM=.050,volumeL=.100,naohStockM=.100,equivalents=0){
 if(!ionizationExamples[one])throw new RangeError('Select one of the nine free amino acids with modeled titratable groups.');
 for(const [v,name,min,max] of [[concentrationM,'Initial concentration',1e-6,1],[volumeL,'Initial volume',1e-6,10],[naohStockM,'NaOH stock',1e-6,5],[equivalents,'Equivalents added',0,4]]){
  if(!Number.isFinite(v)||v<min||v>max)throw new RangeError(name+' is outside supported range.');
 }
 const p=ionizationExamples[one],sites=[{pKa:p.carboxyl,type:'acid'},{pKa:p.amino,type:'base'}];
 if(p.side)sites.push(p.side);
 const positiveSites=1+(p.side?.type==='base'?1:0);
 const nSites=sites.length;
 if(equivalents>nSites+.5)throw new RangeError('Maximum titrant addition is total titratable groups plus 0.5 equivalents.');
 // Start from the fully protonated amino-acid chloride salt. Each positive
 // site is balanced by one Cl−, and complete titration requires N equivalents.
 const totalMoles=concentrationM*volumeL,addedNaOHMoles=equivalents*totalMoles;
 const baseVolumeL=addedNaOHMoles/naohStockM,finalVolumeL=volumeL+baseVolumeL;
 const C=totalMoles/finalVolumeL,sodium=addedNaOHMoles/finalVolumeL,chloride=positiveSites*C;
 const f=pH=>{
  const h=10**(-pH),oh=1e-14/h;
  return h+sodium+C*netCharge(one,pH)-oh-chloride;
 };
 let lo=-2,hi=16;
 if(f(lo)<0||f(hi)>0)throw new RangeError('Titration state exceeds model bounds.');
 for(let i=0;i<100;i++){const mid=(lo+hi)/2;if(f(mid)>0)lo=mid;else hi=mid;}
 const pH=(lo+hi)/2;
 const fractions=sites.map(g=>({pKa:g.pKa,type:g.type,
  deprotonatedFraction:acidFraction(pH,g.pKa),protonatedFraction:baseFraction(pH,g.pKa)}));
 return {one,pH,equivalents,maxEquivalents:nSites+.5,totalMoles,addedNaOHMoles,baseVolumeL,
  finalVolumeL,analyticalM:C,net:netCharge(one,pH),chlorideM:chloride,
  groupFractions:fractions,chargeResidual:f(pH)};
}
export const TITRATION_CHOICES=['G','D','E','H','K','R','C','Y','A'];
export const alphaStereochemistry=aminoAcids.map(a=>{
 if(a.one==='G')return {one:a.one,name:a.name,chiral:false,l:'achiral',d:'achiral'};
 return {one:a.one,name:a.name,chiral:true,l:a.one==='C'?'R':'S',d:a.one==='C'?'S':'R',
  note:['I','T'].includes(a.one)?'Only the α-center is classified here; this amino acid has an additional stereogenic β-carbon.':''};
});
export const alphaStereoByLetter=Object.fromEntries(alphaStereochemistry.map(x=>[x.one,x]));

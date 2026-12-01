import {KW_25C} from './waterChemistry.js';

/** Phase 2: ideal dilute *triprotic* acid systems at 25 °C.
 * All four species are included in electroneutrality and mass balance.
 * Fixed textbook pKa values are illustrative (ionic strength and activity
 * can change observed values in real buffer recipes).
 */
export const triproticSystems={
 phosphate:{
  label:'Phosphate',acid:'Phosphoric acid',pKas:[2.15,7.20,12.35],
  species:['H₃PO₄','H₂PO₄⁻','HPO₄²⁻','PO₄³⁻'],
  colors:['#d47854','#e6b343','#329e85','#526bbc'],
  stockPairs:[
   {id:'middle',label:'NaH₂PO₄ + Na₂HPO₄',acidIndex:1,baseIndex:2,acidStock:'NaH₂PO₄',baseStock:'Na₂HPO₄'},
   {id:'extremes',label:'H₃PO₄ + Na₃PO₄',acidIndex:0,baseIndex:3,acidStock:'H₃PO₄',baseStock:'Na₃PO₄'}
  ]
 },
 citrate:{
  label:'Citrate',acid:'Citric acid',pKas:[3.13,4.76,6.40],
  species:['H₃Cit','H₂Cit⁻','HCit²⁻','Cit³⁻'],
  colors:['#cb6659','#e5aa39','#4b9f8a','#586bc0'],
  stockPairs:[
   {id:'extremes',label:'Citric acid + trisodium citrate',acidIndex:0,baseIndex:3,acidStock:'Citric acid (H₃Cit)',baseStock:'Trisodium citrate (Na₃Cit)'}
  ]
 }
};
const isNumber=n=>typeof n==='number'&&Number.isFinite(n);
function finiteBetween(v,name,min,max){if(!isNumber(v)||v<min||v>max)throw new RangeError(name+' must be between '+min+' and '+max+'.');}
export function polyproticDistribution(system,pH,totalM=0.020){
 const model=triproticSystems[system];
 if(!model)throw new RangeError('Unknown polyprotic acid system.');
 finiteBetween(pH,'pH',-2,16);
 finiteBetween(totalM,'Total acid concentration',0,2);
 // log weights relative to fully protonated H3A: log(w_i/w_0).
 // Recenter to avoid overflow or underflow at extreme pH.
 const ln10=Math.LN10,weightsLog=[0];
 for(let i=0;i<3;i++)weightsLog.push(weightsLog[i]+(pH-model.pKas[i])*ln10);
 const max=Math.max(...weightsLog),raw=weightsLog.map(w=>Math.exp(w-max));
 const denom=raw.reduce((a,b)=>a+b,0);
 const fractions=raw.map(w=>w/denom);
 const concentrations=fractions.map(f=>f*totalM);
 const meanCharge=fractions.reduce((sum,f,i)=>sum+i*f,0);
 const dominantIndex=fractions.indexOf(Math.max(...fractions));
 return {system,pH,totalM,fractions,concentrations,meanCharge,
  species:model.species,pKas:model.pKas,dominantIndex,dominant:model.species[dominantIndex],
  sumFractions:fractions.reduce((a,b)=>a+b,0)};
}
function solvePH(chargeResidual){
 let lo=-2,hi=16;
 if(!(chargeResidual(lo)>0&&chargeResidual(hi)<0))throw new RangeError('Input is outside the supported equilibrium range.');
 for(let n=0;n<110;n++){
  const mid=(lo+hi)/2;
  if(chargeResidual(mid)>0)lo=mid;else hi=mid;
 }
 return (lo+hi)/2;
}
/**
 * An isolated system containing one triprotic acid, its sodium salt forms,
 * added strong acid/base, and water. Counterions are fully accounted for.
 * Values represent moles; finalVolumeL is after all additions.
 */
export function solvePolyproticMixture({
 system,totalAcidMoles,sodiumMoles=0,addedHClMoles=0,
 addedNaOHMoles=0,finalVolumeL
}){
 if(!triproticSystems[system])throw new RangeError('Unknown system.');
 finiteBetween(totalAcidMoles,'Total triprotic acid moles',0,10);
 finiteBetween(sodiumMoles,'Sodium counterion moles',0,20);
 finiteBetween(addedHClMoles,'HCl moles',0,20);
 finiteBetween(addedNaOHMoles,'NaOH moles',0,20);
 finiteBetween(finalVolumeL,'Final volume in liters',0.000001,100);
 const totalM=totalAcidMoles/finalVolumeL;
 const charge=pH=>{
  const hydrogen=10**(-pH),hydroxide=KW_25C/hydrogen;
  const d=polyproticDistribution(system,pH,totalM);
  return hydrogen+(sodiumMoles+addedNaOHMoles)/finalVolumeL-
   hydroxide-(addedHClMoles/finalVolumeL)-totalM*d.meanCharge;
 };
 const pH=solvePH(charge);
 const distribution=polyproticDistribution(system,pH,totalM);
 const h=10**(-pH),oh=KW_25C/h;
 return {...distribution,h,oh,finalVolumeL,sodiumMoles,
  addedHClMoles,addedNaOHMoles,
  chargeResidual:charge(pH),averageBoundProtons:3-distribution.meanCharge};
}
/** Titrate a pure H3A solution with sodium hydroxide and allow volume to grow. */
export function triproticTitration({
 system,initialAcidM=0.05,initialVolumeL=0.1,baseStockM=0.1,equivalents=0
}){
 finiteBetween(initialAcidM,'Initial acid molarity',.000001,1);
 finiteBetween(initialVolumeL,'Initial solution volume',.000001,10);
 finiteBetween(baseStockM,'NaOH stock molarity',.000001,5);
 finiteBetween(equivalents,'Base equivalents',0,3.5);
 const totalAcidMoles=initialAcidM*initialVolumeL;
 const addedNaOHMoles=equivalents*totalAcidMoles;
 const addedBaseVolumeL=addedNaOHMoles/baseStockM;
 return {...solvePolyproticMixture({system,totalAcidMoles,
   addedNaOHMoles,finalVolumeL:initialVolumeL+addedBaseVolumeL}),
  initialAcidM,initialVolumeL,baseStockM,equivalents,addedBaseVolumeL,totalAcidMoles};
}
export function triproticTitrationSeries(options,count=71){
 finiteBetween(count,'Number of points',2,301);
 return Array.from({length:count},(_,i)=>triproticTitration({...options,equivalents:3.5*i/(count-1)}));
}
/**
 * Plan a buffer at a specified pH using two separately prepared sodium-salt
 * forms of a triprotic acid. The exact mixture ratio satisfies charge balance
 * (including water), not just a two-state Henderson–Hasselbalch shortcut.
 */
export function planPolyproticBuffer({
 system,pairId,targetPH,totalM,finalVolumeL,acidStockM,baseStockM
}){
 const model=triproticSystems[system];
 if(!model)throw new RangeError('Unknown polyprotic system.');
 const pair=model.stockPairs.find(p=>p.id===pairId);
 if(!pair)throw new RangeError('Unknown stock pair.');
 finiteBetween(targetPH,'Target pH',0,14);
 finiteBetween(totalM,'Final analytical buffer molarity',.000001,1);
 finiteBetween(finalVolumeL,'Preparation volume in liters',.001,10);
 finiteBetween(acidStockM,'Acid-form stock molarity',.000001,5);
 finiteBetween(baseStockM,'Base-form stock molarity',.000001,5);
 const d=polyproticDistribution(system,targetPH,totalM);
 const h=10**(-targetPH),oh=KW_25C/h;
 // [Na+] = C*meanCharge + [OH-] - [H+]
 const sodiumPerAcid=(totalM*d.meanCharge+oh-h)/totalM;
 const fractionBase=(sodiumPerAcid-pair.acidIndex)/(pair.baseIndex-pair.acidIndex);
 if(fractionBase<0||fractionBase>1)throw new RangeError('Target pH cannot be made from these two stocks at this concentration. Choose another stock pair or target pH.');
 const totalAcidMoles=totalM*finalVolumeL;
 const baseMoles=totalAcidMoles*fractionBase,acidMoles=totalAcidMoles-baseMoles;
 const acidVolumeL=acidMoles/acidStockM,baseVolumeL=baseMoles/baseStockM;
 const waterVolumeL=finalVolumeL-acidVolumeL-baseVolumeL;
 if(waterVolumeL< -1e-10)throw new RangeError('Available stocks are too dilute for this final volume. Choose stronger stocks or a lower target concentration.');
 const sodiumMoles=pair.acidIndex*acidMoles+pair.baseIndex*baseMoles;
 const verification=solvePolyproticMixture({system,totalAcidMoles,sodiumMoles,finalVolumeL});
 return {system,pair,pH:verification.pH,targetPH,totalM,finalVolumeL,totalAcidMoles,
  fractionBase,acidMoles,baseMoles,acidVolumeL,baseVolumeL,waterVolumeL:Math.max(0,waterVolumeL),
  sodiumMoles,distribution:verification};
}
export function challengePolyproticBuffer(plan,{HClVolumeL=0,NaOHVolumeL=0,strongStockM=.1}={}){
 finiteBetween(HClVolumeL,'Added HCl volume',0,10);
 finiteBetween(NaOHVolumeL,'Added NaOH volume',0,10);
 finiteBetween(strongStockM,'Strong acid/base molarity',.000001,5);
 return solvePolyproticMixture({system:plan.system,totalAcidMoles:plan.totalAcidMoles,
  sodiumMoles:plan.sodiumMoles,
  addedHClMoles:HClVolumeL*strongStockM,
  addedNaOHMoles:NaOHVolumeL*strongStockM,
  finalVolumeL:plan.finalVolumeL+HClVolumeL+NaOHVolumeL});
}
// Synthetic, ORIGINAL measurements for teaching how pKa is extracted at the
// monoprotic half-equivalence point (not a transcript of a book figure).
export const unknownMonoproticTitration={
 label:'Unknown monoprotic weak acid · classroom data',
 equivalents:[.10,.20,.35,.50,.65,.80,.90],
 pH:[4.23,4.58,4.86,5.19,5.46,5.80,6.14],
 referencePKa:5.19
};

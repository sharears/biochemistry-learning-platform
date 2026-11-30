import {KW_25C} from './waterChemistry.js';

/**
 * Chapter 2 quantitative practice, ideal dilute aqueous solutions at 25 °C.
 * Activity-based effects, other ions, CO2 uptake, and polyprotic speciation
 * are outside the scope of the Phase 1 models.
 */
const finite=x=>typeof x==='number'&&Number.isFinite(x);
const positive=(v,name)=>{if(!finite(v)||v<=0||v>10)throw new RangeError(name+' must be positive and finite (≤10 for these teaching examples).');};
const nonnegative=(v,name)=>{if(!finite(v)||v<0||v>10)throw new RangeError(name+' must be nonnegative and finite.');};
export const hydrogenFromPH=ph=>{if(!finite(ph)||ph<-2||ph>16)throw new RangeError('pH must be −2 to 16.');return 10**(-ph);};
export const hydroxideFromPH=ph=>KW_25C/hydrogenFromPH(ph);
export const pHFromHydrogen=h=>{positive(h,'[H+]');return -Math.log10(h);};
export const pHFromHydroxide=oh=>{positive(oh,'[OH−]');return 14+Math.log10(oh);};
export const mmToM=mM=>{nonnegative(mM,'millimolar concentration');return mM/1000;};
export const pKaFromKa=Ka=>{positive(Ka,'Ka');return -Math.log10(Ka);};
export const KaFromPKa=pKa=>{if(!finite(pKa)||pKa<0||pKa>16)throw new RangeError('pKa must be 0 to 16.');return 10**(-pKa);};
export const hhRatio=(pH,pKa)=>10**(pH-pKa);
export const hhPH=(pKa,ratio)=>{positive(ratio,'conjugate base/acid ratio');return pKa+Math.log10(ratio);};

/** Find Ka from a measured pH in a pure monoprotic weak acid solution.
 * [A-]=[H+]-[OH-] (no added ions); [HA]=C-[A-].
 * This uses measured equilibrium pH rather than the [H+]≈sqrt(Ka*C)
 * approximation, which becomes inaccurate at large degrees of dissociation.
 */
export function weakAcidKaFromPH(C,pH){
 positive(C,'weak-acid analytical concentration');
 const h=hydrogenFromPH(pH),oh=KW_25C/h,ionized=h-oh;
 if(ionized<=0||ionized>=C)throw new RangeError('Measured pH is incompatible with a pure monoprotic acid of the selected concentration.');
 const undissociated=C-ionized,Ka=h*ionized/undissociated;
 return {h,oh,ionized,undissociated,Ka,pKa:-Math.log10(Ka),fraction:ionized/C};
}
export function weakAcidPH(C,Ka){
 positive(C,'analytical concentration');positive(Ka,'Ka');
 let low=-2,high=14;
 for(let i=0;i<100;i++){
  const pH=(low+high)/2,h=10**(-pH);
  const charge=h-KW_25C/h-C*Ka/(Ka+h);
  if(charge>0)low=pH;else high=pH;
 }
 return (low+high)/2;
}
export const bufferRecipeSystems={
 acetate:{name:'Acetate (acetic acid / sodium acetate)',acid:'CH₃COOH',base:'CH₃COO⁻',pKa:4.76,stockAcid:'Acetic acid',stockBase:'Sodium acetate'},
 phosphate:{name:'Phosphate (dihydrogen / hydrogen phosphate)',acid:'H₂PO₄⁻',base:'HPO₄²⁻',pKa:7.21,stockAcid:'NaH₂PO₄',stockBase:'Na₂HPO₄'}
};
/** For pre-made conjugate acid and sodium-salt stock solutions. */
export function planBufferRecipe({pKa,targetPH,totalM,finalVolumeL,acidStockM,baseStockM}){
 if(!finite(pKa)||!finite(targetPH)||Math.abs(targetPH-pKa)>4)throw new RangeError('Target pH must be within four units of pKa; strong buffer capacity is usually limited to pKa ± 1.');
 positive(totalM,'final buffer concentration');
 positive(finalVolumeL,'final volume');
 positive(acidStockM,'acid stock concentration');
 positive(baseStockM,'base stock concentration');
 const ratio=hhRatio(targetPH,pKa);
 const totalMoles=totalM*finalVolumeL;
 const acidMoles=totalMoles/(1+ratio),baseMoles=totalMoles-acidMoles;
 const acidVolumeL=acidMoles/acidStockM,baseVolumeL=baseMoles/baseStockM;
 const waterVolumeL=finalVolumeL-acidVolumeL-baseVolumeL;
 if(waterVolumeL<-1e-10)throw new RangeError('Stocks require more than the requested final volume; increase stock concentration or lower the buffer concentration.');
 return {ratio,totalMoles,acidMoles,baseMoles,acidVolumeL,baseVolumeL,
  waterVolumeL:Math.max(0,waterVolumeL),finalVolumeL,totalM,pKa,targetPH};
}
/**
 * True volume-aware mixing after preparing a monoprotic buffer from acid and
 * its sodium salt. Initial salt countercharge and added HCl / NaOH are
 * conserved. This is an effective two-state model for phosphate, not its
 * complete three-pKa speciation or sodium-ion inventory.
 */
export function mixedBufferPH({pKa,acidMoles,baseMoles,finalVolumeL,addedHClMoles=0,addedNaOHMoles=0}){
 if(!finite(pKa)||pKa<0||pKa>14)throw new RangeError('Invalid pKa.');
 nonnegative(acidMoles,'acid moles');nonnegative(baseMoles,'base moles');
 nonnegative(addedHClMoles,'added HCl moles');nonnegative(addedNaOHMoles,'added NaOH moles');
 positive(finalVolumeL,'final volume');
 const C=(acidMoles+baseMoles)/finalVolumeL,Ka=KaFromPKa(pKa);
 const addedAcid=addedHClMoles/finalVolumeL,addedBase=addedNaOHMoles/finalVolumeL;
 const counterion=(baseMoles/finalVolumeL);
 const balance=pH=>{
  const h=10**(-pH),oh=KW_25C/h,anion=C*Ka/(Ka+h);
  return h+counterion+addedBase-oh-anion-addedAcid;
 };
 let low=-2,high=16;
 for(let i=0;i<110;i++){
  const mid=(low+high)/2;
  if(balance(mid)>0)low=mid;else high=mid;
 }
 const pH=(low+high)/2,h=10**(-pH),oh=KW_25C/h;
 const baseConcentration=C*Ka/(Ka+h),acidConcentration=C-baseConcentration;
 const stoichAcidMoles=acidMoles+addedHClMoles-addedNaOHMoles;
 const stoichBaseMoles=baseMoles+addedNaOHMoles-addedHClMoles;
 const hhEstimate=stoichAcidMoles>0&&stoichBaseMoles>0?
   pKa+Math.log10(stoichBaseMoles/stoichAcidMoles):null;
 return {pH,h,oh,acidConcentration,baseConcentration,
  totalM:C,finalVolumeL,stoichAcidMoles,stoichBaseMoles,hhEstimate};
}

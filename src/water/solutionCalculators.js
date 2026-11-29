import {KW_25C,strongAcidPH} from './waterChemistry.js';

/** Four representative aqueous monoprotic chemistry models, idealized at 25 °C.
 * Strong acid/base formulas explicitly include water autoionization.
 * Weak acid/base models solve mass balance, electroneutrality and Kw, rather
 * than using a square-root shortcut outside its valid range.
 */
export const solutionKinds={
 'strong-acid':{title:'Strong acid',compound:'Hydrochloric acid (HCl)',short:'HCl',equation:'HCl → H⁺ + Cl⁻',description:'HCl is treated as fully dissociated. Its conjugate base Cl⁻ is a spectator ion.'},
 'strong-base':{title:'Strong base',compound:'Sodium hydroxide (NaOH)',short:'NaOH',equation:'NaOH → Na⁺ + OH⁻',description:'NaOH is treated as fully dissociated. Its sodium ion is a spectator ion.'},
 'weak-acid':{title:'Weak acid',compound:'Acetic acid (CH₃COOH)',short:'Acetic acid',equation:'CH₃COOH ⇌ H⁺ + CH₃COO⁻',pKa:4.76,description:'Acetic acid dissociates partially, with Ka = 10⁻⁴·⁷⁶ (approximately 1.74 × 10⁻⁵).'},
 'weak-base':{title:'Weak base',compound:'Ammonia (NH₃)',short:'Ammonia',equation:'NH₃ + H₂O ⇌ NH₄⁺ + OH⁻',pKb:4.75,pKa:9.25,description:'Ammonia accepts a proton; its conjugate acid NH₄⁺ has pKa ≈ 9.25 (Kb ≈ 1.78 × 10⁻⁵).'}
};
export const DEFAULT_STEPS=[
 ['0.1','0.100 M'],['0.01','0.010 M'],['0.001','0.001 M'],['0.0001','0.0001 M'],
 ['0.00001','1 × 10⁻⁵ M'],['0.000001','1 × 10⁻⁶ M'],['0.0000001','1 × 10⁻⁷ M'],
 ['0.00000001','1 × 10⁻⁸ M'],['0.000000001','1 × 10⁻⁹ M'],['0.0000000001','1 × 10⁻¹⁰ M'],
 ['0.000000000001','1 × 10⁻¹² M'],['0.00000000000001','1 × 10⁻¹⁴ M'],['0','Pure water (0 M)']
];
const validateC=C=>{
 if(typeof C!=='number'||!Number.isFinite(C)||C<0||C>1)throw new RangeError('Enter a concentration between 0 and 1 M.');
};

/** Charge balance root in the pH variable: the net excess positive charge
 * decreases strictly as pH increases for each simple monoprotic system.
 * Bracket [0,14] suffices for the 0..1 M inputs and these pKa values.
 */
function rootPh(balance){
 let lo=0,hi=14;
 for(let i=0;i<100;i++){
  const mid=(lo+hi)/2;
  if(balance(mid)>0)lo=mid;else hi=mid;
 }
 return (lo+hi)/2;
}
export function calculateSolution(kind,C){
 validateC(C);
 const cfg=solutionKinds[kind];
 if(!cfg)throw new Error('Unknown acid/base category.');
 if(kind==='strong-acid'){
  const ph=strongAcidPH(C),H=10**(-ph),OH=KW_25C/H;
  return {ph,H,OH,ionizedFraction:C===0?null:1,ionizedM:C,waterIonM:OH,pKa:null,approxPH:C>0?-Math.log10(C):null};
 }
 if(kind==='strong-base'){
  // OH = C + H, H * OH = Kw; use stable positive quadratic root.
  const OH=(C+Math.sqrt(C*C+4*KW_25C))/2;
  const H=KW_25C/OH,ph=-Math.log10(H);
  return {ph,H,OH,ionizedFraction:C===0?null:1,ionizedM:C,waterIonM:H,pKa:null,approxPH:C>0?14+Math.log10(C):null};
 }
 if(kind==='weak-acid'){
  const Ka=10**(-cfg.pKa);
  const ph=rootPh(p=>{
   const H=10**(-p);
   return H-KW_25C/H-C*Ka/(Ka+H);
  });
  const H=10**(-ph),OH=KW_25C/H;
  const ionizedFraction=Ka/(Ka+H);
  return {ph,H,OH,ionizedFraction:C===0?null:ionizedFraction,
   ionizedM:C*ionizedFraction,waterIonM:OH,pKa:cfg.pKa,Ka,
   approxPH:C>0?-.5*Math.log10(Ka*C):null};
 }
 const Ka=10**(-cfg.pKa),Kb=KW_25C/Ka;
 const ph=rootPh(p=>{
  const H=10**(-p);
  const BH=C*H/(Ka+H);
  return H+BH-KW_25C/H;
 });
 const H=10**(-ph),OH=KW_25C/H,ionizedFraction=H/(Ka+H);
 return {ph,H,OH,ionizedFraction:C===0?null:ionizedFraction,
  ionizedM:C*ionizedFraction,waterIonM:H,pKa:cfg.pKa,Kb,
  approxPH:C>0?14+.5*Math.log10(Kb*C):null};
}
export function solutionTrend(kind){
 return kind.endsWith('acid')?'acid':'base';
}

/**
 * Chapter 2 calculations. Numerical values assume dilute ideal aqueous
 * solutions at approximately 25 °C unless an explicit note says otherwise.
 * Concentration-based pH is an approximation to activity-based pH.
 */
export const KW_25C=1e-14;
export const acidPairs={
 acetate:{name:'Acetic acid / acetate',acid:'CH₃COOH',base:'CH₃COO⁻',pKa:4.76,description:'Monoprotic carboxylic acid; often used in moderately acidic buffers.'},
 phosphate:{name:'Dihydrogen phosphate / hydrogen phosphate',acid:'H₂PO₄⁻',base:'HPO₄²⁻',pKa:7.21,description:'Second phosphate dissociation, approximated as a two-state pair near neutral pH.'},
 imidazole:{name:'Imidazolium / imidazole',acid:'ImH⁺',base:'Im',pKa:6.00,description:'Illustrative imidazole group; protein histidine pKa can shift with environment.'}
};
export const bufferSystems={
 acetate:{name:'Acetate',acid:'CH₃COOH',base:'CH₃COO⁻',pKa:4.76,description:'Moderately acidic buffering. Not optimal for pH 7.4.'},
 phosphate:{name:'Phosphate (H₂PO₄⁻ / HPO₄²⁻)',acid:'H₂PO₄⁻',base:'HPO₄²⁻',pKa:7.21,description:'Near-neutral buffer, using only the second dissociation in this teaching model.'},
 hepes:{name:'HEPES',acid:'HEPES–H',base:'HEPES',pKa:7.55,description:'Good’s buffer used in biochemical work; its apparent pKa varies with temperature.'}
};
const finite=(n)=>typeof n==='number'&&Number.isFinite(n);
const assertFraction=(ph,pKa)=>{
 if(!finite(ph)||!finite(pKa))throw new Error('pH and pKa must be finite numbers.');
};
export function acidSpecies(ph,pKa){
 assertFraction(ph,pKa);
 const baseFraction=1/(1+10**(pKa-ph));
 return {acidFraction:1-baseFraction,baseFraction,ratio:10**(ph-pKa),predominant:ph<pKa?'acid':ph>pKa?'base':'equal'};
}
export function strongAcidPH(concentrationM){
 if(!finite(concentrationM)||concentrationM<0||concentrationM>1)throw new Error('Strong-acid concentration must be 0–1 M.');
 // Include water autoionization, important only in very dilute solutions.
 const H=(concentrationM+Math.sqrt(concentrationM**2+4*KW_25C))/2;
 return -Math.log10(H);
}
export function bufferTargetRatio(targetPH,pKa){
 assertFraction(targetPH,pKa);
 return 10**(targetPH-pKa);
}
export function hendersonPH(pKa,baseAcidRatio){
 if(!finite(pKa)||!finite(baseAcidRatio)||baseAcidRatio<=0)throw new Error('Positive ratio and finite pKa required.');
 return pKa+Math.log10(baseAcidRatio);
}

/**
 * Fixed-volume buffer titration by an idealized monoprotic conjugate pair.
 *
 * Stock: analytical total C = [HA]+[A], initial sodium-like counterion
 * equivalent for the conjugate-base fraction C*r/(1+r).
 * Adding strong base supplies Na+; strong acid supplies Cl-.
 * At equilibrium:
 *  [H+] + [base-counterion] + [NaOH added]
 *    = [OH-] + [A] + [HCl added].
 *
 * For ionized HA (phosphate) its fixed baseline countercharge cancels from
 * both sides; this is a two-state effective-charge difference model, not a
 * full multi-pKa phosphate speciation/activity calculation.
 *
 * Unlike applying HH after a buffer is exhausted, mass/charge conservation
 * allows the simulated curve to continue smoothly beyond equivalence.
 * Volume is held fixed and concentrations are in mol/L.
 */
export function bufferPH({pKa,totalM,ratio,addedStrongMm=0}){
 if(!finite(pKa)||!finite(totalM)||totalM<=0||totalM>1||!finite(ratio)||ratio<=0||!finite(addedStrongMm))throw new Error('Invalid buffer parameters.');
 const Ka=10**(-pKa);
 const stockBase=totalM*ratio/(1+ratio);
 const added=addedStrongMm/1000;
 const cation=stockBase+Math.max(added,0);
 const anion=Math.max(-added,0);
 const chargeBalance=ph=>{
  const h=10**(-ph),oh=KW_25C/h;
  const ionized=totalM*Ka/(Ka+h);
  return h+cation-oh-ionized-anion;
 };
 // Charge balance is monotone decreasing with pH; 0..14 accommodates
 // the mM-range acid/base additions offered in this teaching simulator.
 let low=0,high=14;
 for(let i=0;i<100;i++){
  const mid=(low+high)/2;
  if(chargeBalance(mid)>0)low=mid;else high=mid;
 }
 return (low+high)/2;
}
export function bufferSeries({pKa,totalM,ratio},steps=81){
 if(!Number.isInteger(steps)||steps<2)throw new Error('At least two samples required.');
 const span=totalM*1000*1.2;
 return Array.from({length:steps},(_,i)=>{
  const addedStrongMm=-span+2*span*i/(steps-1);
  return {addedStrongMm,ph:bufferPH({pKa,totalM,ratio,addedStrongMm})};
 });
}
export function acidBaseRatioPercent(ph,pKa){
 const state=acidSpecies(ph,pKa);
 return {acid:state.acidFraction*100,base:state.baseFraction*100};
}
export function saltBridgeExample(ph,saltM){
 if(!finite(ph)||!finite(saltM)||saltM<=0)throw new Error('pH and salt concentration must be valid.');
 const hisProtonated=1-acidSpecies(ph,6).baseFraction;
 const gluDeprotonated=acidSpecies(ph,4.3).baseFraction;
 const bothCharged=hisProtonated*gluDeprotonated;
 // Debye length, ideal aqueous monovalent electrolyte, 25 C:
 const debyeLengthNm=.304/Math.sqrt(saltM);
 return {hisProtonated,gluDeprotonated,bothCharged,debyeLengthNm};
}

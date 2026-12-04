import {aminoByLetter,ionizationExamples,acidFraction,baseFraction} from './aminoData.js';
import {normalizePeptide,peptideCharge,peptidePI} from './mcatChemistry.js';

/** Chapter 4 Phase 2 teaching calculations.
 * Reuses the Chapter 4 Phase 1 independent-site pKa model.
 * Electrophoretic positions are deliberately qualitative illustrations;
 * real mobility also depends on size, shape, viscosity, salt and apparatus.
 */
export const residueFeatures={
 A:{type:'Small aliphatic',group:'Methyl',interactions:'Mostly hydrophobic; limited side-chain hydrogen bonding',note:'Ala has a small methyl side chain.'},
 R:{type:'Basic',group:'Guanidinium',interactions:'Positive electrostatics; multiple hydrogen bonds',note:'Arg remains usually protonated around neutral pH.'},
 N:{type:'Polar uncharged',group:'Carboxamide',interactions:'Hydrogen-bond donor and acceptor',note:'Asn contains a neutral amide, not a carboxylate.'},
 D:{type:'Acidic',group:'Carboxylate',interactions:'Negative electrostatics; hydrogen-bond acceptor',note:'Asp usually carries a negative side-chain charge near pH 7.'},
 C:{type:'Sulfur-containing',group:'Thiol',interactions:'Thiol chemistry; possible disulfide formation in oxidizing conditions',note:'A cysteine thiol can be oxidized to a disulfide with another cysteine.'},
 Q:{type:'Polar uncharged',group:'Carboxamide',interactions:'Hydrogen-bond donor and acceptor',note:'Gln has an additional methylene compared with Asn.'},
 E:{type:'Acidic',group:'Carboxylate',interactions:'Negative electrostatics; hydrogen-bond acceptor',note:'Glu generally has a longer side chain than Asp.'},
 G:{type:'Small / special',group:'Hydrogen',interactions:'Very small side chain; permits many backbone conformations',note:'Gly is the only standard proteinogenic amino acid lacking Cα chirality.'},
 H:{type:'Titratable',group:'Imidazole',interactions:'pH-sensitive proton donor/acceptor; metal coordination in some contexts',note:'Histidine protonation is sensitive to local environment.'},
 I:{type:'Nonpolar',group:'Branched alkyl',interactions:'Hydrophobic packing',note:'Ile has a branched, β-chiral side chain.'},
 L:{type:'Nonpolar',group:'Branched alkyl',interactions:'Hydrophobic packing',note:'Leu is an aliphatic hydrophobic residue.'},
 K:{type:'Basic',group:'Primary amine / ammonium',interactions:'Positive electrostatics; hydrogen bonding',note:'Lys is typically positive at physiological pH.'},
 M:{type:'Sulfur-containing',group:'Thioether',interactions:'Hydrophobic packing and polarizable sulfur',note:'Met contains a thioether, not a free thiol.'},
 F:{type:'Aromatic nonpolar',group:'Phenyl',interactions:'Hydrophobic and aromatic packing',note:'Phe has no phenolic OH group.'},
 P:{type:'Backbone-restricting',group:'Ring involving backbone N',interactions:'Restricts backbone φ; internal proline lacks a conventional backbone N–H donor',note:'Pro is often a helix breaker, but structural effects are context dependent.'},
 S:{type:'Polar uncharged',group:'Hydroxyl',interactions:'Hydrogen bonding; possible phosphorylation',note:'Ser often participates in catalysis and post-translational phosphorylation.'},
 T:{type:'Polar uncharged',group:'Secondary hydroxyl',interactions:'Hydrogen bonding; possible phosphorylation',note:'Thr has a β-carbon stereocenter.'},
 W:{type:'Aromatic',group:'Indole',interactions:'Aromatic packing; indole N–H can donate a hydrogen bond',note:'Trp is bulky and contains an indole ring.'},
 Y:{type:'Aromatic / polar',group:'Phenol',interactions:'Aromatic packing; hydroxyl hydrogen bonding and ionization',note:'Tyr has an ionizable phenol and can be phosphorylated.'},
 V:{type:'Nonpolar',group:'Branched alkyl',interactions:'Hydrophobic packing',note:'Val is a compact β-branched residue.'}
};
export function sideChainCharge(one,pH){
 if(!aminoByLetter[one])throw new RangeError('Unknown amino acid.');
 if(!Number.isFinite(pH)||pH<0||pH>14)throw new RangeError('pH must be 0–14.');
 const s=ionizationExamples[one]?.side;
 return !s?0:s.type==='base'?baseFraction(pH,s.pKa):-acidFraction(pH,s.pKa);
}
export function peptideReaction(sequence,mode='formation',steps=0){
 const seq=normalizePeptide(sequence);
 if(!['formation','hydrolysis'].includes(mode))throw new RangeError('Choose peptide formation or hydrolysis.');
 const max=seq.length-1;
 if(!Number.isInteger(steps)||steps<0||steps>max)throw new RangeError('Steps must be an integer between 0 and the number of possible peptide bonds.');
 const formed=mode==='formation'?steps:max-steps;
 // Form bonds sequentially from the N terminus; hydrolyze sequentially from
 // the C terminus. Each new peptide link releases one water overall.
 const main=seq.slice(0,formed+1);
 const fragments=[main,...seq.slice(formed+1).split('')];
 return {
  sequence:seq,mode,steps,maximumSteps:max,formedBonds:formed,
  remainingBonds:formed,brokenBonds:max-formed,fragments,
  fragmentCount:fragments.length,
  waterReleased:mode==='formation'?steps:0,
  waterConsumed:mode==='hydrolysis'?steps:0,
  completePeptideBonds:max
 };
}
export function disulfideReaction(cysteineResidues=2,linkedPairs=0){
 if(!Number.isInteger(cysteineResidues)||cysteineResidues<0||cysteineResidues>24)
  throw new RangeError('Use 0–24 cysteine thiols.');
 const maxPairs=Math.floor(cysteineResidues/2);
 if(!Number.isInteger(linkedPairs)||linkedPairs<0||linkedPairs>maxPairs)
  throw new RangeError('Disulfide links must be 0–floor(thiols / 2).');
 return {
  cysteineResidues,maxPairs,linkedPairs,freeThiols:cysteineResidues-2*linkedPairs,
  oxidizedThiols:2*linkedPairs,hydrogenIonsReleased:2*linkedPairs,
  electronsReleased:2*linkedPairs
 };
}
export function aminoSubstitution(sequence,position,replacement,pH=7){
 const seq=normalizePeptide(sequence);
 if(!Number.isInteger(position)||position<1||position>seq.length)throw new RangeError('Select a residue position within the peptide.');
 if(!aminoByLetter[replacement])throw new RangeError('Choose a standard amino acid replacement.');
 const beforeOne=seq[position-1];
 const changed=seq.slice(0,position-1)+replacement+seq.slice(position);
 const before=peptideCharge(seq,pH),after=peptideCharge(changed,pH);
 const beforePI=peptidePI(seq),afterPI=peptidePI(changed);
 return {
  sequence:seq,mutatedSequence:changed,position,pH,from:aminoByLetter[beforeOne],to:aminoByLetter[replacement],
  beforeFeature:residueFeatures[beforeOne],afterFeature:residueFeatures[replacement],
  beforeNet:before.net,afterNet:after.net,deltaNet:after.net-before.net,
  beforePI,afterPI,deltaPI:afterPI-beforePI,
  fromSideCharge:sideChainCharge(beforeOne,pH),toSideCharge:sideChainCharge(replacement,pH),
  unchanged:beforeOne===replacement
 };
}
export function separationPrediction(sequence,pH=7){
 const seq=normalizePeptide(sequence);
 const model=peptideCharge(seq,pH),pI=peptidePI(seq);
 const charge=model.net;
 const direction=charge<-.1?'anode':charge>.1?'cathode':'minimal';
 const bound=charge>.1?'cation exchanger':charge<-.1?'anion exchanger':'neither strongly (by net charge alone)';
 // Deliberate visual score only, not electrophoretic distance or velocity.
 const extent=direction==='minimal'?0:Math.min(1,Math.abs(charge)/Math.sqrt(seq.length)*.65);
 return {sequence:seq,pH,charge,pI,direction,extent,
  cationExchange:charge>.1?'favored':'not favored by net charge',
  anionExchange:charge<-.1?'favored':'not favored by net charge',
  nearPI:Math.abs(pH-pI)<.2};
}
export const ionExchangeReference=[
 {name:'Cation exchange',matrix:'Negatively charged stationary phase',prefer:'Net-positive peptides bind preferentially',elution:'Increasing ionic strength or altering pH can weaken electrostatic binding.'},
 {name:'Anion exchange',matrix:'Positively charged stationary phase',prefer:'Net-negative peptides bind preferentially',elution:'Increasing ionic strength or altering pH can weaken electrostatic binding.'}
];
export const aminoSynthesisReference=[
 {id:'strecker',title:'Strecker amino-acid synthesis',summary:'An aldehyde is converted to an α-aminonitrile in a classic synthesis; hydrolysis gives an α-amino acid. Without a stereocontrolling environment, a newly formed stereocenter generally yields a racemate.',focus:'Recognize carbon-skeleton origin and why no intrinsic L specificity is guaranteed.'},
 {id:'gabriel',title:'Gabriel–malonic ester route',summary:'A protected amino group and malonic ester chemistry can assemble a substituted α-amino-acid skeleton. Hydrolysis and decarboxylation yield an amino acid after deprotection.',focus:'Recognize carbon-chain substitution, protection and the possibility of racemic products.'}
];

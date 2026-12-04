import {peptideCharge,peptidePI} from './mcatChemistry.js';
import {peptideReaction,disulfideReaction,aminoSubstitution,separationPrediction,sideChainCharge} from './phase2Chemistry.js';

/** Twenty-five ORIGINAL Phase 2 exercises, independent of the Phase 1 bank.
 * Solved results share the tested calculation functions used by the labs.
 */
const n=(prompt,answer,unit,hint,explain,tolerance=.1)=>({kind:'numeric',prompt,answer,unit,hint,explain,tolerance});
const c=(prompt,options,correct,hint,explain)=>({kind:'choice',prompt,options,correct,hint,explain});
const q=(id,topic,stage,title,scenario,steps)=>({id,topic,stage,title,scenario,steps});
const change1=aminoSubstitution('AKD',2,'E',7);
const change2=aminoSubstitution('KED',3,'N',7);
const change3=aminoSubstitution('GAS',2,'E',7);
const change4=aminoSubstitution('AKD',2,'K',7);
const form5=peptideReaction('GASLK','formation',3),hydro5=peptideReaction('GASLK','hydrolysis',3);
const ss3=disulfideReaction(8,3),ss2=disulfideReaction(6,2);
export const phase2Problems=[
 q('2s01','structure','practice','Recognize the Strecker transformation',
 'A student recognizes an α-aminonitrile intermediate in a classical organic synthesis that begins with an aldehyde and ultimately produces an α-amino acid.',[
  c('Which transformation converts the α-aminonitrile into the α-amino acid?',['Nitrile hydrolysis','Disulfide reduction','Backbone phosphorylation','Oxidation of a peptide amide'],0,
  'Look for the functional-group conversion of a nitrile into a carboxylic acid.','Hydrolysis converts the nitrile functionality to a carboxylic acid, yielding the α-amino acid skeleton after appropriate work-up.')
 ]),
 q('2s02','structure','practice','Stereochemical outcome of a classic synthesis',
 'A prochiral aldehyde is used in an ordinary, non-stereoselective Strecker synthesis without a chiral catalyst or starting stereocenter.',[
  c('What is the most defensible expectation for the new α stereocenter?',['Only the L amino acid','Only the D amino acid','An approximately racemic mixture','No amino acid can form'],2,
  'A new tetrahedral stereocenter can be approached from two enantiotopic faces.','A non-stereoselective synthetic route commonly produces both enantiomers; biological proteins overwhelmingly use L-amino acids.')
 ]),
 q('2s03','structure','apply','Why Gabriel–malonic ester chemistry uses protection',
 'In a conceptual Gabriel–malonic ester amino-acid synthesis, a protected nitrogen participates in carbon-skeleton assembly before release of the final amino group.',[
  c('Why is amino-group protection chemically useful in this route?',['It stops unwanted nitrogen reactions during carbon-chain transformations','It converts all D amino acids into L amino acids','It guarantees enzymatic protein folding','It destroys the α-carbon'],0,
  'Protecting groups mask functional-group reactivity while other bonds are manipulated.','Protection keeps the nitrogen from interfering during selected transformations; deprotection later restores the desired amino functionality.')
 ]),
 q('2c01','side-chains','practice','Replace glutamate with lysine',
 'In a short peptide, a glutamate side chain is replaced by lysine at pH 7.0. Assume unmodified side chains and the introductory independent-site pKa model.',[
  n('Estimate the change in side-chain mean charge (new minus old).',sideChainCharge('K',7)-sideChainCharge('E',7),'charge units',
  'Lysine is mainly positive and glutamate mainly negative at neutral pH. Compute the two ionization fractions.',
  'Δ side-chain charge = q(Lys) − q(Glu) ≈ '+(sideChainCharge('K',7)-sideChainCharge('E',7)).toFixed(3)+'.',.12)
 ]),
 q('2c02','side-chains','practice','Phenylalanine versus tyrosine',
 'A substitution changes an aromatic phenylalanine residue to tyrosine while leaving the peptide backbone intact.',[
  c('Which side-chain functional group is introduced by this substitution?',['Phenolic hydroxyl','Carboxylate','Guanidinium','Thioether'],0,
  'Compare a phenyl ring with a phenol ring.','Tyrosine has a phenolic OH group that can form hydrogen bonds and undergo phosphorylation.')
 ]),
 q('2c03','side-chains','practice','Cysteine versus methionine',
 'A researcher considers replacing a cysteine residue in a protein with methionine, another sulfur-containing amino acid.',[
  c('Which side-chain chemistry is lost by this substitution?',['Ability of that side chain to form a thiol-derived disulfide','Ability to form peptide bonds','Presence of a sulfur atom','An internal peptide amide'],0,
  'Methionine sulfur is a thioether rather than a thiol.','Cysteine has –SH; methionine has a thioether. Methionine cannot form the same cysteine–cysteine disulfide linkage.')
 ]),
 q('2c04','side-chains','practice','Proline substitution in an α-helix',
 'At a particular position in a helical protein region, an alanine is replaced by proline and the local backbone environment must accommodate the substitution.',[
  c('Which direct structural change is associated with proline?',['Reduced range of backbone φ values','Introduction of a sulfate side chain','Breaking the N–C peptide backbone','Automatic creation of a disulfide'],0,
  'The proline side chain connects to the backbone nitrogen.','Proline constrains backbone geometry and lacks a normal internal backbone amide H donor; it may disrupt helices depending on the location.')
 ]),
 q('2c05','side-chains','practice','Asparagine to aspartate',
 'A site-directed mutation converts a neutral asparagine carboxamide side chain into an aspartate carboxylate side chain near pH 7.',[
  n('Estimate the change in side-chain net charge (Asp minus Asn).',sideChainCharge('D',7)-sideChainCharge('N',7),'charge units',
  'Asn has a neutral carboxamide; Asp is predominantly deprotonated at this pH.',
  'The modeled change is '+(sideChainCharge('D',7)-sideChainCharge('N',7)).toFixed(3)+', approximately −1.',.10)
 ]),
 q('2c06','side-chains','apply','Mutation changes peptide pI',
 'An unmodified KED tripeptide with free termini undergoes an Asp-to-Asn substitution at residue 3, generating KEN. Estimate the pI with the Chapter 4 independent-site model.',[
  n('Find the pI of the original KED peptide.',change2.beforePI,'pI',
  'Calculate the pH where the sum of terminal, Lys, Glu and Asp side-chain contributions is zero.',
  'The modeled original pI for KED is '+change2.beforePI.toFixed(3)+'.',.09),
  n('Find the pI of the mutated KEN peptide.',change2.afterPI,'pI',
  'Asn is neutral in this model, so remove the Asp side-chain carboxylate contribution.',
  'The modeled KEN pI is '+change2.afterPI.toFixed(3)+'.',.09),
  n('Find the change in pI (mutant minus original).',change2.deltaPI,'pH units',
  'Subtract the KED pI from the KEN pI.',
  'ΔpI = '+change2.afterPI.toFixed(3)+' − '+change2.beforePI.toFixed(3)+' = '+change2.deltaPI.toFixed(3)+'.',.12)
 ]),
 q('2c07','side-chains','apply','Ala-to-Glu charge challenge',
 'A G-A-S tripeptide is mutated at residue 2 from alanine to glutamate and analyzed at pH 7.0. Assume free N/C termini and no other modifications.',[
  n('Calculate the change in peptide mean charge (GES minus GAS).',change3.deltaNet,'charge units',
  'The two peptides share the same termini and neutral Gly and Ser; only Glu adds an ionizable side chain.',
  'The modeled mean charge difference is '+change3.deltaNet.toFixed(4)+'.',.09)
 ]),
 q('2i01','ionization','practice','Direction of a positively charged peptide',
 'In a simple native-peptide electrophoresis experiment, a peptide is net positive at the chosen buffer pH and the electrodes are labeled cathode (negative) and anode (positive).',[
  c('Toward which electrode does the peptide migrate?',['Negative cathode','Positive anode','Neither electrode can attract it','Always toward the origin'],0,
  'Opposite electrical charges attract in an applied field.','A positively charged peptide migrates toward the negatively charged cathode in conventional electrophoresis.')
 ]),
 q('2i02','ionization','practice','Direction of a negatively charged peptide',
 'A peptide has a negative net charge under native electrophoresis conditions. There is no SDS treatment or other charge-coating reagent.',[
  c('Which electrode attracts the peptide?',['Negative cathode','Positive anode','Both equally by charge','Neither, because pH exceeds 7'],1,
  'The anode is positive in the described electrophoresis apparatus.','Negative peptides are attracted toward the positive anode. This is a direction prediction, not a rate measurement.')
 ]),
 q('2i03','ionization','practice','Isoelectric focusing of GHK',
 'A GHK tripeptide is placed in an idealized pH 2–12 isoelectric focusing gradient, acidic at the anode and basic at the cathode.',[
  n('At what pH is the peptide expected to focus in the Chapter 4 model?',separationPrediction('GHK',7).pI,'pH',
  'Isoelectric focusing accumulates a species where its mean net charge approaches zero; use its modeled pI.',
  'The independent-site GHK pI is '+peptidePI('GHK').toFixed(3)+'; exact focusing depends on the experimental system.',.10)
 ]),
 q('2i04','ionization','apply','Cation-exchange retention of KED',
 'A peptide KED is tested at pH 7.0 against a negatively charged cation-exchange matrix and a positively charged anion-exchange matrix.',[
  n('Calculate KED mean net charge at pH 7.00.',peptideCharge('KED',7).net,'charge units',
  'Sum the one free N-terminus, one free C-terminus, Lys, Glu and Asp contributions.',
  'The KED peptide charge is '+peptideCharge('KED',7).net.toFixed(4)+'.',.10),
  c('Which exchanger is favored on net-charge grounds?',['Cation exchanger','Anion exchanger','Neither has any chemical interaction','Size-exclusion column'],1,
  'A negatively charged peptide is electrostatically attracted to a positively charged stationary phase.','Anion exchangers have positively charged stationary groups and favor anionic analytes, all else equal.')
 ]),
 q('2i05','ionization','apply','Why exact gel distance cannot be inferred',
 'Two peptides have different lengths and charges in a native electrophoresis experiment, but the buffer viscosity, conformation and electric-field details are not supplied.',[
  c('What can be predicted most reliably from the charge model alone?',['Exact migration distance in centimeters','Direction of movement from charge sign','Exact electrophoretic mobility in cm²/(V·s)','The number of gel bands in every real sample'],1,
  'Net charge gives the force direction, not the drag coefficient.','Net charge allows a qualitative direction prediction. Speed and distance also depend on mass, shape, viscosity, field and apparatus.')
 ]),
 q('2p01','peptides','practice','Condensation water in a hexapeptide',
 'Six free standard amino acids are linked into one linear unbranched peptide by overall condensation of their backbone amino and carboxyl groups.',[
  n('How many peptide bonds are formed?',peptideReaction('GASLKV','formation',5).formedBonds,'bonds',
  'A linear peptide containing n residues has n−1 ordinary peptide bonds.',
  'Six residues give 6 − 1 = 5 peptide bonds.',.01),
  n('How many water molecules are produced by this overall formation?',5,'H₂O molecules',
  'One water is released for each amide link in the overall stoichiometric equation.',
  'Five peptide bonds formed correspond to five H₂O molecules formally released.',.01)
 ]),
 q('2p02','peptides','practice','Hydrolysis of a tetrapeptide',
 'A linear tetrapeptide is completely hydrolyzed into four free amino acids. Only the ordinary backbone amide linkages are cleaved.',[
  n('How many water molecules are consumed by complete hydrolysis?',3,'H₂O molecules',
  'A tetrapeptide contains 3 peptide bonds, and hydrolysis consumes one H₂O per broken amide.',
  'Complete hydrolysis requires 3 H₂O molecules and breaks 3 peptide bonds.',.01)
 ]),
 q('2p03','peptides','practice','Partial hydrolysis creates fragments',
 'Consider the unmodified linear peptide G-A-S-L-K. Cleave three peptide bonds in sequence from the C terminus.',[
  n('How many molecular peptide/amino-acid fragments remain?',hydro5.fragmentCount,'fragments',
  'Each hydrolyzed bond increases the number of separate fragments by one.',
  'After 3 cleavages, there are 1 + 3 = '+hydro5.fragmentCount+' separate fragments.',.01),
  n('How many peptide bonds remain intact?',hydro5.remainingBonds,'bonds',
  'Five residues initially contain four peptide bonds; three are hydrolyzed.',
  'Four original bonds minus three cleaved bonds leaves '+hydro5.remainingBonds+'.',.01)
 ]),
 q('2p04','peptides','practice','Peptide bond resonance',
 'A peptide backbone contains repeated –C(=O)–N(H)– units and displays restricted rotation around the amide C–N bond.',[
  c('Which structural feature best explains restricted peptide C–N rotation?',['Resonance gives the bond partial double-bond character','The C–N bond is a freely rotating single bond','The carbonyl oxygen is always protonated','The amino acid becomes achiral'],0,
  'The nitrogen lone pair delocalizes into the carbonyl group.','Peptide amide resonance gives partial C–N double-bond character, favoring planar peptide units and restricting rotation.')
 ]),
 q('2p05','peptides','apply','Peptide formation intermediate',
 'A five-residue linear peptide is assembled from free amino acids. Exactly three peptide bonds have formed and the sequence begins G-A-S-L-K.',[
  n('How many distinct connected/free molecules are present?',form5.fragmentCount,'fragments',
  'With five initially separate residues, each formation of one connecting bond reduces the number of fragments by one.',
  'After 3 link-forming steps, 5 − 3 = '+form5.fragmentCount+' independent molecular fragments remain.',.01),
  n('How many H₂O molecules have been formally released?',form5.waterReleased,'H₂O molecules',
  'Count one overall condensation water for each newly formed peptide linkage.',
  'Three formed amide bonds correspond to '+form5.waterReleased+' released water molecules.',.01)
 ]),
 q('2p06','peptides','apply','Distinguish backbone hydrolysis and disulfide reduction',
 'A peptide contains both amide backbone links and a cysteine–cysteine disulfide crosslink. A reducing treatment is applied without protease activity.',[
  c('Which bond is targeted most directly by disulfide reduction?',['The peptide C–N amide','The cysteine S–S bond','Every peptide carbon–carbon bond','A phenyl ring'],1,
  'Reduction of a disulfide regenerates two thiol groups.','A reducing reagent breaks the cysteine S–S bridge. The peptide backbone amides are not hydrolyzed by that redox step.')
 ]),
 q('2m01','modifications','practice','Two thiols form one disulfide',
 'Two cysteine residues each present a free –SH group in an oxidizing environment. Their sulfur atoms form a single disulfide linkage.',[
  n('How many free thiol groups remain from that pair?',disulfideReaction(2,1).freeThiols,'free thiols',
  'Each disulfide uses exactly two cysteine thiols.',
  'One S–S bond consumes two –SH groups: two initial thiols leave zero free thiols.',.01)
 ]),
 q('2m02','modifications','practice','Oxidation half-reaction electrons',
 'A cysteine pair undergoes oxidation to one disulfide. Write electron accounting using the acid-solution half-reaction 2 R–SH → R–S–S–R + 2 H⁺ + 2 e⁻.',[
  n('How many electrons are released per disulfide bond formed?',2,'electrons',
  'The displayed oxidation half-reaction has 2 e⁻ on the product side.',
  'Two thiols oxidized to one disulfide release two electrons in this bookkeeping equation.',.01)
 ]),
 q('2m03','modifications','practice','Disulfide reducing conditions',
 'A laboratory adds a suitable reducing reagent to a protein containing accessible disulfide bridges. The protein backbone is otherwise chemically intact.',[
  c('Which functional groups are regenerated when one disulfide is reduced?',['Two cysteine thiols','Two new peptide amides','Two methionine thioethers','Two phosphate esters'],0,
  'Reduce S–S to two S–H groups, accounting for the reducing equivalents.','Reduction of one cysteine disulfide restores two thiol groups; amide bonds of the backbone are not the redox target.')
 ]),
 q('2m04','modifications','apply','Multiple disulfides and redox bookkeeping',
 'A synthetic assembly exposes eight free cysteine thiols and permits three non-overlapping disulfide bonds to form. Ignore competing side reactions and calculate the net stoichiometry.',[
  n('How many free –SH groups remain?',ss3.freeThiols,'free thiols',
  'Each new S–S bridge consumes two thiols. Three bridges consume six of the eight.',
  'Eight initial –SH groups minus 2 × 3 consumed groups = '+ss3.freeThiols+' free thiols.',.01),
  n('How many electrons are released in the oxidation half-reactions?',ss3.electronsReleased,'electrons',
  'Two electrons are released for each S–S link formed.',
  'Three disulfide links × 2 e⁻ per link = '+ss3.electronsReleased+' electrons.',.01)
 ])
];
export const phase2For=(topic,stage)=>phase2Problems.filter(p=>p.topic===topic&&p.stage===stage);

import {aminoByLetter,netCharge,isoelectricPoint,ionizationExamples} from './aminoData.js';
import {peptideCharge,peptidePI,freeAminoTitration,alphaStereoByLetter} from './mcatChemistry.js';

/* 25 ORIGINAL Chapter 4 exercises: 19 Practice and 6 Apply.
 * A question can have several independently checked calculation steps.
 * Numeric solutions use the same scientific functions as the laboratories.
 */
const nc=(prompt,answer,unit,hint,explain,tolerance=.12)=>({kind:'numeric',prompt,answer,unit,hint,explain,tolerance});
const mc=(prompt,options,correct,hint,explain)=>({kind:'choice',prompt,options,correct,hint,explain});
const item=(id,topic,stage,title,scenario,steps)=>({id,topic,stage,title,scenario,steps});
const A=(...args)=>item(...args);
const ch=(seq,pH)=>peptideCharge(seq,pH).net;
const at=(one,eq)=>freeAminoTitration(one,.05,.1,.10,eq);
export const mcatProblems=[
 A('s01','structure','practice','Find the nonchiral amino acid','A biochemist compares standard free α-amino acids and needs to identify the only one without four different substituents at the α-carbon.',[
  mc('Which amino acid lacks an α-carbon stereocenter?',['Alanine','Glycine','Serine','Cysteine'],1,'Look for the R group that is hydrogen.','Glycine has two hydrogens at Cα, so its α-carbon is not stereogenic.')
 ]),
 A('s02','structure','practice','Assign L-cysteine at Cα','A Fischer projection shows an L-cysteine residue with carboxyl at top and its side chain at bottom.',[
  mc('What is the CIP R/S designation of L-cysteine at its α-carbon?',['S','R','Neither','E'],1,'Sulfur changes the CIP priority order for cysteine.','L-cysteine has an R α-carbon; most other standard L-amino acids have an S α-carbon.')
 ]),
 A('s03','structure','practice','Recognize the L Fischer convention','A Fischer projection places COO⁻ above Cα and the side chain R below Cα. The horizontal bonds point toward the viewer.',[
  mc('Which placement describes the α-amino group in the L configuration?',['At the left','At the right','At the top','Not fixed'],0,'Use the conventional Fischer orientation with the acid group above.','In the canonical amino-acid Fischer projection, the amino group at the left gives the L series.')
 ]),
 A('s04','structure','practice','Separate configuration from rotation','A student sees the designation L on an amino-acid structure and assumes the sample rotates polarized light leftward.',[
  mc('Which conclusion is justified by L?',['Light must rotate counterclockwise','The α-center has relative configuration analogous to L-glyceraldehyde','It is always R','There can be no other stereocenter'],1,'L/D does not specify optical rotation.','The L/D convention describes relative configuration. It does not determine the sign of optical rotation.')
 ]),
 A('s05','structure','apply','Recognize additional chiral centers','A peptide contains an isoleucine residue. The student has assigned the α-carbon configuration but has not examined the side chain.',[
  mc('What additional stereochemical consideration is needed?',['There is no second stereocenter','The β-carbon also has a stereocenter','The carboxyl group is a stereocenter','Every peptide bond is chiral'],1,'Inspect the β-carbon in the branched side chain.','Isoleucine (and threonine) has a second stereogenic center at Cβ; assigning only Cα is incomplete.')
 ]),
 A('c01','side-chains','practice','Identify acidic side chains','At physiological pH, a soluble protein presents several deprotonated carboxylate side chains.',[
  mc('Which standard residue pair commonly supplies these negative groups?',['Asn/Gln','Asp/Glu','Lys/Arg','Phe/Tyr'],1,'Carboxylate side chains are distinct from neutral carboxamides.','Aspartate and glutamate are acidic and commonly carry negative side-chain charges near pH 7.')
 ]),
 A('c02','side-chains','practice','Recognize an imidazole active-site group','A residue frequently participates in enzyme acid/base catalysis near physiological pH because its imidazole side chain changes protonation.',[
  mc('Which amino acid is described?',['Histidine','Alanine','Methionine','Glycine'],0,'Think of an aromatic heterocycle with two nitrogen atoms.','Histidine has an imidazole group, with illustrative free-amino-acid side-chain pKa ≈ 6.')
 ]),
 A('c03','side-chains','practice','Distinguish sulfur-containing groups','Two residues both contain sulfur, but only one bears a free thiol in its common unmodified side chain.',[
  mc('Which residue has the thiol?',['Methionine','Cysteine','Valine','Tryptophan'],1,'Thiol is –SH; thioether is C–S–C.','Cysteine bears –SH. Methionine contains a thioether, and the two groups have different reactivity.')
 ]),
 A('c04','side-chains','practice','Recognize aromatic structures','An amino acid contains a fused bicyclic aromatic indole system with an N–H group.',[
  mc('Which amino acid contains this indole ring?',['Phenylalanine','Tyrosine','Tryptophan','Proline'],2,'The structure has a six-membered ring fused to a nitrogen-containing five-membered ring.','Tryptophan has an indole side chain, unlike phenylalanine (phenyl) or tyrosine (phenol).')
 ]),
 A('c05','side-chains','apply','Predict a structural substitution','In a protein helix, a neutral hydrophobic residue is replaced by proline.',[
  mc('Which consequence is most directly associated with proline?',['It adds an acidic carboxylate side chain','It restricts backbone φ and can disrupt local helix geometry','It forms a disulfide bridge by itself','It removes the peptide bond'],1,'Proline side chain connects to the backbone nitrogen.','Proline restricts backbone conformations and lacks a typical backbone amide H in an internal residue. Specific effects remain context dependent.')
 ]),
 A('i01','ionization','practice','Glycine pI from two pKa values','A free glycine solution is described using pKa(carboxyl) 2.34 and pKa(ammonium) 9.60.',[
  nc('Calculate the idealized glycine pI.',isoelectricPoint('G'),'pI','For a neutral-side-chain amino acid, average the pKa values flanking the neutral form.','pI ≈ (2.34+9.60)/2 = 5.97.',.05)
 ]),
 A('i02','ionization','practice','Acidic amino acid pI','A free aspartate molecule has pKa values 1.88 (α-COOH), 3.65 (side-chain COOH), and 9.60 (α-ammonium).',[
  nc('Calculate pI using the full independent-site charge model.',isoelectricPoint('D'),'pI','The net-zero zwitterion is flanked by two carboxyl deprotonations. Check the charge curve around (1.88+3.65)/2.','The independent-site root of net charge = 0 is approximately '+isoelectricPoint('D').toFixed(3)+'.',.06)
 ]),
 A('i03','ionization','practice','Basic amino acid pI','A free lysine has approximate pKa values 2.18 (α-COOH), 8.95 (α-NH₃⁺), and 10.53 (side-chain NH₃⁺).',[
  nc('Estimate the pI of free lysine.',isoelectricPoint('K'),'pI','The neutral form lies between loss of the α-ammonium proton and loss of the side-chain ammonium proton.','The independent-site net charge calculation gives pI ≈ '+isoelectricPoint('K').toFixed(3)+'.',.07)
 ]),
 A('i04','ionization','practice','Histidine charge near neutrality','Histidine includes an imidazole side chain, with a modeled pKa of 6.00. Evaluate a free histidine molecule at pH 7.00.',[
  nc('Calculate its mean net charge, accounting for backbone and imidazole.',netCharge('H',7),'charge','Sum the positive fractions for protonated α-amino and imidazole and subtract the α-carboxyl deprotonated fraction.','The free-histidine charge model yields approximately '+netCharge('H',7).toFixed(4)+' at pH 7.',.08)
 ]),
 A('i05','ionization','practice','Aspartate net charge at pH 7','Free aspartate is placed in an ideal pH 7.0 solution. Both its α-carboxyl and side-chain carboxyl groups are predominantly deprotonated.',[
  nc('Find its population-weighted mean net charge.',netCharge('D',7),'charge','Count two mostly negative carboxylates, one mostly positive ammonium.','The approximate expected net charge is '+netCharge('D',7).toFixed(4)+'.',.09)
 ]),
 A('i06','ionization','practice','Charge of lysine at high pH','Free lysine has a side-chain ammonium pKa around 10.53. Determine its mean net charge in a pH 12.00 solution.',[
  nc('Compute mean net charge at pH 12.00.',netCharge('K',12),'charge','The α-carboxyl is negative; the α-amino is largely neutral; the lysine side-chain ammonium is largely neutral.','Independent-site model: charge ≈ '+netCharge('K',12).toFixed(4)+'.',.10)
 ]),
 A('i07','ionization','apply','Interpret one equivalent in glycine titration','An idealized 0.050 M fully protonated glycine chloride solution is titrated with 0.100 M NaOH. The starting glycine solution volume is 100 mL.',[
  nc('What volume of NaOH corresponds to 1.00 equivalent?',at('G',1).baseVolumeL*1000,'mL','Original glycine moles are C×V. One equivalent means one mole of OH⁻ per mole of glycine.','Initial glycine = 0.050×0.100=0.005 mol; NaOH volume = 0.005/0.100 = 0.050 L = 50 mL.',.8),
  nc('What pH does the equilibrium titration model predict at that volume?',at('G',1).pH,'pH','Use charge balance for glycine, chloride, NaOH sodium, water and the new solution volume.','The ideal model predicts pH ≈ '+at('G',1).pH.toFixed(3)+'; this is approximately the zwitterionic region.',.12)
 ]),
 A('i08','ionization','apply','Read an acidic amino acid titration','An idealized fully protonated 0.050 M aspartate chloride solution (100 mL) is titrated with 0.100 M NaOH.',[
  nc('What NaOH volume corresponds to 2.00 equivalents?',at('D',2).baseVolumeL*1000,'mL','Two equivalents require two moles OH⁻ per mole of aspartate.','NaOH volume = 2 × 0.005 mol / 0.100 M = '+(at('D',2).baseVolumeL*1000).toFixed(1)+' mL.',1.5),
  nc('What pH does the full modeled titration yield at 2.00 equivalents?',at('D',2).pH,'pH','Use the titration curve rather than assuming every equivalence point directly equals pKa.','The calculated pH after 2.00 equivalents is approximately '+at('D',2).pH.toFixed(3)+'.',.13)
 ]),
 A('p01','peptides','practice','Distinguish free termini from internal backbone','A linear unmodified tetrapeptide is analyzed for ionizable groups in an introductory charge model.',[
  mc('How many free α-amino and α-carboxyl termini does this peptide possess in total?',['2','4','6','8'],0,'Only the two ends are free; internal peptide units are amides.','A linear unmodified peptide has one free N-terminus and one free C-terminus, regardless of the number of residues.')
 ]),
 A('p02','peptides','practice','Peptide mean charge at pH 7','The unmodified peptide KED has free N and C termini and ionizable lysine, glutamate and aspartate side chains. Use the model pKa values shown in the peptide lab.',[
  nc('Find the modeled mean net charge at pH 7.00.',ch('KED',7),'charge','Count N-terminal and lysine positive fractions and C-terminal, glutamate and aspartate negative fractions.','The independent-site model predicts charge ≈ '+ch('KED',7).toFixed(4)+'.',.09)
 ]),
 A('p03','peptides','practice','Peptide pI is not always a simple average','A linear GHK tripeptide has free N/C termini, a histidine side chain, and a lysine side chain. Calculate its pI using all ionizable groups.',[
  nc('Find the modeled GHK pI.',peptidePI('GHK'),'pI','Solve the sum of four separate charge contributions equal to zero. The two terminal groups and both side chains contribute.','The pI from the four-site charge model is approximately '+peptidePI('GHK').toFixed(3)+'.',.10)
 ]),
 A('p04','peptides','practice','Gly-Gly near neutrality','Calculate the mean charge of an unmodified GG dipeptide at pH 7.0 using model N-terminal pKa 9.0 and C-terminal pKa 2.2.',[
  nc('What is the mean net charge of GG?',ch('GG',7),'charge','Neither glycine residue has an ionizable side chain. Sum terminal ammonium and carboxylate contributions.','Mean net charge ≈ '+ch('GG',7).toFixed(4)+'; it is near zero but not necessarily exactly zero.',.07)
 ]),
 A('p05','peptides','apply','Peptide substitutions change pI','Compare unmodified KED and KEE tripeptides with free N/C termini. In the second sequence, an aspartate is replaced by glutamate.',[
  nc('Calculate the absolute difference between the predicted pI values.',Math.abs(peptidePI('KED')-peptidePI('KEE')),'pH units','The side-chain pKa of Asp differs from that of Glu. Calculate each peptide pI, then take their absolute difference.','The model pI values are '+peptidePI('KED').toFixed(3)+' and '+peptidePI('KEE').toFixed(3)+'; difference ≈ '+Math.abs(peptidePI('KED')-peptidePI('KEE')).toFixed(3)+'.',.06)
 ]),
 A('m01','modifications','practice','Chemical consequence of lysine acetylation','A histone lysine ε-amino group is acetylated to form a neutral amide. The rest of the histone sequence is unchanged.',[
  mc('What is the most direct change in side-chain electrostatics?',['Positive charge increases','Usual positive charge is neutralized','A disulfide bond is formed','A carboxylate is created'],1,'Compare the protonated primary amine with the acetylated amide.','Acetylation converts a side-chain ammonium group into an amide, eliminating its usual positive charge near neutral pH.')
 ]),
 A('m02','modifications','apply','Phosphorylation and peptide charge','A peptide contains a serine residue that is phosphorylated, while its unmodified counterpart is neutral around pH 7.',[
  mc('What is the typical direct effect of introducing a phosphate on serine?',['More negative charge at neutral pH','It always makes the molecule +2','It replaces the peptide backbone','It creates a thioether'],0,'Phosphate contains ionizable oxygen groups.','Serine phosphorylation usually adds negative charge at physiological pH; the exact charge depends on the phosphate protonation state.')
 ])
];
export const mcatFor=(topic,stage)=>mcatProblems.filter(p=>p.topic===topic&&p.stage===stage);

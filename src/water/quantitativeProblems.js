import {strongAcidPH} from './waterChemistry.js';
import {polyproticDistribution,triproticTitration,planPolyproticBuffer,challengePolyproticBuffer,unknownMonoproticTitration} from './polyproticChemistry.js';

import {calculateSolution} from './solutionCalculators.js';
import {
 hydrogenFromPH,hydroxideFromPH,pHFromHydroxide,mmToM,KaFromPKa,pKaFromKa,
 hhRatio,hhPH,weakAcidKaFromPH,weakAcidPH,planBufferRecipe
} from './quantitativeChemistry.js';

/** 18 ORIGINAL quantitative exercises for Chapter 2; grouped by topic/stage.
 * Numeric solutions are derived from the same tested calculation functions as
 * the interactive labs. Not transcribed from a published textbook.
 */
const step=(prompt,answer,unit,hint,worked,tolerance)=>({
 prompt,answer,unit,hint,worked,tolerance:tolerance??(Math.abs(answer)>=1?.03:Math.max(1e-15,Math.abs(answer)*.025))
});
const q=(id,topic,level,title,scenario,steps)=>({id,topic,level,title,scenario,steps});
const p=([id,level,title,scenario,steps])=>q(id,'acids-bases-and-ph',level,title,scenario,steps);
const b=([id,level,title,scenario,steps])=>q(id,'buffers-in-biology',level,title,scenario,steps);
const phosphatePH4=polyproticDistribution('phosphate',4,.02);
const phosphatePH8=polyproticDistribution('phosphate',8,.05);
const citratePH52=polyproticDistribution('citrate',5.2,.02);
const citratePH32=polyproticDistribution('citrate',3.2,.02);
const titrationP05=triproticTitration({system:'phosphate',initialAcidM:.05,initialVolumeL:.1,baseStockM:.1,equivalents:.5});
const titrationP15=triproticTitration({system:'phosphate',initialAcidM:.05,initialVolumeL:.1,baseStockM:.1,equivalents:1.5});
const titrationCit15=triproticTitration({system:'citrate',initialAcidM:.05,initialVolumeL:.1,baseStockM:.1,equivalents:1.5});
const fullPhosphatePlan=planPolyproticBuffer({system:'phosphate',pairId:'middle',targetPH:7.40,totalM:.040,finalVolumeL:.250,acidStockM:.1,baseStockM:.1});
const fullPhosphateAfter=challengePolyproticBuffer(fullPhosphatePlan,{HClVolumeL:.01});
const extremePhosphatePlan=planPolyproticBuffer({system:'phosphate',pairId:'extremes',targetPH:7.50,totalM:.040,finalVolumeL:1,acidStockM:.1,baseStockM:.1});
const citratePlan=planPolyproticBuffer({system:'citrate',pairId:'extremes',targetPH:5.20,totalM:.020,finalVolumeL:.500,acidStockM:.1,baseStockM:.1});
const acidPH=weakAcidKaFromPH(.015,3.8);
const acetateRecipe=planBufferRecipe({pKa:4.76,targetPH:5.06,totalM:.06,finalVolumeL:.25,acidStockM:.2,baseStockM:.2});
const phosphateRecipe=planBufferRecipe({pKa:7.21,targetPH:7.21,totalM:.04,finalVolumeL:.5,acidStockM:.1,baseStockM:.1});
const hepesPka=7.55,hepesR=hhRatio(7.80,hepesPka),hepesNaOHmL=(.025*hepesR/(1+hepesR))/.1*1000;
const acidAddRatio=4/6,baseAddRatio=3;
export const quantitativeProblems=[
 p(['a01','practice','Strong-acid pH','An ideal aqueous solution contains 8.0 × 10⁻⁴ M HCl at 25 °C.',[
  step('Calculate its approximate pH.',strongAcidPH(8e-4),'pH','Complete dissociation: [H⁺] ≈ 8.0 × 10⁻⁴ M. Take −log₁₀ of this concentration.','pH ≈ −log₁₀(8.0 × 10⁻⁴) = 3.10.',.025)
 ]]),
 p(['a02','practice','Strong-base pOH and pH','An ideal solution contains 0.0060 M NaOH at 25 °C.',[
  step('Calculate the pOH.',-Math.log10(.006),'pOH','Treat NaOH as fully dissociated and compute −log₁₀[OH⁻].','pOH ≈ −log₁₀(0.0060) = 2.22.'),
  step('Calculate the pH.',pHFromHydroxide(.006),'pH','For this 25 °C model, pH = 14 − pOH.','pH = 14 − 2.22 = 11.78.',.025)
 ]]),
 p(['a03','practice','mM to M conversion','A laboratory sample contains 0.080 mM HCl at 25 °C. Assume the acid dissociates completely in dilute water.',[
  step('Convert the concentration to molarity (M).',mmToM(.08),'M','1 mM is 10⁻³ M. Divide the numerical mM value by 1000.','0.080 mM = 0.000080 M = 8.0 × 10⁻⁵ M.'),
  step('Calculate the approximate solution pH.',strongAcidPH(mmToM(.08)),'pH','Use the molarity, not the number expressed in mM, in −log₁₀[H⁺].','pH ≈ −log₁₀(8.0 × 10⁻⁵) = 4.10.',.025)
 ]]),
 p(['a04','practice','Find [H⁺] from pH','A dilute aqueous sample has a measured pH of 3.25 at 25 °C. Calculate hydrogen-ion concentration using the usual introductory approximation.',[
  step('Find the hydrogen-ion concentration using the dilute-solution approximation.',hydrogenFromPH(3.25),'M','Reverse the logarithm: [H⁺] ≈ 10⁻ᵖᴴ.','[H⁺] ≈ 10⁻³·²⁵ = 5.62 × 10⁻⁴ M.')
 ]]),
 p(['a05','practice','Find [OH⁻] from basic pH','An aqueous sample has a measured pH of 8.65 at 25 °C. Use the approximate water ion product to determine hydroxide concentration.',[
  step('What is its pOH?',14-8.65,'pOH','Use pH + pOH ≈ 14 at 25 °C.','pOH = 14 − 8.65 = 5.35.',.025),
  step('Calculate [OH⁻] in molar units.',hydroxideFromPH(8.65),'M','[OH⁻] ≈ 10⁻ᵖᴼᴴ.','[OH⁻] ≈ 10⁻⁵·³⁵ = 4.47 × 10⁻⁶ M.')
 ]]),
 p(['a06','practice','Dilute strong acid and water','An ideal HCl solution has concentration 2.0 × 10⁻⁸ M at 25 °C. Water autoionization cannot be ignored.',[
  step('Calculate its water-corrected pH.',strongAcidPH(2e-8),'pH','Use [H⁺] = (C + √(C² + 4Kw))/2 and Kw = 10⁻¹⁴.','The exact ideal charge-balance model gives pH ≈ '+strongAcidPH(2e-8).toFixed(3)+'; dilution of HCl does not make the solution basic.',.015)
 ]]),
 p(['a07','practice','Determine Ka from measured pH','A 0.015 M solution of a pure monoprotic weak acid HA has pH 3.80 at 25 °C. No salts were added.',[
  step('Calculate the equilibrium [H⁺].',acidPH.h,'M','[H⁺] = 10⁻³·⁸⁰.','[H⁺] = 1.58 × 10⁻⁴ M.'),
  step('Calculate Ka, accounting for [HA] = C − [A⁻].',acidPH.Ka,'M','Electroneutrality gives [A⁻] = [H⁺] − [OH⁻]. Then Ka = [H⁺][A⁻]/[HA].','[A⁻] ≈ 1.585 × 10⁻⁴ M; [HA] ≈ 0.01484 M; Ka ≈ '+acidPH.Ka.toExponential(3)+' M.'),
  step('Calculate pKa.',acidPH.pKa,'pKa','Take −log₁₀(Ka).','pKa = −log₁₀('+acidPH.Ka.toExponential(2)+') ≈ '+acidPH.pKa.toFixed(2)+'.',.035)
 ]]),
 p(['a08','apply','Find pH from a weak acid’s Ka','A pure 0.030 M solution of a monoprotic weak acid has Ka = 2.0 × 10⁻⁵ M at 25 °C.',[
  step('Calculate its equilibrium pH.',weakAcidPH(.03,2e-5),'pH','Write Ka = x²/(C−x) when water is negligible; solve the quadratic rather than assume 100% dissociation.','Solving the charge/mass balance gives pH ≈ '+weakAcidPH(.03,2e-5).toFixed(3)+'.',.035)
 ]]),
 p(['a09','apply','From Ka to protonation ratio','An unknown monoprotic weak acid has Ka = 3.16 × 10⁻⁶ M. The solution pH is independently maintained at 6.00.',[
  step('Calculate its pKa.',pKaFromKa(3.16e-6),'pKa','pKa = −log₁₀(Ka).','Convert Ka to pKa using −log₁₀(3.16 × 10⁻⁶) ≈ '+pKaFromKa(3.16e-6).toFixed(2)+'.',.035),
  step('Calculate [A⁻]/[HA] at pH 6.00.',hhRatio(6,pKaFromKa(3.16e-6)),'base/acid','Rearrange Henderson–Hasselbalch: [A⁻]/[HA] = 10^(pH − pKa).','Ratio ≈ 10^(6.00 − 5.50) ≈ 3.16.',.08)
 ]]),
 b(['b01','practice','Acetate concentration ratio','For acetate at 25 °C, pKa = 4.76. A buffer is held at pH 5.36.',[
  step('Find [acetate]/[acetic acid].',hhRatio(5.36,4.76),'base/acid','The conjugate-base:acid ratio is 10^(pH − pKa).','Ratio = 10^(5.36 − 4.76) = 10⁰·⁶⁰ ≈ 3.98.',.09)
 ]]),
 b(['b02','practice','Phosphate concentration ratio','For the H₂PO₄⁻ / HPO₄²⁻ pair, use pKa₂ = 7.21 at 25 °C. The target pH is 7.50.',[
  step('Find [HPO₄²⁻]/[H₂PO₄⁻].',hhRatio(7.50,7.21),'base/acid','Use the second phosphate pKa. [base]/[acid] = 10^(target pH − pKa₂).','Ratio ≈ 10⁰·²⁹ ≈ 1.95.',.06)
 ]]),
 b(['b03','practice','Design an acetate buffer recipe','Make 250 mL of 0.060 M acetate buffer at target pH 5.06 (pKa 4.76) using separate 0.20 M acetic-acid and sodium-acetate stocks. Dilute with water to the final volume.',[
  step('Calculate the needed base:acid mole ratio.',acetateRecipe.ratio,'base/acid','Use 10^(5.06 − 4.76).','Henderson–Hasselbalch gives r = 10⁰·³⁰ ≈ 2.00 moles of base for every mole of acid.',.06),
  step('Volume of 0.20 M acetic-acid stock?',acetateRecipe.acidVolumeL*1000,'mL','Total acetate moles = 0.060 × 0.250. Acid moles = total/(1 + ratio), then volume = moles/0.20.','Acid stock volume ≈ '+(acetateRecipe.acidVolumeL*1000).toFixed(2)+' mL.',.6),
  step('Volume of 0.20 M sodium-acetate stock?',acetateRecipe.baseVolumeL*1000,'mL','Base moles = total − acid moles. Divide by the base stock molarity.','Base stock volume ≈ '+(acetateRecipe.baseVolumeL*1000).toFixed(2)+' mL.',.8),
  step('Approximate water volume to 250 mL?',acetateRecipe.waterVolumeL*1000,'mL','Subtract both stock volumes from final volume (ideal volume additivity).','Add water to the 250 mL mark; the idealized volume difference is ≈ '+(acetateRecipe.waterVolumeL*1000).toFixed(2)+' mL.',1)
 ]]),
 b(['b04','practice','Design a phosphate buffer recipe','Make 500 mL of 0.040 M phosphate buffer at pH 7.21 using 0.10 M NaH₂PO₄ and 0.10 M Na₂HPO₄ stocks. Use pKa₂ = 7.21 at 25 °C.',[
  step('How many mL of 0.10 M NaH₂PO₄ stock?',phosphateRecipe.acidVolumeL*1000,'mL','pH = pKa₂ means equal acid and base moles. Each gets half the total 0.040 × 0.500 mol.','Acid stock = 100 mL.',1.5),
  step('How many mL of 0.10 M Na₂HPO₄ stock?',phosphateRecipe.baseVolumeL*1000,'mL','Equal acid and base mole numbers; divide base moles by its stock concentration.','Base stock = 100 mL.',1.5),
  step('How much water would be added to reach 500 mL?',phosphateRecipe.waterVolumeL*1000,'mL','Target final volume − both stock volumes. In practice bring to volume with a volumetric flask.','500 − 100 − 100 = 300 mL (volume-additivity approximation).',3)
 ]]),
 b(['b05','practice','Convert stock volumes to buffer pH','Mix 40 mL of 0.10 M acetic acid with 60 mL of 0.10 M sodium acetate. Dilute to 250 mL total. Use pKa = 4.76.',[
  step('Final analytical acetate concentration?',(.04*.1+.06*.1)/.25,'M','Count moles from both stocks and divide their sum by the final volume in liters.','(0.004 + 0.006) mol / 0.250 L = 0.040 M.'),
  step('Base:acid mole ratio?',(.06*.1)/(.04*.1),'base/acid','The final-volume factor cancels in the concentration ratio. Use the original stock moles.','Ratio = 0.006/0.004 = 1.50.',.04),
  step('Approximate buffer pH?',hhPH(4.76,1.5),'pH','pH = pKa + log₁₀(base/acid).','pH = 4.76 + log₁₀(1.5) ≈ 4.94.',.03)
 ]]),
 b(['b06','practice','Strong-acid challenge to acetate','A 200 mL acetate buffer is initially 0.050 M total and contains equal moles of acetic acid and acetate. Add 20 mL of 0.050 M HCl. Use pKa = 4.76.',[
  step('After neutralization, how many mmol acetate remain (before equilibrium adjustment)?',4,'mmol','Initial acetate = 0.050 M × 0.200 L × ½ = 5 mmol. HCl supplies 1 mmol and converts acetate to acetic acid.','5 − 1 = 4 mmol acetate; acetic acid becomes 6 mmol.',.08),
  step('Estimate final pH with Henderson–Hasselbalch.',hhPH(4.76,acidAddRatio),'pH','New base:acid ratio = 4 mmol / 6 mmol. Volume cancels in this ratio.','pH ≈ 4.76 + log₁₀(4/6) = '+hhPH(4.76,acidAddRatio).toFixed(3)+'.',.035),
  step('Approximate final acetate concentration (after dilution)?',4/220,'M','Final volume = 200 + 20 = 220 mL. [A⁻] ≈ 4 mmol / 220 mL.','[A⁻] ≈ 0.01818 M.',.0005)
 ]]),
 b(['b07','practice','Strong-base challenge to phosphate','A 100 mL phosphate buffer contains 0.040 M total phosphate, with equal moles of H₂PO₄⁻ and HPO₄²⁻. Add 10 mL of 0.10 M NaOH. Use pKa₂ = 7.21.',[
  step('After neutralization, how many mmol H₂PO₄⁻ remain (stoichiometric model)?',1,'mmol','Initially: 0.040 M × 0.100 L / 2 = 2 mmol acid. The added NaOH contributes 1 mmol.','2 − 1 = 1 mmol H₂PO₄⁻; 3 mmol HPO₄²⁻ remain.',.025),
  step('New base:acid mole ratio?',baseAddRatio,'base/acid','3 mmol HPO₄²⁻ divided by 1 mmol H₂PO₄⁻.','The new mole ratio is 3 mmol base divided by 1 mmol acid = 3.0.',.06),
  step('Estimate final pH.',hhPH(7.21,baseAddRatio),'pH','pH = pKa₂ + log₁₀(3).','Use pH = 7.21 + log₁₀(3/1) ≈ '+hhPH(7.21,baseAddRatio).toFixed(3)+'.',.035)
 ]]),
 b(['b08','apply','Recover an unknown buffer pKa','A buffer has measured pH 7.95 and its conjugate base-to-acid concentration ratio is 4.0:1.',[
  step('Calculate its pKa.',7.95-Math.log10(4),'pKa','Rearrange Henderson–Hasselbalch: pKa = pH − log₁₀([base]/[acid]).','pKa = 7.95 − log₁₀(4) ≈ '+(7.95-Math.log10(4)).toFixed(3)+'.',.035)
 ]]),
 b(['b09','apply','HEPES buffer from fully protonated stock','Prepare 1.00 L of 0.025 M HEPES at pH 7.80 (pKa = 7.55). Available stocks: 0.10 M fully protonated HEPES and 0.10 M NaOH. Assume one titratable acid–base site and complete neutralization by added OH⁻.',[
  step('Volume of 0.10 M protonated HEPES stock?',250,'mL','Count total HEPES moles: C × V, then divide by the stock concentration.','0.025 mol / 0.10 M = 0.250 L = 250 mL.',3),
  step('What fraction of the HEPES must be deprotonated?',hepesR/(1+hepesR),'fraction','r = 10^(7.80 − 7.55); base fraction = r/(1+r). Report a decimal fraction, not a percentage.','Fraction ≈ '+(hepesR/(1+hepesR)).toFixed(4)+'.',.015),
  step('Volume of 0.10 M NaOH required?',hepesNaOHmL,'mL','Each mole of NaOH converts one mole of HEPES-H into the base form. Required NaOH moles = total HEPES moles × base fraction.','NaOH ≈ '+hepesNaOHmL.toFixed(1)+' mL.',2.5),
  step('Approximate volume of water to bring to 1.00 L?',1000-250-hepesNaOHmL,'mL','Subtract HEPES stock and NaOH stock volumes from 1000 mL; in lab, make up to final volume.','Water ≈ '+(1000-250-hepesNaOHmL).toFixed(1)+' mL.',5)
 ]]),
 // Phase 2 · original exercises: full triprotic distributions and titration.
 p(['a10','practice','Phosphate fractional abundance at pH 4.00',
  'A phosphate mixture has an imposed pH of 4.00 and total analytical phosphate concentration of 20.0 mM. Use pKa₁ 2.15, pKa₂ 7.20 and pKa₃ 12.35.',[
  step('What fraction (decimal, not percent) is H₂PO₄⁻?',phosphatePH4.fractions[1],'fraction',
   'Use weights 1, r₁, r₁r₂ and r₁r₂r₃ with rᵢ = 10^(pH − pKaᵢ). Divide the H₂PO₄⁻ weight by their sum.',
   'Normalize all four weights at pH 4.00. H₂PO₄⁻ fraction = '+phosphatePH4.fractions[1].toFixed(5)+'.',.012),
  step('Calculate the H₂PO₄⁻ concentration (mM).',phosphatePH4.concentrations[1]*1000,'mM',
   'Multiply its fractional abundance by the total analytical phosphate concentration of 20.0 mM.',
   '[H₂PO₄⁻] = α₁ × 20.0 mM = '+(phosphatePH4.concentrations[1]*1000).toFixed(3)+' mM.',.30)
 ]]),
 p(['a11','practice','Phosphate species at pH 8.00',
  'For a phosphate system held at pH 8.00, the total analytical concentration is 0.050 M. All three phosphate dissociations contribute in principle.',[
  step('Estimate the fraction of HPO₄²⁻ (decimal).',phosphatePH8.fractions[2],'fraction',
   'Compute all four relative populations and use the third species, with two protons released.',
   'Full triprotic distribution gives α₂ ≈ '+phosphatePH8.fractions[2].toFixed(4)+'.',.012),
  step('Compute [HPO₄²⁻] in molarity.',phosphatePH8.concentrations[2],'M',
   'Multiply the fraction by 0.050 mol/L; do not report the fraction as molarity.',
   '[HPO₄²⁻] ≈ '+phosphatePH8.concentrations[2].toFixed(5)+' M.',.001)
 ]]),
 p(['a12','practice','Citrate distribution at pH 5.20',
  'Citrate is a triprotic metabolite with pKa values 3.13, 4.76 and 6.40. Its total analytical concentration is 0.020 M, and pH is maintained at 5.20.',[
  step('Calculate [H₃Cit] in mM.',citratePH52.concentrations[0]*1000,'mM',
   'Normalize the 1 : r₁ : r₁r₂ : r₁r₂r₃ weights, then multiply the first fraction by 20 mM.',
   '[H₃Cit] = α₀ × 20 mM ≈ '+(citratePH52.concentrations[0]*1000).toFixed(4)+' mM.',.07),
  step('Calculate [H₂Cit⁻] in mM.',citratePH52.concentrations[1]*1000,'mM',
   'The singly deprotonated species has relative weight r₁.',
   '[H₂Cit⁻] = α₁ × 20 mM ≈ '+(citratePH52.concentrations[1]*1000).toFixed(4)+' mM.',.20),
  step('Calculate [HCit²⁻] in mM.',citratePH52.concentrations[2]*1000,'mM',
   'The doubly deprotonated species has relative weight r₁r₂.',
   '[HCit²⁻] = α₂ × 20 mM ≈ '+(citratePH52.concentrations[2]*1000).toFixed(4)+' mM.',.20),
  step('Calculate [Cit³⁻] in mM.',citratePH52.concentrations[3]*1000,'mM',
   'The fully deprotonated species has relative weight r₁r₂r₃.',
   '[Cit³⁻] = α₃ × 20 mM ≈ '+(citratePH52.concentrations[3]*1000).toFixed(4)+' mM.',.07)
 ]]),
 p(['a13','apply','Find mean phosphate ionization',
  'A phosphate system is maintained at pH 8.00 with total analytical concentration 0.050 M. All four species are present; let αⱼ be the fraction with j deprotonations.',[
  step('Calculate the mean number of released protons per phosphate molecule.',phosphatePH8.meanCharge,'protons',
   'Compute α₁ + 2α₂ + 3α₃. The fully protonated fraction contributes zero.',
   'Mean deprotonation = α₁ + 2α₂ + 3α₃ ≈ '+phosphatePH8.meanCharge.toFixed(5)+'.',.035)
 ]]),
 p(['a14','apply','Calculate the dominant citrate species',
  'A biological mixture is buffered at pH 3.20 and contains 0.020 M analytical citrate. Determine the fraction of the fully protonated citrate species.',[
  step('What percentage is H₃Cit at pH 3.20?',citratePH32.fractions[0]*100,'%',
   'Use the full four-state citrate distribution, then multiply the H₃Cit fractional abundance by 100.',
   'At pH 3.20, α₀ = '+citratePH32.fractions[0].toFixed(4)+'; therefore H₃Cit is '+(citratePH32.fractions[0]*100).toFixed(2)+'%.',1.5)
 ]]),
 p(['a15','apply','Compare successive phosphate species',
  'At pH 8.00, compare the hydrogen phosphate and dihydrogen phosphate concentrations. Use phosphate pKa₂ = 7.20; the species belong to one full triprotic equilibrium.',[
  step('Determine [HPO₄²⁻]/[H₂PO₄⁻].',phosphatePH8.fractions[2]/phosphatePH8.fractions[1],'ratio',
   'The ratio between these adjacent species is determined by their shared second dissociation constant.',
   '[HPO₄²⁻]/[H₂PO₄⁻] = 10^(8.00−7.20) ≈ '+(phosphatePH8.fractions[2]/phosphatePH8.fractions[1]).toFixed(3)+'.',.18)
 ]]),
 b(['b10','practice','Titration: sodium hydroxide equivalents',
  'Begin with 100 mL of 0.050 M pure H₃PO₄ and titrate using 0.10 M NaOH. The full charge-balanced triprotic model includes the increase in total volume.',[
  step('Volume of NaOH required for 0.50 equivalent (mL)?',titrationP05.addedBaseVolumeL*1000,'mL',
   'Original acid moles = 0.050 M × 0.100 L. Half an equivalent requires half as many NaOH moles.',
   'NaOH volume = (0.50 × 0.050 × 0.100)/0.10 L = '+(titrationP05.addedBaseVolumeL*1000).toFixed(2)+' mL.',.7),
  step('What is the predicted pH at 0.50 equivalent?',titrationP05.pH,'pH',
   'Compute pH with all four phosphate forms and sodium/water charge balance. It may differ from the pKa₁ value.',
   'The full titration calculation yields pH ≈ '+titrationP05.pH.toFixed(3)+' at 0.50 equivalent.',.12)
 ]]),
 b(['b11','practice','Titration: second buffering region',
  'Continue titrating 100 mL of 0.050 M H₃PO₄ using 0.10 M NaOH. Consider the mixture after 1.50 total equivalents of base have been added.',[
  step('How much NaOH solution has been added (mL)?',titrationP15.addedBaseVolumeL*1000,'mL',
   'Multiply 1.50 by the original acid moles, then divide by 0.10 M NaOH.',
   'Volume added = 1.50 × (0.0050 mol) / 0.10 M = '+(titrationP15.addedBaseVolumeL*1000).toFixed(2)+' mL.',.8),
  step('Estimate the complete-equilibrium pH.',titrationP15.pH,'pH',
   'The model balances all four phosphate charges, sodium from NaOH, and water ions at the new volume.',
   'The equilibrium pH is approximately '+titrationP15.pH.toFixed(3)+' (not an exact midpoint equality).',.12)
 ]]),
 b(['b12','practice','Interpret a monoprotic titration dataset',
  'A series of original simulated pH measurements for an unknown MONOPROTIC weak acid includes pH 5.19 at exactly 0.50 equivalent of NaOH. Assume the monoprotic Henderson–Hasselbalch approximation applies.',[
  step('Estimate the pKa of the unknown acid.',unknownMonoproticTitration.referencePKa,'pKa',
   'At half-equivalence, the conjugate acid and base are approximately equimolar.',
   'The midpoint is pH 5.19. Therefore pKa ≈ 5.19 for this monoprotic acid.',.12)
 ]]),
 b(['b13','apply','Prepare phosphate from H₃PO₄ and Na₃PO₄',
  'Prepare 1.00 L of 0.040 M phosphate buffer at pH 7.50, using 0.10 M H₃PO₄ and 0.10 M Na₃PO₄ stocks. Use all three phosphate pKa values (2.15, 7.20, 12.35) and account for three Na⁺ ions per Na₃PO₄.',[
  step('Find the 0.10 M H₃PO₄ stock volume (mL).',extremePhosphatePlan.acidVolumeL*1000,'mL',
   'At the target pH, compute the phosphate mean charge; use three Na⁺ ions per mole of Na₃PO₄ to obtain the needed Na₃PO₄ mole fraction.',
   'Full electroneutrality gives H₃PO₄ stock volume '+(extremePhosphatePlan.acidVolumeL*1000).toFixed(2)+' mL.',4),
  step('Find the 0.10 M Na₃PO₄ stock volume (mL).',extremePhosphatePlan.baseVolumeL*1000,'mL',
   'Total phosphate = 0.040 mol. Let f be the fraction supplied as Na₃PO₄, with 3f = z̄ plus the small water-ion correction.',
   'Na₃PO₄ stock volume ≈ '+(extremePhosphatePlan.baseVolumeL*1000).toFixed(2)+' mL.',4),
  step('What is the final sodium ion concentration (M)?',extremePhosphatePlan.sodiumMoles,'M',
   'Each mole of Na₃PO₄ supplies three moles of Na⁺. Divide total Na⁺ moles by 1.00 L.',
   '[Na⁺] = 3 n(Na₃PO₄) / 1.00 L ≈ '+extremePhosphatePlan.sodiumMoles.toFixed(5)+' M.',.003)
 ]]),
 b(['b14','apply','Calculate pH after adding HCl to phosphate',
  'Prepare 250 mL of 0.040 M phosphate at pH 7.40 using 0.10 M NaH₂PO₄ and 0.10 M Na₂HPO₄ stocks. Add 10 mL of 0.10 M HCl and account for the increased volume.',[
  step('How much NaH₂PO₄ stock is required (mL)?',fullPhosphatePlan.acidVolumeL*1000,'mL',
   'Compute total phosphate moles and the mean species charge at the target pH to determine the stock mole fractions.',
   'Full-speciation stock planning gives NaH₂PO₄ volume ≈ '+(fullPhosphatePlan.acidVolumeL*1000).toFixed(2)+' mL.',3),
  step('How much Na₂HPO₄ stock is required (mL)?',fullPhosphatePlan.baseVolumeL*1000,'mL',
   'The more basic stock carries two Na⁺ per phosphate; the acid stock carries one. Their total volume is 100 mL at 0.10 M.',
   'Na₂HPO₄ volume ≈ '+(fullPhosphatePlan.baseVolumeL*1000).toFixed(2)+' mL.',3),
  step('What is the final volume after HCl addition (mL)?',260,'mL',
   'Add the 10 mL HCl volume to the original 250 mL buffer volume.',
   'Final volume = 250 mL + 10 mL = 260 mL.',1.5),
  step('What is the new full-equilibrium pH?',fullPhosphateAfter.pH,'pH',
   'Conserve phosphate and Na⁺ moles, add 0.001 mol of HCl, recalculate all four phosphate species at the diluted volume.',
   'The charge-balanced triprotic model predicts pH ≈ '+fullPhosphateAfter.pH.toFixed(3)+'.',.12)
 ]]),
 b(['b15','apply','Prepare citrate buffer from two stock forms',
  'Make 500 mL of 0.020 M citrate at pH 5.20 using 0.10 M citric acid and 0.10 M trisodium citrate. The buffer is triprotic, and trisodium citrate contributes three Na⁺ ions per molecule.',[
  step('Calculate the 0.10 M citric acid stock volume (mL).',citratePlan.acidVolumeL*1000,'mL',
   'Use the mean charge z̄ = α₁ + 2α₂ + 3α₃ at pH 5.20. Solve the counterion balance for the fraction supplied by the trisodium stock.',
   'The fully protonated citric-acid stock volume ≈ '+(citratePlan.acidVolumeL*1000).toFixed(2)+' mL.',2.5),
  step('Calculate the 0.10 M trisodium citrate stock volume (mL).',citratePlan.baseVolumeL*1000,'mL',
   'Each trisodium citrate molecule supplies three sodium counterions and one citrate molecule.',
   'Trisodium citrate stock volume ≈ '+(citratePlan.baseVolumeL*1000).toFixed(2)+' mL.',2.5),
  step('Calculate the [HCit²⁻] concentration in the final buffer (mM).',citratePlan.distribution.concentrations[2]*1000,'mM',
   'Multiply the doubly deprotonated citrate fraction at target pH by the total analytical concentration, 20 mM.',
   '[HCit²⁻] = α₂ × 20 mM ≈ '+(citratePlan.distribution.concentrations[2]*1000).toFixed(3)+' mM.',.20)
 ]])
];
export const problemForTopic=(topic,level)=>quantitativeProblems.filter(p=>p.topic===topic&&p.level===level);

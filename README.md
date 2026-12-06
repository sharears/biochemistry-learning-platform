# Biochemistry Learning Platform

A modular **undergraduate biochemistry learning platform** with a 28-chapter textbook outline, a reusable interactive-tool library, and a metabolic pathway explorer. Built with React and Vite, deployed with GitHub Pages.

## What works today (v0.2)

**Course navigation**
- Home dashboard and all six textbook parts (28 chapter titles).
- Clickable chapter-outline previews for chapters not yet implemented.
- A main Interactive Tools library, Metabolic Pathway Explorer directory, Practice, local Progress, and Reference Library pages.
- Direct links using URL hashes so GitHub Pages deep links can be refreshed.

**Chapter 4 — Amino Acids and Their Properties**
- **Preserved from v0.1**, including Learn, Explore, Practice, Apply, Review.
- Its glycine pH explorer, quiz, pI exercise, and original local progress storage remain available from the Textbook / Chapter 4 view.

**Metabolic Pathway Explorer**
- A reusable pathway directory grouped by carbohydrate, energy, lipid, amino acid, and nucleotide metabolism.
- **Glycolysis — first working example:** 10 reactions, 11 named metabolites, actual enzyme identities, a clickable/zoomable/pannable SVG reaction map, reaction/metabolite detail panel, guided step navigation, challenge questions, and ATP/NADH bookkeeping.
- Chemistry model explicitly represents the step-4 split to DHAP + G3P and step-5 DHAP conversion to G3P. Steps 6–10 use a multiplicity of two per starting glucose.
- Selected reactions and practice responses can be saved locally. Future pathway cards open transparent **planned** previews; they are not working simulations.

**Future modules (not yet built)** include gluconeogenesis, pyruvate oxidation, citric acid cycle, pentose phosphate pathway, glycogen metabolism, fatty acid metabolism, urea cycle, nucleotide metabolism, enzyme kinetics, molecular structures, and more. The platform outlines their location and chapter associations.

## Run locally

Node.js 22 (or compatible Node 20+) and npm:

```bash
npm install
npm run test:content
npm run dev
npm run build
```

Open the local URL printed by Vite after `npm run dev`.

## Key files

| Location | Purpose |
| --- | --- |
| `src/Platform.jsx` | Overall navigation, textbook catalog, tool library, progress and placeholder pages |
| `src/courseCatalog.js` | Editable 28-chapter outline, tool registry, pathway categories, and future pathways |
| `src/Chapter4.jsx` | Original Chapter 4 component, preserved from the initial release |
| `src/chapter4.js` | Original Chapter 4 lesson content and questions |
| `src/metabolism/pathways.js` | Pathway data contract and glycolysis metabolite/reaction definitions |
| `src/metabolism/PathwayCanvas.jsx` | Generic canvas interaction, SVG positions, pan, zoom, and selection |
| `src/metabolism/MetabolicExplorer.jsx` | Explorer modes, detail panels, energy accounting, and questions |
| `src/platform.css` | New platform and explorer styling |
| `src/styles.css` | Original Chapter 4 styling |
| `scripts/check-content.mjs` | Data-contract checks for chapter catalog and glycolysis energy accounting |

### Adding another metabolic pathway

1. Add its entry to `pathwayCatalog` in `src/courseCatalog.js`.
2. Add a structured module with **stable metabolite and reaction IDs**, substrate and product references, stoichiometry, compartment, and phase/energy conventions where relevant.
3. Add a readable pathway layout. Avoid automatically treating ATP, water, and ubiquitous cofactors as network links.
4. Link the new module to the Explorer router and relevant textbook chapters.
5. Add validation tests for that pathway's reactions and conservation relationships.

The current SVG positions are **glycolysis-specific**; the UI and pathway data structure can be extended to accept separate layouts for future pathways. Full inter-pathway network rendering is **not yet implemented**.

## Scientific scope

This is an undergraduate **educational schematic**, not a detailed reaction- or atom-balanced network database and not a quantitative kinetic/flux simulator. Reaction equations omit some proton/water balancing details for readability. The stage-by-stage ATP and NADH totals are per **one original glucose**, not per one triose.

Sources for reviewing glycolysis:
- [NCBI Bookshelf — Biochemistry, Glycolysis](https://www.ncbi.nlm.nih.gov/books/NBK482303/)
- [Reactome — Glycolysis (human)](https://reactome.org/content/detail/R-HSA-70171)

Prior to classroom use, instructors should review data and explanations for their course context.

## Deployment

The Vite base path is `/biochemistry-learning-platform/`, and GitHub Actions deploys it to GitHub Pages (configured under Settings → Pages to use GitHub Actions).

Expected site: https://sharears.github.io/biochemistry-learning-platform/

Progress is stored only in browser `localStorage`. There are **no student accounts, instructor accounts, server-side grades, or cross-device synchronization**. Do not rely on it for official course records without an appropriate privacy, security, accessibility, and university policy review.


## v0.3 — Topic-first course structure (November 2026)

This revision implements **Part → Chapter → Topic** in the left sidebar and puts
**Learn · Explore · Practice · Apply · Review tabs INSIDE each topic**.

- Every chapter has an editable topic outline in \`src/topicCatalog.js\`. Planned chapters display topic pages honestly marked as planned.
- Chapter 4 now opens a chapter index listing **five fully interactive amino-acid topics**. Each topic has five working learning stages, its own practice questions, an application problem, and review checkboxes.
- In Learn, interactive chemistry is embedded next to the explanations. The same interactive components are reused in Explore for independent investigation.
- **2D connectivity and rotatable 3D ball-and-stick models of all 20 standard free amino acids**, generated offline from RDKit depictions/ETKDG conformers. The 3D conformers are illustrative and computational, not experimentally determined. Explicit H and stereochemical wedge/dash bonds are not drawn in 2D.
- Topic modules include side-chain comparisons, acid-base pH/charge exploration, a peptide-sequence builder, and side-chain modification comparisons.
- Student responses and marked stages save to browser \`localStorage\` under \`biochem-topics-v1\` (no account or cloud sync). The original Chapter 4 files remain in the repository and its older \`biochem-chapter4-v1\` progress is preserved but not automatically migrated.
- Glycolysis is accessible from **Chapter 14 → Glycolysis reaction pathway → Learn**, while old direct tool URLs continue to work as compatibility links. The metabolic pathway implementation was not replaced.
- The navigation no longer requires a standalone Interactive Tools menu; components are reusable code and appear in relevant learning topics.

**Source files:** \`src/amino/AminoChapter.jsx\`, \`src/amino/MoleculeViewer.jsx\`,
\`src/amino/aminoData.js\`, \`src/amino/moleculeGraphs.js\`, \`src/amino/amino.css\`, and \`src/topicCatalog.js\`.

This is still a teaching prototype. Its 3D conformers show an example geometry, not the distribution of molecular conformations in solution. Its simple acid-base calculations are for free amino acids, not peptide residues or experimental titration curves.


## v0.4 — Two interactive improvements (November 2026)

- **Topic 4.2 — Compare two amino acids:** students can select any two of the 20 standard amino acids, swap them, and switch both molecule canvases between 2D and rotatable 3D. A comparison table shows side-chain chemistry, polarity, common charge near pH 7, and characteristic properties. The original individual amino-acid browser remains inside an optional expandable section.
- **Topic 4.3 — pH presets:** one-click pH 2, 7, and 12 buttons work alongside the existing slider. The explanatory panel updates with each amino acid and pH, describing α-carboxyl/α-amino protonation and (where modeled) side-chain behavior, with fractions and computed average net charge.

The presets are shortcuts to the existing free-amino-acid equilibrium model, not experimentally measured curves. The charge labels in the comparison table are approximations for **side chains near pH 7**, not whole molecular charge.


## v0.5 — Explain charge and visualize pH-dependent structure (November 2026)

Topic 4.3 now teaches charge and structure in the **same existing interactive pH lab**:

1. Directly under the pH slider, a **2D / rotatable 3D amino acid viewer** uses the existing molecular graphs and highlights each ionizable atom using its predominant protonation state (e.g., NH₃⁺ ↔ NH₂, OH ↔ O⁻). This supports glycine, alanine, aspartate, glutamate, lysine, arginine, histidine, cysteine, and tyrosine—the nine free amino acids already supported by the lab. The group table shows both protonated and deprotonated percentages, and warns when populations are mixed near pKa.
2. Below the Average Net Charge result, the expandable **“How is this calculated?”** panel shows Henderson–Hasselbalch equations, numeric substitution at the current pH, charge contribution from each group, a final sum, and how estimated pI is obtained. All values follow the slider and amino-acid selection without page reload.

Important: the molecular viewer shows one representative **predominant microstate**, which has an integer formal charge, while the reported average net charge is **fractional**, weighted over an ensemble. Acidic/basic site pKa values are approximate and assumed independent. The 3D coordinates are illustrative conformers and are *not* reoptimized when protonation changes. Arg and His ring annotations depict one possible formal resonance/tautomer representation.

Code: \`src/amino/protonation.js\`, \`src/amino/IonizationStructure.jsx\`, and \`src/amino/ChargeCalculation.jsx\`. Additional calculations and atom mapping tests are in \`scripts/check-content.mjs\`.


## v0.6 — Chapters 7 and 8: carbohydrates, lipids and membranes

The Part II curriculum now has three full chapter modules: **Chapter 4 Amino Acids**, **Chapter 7 Carbohydrates and Glycobiology**, and **Chapter 8 Lipids and Biological Membranes**.

**Chapter 7 (four topics):**
- Monosaccharides and stereochemistry: compare D-glucose, D-mannose and D-galactose, show Fischer/Haworth conventions, and toggle alpha/beta anomers.
- Glycosidic linkages: compare maltose, cellobiose, lactose and sucrose, with linkage naming and reducing-end behavior.
- Polysaccharides: interactive structural comparison of amylose, amylopectin, glycogen and cellulose.
- Glycoconjugates: inspect N-linked and O-linked glycoproteins, proteoglycans and glycolipids.

**Chapter 8 (four topics):**
- Fatty acids and lipid classes: compare saturated, cis/trans unsaturated chains and common lipid classes.
- Membrane organization: explore tail saturation and temperature in a conceptual bilayer-packing schematic.
- Membrane transport: change solute concentrations to reason about passive and energy-coupled uphill transport.
- Membrane proteins: compare single-pass, multipass, peripheral and lipid-anchored topologies.

Every topic has five stages: **Learn** (substantive core content, a biochemistry case study, embedded guided interactive), **Explore** (free interactive + investigation prompt), **Practice** (three questions with feedback), **Apply** (a chemical reasoning exercise), and **Review** (self-assessment). Stage progress, practice answers, applications and review checkboxes persist in the same browser-local storage contract as Chapter 4. The textbook, Home, Practice and My Progress pages link to the newly implemented chapters.

The structural and membrane diagrams are educational schematics. They are not atom-complete structures or numerical simulations of membrane physical properties. The course still contains 28 chapters; Chapters 17 and 18 about carbohydrate/lipid **metabolism** remain separate planned modules.

Code lives in \`src/biomolecules/\` and is checked by \`scripts/check-content.mjs\`.


## v0.7 — Chapter 2: Water, pH, and Biological Buffers (November 2026)

**Chapter 2** is now a complete undergraduate teaching chapter with four topics and all five learning stages (**Learn · Explore · Practice · Apply · Review**). Its topics retain the established textbook outline:

1. **Properties of water** — H₂O geometry and polarity, hydrogen bonds and hydration, heat capacity, dielectric effects and the hydrophobic effect. Guided water/solute interaction diagram with water–water H bonds, cation/anion hydration, polar glucose-like surface and nonpolar hydrocarbon.
2. **Acids, bases and pH** — Brønsted–Lowry pairs, 25 °C water autoionization and pKw, activity versus concentration, strong and weak acids, Ka/pKa and Henderson–Hasselbalch. Interactive conjugate-species fractions against pH; ideal dilute strong-acid pH calculator including Kw.
3. **Buffers in biology** — acid/base neutralization, base:acid ratios, capacity and buffering range, half-equivalence, phosphate, acetate, HEPES and open-system bicarbonate. A **virtual buffer-preparation and titration simulator** allows changing system, total concentration, ratio, target pH, and an added strong acid/base dose. It shows a continuously recalculated titration curve, baseline/actual pH, and an equation explanation.
4. **Noncovalent interactions** — H bonds, ionic interactions, ion–dipole, van der Waals, hydrophobic effect and environmental dependence. A molecular-interaction explorer includes a His–Glu illustrative salt-bridge example with independently modeled pH-dependent charge fractions and approximate ionic-strength screening length.

All topics have substantive Learn content, a biochemistry case, an embedded interactive repeated in Explore with a scientific investigation prompt, four practice questions with feedback, one application exercise and a Review checklist. Local progress and answers use the same browser storage key as Chapters 4, 7 and 8. New chapter routes are linked from Textbook, Home, Practice and My Progress.

**Scientific scope:** Numerical tools assume ideal dilute aqueous behavior at roughly 25 °C. Buffer titration uses a two-state monoprotic conjugate-pair mass/charge-balance model at fixed volume, including water autoionization, so it remains mathematically defined after buffer depletion. Phosphate is treated using only its second dissociation, not a complete multi-pKa equilibrium; biological bicarbonate/CO₂ is an open system and is intentionally excluded from this isolated-pair simulation. Schematic interactions and the approximate Debye screening length do not predict real protein binding energies.

Implementation: \`src/water/waterLessons.js\`, \`src/water/waterChemistry.js\`, \`src/water/WaterInteractive.jsx\`, and \`src/water/water.css\`. The existing shared \`src/biomolecules/BiomoleculeChapter.jsx\` layout now also supports Chapter 2. Numerical tests are in \`scripts/check-content.mjs\`.


## v0.8 — Chapter 2 four-module pH calculator and indicator colors

Topic 2.2 **Acids, Bases, and pH** now combines a pH-dependent protonation explorer with a **four-module concentration-to-pH calculator**:
- **Strong acid:** HCl, with the original dilution-versus-pH curve and water-autoionization explanation preserved.
- **Strong base:** NaOH, with water-corrected hydroxide and hydrogen concentrations, a dilution graph, and a detailed pH/pOH calculation.
- **Weak acid:** CH₃COOH / acetate, with Ka, equilibrium ionized fraction, and a dilution curve.
- **Weak base:** NH₃ / NH₄⁺, with Kb, equilibrium protonation fraction, and a dilution curve.

Users select a module tile, choose a preset or enter their **own concentration** from 0 to 1 M, including scientific notation (e.g., \`2.5e-8\`). The pH display, concentration trend, aqueous ionic concentrations, ionization proportions, and equations update immediately. A step-based dilution control is retained. Solutions with no solute (0 M) approach pH 7 at ~25 °C. Simple shortcuts are shown as dashed curves alongside charge-balanced, water-corrected equilibrium calculations and are clearly labeled as approximations.

A common **universal pH indicator color legend**, matching the existing Chapter 4 palette (red acidic → green near pH 7 → purple alkaline), now applies to dynamic pH sliders, numerical pH results, the HCl and other dilution curves, the buffer simulator's baseline/ideal/actual pH readouts and titration curve, and the noncovalent-contact pH slider. These colors are an approximate indicator teaching key, not a prediction of actual solution color without indicator.

The chemistry module \`src/water/solutionCalculators.js\` implements charge/mass-balance roots for the weak species, explicit water autoionization for all four solution classes, and guarded inputs. The reusable React UI is in \`src/water/PHCalculator.jsx\`; the palette is \`src/water/phIndicator.js\`. Chapter 2 teaching text and automated regression checks were updated. In the ideal single-solute model, added acid cannot make water basic and added base cannot make water acidic. All calculations assume an isolated dilute aqueous system at ~25 °C; high concentrations and real samples may require ion-activity and other corrections.


## v0.9 — Readability and simplified pH controls (November 30, 2026)

Improved typography across the entire Biochemistry Learning Platform: formerly micro-sized 8–11 px text now uses readable 12–13 px minimums, 12–14 px body and explanatory text scales to 14–16 px, and heading/metric hierarchy remains intact. The update covers navigation, learning stages, instructional notes, interactive controls, practice and review, and reference content across the existing modules. Graphs in the Chapter 2 pH calculator and buffer simulator retain a horizontally scrollable minimum width on narrow displays so axis labels do not shrink to tiny text.

In **Chapter 2 → Acids, Bases, and pH**, the separate redundant universal-indicator color bar was removed. The existing gradient pH slider remains unchanged, with a concise note directly underneath identifying the approximate universal-indicator colors. The same minimalist approach replaces additional duplicate bar components in the pH calculator, the buffer visual, and the pH-sensitive ionic-contact demonstration. Scientific calculations and interaction behaviors remain unchanged. Regression tests enforce readable CSS font minima, the pH slider, and removal of the duplicated legend.


## Phase 1 quantitative problem-solving expansion — Chapter 2 (November 30, 2026)

Topic 2.2 (**Acids, Bases, and pH**) and Topic 2.3 (**Buffers in Biology**) now include a progressive quantitative learning experience, without changing the original four-topic chapter or its five Learn → Explore → Practice → Apply → Review stages:

- **Learn:** three worked examples for each topic. Acid/base examples teach mM → M conversion, pH/pOH, inverse logarithms and measured-pH-to-Ka/pKa with a monoprotic weak-acid mass balance. Buffer examples teach Henderson–Hasselbalch ratio, stock-volume preparation, mole-based neutralization and final-volume correction.
- **Explore:** the existing pH calculator and fixed-volume buffer simulator remain. A new **virtual stock-solution preparation lab** accepts acetate or second-pair phosphate, target pH, analytical buffer concentration, final volume, and individual acid/base stock concentrations. It calculates the volumes needed and the amount of water required to reach the final mark. Students may then add measured volumes of 0.10 M HCl/NaOH. The final volume and concentration change accordingly; final pH is calculated via charge balance and mass balance, including water autoionization. The teaching model detects impossible recipes and explains its assumptions (effective two-state model for phosphate).
- **Practice:** 14 original guided numerical exercises (seven in each topic). Students enter decimal or scientific-notation answers, receive stepwise tolerance-based feedback, optional hints, and worked methods after success or explicit reveal.
- **Apply:** four additional original multistep or advanced quantitative problems (two per topic) with the same feedback workflow. The 18 original problems jointly span pH/pOH, [H⁺]/[OH⁻], weak-acid Ka/pKa, acid-base fractions, acetate/phosphate preparation, HCl/NaOH additions, concentration dilution, and a monoprotic HEPES neutralization recipe.

This is **Phase 1**, not a complete treatment of polyprotic acid speciation, full phosphate charge accounting, open-system bicarbonate buffering, or advanced experimental titration curves; those remain appropriate for later phases. The activities are self-contained and *not copied from a textbook problem set*. The learning models assume dilute aqueous solutions at ~25 °C and do not substitute for measured pH or professional buffer preparation instructions.

Source modules:
- \`src/water/quantitativeChemistry.js\`: concentration conversions, measured weak-acid pH ↔ Ka, stock recipe planning, and volume-aware equilibrium after acid/base mixing.
- \`src/water/quantitativeProblems.js\`: 18 checked numerical exercise specifications, including per-step numeric answers, units, hints, and derivations.
- \`src/water/QuantitativeActivities.jsx\`: worked examples, stock preparation lab, numeric practice UI.
- \`src/water/quantitative.css\`: readable, mobile-responsive quantitative activity styling.

Regression tests in \`scripts/check-content.mjs\` verify original practice items, equilibrium laws, weak-acid inversion, impossible recipe validation, volume conservation, buffer exhaustion behavior, and the chapter stage integrations.


## Resizable course contents sidebar (December 1, 2026)

The desktop left navigation/sidebar now includes a discoverable ↔ resize handle on its right edge. Drag horizontally to resize from **210 px to 480 px**, subject to preserving at least **520 px** for main content on smaller desktop windows. The main content reflows alongside the sidebar rather than being obscured. Width preference is saved locally using `biochem-course-sidebar-width-v1` and restored when the site is reloaded or the user visits a different topic. The accessible separator supports Left/Right arrows (16 px), Shift+arrows (40 px), Home (minimum), End (maximum), and double-click to reset to the 258 px default. The mobile layout (≤800 px) retains its original full-width, collapsible navigation without the desktop resize handle. See `src/sidebarResize.js`, `src/Platform.jsx`, `src/platform.css`, and accompanying content regression tests.


## Chapter 2 Phase 2 — polyprotic equilibria and advanced titrations (December 1, 2026)

**Phase 2 has been added without changing the four-topic navigation or the Learn → Explore → Practice → Apply → Review stages.** The existing Phase 1 monoprotic calculators and acetate/phosphate two-state buffer simulators remain available; Phase 2 adds independent full-equilibrium laboratory models:

- **Topic 2.2 — Polyprotic Species Explorer:** phosphate (pKa₁ 2.15, pKa₂ 7.20, pKa₃ 12.35) and citrate (pKa₁ 3.13, pKa₂ 4.76, pKa₃ 6.40). Choose imposed pH (0–14) and total analytical concentration; see an interactive 4-species fractional-abundance chart, tabulated pH values, dominant species, weighted mean deprotonation, all four molar concentrations, equilibrium equations, and calculation steps.
- **Topic 2.3 — Advanced Titration Lab:** titrate a pure solution of H₃PO₄ or H₃Cit with NaOH (0–3.5 molar equivalents). Change starting concentration, starting volume and NaOH stock molarity; see the charge-balanced pH-versus-equivalents curve, final volume, analytical concentration, and complete species distribution. Reference lines show stoichiometric equivalents; they are *not* claimed to identify each pKa exactly when steps overlap. A separate **original simulated monoprotic experimental dataset** lets learners determine pKa from half-equivalence.
- **Topic 2.3 — Full-Equilibrium Buffer Recipe Lab:** mix NaH₂PO₄/Na₂HPO₄, H₃PO₄/Na₃PO₄, or citric acid/trisodium citrate for a target pH, analytical concentration and volume. The planner solves counterion charge balance including the water ion product to calculate two stock volumes and water needed to reach the final volume. Add measured amounts of 0.10 M HCl/NaOH and recalculate final volume, pH, mass balance and four-species concentrations.
- **Original quantitative exercises:** twelve new multistep calculation/problem-solving questions (six in Topic 2.2 and six in Topic 2.3), for a total of **30 guided numerical problems** across Phases 1 and 2. Problems include phosphate species fractions, citrate concentrations at pH 5.2, mean charge, reading titration curves and equivalence volumes, estimating pKa from simulated data, and full-equilibrium stock volume and acid/base challenges. Use the existing numeric answer checker, optional hints, and step-by-step solutions.

Scientific conventions: approximate ideal dilute 25 °C pKa values, sodium salts fully dissociated, water autoionization included, mass and electric charge conserved, titrant volumes additive, and activity and gas-equilibrium effects excluded. The advanced models use *all four species*. Note that selecting a pH in the speciation explorer is **not** calculating the pH of a pure solution from its total concentration; that requires equilibrium and charge balance. At high ionic strength or extreme pH, experimental systems may differ.

Citations for chosen reference values:
- Citric acid pKa 3.13, 4.76, 6.40: [OECD SIDS](https://hpvchemicals.oecd.org/ui/handler.axd?id=ff78c453-36c1-430d-9034-63e15899d24b), [Sigma-Aldrich](https://www.sigmaaldrich.com/PG/en/product/sial/c0759)
- Phosphoric acid illustrative pKa 2.15, 7.20, 12.35: [Pearson analytical chemistry study guide](https://www.pearson.com/channels/analytical-chemistry/study-guides/ph-meter-calibration-and-acid-base-titrations), [Chemistry reference](https://pressbooks.bccampus.ca/hydrometallurgy/chapter/2-acids-and-bases/)

Implementation modules: \`src/water/polyproticChemistry.js\`, \`src/water/Phase2Activities.jsx\`, \`src/water/phase2.css\` with integration in existing Chapter 2 tools, lessons and guided practice. Chemistry regression tests check fraction mass balance, monotone titration, electroneutrality, volume accounting, pH target accuracy, impossible recipes, and exercise content.

**Still pending:** Chapter 2 Phase 3 (physiological bicarbonate/CO₂ buffering, reaction rate from pH, freezing-point depression and MCAT-integrated applications); Chapter 4 amino-acid titration, pI and peptide-charge enhancements remain a separate planned task.

## Chapter 4, Phase 1 — MCAT-oriented amino-acid foundations (December 2, 2026)

The original five Chapter 4 topics and their **Learn → Explore → Practice → Apply → Review** stages remain unchanged. Existing molecule viewers, amino-acid comparisons, ionization/charge lab, peptide builder, modification comparisons, and saved progress remain available. New tools and **25 original questions** expand the chapter:

1. **4.1 Structure and stereochemistry:** an interactive Fischer projection classifier for L/D and Cα CIP R/S, with L-cysteine R and glycine achiral. Notes that threonine and isoleucine also have β stereocenters and that L/D does not indicate optical-rotation sign.
2. **4.2 All 20 amino-acid structures:** a recognition challenge reuses the 2D/3D atom-and-bond viewer while hiding the identity until answered, with four choices and functional-group feedback.
3. **4.3 pH and ionization:** a predict-first charge challenge, plus an amino-acid titration simulator for nine modeled free amino acids (G, A, D, E, H, K, R, C, Y). Starting from an idealized fully protonated amino-acid chloride salt, it solves NaOH/Cl−/water charge balance with changing volume and plots pH against NaOH equivalents. The original *imposed-pH* slider remains available.
4. **4.4 Peptide charge and pI:** a linear short-peptide model (1–12 standard residue codes) with free N/C termini and ionizable side chains. Students predict charge before revealing calculations, inspect fractional protonation and group charge contributions, and estimate pI by solving for zero mean charge.
5. **Practice / Apply throughout Chapter 4:** **25 original multi-part-capable guided exercises** (19 Practice / 6 Apply), with hints, numeric or multiple-choice answers, worked explanations, and local browser progress. Coverage: five structure, five side chains, eight ionization/titration, five peptides, and two modification-recognition questions.

**Model caveats:** Textbook free-amino-acid pKa values are illustrative. The peptide model assumes independent sites and approximate terminal pKa values 9.0 (free N) and 2.2 (free C), with unmodified free-terminus chains; environment changes actual pKa values. Titration assumes a fully protonated chloride salt, fully dissociated NaOH, ideal concentration-based acid–base charge balance, additive volumes and the ~25 °C water ion product. Molecular structures use illustrative 2D connectivity and computed 3D conformers; the simulations are not experimental observations.

Source modules: `src/amino/mcatChemistry.js`, `src/amino/MCATActivities.jsx`, `src/amino/mcatProblems.js`, `src/amino/GuidedAminoPractice.jsx`, `src/amino/mcat.css`; integrations in the existing amino-acid chapter component, lesson data and molecular viewer. `scripts/check-content.mjs` checks stereochemistry, titration electro- and mass balance, peptide charge/pI and original questions.

**Progress update:** Chapter 4 Phase 2 has since been implemented (see the next section). Chapter 4 Phase 3 and Chapter 2 Phase 3 remain planned.


## Chapter 4 — Phase 2: reactions and biochemical applications (December 3, 2026)

**Phase 2 follows the completed 25-question Phase 1 without replacing any existing activities or changing Chapter 4's five topics/stages.** The added interactive tools are all local React components (no external APIs).

- **Topic 4.1 — Optional organic-synthesis connections:** Conceptual overviews of Strecker and Gabriel–malonic ester amino-acid synthesis and the racemic outcome of non-stereoselective synthesis. These are chemistry-recognition notes, not synthetic protocols.
- **Topic 4.2 — Mutation / substitution explorer:** Enter an unmodified 1–12-residue peptide, choose one position and any replacement among the 20 standard amino acids, adjust pH, and predict charge change before revealing calculated mean net charge and pI for original and mutated sequences. Compare real side-chain functional groups, chemistry and plausible interactions without claiming a specific fold or functional consequence.
- **Topic 4.3 — Virtual peptide separation laboratory:** Up to three editable sequences, solution pH control, and complementary **native electrophoresis** and **isoelectric focusing (IEF)** visualizations. Shows mean charge, estimated pI, migration direction toward cathode (positive peptides) or anode (negative peptides), and the relevant polarity of ion-exchange resins. Band locations are qualitative diagrams and *not* quantitative mobility or migration distances; the IEF gradient represents acidic anode → basic cathode, pH 2–12, with out-of-range pI indicated. SDS-PAGE is explicitly excluded.
- **Topic 4.4 — Peptide formation and hydrolysis reaction laboratory:** Editable peptide sequence and stepwise condensation versus hydrolysis. Demonstrates n−1 amide links and H₂O molecules overall, with a responsive fragment diagram, water-count predictions, and atom-level hydroxyl/H bookkeeping for amide formation. Clarifies that biosynthesis requires activated chemistry and that hydrolysis differs from disulfide reduction.
- **Topic 4.5 — Cysteine oxidation/reduction laboratory:** Compare free thiols and up to four non-overlapping disulfide links; show free sulfhydryls, linked pairs, the balanced redox half-reaction **2 R–SH → R–S–S–R + 2 H⁺ + 2 e⁻**, and its reverse. This is stoichiometry, not a claim that any particular cysteine pair is geometrically or biologically capable of linking.
- **New original question bank:** **25 Phase 2 problems** (17 Practice, 8 Apply) across all five topics; hints, numerical/choice answer checking, optional worked solutions and progress flags. Progress keys use `4/mcat2/` to preserve `4/mcat/` Phase 1 responses. Approximately 50 additional MCAT-foundation problems across the two phases (not counting earlier short quizzes and applications). Several of the new questions have multiple calculation steps.

**Science notes:** The new mutation, electrophoresis and IEF models reuse Chapter 4's Phase 1 **independent-site peptide-charge and pI calculations** with approximate pKa values and free N/C termini. They do not predict real mobility, protein structures, conditions for S–S formation or enzyme-catalyzed rates. Consequences of a protein mutation are site- and structure-dependent.

Modules: `src/amino/phase2Chemistry.js`, `src/amino/Phase2Activities.jsx`, `src/amino/phase2Problems.js`, `src/amino/phase2.css`. Existing `AminoChapter.jsx`, `GuidedAminoPractice.jsx`, `aminoData.js` and content regression checks were expanded without replacing Phase 1 components.

**Still planned:** Chapter 4 Phase 3, with original experimental-passage questions, graph and table interpretation, experimental controls and integrated MCAT-style reasoning; Chapter 2 Phase 3 is separate.


## Chapter 2 Topic 2.2 — single-topic clarity trial (December 4, 2026)

This targeted presentation update applies **only** to **Chapter 2 → Acids, bases and pH (Topic 2.2)**. The overall Part → Chapter → Topic → Learn/Explore/Practice/Apply/Review structure, scientific functions, saved work, and other chapters/topics are unchanged. This is a review candidate: do **not** automatically roll the design out to other topics until reviewed.

- Replaced the former large nested AcidBaseExplorer container with three independent, vertically stacked activities. Added a short, non-clickable activity map explaining what each activity teaches and stating unambiguously that inputs/results **are not transferred** to subsequent activities.
- **01: Protonation at a specified pH** — original acid/base-pair control, pH slider, equilibrium depiction, fractional population, pKa and ratio stay visible. The detailed Henderson–Hasselbalch explanation is an optional expand/collapse; a one-sentence predominant-species interpretation stays visible.
- **02: Calculate solution pH** — original four solution classes (strong/weak acids and bases), custom/preset concentration, dilution control, live pH and percent ionized stay visible. The existing concentration–pH graphs and detailed concentration components are available via “Optional: view dilution curve and detailed concentrations.” Full step-by-step equations remain accessible with their existing toggle, now initially collapsed.
- **03: Triprotic phosphate/citrate speciation** — original pH slider, acid choice, concentration input, all four live species percentages and predominant-species interpretation stay visible. Optional pH presets and full distribution graph are in clearly labeled expandable sections. Equilibrium equations and practice table remain available as before.
- Visual conventions are simple, activity-specific, keyboard-focus visible and responsive. No Next buttons, no mandatory step-by-step wizard, no new progress requirements, no simulation inputs shared across activities.

Implementation: \`src/water/Topic22Layout.jsx\`, \`src/water/topic22.css\`, and presentation-only updates to \`WaterInteractive.jsx\`, \`PHCalculator.jsx\`, \`Phase2Activities.jsx\`. Regression assertions added to \`scripts/check-content.mjs\` to protect activity independence and access to existing graphs and calculators.

**Next step: manual review of Topic 2.2 on desktop and mobile, then decide whether to revise this trial or extend the visual conventions to other pages.**


## Cross-chapter clarity and figure export (December 6, 2026)

This is a presentation and interaction update restricted to **existing content**, not an expansion of planned textbook chapters. Chapters **2, 4, 7, and 8** have implemented topics. The active glycolysis explorer is available through Interactive Tools; Chapter 14's textbook outline remains planned.

- A shared reusable compact activity overview and contextual frame labels what each scientific activity does, whether controls inside an activity work together, and whether different activities share state. All existing activities stay on the same scrollable Learn/Explore page; there are no mandatory Next clicks or extra progress requirements.
- Chapter 4 uses grouped activity maps for all five amino acid topics. The amino acid selector and its paired molecular viewer are correctly described as connected within one activity, whereas separate simulation labs retain independent state. Other tabs and saved progress remain unchanged.
- The remaining developed Chapter 2 topics now get appropriate context (properties of water, four separate buffer activities, and noncovalent interactions). Topic 2.2 retains its previous independent experiment cards.
- Chapters 7 and 8 each receive a lightweight one-activity map rather than a nested wizard. Their nine SVG carbohydrate and lipid diagrams have Copy PNG / Save PNG / Copy SVG code / Save SVG controls.
- Chapter 4's free-amino-acid titration graph is directly draggable, synchronized to its original NaOH slider, and available for PNG/SVG export. Existing molecular, stereochemistry, and peptide-separation diagrams can also be exported without changing their chemistry or illustrative caveats.
- Existing Chapter 2 water and interaction diagrams now offer the same PNG/SVG export as the scientific plots.
- The glycolysis reaction diagram can be exported; a short note explains that map selection, reaction details, and energy counts are connected, not independent.
- The SVG exporter shares the drawn SVG and text and removes invisible pointer targets; PNG is rendered at 2x resolution. Some browser clipboard configurations may not support copying PNG; saving remains the fallback. Diagram exports are teaching visualizations, not experimental data or publication-ready molecular coordinates.

The model functions and lesson content are unchanged. Automated checks cover relationship labeling, export controls, and existing educational logic. Review before rolling out to planned chapters.

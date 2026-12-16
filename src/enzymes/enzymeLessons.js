// Chapter 11, original introductory biochemistry learning material.
export const enzymeIntroduction="Investigate initial-rate kinetics, reversible inhibition, regulatory enzymes, allostery and cooperativity, covalent modification, zymogen activation, and the interpretation of kinetic measurements. Each topic includes a model, practice questions and an application.";
export const enzymeLessons={
  "reaction-rates-and-michaelis-menten-kinetics": {
    "intro": "Enzyme kinetics describes how quickly enzymes convert substrates into products. Learn how initial rates depend on substrate concentration and enzyme concentration, and how Michaelis–Menten parameters describe a simple saturating enzyme.",
    "points": [
      "The initial velocity v₀ is measured early in a reaction, when substrate depletion and product accumulation are small. Use the linear portion of product-versus-time data.",
      "Michaelis–Menten kinetics: v₀ = Vmax[S]/(Km + [S]). The model assumes a steady-state enzyme–substrate complex and initial-rate conditions for a simple single-substrate reaction.",
      "Vmax is the limiting rate at saturating substrate. It equals kcat[E]total; doubling the active enzyme concentration doubles Vmax if all other conditions are unchanged.",
      "Km is the substrate concentration at half Vmax for this model. It is a composite kinetic constant and is not always the same as the substrate dissociation constant.",
      "At [S] much lower than Km, the rate is approximately (Vmax/Km)[S]. At [S] much higher than Km, the rate approaches Vmax and is nearly independent of substrate."
    ],
    "caseStudy": {
      "title": "Lactase and lactose",
      "text": "Initial rates of lactose hydrolysis measured over a range of lactose concentrations can reveal saturation behavior. A change in enzyme amount increases capacity without necessarily changing Km."
    },
    "callout": "Move the substrate concentration, Km and Vmax sliders. Observe the curve and the selected initial rate; locate the half-maximum point.",
    "explore": "Set Km to 4 mM and Vmax to 100 µM/min. Compare rates at 1, 4 and 20 mM. Double Vmax, then vary Km independently and explain which part of the curve changes.",
    "questions": [
      {
        "q": "At [S] = Km, what is v₀?",
        "options": [
          "Vmax",
          "Vmax/2",
          "2Vmax",
          "Zero"
        ],
        "correct": 1,
        "why": "Substituting [S] = Km gives v₀ = Vmax/2."
      },
      {
        "q": "Doubling active enzyme concentration changes what, ideally?",
        "options": [
          "Km doubles",
          "Km halves",
          "Vmax doubles",
          "Substrate becomes an inhibitor"
        ],
        "correct": 2,
        "why": "Vmax = kcat[E]total; Km is unchanged for the same enzyme and conditions."
      },
      {
        "q": "At very high substrate concentration, why does the rate level off?",
        "options": [
          "All substrate is destroyed",
          "The reaction reaches equilibrium immediately",
          "Km becomes zero",
          "Most enzyme is occupied"
        ],
        "correct": 3,
        "why": "Enzyme turnover and the amount of active enzyme limit the saturating rate."
      }
    ],
    "apply": {
      "kind": "number",
      "title": "Calculate an initial rate",
      "prompt": "An enzyme has Vmax = 120 µM/min and Km = 3 mM. Calculate v₀ (µM/min) at [S] = 6 mM.",
      "answer": 80,
      "tolerance": 0.01,
      "why": "v₀ = 120 × 6/(3 + 6) = 80 µM/min."
    },
    "key": [
      "I can identify initial-rate conditions.",
      "I can use the Michaelis–Menten equation.",
      "I can explain Km, Vmax and kcat.",
      "I can distinguish substrate limitation from enzyme saturation."
    ]
  },
  "enzyme-inhibition": {
    "intro": "Inhibitors reduce enzyme activity through distinct molecular mechanisms. Compare how reversible competitive, uncompetitive and mixed inhibition change apparent kinetic parameters, and distinguish these mechanisms from irreversible loss of active enzyme.",
    "points": [
      "Competitive inhibitors bind free enzyme in a manner mutually exclusive with substrate binding. Apparent Km increases but Vmax remains unchanged in the ideal model.",
      "Uncompetitive inhibitors bind only the enzyme–substrate complex. Both apparent Km and Vmax decrease by the same factor.",
      "Mixed inhibitors bind free enzyme and enzyme–substrate complex with different affinities. Vmax decreases and apparent Km may increase or decrease.",
      "Pure noncompetitive inhibition is a special case of mixed inhibition with equal affinity for free enzyme and enzyme–substrate complex: Vmax falls while Km is unchanged.",
      "Irreversible inhibitors reduce active enzyme concentration, often through covalent modification. Reduced Vmax alone cannot prove a particular inhibition mechanism."
    ],
    "caseStudy": {
      "title": "Statins and cholesterol synthesis",
      "text": "Statins inhibit HMG-CoA reductase competitively with respect to HMG-CoA. The clinical effect involves lowering hepatic cholesterol synthesis and downstream physiological responses."
    },
    "callout": "Choose an inhibition mechanism and adjust inhibitor concentration relative to Ki. Compare the inhibited curve with the uninhibited reference.",
    "explore": "Keep substrate high while switching between competitive and pure noncompetitive inhibition. Which mechanism can be overcome by increasing substrate? Then compare apparent Km and Vmax.",
    "questions": [
      {
        "q": "Which ideal inhibition increases apparent Km without changing Vmax?",
        "options": [
          "Uncompetitive",
          "Pure noncompetitive",
          "Competitive",
          "Irreversible"
        ],
        "correct": 2,
        "why": "A competitive inhibitor can be outcompeted by sufficiently high substrate."
      },
      {
        "q": "Uncompetitive inhibition changes which parameters?",
        "options": [
          "Both decrease",
          "Both increase",
          "Only Km increases",
          "Neither changes"
        ],
        "correct": 0,
        "why": "Binding only ES decreases both apparent Vmax and Km by the same factor."
      },
      {
        "q": "Pure noncompetitive inhibition is a special case of which model?",
        "options": [
          "Cooperative binding",
          "Michaelis saturation without inhibitor",
          "Competitive binding only",
          "Mixed inhibition"
        ],
        "correct": 3,
        "why": "Equal inhibitor affinity for E and ES defines the pure noncompetitive case."
      }
    ],
    "apply": {
      "kind": "choice",
      "title": "Interpret an inhibited enzyme",
      "prompt": "A reversible inhibitor lowers Vmax from 100 to 50 µM/min while the apparent Km stays at 2 mM. Which idealized mechanism fits these data best?",
      "options": [
        "Competitive",
        "Pure noncompetitive",
        "Uncompetitive",
        "Substrate depletion"
      ],
      "correct": 1,
      "why": "Pure noncompetitive inhibition reduces Vmax without changing Km; more experiments are needed to establish binding mechanism."
    },
    "key": [
      "I can distinguish competitive and uncompetitive inhibition.",
      "I understand pure noncompetitive inhibition as a special mixed case.",
      "I can compare apparent Km and Vmax.",
      "I know kinetic patterns alone do not prove binding mechanisms."
    ]
  },
  "regulatory-enzymes-and-their-roles": {
    "intro": "Cells regulate metabolic flux by adjusting enzyme activity and abundance in response to demand, substrate supply and signals. Regulatory enzymes are useful control points, but pathway control is distributed rather than necessarily residing in one rate-limiting enzyme.",
    "points": [
      "Regulatory enzymes respond to cellular signals through changes in catalytic activity, protein abundance or localization. Other enzymes can also contribute to pathway flux control.",
      "A committed step directs a substrate toward a particular pathway rather than alternative fates. It is not necessarily the first reaction or the sole flux-controlling step.",
      "Reactions far from equilibrium often provide opportunities for regulation. The slowest isolated reaction is not automatically the main control point in an intact pathway.",
      "Feedback inhibition occurs when a downstream product reduces upstream activity. Feedforward activation occurs when an upstream metabolite stimulates a downstream step.",
      "Allosteric binding, reversible covalent modification, proteolysis and changes in enzyme expression operate on different timescales. The choice of mechanism depends on the biological context."
    ],
    "caseStudy": {
      "title": "Regulation of glycolysis",
      "text": "PFK-1 catalyzes a major committed step in glycolysis and responds to energy status: ATP can inhibit allosterically, while AMP and fructose-2,6-bisphosphate activate it in relevant tissues."
    },
    "callout": "Select a metabolic control scenario and change the signal level. Compare enzyme activity with the signal and identify feedback or feedforward control.",
    "explore": "Compare high energy, low energy and feedforward signals. Explain why a change in modeled enzyme activity is not a quantitative prediction of whole-pathway flux.",
    "questions": [
      {
        "q": "Which describes feedback inhibition?",
        "options": [
          "A product stimulates its own synthesis",
          "A downstream product inhibits an upstream enzyme",
          "A kinase removes phosphate",
          "All steps reach equilibrium"
        ],
        "correct": 1,
        "why": "Feedback inhibition can help limit excess pathway product."
      },
      {
        "q": "A committed step is best defined as:",
        "options": [
          "Any reversible step",
          "The last step of every pathway",
          "A step directing material toward a specific pathway",
          "Always the slowest enzyme in a test tube"
        ],
        "correct": 2,
        "why": "Commitment concerns pathway fate rather than a universal kinetic bottleneck."
      },
      {
        "q": "Which activates downstream pyruvate kinase in a feedforward example?",
        "options": [
          "Fructose-1,6-bisphosphate",
          "Cholesterol",
          "DNA",
          "Lactate in every tissue"
        ],
        "correct": 0,
        "why": "Fructose-1,6-bisphosphate activates certain pyruvate kinase isoforms."
      }
    ],
    "apply": {
      "kind": "choice",
      "title": "Balance biosynthesis and demand",
      "prompt": "A bacterial biosynthetic pathway accumulates its end product. Which response most directly prevents unnecessary synthesis?",
      "options": [
        "Activate the first committed step",
        "Destroy all substrates",
        "Increase every enzyme equally",
        "Inhibit an upstream committed enzyme"
      ],
      "correct": 3,
      "why": "End-product feedback can reduce entry into the pathway and conserve resources."
    },
    "key": [
      "I can explain why enzymes are regulated.",
      "I can distinguish committed steps and flux control.",
      "I can identify feedback and feedforward signals.",
      "I can connect regulation to cellular demand."
    ]
  },
  "allosteric-regulation": {
    "intro": "Allosteric regulation occurs when binding at one site alters activity or binding at another site. Explore how effectors shift the conformational ensemble of an enzyme and change its response to substrate, independently of simple active-site competition.",
    "points": [
      "An allosteric site is functionally coupled to a distinct site, often the catalytic site. Effectors can change activity by shifting populations of conformational states.",
      "Allosteric activation may increase apparent substrate sensitivity or catalytic capacity; inhibition may have the opposite effects. Not all allosteric enzymes display cooperativity.",
      "The Monod–Wyman–Changeux model describes a concerted equilibrium between conformations in a symmetric oligomer; sequential models allow ligand-induced changes in individual subunits.",
      "ATP is both a substrate and an allosteric inhibitor of PFK-1 in appropriate conditions. The catalytic and regulatory sites have different functional roles.",
      "Use S₀.₅ or K₀.₅ for the substrate concentration giving half-maximal velocity in a sigmoidal model; this parameter need not be a Michaelis constant."
    ],
    "caseStudy": {
      "title": "Aspartate transcarbamoylase (ATCase)",
      "text": "In the classic E. coli enzyme, CTP inhibits and ATP activates ATCase, helping coordinate pyrimidine production with nucleotide pools."
    },
    "callout": "Switch between a positive effector, no effector and a negative effector. Observe an illustrative shift in substrate sensitivity using a Hill curve.",
    "explore": "Keep substrate near the control half-saturation value and compare activation and inhibition. Then raise substrate to saturation. Why do these illustrative curves approach the same maximum?",
    "questions": [
      {
        "q": "Where does an allosteric effector bind?",
        "options": [
          "Necessarily the catalytic site",
          "Only a membrane",
          "A distinct functionally coupled site",
          "Only the product"
        ],
        "correct": 2,
        "why": "Allosteric regulation couples binding at one site to a functional change at another."
      },
      {
        "q": "Which term is appropriate for half-maximal velocity of a sigmoidal model?",
        "options": [
          "K₀.₅",
          "Always Km",
          "kcat",
          "ΔG°′"
        ],
        "correct": 0,
        "why": "K₀.₅ describes half-maximal velocity without asserting Michaelis–Menten kinetics."
      },
      {
        "q": "Must all allosteric enzymes have cooperative substrate binding?",
        "options": [
          "Yes",
          "Only if inhibited",
          "Only in mitochondria",
          "No"
        ],
        "correct": 3,
        "why": "Allostery and cooperativity are related but distinct concepts."
      }
    ],
    "apply": {
      "kind": "choice",
      "title": "Read an effector response",
      "prompt": "At the same Vmax an activator shifts K₀.₅ from 5 to 2 mM. What happens at intermediate substrate concentrations?",
      "options": [
        "Rate decreases",
        "Rate increases",
        "Rate is always zero",
        "Vmax necessarily doubles"
      ],
      "correct": 1,
      "why": "Lower K₀.₅ increases the rate at a given intermediate substrate concentration in this illustrative model."
    },
    "key": [
      "I can distinguish allosteric and active sites.",
      "I can interpret positive and negative effectors.",
      "I know allostery need not imply cooperativity.",
      "I can explain K₀.₅ and conformational coupling."
    ]
  },
  "cooperativity-and-sigmoidal-kinetics": {
    "intro": "Cooperative systems exhibit interactions between binding or functional sites that change the response to ligand concentration. The Hill equation provides a phenomenological way to explore steepness and compare hyperbolic with sigmoidal behavior.",
    "points": [
      "Positive cooperativity means binding of one ligand favors additional binding, often yielding a steep response over a narrow ligand concentration range.",
      "Negative cooperativity means binding of one ligand makes further binding less favorable; heterogeneous independent sites can also yield apparent shallow responses.",
      "The Hill rate model is v = Vmax[S]ⁿ/(K₀.₅ⁿ + [S]ⁿ). It is a convenient empirical description, not a complete microscopic mechanism.",
      "A Hill coefficient n greater than 1 indicates a steep positive-cooperative-like response, n = 1 is hyperbolic and n less than 1 is shallow in the empirical model.",
      "The Hill coefficient is generally not the number of binding sites. Hemoglobin illustrates cooperative oxygen binding but is a transport protein, not an enzyme."
    ],
    "caseStudy": {
      "title": "Threshold-like metabolic responses",
      "text": "A positively cooperative regulatory enzyme can respond strongly to a modest substrate change near K₀.₅. This helps cells tune sensitivity, although real responses depend on the enzyme and environment."
    },
    "callout": "Adjust the Hill coefficient and compare the resulting curve with n = 1. Keep K₀.₅ and Vmax fixed to isolate the change in steepness.",
    "explore": "Compare n = 0.7, 1, 2 and 4 at substrate below, equal to and above K₀.₅. Identify which features are shared by all curves.",
    "questions": [
      {
        "q": "Which Hill coefficient gives a hyperbolic curve?",
        "options": [
          "0.1",
          "1",
          "2",
          "4"
        ],
        "correct": 1,
        "why": "With n = 1 the Hill equation reduces to a hyperbolic equation."
      },
      {
        "q": "What happens at [S] = K₀.₅ in the Hill rate model?",
        "options": [
          "v = Vmax/2",
          "v = 0 for n > 1",
          "v = Vmax",
          "v depends on n only"
        ],
        "correct": 0,
        "why": "Equal numerator and half-saturation terms give one-half Vmax for any positive n."
      },
      {
        "q": "Does n = 2.5 establish that an enzyme has exactly 2.5 binding sites?",
        "options": [
          "Yes",
          "Only with ATP",
          "Only at saturation",
          "No"
        ],
        "correct": 3,
        "why": "The Hill coefficient is an empirical slope measure, not a direct count of binding sites."
      }
    ],
    "apply": {
      "kind": "number",
      "title": "Calculate a cooperative rate",
      "prompt": "For Vmax = 100 µM/min, K₀.₅ = 4 mM and n = 2, calculate v (µM/min) at [S] = 2 mM.",
      "answer": 20,
      "tolerance": 0.01,
      "why": "v = 100 × 2²/(4² + 2²) = 20 µM/min."
    },
    "key": [
      "I can recognize cooperative-like curves.",
      "I can use the Hill equation.",
      "I understand the meaning and limitations of n.",
      "I can explain why K₀.₅ remains the midpoint."
    ]
  },
  "regulation-by-covalent-modification": {
    "intro": "Cells can change enzyme activity by attaching or removing covalent chemical groups. Phosphorylation is a common reversible modification, enabling signaling pathways to adjust enzyme function without synthesizing a new protein.",
    "points": [
      "Protein kinases transfer phosphate, commonly from ATP, to amino acid residues such as serine, threonine or tyrosine. Protein phosphatases remove phosphate by hydrolysis.",
      "Phosphorylation can alter charge, conformation, interactions, localization or catalytic activity. It can activate one enzyme while inhibiting another.",
      "Competing kinase and phosphatase activities control the fraction of modified enzyme; ATP consumption maintains the signaling system away from equilibrium.",
      "Other reversible modifications include acetylation and some forms of methylation. Their enzymes and effects depend on the substrate and physiological context.",
      "Regulatory phosphorylation is distinct from a catalytic covalent intermediate. In a simple two-state model, total activity is a weighted sum of the activities of the two forms."
    ],
    "caseStudy": {
      "title": "Glycogen metabolism",
      "text": "Phosphorylation activates glycogen phosphorylase in relevant settings, promoting glycogen breakdown, while phosphorylation of glycogen synthase commonly reduces its activity."
    },
    "callout": "Change the effective kinase and phosphatase rates and choose whether phosphorylation activates or inhibits the enzyme. Observe the modeled steady-state fraction and activity.",
    "explore": "Set kinase and phosphatase rates equal, then increase kinase activity. Switch from an activated-by-phosphorylation enzyme to an inhibited-by-phosphorylation enzyme and compare.",
    "questions": [
      {
        "q": "What enzyme generally removes a regulatory phosphate?",
        "options": [
          "Ligase",
          "Kinase",
          "Isomerase",
          "Phosphatase"
        ],
        "correct": 3,
        "why": "Phosphatases hydrolyze phosphate esters on proteins."
      },
      {
        "q": "Does phosphorylation always activate an enzyme?",
        "options": [
          "Yes",
          "No",
          "Only for all kinases",
          "Only with high ATP"
        ],
        "correct": 1,
        "why": "The effect depends on the target protein and modification site."
      },
      {
        "q": "For equal nonzero first-order kinase and phosphatase rates, what is the modeled phosphorylated fraction?",
        "options": [
          "100%",
          "0%",
          "50%",
          "25%"
        ],
        "correct": 2,
        "why": "At steady state fP = kkinase/(kkinase + kphosphatase)."
      }
    ],
    "apply": {
      "kind": "number",
      "title": "Calculate a modified fraction",
      "prompt": "In a two-state first-order model, effective kinase rate = 3 min⁻¹ and phosphatase rate = 1 min⁻¹. What percentage of enzyme is phosphorylated at steady state? Enter a number from 0 to 100.",
      "answer": 75,
      "tolerance": 0.01,
      "why": "100 × 3/(3 + 1) = 75%."
    },
    "key": [
      "I know the roles of kinases and phosphatases.",
      "I can explain why phosphorylation may activate or inhibit.",
      "I can interpret a simple two-state model.",
      "I understand reversible modification is distinct from proteolysis."
    ]
  },
  "regulation-by-proteolytic-cleavage": {
    "intro": "Some enzymes are synthesized as inactive or weakly active precursors called zymogens. Proteolytic cleavage changes their structure to activate them at the appropriate location or time, limiting damaging activity before it is needed.",
    "points": [
      "A zymogen is a precursor that requires processing for full activity. Cleavage can expose an active site or trigger a conformational rearrangement.",
      "Proteases hydrolyze peptide bonds. A specific activating cleavage differs from nonspecific protein degradation and is not usually reversed by rejoining the peptide bond.",
      "Digestive proteases are often made as zymogens to protect tissues. Enteropeptidase activates trypsinogen in the small intestine; trypsin then activates other precursors.",
      "Activation cascades amplify a signal when one active protease activates many molecules of the next precursor. Inhibitors and localization help contain the cascade.",
      "Cells terminate activity by inhibition, clearance or degradation rather than simply reversing the cleavage. Not all proteolysis activates a protein."
    ],
    "caseStudy": {
      "title": "Trypsinogen activation",
      "text": "Premature activation of digestive zymogens can harm pancreatic tissue. Controlled secretion, compartmentalization and inhibitors reduce the risk of unwanted protease activity."
    },
    "callout": "Adjust the activation rate and elapsed time in a simple irreversible first-order conversion of zymogen to active enzyme. Compare the remaining precursor with the activated fraction.",
    "explore": "Compare a low and high cleavage rate at the same time, then set the rate to zero. Explain why the model does not include spontaneous conversion back to zymogen.",
    "questions": [
      {
        "q": "What is a zymogen?",
        "options": [
          "A fully activated substrate",
          "A nucleotide",
          "An inactive or weakly active enzyme precursor",
          "An enzyme inhibitor that always binds competitively"
        ],
        "correct": 2,
        "why": "Zymogens undergo processing to acquire full activity."
      },
      {
        "q": "Which activates trypsinogen physiologically in the intestinal lumen?",
        "options": [
          "Enteropeptidase",
          "DNA polymerase",
          "Glycogen synthase",
          "ATP synthase"
        ],
        "correct": 0,
        "why": "Enteropeptidase initiates conversion of trypsinogen to trypsin."
      },
      {
        "q": "How is activating proteolysis usually reversed?",
        "options": [
          "A phosphatase adds the peptide",
          "The peptide bond reforms spontaneously",
          "ATP binds and restores the precursor",
          "It is not reversed directly; activity is controlled by other means"
        ],
        "correct": 3,
        "why": "Cleavage is effectively irreversible in this context."
      }
    ],
    "apply": {
      "kind": "choice",
      "title": "Protect the producing tissue",
      "prompt": "Why is a potentially damaging digestive protease synthesized as a zymogen?",
      "options": [
        "To make it active everywhere",
        "To limit proteolysis until it reaches the correct location",
        "To eliminate substrate specificity",
        "To make peptide cleavage reversible"
      ],
      "correct": 1,
      "why": "Spatially controlled activation protects the cells that synthesize and secrete the enzyme."
    },
    "key": [
      "I can define a zymogen.",
      "I can explain activating proteolytic cleavage.",
      "I understand activation cascades and their control.",
      "I can distinguish proteolysis from reversible phosphorylation."
    ]
  },
  "interpreting-kinetic-data": {
    "intro": "Kinetic parameters are estimated from measurements rather than read from a single experiment. Learn to compare models, interpret initial-rate datasets, and recognize uncertainty, experimental limitations and the difference between fit quality and mechanism.",
    "points": [
      "Measure initial rates across a substrate range that includes concentrations below and above the expected Km or K₀.₅. Include replicates and suitable controls.",
      "Fit the original rate-versus-substrate data using nonlinear regression and an appropriate error model. Residual plots help reveal systematic deviations.",
      "The Lineweaver–Burk transformation is 1/v = (Km/Vmax)(1/[S]) + 1/Vmax. It is useful for illustration but can exaggerate errors at low substrate and rate.",
      "Apparent changes in Km and Vmax may be consistent with inhibition, but changes in pH, active enzyme concentration or stability can also alter measured kinetics.",
      "Report units, assay conditions, parameter uncertainty and model assumptions. A good fit does not independently prove the proposed molecular mechanism."
    ],
    "caseStudy": {
      "title": "Selecting a kinetic model",
      "text": "A researcher sees systematic deviations when fitting Michaelis–Menten kinetics to a sigmoidal initial-rate dataset. A cooperative model may describe the data better, but independent evidence is needed to establish the mechanism."
    },
    "callout": "Compare a synthetic initial-rate dataset against a candidate Michaelis–Menten curve. Adjust Km and Vmax to minimize the displayed residual error.",
    "explore": "Find a low-error parameter pair for the synthetic data. Try a much higher Km and compensate by increasing Vmax. Explain why measurements at high substrate help distinguish those parameter combinations.",
    "questions": [
      {
        "q": "Which approach is generally preferred for parameter estimates?",
        "options": [
          "Fit only one rate",
          "Plot product against time forever",
          "Ignore replicates",
          "Nonlinear fitting of original initial-rate data"
        ],
        "correct": 3,
        "why": "Fitting the original data avoids unnecessary reciprocal-error amplification."
      },
      {
        "q": "What does a systematic residual pattern suggest?",
        "options": [
          "The model or error assumptions may be inadequate",
          "The model is proven",
          "All units are identical",
          "Substrate is always saturated"
        ],
        "correct": 0,
        "why": "Residual structure can reveal departures from the candidate model."
      },
      {
        "q": "In a Lineweaver–Burk plot, the y-intercept equals:",
        "options": [
          "Km",
          "Vmax",
          "1/Vmax",
          "−1/Km"
        ],
        "correct": 2,
        "why": "The reciprocal equation has a y-intercept of 1/Vmax."
      }
    ],
    "apply": {
      "kind": "number",
      "title": "Extract a parameter",
      "prompt": "A Lineweaver–Burk plot has a y-intercept of 0.02 min/µM. What is Vmax in µM/min?",
      "answer": 50,
      "tolerance": 0.01,
      "why": "Vmax = 1/0.02 = 50 µM/min."
    },
    "key": [
      "I can design an initial-rate dataset.",
      "I understand nonlinear fits and residuals.",
      "I can interpret reciprocal plot intercepts.",
      "I can distinguish model fit from mechanistic proof."
    ]
  }
};

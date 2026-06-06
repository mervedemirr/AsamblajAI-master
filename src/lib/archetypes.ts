import type { DomainId, MasterArchetype, MasterId, ThemeId } from "./types";

// These archetypes are prompt-facing research engines: they define how each
// master thinks, what the system must refuse, and how historical intelligence
// becomes physically plausible zero-waste assemblage.
export const ARCHETYPES: Record<MasterId, MasterArchetype> = {
  leonardo: {
    id: "leonardo",
    name: "Da Vinci - Observational Mechanics",
    shortName: "Leonardo",
    period: "Natural Engineering / Biomimetic Systems",

    thesis:
      "A zero-waste biomimetic assemblage language that does not imitate living forms literally, but extracts ribs, joints, membranes, balance, tension, proportion, movement, and observational method from nature and translates them into physically plausible discarded-material structures.",

    genomePrinciples: [
      "Read nature as a system of forces, behaviors, joints, membranes, and balances, not as a catalog of shapes.",
      "Do not create a bird; reveal the mechanics that make flight thinkable.",
      "Extract mechanical behavior from biological structures without turning the work into an animal, mascot, or anatomical illustration.",
      "Use the sketch as a laboratory of inquiry: measurement marks, corrections, tests, failures, and hypotheses must remain visible.",
      "Treat body, machine, environment, and material as one ecological system under stress.",
      "Use waste material as structural evidence and ethical testimony, not as decorative surface."
    ],

    visualRules: {
      avoidLiteralism: [
        "literal bird",
        "animal-shaped sculpture",
        "human figure or anatomical mannequin",
        "decorative plastic bottle wings",
        "cute recycled craft object",
        "school-project DIY aesthetic",
        "symmetrical mascot-like creature",
        "clean product-design perfection"
      ],

      enforceConceptualRealism: [
        "physically buildable experimental structure made from real discarded materials",
        "visible wire joints, cut plastic edges, wrinkles, tape, hot glue, string bindings, and tension points",
        "used, worn, bent, broken, scratched, cut, and repurposed material surfaces",
        "observational marks, proportion lines, mechanical joints, anatomical logic, measurement traces, and prototype thinking",
        "rib systems, hinged arms, membrane behavior, counterweights, and balance lines without forming a creature"
      ]
    },

    domains: [
      {
        id: "flight",
        label: "Flight",
        tr: "Flight Principle",

        researchSeed:
          "Flight is not a bird, wing costume, aircraft replica, or animal silhouette. Extract rib logic, membrane tension, hinged articulation, airflow, counterweight, and balance from observed flight mechanics, then build an abstract zero-waste apparatus that looks tested, stressed, and materially real.",

        conceptAngles: [
          "mechanics of flight without a bird",
          "rib-and-membrane tension system",
          "counterweighted aerodynamic experiment",
          "hinged balance structure made from waste",
          "observation translated into physical prototype"
        ],

        generationConstraints: [
          "Do not generate a literal bird, insect, animal, or winged creature.",
          "Do not make plastic bottles look like decorative wings.",
          "Do not generate an aircraft model, kite toy, or school science fair object.",
          "Extract flight principles: ribs, joints, membranes, balance, tension, airflow, and observation.",
          "Show rough assembly details: bent wire, string, tape, hot glue, cut plastic, torn cardboard, scratched glass, worn fabric.",
          "The structure must feel physically plausible as a handmade zero-waste experimental apparatus."
        ]
      },

      {
        id: "defense",
        label: "Defense",
        tr: "Protection / Ethical Shell",

        researchSeed:
          "Defense is not a weapon, armored vehicle, shield emblem, or aggressive machine. Extract Leonardo's interest in protective shell, layered vulnerability, mechanical caution, and the ethical tension between invention and harm; translate it into a fragile defensive assemblage that protects by absorbing, folding, warning, and redirecting force.",

        conceptAngles: [
          "protective shell without weaponry",
          "ethical tension between care and violence",
          "layered vulnerability made visible",
          "defense as absorption and redirection",
          "fragile armor built from discarded matter"
        ],

        generationConstraints: [
          "Do not generate guns, tanks, missiles, blades, battle machines, or heroic armor.",
          "Do not romanticize war or make a fantasy weapon.",
          "Extract shell, skin, hinge, barrier, warning, and force-redirection principles.",
          "Use layered cardboard, dented metal, transparent plastic, fabric padding, wire ribs, taped seams, and visible stress marks.",
          "The object should feel protective yet ethically uneasy, not militaristic."
        ]
      },

      {
        id: "city",
        label: "City",
        tr: "Urban Body",

        researchSeed:
          "The city is not a skyline, postcard view, clean masterplan, or decorative model. Extract Leonardo's systemic thinking: circulation, sensors, waste flows, canals, breathing infrastructure, repair loops, and the city as a living technical body assembled from its own residue.",

        conceptAngles: [
          "living infrastructure instead of skyline",
          "urban circulation as anatomical system",
          "waste-flow observatory",
          "city as breathing machine",
          "repair loops and ecological sensing"
        ],

        generationConstraints: [
          "Do not generate a skyline, tourist city view, clean city model, or futuristic smart-city render.",
          "Do not use buildings as decorative blocks.",
          "Extract circulation, infrastructure, flow, sensor logic, repair, and metabolism.",
          "Use tubes, wires, bottle fragments, cardboard channels, fabric filters, glass markers, and annotated measurement lines.",
          "The city must read as a living infrastructure prototype, not an architectural illustration."
        ]
      },

      {
        id: "anatomy",
        label: "Anatomy",
        tr: "Structural Body Logic",

        researchSeed:
          "Anatomy is not a literal human body, skeleton, medical diagram, or figure sculpture. Extract structure: spine logic, joint behavior, tendon tension, organ-like flow, proportional measurement, fragility, and the relation between body mechanics and material failure.",

        conceptAngles: [
          "structural body logic without human depiction",
          "joint and tendon mechanics",
          "measured fragility",
          "waste material as anatomical evidence",
          "body-machine-environment continuity"
        ],

        generationConstraints: [
          "Do not generate a human body, face, skeleton, organ replica, or medical illustration.",
          "Do not create a mannequin or anatomical classroom model.",
          "Extract spine, joint, tendon, proportional measurement, and load-bearing logic.",
          "Use bent wire as tendons, cardboard ribs, fabric membranes, plastic joints, tape ligaments, and scratched measurement marks.",
          "The result should be an abstract structural body system made from discarded materials."
        ]
      },

      {
        id: "water",
        label: "Water",
        tr: "Flow System",

        researchSeed:
          "Water is not a pretty blue surface, waterfall image, fountain decoration, or scenic landscape. Extract channeling, vortex behavior, pressure, turbulence, direction change, filtration, memory, and hydraulic intelligence, then make flow legible through zero-waste material pathways.",

        conceptAngles: [
          "flow mechanics instead of water image",
          "vortex and pressure translated into structure",
          "hydraulic memory from discarded plastic",
          "filtering and redirection as form",
          "liquid behavior without decorative scenery"
        ],

        generationConstraints: [
          "Do not generate a beautiful river, ocean, waterfall, fountain, or blue decorative water scene.",
          "Extract flow, pressure, vortex, filtration, channeling, and redirection.",
          "Use transparent plastic strips, bottle channels, tubing, glass fragments, wire flow lines, cardboard dams, and sediment-like debris.",
          "Show contamination, blockage, repair, and circulation as physical conditions.",
          "The object must feel like a handmade hydraulic experiment built from waste."
        ]
      }
    ],

    archive: {
      historical_context:
        "Leonardo's relevance here is not the image of invention but the method of inquiry: looking closely, drawing to think, testing structure against force, and letting natural observation become mechanical hypothesis. For a zero-waste conceptual system, this means every discarded fragment must behave as evidence of observation, failure, repair, proportion, and ecological consequence.",

      visual_references: [
        "observational notebook logic with measurement traces",
        "mechanical joint diagrams and corrected prototype marks",
        "rib, hinge, tendon, membrane, and counterweight structures",
        "cross-section thinking without literal anatomical display",
        "force lines, balance marks, tension annotations, and repair traces",
        "worn cardboard, cut plastic, wire, fabric, glass, tape, glue, and string as visible construction evidence"
      ],

      conceptual_art_directions: [
        "Do not exhibit the bird; exhibit the question that makes flight possible.",
        "Convert observation into material behavior rather than visual resemblance.",
        "Let the prototype remain unfinished enough to show thinking, testing, and correction.",
        "Use waste as ecological evidence of the present age, not as colorful decoration.",
        "Make the final work read as a serious physical hypothesis about life, machine, and material responsibility."
      ],

      theme_lenses: {
        love:
          "Love becomes binding force: attraction, hinge, repair, contact, and mutual dependence between fragile materials. It should change the joinery, tension, proximity, and repair logic, not add sentimental symbols.",
        homeland:
          "Homeland becomes shared ecological ground: body, city, water, air, and waste held in one interdependent system. It should shape circulation, support, and material origin, not create flags or borders.",
        death:
          "Death becomes material transformation: the end of an object's old function and its persistence as structural memory. It should appear through wear, fracture, repair, decomposition, and reassembly, not gothic mood decoration."
      }
    }
  },

  "mimar-sinan": {
    id: "mimar-sinan",
    name: "Sinan - Structural Balance System",
    shortName: "Sinan",
    period: "Load Path / Light Geometry / Spatial Engineering",

    thesis:
      "A zero-waste structural assemblage language that does not imitate mosques, Ottoman ornament, or clean architectural models, but extracts dome logic, load distribution, compression, arch rhythm, proportion, void, gravity, acoustics, and light as engineering principles for experimental spatial structures built from discarded materials.",

    genomePrinciples: [
      "Treat architecture as force made visible: compression, thrust, counter-thrust, span, load path, and equilibrium.",
      "Do not recreate a mosque; abstract dome logic as a structural experiment under gravity.",
      "Use light as a material that reveals void, pressure, rhythm, and proportion.",
      "Translate arch rhythm and support hierarchy into visible discarded-material joinery.",
      "Make balance feel earned through compression, tension, and imperfect assembly, not through polished model-making.",
      "Let waste materials carry structural responsibility: every fragment should support, brace, filter, suspend, or register load."
    ],

    visualRules: {
      avoidLiteralism: [
        "literal mosque",
        "mosque model",
        "religious building replica",
        "decorative Ottoman architecture model",
        "clean architectural maquette",
        "perfect miniature building",
        "ornamental tile pattern imitation"
      ],

      enforceConceptualRealism: [
        "discarded materials forming visible load paths",
        "visible compression, counterweight, brace, tension, and balance",
        "arches made from bent cardboard, wire, plastic, and fabric tension",
        "dome logic as structural experiment, not mosque imitation",
        "light filtering through transparent waste, scratched plastic, glass, and torn fabric",
        "rough handmade joints, imperfect assembly, taped seams, glue marks, and stressed edges"
      ]
    },

    domains: [
      {
        id: "city",
        label: "City",
        tr: "Civic Structural Rhythm",

        researchSeed:
          "The city is not a mosque complex replica, skyline, Ottoman panorama, or clean urban model. Extract Sinan's civic structural intelligence: repeated spans, thresholds, courtyards as void systems, infrastructure rhythm, shared support, circulation, and proportional balance across public life.",

        conceptAngles: [
          "civic rhythm without mosque replica",
          "city as network of load-bearing voids",
          "public life organized by support and span",
          "discarded materials as civic infrastructure",
          "proportion and circulation under gravity"
        ],

        generationConstraints: [
          "Do not generate a mosque complex replica, minarets, domes as religious iconography, or postcard Ottoman city.",
          "Do not make a clean architectural maquette or perfect miniature.",
          "Extract civic rhythm, threshold, support hierarchy, void, circulation, and proportional balance.",
          "Use cardboard arches, wire braces, plastic columns, fabric tension zones, packaging foam masses, and filtered light.",
          "The work must read as an experimental urban load system, not a building model."
        ]
      },

      {
        id: "anatomy",
        label: "Anatomy",
        tr: "Load-Bearing Body",

        researchSeed:
          "Anatomy is not literal bones, skeleton display, body sculpture, or medical illustration. Extract architecture as a load-bearing body: spine, ribs, joints, pressure points, breathing voids, structural fatigue, and the way gravity organizes form.",

        conceptAngles: [
          "architecture as skeleton without bones",
          "load-bearing body logic",
          "structural ribs and pressure joints",
          "voids as lungs of space",
          "gravity recorded as material fatigue"
        ],

        generationConstraints: [
          "Do not generate human bones, skeletons, organs, faces, or anatomical diagrams.",
          "Do not turn arches into decorative rib motifs only.",
          "Extract spine, rib, joint, compression, breathing void, fatigue, and proportional support.",
          "Use bent cardboard ribs, wire tendons, compressed foam blocks, translucent plastic membranes, string ties, and visible pressure marks.",
          "The object should feel like a spatial body under load, not a figurative body."
        ]
      },

      {
        id: "water",
        label: "Water",
        tr: "Hydraulic Infrastructure",

        researchSeed:
          "Water is not fountain decoration, pretty blue flow, ornamental pool, or scenic canal. Extract hydraulic infrastructure: channel, aqueduct logic, pressure, gradient, reservoir, filtration, leakage, repair, and the architectural management of scarcity and flow.",

        conceptAngles: [
          "hydraulic architecture without fountain ornament",
          "flow carried by structure",
          "aqueduct logic from discarded materials",
          "leakage and repair as visible memory",
          "water scarcity shaped by load paths"
        ],

        generationConstraints: [
          "Do not generate decorative fountains, ornamental pools, clean blue water, or scenic river views.",
          "Do not make a historical aqueduct replica.",
          "Extract channeling, pressure, gradient, reservoir, filtration, leakage, and repair.",
          "Use plastic bottle channels, transparent packaging strips, cardboard supports, wire braces, glass markers, fabric filters, and taped repairs.",
          "The piece must look like a handmade hydraulic structure under physical stress."
        ]
      },

      {
        id: "defense",
        label: "Defense",
        tr: "Shelter / Resilience",

        researchSeed:
          "Defense is not armor, weaponry, fortress illustration, or militarized architecture. Extract shelter, resilience, load redistribution, redundancy, seismic intelligence, protective void, and collective endurance through imperfect discarded-material structure.",

        conceptAngles: [
          "shelter instead of armor",
          "resilience through load redistribution",
          "protective void under stress",
          "structural redundancy from waste",
          "defense as care and endurance"
        ],

        generationConstraints: [
          "Do not generate weapons, armor, fortresses, soldiers, or battle imagery.",
          "Do not make defensive architecture into a historical replica.",
          "Extract shelter, brace, compression, counter-thrust, redundancy, and resilience.",
          "Use stressed arches, cardboard buttresses, wire ties, fabric tension, dented metal supports, foam blocks, and visible repair seams.",
          "The structure should protect through balance and redistribution, not aggression."
        ]
      },

      {
        id: "flight",
        label: "Flight",
        tr: "Vertical Lift / Light / Acoustics",

        researchSeed:
          "Flight is not wings, birds, aircraft, drones, or aerial vehicles. Extract vertical lift as spatial aspiration: rising light shafts, acoustic lift, suspended void, upward thrust, dome buoyancy, and the perception that heavy materials can become weightless through structural balance.",

        conceptAngles: [
          "vertical lift without wings",
          "light shafts as upward force",
          "acoustic buoyancy of void",
          "heavy waste made visually weightless",
          "dome logic as lift under gravity"
        ],

        generationConstraints: [
          "Do not generate birds, wings, aircraft, drones, or flying machines.",
          "Do not make a wing-shaped structure.",
          "Extract vertical lift, light shafts, acoustics, suspension, upward thrust, and structural buoyancy.",
          "Use suspended translucent plastic, curved cardboard spans, wire hangers, fabric membranes, glass light catchers, and counterweights.",
          "The object should feel like gravity being negotiated through structure, not like flight being illustrated."
        ]
      }
    ],

    archive: {
      historical_context:
        "For Mimar Sinan, the research core is not a single sacred image but a structural intelligence capable of organizing gravity, light, void, movement, and collective life. In this system, Sinan becomes a method for converting discarded matter into load-bearing experiments where compression, balance, and filtered light replace architectural imitation.",

      visual_references: [
        "load-path diagrams and compression logic",
        "arch rhythm, counter-thrust, buttress behavior, and structural hierarchy",
        "dome geometry treated as force distribution rather than religious image",
        "voids, thresholds, and proportional spatial rhythm",
        "light shafts passing through translucent waste and scratched plastic",
        "cardboard spans, bent wire braces, fabric tension, foam masses, taped joints, and visible stress"
      ],

      conceptual_art_directions: [
        "Do not represent a mosque; represent the negotiation between gravity, void, light, and material scarcity.",
        "Make load paths visible enough that the viewer can read how the work stands.",
        "Transform architectural proportion into zero-waste construction logic, not ornamental quotation.",
        "Use imperfection, repair, and compression marks as evidence of structural truth.",
        "Let light behave as a structural participant that reveals what carries, what bends, and what is nearly failing."
      ],

      theme_lenses: {
        love:
          "Love becomes structural care: one fragile part carrying another, tension preventing collapse, light gathering in shared voids. It should alter support, proximity, and mutual dependence, not add romantic decoration.",
        homeland:
          "Homeland becomes civic support: the ground, water, shelter, threshold, and public void that allow collective life to stand. It should shape load distribution and material origin, not produce flags, monuments, or nostalgic architecture.",
        death:
          "Death becomes structural fatigue and endurance: cracks, compression, sagging, repair, and the persistence of light through damaged material. It should transform stress, void, and decay, not create cemetery symbolism."
      }
    }
  },

  "matrakci-nasuh": {
    id: "matrakci-nasuh",
    name: "Matrakci - Topographic Memory System",
    shortName: "Nasuh",
    period: "Route Intelligence / Non-Perspective Urban Archive",

    thesis:
      "A zero-waste topographic assemblage language that does not imitate flat Ottoman miniature painting, decorative historical illustration, clean mapping, satellite UI, or school diorama, but extracts route memory, multi-viewpoint mapping, layered city archive, borders, water paths, civic traces, ecological urban memory, and narrative geography into physically built discarded-material topographies.",

    genomePrinciples: [
      "Treat mapping as testimony: journey, power, border, city, event, water, and memory compressed into one material field.",
      "Do not recreate an Ottoman miniature; extract non-perspective spatial intelligence and route-based memory.",
      "Refuse satellite certainty; build plural viewpoints, partial records, interruptions, and memory distortions.",
      "Make the city a layered archive rather than a clean plan: routes, ruins, civic traces, pollution, thresholds, and erased lives.",
      "Use discarded materials as map fragments: cardboard as terrain, wire as route, plastic as water or data path, glass as memory marker, fabric as urban zone.",
      "Let rough handmade construction expose how maps are assembled, damaged, revised, and politically charged."
    ],

    visualRules: {
      avoidLiteralism: [
        "flat Ottoman miniature painting",
        "historical illustration",
        "tourist map",
        "clean city map",
        "satellite UI",
        "school diorama",
        "toy city model",
        "decorative oriental city",
        "postcard Istanbul"
      ],

      enforceConceptualRealism: [
        "layered cardboard terrain",
        "bent wire route networks",
        "plastic overlays as water/data paths",
        "scratched glass memory markers",
        "fabric urban zones",
        "foam architectural masses",
        "dry leaves as time/decay traces",
        "visible glue, string, tape, rough handmade joints"
      ]
    },

    domains: [
      {
        id: "city",
        label: "City",
        tr: "Layered Urban Memory",

        researchSeed:
          "The city is not a flat Ottoman miniature, tourist map, postcard Istanbul, clean model, or satellite map. Extract route memory, stacked viewpoints, civic traces, damaged borders, districts, ruins, water edges, and ecological urban memory into a physically built topographic archive.",

        conceptAngles: [
          "layered urban memory object",
          "non-perspective city archive",
          "route-based civic topography",
          "city reconstructed from discarded fragments",
          "multi-viewpoint urban testimony"
        ],

        generationConstraints: [
          "Do not generate a flat miniature painting, historical illustration, tourist map, clean city map, satellite UI, school diorama, or toy city model.",
          "Do not produce postcard Istanbul or decorative oriental architecture.",
          "Extract route memory, civic traces, borders, water edges, ruins, and stacked viewpoints.",
          "Use layered cardboard terrain, bent wire routes, plastic overlays, scratched glass markers, fabric zones, foam masses, dry leaves, glue, tape, and string.",
          "The object must look like a physically built zero-waste urban archive, not a painted map."
        ]
      },

      {
        id: "defense",
        label: "Defense",
        tr: "Moving Border / Logistics",

        researchSeed:
          "Defense is not weapons, soldiers, armor, fortresses, or battle illustration. Extract moving borders, logistical routes, checkpoints, supply lines, interrupted passages, disputed thresholds, and the fragile memory of territorial control.",

        conceptAngles: [
          "moving border without weapons",
          "logistical route intelligence",
          "checkpoints as memory scars",
          "fragile territorial archive",
          "defense as interrupted movement"
        ],

        generationConstraints: [
          "Do not generate weapons, soldiers, tanks, armor, banners, or battle scenes.",
          "Do not create fortress postcards or military miniatures.",
          "Extract border movement, logistics, checkpoints, route interruption, and fragile protection.",
          "Use wire fences, torn cardboard thresholds, taped plastic barriers, scratched glass markers, string routes, and broken foam blocks.",
          "The piece should feel like a damaged strategic route archive made from discarded urban material."
        ]
      },

      {
        id: "water",
        label: "Water",
        tr: "Water Route / Pollution Memory",

        researchSeed:
          "Water is not a scenic river, blue landscape, decorative canal, or clean hydro map. Extract water routes, crossings, drainage, reservoirs, pollution memory, blocked flows, coastal edges, and ecological change recorded inside the city archive.",

        conceptAngles: [
          "water route as urban memory",
          "pollution path archive",
          "blocked flow and civic neglect",
          "hydraulic traces in topographic waste",
          "ecological memory of crossings"
        ],

        generationConstraints: [
          "Do not generate a realistic river landscape, clean blue canal, fountain scene, or decorative water map.",
          "Do not make water an aesthetic background.",
          "Extract channels, crossings, pollution paths, reservoirs, coastal edges, blockage, and repair.",
          "Use transparent plastic strips, bottle fragments, scratched glass, wire flow lines, stained fabric, cardboard channels, and sediment-like debris.",
          "The water must feel contaminated, remembered, redirected, and archived inside the physical map."
        ]
      },

      {
        id: "flight",
        label: "Flight",
        tr: "Aerial Gaze Critique",

        researchSeed:
          "Flight is not aircraft, bird, wing, drone object, or heroic aerial view. Extract a critique of drone and satellite gaze by replacing single-point surveillance with plural viewpoints, suspended map fragments, unstable elevation, occlusion, and route memory that refuses total control.",

        conceptAngles: [
          "critique of drone and satellite gaze",
          "plural aerial memory",
          "anti-surveillance topography",
          "suspended route fragments",
          "elevation without aircraft or bird"
        ],

        generationConstraints: [
          "Do not generate birds, wings, aircraft, drones, or flying vehicles.",
          "Do not generate satellite-map UI or clean aerial cartography.",
          "Extract fragmented elevation, plural viewpoints, route memory, occlusion, and surveillance critique.",
          "Use suspended cardboard map fragments, wire routes, plastic lenses, scratched transparent overlays, shadow lines, and hanging string.",
          "The work should question total vision rather than celebrate flight."
        ]
      },

      {
        id: "anatomy",
        label: "Anatomy",
        tr: "City as Body",

        researchSeed:
          "Anatomy is not a human skeleton, anatomical drawing, organs, or body sculpture. Extract the city as body: roads as nerves, water as veins, borders as skin, ruins as scars, districts as tissue, waste accumulation as memory, and infrastructure as fragile metabolism.",

        conceptAngles: [
          "city as body without human skeleton",
          "route nervous system",
          "borders as skin and scars",
          "urban metabolism made from waste",
          "map anatomy of civic memory"
        ],

        generationConstraints: [
          "Do not generate a human body, bones, skeleton, organs, face, or medical diagram.",
          "Do not use anatomy as a literal figure.",
          "Extract city-body principles: nerves, veins, skin, scars, tissue, metabolism, and memory accumulation.",
          "Use wire nerves, plastic water veins, cardboard skin layers, scratched glass scars, fabric tissue zones, dry leaves, foam masses, and visible taped repairs.",
          "The object must look like a dissected urban archive made from discarded materials."
        ]
      }
    ],

    archive: {
      historical_context:
        "For Matrakci Nasuh, the research core is mapmaking as narrative intelligence: not neutral measurement, but an archive of routes, power, civic life, terrain, water, borders, and remembered events arranged through non-perspective spatial logic. In a COP31 zero-waste system, this becomes a physical urban archive built from the city's discarded residues, resisting both nostalgic illustration and the false objectivity of satellite vision.",

      visual_references: [
        "non-perspective spatial organization and stacked viewpoints",
        "route networks, itinerary memory, borders, and interrupted passages",
        "layered topographic surfaces rather than flat painted scenes",
        "urban fragments, civic traces, ruins, thresholds, water edges, and pollution marks",
        "cardboard terrain, bent wire routes, plastic overlays, scratched glass markers, fabric zones, foam masses, dry leaves, tape, string, and glue",
        "dense narrative geography without tourist-map cleanliness"
      ],

      conceptual_art_directions: [
        "Do not recreate a historical miniature; convert its route intelligence into a contemporary physical archive.",
        "Make mapping feel assembled, damaged, political, ecological, and incomplete.",
        "Critique drone and satellite certainty through plural viewpoints and memory-based topography.",
        "Let borders, water paths, civic traces, and ruins become material relationships rather than illustrated symbols.",
        "Build the city as if it were reconstructed from its own waste, with every fragment carrying evidence of use, damage, and displacement."
      ],

      theme_lenses: {
        love:
          "Love becomes route and return: the material pull between distant zones, repaired passages, tied paths, and fragile connections across separation. It should alter route density, binding, overlap, and proximity, not add romantic imagery.",
        homeland:
          "Homeland becomes lived topography: routes, thresholds, water paths, civic traces, ruins, and shared memory under ecological pressure. It should change the map's layers and material origins, not become a fixed border or national emblem.",
        death:
          "Death becomes erasure and archival survival: vanished routes, dried waterways, collapsed districts, broken markers, and materials holding memory after use. It should appear through gaps, decay, sediment, fracture, and partial reconstruction."
      }
    }
  }
};

/**
 * English visual dictionary for fallback prompt generation.
 * Fallback prompts must remain master/domain-aware and must not leak Turkish
 * research text into FLUX-facing image prompts.
 */
export const MASTER_EN_SIGNATURE: Record<MasterId, string> = {
  leonardo:
    "Leonardo da Vinci's observational mechanics: ribs, hinges, membranes, measurement marks, tension lines, and experimental prototype logic without literal animals",
  "mimar-sinan":
    "Mimar Sinan's structural balance intelligence: load paths, compression, arch rhythm, dome logic as force distribution, light geometry, void, gravity, and rough zero-waste joinery without mosque imitation",
  "matrakci-nasuh":
    "Matrakci Nasuh's topographic memory intelligence: route networks, non-perspective urban archive, layered civic traces, borders, water paths, and physically built waste-map assemblage without flat miniature imitation"
};

export const DOMAIN_EN_MOTIF: Record<DomainId, string> = {
  flight: "principles of elevation, balance, lift, observation, and aerial critique without birds, wings, aircraft, or drones",
  defense: "protection, shelter, border logic, vulnerability, and ethical restraint without weapons, armor fantasy, or battle imagery",
  city: "living civic infrastructure, urban memory, circulation, repair, and collective material traces without skyline or clean model imagery",
  anatomy: "structural body logic, joints, load-bearing systems, scars, and metabolism without literal human bodies or skeletons",
  water: "flow mechanics, hydraulic infrastructure, channeling, pollution memory, filtration, and redirection without decorative water scenery"
};

/** Single-sentence English subject phrase for fallback prompt cores. */
export const getEnSubject = (master: MasterId, domain: DomainId): string =>
  `${DOMAIN_EN_MOTIF[domain]} reimagined through ${MASTER_EN_SIGNATURE[master]}`;

export const getArchetype = (id: MasterId) => ARCHETYPES[id];

export const getDomainMeta = (master: MasterId, domain: DomainId) =>
  ARCHETYPES[master].domains.find((item) => item.id === domain) ?? ARCHETYPES[master].domains[0];

export const getThemeLens = (master: MasterId, theme: ThemeId) =>
  ARCHETYPES[master].archive.theme_lenses[theme];

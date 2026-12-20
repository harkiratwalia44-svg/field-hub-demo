// Sample safety content: hazards and controls by type of work, and PPE.
// Written for this demo. Have a safety professional review it before real use.
window.SAFETY = (() => {
  const R = (t, h, b, c, a) => ({ t, h, b, c, a });
  const LIVE = R("Site", "Live electrical equipment", 12, "Get the site briefing, know the safe distance and keep tall gear low", 4);
  const SOLO = R("Site", "Working alone", 12, "Set check-in times with someone who will act if one is missed", 4);
  const FOOT = R("Site", "Slips, trips and uneven ground", 6, "Walk the route first, wear good boots and keep paths clear", 3);
  const ROAD = R("Site", "Passing traffic", 12, "Park off the lane, set cones and keep an escape route open", 4);
  const LIFT = R("Setup", "Lifting and carrying gear", 6, "Split the load, use a cart and ask for a hand", 3);
  const DIG = R("Digging", "Buried services", 12, "Check the locates, dig by hand and stop if anything shows", 4);
  const TYPES = {
    scan: { n: "Laser scanning", w: "Laser scanning", sub: true, ppe: [], hz: ["Laser scanning", "Slips and trips", "Other workers and vehicles", "Heavy equipment nearby", "Heavy or awkward lift"],
      rows: [LIVE, R("Scanning", "Moving equipment in the scan area", 12, "Agree on a quiet zone with the site lead and stay visible", 4), FOOT, LIFT] },
    pcm: { n: "Material depth checks", w: "Depth checks with GNSS", sub: true, ppe: ["Gloves"], hz: ["Buried cables or services", "Slips and trips", "Heavy or awkward lift"],
      rows: [LIVE, DIG, R("Digging", "Open test holes", 9, "Fill each hole before moving to the next one", 3), LIFT] },
    trav: { n: "Total station survey", w: "Total station survey", ppe: [], hz: ["Setting pins or markers", "Near traffic", "Slips and trips", "Other workers and vehicles", "Heavy or awkward lift"],
      rows: [ROAD, R("Setup", "Tripods in walkways", 8, "Set up out of the path and mark the legs", 2), FOOT, LIFT] },
    gnss: { n: "GNSS survey", w: "GNSS survey", ppe: [], hz: ["Setting pins or markers", "Near traffic", "Power lines", "Slips and trips"],
      rows: [R("Survey", "Pole near overhead lines", 12, "Look up before raising the pole and lower it between points", 4), ROAD, FOOT] },
    loc: { n: "Utility locates", w: "Utility locates", ppe: ["Gloves"], hz: ["Near traffic", "Buried cables or services", "Open covers or holes"],
      rows: [ROAD, DIG, R("Locating", "Open covers and manholes", 12, "Use a lid lifter, guard the opening and never go in", 4), LIFT] },
    legal: { n: "Boundary survey", w: "Boundary survey", ppe: ["Gloves"], hz: ["Digging for survey markers", "Near traffic", "Buried cables or services", "Brush and thorns", "Slips and trips"],
      rows: [ROAD, DIG, R("Searching", "Brush and thorns", 6, "Long sleeves, eye protection and gloves", 2), FOOT] },
    drone: { n: "Drone flight", w: "Drone mapping flight", ppe: [], hz: ["Drone flight", "Aircraft overhead", "Other workers and vehicles", "Power lines", "Snow, ice or mud"],
      rows: [R("Flight", "Losing control of the aircraft", 8, "Run the pre-flight check and keep it in sight", 4), R("Flight", "People under the flight path", 8, "Mark the takeoff area and pause if anyone walks in", 4), R("Flight", "Wind or rain picks up", 8, "Set a limit before takeoff and land when it is reached", 4), FOOT] },
    gen: { n: "General site work", w: "", ppe: [], hz: ["Slips and trips", "Other workers and vehicles"], rows: [FOOT, LIFT] },
    other: { n: "Other", w: "", ppe: [], hz: ["Slips and trips", "Other workers and vehicles"], rows: [FOOT, LIFT] }
  };
  // Hazard checklist, grouped the way a paper field level hazard assessment is. Sample wording: replace it with your own.
  const HAZG = {
    "Critical tasks": ["Working on a road shoulder", "Clearing brush or cutting line", "Digging for survey markers", "Setting pins or markers", "Drone flight", "Laser scanning", "Boat work"],
    "Access and exit": ["Work at height", "Scaffold", "Ladders", "Slips and trips", "Evacuation route and alarms", "Steep or loose ground"],
    "Roads and sidewalks": ["Driving to site", "Near traffic", "Equipment on the sidewalk", "Other workers and vehicles", "Congested work area", "Poor visibility", "Heavy equipment nearby"],
    "Environment": ["Housekeeping", "Dust, mist or fumes", "Noise", "Heat or cold", "Snow, ice or mud", "Excavation", "Spill risk", "Chemicals on site", "Fire risk"],
    "Tools and equipment": ["Specialty equipment", "Cords and power tools", "Ladder setup"],
    "Overhead": ["Barricades and signs", "Open covers or holes", "Falling objects", "Power lines", "Loads being lifted", "Aircraft overhead"],
    "Ergonomics": ["Awkward position or twisting", "Overreaching", "Repetitive bending", "Tight work area", "Heavy or awkward lift"],
    "Electrical": ["Buried cables or services", "Driving pins into the ground", "Live electrical equipment", "Electrical fire risk", "Hot work or electrical permit"],
    "Site specific": ["Lockout", "Trains", "Fatigue", "Illness on site", "Brush and thorns", "Wildlife or ticks", "High-hazard work nearby", "Near water", "Working alone"]
  };
  const HAZ = Object.values(HAZG).flat();
  const PPE = ["Hard hat", "Eye protection", "Safety boots", "High-vis", "Gloves", "Hearing protection", "Arc-rated clothing"];
  const STD = PPE.slice(0, 4);
  // Job type from the schedule: words first, then the gear on the truck.
  function detect(x) {
    const s = [x.jb, x.no, ...(x.nt || [])].join(" "), eq = (x.eq || []).join(" | "), out = [], why = [];
    const add = (k, w) => { if (!out.includes(k)) { out.push(k); why.push(w); } };
    const m = (re, t) => (t.match(re) || [])[0];
    let w;
    if (w = m(/\bdepth\b|gravel/i, s)) add("pcm", `"${w}" on the schedule`);
    if (w = m(/\blocates?\b|\butilit\w+/i, s)) add("loc", `"${w}" on the schedule`);
    if (w = m(/\blegal\b|evidence|\bpl stak\w*|\bSRW\b/i, s)) add("legal", `"${w}" on the schedule`);
    if (w = m(/\buav\b|\bdrone\b/i, s)) add("drone", `"${w}" on the schedule`);
    if (w = m(/\bscan\w*/i, s)) add("scan", `"${w}" on the schedule`);
    if (w = m(/\bDR-\d+|drone/i, eq)) add("drone", w + " on the truck");
    if (w = m(/\bSC-\d+|scanner/i, eq)) add("scan", w + " on the truck");
    if (w = m(/\bTS-\d+|total station/i, eq)) add("trav", w + " on the truck");
    else if (!out.length && (w = m(/\bGN-\d+|GPS|GNSS/i, eq))) add("gnss", w.trim() + " on the truck");
    if (!out.length) { out.push("gen"); why.push("Nothing on the schedule says what kind of work this is"); }
    return { types: out, why: why.join(", ") };
  }
  const isSub = (x, types) => /\bsub(station)?\b|pump station/i.test([x.jb, ...(x.nt || [])].join(" ")) || types.includes("pcm");
  function content(types, sub, alone, other) {
    const uniq = a => [...new Set(a)], T = types.map(k => k === "other" ? { ...TYPES.other, w: other || "" } : TYPES[k] || TYPES.gen), seen = new Set();
    const rows = [...(sub ? [LIVE] : []), ...T.flatMap(t => t.rows).filter(r => sub || r !== LIVE), ...(alone ? [SOLO] : [])].filter(r => !seen.has(r.h) && seen.add(r.h)).map(r => ({ ...r }));
    return { work: T.map(t => t.w).filter(Boolean).join(". "), ppe: uniq([...STD, ...(sub ? ["Arc-rated clothing"] : []), ...T.flatMap(t => t.ppe)]), haz: uniq([...(sub ? ["Live electrical equipment"] : []), ...T.flatMap(t => t.hz), ...(alone ? ["Working alone"] : [])]), rows };
  }
  const level = n => n >= 10 ? "high" : n >= 5 ? "moderate" : "low";
  return { TYPES, HAZG, HAZ, PPE, detect, isSub, content, level, SCORES: [1, 2, 3, 4, 6, 8, 9, 12, 16], LIKELY: [["Probable", 4], ["Reasonably probable", 3], ["Remote", 2], ["Extremely remote", 1]], HARM: [["Imminent danger", 4], ["Serious", 3], ["Minor", 2], ["Negligible", 1]], names: (types, other) => types.map(k => k === "other" && other ? other : (TYPES[k] || TYPES.gen).n) };
})();

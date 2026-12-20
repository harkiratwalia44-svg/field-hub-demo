// Sample safety content: hazards and controls by type of work, and PPE.
// Written for this demo. Have a safety professional review it before real use.
window.SAFETY = (() => {
  const R = (t, h, b, c, a) => ({ t, h, b, c, a });
  const LIVE = R("Site", "Live electrical equipment", 15, "Get the site briefing, know the safe distance and keep tall gear low", 5);
  const SOLO = R("Site", "Working alone", 12, "Set check-in times with someone who will act if one is missed", 4);
  const FOOT = R("Site", "Uneven or slippery ground", 9, "Walk the route first, wear good boots and keep paths clear", 3);
  const ROAD = R("Site", "Passing traffic", 15, "Park off the lane, set cones and keep an escape route open", 5);
  const LIFT = R("Setup", "Lifting and carrying gear", 8, "Split the load, use a cart and ask for a hand", 4);
  const DIG = R("Digging", "Buried services", 15, "Check the locates, dig by hand and stop if anything shows", 5);
  const TYPES = {
    scan: { n: "Laser scanning", w: "Laser scanning", sub: true, ppe: [], hz: ["Uneven ground", "Other crews nearby", "Moving equipment", "Manual lifting"],
      rows: [LIVE, R("Scanning", "Moving equipment in the scan area", 12, "Agree on a quiet zone with the site lead and stay visible", 4), FOOT, LIFT] },
    pcm: { n: "Material depth checks", w: "Depth checks with GNSS", sub: true, ppe: ["Gloves"], hz: ["Buried services", "Uneven ground", "Manual lifting"],
      rows: [LIVE, DIG, R("Digging", "Open test holes", 9, "Fill each hole before moving to the next one", 3), LIFT] },
    trav: { n: "Total station survey", w: "Total station survey", ppe: [], hz: ["Passing traffic", "Uneven ground", "Other crews nearby", "Manual lifting"],
      rows: [ROAD, R("Setup", "Tripods in walkways", 8, "Set up out of the path and mark the legs", 2), FOOT, LIFT] },
    gnss: { n: "GNSS survey", w: "GNSS survey", ppe: [], hz: ["Passing traffic", "Overhead lines", "Uneven ground"],
      rows: [R("Survey", "Pole near overhead lines", 15, "Look up before raising the pole and lower it between points", 5), ROAD, FOOT] },
    loc: { n: "Utility locates", w: "Utility locates", ppe: ["Gloves"], hz: ["Passing traffic", "Buried services", "Open covers or holes"],
      rows: [ROAD, DIG, R("Locating", "Open covers and manholes", 15, "Use a lid lifter, guard the opening and never go in", 5), LIFT] },
    legal: { n: "Boundary survey", w: "Boundary survey", ppe: ["Gloves"], hz: ["Passing traffic", "Buried services", "Brush and thorns", "Uneven ground"],
      rows: [ROAD, DIG, R("Searching", "Brush and thorns", 6, "Long sleeves, eye protection and gloves", 2), FOOT] },
    drone: { n: "Drone flight", w: "Drone mapping flight", ppe: [], hz: ["Aircraft overhead", "People under the flight path", "Overhead lines", "Wind, rain or ice"],
      rows: [R("Flight", "Losing control of the aircraft", 10, "Run the pre-flight check and keep it in sight", 5), R("Flight", "People under the flight path", 10, "Mark the takeoff area and pause if anyone walks in", 5), R("Flight", "Wind or rain picks up", 8, "Set a limit before takeoff and land when it is reached", 4), FOOT] },
    gen: { n: "General site work", w: "", ppe: [], hz: ["Uneven ground", "Other crews nearby"], rows: [FOOT, LIFT] }
  };
  // Sample hazard list. Replace it with your own.
  const HAZG = {
    "Getting there": ["Winter roads", "Passing traffic", "Parking and access", "Fatigue"],
    "The ground": ["Uneven ground", "Steep slope", "Working near water", "Brush and thorns", "Open covers or holes", "Buried services"],
    "Overhead": ["Overhead lines", "Loads being lifted", "Aircraft overhead", "Work at height"],
    "People and machines": ["Other crews nearby", "Moving equipment", "People under the flight path", "Working alone"],
    "The work": ["Manual lifting", "Hand tools", "Awkward positions", "Live electrical equipment"],
    "Conditions": ["Wind, rain or ice", "Heat or cold", "Poor light", "Noise or dust", "Wildlife"]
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
  function content(types, sub, alone) {
    const uniq = a => [...new Set(a)], T = types.map(k => TYPES[k] || TYPES.gen), seen = new Set();
    const rows = [...(sub ? [LIVE] : []), ...T.flatMap(t => t.rows).filter(r => sub || r !== LIVE), ...(alone ? [SOLO] : [])].filter(r => !seen.has(r.h) && seen.add(r.h)).map(r => ({ ...r }));
    return { work: T.map(t => t.w).filter(Boolean).join(". "), ppe: uniq([...STD, ...(sub ? ["Arc-rated clothing"] : []), ...T.flatMap(t => t.ppe)]), haz: uniq([...(sub ? ["Live electrical equipment"] : []), ...T.flatMap(t => t.hz), ...(alone ? ["Working alone"] : [])]), rows };
  }
  const level = n => n >= 10 ? "high" : n >= 5 ? "moderate" : "low";
  return { TYPES, HAZG, HAZ, PPE, detect, isSub, content, level, SCORES: [1, 2, 3, 4, 5, 6, 8, 9, 10, 12, 15, 16, 20, 25] };
})();

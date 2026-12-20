// PDFs: the crew's safety sheet, and every other record. Typed answers, signatures drawn as lines.
(() => {
  const L = 44, R = 568, W = 524, H = 792, INK = [11, 13, 15], MUTE = [89, 99, 109], LINE = [221, 227, 232], BLUE = [0, 115, 177], LV = { high: [250, 200, 186], moderate: [252, 228, 176], low: [205, 236, 220] };
  const s = v => String(v == null ? "" : v).replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/[\u2013\u2014]/g, "-").replace(/\u00b7/g, "-").replace(/[^\x00-\xff]/g, "?");
  const kit = () => {
    const doc = new window.jspdf.jsPDF({ unit: "pt", format: "letter" }), o = { doc, y: 0, title: "", side: "" };
    o.F = (b, z, c) => doc.setFont("helvetica", b ? "bold" : "normal").setFontSize(z).setTextColor(...(c || INK));
    o.wrap = (t, w) => doc.splitTextToSize(s(t), w);
    o.head = cont => { doc.setFillColor(...BLUE).rect(0, 0, 612, cont ? 34 : 78, "F"); o.F(1, cont ? 10 : 21, [255, 255, 255]).text(o.wrap(o.title, 360)[0], L, cont ? 22 : 38); if (!cont) o.F(0, 10.5, [214, 236, 249]).text(o.wrap(o.sub, 420)[0] || "", L, 57); o.F(1, 10, [255, 255, 255]).text(s(o.side), R, cont ? 22 : 38, { align: "right" }); o.y = cont ? 56 : 104; if (o.stamp) { o.F(1, 8.5, [190, 74, 10]).text(s(o.stamp), L, o.y - 8); o.y += 10; } };
    o.room = h => { if (o.y + h > H - 50) { doc.addPage(); o.head(true); return true; } };
    o.h2 = t => { o.room(50); o.y += 20; o.F(1, 12.5, BLUE).text(s(t), L, o.y); o.y += 14; };
    o.para = (t, z = 10) => { o.F(0, z); o.wrap(t, W).forEach(l => { o.room(14); o.F(0, z).text(l, L, o.y); o.y += z + 4; }); };
    o.pairs = list => { const w = W / 2 - 10; list = list.filter(q => q[1]); for (let i = 0; i < list.length; i += 2) { const p = list.slice(i, i + 2); o.F(0, 10.5); const h = Math.max(...p.map(q => o.wrap(q[1], w).length)) * 14 + 16; o.room(h); p.forEach(([k, v], j) => { const x = L + j * (w + 20); o.F(0, 8.5, MUTE).text(s(k), x, o.y); o.F(0, 10.5).text(o.wrap(v, w), x, o.y + 13); }); o.y += h; } };
    o.sig = (p, x, y, k) => { doc.setDrawColor(10, 30, 90).setLineWidth(1).setLineCap("round"); String(p || "").split("M").filter(Boolean).forEach(st => { const q = st.split("L").map(v => v.trim().split(/\s+/).map(Number)); if (q.some(v => v.length !== 2 || v.some(isNaN))) return; for (let i = 1; i < q.length; i++) doc.line(x + q[i - 1][0] * k, y + q[i - 1][1] * k, x + q[i][0] * k, y + q[i][1] * k); }); };
    o.sigs = list => { for (let i = 0; i < list.length; i += 2) { o.room(62); list.slice(i, i + 2).forEach((g, j) => { const x = L + j * (W / 2 + 10); if (g.path) o.sig(g.path, x, o.y - 6, .36); else o.F(0, 10, [190, 74, 10]).text(s(g.why || "Not signed"), x, o.y + 22); doc.setDrawColor(...LINE).setLineWidth(.8).line(x, o.y + 33, x + W / 2 - 10, o.y + 33); o.F(1, 9.5).text(s(g.n), x, o.y + 45); o.F(0, 8, MUTE).text(s([g.role, g.at, g.via].filter(Boolean).join(", ")), x, o.y + 55); }); o.y += 68; } };
    o.done = () => { const n = doc.getNumberOfPages(); for (let i = 1; i <= n; i++) { doc.setPage(i); o.F(0, 8, MUTE).text("Field Hub", L, H - 24); doc.text(`Page ${i} of ${n}`, R, H - 24, { align: "right" }); } return doc; };
    return o;
  };
  // Two pages, laid out like a paper field level hazard assessment. Long entries run onto another page.
  window.sheetPDF = sheets => {
    const doc = new window.jspdf.jsPDF({ unit: "pt", format: "letter" }), G = window.SAFETY.HAZG, L = 40, R = 572, CW = 532, H = 792, BL = [0, 115, 177];
  const s = v => String(v == null ? "" : v).replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/[\u2013\u2014]/g, "-").replace(/[^\x00-\xff]/g, "?");
  const LV = { high: [248, 108, 96], moderate: [250, 202, 112], low: [178, 206, 130] }, F = (b, z, c) => doc.setFont("helvetica", b ? "bold" : "normal").setFontSize(z).setTextColor(...(c || [0, 0, 0]));
  const box = (x, y, w, h, fill) => { doc.setDrawColor(90).setLineWidth(.6); if (fill) doc.setFillColor(...fill); doc.rect(x, y, w, h, fill ? "FD" : "S"); };
  const bar = (x, y, w, h, t, o = {}) => { box(x, y, w, h, BL); F(1, o.z || 8.5, [255, 255, 255]); o.c ? doc.text(s(t), x + w / 2, y + h / 2 + 3, { align: "center" }) : doc.text(s(t), x + 5, y + h / 2 + 3); };
  const cell = (x, y, w, h, t, o = {}) => { box(x, y, w, h, o.fill); let z = o.z || 9, l; do { F(o.b, z); l = doc.splitTextToSize(s(t), w - 8); z -= .5; } while (l.length * (z + 2.2) > h - 3 && z > 5.5); doc.text(l, o.c ? x + w / 2 : x + 4, y + (h - l.length * (z + 2.2)) / 2 + z + .6, o.c ? { align: "center" } : {}); };
  const tick = (x, y, on) => { doc.setDrawColor(60).setLineWidth(.7).rect(x, y, 7, 7); if (on) { doc.setDrawColor(0, 70, 160).setLineWidth(1.5); doc.line(x + 1, y + 3.6, x + 3, y + 6); doc.line(x + 3, y + 6, x + 7.6, y - .8); } };
  const sig = (p, x, y, k) => { doc.setDrawColor(10, 30, 90).setLineWidth(1).setLineCap("round"); String(p || "").split("M").filter(Boolean).forEach(st => { const q = st.split("L").map(v => v.trim().split(/\s+/).map(Number)); if (q.some(v => v.length !== 2 || v.some(isNaN))) return; for (let i = 1; i < q.length; i++) doc.line(x + q[i - 1][0] * k, y + q[i - 1][1] * k, x + q[i][0] * k, y + q[i][1] * k); }); };
  sheets.forEach((d, n) => {
    if (n) doc.addPage(); let y;
    const head = sub => { F(1, 9, BL).text("FIELD HUB", L, 40); F(0, 8.5, [90, 90, 90]).text(s([d.truck, d.pm && "PM " + d.pm, d.cl].filter(Boolean).join("   |   ")), R, 40, { align: "right" });
      F(1, 14, [50, 50, 50]).text("FIELD LEVEL HAZARD ASSESSMENT", 306, 64, { align: "center" }); y = 74; if (sub) { F(1, 11, [50, 50, 50]).text(sub, 306, 80, { align: "center" }); y = 88; }
      if (d.stamp) { F(1, 7.5, [170, 70, 10]).text(s(d.stamp), L, 24); } };
    head();
    // Page 1
    const a = [163, 247, 122], row = (w, hs, vs) => { let x = L; w.forEach((q, i) => { bar(x, y, q, 13, hs[i]); cell(x, y + 13, q, 24, vs[i]); x += q; }); y += 37; };
    row([410, 122], ["WORK TO BE DONE", "DATE:"], [d.work, d.date]); row(a, ["CREW CHIEF", "WORK LOCATION", "JOB #"], [d.chief, d.loc, [d.no, d.jb].filter(Boolean).join(" ")]);
    [["EMERGENCY PREPAREDNESS", ["1st AID ATTENDANT ID", "LEVEL", "CONTACT"], [d.fa, d.faLv, d.faNo]], ["LOCATION OF:", ["FIRST AID", "CLOSEST HOSPITAL", "MUSTER"], [d.kit, d.hosp, d.muster]]].forEach(([t, hs, vs]) => { cell(L, y, 163, 34, t, { b: 1 }); let x = L + 163; [141, 106, 122].forEach((w, i) => { cell(x, y, w, 12, hs[i], { b: 1, c: 1, z: 8 }); cell(x, y + 12, w, 22, vs[i], { c: 1 }); x += w; }); y += 34; });
    bar(L, y, CW, 14, "Hazard checklist", { c: 1, z: 10 }); y += 14; cell(L, y, CW, 11, "Everything checked here applies to the job today. Page 2 lists the main hazards, their ratings and how each one is controlled.", { c: 1, z: 7 }); y += 11;
    const all = Object.values(G).flat(), ex = d.haz.filter(z => !all.includes(z)), w3 = CW / 3, RH = 12.6, top = y;
    const cols = [["Critical tasks", "Environment", "Tools and equipment"], ["Access and exit", "Overhead", "Ergonomics", "+"], ["Roads and sidewalks", "Electrical", "Site specific"]];
    const ends = cols.map((gs, ci) => { let cy = top, x = L + ci * w3; gs.forEach(g => { const list = g === "+" ? [...ex, ...Array(Math.max(0, 3 - ex.length)).fill("")] : G[g]; bar(x, cy, w3, RH, g === "+" ? "Additional hazards found" : g, { c: 1 }); cy += RH; list.slice(0, 8).forEach((z, i) => { box(x, cy, w3, RH); tick(x + 6, cy + 2.8, !!z && d.haz.includes(z)); F(0, 8); let t = g === "+" && i === 7 && list.length > 8 ? list.slice(7).join("; ") : z, q = 8; while (doc.getTextWidth(s(t)) > w3 - 24 && q > 5) doc.setFontSize(q -= .5); doc.text(s(t), x + 19, cy + 9); cy += RH; }); if (g !== "+" && G[g].length > 8) G[g].slice(8).forEach(z => { box(x, cy, w3, RH); tick(x + 6, cy + 2.8, d.haz.includes(z)); let q = 8; F(0, 8); while (doc.getTextWidth(s(z)) > w3 - 24 && q > 5) doc.setFontSize(q -= .5); doc.text(s(z), x + 19, cy + 9); cy += RH; }); }); return cy; });
    y = Math.max(...ends); cols.forEach((_, i) => { if (ends[i] < y) box(L + i * w3, ends[i], w3, y - ends[i]); });
    cell(L, y, CW, 11, "Risk rating: likelihood times consequence", { c: 1, b: 1, z: 7 }); y += 11;
    const mw = [152, 95, 95, 95, 95]; let x = L; ["Likelihood / Consequence", ...window.SAFETY.HARM.map(h => h.join(" "))].forEach((t, i) => { cell(x, y, mw[i], 11, t, { b: 1, c: i, z: 7 }); x += mw[i]; }); y += 11;
    window.SAFETY.LIKELY.forEach(([t, k]) => { x = L; cell(x, y, mw[0], 10, t + "  " + k, { b: 1, z: 7 }); x += mw[0]; [4, 3, 2, 1].forEach(c => { cell(x, y, 95, 10, k * c, { c: 1, b: 1, z: 7, fill: LV[window.SAFETY.level(k * c)] }); x += 95; }); y += 10; });
    [["high", "10-16 HIGH HAZARD"], ["moderate", "5-9 MODERATE HAZARD"], ["low", "1-4 LOW HAZARD"]].forEach(([k, t]) => { cell(L, y, CW, 10, t, { c: 1, b: 1, z: 7, fill: LV[k] }); y += 10; });
    // Page 2
    doc.addPage(); head("HAZARDS AND CONTROLS");
    const c5 = [88, 134, 46, 218, 46], th = () => { let q = L; ["TASKS", "HAZARDS", "H/R Before", "PLANS TO ELIMINATE/CONTROL", "H/R After"].forEach((t, i) => { bar(q, y, c5[i], 15, t, { c: 1, z: i % 2 || !i ? 8 : 7 }); q += c5[i]; }); y += 15; };
    const room = (h, again) => { if (y + h > H - 40) { doc.addPage(); head("CONTINUED"); if (again) again(); } };
    th(); const dense = d.rows.length > 7 ? 8 : 9;
    d.rows.forEach(r => { F(0, dense); const h = Math.max(22, ...[[r.t, 88], [r.h, 134], [r.c, 218]].map(([t, w]) => doc.splitTextToSize(s(t), w - 8).length * (dense + 2.2) + 6)); room(h, th); let q = L; [r.t, r.h, r.b, r.c, r.a].forEach((t, i) => { const sc = i === 2 || i === 4; cell(q, y, c5[i], h, t, { z: sc ? 10 : dense, c: sc, b: sc, fill: sc ? LV[window.SAFETY.level(t)] : null }); q += c5[i]; }); y += h; });
    room(30); cell(L, y, CW, 26, "Personal Protective Equipment required on site: " + d.ppe.join(" / "), { b: 1 }); y += 26; cell(L, y, CW / 2, 14, "PPE - ALL WORN?  " + (d.ppeW || "-"), { b: 1, c: 1 }); cell(L + CW / 2, y, CW / 2, 14, "IN GOOD CONDITION?  " + (d.ppeC || "-"), { b: 1, c: 1 }); y += 14;
    room(60); cell(L, y, CW, 16, "TOOLBOX TALK:   DISCUSSED HAZARDS  ( " + (d.init || "      ") + " )  Initial", { b: 1, z: 10 }); y += 16;
    [...(d.talks.length ? d.talks : ["Not written yet"]).map(t => [t]), [d.diff && "Different on site today: " + d.diff], [d.checkin && "Working alone check-in: " + d.checkin], [d.contact && "Site contact: " + d.contact], [d.office && "From the office: " + d.office], [d.stop && "High rating left over, who was called: " + d.stop], [d.rev && "Revision " + d.rev + ": " + d.revWhy]].forEach(([t]) => { if (!t) return; t = String(t).replace(/\s*\n\s*/g, " / "); F(0, 8.5); const h = doc.splitTextToSize(s(t), CW - 8).length * 10.7 + 5; room(h); cell(L, y, CW, h, t, { z: 8.5 }); y += h; });
    const sh = () => { [0, 1].forEach(i => { bar(L + i * 266, y, 118, 13, "Workers Name (print)", { z: 8 }); bar(L + i * 266 + 118, y, 148, 13, "Signature", { z: 8 }); }); y += 13; }; room(60); sh();
    for (let i = 0; i < Math.max(2, d.sigs.length); i += 2) { room(38, sh); [0, 1].forEach(j => { const g = d.sigs[i + j], q = L + j * 266; box(q, y, 118, 38); box(q + 118, y, 148, 38); if (!g) return; F(1, 8.5).text(doc.splitTextToSize(s(g.n), 110).slice(0, 2), q + 4, y + 12); F(0, 7, [100, 100, 100]).text(s(g.role), q + 4, y + 33); if (g.path) { sig(g.path, q + 122, y + 1, .29); F(0, 6, [110, 110, 110]).text(s([g.at, g.via].filter(Boolean).join(", ")), q + 122, y + 35); } else F(0, 8, [170, 60, 40]).text(s(g.why), q + 124, y + 21); }); y += 38; }
    room(44); bar(L, y, CW, 14, "Job Completion", { c: 1, z: 10 }); y += 14; cell(L, y, CW, 20, d.close ? `Any incidents?  ${d.close.inc}.   Closed out by ${d.close.n}, ${new Date(d.close.at).toLocaleString([], { dateStyle: "medium", timeStyle: "short" })}.${d.close.inc === "Yes" ? "  See the Incident Report." : ""}` : "Not closed out yet"); y += 20;
    if (d.acts && d.acts.length) { room(34); bar(L, y, CW, 14, "Corrective actions", { c: 1, z: 10 }); y += 14; d.acts.forEach(t => { F(0, 8.5); const h = doc.splitTextToSize(s(t), CW - 8).length * 10.7 + 5; room(h); cell(L, y, CW, h, t, { z: 8.5 }); y += h; }); }
  });
  const np = doc.getNumberOfPages(); for (let i = 1; i <= np; i++) { doc.setPage(i); F(0, 7, [110, 110, 110]).text("Field Hub", L, H - 20); doc.text(`Page ${i} of ${np}`, R, H - 20, { align: "right" }); }
  return doc;
  };
  window.recordPDF = d => {
    const o = kit(), { doc } = o; Object.assign(o, { title: d.title, sub: d.sub, side: "", stamp: d.stamp }); o.head();
    d.rows.forEach(r => { if (r.head) return o.h2(r.head); o.F(0, 10); const a = o.wrap(r.q, 190), b = o.wrap(r.a || "-", 310), h = Math.max(a.length, b.length) * 13 + 10; o.room(h); doc.setDrawColor(...LINE).setLineWidth(.6).line(L, o.y, R, o.y); o.F(0, 10, MUTE).text(a, L, o.y + 15); o.F(r.bad, 10, r.bad ? [190, 50, 35] : INK).text(b, L + 210, o.y + 15); o.y += h; });
    if (d.photos.length) { o.h2("Photos"); d.photos.forEach((p, i) => { const h = Math.min(330, 254 * p.h / p.w), w = h * p.w / p.h; if (i % 2 === 0) o.room(h + 8); doc.addImage(p.src, "JPEG", L + (i % 2) * 270, o.y, w, h); p.y = h; if (i % 2 || i === d.photos.length - 1) o.y += Math.max(h, i % 2 ? d.photos[i - 1].y : 0) + 8; }); }
    o.h2("Signatures"); o.sigs(d.sigs); if (d.acts.length) { o.h2("Corrective actions"); d.acts.forEach(a => o.para(a)); }
    return o.done();
  };
})();

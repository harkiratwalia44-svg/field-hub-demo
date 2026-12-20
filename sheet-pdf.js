// PDFs: the crew's safety sheet, and every other record. Typed answers, signatures drawn as lines.
(() => {
  const L = 44, R = 568, W = 524, H = 792, INK = [16, 32, 28], MUTE = [92, 109, 104], LINE = [214, 223, 220], GREEN = [15, 92, 74], LV = { high: [250, 200, 186], moderate: [252, 228, 176], low: [205, 236, 220] };
  const s = v => String(v == null ? "" : v).replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/[\u2013\u2014]/g, "-").replace(/\u00b7/g, "-").replace(/[^\x00-\xff]/g, "?");
  const kit = () => {
    const doc = new window.jspdf.jsPDF({ unit: "pt", format: "letter" }), o = { doc, y: 0, title: "", side: "" };
    o.F = (b, z, c) => doc.setFont("helvetica", b ? "bold" : "normal").setFontSize(z).setTextColor(...(c || INK));
    o.wrap = (t, w) => doc.splitTextToSize(s(t), w);
    o.head = cont => { doc.setFillColor(...GREEN).rect(0, 0, 612, cont ? 34 : 78, "F"); o.F(1, cont ? 10 : 21, [255, 255, 255]).text(o.wrap(o.title, 360)[0], L, cont ? 22 : 38); if (!cont) o.F(0, 10.5, [200, 225, 216]).text(o.wrap(o.sub, 420)[0] || "", L, 57); o.F(1, 10, [255, 255, 255]).text(s(o.side), R, cont ? 22 : 38, { align: "right" }); o.y = cont ? 56 : 104; if (o.stamp) { o.F(1, 8.5, [190, 74, 10]).text(s(o.stamp), L, o.y - 8); o.y += 10; } };
    o.room = h => { if (o.y + h > H - 50) { doc.addPage(); o.head(true); return true; } };
    o.h2 = t => { o.room(50); o.y += 20; o.F(1, 12.5, GREEN).text(s(t), L, o.y); o.y += 14; };
    o.para = (t, z = 10) => { o.F(0, z); o.wrap(t, W).forEach(l => { o.room(14); o.F(0, z).text(l, L, o.y); o.y += z + 4; }); };
    o.pairs = list => { const w = W / 2 - 10; list = list.filter(q => q[1]); for (let i = 0; i < list.length; i += 2) { const p = list.slice(i, i + 2); o.F(0, 10.5); const h = Math.max(...p.map(q => o.wrap(q[1], w).length)) * 14 + 16; o.room(h); p.forEach(([k, v], j) => { const x = L + j * (w + 20); o.F(0, 8.5, MUTE).text(s(k), x, o.y); o.F(0, 10.5).text(o.wrap(v, w), x, o.y + 13); }); o.y += h; } };
    o.sig = (p, x, y, k) => { doc.setDrawColor(10, 30, 90).setLineWidth(1).setLineCap("round"); String(p || "").split("M").filter(Boolean).forEach(st => { const q = st.split("L").map(v => v.trim().split(/\s+/).map(Number)); if (q.some(v => v.length !== 2 || v.some(isNaN))) return; for (let i = 1; i < q.length; i++) doc.line(x + q[i - 1][0] * k, y + q[i - 1][1] * k, x + q[i][0] * k, y + q[i][1] * k); }); };
    o.sigs = list => { for (let i = 0; i < list.length; i += 2) { o.room(62); list.slice(i, i + 2).forEach((g, j) => { const x = L + j * (W / 2 + 10); if (g.path) o.sig(g.path, x, o.y - 6, .36); else o.F(0, 10, [190, 74, 10]).text(s(g.why || "Not signed"), x, o.y + 22); doc.setDrawColor(...LINE).setLineWidth(.8).line(x, o.y + 33, x + W / 2 - 10, o.y + 33); o.F(1, 9.5).text(s(g.n), x, o.y + 45); o.F(0, 8, MUTE).text(s([g.role, g.at, g.via].filter(Boolean).join(", ")), x, o.y + 55); }); o.y += 68; } };
    o.done = () => { const n = doc.getNumberOfPages(); for (let i = 1; i <= n; i++) { doc.setPage(i); o.F(0, 8, MUTE).text("Field Hub", L, H - 24); doc.text(`Page ${i} of ${n}`, R, H - 24, { align: "right" }); } return doc; };
    return o;
  };
  window.sheetPDF = sheets => {
    const o = kit(), { doc } = o;
    sheets.forEach((d, n) => {
      if (n) doc.addPage(); Object.assign(o, { title: "Safety sheet", sub: d.job, side: d.date, stamp: d.stamp }); o.head();
      o.pairs([["Work today", d.work], ["Where", d.loc], ["Crew lead", d.chief], ["Truck", d.truck], ["Customer", d.cl], ["Project manager", d.pm], ["Site contact", d.contact], ["Check-in plan", d.checkin]]);
      o.y -= 10; o.h2("If something goes wrong"); o.pairs([["First aider", [d.fa, d.faNo].filter(Boolean).join(", ")], ["Nearest hospital", d.hosp], ["First aid kit", d.kit], ["Meeting spot", d.muster]]);
      o.h2("Hazards today"); o.para(d.haz.join(", ") || "None listed"); if (d.diff) o.para("Different today: " + d.diff);
      o.h2("Risks and controls"); const c = [124, 44, 268, 44], th = () => { let x = L; ["Risk", "Before", "What we're doing about it", "After"].forEach((t, i) => { o.F(0, 8.5, MUTE).text(t, x, o.y); x += c[i] + 14; }); o.y += 8; }; th();
      d.rows.forEach(r => { o.F(0, 10); const a = o.wrap(r.h, c[0]), b = o.wrap(r.c, c[2]), h = Math.max(a.length, b.length) * 13 + 12; if (o.room(h)) th(); doc.setDrawColor(...LINE).setLineWidth(.6).line(L, o.y, R, o.y); const score = (x, v) => { doc.setFillColor(...LV[window.SAFETY.level(v)]).roundedRect(x, o.y + 5, 26, 16, 4, 4, "F"); o.F(1, 10).text(String(v), x + 13, o.y + 16.5, { align: "center" }); }; o.F(1, 10).text(a, L, o.y + 16); score(L + 138, r.b); o.F(0, 10).text(b, L + 196, o.y + 16); score(L + 478, r.a); o.y += h; });
      if (d.stop) o.para("Still rated high. Who was called: " + d.stop);
      o.y += 8; o.para("PPE: " + d.ppe.join(", ") + (d.ppeW ? ". Everyone wearing it: " + d.ppeW : ""));
      if (d.office) o.para("From the office: " + d.office); if (d.rev) o.para("Revision " + d.rev + ": " + d.revWhy);
      d.talks.forEach((t, k) => { o.room(120); o.h2(`Toolbox talk${d.talks.length > 1 ? ` ${k + 1} of ${d.talks.length}` : ""}: ${t.t}`); if (t.by || t.at) { o.F(0, 9, MUTE).text(s([t.by && "Led by " + t.by, t.at].filter(Boolean).join(", ")), L, o.y); o.y += 15; } t.p.forEach(p => o.para("- " + p)); t.site.forEach(q => o.para(`At this site, ${q.h.charAt(0).toLowerCase() + q.h.slice(1)}: ${q.c}`)); if (t.notes) o.para("Crew comments: " + t.notes); if (t.sigs.length) { o.y += 8; o.sigs(t.sigs); } });
      if (d.acts && d.acts.length) { o.h2("Corrective actions"); d.acts.forEach(a => o.para(a)); }
      o.h2("Safety sheet signatures"); o.sigs(d.sigs);
      if (d.close) o.para(`End of day: ${d.close.inc === "No" ? "no incidents" : "incident reported"}, closed by ${d.close.n}.`);
    });
    return o.done();
  };
  window.recordPDF = d => {
    const o = kit(), { doc } = o; Object.assign(o, { title: d.title, sub: d.sub, side: "", stamp: d.stamp }); o.head();
    d.rows.forEach(r => { if (r.head) return o.h2(r.head); o.F(0, 10); const a = o.wrap(r.q, 190), b = o.wrap(r.a || "-", 310), h = Math.max(a.length, b.length) * 13 + 10; o.room(h); doc.setDrawColor(...LINE).setLineWidth(.6).line(L, o.y, R, o.y); o.F(0, 10, MUTE).text(a, L, o.y + 15); o.F(r.bad, 10, r.bad ? [190, 50, 35] : INK).text(b, L + 210, o.y + 15); o.y += h; });
    if (d.photos.length) { o.h2("Photos"); d.photos.forEach((p, i) => { const h = Math.min(330, 254 * p.h / p.w), w = h * p.w / p.h; if (i % 2 === 0) o.room(h + 8); doc.addImage(p.src, "JPEG", L + (i % 2) * 270, o.y, w, h); p.y = h; if (i % 2 || i === d.photos.length - 1) o.y += Math.max(h, i % 2 ? d.photos[i - 1].y : 0) + 8; }); }
    o.h2("Signatures"); o.sigs(d.sigs); if (d.acts.length) { o.h2("Corrective actions"); d.acts.forEach(a => o.para(a)); }
    return o.done();
  };
})();

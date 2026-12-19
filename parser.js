/* Field Schedule parser - reads the "Field Schedule" sheet of a schedule workbook (layout in README.md).
   Works in the browser (window.parseFieldSchedule) and in Node (module.exports).

   Output model:
   {
     dates:  ["2026-12-14", ...],
     people: [{id, n:name, i:initials, g:group, h:hiddenRow}],
     gear:   [{id, c:category, note, h}],
     blocks: [{id, n:name, tag, k:kind}]   kind: truck | office | off | other
     days:   { "2026-12-14": { p:{personId:text}, g:{gearId:text},
                               b:{blockId:{cl,jb,no,eq:[],pm,ld:[],cr:[],nt:[]}} } }
   }
*/
(function (root) {
  var FIELD = {
    "Client": "cl", "Job Name": "jb", "Job Number": "no", "Survey Equipment": "eq",
    "Project Manager": "pm", "Crew Lead": "ld", "Crew 1": "ld", "Crew 2": "cr",
    "Crew 3": "cr", "Crew 4": "cr", "Notes": "nt"
  };

  function iso(serial) {
    var d = new Date(Date.UTC(1899, 11, 30) + Math.round(serial) * 86400000);
    return d.toISOString().slice(0, 10);
  }
  function blank(s) { return s === "" || s === "1" || s === "0"; }
  function squash(t) { return t.replace(/\s+/g, ""); }
  // "SS / JF" -> {ini:["SS","JF"], rest:[]} ; long text goes to rest (it's a note)
  function splitIni(s) {
    var out = { ini: [], rest: [] };
    s.split(/[\/,&+;]/).forEach(function (t) {
      t = t.trim(); if (!t) return;
      var q = squash(t);
      if (/^[A-Za-z]{1,5}$/.test(q)) out.ini.push(q); else out.rest.push(t);
    });
    return out;
  }

  function parseFieldSchedule(XLSX, data, opts) {
    opts = opts || {};
    var sheetName = opts.sheet || "Field Schedule";
    var wb = XLSX.read(data, { type: opts.type || "array", sheets: [sheetName], cellStyles: true, dense: false });
    var ws = wb.Sheets[sheetName];
    if (!ws) throw new Error('No sheet named "' + sheetName + '" in this file');
    var R = XLSX.utils.decode_range(ws["!ref"]);
    var rowsMeta = ws["!rows"] || [];

    // horizontal merges in the day columns: copy the top-left value across
    var fill = {};
    (ws["!merges"] || []).forEach(function (m) {
      if (m.s.c < 3) return;
      var top = ws[XLSX.utils.encode_cell(m.s)];
      if (!top || top.v == null) return;
      for (var r = m.s.r; r <= m.e.r; r++)
        for (var c = m.s.c; c <= m.e.c; c++) fill[r + "," + c] = top.v;
    });
    function val(r, c) {
      var x = ws[XLSX.utils.encode_cell({ r: r, c: c })];
      if (x && x.v != null && x.v !== "") return x.v;
      var f = fill[r + "," + c];
      return f == null ? "" : f;
    }
    function txt(r, c) {
      var v = val(r, c);
      return typeof v === "string" ? v.replace(/\s+/g, " ").trim() : (v === "" ? "" : String(v));
    }
    function hidden(r) { return !!(rowsMeta[r] && rowsMeta[r].hidden); }

    var dateRow = -1, persRow = -1, crewsRow = -1;
    for (var r = R.s.r; r <= R.e.r; r++) {
      if (dateRow < 0 && txt(r, 2) === "Month/Day") dateRow = r;
      if (persRow < 0 && txt(r, 0) === "Personnel") persRow = r;
      if (crewsRow < 0 && txt(r, 0) === "Crews") crewsRow = r;
    }
    if (dateRow < 0 || persRow < 0) throw new Error("Could not find the Month/Day or Personnel rows");
    if (crewsRow < 0) crewsRow = R.e.r + 1;

    var cols = [], dates = [];
    for (var c = 3; c <= R.e.c; c++) {
      var v = val(dateRow, c);
      if (typeof v === "number" && v > 40000) {
        var d = iso(v);
        if (opts.from && d < opts.from) continue;
        if (opts.to && d > opts.to) continue;
        cols.push(c); dates.push(d);
      }
    }
    var days = {};
    dates.forEach(function (d) { days[d] = { p: {}, g: {}, b: {} }; });

    // People and equipment (between Personnel and Crews)
    var people = [], gear = [], mode = "people", group = "", cat = "";
    for (r = persRow + 1; r < crewsRow; r++) {
      var A = txt(r, 0), B = txt(r, 1), C = txt(r, 2);
      if (mode === "people" && A && !B && !C) { mode = "gear"; }
      if (mode === "people") {
        if (A) group = A;
        if (!B || !C) continue;
        var p = { id: "p" + (people.length + 1), n: B, i: squash(C), g: group, h: hidden(r) };
        people.push(p);
        cols.forEach(function (c, k) { var t = txt(r, c); if (!blank(t)) days[dates[k]].p[p.id] = t; });
      } else {
        if (A && !C) { cat = A; continue; }
        if (!C) continue;
        var g = { id: C, c: cat, note: B, h: hidden(r) };
        gear.push(g);
        cols.forEach(function (c, k) { var t = txt(r, c); if (!blank(t)) days[dates[k]].g[g.id] = t; });
      }
    }

    // Crew blocks (trucks, Office, Rental, TimeOFF ...)
    var blocks = [], cur = null;
    function kindOf(n) {
      if (/^office$/i.test(n)) return "office";
      if (/time ?off/i.test(n)) return "off";
      if (/^(personal|rental)$/i.test(n)) return "other";
      return "truck";
    }
    function newBlock(name, tag) {
      cur = { id: "b" + (blocks.length + 1), n: name, tag: tag || "", k: kindOf(name) };
      blocks.push(cur);
    }
    for (r = crewsRow + 1; r <= R.e.r; r++) {
      var A2 = txt(r, 0), B2 = txt(r, 1), C2 = txt(r, 2);
      var f = FIELD[B2];
      if (A2 && !f && (B2 === A2)) { newBlock(A2, C2); continue; }
      if (!f) continue;
      if (A2 && (!cur || cur.n !== A2)) newBlock(A2, "");
      if (!cur) continue;
      cols.forEach(function (c, k) {
        var t = txt(r, c);
        if (blank(t)) return;
        var day = days[dates[k]].b[cur.id] || (days[dates[k]].b[cur.id] = { eq: [], ld: [], cr: [], nt: [] });
        if (f === "cl" || f === "jb" || f === "no" || f === "pm") {
          if (!day[f]) day[f] = t;              // hidden duplicate Job Name rows are ignored
        } else if (f === "eq") {
          if (day.eq.indexOf(t) < 0) day.eq.push(t);
        } else if (f === "nt") {
          day.nt.push(t);
        } else {
          var s = splitIni(t);
          s.ini.forEach(function (x) { if (day[f].indexOf(x) < 0) day[f].push(x); });
          s.rest.forEach(function (x) { day.nt.push(x); });
        }
      });
    }
    // Multi-row notes like "Be back at office" + "for 3pm" read better joined
    dates.forEach(function (d) {
      Object.keys(days[d].b).forEach(function (id) {
        var x = days[d].b[id]; if (x.nt.length > 1) x.nt = [x.nt.join(" ")];
      });
    });

    return { v: 1, dates: dates, people: people, gear: gear, blocks: blocks, days: days };
  }

  root.parseFieldSchedule = parseFieldSchedule;
  if (typeof module !== "undefined") module.exports = parseFieldSchedule;
})(typeof window !== "undefined" ? window : globalThis);

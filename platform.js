// Everything the app needs from its host: sign-in, shared records, files and downloads.
// The app itself only calls window.claude.use(name), the same interface it was built on.
(() => {
  if (window.claude && window.claude.use) return;
  const cfg = window.FIELD_HUB || {}, live = !!(cfg.firebase && cfg.firebase.projectId), esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const load = src => new Promise((ok, no) => { if (window.firebase && window.firebase.fake) return ok(); const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = () => no(new Error("Couldn't load " + src)); document.head.appendChild(s); });
  let fs = null, auth = null, me = null, settle; const ready = new Promise(r => settle = r);

  // ---- downloads ----
  const downloads = { async save({ filename, data }) { const b = data instanceof Blob ? data : new Blob([data]), u = URL.createObjectURL(b), a = document.createElement("a"); a.href = u; a.download = filename; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); return { status: "saved" }; } };

  // ---- shared records ----
  const fail = e => { const c = String(e && e.code || "").replace("firestore/", ""); return { code: c === "permission-denied" || c === "invalid-argument" ? "invalid_argument" : c === "resource-exhausted" ? "quota_exceeded" : "unavailable", message: (e && e.message) || c }; };
  // Writes go through transactions so they either reach the server now or fail. The app keeps failed ones and retries,
  // which stops an old offline copy from landing on top of a sheet the crew has since signed.
  const write = async (ref, data, merge) => { if (navigator.onLine === false) throw { code: "unavailable", message: "offline" }; try { await fs.runTransaction(async t => { await t.get(ref); merge ? t.set(ref, data, { merge: true }) : t.set(ref, data); }); } catch (e) { throw fail(e); } };
  // Reads the saved copy and changes only part of it, so two people working on the same day keep each other's changes.
  const change = async (ref, fn) => { if (navigator.onLine === false) throw { code: "unavailable", message: "offline" }; try { await fs.runTransaction(async t => { const s = await t.get(ref); t.set(ref, fn(s && s.exists ? s.data() : null)); }); } catch (e) { throw fail(e); } };
  const docRef = path => { const r = fs.doc(path); return { id: r.id, path, get: () => r.get().catch(e => { throw fail(e); }), set: d => write(r, d, false), update: d => write(r, d, true), change: fn => change(r, fn), onSnapshot: (f, g) => r.onSnapshot(f, e => g && g(fail(e))) }; };
  const query = q => ({ where: (...a) => query(q.where(...a)), orderBy: (...a) => query(q.orderBy(...a)), limit: n => query(q.limit(n)), get: () => q.get().catch(e => { throw fail(e); }), onSnapshot: (f, g) => q.onSnapshot(f, e => g && g(fail(e))) });
  const db = { doc: docRef, collection: p => { const c = fs.collection(p); return { ...query(c), doc: id => docRef(p + "/" + (id || c.doc().id)), add: async d => { const r = docRef(p + "/" + c.doc().id); await r.set(d); return r; } }; } };

  // ---- photos and PDFs: kept in the same database, in pieces, behind the same access rules ----
  const PIECE = 700000, MAX = 10 * 1024 * 1024, urls = {};
  const assets = { async upload(blob, o) {
    const type = (o && o.type) || blob.type; if (!/^(image\/(jpeg|png|webp)|application\/pdf)$/.test(type)) throw { code: "unsupported_type", message: "Only photos and PDFs can be added" };
    if (blob.size > MAX) throw { code: "too_large", message: "That file is over 10 MB" };
    const id = fs.collection("files").doc().id, b = new Uint8Array(await blob.arrayBuffer()), n = Math.ceil(b.length / PIECE);
    for (let i = 0; i < n; i++) await write(fs.doc(`files/${id}/parts/${i}`), { b: firebase.firestore.Blob.fromUint8Array(b.slice(i * PIECE, (i + 1) * PIECE)) });
    await write(fs.doc("files/" + id), { type, n, size: b.length, by: me.uid, at: new Date().toISOString() });
    return { id, url: "/_blob/" + id, sizeBytes: b.length, contentType: type };
  } };
  const fileUrl = id => urls[id] = urls[id] || (async () => { const m = await fs.doc("files/" + id).get(); if (!m.exists) throw new Error("File not found"); const { type, n } = m.data(), ps = await Promise.all([...Array(n)].map((_, i) => fs.doc(`files/${id}/parts/${i}`).get())); return URL.createObjectURL(new Blob(ps.map(p => p.data().b.toUint8Array()), { type })); })().catch(e => { delete urls[id]; throw e; });
  window.fhFile = p => /^data:image\//.test(p) ? Promise.resolve(p) : fileUrl(p);
  const swap = () => { if (!fs || !me) return; document.querySelectorAll('[src^="/_blob/"],[href^="/_blob/"]').forEach(el => { const k = el.hasAttribute("src") ? "src" : "href", id = el.getAttribute(k).slice(7); el.setAttribute("data-file", id); el.removeAttribute(k); fileUrl(id).then(u => el.setAttribute(k, u)).catch(() => { el.title = "This file couldn't be loaded"; }); }); };
  new MutationObserver(swap).observe(document, { childList: true, subtree: true });

  // ---- sign-in ----
  const gate = (msg, btn) => { let g = document.getElementById("gate"); if (!g) { g = document.createElement("div"); g.id = "gate"; document.body.appendChild(g); }
    g.innerHTML = `<style>#gate{position:fixed;inset:0;z-index:100;overflow:auto;background:linear-gradient(180deg,rgba(11,14,16,.35),rgba(11,14,16,.92)),url(photo-site.jpg) 70% center/cover;color:#fff;display:flex;flex-direction:column;justify-content:flex-end;padding:32px max(24px,8vw) calc(48px + env(safe-area-inset-bottom))}#gate h1{font-size:clamp(40px,8vw,76px);line-height:1;letter-spacing:-.03em;margin:0 0 12px}#gate p{max-width:46ch;font-size:18px;margin:0 0 22px;color:#dae6ed}#gate button{border:0;border-radius:12px;min-height:52px;padding:12px 22px;font-weight:700;font-size:17px;margin:0 8px 10px 0;background:#fff;color:#0e1114}#gate .g2{background:rgba(255,255,255,.16);color:#fff}#gate .lg{height:clamp(46px,8vw,72px);width:auto;display:block;margin:0 0 14px}#gate .ft{margin-top:auto;padding-top:28px;font-size:13px;color:#c6d5de}</style><img class="lg" src="allsite-logo-white.png" alt="AllSite"><p role="status">${esc(msg)}</p><div>${btn || ""}</div><p class="ft">Created by Hark Ahluwalia, 2026/2027</p>`; return g; };
  const inBtn = `<button id="gIn">Sign in with ${cfg.signIn === "google" ? "Google" : "Microsoft"}</button><button class="g2" id="gDemo">Look at the demo</button>`;
  const showIn = msg => { const g = gate(msg || "Crew schedule, safety sheets and records.", inBtn); g.querySelector("#gDemo").onclick = () => { g.remove(); settle(false); }; g.querySelector("#gIn").onclick = async () => { try { let p; if (cfg.signIn === "google") p = new firebase.auth.GoogleAuthProvider(); else { p = new firebase.auth.OAuthProvider("microsoft.com"); p.setCustomParameters({ tenant: cfg.microsoftTenant, prompt: "select_account" }); } await auth.signInWithPopup(p); } catch (e) { if (!/popup-closed|cancelled/.test(e.code || "")) showIn("Sign-in didn't work: " + (e.message || e.code)); } }; };
  const signOut = async () => { try { await auth.signOut(); await fs.terminate(); await fs.clearPersistence(); } catch (e) {} ["fhd-local"].forEach(k => { try { localStorage.removeItem(k); } catch (e) {} }); location.reload(); };
  async function start() {
    if (cfg.signIn !== "google" && !cfg.microsoftTenant) { gate("Setup isn't finished: add microsoftTenant in config.js."); return; }
    for (const f of ["app", "auth", "firestore"]) await load(`vendor/firebase-${f}-compat.js`);
    firebase.initializeApp(cfg.firebase); auth = firebase.auth(); fs = firebase.firestore(); fs.settings({ ignoreUndefinedProperties: true, merge: true });
    try { await fs.enablePersistence({ synchronizeTabs: true }); } catch (e) {}
    auth.onAuthStateChanged(async u => {
      if (!u) { if (me) return; return showIn(); } if (me) return;
      gate("Opening..."); const email = String(u.email || "").toLowerCase();
      try { const s = await fs.doc("staff/" + email).get(); if (!s.exists) { const g = gate(`${email || "This account"} isn't on the staff list yet. Ask the office to add you.`, `<button id="gOut">Use another account</button>`); g.querySelector("#gOut").onclick = signOut; return; }
        me = { uid: u.uid, email, ...s.data() }; window.fhMe = me; document.getElementById("gate").remove(); settle(true); swap();
      } catch (e) { const g = gate("Couldn't reach the records. Check your signal and try again.", `<button id="gTry">Try again</button>`); g.querySelector("#gTry").onclick = () => location.reload(); }
    });
  }
  if (live) start().catch(e => gate("Couldn't start: " + e.message)); else settle(false);

  const office = () => !!me && me.role === "office";
  const user = { canEdit: async () => office(), can: async () => office(), id: async () => me ? me.uid : null };
  window.claude = { use: async n => { if (n === "downloads") return downloads; const on = await ready; if (!on) return null; return n === "db" ? db : n === "user" ? user : n === "assets" ? assets : null; } };

  // ---- account and staff list ----
  let staff = null, people = [], add = {}; document.addEventListener("input", e => { if (/^fh(Em|Pid|Role)$/.test(e.target.id)) add[e.target.id] = e.target.value; }); const row = s => `<div class="it"><div class="tx"><b>${esc((people.find(p => p.id === s.pid) || {}).n || "Not linked to the schedule")}</b><span>${esc(s.id)}</span></div><div class="rt">${s.role === "office" ? "Office" : "Field"}</div>${s.id === me.email ? "" : `<button class="x" data-fhrm="${esc(s.id)}" aria-label="Remove ${esc(s.id)}">&times;</button>`}</div>`;
  const draw = () => { const l = document.getElementById("fhList"); if (l && staff) l.innerHTML = staff.map(row).join(""); ["fhEm", "fhPid", "fhRole"].forEach(k => { const el = document.getElementById(k); if (el && add[k] && el !== document.activeElement) el.value = add[k]; }); };
  window.fhAccount = () => me ? `<div class="sh" style="margin-left:0">Signed in</div><div class="list"><div class="it"><div class="tx"><b>${esc(me.email)}</b><span>${office() ? "Office access" : "Field access"}</span></div><button class="mini" id="fhOut">Sign out</button></div></div>` : "";
  const watchStaff = () => { if (!staff && office()) { staff = []; fs.collection("staff").onSnapshot(q => { staff = q.docs.map(d => ({ id: d.id, ...d.data() })).sort((a, b) => a.id < b.id ? -1 : 1); draw(); dispatchEvent(new Event("fh-staff")); }, () => {}); } };
  // Sign-in access for one person on the schedule: the staff page uses this when the office adds or removes someone.
  window.fhAccess = {
    of: pid => { watchStaff(); return (staff || []).find(s => s.pid === pid) || null; },
    async set(pid, em, role) {
      if (!office()) throw new Error("you need office access"); if (navigator.onLine === false) throw new Error("no connection");
      const had = (await fs.collection("staff").where("pid", "==", pid).get()).docs.map(d => d.id), clash = role && em !== me.email ? await fs.doc("staff/" + em).get() : null;
      if (role && em === me.email) throw new Error("that email is your own"); if (clash && clash.exists && clash.data().pid && clash.data().pid !== pid) throw new Error("that email belongs to someone else on the list");
      if (role) await write(fs.doc("staff/" + em), { pid, role }); for (const id of had) if (id !== me.email && (!role || id !== em)) await fs.doc("staff/" + id).delete();
    }
  };
  window.fhStaff = ppl => { if (!office()) return ""; people = ppl; watchStaff(); setTimeout(draw, 0);
    return `<div class="sh" style="margin-left:0">Who can sign in</div><div class="list" id="fhList"></div><div class="setbox" style="max-width:620px"><b>Add someone</b><span class="fl">Work email</span><input class="fi" id="fhEm" type="email" autocomplete="off"><div class="frow"><div><span class="fl">Name on the schedule</span><select class="fi" id="fhPid"><option value="">Not on the schedule</option>${ppl.map(p => `<option value="${esc(p.id)}">${esc(p.n)}</option>`).join("")}</select></div><div><span class="fl">Access</span><select class="fi" id="fhRole"><option value="field">Field: fill out and sign</option><option value="office">Office: plan and manage</option></select></div></div><div style="height:8px"></div><button class="ghost" id="fhAdd">Add</button> <span id="fhMsg" role="status"></span></div>`; };
  document.addEventListener("click", async e => { const t = e.target.closest("button"); if (!t) return; const say = m => { const s = document.getElementById("fhMsg"); if (s) s.textContent = m; };
    if (t.id === "fhOut") signOut();
    else if (t.id === "fhAdd") { const em = document.getElementById("fhEm").value.trim().toLowerCase(); if (!/^[^\s\/@]+@[^\s\/@]+\.[^\s\/@]+$/.test(em)) return say("Enter a full email address"); if (em === me.email) return say("You can't change your own access"); try { await write(fs.doc("staff/" + em), { pid: document.getElementById("fhPid").value, role: document.getElementById("fhRole").value }); add = {}; document.getElementById("fhEm").value = ""; say("Added"); } catch (x) { say("Couldn't save: " + x.message); } }
    else if (t.dataset.fhrm) { if (t.dataset.sure) { try { await fs.doc("staff/" + t.dataset.fhrm).delete(); } catch (x) { say("Couldn't remove: " + x.message); } } else { t.dataset.sure = 1; t.style.width = "auto"; t.style.borderRadius = "12px"; t.style.padding = "0 10px"; t.textContent = "Remove?"; } } });

  if ("serviceWorker" in navigator && /^https:|localhost|127\.0\.0\.1/.test(location.origin)) addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
})();

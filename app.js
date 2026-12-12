/* =====================================================================
   Skillo, multi-page edition: the shared app.
   Every page loads this file, hands it its own screen name, and the app
   renders that screen inside the page's own HTML. Nothing here is a hash
   route: the browser loads a real .html file for every screen.
   ===================================================================== */

import { db, auth, authReady, collection, doc, getDoc, getDocs, setDoc, addDoc, updateDoc, query, where, serverTimestamp, writeBatch, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, updatePassword, reauthenticateWithCredential, EmailAuthProvider } from "./firebase.js";
import { T, NT, SEED, G, CATS } from "./data.js";
import { pick, starStr, dateStr, isUrl, tubeId, toEmail, handleOf, photoOk, smallPhoto, UN } from "./helpers.js";

// Which screen this page is. mountPage() sets it before the app starts.
let PAGE = "home";

// Work out the starting language: ?lang=ar in the URL, then localStorage, then English.
function startLang() {
  const fromSearch = new URLSearchParams(location.search).get("lang");
  return fromSearch || localStorage.getItem("lang") || "en";
}

/* ---------------------------------------------------------------------
   Methods, group 1: routing, the signed-in user, home, services,
   service details, sending a request, and the login / signup form.
   --------------------------------------------------------------------- */
const methodsA = {

  // ---- routing and boot ----

  // Read the route name and its query string from the hash (#/service?id=abc).
  readRoute() {
    this.route = PAGE;
    this.query = Object.fromEntries(new URLSearchParams(location.search));
    this.q = "";
    this.cat = "all";
    this.dbError = "";
    if (this.route === "login" || this.route === "signup") {
      this.lEmail = ""; this.lPass = ""; this.sName = ""; this.sPass = ""; this.sPass2 = "";
      this.photo = ""; this.authErr = {}; this.authMsg = ""; this.authBusy = false;
    }
  },

  // Set the page language and direction (Arabic flips the whole layout to RTL).
  applyDir() {
    document.documentElement.lang = this.lang;
    document.documentElement.dir = this.lang === "ar" ? "rtl" : "ltr";
  },

  // Decide whether this route is allowed: private screens need a login, login/signup are public.
  guard() {
    const u = this.user;
    const pub = this.route === "login" || this.route === "signup";
    if (!u && !pub && this.route !== "home") { location.replace("login.html"); return false; }
    if (u && pub) { location.replace(u.role === "admin" ? "admin.html" : "services.html"); return false; }
    return true;
  },

  // Fetch whatever data the current route needs.
  async load() {
    this.dbError = "";
    try {
      switch (this.route) {
        case "home": await this.loadHome(); break;
        case "services": await this.loadServices(); break;
        case "service": await this.loadService(); break;
        case "request": await this.loadRequest(); break;
        case "requests": await this.loadRequests(); break;
        case "top10": await this.loadTop10(); break;
        case "topup": this.loadTopup(); break;
        case "earnings": await this.loadEarnings(); break;
        case "courses": await this.loadCourses(); break;
        case "mycourses": await this.loadMyCourses(); break;
        case "offer": this.loadOffer(); break;
        case "profile": await this.loadProfile(); break;
        case "admin": await this.loadAdmin(); break;
        default: break;
      }
    } catch (e) {
      console.error(e);
      this.dbError = e.code || e.message;
    }
  },

  // Collect any points owed to this user, then reload the screen so the balance is fresh.
  async afterLoad() {
    if (!this.user) return;
    const n = await this.collectAll();
    if (n) await this.load();
  },

  // Go to the current route: guard it, load its data, then collect pending points.
  async go() {
    if (!this.guard()) return;
    this.applyDir();
    await this.load();
    await this.afterLoad();
  },

  // Wait for Firebase Auth, restore the cached profile, then render the current route.
  async start() {
    this.readRoute();
    await this.ready();
    await this.go();
  },

  // ---- the signed-in user ----

  // Wait for the Firebase session and make sure the cached profile matches it.
  async ready() {
    const au = await authReady;
    if (!au) { this.setMe(null); return; }
    const m = this.user;
    if (m && m.id === au.uid) return;
    try {
      const s = await getDoc(doc(db, "users", au.uid));
      if (s.exists() && s.data().status !== "suspended") {
        const u = { id: au.uid, ...s.data() };
        delete u.created;
        this.setMe(u);
      } else {
        await signOut(auth);
        this.setMe(null);
      }
    } catch (e) {
      await signOut(auth);
      this.setMe(null);
    }
  },

  // Keep the profile in memory and in localStorage so a reload starts signed in.
  setMe(u) {
    this.user = u || null;
    if (u) localStorage.setItem("user", JSON.stringify(u));
    else localStorage.removeItem("user");
  },

  // Re-read the profile from Firestore so points and earnings are up to date.
  async refresh() {
    const u = this.user;
    if (!u) return null;
    const s = await getDoc(doc(db, "users", u.id));
    if (s.exists()) {
      const n = { id: u.id, ...s.data() };
      delete n.pass;
      this.setMe(n);
      return n;
    }
    return u;
  },

  // Move every uncollected credit into the user's balance or earnings.
  async collectAll() {
    const u = this.user;
    if (!u) return 0;
    try {
      const s = await getDocs(query(collection(db, "credits"), where("toUid", "==", u.id), where("collected", "==", false)));
      for (const d of s.docs) {
        const c = d.data();
        const f = await getDoc(doc(db, "users", u.id));
        const bt = writeBatch(db);
        bt.update(doc(db, "users", u.id), { [c.field]: (f.data()[c.field] || 0) + c.amount, lastCollected: d.id });
        bt.update(d.ref, { collected: true });
        await bt.commit();
      }
      if (s.size) await this.refresh();
      return s.size;
    } catch (e) {
      console.error("collect", e);
      return 0;
    }
  },

  // Switch between Arabic and English and remember the choice.
  toggleLang() {
    this.lang = this.lang === "ar" ? "en" : "ar";
    localStorage.setItem("lang", this.lang);
    this.applyDir();
  },

  // Sign out of Firebase and go back to the login screen.
  async logout() {
    await signOut(auth);
    this.setMe(null);
    location.replace("login.html");
  },

  // ---- home ----

  // Load the three most requested services for the home screen.
  async loadHome() {
    if (!this.user) { this.popular = SEED.slice().sort((a, b) => b.count - a.count).slice(0, 3); return; }
    const all = await this.fetchServices();
    this.popular = all.slice().sort((a, b) => b.count - a.count).slice(0, 3);
  },

  // ---- services ----

  // Load every approved service for the services screen.
  async loadServices() {
    this.allServices = await this.fetchServices();
  },

  // Read approved services and fold the reviews into their rating and count.
  async fetchServices() {
    const [s, rv] = await Promise.all([getDocs(query(collection(db, "services"), where("status", "==", "approved"))), this.reviewsAll()]);
    return s.docs.map(d => {
      const x = { id: d.id, ...d.data() };
      const r = rv.filter(v => v.kind === "service" && v.targetId === x.id);
      if (r.length) {
        const n = x.count + r.length;
        x.rating = Math.round(((x.rating * x.count + r.reduce((a, v) => a + v.rating, 0)) / n) * 10) / 10;
        x.count = n;
      }
      return x;
    });
  },

  // Read every review in one go; both services and courses use them.
  async reviewsAll() {
    const s = await getDocs(collection(db, "reviews"));
    return s.docs.map(d => ({ id: d.id, ...d.data() }));
  },

  // ---- service details ----

  // Load one service with its reviews and the rating shown to the buyer.
  async loadService() {
    this.svc = null;
    this.svcReviews = [];
    const id = this.query.id;
    if (!id) return;
    const d = await getDoc(doc(db, "services", id));
    if (!d.exists()) return;
    const rv = await getDocs(query(collection(db, "reviews"), where("targetId", "==", id)));
    const R = rv.docs.map(x => ({ id: x.id, ...x.data() })).filter(v => v.kind === "service").sort((a, b) => (b.created?.seconds || 0) - (a.created?.seconds || 0));
    const s = { id: d.id, ...d.data() };
    this.svc = s;
    this.svcReviews = R;
    const n = s.count + R.length;
    this.svcCount = n;
    this.svcAvg = n ? Math.round(((s.rating * s.count + R.reduce((a, v) => a + v.rating, 0)) / n) * 10) / 10 : s.rating;
  },

  // ---- request a service ----

  // Load the service being requested and check the buyer is allowed to request it.
  async loadRequest() {
    this.reqSvc = null;
    this.reqBlocked = "";
    this.reqErr = {};
    this.reqOk = "";
    this.reqMsg = "";
    this.reqBusy = false;
    const id = this.query.id;
    if (!id) return;
    const d = await getDoc(doc(db, "services", id));
    if (!d.exists()) return;
    const s = { id: d.id, ...d.data() };
    const u = await this.refresh();
    this.reqSvc = s;
    this.reqBlocked = !s.ownerUid ? "unavail" : (u && s.ownerUid === u.id ? "selfown" : "");
    if (!this.reqBlocked && u) this.reqName = u.name || "";
  },

  // Hold the points and create the request in one batch, so one cannot happen without the other.
  async sendRequest() {
    const s = this.reqSvc;
    const u = await this.refresh();
    this.reqErr = {};
    this.reqOk = "";
    this.reqMsg = "";
    const n = String(this.reqName).trim();
    const x = String(this.reqDetails).trim();
    if (n.length < 2) this.reqErr.name = this.t.e_name;
    if (x.length < 20) this.reqErr.det = this.t.e_det;
    if (Object.keys(this.reqErr).length) return;
    if ((u.balance || 0) < s.price) { this.reqErr.det = this.t.e_bal; return; }
    this.reqBusy = true;
    try {
      const bt = writeBatch(db);
      bt.update(doc(db, "users", u.id), { balance: (u.balance || 0) - s.price });
      bt.set(doc(collection(db, "requests")), { uid: u.id, sellerUid: s.ownerUid, serviceId: s.id, service: s.title, seller: s.seller, price: s.price, name: n, email: u.email, details: x, status: "pending", created: serverTimestamp() });
      await bt.commit();
      await this.refresh();
      this.reqBusy = false;
      this.reqOk = this.t.reqsent;
    } catch (er) {
      console.error(er);
      this.reqBusy = false;
      this.reqMsg = er.code || er.message;
    }
  },

  // ---- login and signup ----

  // Pick the profile photo on the signup form and shrink it before storing it.
  async onPhoto(ev) {
    const f = ev.target.files && ev.target.files[0];
    if (!f) return;
    try {
      this.photo = await smallPhoto(f);
      this.authErr.ph = "";
    } catch (x) {
      this.photo = "";
      this.authErr.ph = "Invalid image";
    }
  },

  // Validate the form, then sign up or sign in with email and password.
  async submitAuth() {
    const su = this.isSignup;
    this.authErr = {};
    this.authMsg = "";
    const raw = String(this.lEmail).trim().toLowerCase();
    const p = this.sPass;
    const e = toEmail(raw);
    if (su) {
      if (String(this.sName).trim().length < 2) this.authErr.name = this.t.e_name;
      if (!UN.test(raw)) this.authErr.email = this.t.e_user;
      if (p.length < 6) this.authErr.pass = this.t.e_pass;
      if (this.sPass2 !== p) this.authErr.pass2 = this.t.e_pass2;
    } else {
      if (raw.length < 1) this.authErr.email = this.t.e_user;
      if (p.length < 6) this.authErr.pass = this.t.e_pass;
    }
    if (Object.keys(this.authErr).length) return;
    this.authBusy = true;
    try {
      if (su) {
        let c;
        try {
          c = await createUserWithEmailAndPassword(auth, e, p);
        } catch (x) {
          this.authBusy = false;
          if (x.code === "auth/email-already-in-use") this.authErr.email = this.t.e_taken;
          else if (x.code === "auth/weak-password") this.authErr.pass = this.t.e_pass;
          else this.authErr.pass = this.t.e_bad;
          return;
        }
        const u = { name: String(this.sName).trim(), email: e, role: "student", balance: 0, earned: 0, status: "active" };
        if (this.photo) u.photo = this.photo;
        await setDoc(doc(db, "users", c.user.uid), { ...u, created: serverTimestamp() });
        this.setMe({ id: c.user.uid, ...u });
        this.authBusy = false;
        location.href = "services.html";
        return;
      }
      let c;
      try {
        c = await signInWithEmailAndPassword(auth, e, p);
      } catch (x) {
        this.authBusy = false;
        this.authErr.pass = this.t.e_bad;
        return;
      }
      const s = await getDoc(doc(db, "users", c.user.uid));
      if (!s.exists()) {
        await signOut(auth);
        this.authBusy = false;
        this.authErr.pass = this.t.e_bad;
        return;
      }
      if (s.data().status === "suspended") {
        await signOut(auth);
        this.authBusy = false;
        this.authErr.pass = this.t.e_susp;
        return;
      }
      const u = { id: c.user.uid, ...s.data() };
      delete u.created;
      this.setMe(u);
      this.authBusy = false;
      location.href = u.role === "admin" ? "admin.html" : "services.html";
    } catch (x) {
      console.error(x);
      this.authBusy = false;
      this.authMsg = x.code || x.message;
    }
  }
};

/* ---------------------------------------------------------------------
   Methods, group 2: requests, top 10, top up, earnings, courses,
   my courses, offer a service, profile, admin, plus the small helpers
   the template calls.
   --------------------------------------------------------------------- */
const methodsB = {

  // ---- helpers used by the template ----

  // Read one bilingual field in the current language.
  L(o) { return pick(o, this.lang); },

  // Turn a rating into stars for the tables and cards.
  stars(n) { return starStr(n); },

  // Format a timestamp as a date in the current language.
  fmt(d) { return dateStr(d, this.lang); },

  // Accept only https links inside a lesson.
  safeUrl(u) { return isUrl(u); },

  // Extract a YouTube id so a video lesson can be embedded.
  ytId(u) { return tubeId(u); },

  // Show a stored email as a username.
  unameOf(e) { return handleOf(e); },

  // Translate a category key, falling back to the raw key.
  catLabel(c) { return this.t[c] || c; },

  // Green badge for good states, red for bad ones, plain otherwise.
  badgeClass(s) {
    if (["approved", "transferred", "completed", "accepted", "delivered"].includes(s)) return "g";
    if (["rejected", "suspended", "declined", "cancelled"].includes(s)) return "r";
    return "";
  },

  // Sample cards have no database document, so they send a visitor to the login screen.
  cardHref(s) { return this.user ? "service.html?id=" + s.id : "login.html"; },

  // Highlight the nav link for the screen that is open.
  isOn(r) { return this.route === r || (r === "services" && this.route === "service"); },

  // ---- my requests ----

  // Load the requests I sent and the requests that came to me, with my reviews.
  async loadRequests() {
    const u = await this.refresh();
    if (!u) return;
    const [a, b] = await Promise.all([
      getDocs(query(collection(db, "requests"), where("uid", "==", u.id))),
      getDocs(query(collection(db, "requests"), where("sellerUid", "==", u.id)))
    ]);
    const mk = d => ({ id: d.id, ...d.data() });
    const srt = (x, y) => (y.created?.seconds || 0) - (x.created?.seconds || 0);
    this.mine = a.docs.map(mk).sort(srt);
    this.incoming = b.docs.map(mk).sort(srt);
    this.rated = {};
    this.rating = {};
    this.comment = {};
    for (const r of this.mine) { this.rating[r.id] = 5; this.comment[r.id] = ""; }
    for (const r of this.mine.filter(x => x.status === "completed")) {
      const g = await getDoc(doc(db, "reviews", "rq_" + r.id));
      if (g.exists()) this.rated[r.id] = g.data().rating;
    }
  },

  // Run one request action: accept, decline, deliver, confirm, cancel or rate.
  async doRequestAction(x, id) {
    const u = this.user;
    const r = [...this.mine, ...this.incoming].find(z => z.id === id);
    if (!r) return;
    const bt = writeBatch(db);
    const rr = doc(db, "requests", id);
    const cr = (cid, kind, to, field) => bt.set(doc(db, "credits", cid), { kind, toUid: to, fromUid: u.id, amount: r.price, field, ref: id, collected: false, created: serverTimestamp() });
    try {
      if (x === "cancel") { bt.update(rr, { status: "cancelled" }); cr("r_" + id, "refund", r.uid, "balance"); }
      if (x === "confirm") { bt.update(rr, { status: "completed" }); cr("s_" + id, "sale", r.sellerUid, "earned"); }
      if (x === "accept") bt.update(rr, { status: "accepted" });
      if (x === "deliver") bt.update(rr, { status: "delivered" });
      if (x === "decline") { bt.update(rr, { status: "declined" }); cr("r_" + id, "refund", r.uid, "balance"); }
      if (x === "rate") bt.set(doc(db, "reviews", "rq_" + id), { uid: u.id, name: u.name, kind: "service", targetId: r.serviceId, ref: id, rating: +this.rating[id], comment: String(this.comment[id] || "").trim().slice(0, 500), created: serverTimestamp() });
      await bt.commit();
      await this.collectAll();
      await this.loadRequests();
    } catch (e) {
      console.error(e);
      alert(e.code || e.message);
    }
  },

  // ---- top 10 ----

  // Rank the approved services by rating weighted by how many people used them.
  async loadTop10() {
    const all = await this.fetchServices();
    this.topTen = all.sort((a, b) => b.rating * Math.log(b.count + 1) - a.rating * Math.log(a.count + 1)).slice(0, 10);
  },

  // ---- top up ----

  // Start the top-up form with 200 points and Vodafone Cash.
  loadTopup() {
    this.pts = 200;
    this.method = "Vodafone Cash";
    this.receipt = "";
    this.topErr = "";
    this.topOk = "";
  },

  // Send a top-up request; the admin credits the points after checking the transfer.
  async submitTopup() {
    this.topErr = "";
    this.topOk = "";
    const r = String(this.receipt).trim();
    if (r.length < 3) { this.topErr = this.t.e_rec; return; }
    const u = this.user;
    try {
      await addDoc(collection(db, "topups"), { uid: u.id, name: u.name, points: this.pts, method: this.method, receipt: r, status: "pending", created: serverTimestamp() });
      this.topOk = this.t.topok;
    } catch (e) {
      console.error(e);
      this.topErr = e.code || e.message;
    }
  },

  // ---- earnings ----

  // Load the sales that were credited to me and my withdrawal requests.
  async loadEarnings() {
    const u = await this.refresh();
    if (!u) return;
    const [ws, cs] = await Promise.all([
      getDocs(query(collection(db, "withdrawals"), where("uid", "==", u.id))),
      getDocs(query(collection(db, "credits"), where("toUid", "==", u.id)))
    ]);
    this.withdrawals = ws.docs.map(d => ({ id: d.id, ...d.data() }));
    this.credits = cs.docs.map(d => ({ id: d.id, ...d.data() })).filter(c => c.field === "earned").sort((x, y) => (y.created?.seconds || 0) - (x.created?.seconds || 0));
    this.wdErr = "";
    this.wdOk = "";
  },

  // Take points out of earnings and record the withdrawal in the same batch.
  async submitWithdraw() {
    const u = await this.refresh();
    this.wdErr = "";
    this.wdOk = "";
    const p = Math.floor(+this.wdPoints);
    if (!(p >= 100 && p <= (u.earned || 0))) { this.wdErr = this.t.e_wd; return; }
    try {
      const bt = writeBatch(db);
      bt.update(doc(db, "users", u.id), { earned: (u.earned || 0) - p });
      bt.set(doc(collection(db, "withdrawals")), { uid: u.id, name: u.name, points: p, method: this.wdMethod, status: "pending", created: serverTimestamp() });
      await bt.commit();
      this.wdOk = this.t.wdok;
      await this.refresh();
      setTimeout(() => this.loadEarnings(), 1200);
    } catch (e) {
      console.error(e);
      this.wdErr = e.code || e.message;
    }
  },

  // ---- courses ----

  // Load the approved courses, and one course with its lessons when an id is in the route.
  async loadCourses() {
    this.course = null;
    this.lessons = [];
    this.owned = false;
    this.isPurchased = false;
    this.myReview = null;
    this.buyErr = "";
    this.buyBusy = false;
    this.revRating = 5;
    this.revComment = "";
    const u = this.user;
    const [s, rv] = await Promise.all([getDocs(query(collection(db, "courses"), where("status", "==", "approved"))), this.reviewsAll()]);
    this.courseList = s.docs.map(d => {
      const x = { id: d.id, ...d.data() };
      const r = rv.filter(v => v.kind === "course" && v.targetId === x.id);
      x.n = r.length;
      x.avg = r.length ? Math.round(r.reduce((a, v) => a + v.rating, 0) / r.length * 10) / 10 : 0;
      x.revs = r;
      return x;
    });
    const id = this.query.id;
    if (!id) return;
    let c = this.courseList.find(x => x.id === id);
    if (!c) {
      // A course that is not approved yet still opens for its owner, so "Open" works from My courses.
      const g = await getDoc(doc(db, "courses", id));
      if (g.exists() && g.data().ownerUid === u.id) {
        const x = { id: g.id, ...g.data(), n: 0, avg: 0, revs: [] };
        this.courseList = this.courseList.concat([x]);
        c = x;
      }
    }
    if (!c) return;
    this.course = c;
    const pg = await getDoc(doc(db, "purchases", u.id + "_" + id));
    this.isPurchased = pg.exists();
    this.owned = pg.exists() || c.ownerUid === u.id;
    if (this.owned) this.lessons = await this.lessonsOf(id);
    this.myReview = c.revs.find(r => r.uid === u.id) || null;
  },

  // Read one course's lessons in the order the author set.
  async lessonsOf(cid) {
    const s = await getDocs(collection(db, "courses", cid, "lessons"));
    return s.docs.map(d => ({ id: d.id, ...d.data() })).sort((a, b) => a.order - b.order);
  },

  // Buy a course: deduct the points, record the purchase and credit the author in one batch.
  async buyCourse() {
    const c = this.course;
    const u = this.user;
    const f = await this.refresh();
    this.buyErr = "";
    if ((f.balance || 0) < c.price) { this.buyErr = this.t.e_bal; return; }
    this.buyBusy = true;
    const pid = u.id + "_" + c.id;
    const bt = writeBatch(db);
    bt.update(doc(db, "users", u.id), { balance: (f.balance || 0) - c.price });
    bt.set(doc(db, "purchases", pid), { uid: u.id, courseId: c.id, course: c.title, price: c.price, created: serverTimestamp() });
    bt.set(doc(db, "credits", "p_" + pid), { kind: "course", toUid: c.ownerUid, fromUid: u.id, amount: c.price, field: "earned", ref: pid, collected: false, created: serverTimestamp() });
    try {
      await bt.commit();
      await this.refresh();
      await this.loadCourses();
    } catch (e) {
      console.error(e);
      this.buyBusy = false;
      this.buyErr = e.code || e.message;
    }
  },

  // Save my review for a course I bought.
  async submitCourseReview() {
    const u = this.user;
    const pid = u.id + "_" + this.query.id;
    try {
      await setDoc(doc(db, "reviews", "cp_" + pid), { uid: u.id, name: u.name, kind: "course", targetId: this.query.id, ref: pid, rating: +this.revRating, comment: String(this.revComment || "").trim().slice(0, 500), created: serverTimestamp() });
      await this.loadCourses();
    } catch (e) {
      console.error(e);
      alert(e.code || e.message);
    }
  },

  // ---- my courses ----

  // Load the courses I bought and the courses I created.
  async loadMyCourses() {
    const u = await this.refresh();
    if (!u) return;
    const [ps, cs] = await Promise.all([
      getDocs(query(collection(db, "purchases"), where("uid", "==", u.id))),
      getDocs(query(collection(db, "courses"), where("ownerUid", "==", u.id)))
    ]);
    const rows = await Promise.all(ps.docs.map(async d => {
      const g = await getDoc(doc(db, "courses", d.data().courseId));
      return g.exists() ? { id: g.id, ...g.data() } : null;
    }));
    this.bought = rows.filter(Boolean);
    this.created = cs.docs.map(d => ({ id: d.id, ...d.data() }));
    this.lessonForm = {};
  },

  // Open the inline "add a lesson" form under one of my courses.
  openLessonForm(cid) {
    this.lessonForm[cid] = { open: true, title: "", kind: "text", content: "", err: "" };
  },

  // Add one lesson to my course and keep its lesson count in step.
  async addLesson(c) {
    const f = this.lessonForm[c.id];
    const ti = String(f.title).trim();
    const co = String(f.content).trim();
    if (!ti || !co) { f.err = this.t.needl; return; }
    if (f.kind !== "text" && !isUrl(co)) { f.err = "https://..."; return; }
    f.err = "";
    try {
      const bt = writeBatch(db);
      bt.set(doc(collection(db, "courses", c.id, "lessons")), { title: ti, kind: f.kind, content: co, order: (c.lessonCount || 0) + 1 });
      bt.update(doc(db, "courses", c.id), { lessonCount: (c.lessonCount || 0) + 1 });
      await bt.commit();
      await this.loadMyCourses();
    } catch (e) {
      f.err = e.code || e.message;
    }
  },

  // ---- offer a service ----

  // Start the offer form empty, with one lesson row ready for a course.
  loadOffer() {
    this.kind = "service";
    this.oTitle = "";
    this.oCat = "lessons";
    this.oPrice = "";
    this.oDesc = "";
    this.oLessons = [{ title: "", kind: "text", content: "" }];
    this.oErr = {};
    this.oOk = "";
    this.oMsg = "";
    this.oBusy = false;
  },

  // Add another empty lesson row to a new course.
  addLessonRow() {
    if (this.oLessons.length < 20) this.oLessons.push({ title: "", kind: "text", content: "" });
  },

  // Validate the offer, then submit a service or a course for admin approval.
  async submitOffer() {
    const u = this.user;
    this.oErr = {};
    this.oOk = "";
    this.oMsg = "";
    const ti = String(this.oTitle).trim();
    const pr = Math.floor(+this.oPrice);
    const de = String(this.oDesc).trim();
    if (ti.length < 5) this.oErr.title = this.t.e_title;
    if (!(pr >= 1)) this.oErr.price = this.t.e_price;
    if (de.length < 20) this.oErr.desc = this.t.e_desc;
    if (Object.keys(this.oErr).length) return;
    this.oBusy = true;
    try {
      if (this.kind === "service") {
        await addDoc(collection(db, "services"), { kind: "service", label: ti.split(" ")[0].slice(0, 8), g: Math.floor(Math.random() * 6), cat: this.oCat, title: { en: ti, ar: ti }, seller: { en: u.name, ar: u.name }, price: pr, rating: 5, count: 0, desc: { en: de, ar: de }, ownerUid: u.id, status: "pending", created: serverTimestamp() });
        this.oBusy = false;
        this.oOk = this.t.ook;
        return;
      }
      const rows = this.oLessons.map(x => ({ title: String(x.title).trim(), kind: x.kind, content: String(x.content).trim() })).filter(x => x.title || x.content);
      const bad = !rows.length || rows.some(x => !x.title || !x.content || (x.kind !== "text" && !isUrl(x.content)));
      if (bad) {
        this.oErr.lessons = this.t.needl + " (https://...)";
        this.oBusy = false;
        return;
      }
      const cr = doc(collection(db, "courses"));
      const bt = writeBatch(db);
      bt.set(cr, { title: ti, desc: de, price: pr, ownerUid: u.id, ownerName: u.name, status: "pending", created: serverTimestamp(), lessonCount: rows.length });
      rows.forEach((x, i) => bt.set(doc(collection(db, "courses", cr.id, "lessons")), { ...x, order: i + 1 }));
      await bt.commit();
      this.oBusy = false;
      this.oOk = this.t.cok;
    } catch (e) {
      console.error(e);
      this.oBusy = false;
      this.oMsg = e.code || e.message;
    }
  },

  // ---- profile ----

  // Fill the profile form with my current name and photo.
  async loadProfile() {
    const u = await this.refresh();
    if (!u) return;
    this.pName = u.name || "";
    this.pPhoto = photoOk(u) ? u.photo : "";
    this.pErr = {};
    this.pMsg = "";
    this.curPass = "";
    this.newPass = "";
    this.passErr = "";
    this.passMsg = "";
    this.passBad = "";
  },

  // Pick a new profile photo and shrink it before saving.
  async onProfilePhoto(ev) {
    const f = ev.target.files && ev.target.files[0];
    if (!f) return;
    try {
      this.pPhoto = await smallPhoto(f);
      this.pErr.ph = "";
    } catch (x) {
      this.pErr.ph = "Invalid image";
    }
  },

  // Save my name and photo; the rules only let me change those two fields.
  async saveProfile() {
    const u = this.user;
    this.pErr = {};
    this.pMsg = "";
    const n = String(this.pName).trim();
    if (n.length < 2) { this.pErr.name = this.t.e_name; return; }
    try {
      const d = { name: n };
      if (this.pPhoto && this.pPhoto !== u.photo) d.photo = this.pPhoto;
      await updateDoc(doc(db, "users", u.id), d);
      await this.refresh();
      this.pMsg = this.t.saved;
    } catch (e) {
      console.error(e);
      this.pErr.name = e.code || e.message;
    }
  },

  // Change my password: re-authenticate with the current one first, then set the new one.
  async changePassword() {
    const u = this.user;
    const au = auth.currentUser;
    this.passErr = "";
    this.passMsg = "";
    this.passBad = "";
    if (this.newPass.length < 6) { this.passErr = this.t.e_pass; return; }
    try {
      await reauthenticateWithCredential(au, EmailAuthProvider.credential(u.email, this.curPass));
    } catch (e) {
      this.passBad = this.t.passbad;
      return;
    }
    try {
      await updatePassword(au, this.newPass);
      this.passMsg = this.t.passok;
    } catch (e) {
      this.passErr = e.code || e.message;
    }
  },

  // ---- admin ----

  // Load everything the admin dashboard shows.
  async loadAdmin() {
    const u = this.user;
    if (!u || u.role !== "admin") { location.replace("login.html"); return; }
    const [us, sv, rq, wd, tp, cv] = await Promise.all(["users", "services", "requests", "withdrawals", "topups", "courses"].map(c => getDocs(collection(db, c))));
    this.adUsers = us.docs.map(d => ({ id: d.id, ...d.data() }));
    this.adServices = sv.docs.map(d => ({ id: d.id, ...d.data() }));
    this.adRequestsCount = rq.size;
    this.adWithdrawals = wd.docs.map(d => ({ id: d.id, ...d.data() }));
    this.adTopups = tp.docs.map(d => ({ id: d.id, ...d.data() }));
    this.adCourses = cv.docs.map(d => ({ id: d.id, ...d.data() })).filter(c => c.status === "pending");
    this.adCirc = this.adUsers.reduce((a, x) => a + (x.balance || 0), 0);
  },

  // Run one admin action, then reload the dashboard.
  async adminAction(a, id) {
    try {
      if (a === "sv_ok") await updateDoc(doc(db, "services", id), { status: "approved" });
      if (a === "sv_no") await updateDoc(doc(db, "services", id), { status: "rejected" });
      if (a === "cv_ok") await updateDoc(doc(db, "courses", id), { status: "approved" });
      if (a === "cv_no") await updateDoc(doc(db, "courses", id), { status: "rejected" });
      if (a === "tp_ok") {
        const x = this.adTopups.find(z => z.id === id);
        const ux = this.adUsers.find(z => z.id === x.uid);
        const bt = writeBatch(db);
        bt.update(doc(db, "topups", id), { status: "approved" });
        bt.update(doc(db, "users", x.uid), { balance: (ux.balance || 0) + x.points });
        await bt.commit();
      }
      if (a === "tp_no") await updateDoc(doc(db, "topups", id), { status: "rejected" });
      if (a === "wd_ok") await updateDoc(doc(db, "withdrawals", id), { status: "transferred" });
      if (a === "wd_no") {
        const x = this.adWithdrawals.find(z => z.id === id);
        const ux = this.adUsers.find(z => z.id === x.uid);
        const bt = writeBatch(db);
        bt.update(doc(db, "withdrawals", id), { status: "rejected" });
        bt.update(doc(db, "users", x.uid), { earned: (ux.earned || 0) + x.points });
        await bt.commit();
      }
      if (a === "us") {
        const x = this.adUsers.find(z => z.id === id);
        await updateDoc(doc(db, "users", id), { status: x.status === "suspended" ? "active" : "suspended" });
      }
      await this.loadAdmin();
    } catch (e) {
      console.error(e);
      alert(e.code || e.message);
    }
  }
};

/* =====================================================================
   The shared state and the derived values every screen reads.
   ===================================================================== */

// All the state the screens read and write.
const coreData = () => ({
      lang: startLang(),
      user: JSON.parse(localStorage.getItem("user") || "null"),
      route: PAGE,
      query: {},
      dbError: "",
      G: G,

      allServices: [], popular: [], topTen: [], q: "", cat: "all",

      svc: null, svcReviews: [], svcAvg: 0, svcCount: 0,

      reqSvc: null, reqBlocked: "", reqName: "", reqDetails: "", reqErr: {}, reqOk: "", reqMsg: "", reqBusy: false,

      lEmail: "", lPass: "", sName: "", sPass: "", sPass2: "", photo: "", authErr: {}, authMsg: "", authBusy: false,

      mine: [], incoming: [], rating: {}, comment: {}, rated: {},

      pts: 200, method: "Vodafone Cash", receipt: "", topErr: "", topOk: "",

      credits: [], withdrawals: [], wdPoints: "", wdMethod: "Vodafone Cash", wdErr: "", wdOk: "",

      courseList: [], course: null, lessons: [], owned: false, isPurchased: false, myReview: null, revRating: 5, revComment: "", buyErr: "", buyBusy: false,

      bought: [], created: [], lessonForm: {},

      kind: "service", oTitle: "", oCat: "lessons", oPrice: "", oDesc: "", oLessons: [{ title: "", kind: "text", content: "" }], oErr: {}, oOk: "", oMsg: "", oBusy: false,

      pName: "", pPhoto: "", pErr: {}, pMsg: "", curPass: "", newPass: "", passErr: "", passMsg: "", passBad: "",

      adUsers: [], adServices: [], adRequestsCount: 0, adWithdrawals: [], adTopups: [], adCourses: [], adCirc: 0
});

const coreComputed = {
    // The string table for the current language: data.js strings plus the extra keys.
    t() {
      const b = T[this.lang], n = NT[this.lang];
      return { ...b, ...n, nav: { ...b.nav, ...n.nav } };
    },

    // True while the signup screen is open.
    isSignup() { return this.route === "signup"; },

    // The nav links the header shows for this visitor.
    navLinks() {
      const n = this.t.nav, u = this.user;
      const links = u ? [{ page: "services", href: "services.html", label: n.services }, { page: "courses", href: "courses.html", label: n.courses }, { page: "top10", href: "top10.html", label: n.top }] : [];
      if (u) links.push({ page: "requests", href: "requests.html", label: n.requests }, { page: "mycourses", href: "mycourses.html", label: n.mycourses }, { page: "offer", href: "offer.html", label: n.offer }, { page: "topup", href: "topup.html", label: n.topup }, { page: "earnings", href: "earnings.html", label: n.earn }, { page: "profile", href: "profile.html", label: n.profile });
      if (u && u.role === "admin") links.push({ page: "admin", href: "admin.html", label: n.admin });
      return links;
    },

    // The category chips on the services screen.
    cats() { return CATS; },

    // Services narrowed by the search box and the selected category.
    filteredServices() {
      const q = String(this.q).toLowerCase();
      return this.allServices.filter(s => (this.cat === "all" || s.cat === this.cat) && (pick(s.title, this.lang) + pick(s.seller, this.lang) + s.label + this.catLabel(s.cat)).toLowerCase().includes(q));
    },

    // Admin: services waiting for approval.
    adPendingServices() { return this.adServices.filter(s => s.status === "pending"); },

    // Admin: how many services are live.
    adActiveServices() { return this.adServices.filter(s => s.status === "approved").length; },

    // Admin: courses waiting for approval.
    adPendingCourses() { return this.adCourses; },

    // Admin: top-up requests waiting for a decision.
    adPendingTopups() { return this.adTopups.filter(x => x.status === "pending"); },

    // Admin: withdrawal requests waiting for a decision.
    adPendingWithdrawals() { return this.adWithdrawals.filter(x => x.status === "pending"); }
};

/* =====================================================================
   mountPage: the one function every .html file calls.
   page  - the screen name this file shows ("services", "courses", ...)
   extra - optional { data, computed, methods } a single page adds
   ===================================================================== */
const { createApp } = Vue;

export function mountPage(page, extra = {}) {
  PAGE = page;
  createApp({
    data() {
      return { ...coreData(), ...(extra.data ? extra.data() : {}) };
    },
    computed: { ...coreComputed, ...(extra.computed || {}) },
    methods: { ...methodsA, ...methodsB, ...(extra.methods || {}) },
    // Vue mounted hook: start the screen and the Firebase auth listener.
    mounted() { this.start(); }
  }).mount("#app");
}

/* ==========================================================
   ১) এখানে আপনার Firebase প্রজেক্টের কনফিগ বসান
   ========================================================== */
var firebaseConfig = {
  apiKey: "AIzaSyDbeUBfsD_YqnoUls_DODqethd2PjlbmSo",
  authDomain: "karz-hasanah-67a5f.firebaseapp.com",
  projectId: "karz-hasanah-67a5f",
  storageBucket: "karz-hasanah-67a5f.firebasestorage.app",
  messagingSenderId: "322680179735",
  appId: "1:322680179735:web:f85e5c63df4fa44673e052"
};
/* ========================================================== */

(function(){
"use strict";
var READY = firebaseConfig.apiKey.indexOf("YOUR_") !== 0;
var auth = null, db = null, TS = null, FDEL = null;
var $ = function(id){ return document.getElementById(id); };

/* =================== HELPERS =================== */
function esc(s){ return String(s == null ? "" : s).replace(/[&<>"'`]/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;","`":"&#96;"}[c]; }); }
var BND = "০১২৩৪৫৬৭৮৯";
function bnd(x){ return String(x).replace(/[0-9]/g, function(d){ return BND[d]; }).replace(/[&<>"'`]/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;","`":"&#96;"}[c]; }); }
/* a document id is printed into HTML attributes — ids containing markup characters are never accepted from the database */
function idOk(id){ return typeof id === "string" && id.length > 0 && id.length <= 200 && !/["'<>&`\\]/.test(id); }
var LANG = ls("kh-lang") === "en" ? "en" : "bn";
function isEN(){ return LANG === "en"; }
function T(bn, en){ return isEN() ? en : bn; }
function bnN(n){ return Number(n || 0).toLocaleString(isEN() ? "en-IN" : "bn-BD"); }
function enD(x){ return String(x).replace(/[০-৯]/g, function(c){ return BND.indexOf(c); }); }
function pubDate(s){ if(!s) return ""; if(!isEN()) return dLabel(s); var p = String(s).split("-"); var M = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"]; return (+p[2]) + " " + M[+p[1] - 1] + " " + p[0]; }
function num(n){ return bnd(Math.round(Number(n || 0)).toLocaleString("en-IN")); }
function tk(n){ return "৳ " + num(n); }
function pad(n){ return (n < 10 ? "0" : "") + n; }
function today(){ var d = new Date(); return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
function curYM(){ return today().slice(0, 7); }
function curY(){ return today().slice(0, 4); }
var MON = ["জানুয়ারি","ফেব্রুয়ারি","মার্চ","এপ্রিল","মে","জুন","জুলাই","আগস্ট","সেপ্টেম্বর","অক্টোবর","নভেম্বর","ডিসেম্বর"];
var MONS = ["জানু","ফেব্রু","মার্চ","এপ্রি","মে","জুন","জুলা","আগ","সেপ্টে","অক্টো","নভে","ডিসে"];
function ymLabel(ym){ if(!ym) return "—"; var p = String(ym).split("-"); return (MON[+p[1] - 1] || "") + " " + bnd(p[0]); }
function dLabel(s){ if(!s) return "—"; var p = String(s).split("-"); if(p.length < 3) return esc(s); return bnd(+p[2]) + " " + MON[+p[1] - 1] + ", " + bnd(p[0]); }
function tsDate(ts){ if(!ts) return ""; var d = ts.toDate ? ts.toDate() : new Date(ts); if(isNaN(d)) return ""; return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
function addMonths(ym, k){ var p = ym.split("-"), y = +p[0], m = +p[1] - 1 + k; y += Math.floor(m / 12); m = ((m % 12) + 12) % 12; return y + "-" + pad(m + 1); }
function monthsBetween(a, b){ var x = a.split("-"), y = b.split("-"); return (+y[0] - +x[0]) * 12 + (+y[1] - +x[1]) - ((+y[2] || 1) < (+x[2] || 1) ? 1 : 0); }
function lc(s){ return String(s || "").trim().toLowerCase(); }
function sum(a, f){ var t = 0; for(var i = 0; i < a.length; i++){ t += +(f ? f(a[i]) : a[i].amount) || 0; } return t; }
function p4(n){ return ("000" + n).slice(-4); }
function p3(n){ return ("00" + n).slice(-3); }
function okUrl(u){ return /^https?:\/\//i.test(String(u || "")); }
function okImg(u){ u = String(u || ""); return /^https:\/\//i.test(u) || (/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/=]+$/.test(u) && u.length < 400000); }
function rno(p, n){ return p + "-" + curY() + "-" + p4(n); }
var tT;
function toast(m){ var t = $("toast"); if(!t) return; try{ if(S.user && isEN() && /[ঀ-৿]/.test(m)) m = denText(String(m)); }catch(_){} t.textContent = m; t.classList.add("on"); clearTimeout(tT); tT = setTimeout(function(){ t.classList.remove("on"); }, 3800); }
function ERR(e){
  var m = {"auth/popup-closed-by-user":"Google লগইন বাতিল করা হয়েছে।","auth/cancelled-popup-request":"Google লগইন বাতিল করা হয়েছে।","auth/popup-blocked":"ব্রাউজার পপআপ ব্লক করেছে — পপআপ চালু করে আবার চেষ্টা করুন।","auth/operation-not-allowed":"Firebase-এ Google লগইন চালু করা হয়নি।","auth/unauthorized-domain":"এই ডোমেইন Firebase-এর Authorized domains-এ যোগ করা হয়নি।","auth/account-exists-with-different-credential":"এই ইমেইলে অন্য পদ্ধতিতে অ্যাকাউন্ট আছে — ইমেইল ও পাসওয়ার্ড দিয়ে লগইন করুন।","auth/invalid-credential":"ইমেইল বা পাসওয়ার্ড ভুল।","auth/wrong-password":"পাসওয়ার্ড ভুল।","auth/user-not-found":"এই ইমেইলে কোনো অ্যাকাউন্ট নেই।","auth/email-already-in-use":"এই ইমেইল আগে থেকেই নিবন্ধিত।","auth/weak-password":"পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।","auth/invalid-email":"ইমেইল সঠিক নয়।","auth/too-many-requests":"অনেকবার চেষ্টা হয়েছে, কিছুক্ষণ পর আবার চেষ্টা করুন।","permission-denied":"এই কাজের অনুমতি নেই।"};
  console.error(e);
  if(e && (e.code === "permission-denied" || /insufficient permissions/i.test(e.message || "")) && S.role === "admin" && lkMonths().length){ toast("অনুমতি নেই — সম্ভবত মাসটি লক করা আছে (সেটিংস → মাস লক)।"); return; }
  toast(m[e && e.code] || ("সমস্যা: " + ((e && e.message) || e)));
}
function ss(k, v){ try{ if(v === undefined) return sessionStorage.getItem(k); if(v === null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, v); }catch(_){ return null; } }
function ls(k, v){ try{ if(v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); }catch(_){ return null; } }

/* =================== STATE =================== */
var S = {
  user: null, profile: null, role: null, me: null, started: false, view: "dashboard", param: null, dirty: false,
  members: [], deposits: [], wds: [], loans: [], repays: [], expenses: [], invests: [], messages: [], users: [], mupd: [], bankAccs: [], bankTx: [],
  notices: [], board: [], gallery: [], galFull: {}, galA: "all", settings: {}, stats: {}, ready: {}, unsub: [], open: {},
  dark: ls("kh-dark") === "1", errs: {}, defYM: null, mf: "active", mq: "", lf: "running", dym: "", dtp: "all", ry: null, py: null
};
var DEF = {
  orgName: "Teacher's Welfare Karz Hasanah", orgBn: "টিচার্স ওয়েলফেয়ার করযে হাসানাহ", fyStart: 6, estd: "", orgSub: "সুদমুক্ত শিক্ষক কল্যাণ ও পারস্পরিক সহায়তা তহবিল", place: "Faridpur",
  address: "Heritage Public School", phone: "01795109477", email: "sa9ful@gmail.com", hours: "শনি – শুক্রবার, ২৪/৭", logo: "", prefix: "HPS-", monthly: 500, quota: 75, maxMonths: 24, maxAmount: 500000, loanX: 4, minMonths: 3, maxGuar: 2, opsFee: 0, joinFee: 0, idYears: 2, whatsapp: "",
  links: [], faq: "", terms: ""
};
DEF.logo = (function(){ var i = document.querySelector("#hdr .mark img"); return i ? i.getAttribute("src") : ""; })();
Array.prototype.forEach.call(document.querySelectorAll("img[data-logo]"), function(im){ if(DEF.logo) im.src = DEF.logo; });
function SET(k){ var v = S.settings[k]; return (v !== undefined && v !== null && v !== "") ? v : DEF[k]; }
var DT = {monthly: "মাসিক সঞ্চয়", onetime: "এককালীন জমা", donation: "অনুদান", ops: "ফান্ড পরিচালনা খরচ", join: "নতুন সদস্য ফি"};
function isOpsT(t){ return t === "ops" || t === "join" || t === "gift" || t === "sadaqah"; }
/* member ⇄ member fund transfers: a withdrawal from one member + a deposit to the other — money stays in the fund,
   so reports leave both sides out of "savings collected" / "withdrawals" (the fund balance is the same either way) */
function isXferD(d){ return d.type === "xfer" || d.type === "xferback"; }
function isXferW(w){ return !!w.ft; }
function allDeps(){ return S.deposits.concat(S.opsDeps || []); }
var LTYPES = ["চিকিৎসা ঋণ","শিক্ষা ঋণ","গৃহ মেরামত ঋণ","বিবাহ ঋণ","ক্ষুদ্র ব্যবসা ঋণ","জরুরি সহায়তা ঋণ","অন্যান্য"];
var METHODS = ["নগদ (Cash)","বিকাশ","নগদ (Nagad)","রকেট","ব্যাংক ট্রান্সফার"];
var ECATS = ["অফিস খরচ","প্রিন্টিং ও স্টেশনারি","যাতায়াত","আপ্যায়ন","ব্যাংক চার্জ","ওয়েবসাইট ও প্রযুক্তি","অন্যান্য"];
var DEF_FAQ = [
  ["করযে হাসানাহ ঋণে কি কোনো সুদ বা সার্ভিস চার্জ আছে?","না। যত টাকা ঋণ নেবেন, ঠিক তত টাকাই কিস্তিতে ফেরত দেবেন। কোনো সুদ, মুনাফা বা অতিরিক্ত চার্জ নেই।"],
  ["কে সদস্য হতে পারবেন?","সংশ্লিষ্ট প্রতিষ্ঠানের শিক্ষক-শিক্ষিকারা কমিটির কাছে সদস্য ফরম জমা দিয়ে অনুমোদন সাপেক্ষে সদস্য হতে পারবেন।"],
  ["ঋণ অনুমোদনে কত সময় লাগে?","সাধারণত কমিটির পরবর্তী সভায় সিদ্ধান্ত হয়। জরুরি চিকিৎসা ঋণ অগ্রাধিকার পায়। অবস্থা পোর্টালেই দেখা যাবে।"],
  ["কিস্তি দিতে দেরি হলে কি জরিমানা হবে?","সুদ বা আর্থিক জরিমানা নেওয়া হয় না। তবে নিয়মিত কিস্তি না দিলে ভবিষ্যৎ ঋণের যোগ্যতা স্থগিত হতে পারে।"],
  ["আমার সঞ্চয়ের হিসাব কীভাবে দেখব?","লগইন করে ‘আমার প্রোফাইল’-এ সঞ্চয়, করয, কিস্তি ও সব রসিদ দেখতে পারবেন।"]
];
var DEF_TERMS = [
  "করযে হাসানাহ সম্পূর্ণ সুদমুক্ত; গৃহীত অর্থের অতিরিক্ত কোনো টাকা ফেরত নেওয়া হবে না।",
  "শুধুমাত্র সক্রিয় ও নিয়মিত মাসিক সঞ্চয়কারী সদস্য করযের জন্য আবেদন করতে পারবেন।",
  "আবেদনের পূর্বে কমপক্ষে নির্ধারিত মাস নিয়মিত মাসিক সঞ্চয় জমা থাকতে হবে।",
  "একজন সদস্যের একই সময়ে একাধিক চলমান করয থাকবে না।",
  "প্রতিটি আবেদনে একজন সক্রিয় সদস্যকে জামিনদার হিসেবে থাকতে হবে।",
  "তহবিলের নগদ স্থিতির নির্ধারিত অংশের (করযযোগ্য কোটা) বেশি করয বিতরণ করা হবে না।",
  "করযের অর্থ কেবল হালাল ও প্রকৃত প্রয়োজনে ব্যবহার করতে হবে।",
  "নির্ধারিত সমান মাসিক কিস্তিতে নির্দিষ্ট মেয়াদের মধ্যে করয পরিশোধ করতে হবে।",
  "অগ্রিম বা একসাথে সম্পূর্ণ করয পরিশোধ করা যাবে।",
  "পরপর কিস্তি বকেয়া রাখলে ভবিষ্যৎ করয পাওয়ার যোগ্যতা স্থগিত হতে পারে।",
  "জরুরি চিকিৎসা ও দুর্যোগজনিত আবেদন অগ্রাধিকার পাবে।",
  "পরিচালনা কমিটির সিদ্ধান্তই চূড়ান্ত বলে গণ্য হবে।"
];
function faqList(){ var t = SET("faq"); if(!t) return DEF_FAQ; return t.split("\n").map(function(l){ var p = l.split("||"); return [p[0].trim(), (p[1] || "").trim()]; }).filter(function(x){ return x[0]; }); }
function termsList(){ var t = SET("terms"); if(!t) return policyShort(); return t.split("\n").map(function(l){ return l.trim(); }).filter(Boolean); }

var MFORM = [
  ["ব্যক্তিগত তথ্য", "fa-regular fa-user", [["name","নাম (বাংলা) *","text",1],["nameEn","নাম (ইংরেজি)","text"],["father","পিতার নাম","text"],["mother","মাতার নাম","text"],["spouse","স্বামী / স্ত্রীর নাম","text"],["dob","জন্ম তারিখ","date"],["gender","লিঙ্গ","sel:পুরুষ|মহিলা"],["blood","রক্তের গ্রুপ","sel:A+|A-|B+|B-|AB+|AB-|O+|O-"],["nid","NID নম্বর","text"],["phone","মোবাইল","tel"],["phone2","বিকল্প মোবাইল","tel"],["email","ইমেইল (লগইনের জন্য)","email"]]],
  ["ঠিকানা", "fa-solid fa-location-dot", [["address","বর্তমান ঠিকানা","area"],["permAddress","স্থায়ী ঠিকানা","area"]]],
  ["পেশাগত তথ্য", "fa-solid fa-briefcase", [["school","প্রতিষ্ঠান","text"],["designation","পদবি","text"],["jobJoin","চাকরিতে যোগদান","date"],["edu","শিক্ষাগত যোগ্যতা","text"]]],
  ["নমিনির তথ্য", "fa-solid fa-user-shield", [["nominee","নমিনির নাম","text"],["nomineeRel","সম্পর্ক","text"],["nomineeNid","নমিনির NID","text"],["nomineePhone","নমিনির মোবাইল","tel"]]],
  ["সদস্যপদ ও পেমেন্ট", "fa-regular fa-id-card", [["joinDate","সদস্যপদে যোগদান *","date",1],["monthly","মাসিক কিস্তি (৳) *","number",1],["introducer","পরিচয়দানকারী সদস্য","text"],["note","মন্তব্য","area"]]],
  ["ব্যাংক হিসাবের তথ্য", "fa-solid fa-building-columns", [["bankName","ব্যাংকের নাম","text"],["bankBranch","শাখার নাম","text"],["bankAccName","হিসাবধারীর নাম","text"],["bankAccNo","ব্যাংক হিসাব নম্বর","text"],["bankAccType","হিসাবের ধরন","sel:সঞ্চয়ী (Savings)|চলতি (Current)|অন্যান্য"],["bankRouting","রাউটিং নম্বর","text"]]],
  ["মোবাইল ব্যাংকিং", "fa-solid fa-mobile-screen-button", [["bkash","বিকাশ নম্বর","tel"],["nagad","নগদ নম্বর","tel"],["rocket","রকেট নম্বর","tel"],["upay","উপায় নম্বর","tel"],["mfs","অন্যান্য মোবাইল ব্যাংকিং নম্বর","tel"],["mfsPref","পছন্দের পেমেন্ট মাধ্যম","sel:ব্যাংক|বিকাশ|নগদ|রকেট|উপায়|নগদ টাকা (Cash)"]]]
];
var MF_OPT = {bankName:1, bankBranch:1, bankAccName:1, bankAccNo:1, bankAccType:1, bankRouting:1, bkash:1, nagad:1, rocket:1, upay:1, mfs:1, mfsPref:1};
function mformKeys(){ var k = []; MFORM.forEach(function(s){ s[2].forEach(function(f){ k.push(f[0]); }); }); return k; }
function completeness(m){ var all = 0, got = 0; MFORM.forEach(function(s){ s[2].forEach(function(f){ if(f[0] === "note" || MF_OPT[f[0]]) return; all++; if(String(m[f[0]] == null ? "" : m[f[0]]).trim()) got++; }); }); if(okImg(m.photo)){ got++; } all++; return Math.round(got * 100 / all); }

/* =================== CALCULATIONS (automation) =================== */
function isOut(l){ return l.status === "running" || l.status === "closed"; }
function fyS(){ return Math.min(12, Math.max(1, +SET("fyStart") || 1)); }
function fyOf(d){ d = String(d || ""); var y = +d.slice(0, 4), m = +d.slice(5, 7) || 1; return m >= fyS() ? y : y - 1; }
function fyLabel(y){ y = +y; return fyS() === 1 ? bnd(y) : bnd(y) + "-" + bnd(y + 1); }
function fyStartYM(y){ return y + "-" + pad(fyS()); }
function inFY(d, y){ if(!y || y === "all") return true; return !!d && fyOf(d) === +y; }
var FY_FROM = 2024, FY_TO = 2050;
function fyList(){ var a = []; for(var y = FY_FROM; y <= FY_TO; y++) a.push(y); var c = fyOf(today()); if(c < FY_FROM || c > FY_TO) a.push(c); return a; }
function period(fy){
  var f = function(d){ return inFY(d, fy); }, deps = S.deposits.filter(function(d){ return !isXferD(d) && f(d.date); }), ex = S.expenses.filter(function(x){ return f(x.date); });
  var od = (S.opsDeps || []).filter(function(d){ return f(d.date); });
  return {dep: sum(deps), depN: deps.length, ops: sum(od), opsN: od.length, disb: disbIn(f), rep: sum(S.repays.filter(function(r){ return f(r.date); })), exp: sum(ex), expN: ex.length};
}
function dueList(fy, ym){
  var start = fyStartYM(fy), by = {}, res = [];
  S.deposits.forEach(function(d){ if(d.type === "monthly") (by[d.memberRef] = by[d.memberRef] || []).push(d); });
  S.members.forEach(function(m){
    if(m.status !== "active") return;
    var j = String(m.joinDate || "0000-00").slice(0, 7), from = j > start ? j : start, un = [], got = 0, due = 0, I = monInfo(by[m.id]), fee = monFee(m), guard = 0;
    for(var x = from; x <= ym && guard < 240; x = addMonths(x, 1), guard++){ got += I.paid[x] || 0; if(!monFull(I, x)){ un.push(x); due += monLeft(I, x, fee); } }
    if(un.length) res.push({m: m, un: un, paid: got, due: due});
  });
  return res.sort(function(a, b){ return byMid(a.m, b.m); });
}
function waPhone(p){ p = String(p || "").replace(/[০-৯]/g, function(c){ return BND.indexOf(c); }).replace(/\D/g, ""); if(/^880\d{10}$/.test(p)) return p; if(/^0\d{10}$/.test(p)) return "88" + p; if(/^1\d{9}$/.test(p)) return "880" + p; return ""; }
function waMsg(x){ return "আসসালামু আলাইকুম, " + x.m.name + "।\n" + SET("orgBn") + " — আপনার " + x.un.map(ymLabel).join(", ") + " মাসের মাসিক চাঁদা মোট " + tk(x.due) + " বকেয়া আছে। অনুগ্রহ করে দ্রুত পরিশোধ করুন।\nজাযাকাল্লাহ খাইরান।\n— কোষাধ্যক্ষ"; }
function waLink(x){ var ph = waPhone(x.m.phone); return ph ? "https://wa.me/" + ph + "?text=" + encodeURIComponent(waMsg(x)) : ""; }
function btnGroup(a, b, c){ return '<div class="bg3"><button data-act="' + a + '" type="button"><i class="fa-solid fa-print"></i> প্রিন্ট</button><button data-act="' + b + '" type="button"><i class="fa-regular fa-file-pdf"></i> PDF</button><button data-act="' + c + '" type="button"><i class="fa-regular fa-file-excel"></i> Excel</button></div>'; }
function byMid(a, b){ return String(a.memberId || "").localeCompare(String(b.memberId || ""), undefined, {numeric: true}); }
function byDateDesc(a, b){ return String(b.date || "").localeCompare(String(a.date || "")) || (((b.createdAt && b.createdAt.seconds) || 0) - ((a.createdAt && a.createdAt.seconds) || 0)); }
function memById(id){ if(!id) return null; for(var i = 0; i < S.members.length; i++){ if(S.members[i].id === id) return S.members[i]; } return (S.me && S.me.id === id) ? S.me : null; }
function totals(){
  var dep = sum(S.deposits), ops = sum(S.opsDeps || []), disb = sum(S.loans.filter(isOut)), rep = sum(S.repays), exp = sum(S.expenses);
  var invOut = sum(S.invests), invRet = sum(S.invests.filter(function(i){ return i.status === "closed"; }), function(i){ return i.returnAmount; });
  var wd = sum(S.wds), bp = bankSum("profit"), bc = bankSum("charge"), bal = dep + ops + rep + invRet + bp - disb - exp - invOut - wd - bc, due = disb - rep, yr = curY(), opsBal = ops - exp, kbal = bal - Math.max(0, opsBal);
  var running = S.loans.filter(function(l){ return l.status === "running"; }), br = {};
  running.forEach(function(l){ br[l.memberRef] = 1; });
  return {
    xfer: sum(S.deposits.filter(isXferD)), xferW: sum(S.wds.filter(isXferW)),
    dep: dep, ops: ops, opsBal: opsBal, kbal: kbal, wd: wd, bp: bp, bc: bc, disb: disb, rep: rep, exp: exp, invOut: invOut, invRet: invRet, bal: bal, due: due,
    quota: Math.max(0, Math.round(kbal * SET("quota") / 100)),
    yearDep: sum(S.deposits.filter(function(d){ return !isXferD(d) && String(d.date || "").slice(0, 4) === yr; })),
    active: S.members.filter(function(m){ return m.status === "active"; }).length,
    term: S.members.filter(function(m){ return m.status === "terminated"; }).length,
    total: S.members.length, borrowers: Object.keys(br).length, running: running.length, lent: sum(running),
    pending: S.loans.filter(function(l){ return l.status === "pending"; }).length,
    invRunning: sum(S.invests.filter(function(i){ return i.status !== "closed"; }))
  };
}
function memberCalc(id){
  var deps = S.deposits.filter(function(d){ return d.memberRef === id; });
  var loans = S.loans.filter(function(l){ return l.memberRef === id; });
  var reps = S.repays.filter(function(r){ return r.memberRef === id; });
  var wds = S.wds.filter(function(w){ return w.memberRef === id; }), opsList = (S.opsDeps || []).filter(function(d){ return d.memberRef === id; });
  var out = loans.filter(isOut), lt = sum(out), rp = sum(reps), dp = sum(deps), wd = sum(wds);
  return {deps: deps, opsList: opsList, ops: sum(opsList.filter(function(d){ return d.type === "ops"; })), join: sum(opsList.filter(function(d){ return d.type === "join"; })), wds: wds, loans: loans, reps: reps, dep: dp, wd: wd, bal: dp - wd, loan: lt, repaid: rp, due: lt - rp,
    onetime: sum(deps.filter(function(d){ return d.type !== "monthly"; })),
    running: loans.filter(function(l){ return l.status === "running"; }),
    monthlyCount: deps.filter(function(d){ return d.type === "monthly"; }).length};
}
/* installment plan: segs = [{at: months elapsed when this rate starts, inst: monthly amount}] — a top-up adds a new segment */
function lSegs(l){ return (l.segs && l.segs.length) ? l.segs : [{at: 0, inst: +l.installment || Math.ceil((+l.amount || 0) / (l.months || 1))}]; }
function instAt(l, i){ var v = 0; lSegs(l).forEach(function(x){ if(i > (+x.at || 0) || !v) v = +x.inst || 0; }); return v; }
function cumAt(l, n){ var amt = +l.amount || 0, mo = +l.months || 1, c = 0; for(var i = 1; i <= Math.min(n, mo); i++){ c = i === mo ? amt : Math.min(amt, c + instAt(l, i)); } return c; }
function loanStart(l){ return String(l.disbursedOn || l.date || today()).slice(0, 7); }
function topSum(l){ return sum(l.topups || []); }
/* disbursement events — original amount on its date + every top-up on its own date */
function lEvents(l){ if(!isOut(l)) return []; var ev = [{d: l.disbursedOn || l.date, a: (+l.amount || 0) - topSum(l), no: l.receiptNo, l: l, top: false}];
  (l.topups || []).forEach(function(x){ ev.push({d: x.date, a: +x.amount || 0, no: x.no || l.receiptNo, l: l, top: true}); }); return ev; }
function disbEv(list){ var o = []; (list || S.loans).forEach(function(l){ o = o.concat(lEvents(l)); }); return o; }
function disbIn(test, list){ return sum(disbEv(list).filter(function(e){ return test(e.d); }), function(e){ return e.a; }); }
function loanInfo(l){
  var paid = +l.paid || 0, amt = +l.amount || 0, mo = +l.months || 1, due = Math.max(0, amt - paid);
  var el = l.disbursedOn ? Math.min(mo, Math.max(0, monthsBetween(l.disbursedOn, today()))) : 0, inst = instAt(l, Math.min(mo, el + 1));
  var expected = cumAt(l, el), overdue = l.status === "running" ? Math.max(0, expected - paid) : 0;
  var pct = amt ? Math.min(100, Math.round(paid * 100 / amt)) : 0, nextYM = null;
  if(l.disbursedOn && l.status === "running"){ for(var n = 1; n <= mo; n++){ if(cumAt(l, n) > paid){ nextYM = addMonths(loanStart(l), n); break; } } }
  return {paid: paid, due: due, inst: inst, overdue: overdue, pct: pct, nextYM: nextYM};
}
function loanSchedule(l){
  var I = loanInfo(l), rows = [], start = loanStart(l), prev = 0;
  for(var i = 1; i <= l.months; i++){ var c = cumAt(l, i); rows.push({n: i, ym: addMonths(start, i), amt: c - prev, paid: I.paid >= c}); prev = c; }
  return rows;
}
/* monthly savings per month: a month counts as paid only when the full fee (saved on the receipt when it was taken) is in.
   Older receipts carry no fee — any amount in such a month still counts as paid, so past records never turn into false dues. */
function monInfo(deps){
  var I = {paid: {}, fee: {}};
  (deps || []).forEach(function(d){ if(d.type !== "monthly" || !d.month) return; I.paid[d.month] = (I.paid[d.month] || 0) + (+d.amount || 0); if(+d.fee > (I.fee[d.month] || 0)) I.fee[d.month] = +d.fee; });
  return I;
}
function monFull(I, ym){ var p = I.paid[ym] || 0, f = I.fee[ym] || 0; return p > 0 && (!f || p >= f); }
function monLeft(I, ym, cur){ var p = I.paid[ym] || 0, f = I.fee[ym] || 0; return p > 0 ? (f ? Math.max(0, f - p) : 0) : (+cur || 0); }
function monFee(m){ return +(m && m.monthly) || +SET("monthly") || 0; }
function defaulters(ym){
  var by = {};
  S.deposits.forEach(function(d){ if(d.type === "monthly" && d.month === ym) (by[d.memberRef] = by[d.memberRef] || []).push(d); });
  return S.members.filter(function(m){ return m.status === "active" && !monFull(monInfo(by[m.id]), ym) && String(m.joinDate || "0000-00").slice(0, 7) <= ym; });
}
function yearData(y){
  var rows = [];
  function inM(s, ym){ return String(s || "").slice(0, 7) === ym; }
  for(var m = 0; m < 12; m++){
    var ym = addMonths(fyStartYM(y), m);
    var r = {ym: ym,
      dep: sum(S.deposits.filter(function(d){ return !isXferD(d) && inM(d.date, ym); })),
      rep: sum(S.repays.filter(function(x){ return inM(x.date, ym); })),
      disb: disbIn(function(d){ return inM(d, ym); }),
      exp: sum(S.expenses.filter(function(x){ return inM(x.date, ym); })),
      inv: sum(S.invests.filter(function(x){ return inM(x.date, ym); })),
      ret: sum(S.invests.filter(function(x){ return x.status === "closed" && inM(x.closedOn, ym); }), function(x){ return x.returnAmount; }),
      wd: sum(S.wds.filter(function(x){ return !isXferW(x) && inM(x.date, ym); })),
      ops: sum((S.opsDeps || []).filter(function(d){ return inM(d.date, ym); })),
      bk: sum((S.bankTx || []).filter(function(x){ return x.kind === "profit" && inM(x.date, ym); })) - sum((S.bankTx || []).filter(function(x){ return x.kind === "charge" && inM(x.date, ym); }))};
    r.net = r.dep + r.ops + r.rep + r.ret + r.bk - r.disb - r.exp - r.inv - r.wd;
    rows.push(r);
  }
  return rows;
}
function ledger(){
  var e = [];
  allDeps().forEach(function(d){ e.push({date: d.date, no: d.receiptNo, t: DT[d.type] || "জমা", who: d.memberName, inn: +d.amount || 0, out: 0}); });
  S.repays.forEach(function(r){ e.push({date: r.date, no: r.receiptNo, t: "কিস্তি আদায়", who: r.memberName, inn: +r.amount || 0, out: 0}); });
  disbEv().forEach(function(x){ e.push({date: x.d, no: x.no, t: x.top ? "করয বৃদ্ধি (আগের করযে যুক্ত)" : "করয বিতরণ", who: x.l.memberName, inn: 0, out: x.a}); });
  S.wds.forEach(function(w){ e.push({date: w.date, no: w.receiptNo, t: "সঞ্চয় উত্তোলন", who: w.memberName, inn: 0, out: +w.amount || 0}); });
  S.expenses.forEach(function(x){ e.push({date: x.date, no: x.voucherNo, t: "খরচ — " + x.category, who: x.note || "", inn: 0, out: +x.amount || 0}); });
  (S.bankTx || []).forEach(function(x){ if(x.kind === "profit") e.push({date: x.date, no: x.no, t: "ব্যাংক লাভ — " + bankName(x.acc), who: x.note || "", inn: +x.amount || 0, out: 0}); else if(x.kind === "charge") e.push({date: x.date, no: x.no, t: "ব্যাংক চার্জ — " + bankName(x.acc), who: x.note || "", inn: 0, out: +x.amount || 0}); });
  S.invests.forEach(function(x){
    e.push({date: x.date, no: "", t: "বিনিয়োগ", who: x.title, inn: 0, out: +x.amount || 0});
    if(x.status === "closed") e.push({date: x.closedOn, no: "", t: "বিনিয়োগ রিটার্ন", who: x.title, inn: +x.returnAmount || 0, out: 0});
  });
  e.sort(function(a, b){ return String(a.date || "").localeCompare(String(b.date || "")); });
  var bal = 0; e.forEach(function(x){ bal += x.inn - x.out; x.bal = bal; });
  return e;
}

/* =================== UI BUILDERS =================== */
var STM = {active:["সক্রিয়","green"], terminated:["টার্মিনেটেড","gray"], pending:["অপেক্ষমাণ","amber"], running:["চলমান","amber"], closed:["পরিশোধিত","green"], rejected:["বাতিল","red"], monthly:["মাসিক সঞ্চয়","blue"], onetime:["এককালীন","purple"], donation:["অনুদান","teal"], ops:["পরিচালনা খরচ","amber"], join:["সদস্য ফি","teal"], admin:["এডমিন","purple"], member:["সদস্য","blue"]};
function st(s){ var x = STM[s] || [s || "—", "gray"]; return '<span class="st ' + x[1] + '">' + esc(x[0]) + '</span>'; }
function avatar(m, s){
  s = s || 36; var ph = m && okImg(m.photo) ? m.photo : "", ini = esc(String((m && m.name) || "?").trim().charAt(0) || "?");
  return '<span class="av2" style="width:' + s + 'px;height:' + s + 'px;font-size:' + Math.round(s * .42) + 'px">' + (ph ? '<img alt="" loading="lazy" src="' + esc(ph) + '"/>' : ini) + '</span>';
}
/* every summary card opens the page that explains its number */
var KPI_GO = [[/তহবিল স্থিতি/, "act:cashBk"], [/সক্রিয় সদস্য/, "members"], [/বকেয়া চাঁদা|জমা দেননি/, "deposits"], [/কিস্তি আদায়|মোট আদায়|Overdue/, "repay"],
  [/চলমান বকেয়া|করয বিতরণ|করযযোগ্য কোটা|করযে হাসানাহ গ্রহণ/, "loans|running"], [/খরচ/, "expenses"], [/বিনিয়োগ|রিটার্ন|লাভ \/ লোকসান/, "invest"], [/জমা|আদায়|সঞ্চয়/, "deposits"]];
function kpiGo(o){
  if(o.go === false) return "";
  var t = o.go; if(!t){ if(S.role === "admin"){ for(var i = 0; i < KPI_GO.length; i++){ if(KPI_GO[i][0].test(o.l)){ t = KPI_GO[i][1]; break; } } } else if(S.view !== "profile") t = "profile"; }
  if(!t) return "";
  if(t.indexOf("act:") === 0) return ' data-act="' + t.slice(4) + '" role="button" tabindex="0"';
  var v = t.split("|"); if(v[0] === S.view) return "";
  return ' data-v="' + v[0] + '"' + (v[1] ? ' data-p="' + v[1] + '"' : '') + ' role="button" tabindex="0"';
}
function kpi(o){
  var g = kpiGo(o);
  return '<div class="kc ' + o.c + (g ? ' kc-go' : '') + '"' + g + '><div class="kc-t"><span>' + o.l + '</span><i class="' + o.i + '"></i></div><b>' + o.v + '</b><div class="kc-f"><span>' + (o.f1 || "") + '</span><span>' + (o.f2 || "") + '</span></div></div>';
}
function panel(title, icon, body, extra, cls){
  return '<div class="pn ' + (cls || "") + '"><div class="pn-h"><h3><i class="' + icon + '"></i> ' + title + '</h3>' + (extra || "") + '</div>' + body + '</div>';
}
function table(heads, rows, empty, emptyCls){
  return '<div class="tw"><table class="tb2"><thead><tr>' + heads.map(function(h){ return '<th>' + h + '</th>'; }).join("") + '</tr></thead><tbody>' +
    (rows.length ? rows.join("") : '<tr><td class="' + (emptyCls || "emp") + '" colspan="' + heads.length + '">' + (empty || "কোনো তথ্য নেই") + '</td></tr>') + '</tbody></table></div>';
}
function prog(p){ return '<div class="prog"><i style="width:' + p + '%"></i></div><small class="mu">' + bnd(p) + '%</small>'; }
function opts(list, sel){ return list.map(function(x){ return '<option' + (x === sel ? ' selected="selected"' : '') + '>' + esc(x) + '</option>'; }).join(""); }
function memOpts(sel, onlyActive){
  var ms = S.members.filter(function(m){ return !onlyActive || m.status === "active"; }).slice().sort(byMid);
  return '<option value="">— সদস্য নির্বাচন করুন —</option>' + ms.map(function(m){ return '<option value="' + m.id + '"' + (m.id === sel ? ' selected="selected"' : '') + '>' + esc(m.memberId) + ' — ' + esc(m.name) + '</option>'; }).join("");
}
function tabBtn(key, val, label, c){ return '<button class="' + (S[key] === val ? "on" : "") + '" data-act="tab" data-k="' + key + '" data-val="' + val + '" type="button">' + label + (c !== undefined ? ' <em>' + num(c) + '</em>' : '') + '</button>'; }
function ib(act, id, icon, title, cls){ return '<button class="ic-b ' + (cls || "") + '" data-act="' + act + '" data-id="' + id + '" title="' + (title || "") + '" type="button"><i class="' + icon + '"></i></button>'; }
function nm(m){ return '<a class="nm" data-v="member" data-p="' + esc(m.memberRef || m.id) + '">' + esc(m.memberName || m.name) + '</a>'; }
function barChart(labels, series){
  var max = 1; series.forEach(function(s){ s.vals.forEach(function(v){ if(v > max) max = v; }); });
  var W = 640, H = 230, pb = 30, top = 12, n = labels.length, gw = W / n, bw = Math.min(20, (gw - 14) / series.length);
  var svg = '<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" xmlns="http://www.w3.org/2000/svg">';
  for(var g = 0; g <= 4; g++){ var y = top + (H - pb - top) * g / 4; svg += '<line class="gl" x1="0" x2="' + W + '" y1="' + y + '" y2="' + y + '"></line>'; }
  labels.forEach(function(lb, i){
    var x0 = gw * i + (gw - bw * series.length) / 2;
    series.forEach(function(s, j){ var v = s.vals[i] || 0, h = (H - pb - top) * v / max; svg += '<rect fill="' + s.color + '" height="' + Math.max(h, 0) + '" rx="3" width="' + Math.max(bw - 3, 2) + '" x="' + (x0 + j * bw) + '" y="' + (H - pb - h) + '"><title>' + s.name + ': ' + tk(v) + '</title></rect>'; });
    svg += '<text class="cl" text-anchor="middle" x="' + (gw * i + gw / 2) + '" y="' + (H - 9) + '">' + lb + '</text>';
  });
  return svg + '</svg><div class="lg">' + series.map(function(s){ return '<span><i style="background:' + s.color + '"></i>' + s.name + '</span>'; }).join("") + '</div>';
}

/* =================== MENU =================== */
var MENU_ADMIN = [
  {v:"dashboard", i:"fa-solid fa-table-cells-large", t:"ড্যাশবোর্ড"},
  {v:"members", i:"fa-regular fa-user", t:"সদস্য তালিকা", badge: function(){ return muPending().length; }},
  {v:"inbox", i:"fa-regular fa-comments", t:"ইনবক্স / বার্তা", badge: function(){ return chUnread(); }},
  {v:"payreq", i:"fa-solid fa-mobile-screen-button", t:"পেমেন্ট যাচাই", badge: function(){ return prPending().length; }},
  {v:"meet", i:"fa-solid fa-people-group", t:"সভা ও ভোট"},
  {v:"ft", i:"fa-solid fa-people-arrows", t:"ফান্ড ট্রান্সফার", tag:"নতুন", badge: function(){ return ftPending().length; }},
  {v:"svc", i:"fa-solid fa-mobile-retro", t:"টপআপ ও দান", badge: function(){ return svPending().length; }},
  {v:"complain", i:"fa-solid fa-bullhorn", t:"অভিযোগ", badge: function(){ return (S.cmp || []).filter(function(c){ return c.status === "open"; }).length; }},
  {v:"deposits", i:"fa-solid fa-arrow-down", t:"মাসিক জমা"},
  {g:"karz", i:"fa-regular fa-heart", t:"করযে হাসানাহ", items:[
    {v:"loans", i:"fa-regular fa-rectangle-list", t:"করযের তালিকা"},
    {v:"apply", i:"fa-regular fa-pen-to-square", t:"ঋণের আবেদন"},
    {v:"printform", i:"fa-regular fa-file-lines", t:"আবেদন ফর্ম প্রিন্ট"},
    {v:"repay", i:"fa-regular fa-money-bill-1", t:"পরিশোধ ও কিস্তি"},
    {v:"limit", i:"fa-solid fa-gauge-high", t:"করয লিমিট"}]},
  {v:"expenses", i:"fa-solid fa-receipt", t:"সাধারণ খরচ"},
  {v:"bank", i:"fa-solid fa-building-columns", t:"ব্যাংক হিসাব", tag:"নতুন"},
  {v:"invest", i:"fa-regular fa-building", t:"বিনিয়োগ প্রকল্প", tag:"নতুন"},
  {v:"reports", i:"fa-regular fa-chart-bar", t:"রিপোর্ট ও হিসাব"},
  {v:"notices", i:"fa-regular fa-bell", t:"নোটিশ বোর্ড", cnt:"notices"},
  {v:"gallery", i:"fa-regular fa-image", t:"ফটো গ্যালারি"},
  {g:"islam", i:"fa-solid fa-mosque", t:"ইসলামিক ও ব্যক্তিগত", items:[
    {v:"quran", i:"fa-solid fa-book-quran", t:"আল কুরআন"},
    {v:"zakat", i:"fa-solid fa-scale-balanced", t:"যাকাত ক্যালকুলেটর"},
    {v:"ledger", i:"fa-solid fa-wallet", t:"আমার আয়-ব্যয়"}]},
  {g:"about", i:"fa-regular fa-circle-question", t:"আমাদের সম্পর্কে", items:[
    {v:"board", i:"fa-solid fa-sitemap", t:"পরিচালনা পর্ষদ"},
    {v:"faq", i:"fa-regular fa-circle-question", t:"প্রশ্নোত্তর (FAQ)"},
    {v:"terms", i:"fa-regular fa-file", t:"শর্তাবলি ও নীতিমালা"}]},
  {g:"sys", i:"fa-solid fa-gear", t:"সেটিংস ও নিরাপত্তা", items:[
    {v:"settings", i:"fa-solid fa-sliders", t:"সেটিংস ও ভূমিকা"},
    {v:"banners", i:"fa-regular fa-images", t:"বিজ্ঞাপন / ব্যানার"},
    {v:"recon", i:"fa-solid fa-scale-balanced", t:"হিসাব যাচাই"},
    {v:"audit", i:"fa-solid fa-clock-rotate-left", t:"অডিট লগ"},
    {v:"backup", i:"fa-solid fa-cloud-arrow-down", t:"ব্যাকআপ ও রিস্টোর"}]}
];
var MENU_MEMBER = [
  {v:"dashboard", i:"fa-solid fa-table-cells-large", t:"ড্যাশবোর্ড"},
  {v:"profile", i:"fa-regular fa-id-card", t:"আমার প্রোফাইল"},
  {v:"inbox", i:"fa-regular fa-comments", t:"বার্তা (কোষাধ্যক্ষ)", badge: function(){ return chUnread(); }},
  {v:"meet", i:"fa-solid fa-people-group", t:"সভা ও ভোট", badge: function(){ return (S.polls || []).filter(function(p){ return p.open && myVote(p.id) === null; }).length; }},
  {g:"karz", i:"fa-regular fa-heart", t:"করযে হাসানাহ", items:[
    {v:"apply", i:"fa-regular fa-pen-to-square", t:"ঋণের আবেদন"},
    {v:"limit", i:"fa-solid fa-gauge-high", t:"আমার করয লিমিট"},
    {v:"printform", i:"fa-regular fa-file-lines", t:"আবেদন ফর্ম প্রিন্ট"}]},
  {g:"svcs", i:"fa-solid fa-grip", t:"সেবাসমূহ", items:[
    {v:"zakat", i:"fa-solid fa-scale-balanced", t:"যাকাত ক্যালকুলেটর"},
    {v:"quran", i:"fa-solid fa-book-quran", t:"আল কুরআন"},
    {v:"ledger", i:"fa-solid fa-wallet", t:"আমার আয়-ব্যয়"},
    {v:"ft", i:"fa-solid fa-people-arrows", t:"ফান্ড ট্রান্সফার"},
    {v:"svc", i:"fa-solid fa-mobile-retro", t:"টপআপ ও দান-সদকা"},
    {v:"complain", i:"fa-solid fa-bullhorn", t:"অভিযোগ"}]},
  {v:"notices", i:"fa-regular fa-bell", t:"নোটিশ বোর্ড", cnt:"notices"},
  {v:"gallery", i:"fa-regular fa-image", t:"ফটো গ্যালারি"},
  {g:"about", i:"fa-regular fa-circle-question", t:"আমাদের সম্পর্কে", items:[
    {v:"board", i:"fa-solid fa-sitemap", t:"পরিচালনা পর্ষদ"},
    {v:"faq", i:"fa-regular fa-circle-question", t:"প্রশ্নোত্তর (FAQ)"},
    {v:"terms", i:"fa-regular fa-file", t:"শর্তাবলি ও নীতিমালা"}]}
];
var ADMIN_ONLY = {recon:1, banners:1, bank:1, audit:1, backup:1, members:1, member:1, deposits:1, loans:1, repay:1, expenses:1, invest:1, reports:1, messages:1, settings:1};
var VT = {
  ft:["ফান্ড ট্রান্সফার","সদস্য থেকে সদস্যকে করযে হাসানাহ — সঞ্চয় থেকে"],
  zakat:["যাকাত ক্যালকুলেটর","নিসাব যাচাই ও প্রদেয় যাকাতের হিসাব"], quran:["আল কুরআন","করযে হাসানাহ, ঋণ, সুদ ও দান সংক্রান্ত আয়াত"], ledger:["আমার আয়-ব্যয়","ব্যক্তিগত দৈনিক হিসাব — শুধু আপনার জন্য"], complain:["অভিযোগ","করযে হাসানাহ সংক্রান্ত অভিযোগ ও তার উত্তর"], svc:["টপআপ ও দান-সদকা","সঞ্চয় থেকে মোবাইল রিচার্জ, ডোনেশন ও সদকা"],
  inbox:["ইনবক্স / বার্তা","সদস্য ও কোষাধ্যক্ষের মধ্যে সরাসরি বার্তা"], limit:["লিমিট","কত টাকা পর্যন্ত করযে হাসানাহ নেওয়া যাবে"], recon:["হিসাব যাচাই","সব হিসাব মিলছে কি না — এক চাপে পরীক্ষা"], banners:["বিজ্ঞাপন / ব্যানার","হোমের স্লাইডারে যা দেখাবে — যোগ, সাজানো, লুকানো ও মুছে ফেলা"], appset:["সেটিংস","ভাষা, থিম, নিরাপত্তা ও লগইন"],
  payreq:["পেমেন্ট যাচাই","সদস্যদের বিকাশ / নগদ / ব্যাংকে পাঠানো টাকার তথ্য"], meet:["সভা ও ভোট","সভার নোটিশ, কার্যবিবরণী ও সদস্যদের মতামত"],
  audit:["অডিট লগ","সকল যোগ, পরিবর্তন ও মুছে ফেলার স্থায়ী রেকর্ড"], backup:["ব্যাকআপ ও রিস্টোর","তথ্যের নিরাপত্তা কপি ও পুনরুদ্ধার"],
  dashboard:["ড্যাশবোর্ড",""], members:["সদস্য তালিকা","সকল সদস্যের তথ্য ও হিসাব"], member:["সদস্য প্রোফাইল","ব্যক্তিগত তথ্য ও লেনদেন বিবরণী"],
  profile:["আমার প্রোফাইল","ব্যক্তিগত তথ্য ও লেনদেন বিবরণী"], deposits:["জমা গ্রহণ","মাসিক সঞ্চয় ও অন্যান্য জমা"],
  loans:["করযে হাসানাহ তালিকা","সকল করয ও আবেদনের অবস্থা"], apply:["ঋণের আবেদন","নতুন করযে হাসানাহ আবেদন"],
  printform:["আবেদন ফর্ম","প্রিন্টযোগ্য করযে হাসানাহ আবেদন পত্র"], repay:["পরিশোধ ও কিস্তি","কিস্তি আদায় ও বকেয়া"],
  expenses:["খরচ হিসাব","তহবিলের ব্যবস্থাপনা ব্যয়"], bank:["ব্যাংক হিসাব","ব্যাংকে জমা, উত্তোলন, লাভ ও চার্জ — সব ব্যাংক হিসাব এক জায়গায়"], invest:["ইনভেস্টমেন্ট","হালাল বিনিয়োগ ও রিটার্ন"],
  reports:["রিপোর্ট ও গ্রাফ","সম্পূর্ণ আর্থিক বিবরণী ও লেজার"], notices:["নোটিশ বোর্ড","ঘোষণা ও বিজ্ঞপ্তি"], gallery:["ফটো গ্যালারি","সকল প্রকল্প ও কার্যক্রমের ছবি"],
  board:["Governing Board","পরিচালনা পর্ষদ"], faq:["FAQ","সাধারণ প্রশ্নোত্তর"], terms:["Terms &amp; Conditions","করযে হাসানাহ নীতিমালা"],
  messages:["যোগাযোগ","ওয়েবসাইটের বার্তা"], links:["প্রয়োজনীয় লিংক","দরকারি ওয়েবসাইট ও ফাইল"], settings:["সেটিংস","সংগঠন ও সিস্টেম কনফিগারেশন"]
};
function logoHTML(){ var l = SET("logo"); return okImg(l) ? '<img alt="" src="' + esc(l) + '"/>' : '<span class="mk-t">KH</span>'; }
/* the app's home grid already holds every service, so its drawer keeps only the essentials */
function appMenu(){
  if(S.role === "admin") return [
    {v:"reports", i:"fa-solid fa-file-invoice-dollar", t:"স্টেটমেন্ট ও রিপোর্ট"},
    {v:"limit", i:"fa-solid fa-gauge-high", t:"লিমিট"},
    {a:"care", i:"fa-solid fa-headset", t:"গ্রাহক সেবা", badge: function(){ return chUnread() + (S.cmp || []).filter(function(c){ return c.status === "open"; }).length; }},
    {a:"muList", i:"fa-solid fa-user-pen", t:"তথ্য হালনাগাদের আবেদন", badge: function(){ return muPending().length; }},
    {v:"banners", i:"fa-regular fa-images", t:"বিজ্ঞাপন / ব্যানার"},
    {v:"appset", p:"about", i:"fa-solid fa-circle-info", t:"অ্যাপ সম্পর্কে জানুন"},
    {a:"logout", i:"fa-solid fa-right-from-bracket", t:"লগ আউট", red: 1}];
  return [
    {a:"bStmt", id: S.me && S.me.id, i:"fa-solid fa-file-invoice-dollar", t:"স্টেটমেন্ট"},
    {v:"limit", i:"fa-solid fa-gauge-high", t:"লিমিট"},
    {a:"care", i:"fa-solid fa-headset", t:"গ্রাহক সেবা", badge: function(){ return chUnread(); }},
    {a:"fMyUpd", i:"fa-solid fa-user-pen", t:"তথ্য হালনাগাদ"},
    {a:"fNomUpd", i:"fa-solid fa-user-shield", t:"নমিনির তথ্য হালনাগাদ"},
    {v:"appset", p:"about", i:"fa-solid fa-circle-info", t:"অ্যাপ সম্পর্কে জানুন"},
    {a:"logout", i:"fa-solid fa-right-from-bracket", t:"লগ আউট", red: 1}];
}
function sidebarHTML(){
  var menu = window.KH_APP ? appMenu() : S.role === "admin" ? MENU_ADMIN : MENU_MEMBER;
  var h = '<div class="sb-logo"><span class="sb-mk">' + logoHTML() + '</span><div><b>করযে হাসানাহ</b><small>টিচার্স ওয়েলফেয়ার · সদস্য হিসাব</small></div><button class="ib sb-x" data-act="sbclose" type="button"><i class="fa-solid fa-xmark"></i></button><button class="sb-lng notr" data-act="dLang" title="ভাষা / Language" type="button"><span class="' + (isEN() ? 'on' : '') + '">Eng</span><span class="' + (isEN() ? '' : 'on') + '">বাং</span></button></div><nav class="sb-nav">';
  menu.forEach(function(it){
    if(it.g){
      var open = S.open[it.g] !== false, act = it.items.some(function(x){ return x.v === S.view; });
      h += '<button class="sb-a sb-g' + (act ? ' cur' : '') + '" data-act="grp" data-g="' + it.g + '" type="button"><i class="' + it.i + '"></i><span>' + it.t + '</span><i class="fa-solid fa-chevron-' + (open ? 'up' : 'down') + ' chev"></i></button>';
      if(open) h += '<div class="sb-sub">' + it.items.map(function(x){ return '<a class="sb-s' + (S.view === x.v ? ' on' : '') + '" data-v="' + x.v + '"><i class="' + x.i + '"></i><span>' + x.t + '</span></a>'; }).join("") + '</div>';
    } else {
      var c = it.cnt ? (S[it.cnt] || []).length : (it.badge ? it.badge() : null), on = S.view === it.v || (it.v === "members" && S.view === "member");
      if(it.p) on = on && S.param === it.p;
      h += '<a class="sb-a' + (on ? ' on' : '') + (it.red ? ' sb-red' : '') + '" ' + (it.a ? 'data-act="sbGo" data-a="' + it.a + '"' + (it.id ? ' data-id="' + esc(it.id) + '"' : '') : 'data-v="' + it.v + '"' + (it.p ? ' data-p="' + it.p + '"' : '')) + '><i class="' + it.i + '"></i><span>' + it.t + '</span>' + (it.tag ? '<em class="sb-tag">' + it.tag + '</em>' : '') + (c ? '<em class="sb-cnt">' + num(c) + '</em>' : '') + '</a>';
    }
  });
  return h + '</nav><div aria-hidden="true" class="sb-art" style="' + dT() + '"><svg viewBox="0 0 200 200"><path d="M41 41 L159 41 L159 159 L41 159 Z"/><path d="M100 17 L183 100 L100 183 L17 100 Z"/><circle cx="100" cy="100" r="35"/><circle cx="100" cy="100" r="70"/></svg></div>' + (window.KH_APP ? '' : '<div class="sb-foot"><a class="sb-a sb-home" data-act="site"><i class="fa-solid fa-house"></i><span>মূল ওয়েবসাইট</span></a><a class="sb-a sb-out" data-act="logout"><i class="fa-solid fa-right-from-bracket"></i><span>লগআউট</span></a></div>');
}
function topbarHTML(){
  var t = VT[S.view] || ["", ""], adm = S.role === "admin";
  var who = (S.profile && S.profile.name) || (S.me && S.me.name) || (S.user && S.user.email) || "";
  return '<button class="ib mob" data-act="sbopen" type="button"><i class="fa-solid fa-bars"></i></button><button class="tb-back" data-v="' + (S.view === "appset" && S.param ? 'appset' : (["settings","audit","backup","board","banners","recon"].indexOf(S.view) >= 0 && window.KH_APP && adm ? 'appset' : 'dashboard')) + '"' + (S.view === "appset" && ["lock","appver","sess"].indexOf(S.param) >= 0 ? ' data-p="admin"' : S.view === "appset" && S.param === "mydev" ? ' data-p="privacy"' : '') + ' aria-label="Back" type="button"><i class="fa-solid fa-arrow-left"></i></button>' +
    '<div class="tb-t"><h1>' + t[0] + '</h1><p>' + (t[1] || (esc(SET("orgBn")) + ", " + esc(SET("place")))) + '</p></div>' +
    (adm ? '<div class="srch"><i class="fa-solid fa-magnifying-glass"></i><input autocomplete="off" id="gq" placeholder="নাম / আইডি / মোবাইল / রসিদ / টাকা দিয়ে খুঁজুন..."/><button class="gx" data-act="gclear" type="button">×</button><div class="gres" id="gres"></div></div>' : '<div class="sp"></div>') +
    '<div class="tb-r">' + (adm ? '<button class="ib srch-t" data-act="srchT" title="খুঁজুন" type="button"><i class="fa-solid fa-magnifying-glass"></i></button>' : '') + '<button class="lng2" data-act="dLang" title="বাংলা / English" type="button"><span class="' + (isEN() ? '' : 'on') + '">বাং</span><span class="' + (isEN() ? 'on' : '') + '">EN</span></button>' + '<button class="ib" data-act="theme" title="ডার্ক / লাইট মোড" type="button"><i class="fa-' + (S.dark ? 'solid fa-sun' : 'regular fa-moon') + '"></i></button>' +
    (window.KH_APP ? '' : adlTopBtn()) + (window.KH_DESK ? dkTopBtns() : '') + '<button class="ib" data-act="refresh" title="রিফ্রেশ" type="button"><i class="fa-solid fa-rotate"></i></button>' +
    '<div class="ucw"><button class="uc" data-act="ucMenu" type="button">' + avatar({name: who, photo: (S.profile && S.profile.photo) || (S.me && S.me.photo) || ""}, 38) + '<div><b>' + esc(who) + '</b><small><i></i>' + (adm ? 'অ্যাডমিন' : 'সদস্য') + ' · লগইন আছে</small></div><i class="fa-solid fa-chevron-down uc-c"></i></button>' +
    '<div class="ucm" id="ucm"><div class="ucm-h">' + avatar({name: who, photo: (S.profile && S.profile.photo) || (S.me && S.me.photo) || ""}, 52) + '<div><b>' + esc(who) + '</b><small>' + esc(S.user && S.user.email) + '</small></div></div>' +
    '<button data-act="ucPhoto" type="button"><i class="fa-regular fa-image"></i> প্রোফাইল ছবি আপলোড / পরিবর্তন</button>' + (adm ? '<button data-v="banners" type="button"><i class="fa-regular fa-images"></i> বিজ্ঞাপন / ব্যানার</button>' : '') + ((S.profile && S.profile.photo) ? '<button data-act="ucPhotoDel" type="button"><i class="fa-regular fa-trash-can"></i> ছবি মুছুন</button>' : '') +
    '<button data-act="pwChange" type="button"><i class="fa-solid fa-key"></i> পাসওয়ার্ড পরিবর্তন</button><button data-act="pwReset" type="button"><i class="fa-regular fa-envelope"></i> পাসওয়ার্ড ভুলে গেছি (ইমেইলে লিংক)</button><button data-act="logoutAll" type="button"><i class="fa-solid fa-mobile-screen-button"></i> সব ডিভাইস থেকে লগআউট</button><button class="ucm-o" data-act="logout" type="button"><i class="fa-solid fa-right-from-bracket"></i> লগআউট</button>' +
    '<input accept="image/*" class="hide" id="ucFile" name="ucPhotoFile" type="file"/></div></div>' +
    '<button class="tb-menu" data-act="sbopen" aria-label="Menu" type="button"><span class="mh-lg">' + logoHTML() + '</span><i class="fa-solid fa-bars"></i></button></div>';
}

/* =================== DASHBOARD ILLUSTRATIONS =================== */
function dT(){ return '--t:-' + ((Date.now() / 1000) % 3600).toFixed(2) + 's'; }
function dArt(kind){
  var star = function(cx, cy, r){ var s = r * .7071, f = function(p){ return "M" + p.map(function(x){ return x[0].toFixed(1) + " " + x[1].toFixed(1); }).join(" L") + " Z"; };
    return '<path d="' + f([[cx - s, cy - s], [cx + s, cy - s], [cx + s, cy + s], [cx - s, cy + s]]) + '"/><path d="' + f([[cx, cy - r], [cx + r, cy], [cx, cy + r], [cx - r, cy]]) + '"/><circle cx="' + cx + '" cy="' + cy + '" r="' + (r * .42).toFixed(1) + '"/>'; };
  var coin = function(c, x, y, s){ return '<g class="dc ' + c + '" transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><circle r="16" fill="url(#dcg)"/><circle r="11.5" fill="none" stroke="#b97814" stroke-opacity=".45" stroke-width="1.4" stroke-dasharray="2 2"/><text y="6" text-anchor="middle" font-size="16" font-weight="800" fill="#8a5408" font-family="KH,sans-serif">৳</text></g>'; };
  return '<div aria-hidden="true" class="d-art ' + (kind || "") + '" style="' + dT() + '"><svg class="d-bg" preserveAspectRatio="xMaxYMid slice" viewBox="0 0 900 220">' +
    '<defs><radialGradient cx="35%" cy="30%" id="dcg" r="75%"><stop offset="0" stop-color="#fff3c4"/><stop offset=".45" stop-color="#ffcf6a"/><stop offset="1" stop-color="#d9921e"/></radialGradient>' +
    '<linearGradient id="dwg" x1="0" x2="1"><stop offset="0" stop-color="#7c3aed" stop-opacity="0"/><stop offset=".5" stop-color="#7c3aed" stop-opacity=".55"/><stop offset="1" stop-color="#f5b52e" stop-opacity=".6"/></linearGradient></defs>' +
    '<g class="dg g1">' + star(820, 40, 92) + '</g><g class="dg g2">' + star(640, 196, 34) + '</g>' +
    '<path class="dw" d="M0 196 C 160 150, 300 230, 470 182 S 760 130, 900 168"/><path class="dw w2" d="M0 208 C 180 176, 320 238, 500 198 S 780 156, 900 186"/>' +
    coin("c1", 560, 46, 1) + coin("c2", 760, 160, .8) + coin("c3", 470, 120, .62) +
    '<g class="dsp"><path d="M600 96 l3 9 9 3 -9 3 -3 9 -3 -9 -9 -3 9 -3z"/><path class="s2" d="M700 64 l2 6 6 2 -6 2 -2 6 -2 -6 -6 -2 6 -2z"/><path class="s3" d="M520 180 l2 6 6 2 -6 2 -2 6 -2 -6 -6 -2 6 -2z"/></g></svg></div>';
}
/* small growing-chart illustration for the admin dashboard header */
function dChart(){
  return '<div aria-hidden="true" class="d-ill" style="' + dT() + '"><svg viewBox="0 0 300 96"><defs><linearGradient id="dbar" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#8b74f2"/><stop offset="1" stop-color="#5b3fd6"/></linearGradient><linearGradient id="darea" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#10b981" stop-opacity=".28"/><stop offset="1" stop-color="#10b981" stop-opacity="0"/></linearGradient></defs>' +
    [18, 30, 24, 40, 34, 52, 46, 64].map(function(h, i){ return '<rect class="db" style="animation-delay:' + (i * .08).toFixed(2) + 's" x="' + (8 + i * 26) + '" y="' + (86 - h) + '" width="16" height="' + h + '" rx="4" fill="url(#dbar)"/>'; }).join("") +
    '<path class="da" d="M16 70 L42 60 L68 64 L94 48 L120 52 L146 36 L172 40 L198 22 L198 86 L16 86 Z" fill="url(#darea)"/><path class="dl" d="M16 70 L42 60 L68 64 L94 48 L120 52 L146 36 L172 40 L198 22" fill="none" stroke="#10b981" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<circle class="dpt" cx="198" cy="22" r="5" fill="#10b981"/>' +
    '<g class="dstack"><ellipse cx="258" cy="84" rx="26" ry="7" fill="#d9921e"/><rect x="232" y="70" width="52" height="14" fill="#f2b33d"/><ellipse class="dk1" cx="258" cy="70" rx="26" ry="7" fill="#ffcf6a"/>' +
    '<g class="dk2"><rect x="232" y="56" width="52" height="14" fill="#f2b33d"/><ellipse cx="258" cy="56" rx="26" ry="7" fill="#ffd98a"/></g><g class="dk3"><rect x="232" y="42" width="52" height="14" fill="#f2b33d"/><ellipse cx="258" cy="42" rx="26" ry="7" fill="#ffe3a3"/><text x="258" y="47" text-anchor="middle" font-size="12" font-weight="800" fill="#8a5408" font-family="KH,sans-serif">৳</text></g></g></svg></div>';
}
/* number count-up when a page opens */
function countUp(root){
  if(!root) return; try{ if(matchMedia("(prefers-reduced-motion: reduce)").matches) return; }catch(_){}
  return;   /* numbers appear at once, no counting animation */
  Array.prototype.forEach.call(root.querySelectorAll(".kc>b, .ks-s b, .nxd-i em, .mini4 b"), function(el){
    if(el.querySelector("*")) return;
    var txt = el.textContent, m = /([০-৯0-9][০-৯0-9,]*)/.exec(txt); if(!m) return;
    var bn = /[০-৯]/.test(m[1]), target = +m[1].replace(/,/g, "").replace(/[০-৯]/g, function(c){ return "০১২৩৪৫৬৭৮৯".indexOf(c); });
    if(!target || target < 10) return;
    var pre = txt.slice(0, m.index), post = txt.slice(m.index + m[1].length), t0 = performance.now(), dur = 900;
    function fmt(n){ var s = Math.round(n).toLocaleString("en-IN"); return bn ? bnd(s) : s; }
    (function step(now){ var k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3); if(!el.isConnected) return; el.textContent = pre + fmt(target * e) + post; if(k < 1) requestAnimationFrame(step); else el.textContent = txt; })(t0);
  });
}

/* =================== VIEWS =================== */
var VIEWS = {};

/* ---------- Admin dashboard ---------- */
VIEWS.dashboard = function(){
  if(S.role !== "admin") return vMemberHome();
  var T = totals(), fy = S.fy || "all", P = period(fy), q = num(SET("quota")), now = curYM(), cfy = fyOf(today());
  var dl = dueList(cfy, now), run = S.loans.filter(function(l){ return l.status === "running"; }), odSum = sum(run, function(l){ return loanInfo(l).overdue; });
  var mDep = S.deposits.filter(function(d){ return String(d.date || "").slice(0, 7) === now; }), mExp = sum(S.expenses.filter(function(x){ return String(x.date || "").slice(0, 7) === now; }));
  var fyo = '<option value="all">সব অর্থবছর</option>' + fyList().map(function(y){ return '<option value="' + y + '"' + (String(y) === String(fy) ? ' selected="selected"' : '') + '>অর্থবছর ' + fyLabel(y) + (y === cfy ? ' (চলতি)' : '') + '</option>'; }).join("");
  var h = '<div class="hero2 dh d-has">' + dArt("adm") + '<div class="dh-t"><h2>' + esc(SET("orgBn")) + ' — হিসাব ড্যাশবোর্ড</h2><p>সদস্যদের সঞ্চয়, করযে হাসানাহ বিতরণ, কিস্তি আদায় ও খরচের স্বচ্ছ হিসাব — ' + (fy === "all" ? 'শুরু থেকে আজ পর্যন্ত' : 'অর্থবছর ' + fyLabel(fy)) + '</p>' + dChart() + '</div>' +
    '<div class="dh-r"><div class="dh-c"><span class="live" title="Firebase-এর সাথে লাইভ সংযুক্ত"><i></i></span><select class="sel" data-bind="fy">' + fyo + '</select>' + btnGroup("dPrint", "dPdf", "dExcel") + '</div>' +
    '<div class="hb"><button class="bt bt-blue" data-act="fMember" type="button"><i class="fa-solid fa-plus"></i> সদস্য</button><button class="bt bt-green" data-act="fDeposit" type="button"><i class="fa-solid fa-plus"></i> মাসিক জমা</button><button class="bt bt-orange" data-act="fLoan" type="button"><i class="fa-solid fa-plus"></i> নতুন করয</button><button class="bt bt-teal" data-act="fRepay" type="button"><i class="fa-solid fa-plus"></i> কিস্তি</button><button class="bt bt-purple" data-act="fExpense" type="button"><i class="fa-solid fa-plus"></i> খরচ</button></div></div></div>';
  h += '<div class="kg">' +
    kpi({c:"blue", l:"তহবিল স্থিতি (নগদ)", v:tk(T.bal), i:"fa-solid fa-wallet", f1:"ব্যাংকে: " + tk(bankTotal()), f2:"হাতে: " + tk(T.bal - bankTotal())}) +
    kpi({c:"green", l:"মোট সঞ্চয় জমা", v:tk(P.dep), i:"fa-solid fa-download", f1:"সদস্যদের সঞ্চয় স্থিতি: " + tk(T.dep - T.wd), f2:"কিস্তি আদায়: " + tk(P.rep)}) +
    kpi({c:"red", l:"চলমান বকেয়া করয", v:tk(T.due), i:"fa-regular fa-clock", f1:"আদায়যোগ্য কিস্তি", f2:'<span class="st red">বকেয়া</span>'}) +
    kpi({c:"rose", l:"সদস্যদের মোট বকেয়া চাঁদা", v:tk(sum(dl, function(x){ return x.due; })), i:"fa-solid fa-user-clock", f1:"আদায়যোগ্য মাসিক জমা", f2:'<span class="st red">' + num(dl.length) + ' জন</span>'}) +
    kpi({c:"violet", l:"সক্রিয় সদস্য", v:num(T.active) + " জন", i:"fa-regular fa-user", f1:"টার্মিনেটেড: " + num(T.term), f2:"মোট: " + num(T.total)}) +
    kpi({c:"green", l:"চলতি মাসের জমা", v:tk(sum(mDep)), i:"fa-regular fa-calendar", f1:ymLabel(now), f2:"খরচ: " + tk(mExp)}) +
    kpi({c:"teal", l:"করযযোগ্য কোটা (" + q + "%)", v:tk(T.quota), i:"fa-solid fa-chart-pie", f1:"নগদ স্থিতির " + q + "%", f2:"করযগ্রহীতা: " + num(T.borrowers) + " জন"}) +
    kpi({c:"orange", l:"ফান্ডের খরচ", v:tk(P.exp), i:"fa-solid fa-receipt", f1:"অফিস ও ব্যবস্থাপনা", f2:"ভাউচার: " + num(P.expN)}) + '</div>';
  h += '<div class="ks"><div class="ks-t"><i class="fa-regular fa-heart"></i> করযে হাসানাহ</div><div class="ks-s"><div><small>মোট প্রদত্ত</small><b>' + tk(P.disb) + '</b></div><div><small>আদায়</small><b class="g">' + tk(P.rep) + '</b></div><div><small>বর্তমান পাওনা</small><b class="r">' + tk(T.due) + '</b></div><div><small>মেয়াদোত্তীর্ণ কিস্তি</small><b class="r">' + tk(odSum) + '</b></div><div><small>অপেক্ষমাণ আবেদন</small><b>' + num(T.pending) + 'টি</b></div></div><button class="bt bt-slate" data-v="loans" type="button"><i class="fa-regular fa-eye"></i> বিস্তারিত</button></div>';
  h += opsPanel(P, T, fy) + cashPanel();
  if(T.pending) h += '<div class="note"><i class="fa-solid fa-bell"></i><span><b>' + num(T.pending) + 'টি</b> নতুন করযের আবেদন অনুমোদনের অপেক্ষায় আছে।</span><button class="bt bt-purple bt-sm" data-v="loans" data-p="pending" type="button">এখনই দেখুন</button></div>';
  h += defaulterPanel();
  var deps = S.deposits.slice().sort(byDateDesc).slice(0, 8), lns = S.loans.filter(isOut).sort(byDateDesc).slice(0, 8);
  h += '<div class="g2">' +
    panel("সাম্প্রতিক মাসিক জমা", "fa-regular fa-clock", table(["মেম্বার","তারিখ","পরিমাণ","রসিদ"], deps.map(function(d){
      return '<tr><td>' + nm(d) + '</td><td class="mu">' + dLabel(d.date) + '</td><td class="am g">' + tk(d.amount) + '</td><td>' + ib("rDep", d.id, "fa-regular fa-file-lines", "রসিদ") + '</td></tr>';
    }), "এখনো কোনো জমা নেই"), '<a class="pn-l" data-v="deposits">সব দেখুন</a>') +
    panel("করযে হাসানাহ স্থিতি", "fa-regular fa-heart", table(["মেম্বার","করয পরিমাণ","বকেয়া","স্ট্যাটাস","রসিদ"], lns.map(function(l){
      var I = loanInfo(l);
      return '<tr><td>' + nm(l) + '</td><td class="am">' + tk(l.amount) + '</td><td class="am ' + (I.due ? 'r' : 'mu') + '">' + tk(I.due) + '</td><td>' + st(l.status) + '</td><td>' + ib("rLoan", l.id, "fa-regular fa-file-lines", "রসিদ") + '</td></tr>';
    }), "এখনো কোনো করয বিতরণ হয়নি"), '<a class="pn-l" data-v="loans">সব দেখুন</a>') + '</div>';
  var labels = [], dv = [], rv = [], xv = [];
  for(var k = 5; k >= 0; k--){
    var ym = addMonths(now, -k); labels.push(MONS[+ym.slice(5) - 1]);
    dv.push(sum(S.deposits.filter(function(d){ return String(d.date || "").slice(0, 7) === ym; })));
    rv.push(sum(S.repays.filter(function(d){ return String(d.date || "").slice(0, 7) === ym; })));
    xv.push(disbIn(function(d){ return String(d || "").slice(0, 7) === ym; }));
  }
  h += '<div class="g2">' + panel("মাসিক আদায় ও বিতরণ (শেষ ৬ মাস)", "fa-regular fa-chart-bar", '<div class="pn-b">' + barChart(labels, [{name:"সঞ্চয় জমা", color:"#6366f1", vals:dv}, {name:"কিস্তি আদায়", color:"#10b981", vals:rv}, {name:"করয বিতরণ", color:"#f59e0b", vals:xv}]) + '</div>') +
    panel("কিস্তি বকেয়া (মেয়াদোত্তীর্ণ)", "fa-solid fa-triangle-exclamation", overdueTable()) + '</div>';
  return h;
};
function defaulterPanel(){
  var cfy = fyOf(today()), fy = +(S.dfy || cfy), end = addMonths(fyStartYM(fy), 11), now = curYM(), lim = end, first = fyStartYM(fy), dflt = now < first ? first : (now > end ? end : now);
  var ym = (S.dmo && S.dmo >= first && S.dmo <= lim) ? S.dmo : dflt;
  var list = lim >= first ? dueList(fy, ym) : [];
  S.defCache = {fy: fy, ym: ym, list: list};
  var fo = fyList().map(function(y){ return '<option value="' + y + '"' + (y === fy ? ' selected="selected"' : '') + '>অর্থবছর ' + fyLabel(y) + (y === cfy ? ' (চলতি)' : '') + '</option>'; }).join("");
  var mo = ""; for(var x = first, g = 0; x <= lim && g < 12; x = addMonths(x, 1), g++){ mo += '<option value="' + x + '"' + (x === ym ? ' selected="selected"' : '') + '>' + ymLabel(x) + (x === now ? ' (চলতি মাস)' : (x > now ? ' (আগাম)' : '')) + '</option>'; if(mo.length > 4000) break; }
  var rows = list.map(function(x, i){
    var m = x.m, wl = waLink(x);
    return '<tr><td>' + num(i + 1) + '</td><td><b>' + esc(m.memberId) + '</b></td><td><div class="mnm">' + avatar(m, 32) + nm(m) + '</div></td><td>' + (m.phone ? '<a class="mu" href="tel:' + esc(m.phone) + '">' + esc(m.phone) + '</a>' : '—') + '</td><td class="am">' + tk(m.monthly || SET("monthly")) + '</td><td class="am g">' + tk(x.paid) + '</td><td class="am r">' + tk(x.due) + '</td><td><span class="st red" title="' + esc(x.un.map(ymLabel).join(", ")) + '">' + num(x.un.length) + ' মাস</span></td><td class="nw">' +
      (wl ? '<a class="bt bt-wa bt-sm" href="' + esc(wl) + '" rel="noopener" target="_blank" title="WhatsApp রিমাইন্ডার"><i class="fa-brands fa-whatsapp"></i></a> ' : '') + '<button class="bt bt-green bt-sm" data-act="fDeposit" data-m="' + m.id + '" data-ym="' + x.un[0] + '" type="button"><i class="fa-solid fa-plus"></i> জমা</button></td></tr>';
  });
  var okMsg = S.members.some(function(m){ return m.status === "active"; }) ? '<i class="fa-solid fa-circle-check"></i> আলহামদুলিল্লাহ! ' + ymLabel(ym) + ' পর্যন্ত সকল সক্রিয় সদস্য তাদের মাসিক চাঁদা পরিশোধ করেছেন।' : '<i class="fa-solid fa-circle-info"></i> এখনো কোনো সক্রিয় সদস্য যুক্ত হয়নি।';
  return '<div class="pn alertp"><div class="pn-h"><div><h3><i class="fa-regular fa-clock"></i> যারা এখনো মাসিক কিস্তি জমা দেননি <span class="cnt">' + num(list.length) + ' জন</span></h3><p>নির্বাচিত সময়ে যাদের কিস্তি বকেয়া আছে — ' + ymLabel(ym) + '</p></div><div class="vh-r">' +
    (list.length ? '<button class="bt bt-wa" data-act="remindAll" type="button"><i class="fa-brands fa-whatsapp"></i> সবাইকে রিমাইন্ডার</button>' : '') +
    '<select class="sel" data-bind="dfy">' + fo + '</select><select class="sel" data-bind="dmo">' + mo + '</select>' + btnGroup("defPrint", "defPdf", "defExcel") + '</div></div>' +
    table(["ক্রমিক","আইডি","সদস্যের নাম","মোবাইল","মাসিক কিস্তি","জমা","বকেয়া","বকেয়া মাস","রিমাইন্ডার"], rows, okMsg, "okrow") + '</div>';
}
function overdueTable(){
  var list = S.loans.filter(function(l){ return l.status === "running" && loanInfo(l).overdue > 0; }).sort(function(a, b){ return loanInfo(b).overdue - loanInfo(a).overdue; });
  return table(["মেম্বার","বকেয়া কিস্তি","মোট বকেয়া","পরবর্তী কিস্তি",""], list.slice(0, 8).map(function(l){
    var I = loanInfo(l);
    return '<tr><td>' + nm(l) + '</td><td class="am r">' + tk(I.overdue) + '</td><td class="am">' + tk(I.due) + '</td><td class="mu">' + ymLabel(I.nextYM) + '</td><td><button class="bt bt-teal bt-sm" data-act="fRepay" data-l="' + l.id + '" type="button">কিস্তি নিন</button></td></tr>';
  }), '<i class="fa-solid fa-circle-check"></i> কোনো কিস্তি বকেয়া নেই', "okrow");
}

/* ---------- Member home ---------- */
function vMemberHome(){
  if(!S.me && S.user && auth.currentUser && !auth.currentUser.emailVerified) return '<div class="pn pend"><i class="fa-solid fa-envelope-circle-check"></i><h2>আপনার ইমেইলটি একবার যাচাই করুন</h2><p>নিরাপত্তার জন্য সদস্যের হিসাব দেখার আগে প্রমাণ করতে হবে যে <b>' + esc(S.user.email) + '</b> ইমেইলটি আপনার নিজের। নিচের বাটন চাপলে ওই ইমেইলে একটি লিংক যাবে — লিংকে ক্লিক করে এখানে ফিরে “যাচাই করেছি” চাপুন।</p><div class="hb" style="justify-content:center;flex-wrap:wrap"><button class="bt bt-blue" data-act="evSend" type="button"><i class="fa-regular fa-envelope"></i> যাচাইয়ের লিংক পাঠান</button><button class="bt bt-green" data-act="evDone" type="button"><i class="fa-solid fa-rotate"></i> যাচাই করেছি — আবার দেখুন</button><button class="bt bt-ghost" data-act="logout" type="button"><i class="fa-solid fa-right-from-bracket"></i> লগআউট</button></div><p class="mu" style="margin-top:10px">ইমেইল না পেলে Spam / Promotions ফোল্ডার দেখুন, অথবা কোষাধ্যক্ষের সাথে যোগাযোগ করুন।</p></div>';
  if(!S.me) return '<div class="pn pend"><i class="fa-solid fa-user-clock"></i><h2>আপনার সদস্য প্রোফাইল এখনো সক্রিয় হয়নি</h2><p>আপনার নিবন্ধন (<b>' + esc(S.user && S.user.email) + '</b>) কমিটির অনুমোদনের অপেক্ষায় আছে। কোষাধ্যক্ষ এই ইমেইল দিয়ে আপনার সদস্য প্রোফাইল তৈরি করলেই এখানে আপনার সঞ্চয়, করয ও সব রসিদ দেখতে পাবেন।</p><button class="bt bt-ghost" data-act="site" type="button"><i class="fa-solid fa-globe"></i> ওয়েবসাইটে ফিরে যান</button></div>';
  var m = S.me, C = memberCalc(m.id), ym = curYM(), paidThis = monFull(monInfo(C.deps), ym), P = S.stats || {};
  var h = '<div class="hero2 d-has">' + dArt("mem") + '<div class="hm">' + avatar(m, 56) + '<div><h2>আসসালামু আলাইকুম, ' + esc(m.name) + '</h2><p>সদস্য আইডি: <b>' + esc(m.memberId) + '</b> · ' + st(m.status) + '</p></div></div><div class="hb">' +
    '<button class="bt bt-blue" data-v="profile" type="button"><i class="fa-solid fa-id-card"></i> আমার প্রোফাইল</button>' +
    '<button class="bt bt-purple" data-v="apply" type="button"><i class="fa-solid fa-file-pen"></i> ঋণের আবেদন</button>' +
    '<button class="bt bt-green" data-act="pStatement" data-id="' + m.id + '" type="button"><i class="fa-solid fa-print"></i> স্টেটমেন্ট</button></div></div>' + memAlerts(m) + gReqPanel() + meetHomePanel();
  h += '<div class="kg">' +
    kpi({c:"blue", l:"আমার সঞ্চয় স্থিতি", v:tk(C.bal), i:"fa-solid fa-piggy-bank", f1:"জমা " + tk(C.dep) + " · উত্তোলন " + tk(C.wd), f2:'<a data-v="profile">বিস্তারিত</a>'}) +
    kpi({c:"red", l:"চলমান বকেয়া করয", v:tk(C.due), i:"fa-regular fa-clock", f1:"চলমান করয: " + num(C.running.length) + "টি", f2:""}) +
    kpi({c:"green", l:"মোট পরিশোধ", v:tk(C.repaid), i:"fa-solid fa-circle-check", f1:"মোট করয গ্রহণ:", f2:'<b>' + tk(C.loan) + '</b>'}) +
    kpi({c:paidThis ? "teal" : "orange", l:ymLabel(ym) + " মাসের চাঁদা", v:paidThis ? "পরিশোধিত" : "বকেয়া", i:"fa-solid fa-calendar-check", f1:"নির্ধারিত চাঁদা:", f2:'<b>' + tk(m.monthly || SET("monthly")) + '</b>'}) + '</div>';
  if(C.running.length) h += panel("আমার চলমান করয", "fa-solid fa-handshake", C.running.map(loanCard).join(""));
  h += myApps(C);
  h += prMemberPanel();
  h += '<div class="g2">' + panel("সাম্প্রতিক জমা", "fa-regular fa-clock", table(["রসিদ","তারিখ","ধরন","পরিমাণ",""], C.deps.slice().sort(byDateDesc).slice(0, 6).map(function(d){
      return '<tr><td class="mu">' + esc(d.receiptNo) + '</td><td>' + dLabel(d.date) + '</td><td>' + st(d.type) + '</td><td class="am g">' + tk(d.amount) + '</td><td>' + ib("rDep", d.id, "fa-solid fa-print", "রসিদ") + '</td></tr>';
    }), "এখনো কোনো জমা নেই")) +
    panel("সর্বশেষ নোটিশ", "fa-solid fa-bullhorn", noticeHeads(S.notices.slice(0, 4)), '<a class="pn-l" data-v="notices">সব দেখুন</a>') + '</div>';
  h += panel("সংগঠনের সার্বিক চিত্র", "fa-solid fa-building-columns", '<div class="mini4"><div><small>সক্রিয় সদস্য</small><b>' + num(P.members) + ' জন</b></div><div><small>মোট সঞ্চয়</small><b>' + tk(P.savings) + '</b></div><div><small>মোট করয বিতরণ</small><b>' + tk(P.disbursed) + '</b></div><div><small>চলমান করয</small><b>' + num(P.active) + 'টি</b></div><div><small>' + T("চলমান বকেয়া করয", "Outstanding karz") + '</small><b>' + (P.due == null ? "—" : tk(P.due)) + '</b><span class="m4s">' + (P.borrowers == null ? "—" : T(num(P.borrowers) + " জন সদস্যের কাছে", "with " + num(P.borrowers) + " member(s)")) + '</span></div></div>');
  return h;
}
function loanCard(l){
  var I = loanInfo(l);
  return '<div class="lc"><div class="lc-h"><div><b>' + esc(l.type) + '</b> <span class="mu">· ' + esc(l.receiptNo || "আবেদন") + '</span></div>' + st(l.status) + '</div>' +
    '<div class="lc-g"><div><small>করয পরিমাণ</small><b>' + tk(l.amount) + '</b></div><div><small>পরিশোধিত</small><b class="g">' + tk(I.paid) + '</b></div><div><small>বকেয়া</small><b class="r">' + tk(I.due) + '</b></div><div><small>মাসিক কিস্তি</small><b>' + tk(I.inst) + '</b></div><div><small>পরবর্তী কিস্তি</small><b>' + ymLabel(I.nextYM) + '</b></div></div>' +
    '<div class="lc-p"><div class="prog big"><i style="width:' + I.pct + '%"></i></div><span>' + I.pct + '% পরিশোধিত</span>' + (I.overdue ? '<span class="st red">বকেয়া কিস্তি ' + tk(I.overdue) + '</span>' : '') + '</div></div>';
}

/* ---------- Members ---------- */
VIEWS.members = function(){
  var f = S.mf === "terminated" ? "terminated" : "active", all = S.members.slice().sort(byMid), cA = all.filter(function(m){ return m.status === "active"; }).length;
  var list = all.filter(function(m){ return f === "active" ? m.status === "active" : m.status !== "active"; }), off = f !== "active";
  var emails = {}; S.members.forEach(function(m){ if(m.email) emails[lc(m.email)] = 1; });
  var reqs = S.users.filter(function(u){ return u.role !== "admin" && u.email && !emails[lc(u.email)]; });
  var dueMap = {}; dueList(fyOf(today()), curYM()).forEach(function(x){ dueMap[x.m.id] = x.due; });
  S.memCache = list;
  var h = '<div class="hero2 dh d-has">' + dArt("sm") + '<div class="dh-t"><h2>' + (off ? 'বাতিল ও মুছে ফেলা সদস্য' : 'সদস্য তালিকা') + '</h2><p>' + (off ? 'এদের পুরনো জমা, উত্তোলন ও করযের হিসাব সংরক্ষিত আছে — সদস্য তালিকায় দেখানো হয় না' : 'সক্রিয় সদস্যদের জমা, করয, পরিশোধ ও বকেয়া') + '</p></div><div class="dh-c">' +
    (off ? '<button class="bt bt-out" data-act="mfSet" data-f="active" type="button"><i class="fa-solid fa-arrow-left"></i> সক্রিয় সদস্য (' + num(cA) + ')</button>' : '<button class="bt bt-out mf-off" data-act="mfSet" data-f="terminated" type="button"><i class="fa-solid fa-box-archive"></i> বাতিল ও মুছে ফেলা (' + num(all.length - cA) + ')</button>') +
    btnGroup("mPrint", "mPdf", "csvMembers") + (off ? '' : '<button class="bt bt-out" data-act="idCardsAll" type="button"><i class="fa-regular fa-id-badge"></i> আইডি কার্ড</button><button class="bt bt-out" data-act="bulkLogin" type="button"><i class="fa-solid fa-users-gear"></i> সবার লগইন</button><button class="bt bt-blue" data-act="fMember" type="button"><i class="fa-solid fa-plus"></i> নতুন সদস্য</button>') + '</div></div>';
  if(reqs.length && !off) h += panel('অনলাইন নিবন্ধন অনুরোধ <span class="cnt">' + num(reqs.length) + '</span>', "fa-regular fa-user", table(["নাম","মোবাইল","প্রতিষ্ঠান","ইমেইল","তারিখ",""], reqs.map(function(u){
    return '<tr><td><b>' + esc(u.name) + '</b></td><td>' + esc(u.phone) + '</td><td>' + esc(u.school) + '</td><td class="mu">' + esc(u.email) + '</td><td class="mu">' + dLabel(tsDate(u.createdAt)) + '</td><td><button class="bt bt-green bt-sm" data-act="fMember" data-u="' + u.id + '" type="button"><i class="fa-solid fa-check"></i> সদস্য করুন</button> <button class="bt bt-outr bt-sm" data-act="dReq" data-id="' + u.id + '" type="button"><i class="fa-regular fa-trash-can"></i> বাতিল</button></td></tr>';
  })), "", "pn-hl");
  if(!off) h += muPanel();
  h += '<div class="pn">' + table(["সদস্য নং","নাম","মোবাইল","মাসিক কিস্তি","মোট জমা","সঞ্চয় স্থিতি","মোট করয","পরিশোধ","বকেয়া করয","বকেয়া চাঁদা","অবস্থা",""], list.map(function(m){
    var C = memberCalc(m.id), dc = dueMap[m.id] || 0;
    return '<tr data-row="' + esc(m.id) + '"><td class="mu">' + esc(m.memberId) + '</td><td><div class="mnm">' + avatar(m, 36) + nm(m) + '</div></td><td>' + esc(m.phone || "—") + '</td><td class="am">' + tk(m.monthly || SET("monthly")) + '</td><td class="am">' + tk(C.dep) + '</td><td class="am g">' + tk(C.bal) + '</td><td class="am">' + tk(C.loan) + '</td><td class="am g">' + tk(C.repaid) + '</td><td class="am ' + (C.due ? 'r' : 'mu') + '">' + tk(C.due) + '</td><td class="am ' + (dc ? 'r' : 'mu') + '">' + tk(dc) + '</td><td>' + (m.deleted ? '<span class="st red">মুছে ফেলা</span>' : st(m.status)) + '</td><td class="nw">' + ib("eMember", m.id, "fa-regular fa-pen-to-square", "সম্পাদনা") + '</td></tr>';
  }), (off ? "কোনো বাতিল বা মুছে ফেলা সদস্য নেই" : "এখনো কোনো সক্রিয় সদস্য নেই — উপরের “নতুন সদস্য” বাটন চাপুন")) + '</div>';
  return h;
};
function memTotRow(list){ var d = 0, w = 0, b = 0; list.forEach(function(m){ var C = memberCalc(m.id); d += C.dep; w += C.wd; b += C.bal; }); return '<tr style="font-weight:700;background:#f3f6f4"><td colspan="6" class="r">মোট (' + num(list.length) + ' জন)</td><td class="r">' + tk(d) + '</td><td class="r">' + tk(w) + '</td><td class="r">' + tk(b) + '</td><td colspan="4"></td></tr>'; }
function memPrint(){
  var list = S.memCache || S.members;
  printDoc("সদস্য তালিকা", '<div class="doc">' + docHead('মোট সদস্য<b>' + num(list.length) + ' জন</b>' + dLabel(today())) + '<div class="tt">সদস্য তালিকা</div><table class="tb"><tr><th>ক্রম</th><th>ছবি</th><th>সদস্য নং</th><th>নাম</th><th>মোবাইল</th><th class="r">মাসিক</th><th class="r">মোট জমা</th><th class="r">উত্তোলন</th><th class="r">সঞ্চয় স্থিতি</th><th class="r">করয</th><th class="r">পরিশোধ</th><th class="r">বকেয়া</th><th>অবস্থা</th></tr>' +
    list.map(function(m, i){ var C = memberCalc(m.id), ph = okImg(m.photo) ? '<img alt="" src="' + esc(m.photo) + '" style="width:38px;height:38px;border-radius:50%;object-fit:cover;display:block;margin:auto;border:1px solid #ddd"/>' : '<span style="width:38px;height:38px;border-radius:50%;background:#efebfd;color:#5b3fd6;display:grid;place-items:center;margin:auto;font-weight:700">' + esc(String(m.name || "?").trim().charAt(0)) + '</span>'; return '<tr><td>' + num(i + 1) + '</td><td style="padding:4px">' + ph + '</td><td>' + esc(m.memberId) + '</td><td>' + esc(m.name) + '</td><td>' + esc(m.phone || "") + '</td><td class="r">' + tk(m.monthly) + '</td><td class="r">' + tk(C.dep) + '</td><td class="r">' + tk(C.wd) + '</td><td class="r"><b>' + tk(C.bal) + '</b></td><td class="r">' + tk(C.loan) + '</td><td class="r">' + tk(C.repaid) + '</td><td class="r">' + tk(C.due) + '</td><td>' + esc((STM[m.status] || [m.status])[0]) + '</td></tr>'; }).join("") + memTotRow(list) + '</table>' + foot() + '</div>');
}

/* ---------- Member profile ---------- */
VIEWS.member = function(){ var m = memById(S.param); return m ? profileHTML(m) : '<div class="pn pend"><h2>সদস্য পাওয়া যায়নি</h2><button class="bt bt-blue" data-v="members" type="button">সদস্য তালিকা</button></div>'; };
VIEWS.profile = function(){ return S.me ? profileHTML(S.me) : vMemberHome(); };
function profileHTML(m){
  var C = memberCalc(m.id), adm = S.role === "admin", cfy = fyOf(today()), fy = +(S.pfy || cfy), now = curYM();
  var join = String(m.joinDate || "0000-00").slice(0, 7), paid = {}, pct = completeness(m), tab = S.pft || "statement";
  var MI = monInfo(C.deps); paid = MI.paid;
  var unpaid = [], dueAmt = 0; for(var x = (join > fyStartYM(cfy) ? join : fyStartYM(cfy)), g = 0; x <= now && g < 240; x = addMonths(x, 1), g++){ if(!monFull(MI, x) && m.status === "active"){ unpaid.push(x); dueAmt += monLeft(MI, x, monFee(m)); } }
  var h = adm ? '<div class="pf-top"><button class="bt-back" data-v="members" type="button"><i class="fa-solid fa-arrow-left"></i> ' + (m.status === "active" ? 'সদস্য তালিকা' : 'বাতিল ও মুছে ফেলা সদস্য') + '</button></div>' : '';
  if(!adm) h += memAlerts(m) + myApps(C);
  h += '<div class="pf"><aside class="pn pf-l pf-idd"><div class="pfh"><i class="pfh-bg"></i><i class="pfh-top"></i><div class="pfh-hd"><span class="pfh-lg">' + idLogo() + '</span><b>Teachers Welfare<br/>Karz Hasanah</b></div><div class="pf-ph">' + avatar(m, 128) + (adm ? '<button class="pf-cam" data-act="pfPhoto" data-id="' + m.id + '" title="ছবি আপলোড" type="button"><i class="fa-solid fa-camera"></i></button><input accept="image/*" class="hide" data-id="' + m.id + '" id="pfFile" name="pfPhotoFile" type="file"/>' : '') + '</div>' +
    '<h2>' + esc(m.name) + '</h2><div class="pf-id">' + esc(m.memberId) + '</div>' + st(m.status) + '<i class="pfh-cl"></i><i class="pfh-cr"></i></div>' +
    '<div class="pf-kv">' + (C.join ? '<div><span>সদস্য ফি প্রদান</span><b>' + tk(C.join) + '</b></div>' : '') + (C.ops ? '<div><span>পরিচালনা খরচ প্রদান</span><b>' + tk(C.ops) + '</b></div>' : '') + '<div><span>যোগদান</span><b>' + (m.joinDate ? dLabel(m.joinDate) : '—') + '</b></div><div><span>মাসিক কিস্তি</span><b>' + tk(m.monthly || SET("monthly")) + '</b></div><div><span>মোবাইল</span><b>' + esc(m.phone || "—") + '</b></div><div><span>প্রতিষ্ঠান</span><b>' + esc(m.school || "—") + '</b></div></div>' +
    '<div class="pf-cmp"><small><i class="fa-regular fa-file-lines"></i> সদস্য ফরম পূরণ: <b>' + bnd(pct) + '%</b> — <a data-act="pfTab" data-t="form">বিস্তারিত দেখুন →</a></small><div class="prog big"><i style="width:' + pct + '%"></i></div></div>';
  if(adm && m.deleted){
    h += '<div class="pf-act"><button class="bt bt-blue full" data-act="bStmt" data-id="' + m.id + '" type="button"><i class="fa-solid fa-file-invoice-dollar"></i> হিসাব বিবরণী (স্টেটমেন্ট)</button><button class="bt bt-out full" data-act="yStmt" data-id="' + m.id + '" type="button"><i class="fa-solid fa-calendar-check"></i> বার্ষিক স্টেটমেন্ট (PDF)</button></div>' +
      '<p class="pf-term">অ্যাকাউন্ট মুছে ফেলা হয়েছে' + (m.deletedOn ? ': ' + dLabel(m.deletedOn) : '') + ' — ব্যক্তিগত তথ্য ও লগইন নেই, শুধু হিসাবের রেকর্ড সংরক্ষিত।</p>';
  } else if(adm){
    h += '<div class="pf-act">' +
      '<button class="bt bt-green" data-act="fDeposit" data-m="' + m.id + '" type="button"><i class="fa-solid fa-plus"></i> মাসিক জমা</button>' +
      '<button class="bt bt-purple" data-act="fDeposit" data-m="' + m.id + '" data-t="onetime" type="button"><i class="fa-solid fa-plus"></i> এককালীন জমা</button>' +
      (C.join ? '' : '<button class="bt bt-out full jf-btn" data-act="fDeposit" data-m="' + m.id + '" data-t="join" type="button"><i class="fa-solid fa-id-card-clip"></i> সদস্য ফি নিন' + (+SET("joinFee") ? ' (' + tk(SET("joinFee")) + ')' : '') + '</button>') +
      '<button class="bt bt-red" data-act="fWithdraw" data-m="' + m.id + '" type="button"><i class="fa-solid fa-arrow-up"></i> উত্তোলন</button>' +
      '<button class="bt bt-out" data-act="fDetail" data-id="' + m.id + '" type="button"><i class="fa-regular fa-pen-to-square"></i> সম্পাদনা</button>' +
      '<button class="bt bt-blue full" data-act="bStmt" data-id="' + m.id + '" type="button"><i class="fa-solid fa-file-invoice-dollar"></i> হিসাব বিবরণী (স্টেটমেন্ট)</button><button class="bt bt-out full" data-act="yStmt" data-id="' + m.id + '" type="button"><i class="fa-solid fa-calendar-check"></i> বার্ষিক স্টেটমেন্ট (PDF)</button>' +
      '<button class="bt bt-orange full" data-act="fLoan" data-m="' + m.id + '" type="button"><i class="fa-regular fa-heart"></i> করযে হাসানাহ প্রদান</button>' +
      (C.running.length ? '<button class="bt bt-teal full" data-act="fRepay" data-l="' + C.running[0].id + '" type="button"><i class="fa-regular fa-money-bill-1"></i> কিস্তি গ্রহণ</button>' : '') +
      '<button class="bt bt-out full" data-act="pfPhoto" data-id="' + m.id + '" type="button"><i class="fa-regular fa-image"></i> ছবি আপলোড / পরিবর্তন</button>' +
      '<button class="bt bt-out full" data-act="idView" data-id="' + m.id + '" type="button"><i class="fa-regular fa-id-badge"></i> সদস্য আইডি কার্ড</button>' +
      (m.status === "active" ? '<button class="bt bt-purple full" data-act="mkLogin" data-id="' + m.id + '" type="button"><i class="fa-solid fa-key"></i> ' + (m.loginAt ? 'লগইন লিংক আবার পাঠান' : 'লগইন অ্যাকাউন্ট খুলুন') + '</button>' : '') +
      (m.status === "active" ? '<button class="bt bt-outr full" data-act="tStatus" data-id="' + m.id + '" type="button"><i class="fa-solid fa-xmark"></i> সদস্যপদ বাতিল (Terminate)</button>' : '<button class="bt bt-outg full" data-act="tStatus" data-id="' + m.id + '" type="button"><i class="fa-solid fa-rotate-left"></i> পুনরায় সক্রিয় করুন</button>') + (S.role === "admin" && !m.deleted ? '<button class="bt bt-outr full" data-act="mDel" data-id="' + m.id + '" type="button"><i class="fa-regular fa-trash-can"></i> সদস্য মুছুন (অ্যাকাউন্ট ডিলিট)</button>' : '') + '</div>';
    if(m.status === "terminated") h += '<p class="pf-term">সদস্যপদ বাতিল' + (m.terminatedOn ? ': ' + dLabel(m.terminatedOn) : '') + (C.bal > 0 ? ' · ফেরতযোগ্য সঞ্চয় ' + tk(C.bal) : '') + '</p>';
  } else {
    h += '<div class="pf-act"><button class="bt bt-purple full" data-v="apply" type="button"><i class="fa-regular fa-pen-to-square"></i> ঋণের আবেদন</button><button class="bt bt-blue full" data-act="bStmt" data-id="' + m.id + '" type="button"><i class="fa-solid fa-file-invoice-dollar"></i> হিসাব বিবরণী (স্টেটমেন্ট)</button><button class="bt bt-out full" data-act="yStmt" data-id="' + m.id + '" type="button"><i class="fa-solid fa-calendar-check"></i> বার্ষিক স্টেটমেন্ট (PDF)</button><button class="bt bt-teal full" data-v="ft" type="button"><i class="fa-solid fa-people-arrows"></i> ফান্ড ট্রান্সফার (সদস্যকে করয)</button><button class="bt bt-out full" data-act="idView" data-id="' + m.id + '" type="button"><i class="fa-regular fa-id-badge"></i> আমার আইডি কার্ড</button><button class="bt bt-out full" data-act="pwChange" type="button"><i class="fa-solid fa-key"></i> পাসওয়ার্ড পরিবর্তন</button><button class="bt bt-out full mu-btn" data-act="fMyUpd" type="button"><i class="fa-solid fa-user-pen"></i> সদস্য ফরম হালনাগাদ' + (muMine("pending") ? ' <em class="mu-dot">অপেক্ষমাণ</em>' : '') + '</button></div>' + muNote();
  }
  h += '</aside><div class="pf-r"><div class="pf-k">' +
    kpi({c:"green", l:"সঞ্চয় স্থিতি", v:tk(C.bal), i:"fa-solid fa-download", f1:"মোট জমা " + tk(C.dep) + " · কিস্তি " + num(C.monthlyCount), f2:"উত্তোলন: " + tk(C.wd)}) +
    kpi({c:"orange", l:"করযে হাসানাহ গ্রহণ", v:tk(C.loan), i:"fa-regular fa-heart", f1:"মোট করয: " + num(C.loans.filter(isOut).length) + "টি", f2:"চলমান: " + num(C.running.length)}) +
    kpi({c:"teal", l:"করয পরিশোধ / বকেয়া", v:tk(C.repaid), i:"fa-solid fa-arrow-trend-up", f1:"বকেয়া করয:", f2:'<b class="' + (C.due ? 'r' : 'g') + '">' + tk(C.due) + '</b>'}) +
    kpi({c:"orange", l:"উত্তোলন", v:tk(C.wd), i:"fa-solid fa-arrow-up", f1:"উত্তোলন সংখ্যা: " + num(C.wds.length), f2:""}) +
    kpi({c:"blue", l:"বর্তমান সঞ্চয় স্থিতি", v:tk(C.bal), i:"fa-solid fa-wallet", f1:"জমা − উত্তোলন", f2:""}) +
    kpi({c:"red", l:"বকেয়া কিস্তি", v:tk(dueAmt), i:"fa-regular fa-clock", f1:num(unpaid.length) + " মাস", f2:unpaid.length ? '<span class="st red">বকেয়া</span>' : '<span class="st green">হালনাগাদ</span>'}) + '</div>';
  if(C.running.length) h += panel("চলমান করযে হাসানাহ", "fa-regular fa-heart", C.running.map(loanCard).join(""));
  h += guarPanel(m);
  var fo = fyList().map(function(y){ return '<option value="' + y + '"' + (y === fy ? ' selected="selected"' : '') + '>অর্থবছর ' + fyLabel(y) + '</option>'; }).join(""), cells = "";
  for(var i = 0; i < 12; i++){
    var ym = addMonths(fyStartYM(fy), i), pv = paid[ym], full = monFull(MI, ym), cls = full ? "pd" : (ym < join || ym > now || m.status !== "active" ? (pv ? "pd" : "na") : "du");
    cells += '<div class="mc ' + cls + '"><b>' + MON[+ym.slice(5) - 1] + '</b><small>' + (pv && !full ? tk(pv) + ' · বাকি ' + tk(monLeft(MI, ym, monFee(m))) : pv ? tk(pv) : (cls === "du" ? "বকেয়া" : "—")) + '</small></div>';
  }
  h += '<div class="pn"><div class="pn-h"><h3><i class="fa-regular fa-calendar"></i> মাসিক কিস্তির অবস্থা</h3><span class="live"><i></i></span><select class="sel" data-bind="pfy">' + fo + '</select></div><div class="mg">' + cells + '</div></div>';
  var TABS = [["statement","স্টেটমেন্ট","fa-solid fa-file-invoice"],["form","সদস্য ফরম","fa-regular fa-id-card"],["deps","জমার ইতিহাস",""],["karz","করযে হাসানাহ",""],["reps","কিস্তি পরিশোধ",""],["wds","উত্তোলন",""]];
  var PT = pfTab(m, C, tab);
  h += '<div class="pn"><div class="pf-tabs">' + TABS.map(function(t){ return '<button class="' + (t[0] === tab ? 'on' : '') + '" data-act="pfTab" data-t="' + t[0] + '" type="button">' + (t[2] ? '<i class="' + t[2] + '"></i> ' : '') + t[1] + '</button>'; }).join("") + '</div>' +
    '<div class="pf-tb">' + (tab === "form" ? (adm ? '<button class="bt bt-teal bt-sm" data-act="fDetail" data-id="' + m.id + '" type="button"><i class="fa-regular fa-pen-to-square"></i> সদস্য ফরম হালনাগাদ</button>' : '<span></span>') + '<div class="vh-r"><button class="bt bt-out bt-sm" data-act="pfForm" data-id="' + m.id + '" type="button"><i class="fa-solid fa-print"></i> ফরম প্রিন্ট</button></div>' : btnGroup("pfPrint", "pfPdf", "pfExcel")) + '</div>' + PT.html + '</div>';
  h += '</div></div>';
  S.pfCache = {m: m, T: T};
  return h;
}
function pfTab(m, C, tab){
  if(tab === "form"){
    var html = MFORM.map(function(sec){
      return '<div class="fd-s"><h4><i class="' + sec[1] + '"></i> ' + sec[0] + '</h4><div class="fd-g">' + sec[2].map(function(f){
        var v = m[f[0]]; if(f[2] === "date" && v) v = dLabel(v); if(f[0] === "monthly") v = tk(v || SET("monthly"));
        return '<div class="' + (f[2] === "area" ? 'w2' : '') + '"><small>' + f[1].replace(" *", "") + '</small><b>' + (String(v == null ? "" : v).trim() ? esc(v) : '<span class="mu">—</span>') + '</b></div>';
      }).join("") + '</div></div>';
    }).join("");
    return {html: html, title: "সদস্য ফরম", heads: [], rows: [], csv: [["Field","Value"]].concat(mformKeys().map(function(k){ return [k, m[k] || ""]; }))};
  }
  var heads, rows = [], cs = [], title;
  if(tab === "statement"){
    title = "সঞ্চয় স্টেটমেন্ট"; heads = ["তারিখ","বিবরণ","জমা (+)","উত্তোলন (−)","স্থিতি"];
    var E = [];
    C.deps.forEach(function(d){ E.push({d: d.date, t: (d.type === "monthly" ? "মাসিক জমা — " + ymLabel(d.month) : (DT[d.type] || "জমা")) + " (" + d.receiptNo + ")", i: +d.amount || 0, o: 0}); });
    C.wds.forEach(function(w){ E.push({d: w.date, t: "সঞ্চয় উত্তোলন (" + w.receiptNo + ")" + (w.reason ? " — " + w.reason : ""), i: 0, o: +w.amount || 0}); });
    E.sort(function(a, b){ return String(a.d || "").localeCompare(String(b.d || "")); });
    var b = 0;
    E.forEach(function(e){ b += e.i - e.o; rows.push([dLabel(e.d), esc(e.t), e.i ? tk(e.i) : "", e.o ? tk(e.o) : "", '<b>' + tk(b) + '</b>']); cs.push([e.d, e.t, e.i, e.o, b]); });
  } else if(tab === "deps"){
    title = "জমার ইতিহাস"; heads = ["রসিদ","তারিখ","ধরন","মাস","মাধ্যম","পরিমাণ",""];
    C.deps.concat(C.opsList || []).sort(byDateDesc).forEach(function(d){ rows.push([esc(d.receiptNo), dLabel(d.date), st(d.type), d.month ? ymLabel(d.month) : "—", esc(d.method || ""), '<span class="am g">' + tk(d.amount) + '</span>', ib("rDep", d.id, "fa-solid fa-print", "রসিদ")]); cs.push([d.receiptNo, d.date, DT[d.type], d.month, d.method, d.amount]); });
  } else if(tab === "karz"){
    title = "করযে হাসানাহ"; heads = ["নং","তারিখ","ধরন","পরিমাণ","কিস্তি","পরিশোধ","বকেয়া","অবস্থা",""];
    C.loans.slice().sort(byDateDesc).forEach(function(l){ var I = loanInfo(l); rows.push([esc(l.receiptNo || "আবেদন"), dLabel(l.date), esc(l.type), '<span class="am">' + tk(l.amount) + '</span>', tk(I.inst), isOut(l) ? prog(I.pct) : "—", isOut(l) ? '<span class="am ' + (I.due ? 'r' : 'mu') + '">' + tk(I.due) + '</span>' : "—", st(l.status), isOut(l) ? ib("rLoan", l.id, "fa-solid fa-print", "রসিদ") : ib("pApp", l.id, "fa-solid fa-print", "আবেদন")]); cs.push([l.receiptNo, l.date, l.type, l.amount, I.inst, I.paid, isOut(l) ? I.due : "", l.status]); });
  } else if(tab === "reps"){
    title = "কিস্তি পরিশোধ"; heads = ["রসিদ","তারিখ","করয নং","মাধ্যম","পরিমাণ","অবশিষ্ট",""];
    C.reps.slice().sort(byDateDesc).forEach(function(r){ rows.push([esc(r.receiptNo), dLabel(r.date), esc(r.loanNo), esc(r.method || ""), '<span class="am g">' + tk(r.amount) + '</span>', tk(r.dueAfter), ib("rRep", r.id, "fa-solid fa-print", "রসিদ")]); cs.push([r.receiptNo, r.date, r.loanNo, r.method, r.amount, r.dueAfter]); });
  } else {
    title = "উত্তোলন"; heads = ["রসিদ","তারিখ","কারণ","মাধ্যম","পরিমাণ",""];
    C.wds.slice().sort(byDateDesc).forEach(function(w){ rows.push([esc(w.receiptNo), dLabel(w.date), esc(w.reason || "—"), esc(w.method || ""), '<span class="am r">' + tk(w.amount) + '</span>', ib("rWd", w.id, "fa-solid fa-print", "রসিদ") + (S.role === "admin" ? " " + ib("dWd", w.id, "fa-solid fa-trash", "মুছুন", "red") : "")]); cs.push([w.receiptNo, w.date, w.reason, w.method, w.amount]); });
  }
  var trs = rows.map(function(r){ return '<tr>' + r.map(function(c){ return '<td>' + c + '</td>'; }).join("") + '</tr>'; });
  return {html: table(heads, trs, "কোনো তথ্য নেই"), title: title, heads: heads, rows: rows, csv: [heads.filter(Boolean)].concat(cs)};
}
function fDetail(id){
  var m = memById(id); if(!m) return;
  var html = MFORM.map(function(sec){
    return '<div class="sec-h"><i class="' + sec[1] + '"></i> ' + sec[0] + '</div>' + sec[2].map(function(f){
      var k = f[0], v = m[k] == null ? "" : m[k], req = f[3] ? ' required="required"' : '';
      if(f[2] === "area") return fta(k, f[1], v, 'maxlength="300"' + req);
      if(f[2].indexOf("sel:") === 0) return fsel(k, f[1], '<option value="">—</option>' + f[2].slice(4).split("|").map(function(o){ return '<option' + (o === v ? ' selected="selected"' : '') + '>' + o + '</option>'; }).join(""));
      return fx(k, f[1], v, f[2], (f[2] === "number" ? 'min="0"' : 'maxlength="120"') + req);
    }).join("");
  }).join("");
  openM('<form class="mform" data-form="detail" data-id="' + m.id + '"><div class="mx"><h3>সদস্য ফরম হালনাগাদ <small class="mu">' + esc(m.memberId) + '</small></h3><button class="mx-x" data-act="mclose" type="button"><i class="fa-solid fa-xmark"></i></button></div><div class="mb"><div class="frm">' + html + '</div></div><div class="mft"><button class="bt bt-ghost" data-act="mclose" type="button">বাতিল</button><button class="bt bt-teal" type="submit">সংরক্ষণ</button></div></form>', "mm wide");
}
/* savings that must stay while karz is due: the outstanding karz itself (never more than the savings) */
function savHold(m, C){ C = C || memberCalc(m.id); return Math.max(0, Math.min(C.bal, C.due)); }
function fWithdraw(mid){
  var m = memById(mid); if(!m) return; var C = memberCalc(m.id), hold = savHold(m, C), free = Math.max(0, C.bal - hold);
  if(C.bal <= 0){ toast("এই সদস্যের উত্তোলনযোগ্য কোনো সঞ্চয় নেই।"); return; }
  openM('<form class="mform" data-form="withdraw" data-id="' + m.id + '"><div class="mx"><h3>সঞ্চয় উত্তোলন</h3><button class="mx-x" data-act="mclose" type="button"><i class="fa-solid fa-xmark"></i></button></div><div class="mb">' +
    '<div class="wd-h">' + avatar(m, 44) + '<div><b>' + esc(m.name) + '</b><small>' + esc(m.memberId) + '</small></div><div class="wd-b"><small>সঞ্চয় স্থিতি</small><b>' + tk(C.bal) + '</b></div></div>' +
    (hold > 0 ? '<div class="warn"><i class="fa-solid fa-triangle-exclamation"></i> সদস্যের ' + tk(C.due) + ' করয বকেয়া আছে — তাই সঞ্চয়ের ' + tk(hold) + ' আটকে আছে। এখন তোলা যাবে <b>' + tk(free) + '</b>। এর বেশি তুলতে হলে কারণ লিখে নিশ্চিত করতে হবে (যেমন সদস্যপদ ছাড়ার সময় সঞ্চয় থেকে করয সমন্বয়)।</div>' : '') +
    '<div class="frm" style="margin-top:12px">' + fx("amount", "উত্তোলনের পরিমাণ (৳) *", hold > 0 ? free || "" : C.bal, "number", 'min="1" max="' + C.bal + '" required="required"') + fx("date", "তারিখ", today(), "date") +
    fsel("reason", "কারণ", opts(["সদস্যপদ বাতিল — সঞ্চয় ফেরত", "আংশিক উত্তোলন", "করয সমন্বয়", "অন্যান্য"])) + fsel("method", "মাধ্যম", opts(METHODS)) + fta("note", "মন্তব্য", "", 'maxlength="200"') + '</div></div>' +
    '<div class="mft"><button class="bt bt-ghost" data-act="mclose" type="button">বাতিল</button><button class="bt bt-red" type="submit">উত্তোলন নিশ্চিত করুন</button></div></form>', "mm");
}
function pfPrintTab(){
  var P = S.pfCache; if(!P) return; var m = P.m, T = P.T;
  if(S.pft === "form"){ pMemberForm(m.id); return; }
  if(!S.pft || S.pft === "statement"){ pStatement(m.id); return; }
  printDoc(T.title + " — " + m.name, '<div class="doc">' + docHead('সদস্য<b>' + esc(m.memberId) + '</b>' + dLabel(today())) + '<div class="tt">' + T.title + '</div>' + kvRows([["সদস্যের নাম", esc(m.name)], ["সদস্য নং", esc(m.memberId)]]) +
    '<table class="tb"><tr>' + T.heads.filter(Boolean).map(function(x){ return '<th>' + x + '</th>'; }).join("") + '</tr>' + (T.rows.map(function(r){ return '<tr>' + r.slice(0, T.heads.filter(Boolean).length).map(function(c){ return '<td>' + c + '</td>'; }).join("") + '</tr>'; }).join("") || '<tr><td>কোনো তথ্য নেই</td></tr>') + '</table>' + foot() + '</div>');
}
function pMemberForm(id){
  var m = memById(id); if(!m) return;
  var ph = okImg(m.photo) ? '<img alt="" src="' + esc(m.photo) + '" style="width:92px;height:108px;object-fit:cover;border:1px solid #ccc;border-radius:6px"/>' : '<div style="width:92px;height:108px;border:1px dashed #999;border-radius:6px;display:flex;align-items:center;justify-content:center;color:#999;font-size:12px">ছবি</div>';
  var cell = function(f){ var v = m[f[0]]; if(f[2] === "date" && v) v = dLabel(v); if(f[0] === "monthly") v = tk(v || SET("monthly")); return '<td>' + f[1].replace(" *", "") + '</td><td>' + (String(v == null ? "" : v).trim() ? '<b>' + esc(v) + '</b>' : '<span class="ln"></span>') + '</td>'; };
  var body = MFORM.map(function(sec){ var F = sec[2], rows = ""; for(var i = 0; i < F.length; i += 2){ rows += '<tr>' + cell(F[i]) + (F[i + 1] ? cell(F[i + 1]) : '<td></td><td></td>') + '</tr>'; } return '<h3>' + sec[0] + '</h3><table class="fl fl2">' + rows + '</table>'; }).join("");
  printDoc("সদস্য ফরম — " + m.name, '<div class="doc fit1">' + docHead('সদস্য নং<b>' + esc(m.memberId) + '</b>' + dLabel(today())) + '<div class="tt">সদস্য ভর্তি ফরম</div><div style="display:flex;justify-content:space-between;gap:16px;align-items:flex-start"><div style="flex:1">' + kvRows([["সদস্যের নাম", esc(m.name)], ["সদস্য নং", esc(m.memberId)], ["অবস্থা", esc((STM[m.status] || [m.status])[0])]]) + '</div>' + ph + '</div>' + body +
    '<h3>অঙ্গীকারনামা</h3><p style="font-size:11.5px">আমি এই মর্মে অঙ্গীকার করছি যে, উপরের সকল তথ্য সত্য। আমি ' + esc(SET("orgBn")) + '-এর সকল নিয়ম-নীতি মেনে চলব এবং নিয়মিত মাসিক কিস্তি পরিশোধ করব।</p><div class="sg"><div>সদস্যের স্বাক্ষর</div><div>নমিনির স্বাক্ষর</div><div>কোষাধ্যক্ষ</div><div>সভাপতি</div></div>' + foot() + '</div>');
}
function rWd(id){
  var w = findIn(S.wds, id); if(!w){ toast("রসিদ লোড হচ্ছে, একটু পর আবার চেষ্টা করুন।"); return; }
  var m = rcM(w.memberRef, w.memberName, w.memberId);
  var body = rcMember(m) + rcAmt("উত্তোলিত টাকা", w.amount, 'সদস্য <b>' + esc(m.name) + '</b>-কে তাঁর সঞ্চয় হিসাব থেকে ' + esc(w.reason || "উত্তোলন") + ' বাবদ প্রদান করা হলো।', "প্রদত্ত", w.date) +
    rcT("উত্তোলনের বিবরণ") + rcKV([["কারণ", esc(w.reason || "—")], ["পরিশোধের মাধ্যম", esc(w.method || "—")], ["উত্তোলনের পর সঞ্চয় স্থিতি", tk(w.balAfter)], ["প্রদানকারী", esc(w.byName || "কোষাধ্যক্ষ")], ["মন্তব্য", esc(w.note || "—")], ["রসিদ নং", esc(w.receiptNo)]]) +
    rcSummary(m) + rcKarz(m) + '<div class="two">' + rcRecent(m) + rcGrid(m, w.date) + '</div>';
  printRcpt("উত্তোলন রসিদ " + w.receiptNo, rcDoc({vid: "w" + w.id, pill: "উত্তোলন রসিদ", no: w.receiptNo, date: w.date, amount: w.amount, by: w.byName, body: body, sign: ["গ্রহীতার স্বাক্ষর", "কোষাধ্যক্ষ", "সভাপতি"]}));
}

/* ---------- Deposits ---------- */
VIEWS.deposits = function(){
  var ym = S.dym, t = S.dtp, now = curYM(), td = today();
  var list = allDeps().filter(function(d){ return (!ym || d.month === ym || String(d.date || "").slice(0, 7) === ym) && (t === "all" || d.type === t); }).sort(byDateDesc);
  var h = '<div class="kg">' +
    kpi({c:"green", l:"এ মাসের আদায়", v:tk(sum(S.deposits.filter(function(d){ return String(d.date || "").slice(0, 7) === now; }))), i:"fa-solid fa-calendar", f1:ymLabel(now), f2:""}) +
    kpi({c:"blue", l:"আজকের আদায়", v:tk(sum(S.deposits.filter(function(d){ return d.date === td; }))), i:"fa-solid fa-sun", f1:dLabel(td), f2:""}) +
    kpi({c:"indigo", l:"মোট সঞ্চয় ও জমা", v:tk(sum(S.deposits)), i:"fa-solid fa-piggy-bank", f1:"মোট রসিদ:", f2:"<b>" + num(S.deposits.length) + "টি</b>"}) +
    kpi({c:"red", l:"এ মাসে জমা দেননি", v:num(defaulters(now).length) + " জন", i:"fa-solid fa-user-xmark", f1:"তাগাদা তালিকা", f2:'<a data-v="dashboard">দেখুন</a>'}) + '</div>';
  h += '<div class="vh"><div class="vh-r"><label class="lb">মাস</label><input class="inp" data-bind="dym" type="month" value="' + esc(ym) + '"/><select class="sel" data-bind="dtp"><option value="all">সব ধরন</option>' + Object.keys(DT).map(function(k){ return '<option value="' + k + '"' + (t === k ? ' selected="selected"' : '') + '>' + DT[k] + '</option>'; }).join("") + '</select>' + (ym || t !== "all" ? '<button class="bt bt-ghost bt-sm" data-act="clrDep" type="button">ফিল্টার মুছুন</button>' : '') + '</div><div class="vh-r"><button class="bt bt-ghost" data-act="csvDeposits" type="button"><i class="fa-solid fa-file-csv"></i> CSV</button><button class="bt bt-green" data-act="fDeposit" type="button"><i class="fa-solid fa-plus"></i> নতুন জমা গ্রহণ</button></div></div>';
  h += panel("জমার তালিকা <span class=\"mu\">(" + num(list.length) + "টি · " + tk(sum(list)) + ")</span>", "fa-solid fa-hand-holding-dollar", table(["রসিদ নং","তারিখ","সদস্য","ধরন","মাস","মাধ্যম","পরিমাণ",""], list.map(function(d){
    return '<tr><td><b>' + esc(d.receiptNo) + '</b></td><td>' + dLabel(d.date) + '</td><td>' + nm(d) + '<br/><small class="mu">' + esc(d.memberId) + '</small></td><td>' + st(d.type) + '</td><td>' + (d.month ? ymLabel(d.month) : '—') + '</td><td class="mu">' + esc(d.method) + '</td><td class="am g">' + tk(d.amount) + '</td><td class="nw">' + ib("rDep", d.id, "fa-solid fa-print", "রসিদ") + ' ' + ib("dDep", d.id, "fa-solid fa-trash", "মুছুন", "red") + '</td></tr>';
  }), "কোনো জমা পাওয়া যায়নি"));
  return h;
};

/* ---------- Loans ---------- */
VIEWS.loans = function(){
  var f = S.lf, c = function(s){ return S.loans.filter(function(l){ return s === "all" || l.status === s; }).length; };
  var list = S.loans.filter(function(l){ return f === "all" || l.status === f; }).sort(byDateDesc), T = totals();
  var h = '<div class="kg">' +
    kpi({c:"orange", l:"মোট করয বিতরণ", v:tk(T.disb), i:"fa-solid fa-handshake", f1:"করয সংখ্যা:", f2:"<b>" + num(S.loans.filter(isOut).length) + "টি</b>"}) +
    kpi({c:"green", l:"মোট আদায়", v:tk(T.rep), i:"fa-solid fa-circle-check", f1:"পরিশোধিত করয:", f2:"<b>" + num(c("closed")) + "টি</b>"}) +
    kpi({c:"red", l:"চলমান বকেয়া", v:tk(T.due), i:"fa-regular fa-clock", f1:"চলমান করয:", f2:"<b>" + num(c("running")) + "টি</b>"}) +
    kpi({c:"teal", l:"করযযোগ্য কোটা", v:tk(T.quota), i:"fa-solid fa-chart-pie", f1:"তহবিল স্থিতি:", f2:"<b>" + tk(T.bal) + "</b>"}) + '</div>';
  h += '<div class="vh"><div class="tabs2">' + tabBtn("lf", "pending", "আবেদন", c("pending")) + tabBtn("lf", "running", "চলমান", c("running")) + tabBtn("lf", "closed", "পরিশোধিত", c("closed")) + tabBtn("lf", "rejected", "বাতিল", c("rejected")) + tabBtn("lf", "all", "সব", c("all")) + '</div><div class="vh-r"><button class="bt bt-ghost" data-act="csvLoans" type="button"><i class="fa-solid fa-file-csv"></i> CSV</button><button class="bt bt-purple" data-act="fLoan" type="button"><i class="fa-solid fa-plus"></i> নতুন করয</button></div></div>';
  h += panel("করযে হাসানাহ তালিকা", "fa-solid fa-list-ul", table(["নং","তারিখ","সদস্য","ধরন","পরিমাণ","মেয়াদ / কিস্তি","পরিশোধ","বকেয়া","স্ট্যাটাস",""], list.map(function(l){
    var I = loanInfo(l), a = "";
    if(l.status === "pending") a = '<button class="bt bt-out bt-sm" data-act="gAssign" data-id="' + l.id + '" type="button"><i class="fa-solid fa-user-shield"></i> জামিনদার</button> <button class="bt bt-green bt-sm" data-act="aApprove" data-id="' + l.id + '" type="button">অনুমোদন</button> <button class="bt bt-red bt-sm" data-act="aReject" data-id="' + l.id + '" type="button">বাতিল</button> ' + ib("pApp", l.id, "fa-solid fa-print", "আবেদন প্রিন্ট");
    else if(l.status === "running") a = '<button class="bt bt-teal bt-sm" data-act="fRepay" data-l="' + l.id + '" type="button">কিস্তি</button> ' + ib("rLoan", l.id, "fa-solid fa-print", "রসিদ");
    else if(l.status === "closed") a = ib("rLoan", l.id, "fa-solid fa-print", "রসিদ");
    if(!(+l.paid)) a += ' ' + ib("dLoan", l.id, "fa-solid fa-trash", "মুছুন", "red");
    return '<tr><td><b>' + esc(l.receiptNo || "আবেদন") + '</b></td><td>' + dLabel(l.date) + '</td><td>' + nm(l) + '<br/><small class="mu">' + esc(l.memberId) + '</small>' + (l.status === "pending" ? '<br/>' + gStat(l) : '') + '</td><td>' + esc(l.type) + '</td><td class="am">' + tk(l.amount) + (l.topups && l.topups.length ? '<br/><small class="mu">মূল ' + tk((+l.amount || 0) - topSum(l)) + ' + যুক্ত ' + tk(topSum(l)) + '</small>' : '') + '</td><td>' + num(l.months) + ' মাস<br/><small class="mu">' + tk(I.inst) + '/মাস</small></td><td>' + (isOut(l) ? prog(I.pct) : '—') + '</td><td class="am ' + (I.due && isOut(l) ? 'r' : 'mu') + '">' + (isOut(l) ? tk(I.due) : '—') + (I.overdue ? '<br/><small class="r">বকেয়া কিস্তি ' + tk(I.overdue) + '</small>' : '') + '</td><td>' + st(l.status) + (l.rejectReason ? '<br/><small class="r">' + esc(l.rejectReason) + '</small>' : '') + '</td><td class="nw">' + a + '</td></tr>';
  }), "এই তালিকায় কোনো করয নেই"));
  return h;
};

/* ---------- Apply ---------- */
VIEWS.apply = function(){
  var adm = S.role === "admin", m = adm ? memById(S.applyM) : S.me;
  if(!adm && !S.me) return vMemberHome();
  var h = '<form class="pn" data-calc="loan" data-form="loan"><div class="pn-h"><h3><i class="fa-solid fa-file-pen"></i> করযে হাসানাহ আবেদন</h3><button class="bt bt-ghost bt-sm" data-act="pBlank" type="button"><i class="fa-solid fa-print"></i> খালি ফর্ম</button></div><div class="pn-b"><div class="ap"><div class="frm">';
  h += adm ? '<div class="f full"><label>সদস্য *</label><select name="member" required="required">' + memOpts(m && m.id, true) + '</select></div><div class="f full hide topb" id="topBox"></div>' : '<div class="f full"><label>আবেদনকারী</label><div class="ro">' + avatar(m, 34) + ' <b>' + esc(m.name) + '</b> <span class="mu">' + esc(m.memberId) + '</span></div></div>';
  h += '<div class="f"><label>ঋণের ধরন *</label><select name="type">' + opts(LTYPES) + '</select></div>' +
    '<div class="f"><label>পরিমাণ (টাকা) *</label><input max="' + SET("maxAmount") + '" min="1000" name="amount" required="required" step="1" type="number"/></div>' +
    '<div class="f"><label>কিস্তির মেয়াদ (মাস) *</label><input max="' + SET("maxMonths") + '" min="1" name="months" required="required" type="number" value="10"/></div>' +
    (adm ? '<div class="f"><label>তারিখ</label><input name="date" type="date" value="' + today() + '"/></div>' : '<div class="f"><label>মোবাইল</label><input disabled="disabled" value="' + esc(m.phone || "") + '"/></div>') +
    (adm ? '<div class="f full"><label>জামিনদার সদস্য *</label><select name="guarantor" required="required">' + memOpts("", true) + '</select></div>' : '<div class="f full"><label>জামিনদার সদস্যের নাম ও আইডি *</label><input maxlength="100" name="guarantorText" required="required"/></div>') +
    '<div class="f full"><label>ঋণের কারণ *</label><textarea maxlength="600" name="reason" required="required" rows="3"></textarea></div>' +
    (adm ? '<div class="f full"><label>প্রক্রিয়া</label><div class="rad"><label><input checked="checked" name="mode" type="radio" value="running"/> সরাসরি অনুমোদন ও বিতরণ</label><label><input name="mode" type="radio" value="pending"/> আবেদন হিসেবে রাখুন</label></div></div>' : '') +
    '<label class="agree f full"><input name="agree" required="required" type="checkbox"/> <span>আমি <a class="lnk2" data-act="termsM">শর্তাবলি ও নীতিমালা</a> পড়েছি এবং মেনে চলার অঙ্গীকার করছি।</span></label>' +
    '</div><div class="ap-s"><div class="calcb" id="lcalc"></div><div id="lwarn"></div><button class="bt bt-purple bt-lg" type="submit"><i class="fa-solid fa-paper-plane"></i> ' + (adm ? 'সংরক্ষণ করুন' : 'আবেদন জমা দিন') + '</button></div></div></div></form>';
  if(!adm){ var mine = S.loans.filter(function(l){ return l.status === "pending"; }); if(mine.length) h += panel("আমার অপেক্ষমাণ আবেদন", "fa-solid fa-hourglass-half", table(["তারিখ","ধরন","পরিমাণ","মেয়াদ","স্ট্যাটাস",""], mine.map(function(l){ return '<tr><td>' + dLabel(l.date) + '</td><td>' + esc(l.type) + '</td><td class="am">' + tk(l.amount) + (l.topups && l.topups.length ? '<br/><small class="mu">মূল ' + tk((+l.amount || 0) - topSum(l)) + ' + যুক্ত ' + tk(topSum(l)) + '</small>' : '') + '</td><td>' + num(l.months) + ' মাস</td><td>' + st(l.status) + '</td><td>' + ib("pApp", l.id, "fa-solid fa-print", "প্রিন্ট") + '</td></tr>'; }))); }
  return h;
};
/* top-up plan: add money to a running karz, keep its start date (and end date unless extra months are given) */
function topPlan(L, add, date, ext){
  var mo0 = +L.months || 1, newAmt = (+L.amount || 0) + add, newMonths = mo0 + Math.max(0, ext || 0);
  var el = Math.min(newMonths, Math.max(0, monthsBetween(L.disbursedOn || L.date, date || today()))), left = newMonths - el;
  if(left < 1) return {err: "এই করযের মেয়াদ শেষ হয়ে গেছে — অন্তত " + num(el - mo0 + 1) + " মাস অতিরিক্ত মেয়াদ দিন।", el: el};
  var segs = lSegs(L).map(function(x){ return {at: +x.at || 0, inst: +x.inst || 0}; }).filter(function(x){ return x.at < el || x.at === 0; });
  var base = cumAt({amount: newAmt, months: newMonths, segs: segs}, el), inst = Math.ceil((newAmt - base) / left);
  if(segs.length && segs[segs.length - 1].at === el && el > 0) segs.pop();
  if(el === 0) segs = [];
  segs.push({at: el, inst: inst});
  return {newAmt: newAmt, newMonths: newMonths, el: el, left: left, inst: inst, segs: segs, endYM: addMonths(loanStart(L), newMonths), due: newAmt - (+L.paid || 0)};
}
function topUI(f, m){
  var box = $("topBox"); if(!box) return null;
  var E = f.elements, C = m ? memberCalc(m.id) : null, run = C ? C.running : [];
  if(!run.length){ box.classList.add("hide"); box.innerHTML = ""; box.removeAttribute("data-m"); topFields(f, false); return null; }
  if(box.getAttribute("data-m") !== m.id){
    box.setAttribute("data-m", m.id);
    box.innerHTML = '<div class="topq"><b><i class="fa-solid fa-circle-question"></i> ' + esc(m.name) + '-এর একটি চলমান করয আছে। নতুন টাকা কীভাবে দেবেন?</b>' +
      (run.length > 1 ? '<select name="topLoan">' + run.map(function(l){ return '<option value="' + l.id + '">' + esc(l.receiptNo) + ' — ' + tk(l.amount) + ' (বকেয়া ' + tk(loanInfo(l).due) + ')</option>'; }).join("") + '</select>' : '<input name="topLoan" type="hidden" value="' + run[0].id + '"/>') +
      '<div class="rad topr"><label><input checked="checked" name="join" type="radio" value="add"/> <span><b>আগের করযের সঙ্গে যোগ করুন</b><small>একই করয নম্বর ও একই শুরুর তারিখ থাকবে — পরিমাণ বেড়ে যাবে</small></span></label>' +
      '<label><input name="join" type="radio" value="new"/> <span><b>নতুন আলাদা করয হিসেবে দিন</b><small>নতুন করয নম্বর, নতুন মেয়াদ ও কিস্তি</small></span></label></div>' +
      '<div class="topx"><label>অতিরিক্ত মেয়াদ (মাস) — ঐচ্ছিক</label><input min="0" max="120" name="ext" type="number" value="0"/><small class="mu">০ রাখলে আগের করযের শেষ মাসেই শেষ হবে; বাকি মাসগুলোতে কিস্তি সমানভাবে বাড়বে।</small></div></div>';
  }
  box.classList.remove("hide");
  var add = !E.join || (E.join.value || (f.querySelector("[name=join]:checked") || {}).value) !== "new";
  var lid = E.topLoan ? E.topLoan.value : run[0].id, L = findIn(run, lid) || run[0];
  box.querySelector(".topx").classList.toggle("hide", !add);
  topFields(f, add);
  return add ? L : null;
}
function topFields(f, add){
  var E = f.elements;
  [E.months, E.guarantor].forEach(function(x){ if(!x || !x.closest) return; var w = x.closest(".f"); if(w) w.classList.toggle("hide", add); if(add) x.removeAttribute("required"); else x.setAttribute("required", "required"); });
  var md = f.querySelector("[name=mode]"); if(md){ var w2 = md.closest(".f"); if(w2) w2.classList.toggle("hide", add); }
  E.amount.setAttribute("min", add ? "1" : "1000");
}
var CALC = {};
CALC.loan = function(f){
  if(!f) return;
  var adm = S.role === "admin", E = f.elements, m = adm ? memById(E.member && E.member.value) : S.me;
  var amt = +E.amount.value || 0, mon = Math.max(1, +E.months.value || 1), inst = amt ? Math.ceil(amt / mon) : 0, w = [];
  var TL = adm ? topUI(f, m) : null;
  if(TL){
    var P = topPlan(TL, amt, E.date && E.date.value, +(E.ext && E.ext.value) || 0), TT = totals();
    var hh = '<div><span>আগের করয (' + esc(TL.receiptNo) + ')</span><b>' + tk(TL.amount) + '</b></div><div><span>এখন যোগ হবে</span><b class="y">+ ' + tk(amt) + '</b></div><div><span>নতুন মোট করয</span><b>' + tk((+TL.amount || 0) + amt) + '</b></div><div><span>পরিশোধিত</span><b>' + tk(TL.paid || 0) + '</b></div>';
    if(P.err) w.push(P.err); else hh += '<div><span>মোট বকেয়া হবে</span><b>' + tk(P.due) + '</b></div><div><span>নতুন মাসিক কিস্তি</span><b class="y">' + tk(P.inst) + '</b></div><div><span>বাকি কিস্তি</span><b>' + num(P.left) + ' মাস</b></div><div><span>শেষ মাস</span><b>' + ymLabel(P.endYM) + '</b></div>';
    hh += '<div><span>তহবিল স্থিতি</span><b>' + tk(TT.bal) + '</b></div>';
    if(amt > TT.bal) w.push("তহবিলে পর্যাপ্ত অর্থ নেই।");
    if((+TL.amount || 0) + amt > SET("maxAmount")) w.push("নতুন মোট করয সর্বোচ্চ সীমার (" + tk(SET("maxAmount")) + ") বেশি।");
    $("lcalc").innerHTML = hh;
    $("lwarn").innerHTML = w.length ? '<div class="warn"><b><i class="fa-solid fa-triangle-exclamation"></i> সতর্কতা</b><ul>' + w.map(function(x){ return '<li>' + esc(x) + '</li>'; }).join("") + '</ul></div>' : (amt ? '<div class="okb"><i class="fa-solid fa-circle-check"></i> ' + tk(amt) + ' আগের করযের সঙ্গে যুক্ত হবে।</div>' : '');
    return;
  }
  var h = '<div><span>মাসিক কিস্তি</span><b class="y">' + tk(inst) + '</b></div><div><span>মোট মেয়াদ</span><b>' + num(mon) + ' মাস</b></div><div><span>সুদ / সার্ভিস চার্জ</span><b>৳ 0</b></div><div><span>মোট পরিশোধ</span><b>' + tk(amt) + '</b></div>';
  if(adm){ var T = totals(); h += '<div><span>তহবিল স্থিতি</span><b>' + tk(T.bal) + '</b></div><div><span>করযযোগ্য কোটা</span><b>' + tk(T.quota) + '</b></div>'; if(amt > T.quota) w.push("পরিমাণটি করযযোগ্য কোটার (" + tk(T.quota) + ") বেশি।"); if(amt > T.bal) w.push("তহবিলে পর্যাপ্ত অর্থ নেই।"); }
  if(m){
    var C = memberCalc(m.id);
    if(C.running.length) w.push(m.name + " -এর ইতিমধ্যে একটি চলমান করয আছে (বকেয়া " + tk(C.due) + ")।");
    if(adm && C.monthlyCount < SET("minMonths")) w.push("সদস্যের মাসিক সঞ্চয় মাত্র " + num(C.monthlyCount) + " মাস (ন্যূনতম " + num(SET("minMonths")) + " মাস প্রয়োজন)।");
    if(m.status !== "active") w.push("সদস্যপদ সক্রিয় নয়।");
  }
  if(adm && E.guarantor && E.guarantor.value && m && E.guarantor.value === m.id) w.push("আবেদনকারী নিজে জামিনদার হতে পারবেন না।");
  var gi = "";
  if(adm && E.guarantor && E.guarantor.value && (!m || E.guarantor.value !== m.id)){
    var gm = memById(E.guarantor.value), G = guarantees(gm), gdue = 0; G.forEach(function(l){ if(l.status === "running") gdue += loanInfo(l).due; });
    if(gm){
      if(G.length >= (+SET("maxGuar") || 2)) w.push("জামিনদার " + gm.name + " বর্তমানে " + num(G.length) + "টি করয-এর জামিনদার (মোট বকেয়া " + tk(gdue) + ") — নতুন জামিন নেওয়া ঝুঁকিপূর্ণ।");
      if(memberCalc(gm.id).running.length) w.push("জামিনদার " + gm.name + "-এর নিজেরও একটি চলমান করয আছে।");
      if(gm.status !== "active") w.push("জামিনদারের সদস্যপদ সক্রিয় নয়।");
      gi = '<div class="gnote"><i class="fa-solid fa-user-shield"></i> জামিনদার <b>' + esc(gm.name) + '</b> বর্তমানে <b>' + num(G.length) + 'টি</b> করয-এর জামিনদার' + (G.length ? ' (চলমান বকেয়া ' + tk(gdue) + ')' : '') + '।</div>';
    }
  }
  $("lcalc").innerHTML = h + gi;
  $("lwarn").innerHTML = w.length ? '<div class="warn"><b><i class="fa-solid fa-triangle-exclamation"></i> সতর্কতা</b><ul>' + w.map(function(x){ return '<li>' + esc(x) + '</li>'; }).join("") + '</ul></div>' : (amt ? '<div class="okb"><i class="fa-solid fa-circle-check"></i> আবেদনটি নীতিমালা অনুযায়ী যোগ্য।</div>' : '');
};

/* guarantor check — how many loans a member currently guarantees */
function guarantees(m){
  if(!m) return [];
  return S.loans.filter(function(l){ return (l.status === "running" || l.status === "pending") && l.memberRef !== m.id && (l.guarantorRef === m.id || (!l.guarantorRef && m.memberId && String(l.guarantor || "").indexOf(m.memberId) === 0)); });
}
function guarPanel(m){
  var G = guarantees(m); if(!G.length && S.role !== "admin") return "";
  var due = 0; G.forEach(function(l){ if(l.status === "running") due += loanInfo(l).due; });
  return panel(tr("জামিনদার হিসেবে দায়বদ্ধতা", "Guarantor responsibilities") + ' <span class="cnt">' + num(G.length) + '</span>', "fa-solid fa-user-shield", G.length ? table([tr("সদস্য", "Member"), tr("করয নং", "Karz no."), tr("পরিমাণ", "Amount"), tr("বকেয়া", "Due"), tr("অবস্থা", "Status")], G.map(function(l){ var I = loanInfo(l); return '<tr><td>' + nm(l) + '</td><td class="mu">' + esc(l.receiptNo || tr("আবেদন", "Application")) + '</td><td class="am">' + tk(l.amount) + '</td><td class="am r">' + (l.status === "running" ? tk(I.due) : "—") + '</td><td>' + st(l.status) + '</td></tr>'; }), "") + '<div class="pn-b" style="padding-top:10px"><small class="mu">' + tr("মোট চলমান জামিনের বকেয়া: ", "Total outstanding under guarantee: ") + '<b>' + tk(due) + '</b></small></div>' : '<div class="pn-b"><small class="mu">' + tr("এই সদস্য বর্তমানে কারো জামিনদার নন।", "This member is not currently a guarantor for anyone.") + '</small></div>');
}
/* ---------- Print form ---------- */
VIEWS.printform = function(){
  var pend = S.loans.filter(function(l){ return l.status === "pending"; }).sort(byDateDesc);
  var h = '<div class="vh"><p class="mu">খালি ফর্মটি প্রিন্ট করে হাতে পূরণ করা যাবে, অথবা অনলাইন আবেদন থেকে পূরণকৃত ফর্ম প্রিন্ট করুন।</p><div class="vh-r"><button class="bt bt-blue" data-act="pBlank" type="button"><i class="fa-solid fa-print"></i> খালি ফর্ম প্রিন্ট</button></div></div>';
  if(pend.length) h += panel("অনলাইন আবেদন (পূরণকৃত ফর্ম)", "fa-solid fa-file-lines", table(["তারিখ","সদস্য","ধরন","পরিমাণ",""], pend.map(function(l){ return '<tr><td>' + dLabel(l.date) + '</td><td>' + nm(l) + '</td><td>' + esc(l.type) + '</td><td class="am">' + tk(l.amount) + (l.topups && l.topups.length ? '<br/><small class="mu">মূল ' + tk((+l.amount || 0) - topSum(l)) + ' + যুক্ত ' + tk(topSum(l)) + '</small>' : '') + '</td><td>' + ib("pApp", l.id, "fa-solid fa-print", "প্রিন্ট") + '</td></tr>'; })));
  h += panel("ফর্মের প্রিভিউ", "fa-solid fa-eye", '<div class="pv"><iframe srcdoc="' + esc(docPage("আবেদন ফর্ম", appFormHTML(null, null), false)) + '" title="preview"></iframe></div>');
  return h;
};

/* ---------- Repayments ---------- */
VIEWS.repay = function(){
  var T = totals(), now = curYM(), list = S.repays.slice().sort(byDateDesc);
  var od = S.loans.filter(function(l){ return l.status === "running" && loanInfo(l).overdue > 0; });
  var h = '<div class="kg">' +
    kpi({c:"green", l:"মোট কিস্তি আদায়", v:tk(T.rep), i:"fa-solid fa-circle-check", f1:"মোট রসিদ:", f2:"<b>" + num(S.repays.length) + "টি</b>"}) +
    kpi({c:"blue", l:"এ মাসের আদায়", v:tk(sum(S.repays.filter(function(r){ return String(r.date || "").slice(0, 7) === now; }))), i:"fa-solid fa-calendar", f1:ymLabel(now), f2:""}) +
    kpi({c:"red", l:"চলমান বকেয়া", v:tk(T.due), i:"fa-regular fa-clock", f1:"চলমান করয:", f2:"<b>" + num(T.running) + "টি</b>"}) +
    kpi({c:"orange", l:"বকেয়া কিস্তি (Overdue)", v:tk(sum(od, function(l){ return loanInfo(l).overdue; })), i:"fa-solid fa-triangle-exclamation", f1:"করযগ্রহীতা:", f2:"<b>" + num(od.length) + " জন</b>"}) + '</div>';
  h += '<div class="vh"><span></span><div class="vh-r"><button class="bt bt-teal" data-act="fRepay" type="button"><i class="fa-solid fa-plus"></i> কিস্তি গ্রহণ</button></div></div>';
  h += '<div class="g2">' + panel("কিস্তি বকেয়া (Overdue)", "fa-solid fa-triangle-exclamation", overdueTable()) +
    panel("চলমান করয", "fa-solid fa-handshake", table(["মেম্বার","বকেয়া","কিস্তি","পরিশোধ",""], S.loans.filter(function(l){ return l.status === "running"; }).sort(byDateDesc).map(function(l){ var I = loanInfo(l); return '<tr><td>' + nm(l) + '</td><td class="am r">' + tk(I.due) + '</td><td class="am">' + tk(I.inst) + '</td><td>' + prog(I.pct) + '</td><td><button class="bt bt-teal bt-sm" data-act="fRepay" data-l="' + l.id + '" type="button">কিস্তি</button></td></tr>'; }), "কোনো চলমান করয নেই")) + '</div>';
  h += panel("কিস্তি আদায়ের তালিকা", "fa-solid fa-money-bill-transfer", table(["রসিদ নং","তারিখ","সদস্য","করয নং","মাধ্যম","পরিমাণ","অবশিষ্ট",""], list.map(function(r){
    return '<tr><td><b>' + esc(r.receiptNo) + '</b></td><td>' + dLabel(r.date) + '</td><td>' + nm(r) + '</td><td class="mu">' + esc(r.loanNo) + '</td><td class="mu">' + esc(r.method) + '</td><td class="am g">' + tk(r.amount) + '</td><td class="am">' + tk(r.dueAfter) + '</td><td class="nw">' + ib("rRep", r.id, "fa-solid fa-print", "রসিদ") + ' ' + ib("dRep", r.id, "fa-solid fa-trash", "মুছুন", "red") + '</td></tr>';
  }), "এখনো কোনো কিস্তি আদায় হয়নি"));
  return h;
};

/* ---------- Expenses ---------- */
VIEWS.expenses = function(){
  var now = curYM(), y = curY(), list = S.expenses.slice().sort(byDateDesc), cats = {};
  S.expenses.forEach(function(x){ cats[x.category] = (cats[x.category] || 0) + (+x.amount || 0); });
  var h = '<div class="kg">' +
    kpi({c:"green", l:"খরচ ফান্ডে আদায়", v:tk(totals().ops), i:"fa-solid fa-hand-holding-dollar", f1:"সদস্য ফি " + tk(sum((S.opsDeps || []).filter(function(d){ return d.type === "join"; }))) + " · দান " + tk(sum((S.opsDeps || []).filter(function(d){ return d.type === "gift" || d.type === "sadaqah"; }))), f2:"<b>" + num((S.opsDeps || []).length) + "টি</b>"}) +
    kpi({c:"violet", l:"ফান্ডের মোট খরচ", v:tk(sum(S.expenses)), i:"fa-solid fa-receipt", f1:"মোট ভাউচার:", f2:"<b>" + num(S.expenses.length) + "টি</b>"}) +
    kpi({c:"orange", l:"এ মাসের খরচ", v:tk(sum(S.expenses.filter(function(x){ return String(x.date || "").slice(0, 7) === now; }))), i:"fa-solid fa-calendar", f1:ymLabel(now), f2:""}) +
    kpi({c:"blue", l:"চলতি বছরের খরচ", v:tk(sum(S.expenses.filter(function(x){ return String(x.date || "").slice(0, 4) === y; }))), i:"fa-solid fa-calendar-days", f1:"বছর:", f2:"<b>" + bnd(y) + "</b>"}) +
    kpi({c:totals().opsBal < 0 ? "red" : "teal", l:"পরিচালনা তহবিলের স্থিতি", v:tk(totals().opsBal), i:"fa-solid fa-wallet", f1:totals().opsBal < 0 ? "ঘাটতি — মূল তহবিল থেকে" : "আদায় − খরচ", f2:""}) + '</div>';
  h += '<div class="vh"><div class="chips">' + Object.keys(cats).map(function(k){ return '<span class="chip">' + esc(k) + ': <b>' + tk(cats[k]) + '</b></span>'; }).join("") + '</div><div class="vh-r"><button class="bt bt-red" data-act="fExpense" type="button"><i class="fa-solid fa-plus"></i> নতুন খরচ</button></div></div>';
  h += panel("খরচের তালিকা", "fa-solid fa-receipt", table(["ভাউচার","তারিখ","খাত","বিবরণ","পরিমাণ",""], list.map(function(x){
    return '<tr><td><b>' + esc(x.voucherNo) + '</b></td><td>' + dLabel(x.date) + '</td><td>' + esc(x.category) + '</td><td class="mu wrap">' + (x.items && x.items.length > 1 ? '<span class="st purple">' + num(x.items.length) + 'টি জিনিস</span> ' : '') + esc(x.note) + '</td><td class="am r">' + tk(x.amount) + '</td><td class="nw">' + ib("rExp", x.id, "fa-solid fa-print", "ভাউচার") + ' ' + ib("dExp", x.id, "fa-solid fa-trash", "মুছুন", "red") + '</td></tr>';
  }), "এখনো কোনো খরচ নেই"));
  return h;
};

/* ---------- Investments ---------- */
VIEWS.invest = function(){
  var list = S.invests.slice().sort(byDateDesc), closed = S.invests.filter(function(i){ return i.status === "closed"; });
  var ret = sum(closed, function(i){ return i.returnAmount; }), cap = sum(closed);
  var h = '<div class="kg">' +
    kpi({c:"blue", l:"মোট বিনিয়োগ", v:tk(sum(S.invests)), i:"fa-solid fa-chart-line", f1:"প্রকল্প সংখ্যা:", f2:"<b>" + num(S.invests.length) + "টি</b>"}) +
    kpi({c:"orange", l:"চলমান বিনিয়োগ", v:tk(totals().invRunning), i:"fa-solid fa-hourglass-half", f1:"চলমান:", f2:"<b>" + num(S.invests.length - closed.length) + "টি</b>"}) +
    kpi({c:"green", l:"রিটার্ন প্রাপ্ত", v:tk(ret), i:"fa-solid fa-sack-dollar", f1:"সমাপ্ত:", f2:"<b>" + num(closed.length) + "টি</b>"}) +
    kpi({c:(ret - cap) >= 0 ? "teal" : "red", l:"নিট লাভ / লোকসান", v:tk(ret - cap), i:"fa-solid fa-scale-balanced", f1:"সমাপ্ত প্রকল্পে", f2:""}) + '</div>';
  h += '<div class="vh"><p class="mu"><i class="fa-solid fa-circle-info"></i> শুধুমাত্র শরিয়াহসম্মত (মুদারাবা / মুশারাকা) হালাল বিনিয়োগ লিপিবদ্ধ করুন।</p><div class="vh-r"><button class="bt bt-blue" data-act="fInvest" type="button"><i class="fa-solid fa-plus"></i> নতুন বিনিয়োগ</button></div></div>';
  h += panel("বিনিয়োগের তালিকা", "fa-solid fa-chart-line", table(["তারিখ","প্রকল্প","অংশীদার / বিবরণ","বিনিয়োগ","রিটার্ন","স্ট্যাটাস",""], list.map(function(x){
    return '<tr><td>' + dLabel(x.date) + '</td><td><b>' + esc(x.title) + '</b></td><td class="mu">' + esc(x.partner || x.note || "—") + '</td><td class="am">' + tk(x.amount) + '</td><td class="am g">' + (x.status === "closed" ? tk(x.returnAmount) + '<br/><small class="mu">' + dLabel(x.closedOn) + '</small>' : '—') + '</td><td>' + (x.status === "closed" ? st("closed") : st("running")) + '</td><td class="nw">' + (x.status !== "closed" ? '<button class="bt bt-green bt-sm" data-act="cInv" data-id="' + x.id + '" type="button">সমাপ্ত</button> ' : '') + ib("dInv", x.id, "fa-solid fa-trash", "মুছুন", "red") + '</td></tr>';
  }), "এখনো কোনো বিনিয়োগ নেই"));
  return h;
};

/* ---------- Reports ---------- */
VIEWS.reports = function(){
  var y = String(S.ry || fyOf(today())), rows = yearData(y), T = totals(), yo = "", yl2 = "অর্থবছর " + fyLabel(y);
  fyList().forEach(function(yy){ yo += '<option value="' + yy + '"' + (String(yy) === y ? ' selected="selected"' : '') + '>অর্থবছর ' + fyLabel(yy) + '</option>'; });
  var tot = {dep:0, ops:0, rep:0, disb:0, exp:0, inv:0, ret:0, wd:0, bk:0, net:0}; rows.forEach(function(r){ for(var k2 in tot) tot[k2] += r[k2]; });
  var L = ledger(), open = 0, yl = [];
  L.forEach(function(e){ var ef = e.date ? fyOf(e.date) : 0; if(ef < +y) open = e.bal; else if(ef === +y) yl.push(e); });
  var h = '<div class="vh"><div class="vh-r"><label class="lb">অর্থবছর</label><select class="sel" data-bind="ry">' + yo + '</select></div><div class="vh-r"><button class="bt bt-blue" data-act="pFull" type="button"><i class="fa-solid fa-file-pdf"></i> সম্পূর্ণ লেনদেন ইতিহাস (PDF)</button><button class="bt bt-ghost" data-act="yStmt" type="button"><i class="fa-solid fa-calendar-check"></i> সকলের বার্ষিক স্টেটমেন্ট</button><button class="bt bt-ghost" data-act="csvMonthly" type="button"><i class="fa-solid fa-file-csv"></i> মাসিক CSV</button><button class="bt bt-ghost" data-act="csvLedger" type="button"><i class="fa-solid fa-file-csv"></i> লেজার CSV</button><button class="bt bt-ghost" data-act="backup" type="button"><i class="fa-solid fa-download"></i> ব্যাকআপ</button><button class="bt bt-blue" data-act="pReport" type="button"><i class="fa-solid fa-print"></i> রিপোর্ট প্রিন্ট</button></div></div>';
  h += '<div class="kg">' +
    kpi({c:"blue", l:"তহবিল স্থিতি (বর্তমান)", v:tk(T.bal), i:"fa-solid fa-wallet", f1:"করযযোগ্য কোটা:", f2:"<b>" + tk(T.quota) + "</b>"}) +
    kpi({c:"green", l:yl2 + " — মোট আয়", v:tk(tot.dep + tot.ops + tot.rep + tot.ret + tot.bk), i:"fa-solid fa-arrow-down", f1:"সঞ্চয় + খরচ ফান্ড (সদস্য ফি ও পরিচালনা) + কিস্তি + রিটার্ন" + (tot.bk ? " + ব্যাংক লাভ (নিট)" : ""), f2:""}) +
    kpi({c:"red", l:yl2 + " — মোট ব্যয়", v:tk(tot.disb + tot.exp + tot.inv + tot.wd), i:"fa-solid fa-arrow-up", f1:"করয + খরচ + উত্তোলন + বিনিয়োগ", f2:""}) +
    kpi({c:tot.net >= 0 ? "teal" : "red", l:yl2 + " — নিট প্রবাহ", v:tk(tot.net), i:"fa-solid fa-scale-balanced", f1:"প্রারম্ভিক স্থিতি:", f2:"<b>" + tk(open) + "</b>"}) + '</div>';
  h += panel("মাসভিত্তিক লেনদেন — " + yl2, "fa-regular fa-chart-bar", '<div class="pn-b">' + barChart(rows.map(function(r){ return MONS[+r.ym.slice(5) - 1]; }), [{name:"সঞ্চয় জমা", color:"#6366f1", vals:rows.map(function(r){ return r.dep; })}, {name:"কিস্তি আদায়", color:"#10b981", vals:rows.map(function(r){ return r.rep; })}, {name:"করয বিতরণ", color:"#f59e0b", vals:rows.map(function(r){ return r.disb; })}, {name:"খরচ", color:"#ef4444", vals:rows.map(function(r){ return r.exp; })}]) + '</div>');
  h += panel("মাসিক আয়-ব্যয় বিবরণী", "fa-solid fa-table", table(["মাস","সঞ্চয় জমা","পরিচালনা খরচ আদায়","কিস্তি আদায়","বিনিয়োগ রিটার্ন","ব্যাংক লাভ − চার্জ","করয বিতরণ","খরচ","উত্তোলন","বিনিয়োগ","নিট"], rows.map(function(r){
    return '<tr><td><b>' + ymLabel(r.ym) + '</b></td><td class="am">' + tk(r.dep) + '</td><td class="am">' + tk(r.ops) + '</td><td class="am">' + tk(r.rep) + '</td><td class="am">' + tk(r.ret) + '</td><td class="am">' + tk(r.bk) + '</td><td class="am">' + tk(r.disb) + '</td><td class="am">' + tk(r.exp) + '</td><td class="am">' + tk(r.wd) + '</td><td class="am">' + tk(r.inv) + '</td><td class="am ' + (r.net >= 0 ? 'g' : 'r') + '">' + tk(r.net) + '</td></tr>';
  }).concat(['<tr class="tot"><td>সর্বমোট</td><td class="am">' + tk(tot.dep) + '</td><td class="am">' + tk(tot.ops) + '</td><td class="am">' + tk(tot.rep) + '</td><td class="am">' + tk(tot.ret) + '</td><td class="am">' + tk(tot.bk) + '</td><td class="am">' + tk(tot.disb) + '</td><td class="am">' + tk(tot.exp) + '</td><td class="am">' + tk(tot.wd) + '</td><td class="am">' + tk(tot.inv) + '</td><td class="am ' + (tot.net >= 0 ? 'g' : 'r') + '">' + tk(tot.net) + '</td></tr>'])));
  h += panel("সদস্যভিত্তিক সারসংক্ষেপ", "fa-solid fa-users", table(["আইডি","নাম","মোট জমা","সঞ্চয় স্থিতি","মোট করয","পরিশোধ","বকেয়া","স্ট্যাটাস"], S.members.slice().sort(byMid).map(function(m){
    var C = memberCalc(m.id);
    return '<tr><td><b>' + esc(m.memberId) + '</b></td><td>' + nm(m) + '</td><td class="am">' + tk(C.dep) + '</td><td class="am g">' + tk(C.bal) + '</td><td class="am">' + tk(C.loan) + '</td><td class="am">' + tk(C.repaid) + '</td><td class="am ' + (C.due ? 'r' : 'mu') + '">' + tk(C.due) + '</td><td>' + st(m.status) + '</td></tr>';
  }), "কোনো সদস্য নেই"));
  h += panel("লেজার (ক্যাশ বুক) — " + yl2, "fa-solid fa-book", table(["তারিখ","রসিদ / ভাউচার","বিবরণ","নাম","জমা (Dr)","খরচ (Cr)","স্থিতি"], ['<tr class="tot"><td colspan="6">প্রারম্ভিক স্থিতি (Opening Balance)</td><td class="am">' + tk(open) + '</td></tr>'].concat(yl.slice().reverse().map(function(e){
    return '<tr><td>' + dLabel(e.date) + '</td><td class="mu">' + esc(e.no || "—") + '</td><td>' + esc(e.t) + '</td><td>' + esc(e.who) + '</td><td class="am g">' + (e.inn ? tk(e.inn) : '') + '</td><td class="am r">' + (e.out ? tk(e.out) : '') + '</td><td class="am">' + tk(e.bal) + '</td></tr>';
  }))));
  return h;
};

/* ---------- Notices ---------- */
function noticeCards(list, adm){
  if(!list.length) return '<div class="emp">এখনো কোনো নোটিশ নেই</div>';
  return '<div class="nts">' + list.map(function(n){ return '<div class="nt"><div class="nt-i"><i class="fa-solid fa-bullhorn"></i></div><div class="nt-b"><small>' + dLabel(tsDate(n.createdAt)) + (hijri(tsDate(n.createdAt)) ? ' · ' + hijriT(tsDate(n.createdAt)) : '') + '</small><h4>' + esc(n.title) + '</h4><p>' + esc(n.body) + '</p>' + noticeAtt(n) + '</div>' + (adm ? ib("dNotice", n.id, "fa-solid fa-trash", "মুছুন", "red") : '') + '</div>'; }).join("") + '</div>';
}
VIEWS.notices = function(){
  var adm = S.role === "admin";
  return (adm ? '<div class="vh"><p class="mu">নোটিশ প্রকাশ করলে ওয়েবসাইটের নোটিশ বোর্ড ও নিউজ টিকারে সাথে সাথে দেখাবে।</p><div class="vh-r"><button class="bt bt-blue" data-act="fNotice" type="button"><i class="fa-solid fa-plus"></i> নতুন নোটিশ</button></div></div>' : '') +
    panel("নোটিশ বোর্ড", "fa-solid fa-bullhorn", noticeCards(S.notices, adm));
};

/* ---------- Gallery ---------- */
function albums(){ var a = {}; S.gallery.forEach(function(g){ a[g.album || "সাধারণ"] = (a[g.album || "সাধারণ"] || 0) + 1; }); return a; }
function galSorted(){ return S.gallery.slice().sort(function(a, b){ return String(b.date || "").localeCompare(String(a.date || "")) || (((b.createdAt && b.createdAt.seconds) || 0) - ((a.createdAt && a.createdAt.seconds) || 0)); }); }
VIEWS.gallery = function(){
  var adm = S.role === "admin", A = albums(), f = S.galA, list = galSorted().filter(function(g){ return f === "all" || (g.album || "সাধারণ") === f; });
  var sug = {}; Object.keys(A).forEach(function(k){ sug[k] = 1; }); S.invests.forEach(function(x){ if(x.title) sug[x.title] = 1; });
  var h = '';
  if(adm) h += '<form class="pn gl-up" data-form="gallery"><div class="pn-h"><h3><i class="fa-regular fa-image"></i> নতুন ছবি আপলোড</h3><small class="mu">একসাথে সর্বোচ্চ ২০টি ছবি · ছবি নিজে থেকে ছোট করে সংরক্ষণ হবে</small></div><div class="pn-b"><div class="frm">' +
    '<div class="f full"><label>ছবি নির্বাচন করুন *</label><label class="drop"><input accept="image/*" multiple="multiple" name="files" type="file"/><i class="fa-solid fa-cloud-arrow-up"></i><span id="dropTxt">এখানে চাপ দিয়ে ছবি বেছে নিন</span></label></div>' +
    '<div class="f"><label>প্রকল্প / অ্যালবাম *</label><input list="albList" maxlength="60" name="album" placeholder="যেমন: বার্ষিক সভা ২০২৬" required="required"/><datalist id="albList">' + Object.keys(sug).map(function(k){ return '<option value="' + esc(k) + '"></option>'; }).join("") + '</datalist></div>' +
    fx("date", "তারিখ", today(), "date") + fx("title", "ক্যাপশন (ঐচ্ছিক)", "", "text", 'maxlength="100"', true) +
    '</div><div class="gl-act"><span class="mu" id="galProg"></span><button class="bt bt-teal" type="submit"><i class="fa-solid fa-upload"></i> আপলোড করুন</button></div></div></form>';
  h += '<div class="pn"><div class="pn-h"><h3><i class="fa-regular fa-images"></i> গ্যালারি <span class="cnt">' + num(S.gallery.length) + 'টি ছবি</span></h3><div class="chips">' + ['<button class="chip ' + (f === "all" ? 'on' : '') + '" data-act="galA" data-a="all" type="button">সব</button>'].concat(Object.keys(A).map(function(k){ return '<button class="chip ' + (f === k ? 'on' : '') + '" data-act="galA" data-a="' + esc(k) + '" type="button">' + esc(k) + ' <em>' + num(A[k]) + '</em></button>'; })).join("") + '</div></div>' +
    (list.length ? '<div class="glg">' + list.map(function(g){ return '<figure class="gli"><img alt="" data-act="galOpen" data-id="' + g.id + '" loading="lazy" src="' + esc(okImg(g.thumb) ? g.thumb : "") + '"/><figcaption><b>' + esc(g.title || g.album || "") + '</b><small>' + esc(g.album || "") + ' · ' + dLabel(g.date) + '</small></figcaption>' + (adm ? '<button class="gl-del" data-act="dGal" data-id="' + g.id + '" title="মুছুন" type="button"><i class="fa-solid fa-trash"></i></button>' : '') + '</figure>'; }).join("") + '</div>' : '<div class="emp">এখনো কোনো ছবি যুক্ত হয়নি</div>') + '</div>';
  return h;
};
function resizeImg(file, max, q){
  return new Promise(function(res, rej){
    var r = new FileReader();
    r.onload = function(){ var img = new Image(); img.onload = function(){
      var k = Math.min(1, max / Math.max(img.width, img.height)), w = Math.round(img.width * k), hh = Math.round(img.height * k), c = document.createElement("canvas"); c.width = w; c.height = hh;
      var x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, w, hh); x.drawImage(img, 0, 0, w, hh);
      var qq = q, d = c.toDataURL("image/jpeg", qq); while(d.length > 900000 && qq > .35){ qq -= .1; d = c.toDataURL("image/jpeg", qq); }
      res(d);
    }; img.onerror = rej; img.src = r.result; };
    r.onerror = rej; r.readAsDataURL(file);
  });
}

/* ---------- About ---------- */
VIEWS.board = function(){
  var adm = S.role === "admin", list = S.board.slice().sort(function(a, b){ return (+a.order || 0) - (+b.order || 0); });
  var h = adm ? '<div class="vh"><p class="mu">এখানে যুক্ত করা পর্ষদ সদস্যরা ওয়েবসাইটের “পরিচালনা কমিটি” অংশে দেখাবে।</p><div class="vh-r"><button class="bt bt-blue" data-act="fBoard" type="button"><i class="fa-solid fa-plus"></i> পর্ষদ সদস্য যুক্ত করুন</button></div></div>' : '';
  h += list.length ? '<div class="bcs">' + list.map(function(b){ return '<div class="bc"><div class="bc-ph">' + avatar(b, 86) + (adm ? '<button class="pf-cam bc-cam" data-act="bdPhoto" data-id="' + b.id + '" title="ছবি আপলোড" type="button"><i class="fa-solid fa-camera"></i></button>' : '') + '</div><b>' + esc(b.name) + '</b><span>' + esc(b.role) + '</span>' + (b.phone ? '<a class="mu" href="tel:' + esc(b.phone) + '"><i class="fa-solid fa-phone"></i> ' + esc(b.phone) + '</a>' : '') + (adm ? '<div class="bc-a">' + ib("fBoard", b.id, "fa-solid fa-pen", "সম্পাদনা") + ' ' + ib("dBoard", b.id, "fa-solid fa-trash", "মুছুন", "red") + '</div>' : '') + '</div>'; }).join("") + '</div>' : '<div class="pn"><div class="emp">এখনো পরিচালনা পর্ষদের তথ্য যুক্ত হয়নি</div></div>';
  if(adm) h += '<input accept="image/*" class="hide" id="bdFile" name="bdPhotoFile" type="file"/>';
  return h;
};
VIEWS.faq = function(){
  return (S.role === "admin" ? '<div class="vh"><span></span><button class="bt bt-ghost" data-v="settings" type="button"><i class="fa-solid fa-pen"></i> সম্পাদনা</button></div>' : '') +
    '<div class="faq2">' + faqList().map(function(x){ return '<details><summary>' + esc(x[0]) + '</summary><p>' + esc(x[1]) + '</p></details>'; }).join("") + '</div>';
};
VIEWS.terms = function(){
  return (S.role === "admin" ? '<div class="vh"><span></span><button class="bt bt-ghost" data-v="settings" type="button"><i class="fa-solid fa-pen"></i> সম্পাদনা</button></div>' : '') +
    panel("করযে হাসানাহ নীতিমালা ও শর্তাবলি", "fa-solid fa-shield-halved", '<ol class="terms">' + termsUI().map(function(t){ return '<li>' + esc(t) + '</li>'; }).join("") + '</ol>');
};

/* ---------- Messages ---------- */
VIEWS.messages = function(){
  return panel("ওয়েবসাইটের যোগাযোগ ফর্মের বার্তা", "fa-solid fa-address-book", table(["তারিখ","নাম","মোবাইল","বার্তা",""], S.messages.slice().sort(function(a, b){ return ((b.createdAt && b.createdAt.seconds) || 0) - ((a.createdAt && a.createdAt.seconds) || 0); }).map(function(m){
    return '<tr><td class="mu nw">' + dLabel(tsDate(m.createdAt)) + '</td><td><b>' + esc(m.name) + '</b></td><td><a href="tel:' + esc(m.phone) + '">' + esc(m.phone) + '</a></td><td class="msg">' + esc(m.msg) + '</td><td>' + ib("dMsg", m.id, "fa-solid fa-trash", "মুছুন", "red") + '</td></tr>';
  }), "কোনো বার্তা নেই"));
};

/* ---------- Links ---------- */
VIEWS.links = function(){
  var adm = S.role === "admin", L = SET("links") || [];
  var h = adm ? '<div class="vh"><span></span><button class="bt bt-blue" data-act="fLink" type="button"><i class="fa-solid fa-plus"></i> নতুন লিংক</button></div>' : '';
  h += L.length ? '<div class="lks">' + L.map(function(x, i){ return okUrl(x.url) ? '<div class="lk"><a href="' + esc(x.url) + '" rel="noopener" target="_blank"><span class="lk-i"><i class="fa-solid fa-arrow-up-right-from-square"></i></span><span><b>' + esc(x.title) + '</b><small>' + esc(x.url) + '</small></span></a>' + (adm ? '<button class="ic-b red" data-act="dLink" data-i="' + i + '" type="button"><i class="fa-solid fa-trash"></i></button>' : '') + '</div>' : ''; }).join("") + '</div>' : '<div class="pn"><div class="emp">এখনো কোনো লিংক যুক্ত হয়নি</div></div>';
  return h;
};

/* ---------- Settings ---------- */
VIEWS.settings = function(){
  function fi(n, l, type, extra){ return '<div class="f"><label>' + l + '</label><input name="' + n + '" type="' + (type || "text") + '" value="' + esc(S.settings[n] !== undefined ? S.settings[n] : DEF[n]) + '" ' + (extra || "") + '/></div>'; }
  var h = '<form class="pn" data-form="settings"><div class="pn-h"><h3><i class="fa-solid fa-building"></i> সংগঠনের তথ্য ও হিসাবের নিয়ম</h3><button class="bt bt-blue" type="submit"><i class="fa-solid fa-floppy-disk"></i> সংরক্ষণ</button></div><div class="pn-b"><div class="frm">' +
    fi("orgBn", "সংগঠনের নাম (বাংলা)") + fi("orgName", "সংগঠনের নাম (ইংরেজি)") + '<div class="f"><label>অর্থবছর শুরুর মাস</label><select name="fyStart">' + MON.map(function(mn, i){ return '<option value="' + (i + 1) + '"' + (fyS() === i + 1 ? ' selected="selected"' : '') + '>' + mn + '</option>'; }).join("") + '</select></div>' + fi("orgSub", "উপশিরোনাম") + fi("estd", "স্থাপিত সাল (যেমন 2023)") + fi("place", "স্থান") + fi("address", "ঠিকানা") + fi("phone", "মোবাইল") + fi("hours", "অফিস সময় (ওয়েবসাইটে দেখাবে)") + fi("email", "ইমেইল", "email") + ('<div class="f"><label>লোগো লিংক (খালি রাখলে সংগঠনের নিজস্ব লোগো)</label><input name="logo" placeholder="https://..." type="url" value="' + esc(S.settings.logo || "") + '"/></div>') +
    fi("prefix", "সদস্য আইডির প্রিফিক্স") + fi("monthly", "ডিফল্ট মাসিক চাঁদা (৳)", "number", 'min="0"') + fi("quota", "করযযোগ্য কোটা (%)", "number", 'min="0" max="100"') +
    fi("maxMonths", "সর্বোচ্চ কিস্তির মেয়াদ (মাস)", "number", 'min="1" max="120"') + fi("maxAmount", "সর্বোচ্চ করয পরিমাণ (৳)", "number", 'min="1000"') + fi("loanX", "করয লিমিট — সঞ্চয়ের কত গুণ", "number", 'min="1" max="20" step="0.5"') +fi("minMonths", "আবেদনের জন্য ন্যূনতম সঞ্চয় (মাস)", "number", 'min="0"') + fi("maxGuar", "একজন সর্বোচ্চ কতজনের জামিনদার হতে পারবেন", "number", 'min="1" max="20"') + fi("opsFee", "ফান্ড পরিচালনা খরচ — ডিফল্ট পরিমাণ (৳)", "number", 'min="0"') + fi("joinFee", "নতুন সদস্য ফি — এককালীন (৳)", "number", 'min="0"') + fi("whatsapp", "WhatsApp নম্বর (ওয়েবসাইটের ভাসমান বাটনের জন্য)", "tel") +
    '<div class="f full"><label>টাকা পাঠানোর নম্বর/হিসাব — সদস্যরা “টাকা পাঠানোর তথ্য দিন” ফর্মে দেখবেন</label><textarea name="payInfo" placeholder="বিকাশ (পার্সোনাল): 01XXXXXXXXX&#10;নগদ: 01XXXXXXXXX&#10;ইসলামী ব্যাংক হিসাব নং: …" rows="3">' + esc(S.settings.payInfo || "") + '</textarea></div>' +
    '<div class="f full"><label>প্রশ্নোত্তর (প্রতি লাইনে: প্রশ্ন || উত্তর) — খালি রাখলে ডিফল্ট</label><textarea name="faq" rows="5">' + esc(S.settings.faq || DEF_FAQ.map(function(x){ return x[0] + " || " + x[1]; }).join("\n")) + '</textarea></div>' +
    '<div class="f full"><label>শর্তাবলি (প্রতি লাইনে একটি ধারা) — খালি রাখলে নীতিমালার ২৪টি ধারা ব্যবহার হবে</label><textarea name="terms" placeholder="খালি রাখুন — ওয়েবসাইটের নীতিমালা পেজের ২৪টি ধারা নিজে থেকেই ব্যবহার হবে" rows="6">' + esc(S.settings.terms || "") + '</textarea></div>' +
    '</div></div></form>';
  h += panel("ইউজার অ্যাকাউন্ট ও রোল", "fa-solid fa-user-shield", table(["নাম","ইমেইল","মোবাইল","রোল",""], S.users.map(function(u){
    var me = S.user && u.id === S.user.uid;
    return '<tr><td><b>' + esc(u.name || "—") + '</b>' + (me ? ' <span class="chip">আপনি</span>' : '') + '</td><td class="mu">' + esc(u.email) + '</td><td>' + esc(u.phone || "—") + '</td><td>' + st(u.role === "admin" ? "admin" : "member") + (u.role !== "admin" && !u.memberRef ? '<br/><small class="r" title="এই লগইনটি এডমিনের “লগইন তৈরি” বাটনে খোলা হয়নি। ইমেইল যাচাই না করা পর্যন্ত এটি কোনো সদস্যের হিসাব দেখতে পারবে না।">⚠ নিজে খোলা — ইমেইল যাচাই লাগবে</small>' : '') + '</td><td>' + (me ? '' : '<button class="bt bt-ghost bt-sm" data-act="mkAdmin" data-id="' + u.id + '" data-r="' + (u.role === "admin" ? "member" : "admin") + '" type="button">' + (u.role === "admin" ? 'সদস্য করুন' : 'এডমিন করুন') + '</button>') + '</td></tr>';
  }), "কোনো ইউজার নেই"));
  h += panel("নিরাপত্তা ও ডেটা", "fa-solid fa-lock", '<div class="pn-b tools"><button class="bt bt-ghost" data-act="pwReset" type="button"><i class="fa-solid fa-key"></i> পাসওয়ার্ড পরিবর্তনের ইমেইল পাঠান</button><button class="bt bt-ghost" data-act="backup" type="button"><i class="fa-solid fa-download"></i> সম্পূর্ণ ডেটা ব্যাকআপ (JSON)</button><button class="bt bt-ghost" data-act="csvLedger" type="button"><i class="fa-solid fa-file-csv"></i> লেজার CSV</button></div>');
  return h + lockPanel() + appVerPanel() + appLockPanel() + sessPanel();
};

/* =================== MODAL FORMS =================== */
function openM(html, size){ var b = $("appModalBox"); b.className = "box app-box " + (size || ""); b.innerHTML = '<button class="x" data-act="mclose" type="button">×</button>' + html; appI18n(b); $("appModal").classList.add("on"); var f = b.querySelector("input:not([type=hidden]),select"); if(f) setTimeout(function(){ try{ f.focus(); }catch(_){} }, 50); }
function closeM(){ $("appModal").classList.remove("on"); }
function fx(n, l, v, type, extra, full){ return '<div class="f' + (full ? ' full' : '') + '"><label>' + l + '</label><input name="' + n + '" type="' + (type || "text") + '" value="' + esc(v == null ? "" : v) + '" ' + (extra || "") + '/></div>'; }
function fsel(n, l, inner, extra, full){ return '<div class="f' + (full ? ' full' : '') + '"><label>' + l + '</label><select name="' + n + '" ' + (extra || "") + '>' + inner + '</select></div>'; }
function fta(n, l, v, extra){ return '<div class="f full"><label>' + l + '</label><textarea name="' + n + '" rows="3" ' + (extra || "") + '>' + esc(v || "") + '</textarea></div>'; }
function mHead(icon, t, sub){ return '<div class="mh"><span class="mh-i"><i class="' + icon + '"></i></span><div><h3>' + t + '</h3>' + (sub ? '<p>' + sub + '</p>' : '') + '</div></div>'; }
function mFoot(label, cls){ return '<div class="mf"><button class="bt bt-ghost" data-act="mclose" type="button">বাতিল</button><button class="bt ' + (cls || "bt-blue") + '" type="submit"><i class="fa-solid fa-check"></i> ' + label + '</button></div>'; }

function nextMemberId(){
  var pre = String(SET("prefix") || "HPS-").toUpperCase(), used = {}, maxN = 0;
  S.members.forEach(function(m){ var mid = String(m.memberId || ""); used[lc(mid)] = 1; if(lc(mid).indexOf(lc(pre)) === 0){ var n0 = parseInt(mid.slice(pre.length), 10); if(n0 > maxN) maxN = n0; } });
  var n = maxN + 1; while(used[lc(pre + p3(n))]) n++;
  return pre + p3(n);
}
function fMember(id, uid){
  var m = id ? memById(id) : null, u = null;
  if(uid) S.users.forEach(function(x){ if(x.id === uid) u = x; });
  var d = m || {name: u && u.name, phone: u && u.phone, school: u && u.school, email: u && u.email, joinDate: today(), monthly: SET("monthly"), status: "active"};
  var ph = okImg(d.photo) ? d.photo : "";
  openM('<form class="mform" data-form="member" data-id="' + (m ? m.id : "") + '">' +
    '<div class="mx"><h3>' + (m ? 'সদস্যের তথ্য সম্পাদনা' : 'নতুন সদস্য') + '</h3><button class="mx-x" data-act="mclose" type="button"><i class="fa-solid fa-xmark"></i></button></div>' +
    '<div class="mb"><div class="frm">' +
    fx("memberId", "সদস্য নং *", m ? m.memberId : nextMemberId(), "text", 'maxlength="20" required="required"') + '<div class="f"></div>' +
    '<div class="f full"><label>ছবি</label><div class="phw"><span class="php" id="phPrev">' + (ph ? '<img alt="" src="' + esc(ph) + '"/>' : '<i class="fa-regular fa-user"></i>') + '</span></div><input accept="image/*" class="phf" name="photoFile" type="file"/><input name="photo" type="hidden" value="' + esc(ph) + '"/>' + (ph ? '<a class="phx" data-act="phClear">ছবি মুছুন</a>' : '') + '</div>' +
    fx("name", "নাম *", d.name, "text", 'maxlength="80" required="required"') + fx("father", "পিতার নাম", d.father, "text", 'maxlength="80"') +
    fx("phone", "মোবাইল", d.phone, "tel", 'maxlength="20"') + fx("email", "ইমেইল", d.email, "email", 'maxlength="100"') +
    fx("nid", "NID নম্বর", d.nid, "text", 'maxlength="25"') + fx("joinDate", "যোগদানের তারিখ *", d.joinDate, "date", 'required="required"') +
    fx("monthly", "মাসিক কিস্তি (৳) *", d.monthly, "number", 'min="0" required="required"') + fx("school", "প্রতিষ্ঠান", d.school, "text", 'maxlength="100"') +
    fsel("status", "অবস্থা", '<option value="active"' + (d.status !== "terminated" ? ' selected="selected"' : '') + '>সক্রিয়</option><option value="terminated"' + (d.status === "terminated" ? ' selected="selected"' : '') + '>টার্মিনেটেড</option>') +
    fx("nominee", "নমিনি ও সম্পর্ক", d.nominee ? d.nominee + (d.nomineeRel ? " (" + d.nomineeRel + ")" : "") : "", "text", 'maxlength="100"') +
    fx("address", "ঠিকানা", d.address, "text", 'maxlength="200"') + fx("designation", "পদবি", d.designation, "text", 'maxlength="60"') +
    fta("note", "মন্তব্য", d.note, 'maxlength="500"') +
    (m ? '' : '<div class="f full jfee"><label class="jf-c"><input' + (+SET("joinFee") > 0 ? ' checked="checked"' : '') + ' name="feeOn" type="checkbox"/> <span><b>নতুন সদস্য ফি নেওয়া হয়েছে</b><small>ওয়েবসাইট ও রক্ষণাবেক্ষণ খরচ বাবদ এককালীন — টাকা খরচ ফান্ডে জমা হবে, সঞ্চয়ে নয়</small></span></label>' +
      '<div class="jf-g"><div><label>পরিমাণ (৳)</label><input min="1" name="feeAmt" type="number" value="' + (+SET("joinFee") || "") + '"/></div><div><label>তারিখ</label><input name="feeDate" type="date" value="' + today() + '"/></div><div><label>মাধ্যম</label><select name="feeMethod">' + opts(METHODS) + '</select></div></div></div>') +
    '</div></div><div class="mft"><button class="bt bt-ghost" data-act="mclose" type="button">বাতিল</button><button class="bt bt-teal" type="submit">সংরক্ষণ</button></div></form>', "mm");
}
function compressImg(file, cb){
  if(!file) return; if(!/^image\//.test(file.type)){ toast("শুধু ছবি ফাইল দিন।"); return; }
  var r = new FileReader();
  r.onload = function(){ var img = new Image(); img.onload = function(){ var sz = 480, c = document.createElement("canvas"), m = Math.min(img.width, img.height); c.width = c.height = sz; var x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, sz, sz); x.drawImage(img, (img.width - m) / 2, (img.height - m) / 2, m, m, 0, 0, sz, sz); cb(c.toDataURL("image/jpeg", 0.82)); }; img.onerror = function(){ toast("ছবিটি খোলা যায়নি।"); }; img.src = r.result; };
  r.readAsDataURL(file);
}
function pickPhoto(input){
  var file = input.files && input.files[0]; if(!file) return;
  if(!/^image\//.test(file.type)){ toast("শুধু ছবি ফাইল দিন।"); input.value = ""; return; }
  var r = new FileReader();
  r.onload = function(){
    var img = new Image();
    img.onload = function(){
      var sz = 480, c = document.createElement("canvas"), m = Math.min(img.width, img.height); c.width = c.height = sz;
      var x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, sz, sz);
      x.drawImage(img, (img.width - m) / 2, (img.height - m) / 2, m, m, 0, 0, sz, sz);
      var data = c.toDataURL("image/jpeg", 0.82);
      input.form.elements.photo.value = data; $("phPrev").innerHTML = '<img alt="" src="' + data + '"/>';
    };
    img.onerror = function(){ toast("ছবিটি খোলা যায়নি।"); };
    img.src = r.result;
  };
  r.readAsDataURL(file);
}
function fDeposit(mid, ym, typ){
  var m = memById(mid);
  openM('<form data-calc="deposit" data-form="deposit">' + mHead("fa-solid fa-hand-holding-dollar", "জমা গ্রহণ", "রসিদ নম্বর স্বয়ংক্রিয়ভাবে তৈরি হবে") + '<div class="frm">' +
    fsel("member", "সদস্য *", memOpts(mid, true), 'required="required"', true) +
    fsel("type", "জমার ধরন", Object.keys(DT).filter(function(k){ return (k !== "xfer" && k !== "xferback") || k === typ; }).map(function(k){ return '<option value="' + k + '"' + (k === typ ? ' selected="selected"' : '') + '>' + DT[k] + '</option>'; }).join("")) +
    fx("month", "শুরুর মাস", ym || curYM(), "month") +
    fx("count", "কয় মাসের জমা", 1, "number", 'min="1" max="12"') +
    fx("amount", "প্রতি মাসে / মোট পরিমাণ (৳) *", typ === "join" ? (+SET("joinFee") || "") : typ === "ops" ? (+SET("opsFee") || "") : m ? (m.monthly || SET("monthly")) : SET("monthly"), "number", 'min="1" required="required"') +
    fx("date", "জমার তারিখ", today(), "date") + fsel("method", "মাধ্যম", opts(METHODS)) +
    fx("note", "মন্তব্য", "", "text", 'maxlength="200"', true) + '<div class="f full"><div class="calcb sm" id="dcalc"></div></div>' +
    '</div>' + mFoot("জমা নিশ্চিত করুন", "bt-green") + '</form>', "lg");
  CALC.deposit($("appModalBox").querySelector("form"));
}
CALC.deposit = function(f, t){
  var E = f.elements, m = memById(E.member.value), monthly = E.type.value === "monthly";
  if(t && t.name === "member" && m && monthly) E.amount.value = m.monthly || SET("monthly");
  if(t && t.name === "type"){ if(E.type.value === "ops") E.amount.value = +SET("opsFee") || ""; else if(E.type.value === "join") E.amount.value = +SET("joinFee") || ""; else if(monthly && m) E.amount.value = m.monthly || SET("monthly"); }
  E.month.disabled = !monthly; E.count.disabled = !monthly;
  var k = monthly ? Math.min(12, Math.max(1, +E.count.value || 1)) : 1, amt = +E.amount.value || 0, months = [], paid = {};
  var MI = monInfo(m ? S.deposits.filter(function(d){ return d.memberRef === m.id; }) : []);
  if(monthly && E.month.value) for(var i = 0; i < k; i++) months.push(addMonths(E.month.value, i));
  var dup = months.filter(function(x){ return monFull(MI, x); }), part = months.filter(function(x){ return !monFull(MI, x) && MI.paid[x]; });
  if(t && (t.name === "month" || t.name === "member") && monthly && k === 1 && part.length){ E.amount.value = monLeft(MI, part[0], monFee(m)); amt = +E.amount.value || 0; }
  var fee = monFee(m), notes = "";
  if(part.length) notes += '<div class="wr" style="background:#eef6ff;color:#1e40af"><i class="fa-solid fa-circle-info"></i> ' + part.map(function(x){ return ymLabel(x) + ' — আগে ' + tk(MI.paid[x]) + ' জমা আছে, বাকি ' + tk(monLeft(MI, x, fee)); }).join("; ") + '</div>';
  if(monthly && m && fee && amt > 0 && amt < fee && !part.length) notes += '<div class="wr"><i class="fa-solid fa-triangle-exclamation"></i> মাসিক চাঁদা ' + tk(fee) + ' — এটি আংশিক জমা হবে; বাকি ' + tk(fee - amt) + ' ওই মাসের বকেয়া হিসেবে থাকবে।</div>';
  $("dcalc").innerHTML = (isOpsT(E.type.value) ? '<div class="wr" style="background:#fff7ed;color:#9a3412"><i class="fa-solid fa-circle-info"></i> এই টাকা সদস্যের সঞ্চয়ে যোগ হবে না — আলাদা “পরিচালনা তহবিল”-এ জমা হবে, যা থেকে সাধারণ খরচ মেটানো হয়।</div>' : '') + '<div><span>মাস</span><b>' + (monthly ? (months.length ? ymLabel(months[0]) + (k > 1 ? ' — ' + ymLabel(months[k - 1]) : '') : '—') : 'প্রযোজ্য নয়') + '</b></div><div><span>মোট জমা</span><b class="y">' + tk(amt * (monthly ? k - dup.length : 1)) + '</b></div>' + (dup.length ? '<div class="wr"><i class="fa-solid fa-triangle-exclamation"></i> ' + dup.map(ymLabel).join(", ") + ' মাসের পুরো জমা আগেই আছে — বাদ দেওয়া হবে</div>' : '') + notes;
};
function fRepay(lid){
  var run = S.loans.filter(function(l){ return l.status === "running"; }).sort(function(a, b){ return String(a.memberId).localeCompare(String(b.memberId), undefined, {numeric: true}); });
  if(!run.length){ toast("কোনো চলমান করয নেই।"); return; }
  var o = '<option value="">— চলমান করয নির্বাচন করুন —</option>' + run.map(function(l){ var I = loanInfo(l); return '<option value="' + l.id + '"' + (l.id === lid ? ' selected="selected"' : '') + '>' + esc(l.memberId) + ' — ' + esc(l.memberName) + ' · ' + esc(l.receiptNo) + ' · বকেয়া ' + tk(I.due) + '</option>'; }).join("");
  openM('<form data-calc="repay" data-form="repay">' + mHead("fa-solid fa-money-bill-transfer", "কিস্তি গ্রহণ", "পরিশোধের পর বকেয়া ও স্ট্যাটাস স্বয়ংক্রিয়ভাবে হালনাগাদ হবে") + '<div class="frm">' +
    fsel("loan", "চলমান করয *", o, 'required="required"', true) + fx("amount", "কিস্তির পরিমাণ (৳) *", "", "number", 'min="1" required="required"') + fx("date", "তারিখ", today(), "date") +
    fsel("method", "মাধ্যম", opts(METHODS)) + fx("note", "মন্তব্য", "", "text", 'maxlength="200"') + '<div class="f full"><div class="calcb sm" id="rcalc"></div></div>' +
    '</div>' + mFoot("কিস্তি নিশ্চিত করুন", "bt-teal") + '</form>', "lg");
  CALC.repay($("appModalBox").querySelector("form"), {name: "loan"});
}
CALC.repay = function(f, t){
  var E = f.elements, l = null; S.loans.forEach(function(x){ if(x.id === E.loan.value) l = x; });
  if(!l){ $("rcalc").innerHTML = '<div><span>করয নির্বাচন করুন</span><b>—</b></div>'; return; }
  var I = loanInfo(l);
  if(t && t.name === "loan") E.amount.value = Math.min(I.inst, I.due);
  var a = +E.amount.value || 0, after = I.due - a;
  $("rcalc").innerHTML = '<div><span>করয পরিমাণ</span><b>' + tk(l.amount) + '</b></div><div><span>এ পর্যন্ত পরিশোধ</span><b>' + tk(I.paid) + '</b></div><div><span>বর্তমান বকেয়া</span><b>' + tk(I.due) + '</b></div><div><span>মাসিক কিস্তি</span><b>' + tk(I.inst) + '</b></div><div><span>পরিশোধের পর বকেয়া</span><b class="y">' + tk(Math.max(0, after)) + '</b></div>' + (after < 0 ? '<div class="wr">পরিমাণটি বকেয়ার চেয়ে বেশি</div>' : (after === 0 && a ? '<div class="okl"><i class="fa-solid fa-circle-check"></i> এই কিস্তিতে করয সম্পূর্ণ পরিশোধিত হবে</div>' : ''));
};
function fInvest(){
  openM('<form data-form="invest">' + mHead("fa-solid fa-chart-line", "নতুন বিনিয়োগ", "শরিয়াহসম্মত হালাল বিনিয়োগ") + '<div class="frm">' +
    fx("title", "প্রকল্পের নাম *", "", "text", 'maxlength="100" required="required"', true) + fx("amount", "বিনিয়োগের পরিমাণ (৳) *", "", "number", 'min="1" required="required"') + fx("date", "তারিখ", today(), "date") +
    fx("partner", "অংশীদার / প্রতিষ্ঠান", "", "text", 'maxlength="100"') + fsel("kind", "চুক্তির ধরন", opts(["মুদারাবা","মুশারাকা","অন্যান্য হালাল"])) +
    fx("note", "বিবরণ", "", "text", 'maxlength="200"', true) + '</div>' + mFoot("বিনিয়োগ সংরক্ষণ") + '</form>');
}
function fCloseInv(id){
  var x = null; S.invests.forEach(function(i){ if(i.id === id) x = i; }); if(!x) return;
  openM('<form data-form="closeInv" data-id="' + id + '">' + mHead("fa-solid fa-sack-dollar", "বিনিয়োগ সমাপ্ত করুন", esc(x.title) + " · বিনিয়োগ " + tk(x.amount)) + '<div class="frm">' +
    fx("returnAmount", "ফেরত প্রাপ্ত মোট অর্থ (মূলধন + লাভ) ৳ *", x.amount, "number", 'min="0" required="required"') + fx("closedOn", "তারিখ", today(), "date") + '</div>' + mFoot("সমাপ্ত করুন", "bt-green") + '</form>');
}
function fNotice(){
  openM('<form data-form="notice">' + mHead("fa-solid fa-bullhorn", "নতুন নোটিশ", "ওয়েবসাইটে সাথে সাথে প্রকাশিত হবে") + '<div class="frm">' + fx("title", "শিরোনাম *", "", "text", 'maxlength="120" required="required"', true) + fta("body", "বিস্তারিত *", "", 'maxlength="2000" required="required"') + noticeFormFields() + '</div>' + mFoot("প্রকাশ করুন") + '</form>');
}
function fBoard(id){
  var b = null; S.board.forEach(function(x){ if(x.id === id) b = x; }); b = b || {order: S.board.length + 1};
  openM('<form data-form="board" data-id="' + (id || "") + '">' + mHead("fa-solid fa-sitemap", id ? "পর্ষদ সদস্য সম্পাদনা" : "পর্ষদ সদস্য যুক্ত করুন") + '<div class="frm">' + fx("name", "নাম *", b.name, "text", 'maxlength="80" required="required"') + fx("role", "পদ *", b.role, "text", 'maxlength="60" required="required" placeholder="সভাপতি / কোষাধ্যক্ষ ..."') + fx("phone", "মোবাইল", b.phone, "tel", 'maxlength="20"') + fx("order", "ক্রম", b.order, "number", 'min="0"') + '<div class="f full"><label>ছবি</label><div class="phw"><span class="php" id="phPrev">' + (okImg(b.photo) ? '<img alt="" src="' + esc(b.photo) + '"/>' : '<i class="fa-regular fa-user"></i>') + '</span></div><input accept="image/*" class="phf" name="photoFile" type="file"/><input name="photo" type="hidden" value="' + esc(b.photo || "") + '"/>' + (okImg(b.photo) ? '<a class="phx" data-act="phClear">ছবি মুছুন</a>' : '') + '</div>' + '</div>' + mFoot("সংরক্ষণ") + '</form>');
}
function fLink(){
  openM('<form data-form="link">' + mHead("fa-solid fa-link", "নতুন লিংক") + '<div class="frm">' + fx("title", "শিরোনাম *", "", "text", 'maxlength="80" required="required"', true) + fx("url", "লিংক (https://...) *", "", "url", 'maxlength="500" required="required"', true) + '</div>' + mFoot("যুক্ত করুন") + '</form>');
}
function successM(title, sub, act, ids){
  openM('<div class="succ"><i class="fa-solid fa-circle-check"></i><h3>' + title + '</h3><p>' + (sub || "") + '</p><div class="mf c"><button class="bt bt-ghost" data-act="mclose" type="button">বন্ধ করুন</button>' + (act ? '<button class="bt bt-blue" data-act="' + act + '" data-id="' + ids + '" type="button"><i class="fa-regular fa-file-lines"></i> রসিদ দেখুন (প্রিন্ট / PDF / PNG)</button>' : '') + '</div></div>', "sm");
}

/* =================== WRITE OPERATIONS =================== */
function col(n){ return db.collection(n); }
function metaRef(){ return col("meta").doc("counters"); }
function vals(f){ var o = {}; Array.prototype.forEach.call(f.elements, function(e){ if(!e.name || e.disabled || e.type === "file") return; if(e.type === "checkbox") o[e.name] = e.checked; else if(e.type === "radio"){ if(e.checked) o[e.name] = e.value; } else o[e.name] = String(e.value).trim(); }); return o; }
function seqTx(key, count, write, ex){
  return db.runTransaction(function(tx){
    return Promise.all([tx.get(metaRef()), ex ? tx.get(ex.ref) : null]).then(function(r){
      if(ex) ex.check(r[1]);
      var c = r[0], cur = (c.exists && c.data()[key]) || 0, u = {}; u[key] = cur + count; tx.set(metaRef(), u, {merge: true}); write(tx, cur + 1);
      if(ex && ex.after) ex.after(tx);
    });
  });
}
/* a member's payment info (payReq) is closed in the SAME transaction that writes its receipt — it can never be approved twice */
function prqEx(f){
  var id = f && f.getAttribute && f.getAttribute("data-prq"); if(!id) return null;
  var ref = col("payReq").doc(id);
  return {ref: ref,
    check: function(s){ if(!s || !s.exists || s.data().status !== "pending") throw new Error("এই পেমেন্টের তথ্যটি আগেই যাচাই / নিষ্পত্তি করা হয়েছে — আবার জমা নেওয়া হয়নি।"); },
    after: function(tx){ tx.update(ref, {status: "ok", decidedAt: TS(), byName: myName()}); }};
}
function propagate(mid, upd, oldEmail){
  var ops = [], oe = lc(oldEmail), ne = upd.memberEmail;
  function add(list, c, u){ (list || []).forEach(function(d){ if(d.memberRef === mid) ops.push([col(c).doc(d.id), u || upd]); }); }
  add(S.deposits, "deposits"); add(S.opsDeps, "deposits"); add(S.wds, "withdrawals"); add(S.loans, "loans"); add(S.repays, "repayments");
  add(S.payReq, "payReq"); add(S.mupd, "memberUpdates"); add(S.cmp, "complaints"); add(S.svc, "svcReq");
  (S.chat || []).forEach(function(d){ if(d.mid === mid) ops.push([col("chat").doc(d.id), upd]); });
  (S.ft || []).forEach(function(d){
    if(d.fromRef === mid) ops.push([col("ftReq").doc(d.id), {fromName: upd.memberName, fromEmail: ne, fromId: upd.memberId}]);
    if(d.toRef === mid) ops.push([col("ftReq").doc(d.id), {toName: upd.memberName, toEmail: ne, toId: upd.memberId}]);
  });
  /* loans of other members where this member is the guarantor (found by the old e-mail) */
  if(oe && oe !== ne) S.loans.forEach(function(l){ if(lc(l.guarantorEmail) === oe) ops.push([col("loans").doc(l.id), {guarantorEmail: ne}]); });
  var p = Promise.resolve();
  for(var i = 0; i < ops.length; i += 400){ (function(chunk){ p = p.then(function(){ var b = db.batch(); chunk.forEach(function(r){ b.update(r[0], r[1]); }); return b.commit(); }); })(ops.slice(i, i + 400)); }
  return p;
}
var FORM = {};
FORM.member = function(f){
  var v = vals(f), id = f.getAttribute("data-id"), old = id ? memById(id) : null, email = lc(v.email);
  if(v.photo && !okImg(v.photo)){ toast("ছবিটি সঠিক নয় — অন্য একটি ছবি দিন।"); return; }
  if(+v.monthly > MAX_MONTHLY){ toast("নীতিমালা অনুযায়ী মাসিক কিস্তি সর্বোচ্চ ৳ ১,০০,০০০ (এক লক্ষ) টাকা।"); return; }
  if(email && S.members.some(function(m){ return m.id !== id && lc(m.email) === email; })){ toast("এই ইমেইল অন্য সদস্যের সাথে যুক্ত আছে।"); return; }
  if(v.memberId && S.members.some(function(m){ return m.id !== id && lc(m.memberId) === lc(v.memberId); })){ toast("এই সদস্য আইডি আগেই ব্যবহৃত হয়েছে।"); return; }
  var data = {name: v.name, phone: v.phone, email: email, school: v.school, designation: v.designation, father: v.father, address: v.address, nominee: v.nominee, nomineeRel: v.nomineeRel || "", nid: v.nid || "", joinDate: v.joinDate || today(), monthly: +v.monthly || 0, photo: v.photo, status: v.status || "active", note: v.note, updatedAt: TS()};
  if(id){
    if(v.memberId) data.memberId = v.memberId;
    return col("members").doc(id).update(data).then(function(){
      var mid = data.memberId || old.memberId;
      if(old && (old.name !== data.name || lc(old.email) !== email || old.memberId !== mid)) return propagate(id, {memberName: data.name, memberEmail: email, memberId: mid}, old.email);
    }).then(function(){ closeM(); toast("সদস্যের তথ্য হালনাগাদ হয়েছে।"); });
  }
  var fee = v.feeOn ? Math.round(+v.feeAmt || 0) : 0;
  if(v.feeOn && !(fee > 0)){ toast("সদস্য ফি-র পরিমাণ লিখুন, অথবা টিক চিহ্ন তুলে দিন।"); return; }
  var ref = col("members").doc(); data.createdAt = TS();
  var pre = String(SET("prefix") || "HPS-").toUpperCase(), used = {}, maxN = 0;
  S.members.forEach(function(m){ var mid = String(m.memberId || ""); used[lc(mid)] = 1; if(lc(mid).indexOf(lc(pre)) === 0){ var n0 = parseInt(mid.slice(pre.length), 10); if(n0 > maxN) maxN = n0; } });
  var p = v.memberId ? (data.memberId = v.memberId, ref.set(data)) : db.runTransaction(function(tx){
    return tx.get(metaRef()).then(function(c){
      var n = Math.max((c.exists && c.data().member) || 0, maxN) + 1;
      while(used[lc(pre + p3(n))]) n++;
      data.memberId = pre + p3(n); tx.set(metaRef(), {member: n}, {merge: true}); tx.set(ref, data);
    });
  });
  return p.then(function(){
    if(!fee) return null;
    var dref = col("deposits").doc();
    return seqTx("dep", 1, function(tx, n){ tx.set(dref, {memberRef: ref.id, memberId: data.memberId, memberName: data.name, memberEmail: email, type: "join", month: "", amount: fee, date: v.feeDate || today(), method: v.feeMethod || "", note: "নতুন সদস্য ফি", receiptNo: rno("DEP", n), createdAt: TS(), by: S.user.uid, byName: myName()}); })
      .then(function(){ return dref.id; }, function(e){ toast("সদস্য যুক্ত হয়েছে, কিন্তু ফি সংরক্ষণ হয়নি — প্রোফাইল থেকে আবার নিন। (" + ((e && e.message) || e) + ")"); return null; });
  }).then(function(did){
    /* the admin approved this person: link their own login (same e-mail) to the new member, so the database trusts it */
    (S.users || []).forEach(function(u){ if(email && lc(u.email) === email && u.role !== "admin" && !u.memberRef) col("users").doc(u.id).update({memberRef: ref.id}).catch(function(){}); });
    closeM(); S.mf = "active"; S.mq = ""; go("member", ref.id);
    if(did) successM("নতুন সদস্য যুক্ত হয়েছে", esc(data.memberId) + " · " + esc(data.name) + " · সদস্য ফি " + tk(fee) + " খরচ ফান্ডে জমা হয়েছে", "rDep", did);
    else toast("নতুন সদস্য যুক্ত হয়েছে: " + data.memberId);
  });
};
FORM.detail = function(f){
  var v = vals(f), id = f.getAttribute("data-id"), old = memById(id), email = lc(v.email), d = {};
  if(!old) return;
  if(+v.monthly > MAX_MONTHLY){ toast("নীতিমালা অনুযায়ী মাসিক কিস্তি সর্বোচ্চ ৳ ১,০০,০০০ (এক লক্ষ) টাকা।"); return; }
  if(email && S.members.some(function(m){ return m.id !== id && lc(m.email) === email; })){ toast("এই ইমেইল অন্য সদস্যের সাথে যুক্ত আছে।"); return; }
  mformKeys().forEach(function(k){ if(v[k] !== undefined) d[k] = v[k]; });
  d.email = email; d.monthly = +v.monthly || 0; d.updatedAt = TS();
  return col("members").doc(id).update(d).then(function(){
    if(old.name !== d.name || lc(old.email) !== email) return propagate(id, {memberName: d.name, memberEmail: email, memberId: old.memberId}, old.email);
  }).then(function(){ closeM(); toast("সদস্য ফরম হালনাগাদ হয়েছে।"); });
};
FORM.withdraw = function(f){
  var v = vals(f), m = memById(f.getAttribute("data-id")), amt = +v.amount; if(!m) return;
  var C = memberCalc(m.id);
  if(!(amt > 0) || amt > C.bal){ toast("পরিমাণ সঞ্চয় স্থিতির (" + tk(C.bal) + ") মধ্যে হতে হবে।"); return; }
  var hold = savHold(m, C);
  if(hold > 0 && amt > C.bal - hold){
    var why = prompt("সদস্যের " + tk(C.due) + " করয বকেয়া আছে — নিয়ম অনুযায়ী সঞ্চয়ের " + tk(hold) + " আটকে থাকে, এখন তোলা যায় " + tk(Math.max(0, C.bal - hold)) + "।\n\nতবুও " + tk(amt) + " তুলতে চাইলে কারণ লিখুন (অডিট লগে থাকবে):", "");
    if(why === null) return;
    why = String(why).trim(); if(why.length < 3){ toast("কারণ না লিখলে আটকে থাকা সঞ্চয় তোলা যাবে না।"); return; }
    v.note = ("[বকেয়া থাকা অবস্থায় উত্তোলন — " + why + "] " + (v.note || "")).slice(0, 300);
  }
  if(amt > totals().bal){ toast("তহবিলে পর্যাপ্ত নগদ নেই।"); return; }
  var ref = col("withdrawals").doc();
  return seqTx("wd", 1, function(tx, n){ tx.set(ref, {memberRef: m.id, memberId: m.memberId, memberName: m.name, memberEmail: lc(m.email), amount: amt, date: v.date || today(), reason: v.reason, method: v.method, note: v.note || "", balAfter: C.bal - amt, receiptNo: rno("WD", n), createdAt: TS(), by: S.user.uid, byName: myName()}); })
    .then(function(){ successM("উত্তোলন সম্পন্ন হয়েছে", esc(m.name) + " · " + tk(amt), "rWd", ref.id); });
};
FORM.gallery = function(f){
  var files = f.elements.files.files, v = vals(f);
  if(!files || !files.length){ toast("আগে ছবি নির্বাচন করুন।"); return; }
  var list = Array.prototype.slice.call(files, 0, 20).filter(function(x){ return /^image\//.test(x.type); }), done = 0, prog = $("galProg");
  if(!list.length){ toast("শুধু ছবি ফাইল দিন।"); return; }
  return list.reduce(function(p, file, i){
    return p.then(function(){
      prog.textContent = "আপলোড হচ্ছে… " + bnd(done + 1) + " / " + bnd(list.length);
      return Promise.all([resizeImg(file, 480, .72), resizeImg(file, 1400, .8)]).then(function(r){
        var ref = col("gallery").doc(), b = db.batch();
        b.set(ref, {title: v.title ? v.title + (list.length > 1 ? " (" + bnd(i + 1) + ")" : "") : "", album: v.album || "সাধারণ", date: v.date || today(), thumb: r[0], createdAt: TS(), by: S.user.uid, byName: myName()});
        b.set(col("galleryFull").doc(ref.id), {img: r[1]});
        return b.commit();
      }).then(function(){ done++; });
    });
  }, Promise.resolve()).then(function(){ prog.textContent = ""; f.reset(); $("dropTxt").textContent = "এখানে চাপ দিয়ে ছবি বেছে নিন"; S.dirty = false; S.galA = v.album || "all"; toast(bnd(done) + "টি ছবি গ্যালারিতে যুক্ত হয়েছে।"); render(); });
};
FORM.deposit = function(f){
  var v = vals(f), m = memById(v.member), amt = +v.amount;
  if(!m){ toast("সদস্য নির্বাচন করুন।"); return; }
  if(!(amt > 0)){ toast("পরিমাণ সঠিক নয়।"); return; }
  if(v.type === "monthly" && amt > MAX_MONTHLY){ toast("নীতিমালা অনুযায়ী মাসিক জমা সর্বোচ্চ ৳ ১,০০,০০০ (এক লক্ষ) টাকা।"); return; }
  var months = [""];
  if(v.type === "monthly"){
    if(!v.month){ toast("মাস নির্বাচন করুন।"); return; }
    var k = Math.min(12, Math.max(1, +v.count || 1)), MI = monInfo(S.deposits.filter(function(d){ return d.memberRef === m.id; })), fee = monFee(m);
    months = []; for(var i = 0; i < k; i++){ var ym = addMonths(v.month, i); if(!monFull(MI, ym)) months.push(ym); }
    if(!months.length){ toast("নির্বাচিত মাসগুলোর পুরো জমা আগেই নেওয়া হয়েছে।"); return; }
    /* the fee in force for each month is kept on the receipt; a partial month carries the fee it was short of */
    var feeOf = function(ym){ return MI.fee[ym] || fee; };
    var shortM = months.filter(function(ym){ return amt < monLeft(MI, ym, feeOf(ym)); });
    if(shortM.length && !confirm("মাসিক চাঁদা " + tk(fee) + "। " + shortM.map(ymLabel).join(", ") + " মাসে " + tk(amt) + " জমা হলে মাসটি আংশিক থাকবে (বাকিটুকু বকেয়া দেখাবে)।\n\nআংশিক জমা হিসেবেই নেবেন?")) return;
  }
  var refs = months.map(function(){ return col("deposits").doc(); });
  return seqTx("dep", months.length, function(tx, n){
    months.forEach(function(mo, i){ var d = {memberRef: m.id, memberId: m.memberId, memberName: m.name, memberEmail: lc(m.email), type: v.type, month: mo, amount: amt, date: v.date || today(), method: v.method, note: v.note || "", receiptNo: rno("DEP", n + i), createdAt: TS(), by: S.user.uid, byName: myName()}; if(v.type === "monthly" && feeOf(mo)) d.fee = feeOf(mo); tx.set(refs[i], d); });
  }, prqEx(f)).then(function(){ successM("জমা সফলভাবে গ্রহণ করা হয়েছে", esc(m.name) + " · " + tk(amt * months.length) + (months[0] ? " · " + months.map(ymLabel).join(", ") : ""), "rDep", refs.map(function(r){ return r.id; }).join(",")); });
};
function topUp(f, v, m, amt){
  amt = Math.round(amt);
  if(!(amt > 0)){ toast("পরিমাণ সঠিক নয়।"); return; }
  if(!v.agree){ toast("শর্তাবলিতে সম্মতি দিন।"); return; }
  if(amt > totals().bal){ toast("তহবিলে পর্যাপ্ত অর্থ নেই (স্থিতি " + tk(totals().bal) + ")।"); return; }
  var L0 = findIn(S.loans, v.topLoan); if(!L0){ toast("করযটি পাওয়া যায়নি।"); return; }
  if((+L0.amount || 0) + amt > SET("maxAmount")){ toast("নতুন মোট করয সর্বোচ্চ সীমার (" + tk(SET("maxAmount")) + ") বেশি হয়ে যাচ্ছে।"); return; }
  var date = v.date || today(), ext = Math.max(0, Math.round(+v.ext || 0));
  var P0 = topPlan(L0, amt, date, ext); if(P0.err){ toast(P0.err); return; }
  if(!confirm(m.name + "-এর করয " + L0.receiptNo + " (" + tk(L0.amount) + ")-এর সঙ্গে " + tk(amt) + " যোগ করবেন?\n\nনতুন মোট: " + tk(P0.newAmt) + "\nনতুন মাসিক কিস্তি: " + tk(P0.inst) + " · শেষ মাস: " + ymLabel(P0.endYM))) return;
  var lref = col("loans").doc(L0.id);
  return db.runTransaction(function(tx){
    return Promise.all([tx.get(lref), tx.get(metaRef())]).then(function(r){
      var L = r[0].data(); if(!L || L.status !== "running") throw new Error("করযটি এখন চলমান নয় — নতুন করয হিসেবে দিন।");
      L.id = L0.id; var P = topPlan(L, amt, date, ext); if(P.err) throw new Error(P.err);
      var n = ((r[1].exists && r[1].data().top) || 0) + 1, tops = (L.topups || []).slice();
      tops.push({amount: amt, date: date, no: rno("KT", n), at: P.el, ext: ext, reason: String(v.reason || "").slice(0, 300), by: S.user.uid, byName: myName()});
      var u = {amount: P.newAmt, months: P.newMonths, installment: P.inst, segs: P.segs, topups: tops, updatedAt: TS()};
      if(!L.topups || !L.topups.length) u.baseAmount = +L.amount || 0;
      tx.update(lref, u); tx.set(metaRef(), {top: n}, {merge: true});
    });
  }).then(function(){ S.dirty = false; S.applyM = null; successM("আগের করযের সঙ্গে যুক্ত হয়েছে", esc(m.name) + " · " + esc(L0.receiptNo) + " · +" + tk(amt) + " → মোট " + tk(P0.newAmt), "rLoan", L0.id); go("loans", "running"); });
}
FORM.loan = function(f){
  var v = vals(f), adm = S.role === "admin", m = adm ? memById(v.member) : S.me, amt = +v.amount, mon = +v.months;
  if(!m){ toast("সদস্য নির্বাচন করুন।"); return; }
  if(m.status !== "active"){ toast("শুধু সক্রিয় সদস্যের জন্য করয দেওয়া যাবে।"); return; }
  if(adm && v.topLoan && v.join !== "new") return topUp(f, v, m, amt);
  if(!(amt >= 1000 && amt <= SET("maxAmount"))){ toast("পরিমাণ ৳1,000 থেকে " + tk(SET("maxAmount")) + " এর মধ্যে হতে হবে।"); return; }
  if(!(mon >= 1 && mon <= SET("maxMonths"))){ toast("মেয়াদ ১ থেকে " + num(SET("maxMonths")) + " মাসের মধ্যে হতে হবে।"); return; }
  if(!v.agree){ toast("শর্তাবলিতে সম্মতি দিন।"); return; }
  var C = memberCalc(m.id), g = adm ? memById(v.guarantor) : null;
  if(adm && g && g.id === m.id){ toast("আবেদনকারী নিজে জামিনদার হতে পারবেন না।"); return; }
  if(!adm && C.running.length){ toast("আপনার একটি চলমান করয আছে। পরিশোধের পর নতুন আবেদন করুন।"); return; }
  if(!adm && C.loans.some(function(l){ return l.status === "pending"; })){ toast("আপনার একটি আবেদন ইতিমধ্যে অপেক্ষমাণ আছে।"); return; }
  var base = {memberRef: m.id, memberId: m.memberId, memberName: m.name, memberEmail: lc(m.email), type: v.type, amount: amt, months: mon, installment: Math.ceil(amt / mon),
    guarantor: g ? g.memberId + " — " + g.name : (v.guarantorText || ""), guarantorRef: g ? g.id : "", reason: v.reason, paid: 0, date: v.date || today(), status: "pending", receiptNo: "", rejectReason: "", createdAt: TS(), by: S.user.uid, byName: myName()};
  var ref = col("loans").doc();
  if(adm && g && v.mode !== "running"){ base.guarantorEmail = lc(g.email || ""); base.gStatus = "pending"; base.gReqAt = TS(); }
  if(adm && v.mode === "running"){
    var T = totals(), w = [];
    if(amt > T.bal){ toast("তহবিলে পর্যাপ্ত অর্থ নেই (স্থিতি " + tk(T.bal) + ")।"); return; }
    if(amt > T.quota) w.push("পরিমাণটি করযযোগ্য কোটার বেশি");
    if(C.running.length) w.push("সদস্যের একটি চলমান করয আছে");
    if(w.length && !confirm(w.join(" এবং ") + "। তবুও বিতরণ করবেন?")) return;
    return seqTx("loan", 1, function(tx, n){ base.status = "running"; base.disbursedOn = base.date; base.receiptNo = rno("KH", n); base.approvedBy = S.user.uid; base.approvedByName = myName(); tx.set(ref, base); })
      .then(function(){ S.dirty = false; S.applyM = null; successM("করয বিতরণ সম্পন্ন হয়েছে", esc(m.name) + " · " + tk(amt) + " · " + num(mon) + " কিস্তি", "rLoan", ref.id); go("loans", "running"); });
  }
  return ref.set(base).then(function(){ S.dirty = false; S.applyM = null; toast("আবেদন জমা হয়েছে। কমিটি শীঘ্রই সিদ্ধান্ত জানাবে।"); go(adm ? "loans" : "dashboard", "pending"); });
};
FORM.repay = function(f){
  var v = vals(f), amt = +v.amount;
  if(!v.loan){ toast("করয নির্বাচন করুন।"); return; }
  if(!(amt > 0)){ toast("পরিমাণ সঠিক নয়।"); return; }
  var lref = col("loans").doc(v.loan), rref = col("repayments").doc(), closed = false, PX = prqEx(f);
  return db.runTransaction(function(tx){
    return Promise.all([tx.get(lref), tx.get(metaRef()), PX ? tx.get(PX.ref) : null]).then(function(r){
      if(PX) PX.check(r[2]);
      var L = r[0].data();
      if(!L || L.status !== "running") throw new Error("করযটি চলমান নয়।");
      var paid0 = +L.paid || 0, due = L.amount - paid0;
      if(amt > due) throw new Error("পরিমাণটি বকেয়ার (" + tk(due) + ") চেয়ে বেশি।");
      var n = ((r[1].exists && r[1].data().rep) || 0) + 1, paid = paid0 + amt, upd = {paid: paid};
      if(paid >= L.amount){ upd.status = "closed"; upd.closedOn = v.date || today(); closed = true; }
      tx.update(lref, upd);
      tx.set(metaRef(), {rep: n}, {merge: true});
      if(PX) PX.after(tx);
      tx.set(rref, {loanRef: v.loan, loanNo: L.receiptNo, memberRef: L.memberRef, memberId: L.memberId, memberName: L.memberName, memberEmail: L.memberEmail, amount: amt, date: v.date || today(), method: v.method, note: v.note || "", receiptNo: rno("RP", n), dueAfter: L.amount - paid, createdAt: TS(), by: S.user.uid, byName: myName()});
    });
  }).then(function(){ successM(closed ? "আলহামদুলিল্লাহ! করয সম্পূর্ণ পরিশোধিত" : "কিস্তি সফলভাবে গ্রহণ করা হয়েছে", tk(amt) + " গ্রহণ করা হয়েছে", "rRep", rref.id); });
};
FORM.invest = function(f){
  var v = vals(f), amt = +v.amount; if(!(amt > 0)){ toast("পরিমাণ সঠিক নয়।"); return; }
  if(amt > totals().bal){ toast("তহবিলে পর্যাপ্ত অর্থ নেই।"); return; }
  return col("investments").add({title: v.title, amount: amt, date: v.date || today(), partner: v.partner || "", kind: v.kind, note: v.note || "", status: "running", returnAmount: 0, createdAt: TS(), by: S.user.uid, byName: myName()}).then(function(){ closeM(); toast("বিনিয়োগ সংরক্ষিত হয়েছে।"); });
};
FORM.closeInv = function(f){ var v = vals(f); return col("investments").doc(f.getAttribute("data-id")).update({status: "closed", returnAmount: +v.returnAmount || 0, closedOn: v.closedOn || today(), closedBy: S.user.uid, closedByName: myName()}).then(function(){ closeM(); toast("বিনিয়োগ সমাপ্ত হয়েছে।"); }); };
FORM.notice = function(f){ return noticeSave(f, vals(f)); };
FORM.board = function(f){
  var v = vals(f), id = f.getAttribute("data-id"); if(v.photo && !okImg(v.photo)){ toast("ছবিটি সঠিক নয় — অন্য একটি ছবি দিন।"); return; }
  var d = {name: v.name, role: v.role, phone: v.phone, order: +v.order || 0, photo: v.photo || ""};
  return (id ? col("board").doc(id).update(d) : col("board").add(d)).then(function(){ closeM(); toast("সংরক্ষিত হয়েছে।"); });
};
FORM.link = function(f){
  var v = vals(f); if(!okUrl(v.url)){ toast("লিংক http:// বা https:// দিয়ে শুরু হতে হবে।"); return; }
  var L = (SET("links") || []).slice(); L.push({title: v.title, url: v.url});
  return col("settings").doc("app").set({links: L}, {merge: true}).then(function(){ closeM(); toast("লিংক যুক্ত হয়েছে।"); });
};
FORM.settings = function(f){
  var v = vals(f), d = {};
  ["orgName","orgBn","orgSub","estd","place","address","phone","email","hours","logo","prefix","faq","terms","whatsapp","payInfo"].forEach(function(k){ d[k] = v[k] || ""; });
  ["monthly","quota","maxMonths","maxAmount","loanX","minMonths","fyStart","maxGuar","opsFee","joinFee","idYears"].forEach(function(k){ d[k] = +v[k] || 0; });
  if(d.logo && !okImg(d.logo)){ toast("লোগোর লিংক https:// দিয়ে শুরু হতে হবে।"); return; }
  if(d.faq === DEF_FAQ.map(function(x){ return x[0] + " || " + x[1]; }).join("\n")) d.faq = "";
  if(d.terms === DEF_TERMS.join("\n") || d.terms === policyShort().join("\n")) d.terms = "";
  return col("settings").doc("app").set(d, {merge: true}).then(function(){ S.dirty = false; toast("সেটিংস সংরক্ষিত হয়েছে।"); render(true); });
};

/* =================== PRINT / RECEIPTS =================== */
var PRINT_CSS = "*{box-sizing:border-box}body{font-family:'KH',sans-serif;color:#1e1b3a;margin:0;padding:24px;background:#fff;font-size:14px;line-height:1.5}" +
  ".doc{width:190mm;max-width:100%;margin:0 auto 24px;border:1.5px solid #4428b8;border-radius:14px;padding:26px 30px;position:relative;overflow:hidden}.doc+.doc{page-break-before:always;break-before:page}" +
  ".doc:before{content:'করযে হাসানাহ';position:absolute;left:0;right:0;top:40%;text-align:center;font-size:84px;font-weight:700;color:rgba(91,63,214,.05);transform:rotate(-18deg);pointer-events:none}" +
  ".hd{display:flex;gap:14px;align-items:center;border-bottom:2px solid #5b3fd6;padding-bottom:14px;margin-bottom:14px}.hd .lg{width:58px;height:58px;border-radius:14px;background:linear-gradient(135deg,#7a5cf0,#4428b8);color:#fff;display:flex;align-items:center;justify-content:center;font-size:26px;font-weight:700;overflow:hidden;flex:none}.hd .lg img{width:100%;height:100%;object-fit:cover}" +
  ".hd h1{margin:0;font-size:21px;color:#2a1b7a}.hd p{margin:1px 0;color:#5f5b7d;font-size:12.5px}.hd .no{margin-left:auto;text-align:right;font-size:12.5px;color:#5f5b7d}.hd .no b{display:block;color:#2a1b7a;font-size:14px}" +
  ".tt{display:table;margin:4px auto 16px;font-size:16px;color:#fff;background:#4428b8;padding:4px 24px;border-radius:30px}" +
  "table{width:100%;border-collapse:collapse;margin:6px 0 12px}.kv td{padding:7px 10px;border-bottom:1px dashed #d9d3f3}.kv td:first-child{width:38%;color:#5f5b7d}.kv td:last-child{font-weight:600}" +
  ".tb{border-radius:8px;overflow:hidden}.tb th{background:linear-gradient(180deg,#efeaff,#e6dfff);color:#2a1b7a;text-align:center;padding:7px 8px;font-size:12.5px;font-weight:700;border:1px solid #d9d1f6;white-space:nowrap;vertical-align:middle}" +
  ".tb td{padding:6px 8px;border:1px solid #ebe7f7;font-size:12.5px;white-space:nowrap;vertical-align:middle}.tb tbody tr:nth-child(even) td{background:#faf8ff}.tb tr.tot td,.tb tfoot td{background:#f1edff;font-weight:700;color:#2a1b7a}" +
  ".tb .r{text-align:right;font-variant-numeric:tabular-nums}.tb th.r{text-align:right}.tb .c{text-align:center}.tb td img{vertical-align:middle;display:inline-block}" +
  "body{-webkit-print-color-adjust:exact;print-color-adjust:exact}html.land .doc{width:277mm}" +
  ".big{background:#f6f3ff;border:1px solid #e1dbf7;border-radius:10px;padding:10px 14px;display:flex;justify-content:space-between;align-items:center;margin:10px 0}.big b{font-size:22px;color:#2a1b7a}" +
  ".sum{display:flex;gap:10px;margin:10px 0}.sum div{flex:1;border:1px solid #e1dbf7;border-radius:10px;padding:8px 10px;background:#faf9ff}.sum small{display:block;color:#5f5b7d;font-size:11.5px}.sum b{font-size:15px;color:#2a1b7a}" +
  ".sg{display:flex;justify-content:space-between;gap:22px;margin-top:54px}.sg div{flex:1;border-top:1px solid #333;text-align:center;padding-top:5px;font-size:12.5px}" +
  ".ft{margin-top:16px;text-align:center;color:#8a86a8;font-size:11px}.ln{border-bottom:1px dotted #555;display:inline-block;width:100%;min-height:20px}" +
  ".fl td{padding:8px 6px;vertical-align:bottom}.fl td:first-child{width:34%;color:#3a3756;white-space:nowrap}.fl2 td{padding:6px 5px;font-size:12.5px}.fl2 td:nth-child(odd){width:17%;color:#3a3756;white-space:nowrap}.fl2 td:nth-child(even){width:33%}.fl2 td:first-child{width:17%}" +
  "h3{font-size:14.5px;color:#2a1b7a;margin:14px 0 6px;border-left:4px solid #5b3fd6;padding-left:8px}ol{padding-left:20px;margin:6px 0}ol li{margin:2px 0;font-size:12.5px}" +
  ".hd .lg.im{background:none;width:70px;height:70px;border-radius:50%}.hd .lg.im img{object-fit:contain}.doc .wm{position:absolute;left:50%;top:52%;width:360px;height:360px;margin:-180px 0 0 -180px;opacity:.07;pointer-events:none;z-index:0}.doc>*:not(.wm){position:relative;z-index:1}" +
  ".pd{color:#13803d;font-weight:700}.du{color:#c4262c;font-weight:700}.box2{border:1px dashed #b9b0e6;border-radius:10px;padding:10px 12px;margin-top:10px}@page{size:A4 portrait;margin:10mm}@media print{.doc.sgb{min-height:var(--pgmin);display:flex;flex-direction:column}.doc.sgb>.sg{margin-top:auto;padding-top:36px}body{padding:0}.doc{border:0;border-radius:0;margin:0 auto;max-width:none}.doc:before{display:none}" +
  /* long lists across pages: no clipping / flex fragmentation (left half-empty pages), the table never wider than the page, header row repeats */
  ".doc,.doc.sgb{overflow:visible!important;display:block!important;min-height:0!important;width:auto!important}.doc .wm{position:fixed;top:50%;left:50%}" +
  ".tb{overflow:visible!important;border-radius:0!important;width:100%!important;table-layout:auto}.tb thead{display:table-header-group}.tb tfoot{display:table-footer-group}.tb tr{break-inside:avoid;page-break-inside:avoid}" +
  ".tb th,.tb td{white-space:normal!important;overflow-wrap:anywhere}.sg{break-inside:avoid;page-break-inside:avoid}}" +
  ".doc.fit1{width:190mm;max-width:none;padding:12px 16px}.fit1 .hd{padding-bottom:8px;margin-bottom:8px}.fit1 .tt{margin:2px auto 8px;font-size:15px}.fit1 h3{margin:7px 0 3px;font-size:13px}.fit1 .fl2 td{padding:3px 4px;font-size:11.5px;line-height:1.35}.fit1 .fl2 td b{font-weight:600}.fit1 .ln{min-height:15px}.fit1 .kv td{padding:3px 8px;font-size:12px}.fit1 .sg{margin-top:34px}.fit1 p{margin:4px 0}.fit1 .ft{margin-top:8px}";
function docHead(no){
  var L = okImg(SET("logo")) ? esc(SET("logo")) : "";
  return (L ? '<img alt="" class="wm" src="' + L + '"/>' : '') + '<div class="hd"><div class="lg' + (L ? ' im' : '') + '">' + (L ? '<img alt="" src="' + L + '"/>' : 'KH') + '</div><div><h1>' + esc(SET("orgBn")) + '</h1><p>' + esc(SET("orgName")) + ' · ' + esc(SET("orgSub")) + '</p><p>' + esc([SET("address") || SET("place"), SET("phone"), SET("email")].filter(Boolean).join(" · ")) + '</p></div>' + (no ? '<div class="no">' + no + '</div>' : '') + '</div>';
}
var RCPT_CSS = ".tbar{position:sticky;top:0;z-index:5;display:flex;gap:8px;justify-content:center;align-items:center;flex-wrap:wrap;padding:12px;margin:-24px -24px 22px;background:#f4f2ff;border-bottom:1px solid #e1dbf7}" +
  ".tbar button{display:inline-flex;align-items:center;gap:6px;border:1px solid #d9d2f5;background:#fff;color:#2a1b7a;font:600 14px 'KH',sans-serif;padding:8px 16px;border-radius:10px;cursor:pointer;transition:.15s}" +
  ".tbar button:hover{transform:translateY(-1px);box-shadow:0 6px 14px rgba(68,40,184,.15)}.tbar .p1{background:#4428b8;color:#fff;border-color:#4428b8}.tbar .p3{background:#0f8b8d;color:#fff;border-color:#0f8b8d}.tbar .p4{background:#25d366;color:#fff;border-color:#25d366}.tbar button:disabled{opacity:.6}" +
  ".tbar small{width:100%;text-align:center;color:#6b6886;font-size:12px}@media print{.tbar{display:none}}";
function docPage(title, inner, autoPrint, rc){
  var tb = rc ? '<div class="tbar"><button class="p1" onclick="window.print()" type="button">&#128424; প্রিন্ট</button><button onclick="window.print()" type="button">PDF</button><button class="p3" id="pngB" type="button">PNG ডাউনলোড</button><small>PDF-এর জন্য প্রিন্ট উইন্ডোতে Destination: “Save as PDF” বেছে নিন</small></div>' : '';
  var js = rc ? '<script src="https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js"><\/script><script>document.getElementById("pngB").onclick=function(){var b=this;if(!window.html2canvas){alert("PNG তৈরির টুল লোড হয়নি, ইন্টারনেট সংযোগ দেখুন।");return;}b.disabled=true;b.textContent="তৈরি হচ্ছে...";(document.fonts&&document.fonts.ready?document.fonts.ready:Promise.resolve()).then(function(){return html2canvas(document.querySelector(".doc"),{scale:2,backgroundColor:"#ffffff",useCORS:true});}).then(function(c){var a=document.createElement("a");a.href=c.toDataURL("image/png");a.download=' + JSON.stringify(String(title).replace(/[^\w\u0980-\u09FF-]+/g, "_")) + '+".png";document.body.appendChild(a);a.click();a.remove();b.disabled=false;b.textContent="PNG ডাউনলোড";}).catch(function(){alert("PNG তৈরি করা যায়নি।");b.disabled=false;b.textContent="PNG ডাউনলোড";});};<\/script>' : '';
  return '<!DOCTYPE html><html><head><meta charset="utf-8"/><title>' + esc(title) + '</title><link href="https://cdn.jsdelivr.net/gh/sa9ful/karz-hasanah-releases@main/fonts/kh-fonts.css" rel="stylesheet"/><style>' + PRINT_CSS + (rc ? RCPT_CSS : '') + (okImg(SET("logo")) ? '.doc:before{display:none}' : '') + '</style></head><body>' + tb + inner + js + '<script>(function(){function fitT(){var ts=document.querySelectorAll("table.tb,table.t");for(var i=0;i<ts.length;i++){var t=ts[i],pn=t.parentNode,cs=getComputedStyle(pn),w=pn.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight),f=12.5;t.style.fontSize="";Array.prototype.forEach.call(t.querySelectorAll("th,td"),function(c){c.style.fontSize="";c.style.padding="";});while(t.scrollWidth>w+1&&f>8.5){f-=.5;Array.prototype.forEach.call(t.querySelectorAll("th,td"),function(c){c.style.fontSize=f+"px";c.style.padding="5px "+Math.max(3,Math.round(f/2.4))+"px";});}if(t.scrollWidth>w+1&&t.closest(".doc"))return false;}return true;}function sigB(){var pr=document.createElement("div");pr.style.cssText="position:absolute;visibility:hidden;height:100mm;width:1px";document.body.appendChild(pr);var mm=pr.offsetHeight/100;pr.remove();var ph=(document.documentElement.classList.contains("land")?190:277)*mm;Array.prototype.forEach.call(document.querySelectorAll(".doc"),function(d){if(!d.querySelector(".sg")||d.classList.contains("fit1"))return;var h=d.offsetHeight,n=Math.max(1,Math.ceil((h+4*mm)/ph));d.style.setProperty("--pgmin",(n*ph-3*mm)+"px");d.classList.add("sgb");});}function run(){document.documentElement.classList.remove("land");var st=document.getElementById("landPg");if(st)st.remove();if(!fitT()){document.documentElement.classList.add("land");var s=document.createElement("style");s.id="landPg";s.textContent="@page{size:A4 landscape;margin:10mm}";document.head.appendChild(s);fitT();}sigB();}window.tbFit=run;run();(document.fonts&&document.fonts.ready?document.fonts.ready:Promise.resolve()).then(run);window.addEventListener("load",run);window.addEventListener("beforeprint",run);})();<\/script>' + (/class="doc fit1"/.test(inner) ? '<script>function fit1(){var d=document.querySelector(".doc.fit1");if(!d)return;d.style.zoom=1;var H=1000,h=d.offsetHeight;if(h>H)d.style.zoom=(H/h).toFixed(3);}fit1();(document.fonts&&document.fonts.ready?document.fonts.ready:Promise.resolve()).then(fit1);window.addEventListener("load",fit1);<\/script>' : '') + (autoPrint && !rc ? '<script>window.onload=function(){if(window.fit1)fit1();if(window.tbFit)tbFit();setTimeout(function(){window.print()},700)}<\/script>' : '') + '</body></html>';
}
function printDoc(title, inner, rc){
  var w = window.open("", "_blank", "width=880,height=920");
  if(!w){ toast("পপআপ ব্লক হয়েছে — ব্রাউজারে পপআপের অনুমতি দিন।"); return; }
  w.document.open(); w.document.write(docPage(title, inner, true, rc)); w.document.close();
}
function kvRows(arr){ return '<table class="kv">' + arr.map(function(r){ return '<tr><td>' + r[0] + '</td><td>' + r[1] + '</td></tr>'; }).join("") + '</table>'; }
var FOOT = '<div class="ft">এটি কম্পিউটারে প্রস্তুতকৃত রসিদ · ' + 'প্রিন্টের সময়: ';
function foot(){ return FOOT + dLabel(today()) + '</div>'; }
function findIn(arr, id){ for(var i = 0; i < arr.length; i++) if(arr[i].id === id) return arr[i]; return null; }
/* =================== QR / HIJRI / ID CARD =================== */
var qrcode=function(){var t=function(t,r){var e=t,n=g[r],o=null,i=0,a=null,u=[],f={},c=function(t,r){o=function(t){for(var r=new Array(t),e=0;e<t;e+=1){r[e]=new Array(t);for(var n=0;n<t;n+=1)r[e][n]=null}return r}(i=4*e+17),l(0,0),l(i-7,0),l(0,i-7),s(),h(),d(t,r),e>=7&&v(t),null==a&&(a=p(e,n,u)),w(a,r)},l=function(t,r){for(var e=-1;e<=7;e+=1)if(!(t+e<=-1||i<=t+e))for(var n=-1;n<=7;n+=1)r+n<=-1||i<=r+n||(o[t+e][r+n]=0<=e&&e<=6&&(0==n||6==n)||0<=n&&n<=6&&(0==e||6==e)||2<=e&&e<=4&&2<=n&&n<=4)},h=function(){for(var t=8;t<i-8;t+=1)null==o[t][6]&&(o[t][6]=t%2==0);for(var r=8;r<i-8;r+=1)null==o[6][r]&&(o[6][r]=r%2==0)},s=function(){for(var t=B.getPatternPosition(e),r=0;r<t.length;r+=1)for(var n=0;n<t.length;n+=1){var i=t[r],a=t[n];if(null==o[i][a])for(var u=-2;u<=2;u+=1)for(var f=-2;f<=2;f+=1)o[i+u][a+f]=-2==u||2==u||-2==f||2==f||0==u&&0==f}},v=function(t){for(var r=B.getBCHTypeNumber(e),n=0;n<18;n+=1){var a=!t&&1==(r>>n&1);o[Math.floor(n/3)][n%3+i-8-3]=a}for(n=0;n<18;n+=1){a=!t&&1==(r>>n&1);o[n%3+i-8-3][Math.floor(n/3)]=a}},d=function(t,r){for(var e=n<<3|r,a=B.getBCHTypeInfo(e),u=0;u<15;u+=1){var f=!t&&1==(a>>u&1);u<6?o[u][8]=f:u<8?o[u+1][8]=f:o[i-15+u][8]=f}for(u=0;u<15;u+=1){f=!t&&1==(a>>u&1);u<8?o[8][i-u-1]=f:u<9?o[8][15-u-1+1]=f:o[8][15-u-1]=f}o[i-8][8]=!t},w=function(t,r){for(var e=-1,n=i-1,a=7,u=0,f=B.getMaskFunction(r),c=i-1;c>0;c-=2)for(6==c&&(c-=1);;){for(var g=0;g<2;g+=1)if(null==o[n][c-g]){var l=!1;u<t.length&&(l=1==(t[u]>>>a&1)),f(n,c-g)&&(l=!l),o[n][c-g]=l,-1==(a-=1)&&(u+=1,a=7)}if((n+=e)<0||i<=n){n-=e,e=-e;break}}},p=function(t,r,e){for(var n=A.getRSBlocks(t,r),o=b(),i=0;i<e.length;i+=1){var a=e[i];o.put(a.getMode(),4),o.put(a.getLength(),B.getLengthInBits(a.getMode(),t)),a.write(o)}var u=0;for(i=0;i<n.length;i+=1)u+=n[i].dataCount;if(o.getLengthInBits()>8*u)throw"code length overflow. ("+o.getLengthInBits()+">"+8*u+")";for(o.getLengthInBits()+4<=8*u&&o.put(0,4);o.getLengthInBits()%8!=0;)o.putBit(!1);for(;!(o.getLengthInBits()>=8*u||(o.put(236,8),o.getLengthInBits()>=8*u));)o.put(17,8);return function(t,r){for(var e=0,n=0,o=0,i=new Array(r.length),a=new Array(r.length),u=0;u<r.length;u+=1){var f=r[u].dataCount,c=r[u].totalCount-f;n=Math.max(n,f),o=Math.max(o,c),i[u]=new Array(f);for(var g=0;g<i[u].length;g+=1)i[u][g]=255&t.getBuffer()[g+e];e+=f;var l=B.getErrorCorrectPolynomial(c),h=k(i[u],l.getLength()-1).mod(l);for(a[u]=new Array(l.getLength()-1),g=0;g<a[u].length;g+=1){var s=g+h.getLength()-a[u].length;a[u][g]=s>=0?h.getAt(s):0}}var v=0;for(g=0;g<r.length;g+=1)v+=r[g].totalCount;var d=new Array(v),w=0;for(g=0;g<n;g+=1)for(u=0;u<r.length;u+=1)g<i[u].length&&(d[w]=i[u][g],w+=1);for(g=0;g<o;g+=1)for(u=0;u<r.length;u+=1)g<a[u].length&&(d[w]=a[u][g],w+=1);return d}(o,n)};f.addData=function(t,r){var e=null;switch(r=r||"Byte"){case"Numeric":e=M(t);break;case"Alphanumeric":e=x(t);break;case"Byte":e=m(t);break;case"Kanji":e=L(t);break;default:throw"mode:"+r}u.push(e),a=null},f.isDark=function(t,r){if(t<0||i<=t||r<0||i<=r)throw t+","+r;return o[t][r]},f.getModuleCount=function(){return i},f.make=function(){if(e<1){for(var t=1;t<40;t++){for(var r=A.getRSBlocks(t,n),o=b(),i=0;i<u.length;i++){var a=u[i];o.put(a.getMode(),4),o.put(a.getLength(),B.getLengthInBits(a.getMode(),t)),a.write(o)}var g=0;for(i=0;i<r.length;i++)g+=r[i].dataCount;if(o.getLengthInBits()<=8*g)break}e=t}c(!1,function(){for(var t=0,r=0,e=0;e<8;e+=1){c(!0,e);var n=B.getLostPoint(f);(0==e||t>n)&&(t=n,r=e)}return r}())},f.createTableTag=function(t,r){t=t||2;var e="";e+='<table style="',e+=" border-width: 0px; border-style: none;",e+=" border-collapse: collapse;",e+=" padding: 0px; margin: "+(r=void 0===r?4*t:r)+"px;",e+='">',e+="<tbody>";for(var n=0;n<f.getModuleCount();n+=1){e+="<tr>";for(var o=0;o<f.getModuleCount();o+=1)e+='<td style="',e+=" border-width: 0px; border-style: none;",e+=" border-collapse: collapse;",e+=" padding: 0px; margin: 0px;",e+=" width: "+t+"px;",e+=" height: "+t+"px;",e+=" background-color: ",e+=f.isDark(n,o)?"#000000":"#ffffff",e+=";",e+='"/>';e+="</tr>"}return e+="</tbody>",e+="</table>"},f.createSvgTag=function(t,r,e,n){var o={};"object"==typeof arguments[0]&&(t=(o=arguments[0]).cellSize,r=o.margin,e=o.alt,n=o.title),t=t||2,r=void 0===r?4*t:r,(e="string"==typeof e?{text:e}:e||{}).text=e.text||null,e.id=e.text?e.id||"qrcode-description":null,(n="string"==typeof n?{text:n}:n||{}).text=n.text||null,n.id=n.text?n.id||"qrcode-title":null;var i,a,u,c,g=f.getModuleCount()*t+2*r,l="";for(c="l"+t+",0 0,"+t+" -"+t+",0 0,-"+t+"z ",l+='<svg version="1.1" xmlns="http://www.w3.org/2000/svg"',l+=o.scalable?"":' width="'+g+'px" height="'+g+'px"',l+=' viewBox="0 0 '+g+" "+g+'" ',l+=' preserveAspectRatio="xMinYMin meet"',l+=n.text||e.text?' role="img" aria-labelledby="'+y([n.id,e.id].join(" ").trim())+'"':"",l+=">",l+=n.text?'<title id="'+y(n.id)+'">'+y(n.text)+"</title>":"",l+=e.text?'<description id="'+y(e.id)+'">'+y(e.text)+"</description>":"",l+='<rect width="100%" height="100%" fill="white" cx="0" cy="0"/>',l+='<path d="',a=0;a<f.getModuleCount();a+=1)for(u=a*t+r,i=0;i<f.getModuleCount();i+=1)f.isDark(a,i)&&(l+="M"+(i*t+r)+","+u+c);return l+='" stroke="transparent" fill="black"/>',l+="</svg>"},f.createDataURL=function(t,r){t=t||2,r=void 0===r?4*t:r;var e=f.getModuleCount()*t+2*r,n=r,o=e-r;return I(e,e,(function(r,e){if(n<=r&&r<o&&n<=e&&e<o){var i=Math.floor((r-n)/t),a=Math.floor((e-n)/t);return f.isDark(a,i)?0:1}return 1}))},f.createImgTag=function(t,r,e){t=t||2,r=void 0===r?4*t:r;var n=f.getModuleCount()*t+2*r,o="";return o+="<img",o+=' src="',o+=f.createDataURL(t,r),o+='"',o+=' width="',o+=n,o+='"',o+=' height="',o+=n,o+='"',e&&(o+=' alt="',o+=y(e),o+='"'),o+="/>"};var y=function(t){for(var r="",e=0;e<t.length;e+=1){var n=t.charAt(e);switch(n){case"<":r+="&lt;";break;case">":r+="&gt;";break;case"&":r+="&amp;";break;case'"':r+="&quot;";break;default:r+=n}}return r};return f.createASCII=function(t,r){if((t=t||1)<2)return function(t){t=void 0===t?2:t;var r,e,n,o,i,a=1*f.getModuleCount()+2*t,u=t,c=a-t,g={"██":"█","█ ":"▀"," █":"▄","  ":" "},l={"██":"▀","█ ":"▀"," █":" ","  ":" "},h="";for(r=0;r<a;r+=2){for(n=Math.floor((r-u)/1),o=Math.floor((r+1-u)/1),e=0;e<a;e+=1)i="█",u<=e&&e<c&&u<=r&&r<c&&f.isDark(n,Math.floor((e-u)/1))&&(i=" "),u<=e&&e<c&&u<=r+1&&r+1<c&&f.isDark(o,Math.floor((e-u)/1))?i+=" ":i+="█",h+=t<1&&r+1>=c?l[i]:g[i];h+="\n"}return a%2&&t>0?h.substring(0,h.length-a-1)+Array(a+1).join("▀"):h.substring(0,h.length-1)}(r);t-=1,r=void 0===r?2*t:r;var e,n,o,i,a=f.getModuleCount()*t+2*r,u=r,c=a-r,g=Array(t+1).join("██"),l=Array(t+1).join("  "),h="",s="";for(e=0;e<a;e+=1){for(o=Math.floor((e-u)/t),s="",n=0;n<a;n+=1)i=1,u<=n&&n<c&&u<=e&&e<c&&f.isDark(o,Math.floor((n-u)/t))&&(i=0),s+=i?g:l;for(o=0;o<t;o+=1)h+=s+"\n"}return h.substring(0,h.length-1)},f.renderTo2dContext=function(t,r){r=r||2;for(var e=f.getModuleCount(),n=0;n<e;n++)for(var o=0;o<e;o++)t.fillStyle=f.isDark(n,o)?"black":"white",t.fillRect(n*r,o*r,r,r)},f};t.stringToBytes=(t.stringToBytesFuncs={default:function(t){for(var r=[],e=0;e<t.length;e+=1){var n=t.charCodeAt(e);r.push(255&n)}return r}}).default,t.createStringToBytes=function(t,r){var e=function(){for(var e=S(t),n=function(){var t=e.read();if(-1==t)throw"eof";return t},o=0,i={};;){var a=e.read();if(-1==a)break;var u=n(),f=n()<<8|n();i[String.fromCharCode(a<<8|u)]=f,o+=1}if(o!=r)throw o+" != "+r;return i}(),n="?".charCodeAt(0);return function(t){for(var r=[],o=0;o<t.length;o+=1){var i=t.charCodeAt(o);if(i<128)r.push(i);else{var a=e[t.charAt(o)];"number"==typeof a?(255&a)==a?r.push(a):(r.push(a>>>8),r.push(255&a)):r.push(n)}}return r}};var r,e,n,o,i,a=1,u=2,f=4,c=8,g={L:1,M:0,Q:3,H:2},l=0,h=1,s=2,v=3,d=4,w=5,p=6,y=7,B=(r=[[],[6,18],[6,22],[6,26],[6,30],[6,34],[6,22,38],[6,24,42],[6,26,46],[6,28,50],[6,30,54],[6,32,58],[6,34,62],[6,26,46,66],[6,26,48,70],[6,26,50,74],[6,30,54,78],[6,30,56,82],[6,30,58,86],[6,34,62,90],[6,28,50,72,94],[6,26,50,74,98],[6,30,54,78,102],[6,28,54,80,106],[6,32,58,84,110],[6,30,58,86,114],[6,34,62,90,118],[6,26,50,74,98,122],[6,30,54,78,102,126],[6,26,52,78,104,130],[6,30,56,82,108,134],[6,34,60,86,112,138],[6,30,58,86,114,142],[6,34,62,90,118,146],[6,30,54,78,102,126,150],[6,24,50,76,102,128,154],[6,28,54,80,106,132,158],[6,32,58,84,110,136,162],[6,26,54,82,110,138,166],[6,30,58,86,114,142,170]],e=1335,n=7973,i=function(t){for(var r=0;0!=t;)r+=1,t>>>=1;return r},(o={}).getBCHTypeInfo=function(t){for(var r=t<<10;i(r)-i(e)>=0;)r^=e<<i(r)-i(e);return 21522^(t<<10|r)},o.getBCHTypeNumber=function(t){for(var r=t<<12;i(r)-i(n)>=0;)r^=n<<i(r)-i(n);return t<<12|r},o.getPatternPosition=function(t){return r[t-1]},o.getMaskFunction=function(t){switch(t){case l:return function(t,r){return(t+r)%2==0};case h:return function(t,r){return t%2==0};case s:return function(t,r){return r%3==0};case v:return function(t,r){return(t+r)%3==0};case d:return function(t,r){return(Math.floor(t/2)+Math.floor(r/3))%2==0};case w:return function(t,r){return t*r%2+t*r%3==0};case p:return function(t,r){return(t*r%2+t*r%3)%2==0};case y:return function(t,r){return(t*r%3+(t+r)%2)%2==0};default:throw"bad maskPattern:"+t}},o.getErrorCorrectPolynomial=function(t){for(var r=k([1],0),e=0;e<t;e+=1)r=r.multiply(k([1,C.gexp(e)],0));return r},o.getLengthInBits=function(t,r){if(1<=r&&r<10)switch(t){case a:return 10;case u:return 9;case f:case c:return 8;default:throw"mode:"+t}else if(r<27)switch(t){case a:return 12;case u:return 11;case f:return 16;case c:return 10;default:throw"mode:"+t}else{if(!(r<41))throw"type:"+r;switch(t){case a:return 14;case u:return 13;case f:return 16;case c:return 12;default:throw"mode:"+t}}},o.getLostPoint=function(t){for(var r=t.getModuleCount(),e=0,n=0;n<r;n+=1)for(var o=0;o<r;o+=1){for(var i=0,a=t.isDark(n,o),u=-1;u<=1;u+=1)if(!(n+u<0||r<=n+u))for(var f=-1;f<=1;f+=1)o+f<0||r<=o+f||0==u&&0==f||a==t.isDark(n+u,o+f)&&(i+=1);i>5&&(e+=3+i-5)}for(n=0;n<r-1;n+=1)for(o=0;o<r-1;o+=1){var c=0;t.isDark(n,o)&&(c+=1),t.isDark(n+1,o)&&(c+=1),t.isDark(n,o+1)&&(c+=1),t.isDark(n+1,o+1)&&(c+=1),0!=c&&4!=c||(e+=3)}for(n=0;n<r;n+=1)for(o=0;o<r-6;o+=1)t.isDark(n,o)&&!t.isDark(n,o+1)&&t.isDark(n,o+2)&&t.isDark(n,o+3)&&t.isDark(n,o+4)&&!t.isDark(n,o+5)&&t.isDark(n,o+6)&&(e+=40);for(o=0;o<r;o+=1)for(n=0;n<r-6;n+=1)t.isDark(n,o)&&!t.isDark(n+1,o)&&t.isDark(n+2,o)&&t.isDark(n+3,o)&&t.isDark(n+4,o)&&!t.isDark(n+5,o)&&t.isDark(n+6,o)&&(e+=40);var g=0;for(o=0;o<r;o+=1)for(n=0;n<r;n+=1)t.isDark(n,o)&&(g+=1);return e+=Math.abs(100*g/r/r-50)/5*10},o),C=function(){for(var t=new Array(256),r=new Array(256),e=0;e<8;e+=1)t[e]=1<<e;for(e=8;e<256;e+=1)t[e]=t[e-4]^t[e-5]^t[e-6]^t[e-8];for(e=0;e<255;e+=1)r[t[e]]=e;var n={glog:function(t){if(t<1)throw"glog("+t+")";return r[t]},gexp:function(r){for(;r<0;)r+=255;for(;r>=256;)r-=255;return t[r]}};return n}();function k(t,r){if(void 0===t.length)throw t.length+"/"+r;var e=function(){for(var e=0;e<t.length&&0==t[e];)e+=1;for(var n=new Array(t.length-e+r),o=0;o<t.length-e;o+=1)n[o]=t[o+e];return n}(),n={getAt:function(t){return e[t]},getLength:function(){return e.length},multiply:function(t){for(var r=new Array(n.getLength()+t.getLength()-1),e=0;e<n.getLength();e+=1)for(var o=0;o<t.getLength();o+=1)r[e+o]^=C.gexp(C.glog(n.getAt(e))+C.glog(t.getAt(o)));return k(r,0)},mod:function(t){if(n.getLength()-t.getLength()<0)return n;for(var r=C.glog(n.getAt(0))-C.glog(t.getAt(0)),e=new Array(n.getLength()),o=0;o<n.getLength();o+=1)e[o]=n.getAt(o);for(o=0;o<t.getLength();o+=1)e[o]^=C.gexp(C.glog(t.getAt(o))+r);return k(e,0).mod(t)}};return n}var A=function(){var t=[[1,26,19],[1,26,16],[1,26,13],[1,26,9],[1,44,34],[1,44,28],[1,44,22],[1,44,16],[1,70,55],[1,70,44],[2,35,17],[2,35,13],[1,100,80],[2,50,32],[2,50,24],[4,25,9],[1,134,108],[2,67,43],[2,33,15,2,34,16],[2,33,11,2,34,12],[2,86,68],[4,43,27],[4,43,19],[4,43,15],[2,98,78],[4,49,31],[2,32,14,4,33,15],[4,39,13,1,40,14],[2,121,97],[2,60,38,2,61,39],[4,40,18,2,41,19],[4,40,14,2,41,15],[2,146,116],[3,58,36,2,59,37],[4,36,16,4,37,17],[4,36,12,4,37,13],[2,86,68,2,87,69],[4,69,43,1,70,44],[6,43,19,2,44,20],[6,43,15,2,44,16],[4,101,81],[1,80,50,4,81,51],[4,50,22,4,51,23],[3,36,12,8,37,13],[2,116,92,2,117,93],[6,58,36,2,59,37],[4,46,20,6,47,21],[7,42,14,4,43,15],[4,133,107],[8,59,37,1,60,38],[8,44,20,4,45,21],[12,33,11,4,34,12],[3,145,115,1,146,116],[4,64,40,5,65,41],[11,36,16,5,37,17],[11,36,12,5,37,13],[5,109,87,1,110,88],[5,65,41,5,66,42],[5,54,24,7,55,25],[11,36,12,7,37,13],[5,122,98,1,123,99],[7,73,45,3,74,46],[15,43,19,2,44,20],[3,45,15,13,46,16],[1,135,107,5,136,108],[10,74,46,1,75,47],[1,50,22,15,51,23],[2,42,14,17,43,15],[5,150,120,1,151,121],[9,69,43,4,70,44],[17,50,22,1,51,23],[2,42,14,19,43,15],[3,141,113,4,142,114],[3,70,44,11,71,45],[17,47,21,4,48,22],[9,39,13,16,40,14],[3,135,107,5,136,108],[3,67,41,13,68,42],[15,54,24,5,55,25],[15,43,15,10,44,16],[4,144,116,4,145,117],[17,68,42],[17,50,22,6,51,23],[19,46,16,6,47,17],[2,139,111,7,140,112],[17,74,46],[7,54,24,16,55,25],[34,37,13],[4,151,121,5,152,122],[4,75,47,14,76,48],[11,54,24,14,55,25],[16,45,15,14,46,16],[6,147,117,4,148,118],[6,73,45,14,74,46],[11,54,24,16,55,25],[30,46,16,2,47,17],[8,132,106,4,133,107],[8,75,47,13,76,48],[7,54,24,22,55,25],[22,45,15,13,46,16],[10,142,114,2,143,115],[19,74,46,4,75,47],[28,50,22,6,51,23],[33,46,16,4,47,17],[8,152,122,4,153,123],[22,73,45,3,74,46],[8,53,23,26,54,24],[12,45,15,28,46,16],[3,147,117,10,148,118],[3,73,45,23,74,46],[4,54,24,31,55,25],[11,45,15,31,46,16],[7,146,116,7,147,117],[21,73,45,7,74,46],[1,53,23,37,54,24],[19,45,15,26,46,16],[5,145,115,10,146,116],[19,75,47,10,76,48],[15,54,24,25,55,25],[23,45,15,25,46,16],[13,145,115,3,146,116],[2,74,46,29,75,47],[42,54,24,1,55,25],[23,45,15,28,46,16],[17,145,115],[10,74,46,23,75,47],[10,54,24,35,55,25],[19,45,15,35,46,16],[17,145,115,1,146,116],[14,74,46,21,75,47],[29,54,24,19,55,25],[11,45,15,46,46,16],[13,145,115,6,146,116],[14,74,46,23,75,47],[44,54,24,7,55,25],[59,46,16,1,47,17],[12,151,121,7,152,122],[12,75,47,26,76,48],[39,54,24,14,55,25],[22,45,15,41,46,16],[6,151,121,14,152,122],[6,75,47,34,76,48],[46,54,24,10,55,25],[2,45,15,64,46,16],[17,152,122,4,153,123],[29,74,46,14,75,47],[49,54,24,10,55,25],[24,45,15,46,46,16],[4,152,122,18,153,123],[13,74,46,32,75,47],[48,54,24,14,55,25],[42,45,15,32,46,16],[20,147,117,4,148,118],[40,75,47,7,76,48],[43,54,24,22,55,25],[10,45,15,67,46,16],[19,148,118,6,149,119],[18,75,47,31,76,48],[34,54,24,34,55,25],[20,45,15,61,46,16]],r=function(t,r){var e={};return e.totalCount=t,e.dataCount=r,e},e={};return e.getRSBlocks=function(e,n){var o=function(r,e){switch(e){case g.L:return t[4*(r-1)+0];case g.M:return t[4*(r-1)+1];case g.Q:return t[4*(r-1)+2];case g.H:return t[4*(r-1)+3];default:return}}(e,n);if(void 0===o)throw"bad rs block @ typeNumber:"+e+"/errorCorrectionLevel:"+n;for(var i=o.length/3,a=[],u=0;u<i;u+=1)for(var f=o[3*u+0],c=o[3*u+1],l=o[3*u+2],h=0;h<f;h+=1)a.push(r(c,l));return a},e}(),b=function(){var t=[],r=0,e={getBuffer:function(){return t},getAt:function(r){var e=Math.floor(r/8);return 1==(t[e]>>>7-r%8&1)},put:function(t,r){for(var n=0;n<r;n+=1)e.putBit(1==(t>>>r-n-1&1))},getLengthInBits:function(){return r},putBit:function(e){var n=Math.floor(r/8);t.length<=n&&t.push(0),e&&(t[n]|=128>>>r%8),r+=1}};return e},M=function(t){var r=a,e=t,n={getMode:function(){return r},getLength:function(t){return e.length},write:function(t){for(var r=e,n=0;n+2<r.length;)t.put(o(r.substring(n,n+3)),10),n+=3;n<r.length&&(r.length-n==1?t.put(o(r.substring(n,n+1)),4):r.length-n==2&&t.put(o(r.substring(n,n+2)),7))}},o=function(t){for(var r=0,e=0;e<t.length;e+=1)r=10*r+i(t.charAt(e));return r},i=function(t){if("0"<=t&&t<="9")return t.charCodeAt(0)-"0".charCodeAt(0);throw"illegal char :"+t};return n},x=function(t){var r=u,e=t,n={getMode:function(){return r},getLength:function(t){return e.length},write:function(t){for(var r=e,n=0;n+1<r.length;)t.put(45*o(r.charAt(n))+o(r.charAt(n+1)),11),n+=2;n<r.length&&t.put(o(r.charAt(n)),6)}},o=function(t){if("0"<=t&&t<="9")return t.charCodeAt(0)-"0".charCodeAt(0);if("A"<=t&&t<="Z")return t.charCodeAt(0)-"A".charCodeAt(0)+10;switch(t){case" ":return 36;case"$":return 37;case"%":return 38;case"*":return 39;case"+":return 40;case"-":return 41;case".":return 42;case"/":return 43;case":":return 44;default:throw"illegal char :"+t}};return n},m=function(r){var e=f,n=t.stringToBytes(r),o={getMode:function(){return e},getLength:function(t){return n.length},write:function(t){for(var r=0;r<n.length;r+=1)t.put(n[r],8)}};return o},L=function(r){var e=c,n=t.stringToBytesFuncs.SJIS;if(!n)throw"sjis not supported.";!function(t,r){var e=n("友");if(2!=e.length||38726!=(e[0]<<8|e[1]))throw"sjis not supported."}();var o=n(r),i={getMode:function(){return e},getLength:function(t){return~~(o.length/2)},write:function(t){for(var r=o,e=0;e+1<r.length;){var n=(255&r[e])<<8|255&r[e+1];if(33088<=n&&n<=40956)n-=33088;else{if(!(57408<=n&&n<=60351))throw"illegal char at "+(e+1)+"/"+n;n-=49472}n=192*(n>>>8&255)+(255&n),t.put(n,13),e+=2}if(e<r.length)throw"illegal char at "+(e+1)}};return i},D=function(){var t=[],r={writeByte:function(r){t.push(255&r)},writeShort:function(t){r.writeByte(t),r.writeByte(t>>>8)},writeBytes:function(t,e,n){e=e||0,n=n||t.length;for(var o=0;o<n;o+=1)r.writeByte(t[o+e])},writeString:function(t){for(var e=0;e<t.length;e+=1)r.writeByte(t.charCodeAt(e))},toByteArray:function(){return t},toString:function(){var r="";r+="[";for(var e=0;e<t.length;e+=1)e>0&&(r+=","),r+=t[e];return r+="]"}};return r},S=function(t){var r=t,e=0,n=0,o=0,i={read:function(){for(;o<8;){if(e>=r.length){if(0==o)return-1;throw"unexpected end of file./"+o}var t=r.charAt(e);if(e+=1,"="==t)return o=0,-1;t.match(/^\s$/)||(n=n<<6|a(t.charCodeAt(0)),o+=6)}var i=n>>>o-8&255;return o-=8,i}},a=function(t){if(65<=t&&t<=90)return t-65;if(97<=t&&t<=122)return t-97+26;if(48<=t&&t<=57)return t-48+52;if(43==t)return 62;if(47==t)return 63;throw"c:"+t};return i},I=function(t,r,e){for(var n=function(t,r){var e=t,n=r,o=new Array(t*r),i={setPixel:function(t,r,n){o[r*e+t]=n},write:function(t){t.writeString("GIF87a"),t.writeShort(e),t.writeShort(n),t.writeByte(128),t.writeByte(0),t.writeByte(0),t.writeByte(0),t.writeByte(0),t.writeByte(0),t.writeByte(255),t.writeByte(255),t.writeByte(255),t.writeString(","),t.writeShort(0),t.writeShort(0),t.writeShort(e),t.writeShort(n),t.writeByte(0);var r=a(2);t.writeByte(2);for(var o=0;r.length-o>255;)t.writeByte(255),t.writeBytes(r,o,255),o+=255;t.writeByte(r.length-o),t.writeBytes(r,o,r.length-o),t.writeByte(0),t.writeString(";")}},a=function(t){for(var r=1<<t,e=1+(1<<t),n=t+1,i=u(),a=0;a<r;a+=1)i.add(String.fromCharCode(a));i.add(String.fromCharCode(r)),i.add(String.fromCharCode(e));var f,c,g,l=D(),h=(f=l,c=0,g=0,{write:function(t,r){if(t>>>r!=0)throw"length over";for(;c+r>=8;)f.writeByte(255&(t<<c|g)),r-=8-c,t>>>=8-c,g=0,c=0;g|=t<<c,c+=r},flush:function(){c>0&&f.writeByte(g)}});h.write(r,n);var s=0,v=String.fromCharCode(o[s]);for(s+=1;s<o.length;){var d=String.fromCharCode(o[s]);s+=1,i.contains(v+d)?v+=d:(h.write(i.indexOf(v),n),i.size()<4095&&(i.size()==1<<n&&(n+=1),i.add(v+d)),v=d)}return h.write(i.indexOf(v),n),h.write(e,n),h.flush(),l.toByteArray()},u=function(){var t={},r=0,e={add:function(n){if(e.contains(n))throw"dup key:"+n;t[n]=r,r+=1},size:function(){return r},indexOf:function(r){return t[r]},contains:function(r){return void 0!==t[r]}};return e};return i}(t,r),o=0;o<r;o+=1)for(var i=0;i<t;i+=1)n.setPixel(i,o,e(i,o));var a=D();n.write(a);for(var u=function(){var t=0,r=0,e=0,n="",o={},i=function(t){n+=String.fromCharCode(a(63&t))},a=function(t){if(t<0);else{if(t<26)return 65+t;if(t<52)return t-26+97;if(t<62)return t-52+48;if(62==t)return 43;if(63==t)return 47}throw"n:"+t};return o.writeByte=function(n){for(t=t<<8|255&n,r+=8,e+=1;r>=6;)i(t>>>r-6),r-=6},o.flush=function(){if(r>0&&(i(t<<6-r),t=0,r=0),e%3!=0)for(var o=3-e%3,a=0;a<o;a+=1)n+="="},o.toString=function(){return n},o}(),f=a.toByteArray(),c=0;c<f.length;c+=1)u.writeByte(f[c]);return u.flush(),"data:image/gif;base64,"+u};return t}();qrcode.stringToBytesFuncs["UTF-8"]=function(t){return function(t){for(var r=[],e=0;e<t.length;e++){var n=t.charCodeAt(e);n<128?r.push(n):n<2048?r.push(192|n>>6,128|63&n):n<55296||n>=57344?r.push(224|n>>12,128|n>>6&63,128|63&n):(e++,n=65536+((1023&n)<<10|1023&t.charCodeAt(e)),r.push(240|n>>18,128|n>>12&63,128|n>>6&63,128|63&n))}return r}(t)},function(t){"function"==typeof define&&define.amd?define([],t):"object"==typeof exports&&(module.exports=t())}((function(){return qrcode}));
try{ qrcode.stringToBytes = qrcode.stringToBytesFuncs["UTF-8"]; }catch(_){}
function qrData(text, cell){ try{ var q = qrcode(0, "M"); q.addData(String(text)); q.make(); return q.createDataURL(cell || 4, 0); }catch(err){ console.warn("qr", err); return ""; } }
var HIJ_BN = ["মুহাররম","সফর","রবিউল আউয়াল","রবিউস সানি","জমাদিউল আউয়াল","জমাদিউস সানি","রজব","শাবান","রমজান","শাওয়াল","জিলকদ","জিলহজ"];
var HIJ_EN = ["Muharram","Safar","Rabi al-Awwal","Rabi al-Thani","Jumada al-Awwal","Jumada al-Thani","Rajab","Shaban","Ramadan","Shawwal","Dhul Qadah","Dhul Hijjah"];
function hijri(s, en){
  try{
    var p = String(s || "").split("-"); if(p.length < 3) return "";
    var parts = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", {day: "numeric", month: "numeric", year: "numeric"}).formatToParts(new Date(+p[0], +p[1] - 1, +p[2], 12));
    var o = {}; parts.forEach(function(x){ o[x.type] = x.value; });
    var d = parseInt(o.day, 10), m = parseInt(o.month, 10), y = parseInt(o.year, 10); if(!d || !m || !y) return "";
    return en ? d + " " + HIJ_EN[m - 1] + " " + y + " AH" : bnd(d) + " " + HIJ_BN[m - 1] + " " + bnd(y) + " হিজরি";
  }catch(_){ return ""; }
}
function hijriT(s){ return hijri(s, isEN()); }
function rcQR(o){
  var m = S.rcM || {};
  var txt = o.vid ? vUrl(o.vid) : "Teachers Welfare Karz Hasanah\nReceipt: " + (o.no || "") + "\nAmount: BDT " + (+o.amount || 0) + "\nDate: " + (o.date || "") + (m.memberId ? "\nMember: " + m.memberId + " " + (m.name || "") : "") + "\nVerify: " + vcode(String(o.no) + "|" + o.amount + "|" + o.date);
  var src = qrData(txt, o.vid ? 2 : 3);
  return src ? '<div class="rc-qr"><img alt="QR" src="' + src + '"/><small>' + (o.vid ? 'স্ক্যান করে অনলাইনে যাচাই করুন' : 'স্ক্যান করে যাচাই করুন') + '</small></div>' : '';
}
function waNum(p){ var d = String(p || "").replace(/\D/g, ""); if(/^01\d{9}$/.test(d)) return "88" + d; if(/^8801\d{9}$/.test(d)) return d; if(/^1\d{9}$/.test(d)) return "880" + d; return ""; }
/* ---------- member ID card (CR80 85.6 × 54 mm) ---------- */
function idFront(m){
  var L = okImg(SET("logo")) ? SET("logo") : DEF.logo, ph = okImg(m.photo) ? '<img alt="" src="' + esc(m.photo) + '"/>' : '<span>' + esc(String(m.name || "?").trim().charAt(0)) + '</span>';
  var qr = qrData("Teachers Welfare Karz Hasanah\nMember ID: " + (m.memberId || "") + "\nName: " + (m.nameEn || m.name || "") + "\nMobile: " + (m.phone || "") + "\nStatus: " + (m.status || ""), 2);
  return '<div class="idc f"><div class="idc-h">' + (L ? '<img alt="" src="' + esc(L) + '"/>' : '') + '<div><b>' + esc(SET("orgBn")) + '</b><small>' + esc(SET("orgName")) + (SET("place") ? ' · ' + esc(SET("place")) : '') + '</small></div></div>' +
    '<div class="idc-b"><div class="idc-ph">' + ph + '</div><div class="idc-i"><h2>' + esc(m.name) + '</h2>' + (m.nameEn ? '<p class="en">' + esc(m.nameEn) + '</p>' : '') +
    '<table><tr><td>সদস্য নং</td><td><b>' + esc(m.memberId || "—") + '</b></td></tr>' + (m.school ? '<tr><td>প্রতিষ্ঠান</td><td>' + esc(m.school) + '</td></tr>' : '') + (m.phone ? '<tr><td>মোবাইল</td><td>' + esc(bnd(m.phone)) + '</td></tr>' : '') + (m.blood ? '<tr><td>রক্তের গ্রুপ</td><td><b class="bl">' + esc(m.blood) + '</b></td></tr>' : '') + '<tr><td>যোগদান</td><td>' + (m.joinDate ? fmtD(m.joinDate) : '—') + '</td></tr></table></div>' +
    (qr ? '<img alt="QR" class="idc-qr" src="' + qr + '"/>' : '') + '</div><div class="idc-f">সদস্য পরিচয়পত্র · MEMBER ID CARD</div></div>';
}
function idBack(m){
  return '<div class="idc b"><div class="idc-bk"><h3>শর্তাবলি</h3><ol><li>এই কার্ডটি ' + esc(SET("orgBn")) + '-এর সদস্য পরিচয়পত্র।</li><li>কার্ডটি হস্তান্তরযোগ্য নয়।</li><li>জমা, করয বা কিস্তি পরিশোধের সময় কার্ডটি সাথে রাখুন।</li><li>কার্ড হারিয়ে গেলে দ্রুত কোষাধ্যক্ষকে জানান।</li></ol>' +
    '<div class="idc-ct">' + [SET("address") || SET("place"), SET("phone") ? "☎ " + bnd(SET("phone")) : "", SET("email")].filter(Boolean).map(esc).join("<br/>") + '</div>' +
    '<div class="idc-sg"><div><i></i>কার্ডধারীর স্বাক্ষর</div><div><i></i>কোষাধ্যক্ষ / সভাপতি</div></div></div><div class="idc-f">ইস্যুর তারিখ: ' + fmtD(today()) + '</div></div>';
}
var ID_CSS = "*{box-sizing:border-box}body{margin:0;background:#e9e6f6;font-family:'KH',sans-serif;color:#1e1b3a}" +
  ".pg{width:210mm;min-height:297mm;margin:16px auto;background:#fff;padding:12mm 10mm;display:grid;grid-template-columns:85.6mm 85.6mm;gap:8mm 10mm;justify-content:center;align-content:start;box-shadow:0 10px 30px rgba(40,20,120,.15)}" +
  ".idc{width:85.6mm;height:54mm;border-radius:3.2mm;overflow:hidden;position:relative;display:flex;flex-direction:column;background:#fff;border:.3mm solid #d9d3f5}" +
  ".idc.f{background:linear-gradient(160deg,#fff 55%,#f1edff)}" +
  ".idc-h{display:flex;align-items:center;gap:2mm;padding:1.8mm 3mm;background:linear-gradient(115deg,#231a5c,#4428b8 60%,#7b62ee);color:#fff}" +
  ".idc-h img{width:8.5mm;height:8.5mm;border-radius:50%;background:#fff;padding:.4mm;object-fit:contain}.idc-h b{display:block;font-size:3.3mm;line-height:1.15}.idc-h small{display:block;font-size:2mm;opacity:.88;line-height:1.2}" +
  ".idc-b{flex:1;display:flex;gap:2.6mm;padding:2.2mm 3mm 0;position:relative}" +
  ".idc-ph{width:19mm;height:23mm;border-radius:2mm;overflow:hidden;border:.5mm solid #5b3fd6;flex:none;background:#efebfd;display:flex;align-items:center;justify-content:center}.idc-ph img{width:100%;height:100%;object-fit:cover}.idc-ph span{font-size:9mm;font-weight:700;color:#5b3fd6}" +
  ".idc-i{flex:1;min-width:0;padding-right:13mm}.idc-i h2{margin:0;font-size:3.6mm;line-height:1.2;color:#231a5c}.idc-i .en{margin:0 0 .6mm;font-size:2.3mm;color:#6c6987}" +
  ".idc-i table{border-collapse:collapse;font-size:2.35mm;line-height:1.35}.idc-i td{padding:0 1mm .15mm 0;vertical-align:top}.idc-i td:first-child{color:#6c6987;white-space:nowrap}.bl{color:#c4262c}" +
  ".idc-qr{position:absolute;right:3mm;bottom:1mm;width:12mm;height:12mm;image-rendering:pixelated}" +
  ".idc-f{background:#f5a524;color:#3a2900;font-size:2.2mm;font-weight:700;text-align:center;padding:.8mm;letter-spacing:.2mm}" +
  ".idc.b .idc-bk{flex:1;padding:2.6mm 3.4mm 0;font-size:2.3mm;line-height:1.4}.idc-bk h3{margin:0 0 .6mm;font-size:2.9mm;color:#4428b8}.idc-bk ol{margin:0;padding-left:3.6mm}" +
  ".idc-ct{margin-top:1mm;color:#6c6987;font-size:2.1mm}.idc-sg{display:flex;gap:6mm;margin-top:3.4mm}.idc-sg div{flex:1;text-align:center;font-size:2.1mm;color:#3e3b59}.idc-sg i{display:block;border-top:.25mm solid #3e3b59;margin-bottom:.6mm}" +
  ".tbar{position:sticky;top:0;z-index:5;display:flex;gap:8px;justify-content:center;align-items:center;flex-wrap:wrap;padding:12px;background:#f4f2fb;border-bottom:1px solid #ddd6f5}" +
  ".tbar button{border:1px solid #cfc6f0;background:#fff;color:#231a5c;font:600 14px 'KH',sans-serif;padding:8px 16px;border-radius:10px;cursor:pointer}.tbar .p1{background:#4428b8;color:#fff;border-color:#4428b8}.tbar small{width:100%;text-align:center;color:#6c6987;font-size:12px}" +
  "@page{size:A4 portrait;margin:0}@media print{body{background:#fff}.tbar{display:none}.pg{margin:0;box-shadow:none;min-height:0;height:auto}.pg+.pg{page-break-before:always;break-before:page}.idc{-webkit-print-color-adjust:exact;print-color-adjust:exact}}";
function printCards(list){
  if(!list.length){ toast("কোনো সদস্য নেই।"); return; }
  var w = window.open("", "_blank", "width=900,height=960");
  if(!w){ toast("পপআপ ব্লক হয়েছে — ব্রাউজারে পপআপের অনুমতি দিন।"); return; }
  var pages = []; for(var i = 0; i < list.length; i += 3) pages.push(list.slice(i, i + 3));
  var body = pages.map(function(pg){ return '<div class="pg pg2"><small class="cap">সামনের দিক</small><div class="row">' + pg.map(idv2Front).join("") + '</div><small class="cap">পেছনের দিক (একই ক্রমে)</small><div class="row">' + pg.map(idv2Back).join("") + '</div></div>'; }).join("");
  var js = '<script src="https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js"><\/script><script>document.getElementById("pngB").onclick=function(){var b=this;if(!window.html2canvas){alert("PNG তৈরির টুল লোড হয়নি, ইন্টারনেট সংযোগ দেখুন।");return;}b.disabled=true;var cards=document.querySelectorAll(".idv"),i=0;function nx(){if(i>=cards.length){b.disabled=false;return;}var c=cards[i];html2canvas(c,{scale:4,backgroundColor:null,useCORS:true}).then(function(cv){var a=document.createElement("a");a.href=cv.toDataURL("image/png");a.download="ID-"+(Math.floor(i/2)+1)+(c.classList.contains("bk")?"-back":"-front")+".png";document.body.appendChild(a);a.click();a.remove();i++;setTimeout(nx,350);});}nx();};<\/script>';
  w.document.open(); w.document.write('<!DOCTYPE html><html><head><meta charset="utf-8"/><title>সদস্য আইডি কার্ড</title><link href="https://cdn.jsdelivr.net/gh/sa9ful/karz-hasanah-releases@main/fonts/kh-fonts.css" rel="stylesheet"/><style>' + ID_CSS + ID2_CSS + '.pg2{display:block}.pg2 .row{display:flex;gap:6mm;justify-content:center;margin-bottom:4mm}.pg2 .cap{display:block;text-align:center;color:#8a86a8;font-size:10px;margin:2mm 0 2mm}.pg2 .idv{box-shadow:none;outline:.2mm dashed #c9c1f5}@media print{.pg2 .idv{outline:.2mm dashed #ddd}}</style></head><body><div class="tbar"><button class="p1" onclick="window.print()" type="button">&#128424; প্রিন্ট / PDF</button><button id="pngB" type="button">PNG ডাউনলোড</button><small>প্রতিটি কার্ড ৫৪ × ৮৫.৬ মিমি (ATM কার্ডের মাপ, খাড়া) · প্রতি পাতায় ৩ জন, সামনে ও পেছনে · মোটা কাগজে প্রিন্ট করে কেটে ল্যামিনেট করুন</small></div>' + body + js + '</body></html>'); w.document.close();
}

/* =================== A4 RECEIPTS (Al Baraka style) =================== */
var BN_W = ["শূন্য","এক","দুই","তিন","চার","পাঁচ","ছয়","সাত","আট","নয়","দশ","এগারো","বারো","তেরো","চৌদ্দ","পনেরো","ষোলো","সতেরো","আঠারো","উনিশ","বিশ","একুশ","বাইশ","তেইশ","চব্বিশ","পঁচিশ","ছাব্বিশ","সাতাশ","আটাশ","ঊনত্রিশ","ত্রিশ","একত্রিশ","বত্রিশ","তেত্রিশ","চৌত্রিশ","পঁয়ত্রিশ","ছত্রিশ","সাঁইত্রিশ","আটত্রিশ","ঊনচল্লিশ","চল্লিশ","একচল্লিশ","বিয়াল্লিশ","তেতাল্লিশ","চুয়াল্লিশ","পঁয়তাল্লিশ","ছেচল্লিশ","সাতচল্লিশ","আটচল্লিশ","ঊনপঞ্চাশ","পঞ্চাশ","একান্ন","বায়ান্ন","তিপ্পান্ন","চুয়ান্ন","পঞ্চান্ন","ছাপ্পান্ন","সাতান্ন","আটান্ন","ঊনষাট","ষাট","একষট্টি","বাষট্টি","তেষট্টি","চৌষট্টি","পঁয়ষট্টি","ছেষট্টি","সাতষট্টি","আটষট্টি","ঊনসত্তর","সত্তর","একাত্তর","বাহাত্তর","তিয়াত্তর","চুয়াত্তর","পঁচাত্তর","ছিয়াত্তর","সাতাত্তর","আটাত্তর","ঊনআশি","আশি","একাশি","বিরাশি","তিরাশি","চুরাশি","পঁচাশি","ছিয়াশি","সাতাশি","আটাশি","ঊননব্বই","নব্বই","একানব্বই","বিরানব্বই","তিরানব্বই","চুরানব্বই","পঁচানব্বই","ছিয়ানব্বই","সাতানব্বই","আটানব্বই","নিরানব্বই"];
function bnWords(n){
  n = Math.floor(Math.abs(+n || 0)); if(!n) return "শূন্য";
  var out = [], cr = Math.floor(n / 1e7); n %= 1e7; var lk = Math.floor(n / 1e5); n %= 1e5; var th = Math.floor(n / 1e3); n %= 1e3; var hu = Math.floor(n / 100); n %= 100;
  if(cr) out.push(bnWords(cr) + " কোটি"); if(lk) out.push(BN_W[lk] + " লক্ষ"); if(th) out.push(BN_W[th] + " হাজার"); if(hu) out.push(BN_W[hu] + "শত"); if(n) out.push(BN_W[n]);
  return out.join(" ");
}
function takaWords(a){ a = Math.abs(+a || 0); var t = Math.floor(a), p = Math.round((a - t) * 100); return bnWords(t) + " টাকা" + (p ? " " + bnWords(p) + " পয়সা" : "") + " মাত্র"; }
function fmtD(x){ if(!x) return "—"; var p = String(x).split("-"); return p.length < 3 ? esc(x) : bnd(p[2] + "-" + p[1] + "-" + p[0]); }
function myName(){ return (S.profile && S.profile.name) || (S.user && S.user.email) || ""; }
function vcode(str){ var h = 2166136261 >>> 0; for(var i = 0; i < str.length; i++){ h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } var x = ("00000000" + h.toString(16).toUpperCase()).slice(-8); return x.slice(0, 4) + "-" + x.slice(4); }
function rcKV(arr){ return '<div class="kv2">' + arr.map(function(r){ return '<div><span>' + r[0] + '</span><b>' + r[1] + '</b></div>'; }).join("") + '</div>'; }
function rcT(t){ return '<div class="sec-t">' + t + '</div>'; }
function rcMember(m){
  S.rcM = m;
  var ph = okImg(m.photo) ? '<img alt="" src="' + esc(m.photo) + '"/>' : esc(String(m.name || "?").trim().charAt(0));
  return '<div class="mcard"><div class="mav">' + ph + '</div><div class="mg3">' +
    '<div><small>সদস্যের নাম</small><b>' + esc(m.name) + '</b></div><div><small>সদস্য কোড</small><b>' + esc(m.memberId) + '</b></div><div><small>মোবাইল</small><b>' + esc(m.phone ? bnd(m.phone) : "—") + '</b></div>' +
    '<div><small>যোগদান</small><b>' + fmtD(m.joinDate) + '</b></div><div><small>মাসিক কিস্তি</small><b>' + tk(m.monthly || SET("monthly")) + '</b></div><div><small>অবস্থা</small><b>' + esc((STM[m.status] || ["—"])[0]) + '</b></div></div></div>';
}
function rcAmt(label, amount, sentence, stamp, date){
  return '<div class="amt"><div class="amt-l"><small>' + label + '</small><b>' + tk(amount) + '</b></div><div class="amt-r"><small>কথায়</small><h3>' + takaWords(amount) + '</h3><p>' + sentence + '</p></div><div class="stamp">' + stamp + '<small>' + fmtD(date) + '</small></div></div>';
}
function rcSummary(m){
  var C = memberCalc(m.id);
  return rcT('হিসাবের সারাংশ — ' + fmtD(today()) + ' পর্যন্ত') + '<div class="sum6"><div><small>মোট জমা</small><b>' + tk(C.dep) + '</b></div><div><small>মোট করয গ্রহণ</small><b>' + tk(C.loan) + '</b></div><div><small>করয পরিশোধ</small><b class="g">' + tk(C.repaid) + '</b></div><div><small>বকেয়া করয</small><b class="' + (C.due ? 'r2' : '') + '">' + tk(C.due) + '</b></div><div><small>মোট উত্তোলন</small><b>' + tk(C.wd) + '</b></div><div class="hl"><small>সঞ্চয় স্থিতি</small><b>' + tk(C.bal) + '</b></div></div>';
}
function rcKarz(m){
  var L = memberCalc(m.id).loans.filter(isOut).sort(byDateDesc).slice(0, 5);
  return rcT('করযে হাসানাহ — করযের অবস্থা') + (L.length ? '<table class="t"><tr><th>করয নং</th><th>ধরন</th><th class="r">পরিমাণ</th><th class="r">মাসিক কিস্তি</th><th class="r">পরিশোধ</th><th class="r">বকেয়া</th><th>অবস্থা</th></tr>' + L.map(function(l){ var I = loanInfo(l); return '<tr><td><b>' + esc(l.receiptNo) + '</b></td><td>' + esc(l.type) + '</td><td class="r">' + tk(l.amount) + '</td><td class="r">' + tk(I.inst) + '</td><td class="r g">' + tk(I.paid) + '</td><td class="r ' + (I.due ? 'r2' : '') + '">' + tk(I.due) + '</td><td>' + esc((STM[l.status] || [l.status])[0]) + '</td></tr>'; }).join("") + '</table>' : '<p class="mut">এই সদস্যের কোনো করয নেই।</p>');
}
function rcRecent(m){
  var C = memberCalc(m.id), E = [];
  C.deps.forEach(function(d){ E.push({d: d.date, c: d.createdAt, t: d.type === "monthly" ? "মাসিক জমা — " + ymLabel(d.month) : (DT[d.type] || "জমা"), a: d.amount, s: "+", k: "g"}); });
  C.reps.forEach(function(r){ E.push({d: r.date, c: r.createdAt, t: "কিস্তি পরিশোধ — " + (r.loanNo || ""), a: r.amount, s: "+", k: "g"}); });
  disbEv(C.loans).forEach(function(x){ E.push({d: x.d, c: x.top ? null : x.l.createdAt, t: (x.top ? "করয বৃদ্ধি — " : "করয গ্রহণ — ") + (x.l.receiptNo || ""), a: x.a, s: "", k: "o"}); });
  C.wds.forEach(function(w){ E.push({d: w.date, c: w.createdAt, t: "সঞ্চয় উত্তোলন", a: w.amount, s: "− ", k: "r2"}); });
  E.sort(function(a, b){ return String(b.d || "").localeCompare(String(a.d || "")) || (((b.c && b.c.seconds) || 0) - ((a.c && a.c.seconds) || 0)); });
  return '<div>' + rcT('সাম্প্রতিক লেনদেন') + '<table class="t"><tr><th>তারিখ</th><th>বিবরণ</th><th class="r">পরিমাণ</th></tr>' + (E.slice(0, 8).map(function(e){ return '<tr><td>' + fmtD(e.d) + '</td><td>' + esc(e.t) + '</td><td class="r ' + e.k + '">' + e.s + tk(e.a) + '</td></tr>'; }).join("") || '<tr><td colspan="3">কোনো লেনদেন নেই</td></tr>') + '</table></div>';
}
function rcGrid(m, ref){
  var fy = fyOf(ref || today()), paid = {}, now = curYM(), join = String(m.joinDate || "0000-00").slice(0, 7), due = 0, cells = "";
  var MI = monInfo(memberCalc(m.id).deps);
  for(var i = 0; i < 12; i++){
    var ym = addMonths(fyStartYM(fy), i), cls = monFull(MI, ym) ? "pd" : (ym < join || ym > now || m.status !== "active" ? "" : "du"); if(cls === "du") due++;
    cells += '<div class="' + cls + '"><b>' + MON[+ym.slice(5) - 1] + '</b>' + (cls === "pd" ? '✓' : cls === "du" ? 'বকেয়া' : '—') + '</div>';
  }
  return '<div><div class="sec-t sp"><span>মাসিক কিস্তির অবস্থা — অর্থবছর ' + fyLabel(fy) + '</span>' + (due ? '<em class="bad">' + bnd(due) + ' মাস বকেয়া</em>' : '<em class="ok">✓ কোনো বকেয়া নেই</em>') + '</div><div class="mgr">' + cells + '</div></div>';
}
function rcDoc(o){
  var L = okImg(SET("logo")) ? esc(SET("logo")) : "", sg = o.sign || ["সদস্যের স্বাক্ষর", "হিসাবরক্ষক / কোষাধ্যক্ষ", "সভাপতি / সাধারণ সম্পাদক"];
  return '<div class="sheet"><div class="rc"><div class="rc-h"><div class="rc-lg">' + (L ? '<img alt="" src="' + L + '"/>' : 'KH') + '</div><div class="rc-o"><h1>' + esc(SET("orgBn")) + '</h1><p>' + esc(SET("orgSub")) + (SET("estd") ? ' · স্থাপিত ' + bnd(SET("estd")) : '') + '</p><p>' + esc([SET("address") || SET("place"), SET("phone") ? bnd(SET("phone")) : "", SET("email")].filter(Boolean).join(" · ")) + '</p></div>' +
    '<div class="rc-t"><span class="rc-pill">' + o.pill + '</span><div>রসিদ নং: <b>' + esc(o.no || "—") + '</b></div><div>তারিখ: <b>' + fmtD(o.date) + '</b></div>' + (hijri(o.date) ? '<div class="hj">' + hijri(o.date) + '</div>' : '') + '</div></div>' +
    '<div class="rc-b">' + (L ? '<img alt="" class="wm" src="' + L + '"/>' : '') + o.body + '</div>' +
    '<div class="rc-sg"><div><i></i>' + sg[0] + '</div><div><i></i>' + sg[1] + (o.by ? '<small>' + esc(o.by) + '</small>' : '') + '</div><div><i></i>' + sg[2] + '</div>' + rcQR(o) + '</div>' +
    '<div class="rc-f"><span>এটি কম্পিউটারে তৈরি রসিদ। যাচাই কোড: <b>' + vcode(String(o.no) + "|" + o.amount + "|" + o.date) + '</b></span><span>মুদ্রণ: ' + fmtD(today()) + '</span></div></div></div>';
}
var RC_CSS = "*{box-sizing:border-box}body{margin:0;background:#e6ebf0;font-family:'KH',sans-serif;color:#1f2a37}" +
  ".sheet{width:794px;height:1123px;margin:18px auto 40px;background:#fff;position:relative;overflow:hidden;box-shadow:0 12px 40px rgba(12,51,82,.18)}" +
  ".rc{position:absolute;left:0;top:0;width:794px;min-height:1123px;transform-origin:top left;display:flex;flex-direction:column;background:#fff}" +
  ".rc-h{background:#fff;color:#0c3352;display:flex;align-items:center;gap:18px;padding:22px 30px 18px;border-bottom:2px solid #0c3352;box-shadow:0 3px 0 -1px #c9a227}" +
  ".rc-lg{width:86px;height:86px;border-radius:20px;background:#fff;border:1px solid #e3e9ef;display:flex;align-items:center;justify-content:center;flex:none;padding:5px;font-weight:800;color:#0c3352;font-size:26px}.rc-lg img{width:100%;height:100%;object-fit:contain}" +
  ".rc-o{flex:1;min-width:0}.rc-o h1{margin:0;font-size:27px;line-height:1.2}.rc-o p{margin:3px 0 0;font-size:12.5px;color:#5b6775}" +
  ".rc-t{text-align:right;flex:none}.rc-pill{display:inline-block;background:#fff;color:#0c3352;border:1.5px solid #0c3352;font-weight:700;font-size:16px;padding:6px 20px;border-radius:30px;margin-bottom:9px}.rc-t div{font-size:13px;margin-top:3px}.rc-t b{font-size:14px}" +
  ".rc-b{padding:20px 30px 6px;flex:1;position:relative}.rc-b>*{position:relative;z-index:1}.rc-b .wm{position:absolute;z-index:0;left:50%;top:46%;width:380px;height:380px;margin:-190px 0 0 -190px;opacity:.05}" +
  ".mcard{display:flex;gap:20px;align-items:center;background:#f4f8fb;border:1px solid #e1e9f0;border-radius:16px;padding:14px 20px;margin-bottom:14px}" +
  ".mav{width:74px;height:74px;border-radius:50%;background:#0f8b8d;color:#fff;display:flex;align-items:center;justify-content:center;font-size:30px;font-weight:700;flex:none;overflow:hidden}.mav img{width:100%;height:100%;object-fit:cover}" +
  ".mg3{flex:1;display:grid;grid-template-columns:1.3fr 1fr 1fr;gap:8px 18px}.mg3 small{display:block;color:#6b7785;font-size:11.5px}.mg3 b{font-size:14.5px}" +
  ".amt{display:flex;border:1px solid #cfe3e7;border-radius:16px;overflow:hidden;margin-bottom:6px;position:relative}" +
  ".amt-l{background:linear-gradient(135deg,#0f6f7d,#0f8b8d);color:#fff;padding:16px 22px;width:230px;flex:none}.amt-l small{font-size:13px;opacity:.9}.amt-l b{display:block;font-size:33px;line-height:1.25;margin-top:4px}" +
  ".amt-r{padding:13px 20px;flex:1;background:#f7fbfc}.amt-r small{color:#6b7785;font-size:11.5px}.amt-r h3{margin:1px 0 6px;font-size:18px;color:#0c3352}.amt-r p{margin:0;font-size:13px;color:#3d4955;padding-right:120px}" +
  ".stamp{position:absolute;right:22px;top:12px;transform:rotate(-12deg);border:3px double rgba(15,139,141,.45);color:rgba(15,139,141,.55);border-radius:10px;padding:4px 14px;text-align:center;font-weight:700;font-size:21px;line-height:1.15}.stamp small{display:block;font-size:11.5px;font-weight:600}" +
  ".sec-t{font-size:15.5px;font-weight:700;color:#0c3352;margin:14px 0 8px;padding-left:10px;border-left:4px solid #0f8b8d;line-height:1.3}.sec-t.sp{display:flex;justify-content:space-between;gap:10px;align-items:center}.sec-t em{font-style:normal;font-size:12.5px}" +
  ".kv2{display:grid;grid-template-columns:1fr 1fr;gap:0 28px}.kv2 div{display:flex;justify-content:space-between;gap:12px;padding:6px 0;border-bottom:1px dashed #d8e1e8;font-size:13px}.kv2 span{color:#6b7785;white-space:nowrap}.kv2 b{text-align:right;word-break:break-word}" +
  ".sum6{display:grid;grid-template-columns:repeat(6,1fr);gap:8px}.sum6 div{border:1px solid #e1e9f0;border-radius:12px;padding:8px 10px}.sum6 small{display:block;color:#6b7785;font-size:11px}.sum6 b{font-size:14.5px;white-space:nowrap}.sum6 .hl{background:#0f8b8d;border-color:#0f8b8d;color:#fff}.sum6 .hl small{color:#d3f1ef}" +
  "table.t{width:100%;border-collapse:collapse;font-size:12.5px}.t th{background:#eef5f7;color:#0c3352;text-align:left;padding:6px 8px;font-weight:700;white-space:nowrap;vertical-align:middle}.t td{padding:6px 8px;border-bottom:1px solid #e6edf2;white-space:nowrap;vertical-align:middle}.t th.r,.t td.r{text-align:right}.t .r{text-align:right}" +
  ".two{display:grid;grid-template-columns:1.08fr 1fr;gap:20px}" +
  ".mgr{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}.mgr div{border:1px solid #e1e9f0;border-radius:9px;padding:5px 3px;text-align:center;font-size:11.5px;color:#9aa5b1;background:#fafcfd}.mgr b{display:block;font-size:12px;color:#5d6a77}.mgr .pd{background:#e7f8ef;border-color:#9fdfbd;color:#13803d}.mgr .pd b{color:#13803d}.mgr .du{background:#fdecec;border-color:#f5b5b5;color:#c4262c}.mgr .du b{color:#c4262c}" +
  ".sch{display:grid;grid-template-columns:repeat(6,1fr);gap:6px}.sch div{border:1px solid #e1e9f0;border-radius:9px;padding:5px;text-align:center;font-size:11.5px}.sch b{display:block;font-size:11.5px;color:#0c3352}.sch .pd{background:#e7f8ef;border-color:#9fdfbd;color:#13803d}" +
  ".g{color:#13803d}.r2{color:#c4262c}.o{color:#c2620a}.ok{color:#13803d;font-weight:700}.bad{color:#c4262c;font-weight:700}.mut{color:#6b7785;font-size:13px;margin:4px 0}.note2{margin-top:8px;background:#e7f8ef;border:1px solid #9fdfbd;color:#13803d;border-radius:10px;padding:8px 12px;font-weight:700;font-size:13px;text-align:center}" +
  ".rc-sg{display:flex;gap:30px;padding:30px 30px 12px 40px;align-items:flex-end}.rc-sg>div{align-self:flex-end}.rc-qr{flex:none!important;width:96px;text-align:center}.rc-qr img{width:84px;height:84px;display:block;margin:0 auto 3px;image-rendering:pixelated;border:4px solid #fff;outline:1px solid #e1e9f0;border-radius:6px}.rc-qr small{font-size:10px!important;color:#6b7785}.rc-t .hj{font-size:11.5px!important;color:#5b6775}.rc-t div{color:#3b4754}.rc-t b{color:#0c3352}.rc-sg div{flex:1;text-align:center;font-size:13px;color:#3d4955}.rc-sg i{display:block;border-top:1.5px solid #3d4955;margin-bottom:6px}.rc-sg small{display:block;color:#6b7785;font-size:11.5px}" +
  ".rc-f{background:#0c3352;color:#d9e6ef;display:flex;justify-content:space-between;gap:10px;padding:11px 30px;font-size:12px}.rc-f b{color:#f5b52e}" +
  ".tbar{position:sticky;top:0;z-index:5;display:flex;gap:8px;justify-content:center;align-items:center;flex-wrap:wrap;padding:12px;background:#f4f7fa;border-bottom:1px solid #d9e2ea}" +
  ".tbar button{display:inline-flex;align-items:center;gap:6px;border:1px solid #c9d6e2;background:#fff;color:#0c3352;font:600 14px 'KH',sans-serif;padding:8px 16px;border-radius:10px;cursor:pointer}.tbar .p1{background:#0c3352;color:#fff;border-color:#0c3352}.tbar .p3{background:#0f8b8d;color:#fff;border-color:#0f8b8d}.tbar .p4{background:#25d366;color:#fff;border-color:#25d366}.tbar button:disabled{opacity:.6}.tbar small{width:100%;text-align:center;color:#6b7785;font-size:12px}" +
  "@page{size:A4 portrait;margin:0}@media print{body{background:#fff}.tbar{display:none}.sheet{margin:0;box-shadow:none;width:210mm;height:297mm}}";
function printRcpt(title, sheetHtml){
  var w = window.open("", "_blank", "width=900,height=960");
  if(!w){ toast("পপআপ ব্লক হয়েছে — ব্রাউজারে পপআপের অনুমতি দিন।"); return; }
  var fname = JSON.stringify(String(title).replace(/[^\wঀ-৿-]+/g, "_")), rm = S.rcM || {}, wn = waNum(rm.phone), wmsg = JSON.stringify("আসসালামু আলাইকুম" + (rm.name ? ", " + rm.name : "") + "।\n" + SET("orgBn") + " — আপনার " + title + " সংযুক্ত করা হলো।\nজাযাকাল্লাহ খাইরান।");
  var js = '<script src="https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js"><\/script><script>' +
    'function fit(){var d=document.querySelector(".rc"),W=794,H=1123,k=1;d.style.transform="none";d.style.width=W+"px";for(var i=0;i<12;i++){var h=d.offsetHeight*k;if(h<=H+1)break;k=k*H/h*0.995;d.style.width=(W/k)+"px";d.style.transform="scale("+k+")";}}' +
    'fit();(document.fonts&&document.fonts.ready?document.fonts.ready:Promise.resolve()).then(fit);window.addEventListener("load",fit);' +
    'document.getElementById("pngB").onclick=function(){var b=this;if(!window.html2canvas){alert("PNG তৈরির টুল লোড হয়নি, ইন্টারনেট সংযোগ দেখুন।");return;}b.disabled=true;b.textContent="তৈরি হচ্ছে...";html2canvas(document.querySelector(".sheet"),{scale:2,backgroundColor:"#ffffff",useCORS:true}).then(function(c){var a=document.createElement("a");a.href=c.toDataURL("image/png");a.download=' + fname + '+".png";document.body.appendChild(a);a.click();a.remove();b.disabled=false;b.textContent="PNG ডাউনলোড";}).catch(function(){alert("PNG তৈরি করা যায়নি।");b.disabled=false;b.textContent="PNG ডাউনলোড";});};' +
    'document.getElementById("waB").onclick=function(){var b=this,N=' + JSON.stringify(wn) + ',M=' + wmsg + ',F=' + fname + '+".png";if(!window.html2canvas){alert("ছবি তৈরির টুল লোড হয়নি, ইন্টারনেট সংযোগ দেখুন।");return;}b.disabled=true;b.textContent="তৈরি হচ্ছে...";' +
    'html2canvas(document.querySelector(".sheet"),{scale:2,backgroundColor:"#ffffff",useCORS:true}).then(function(c){return new Promise(function(r){c.toBlob(function(bl){r({bl:bl,c:c});},"image/png");});}).then(function(x){var file=null;try{file=new File([x.bl],F,{type:"image/png"});}catch(e){}' +
    'if(file&&navigator.canShare&&navigator.canShare({files:[file]})){return navigator.share({files:[file],text:M}).catch(function(){});}' +
    'var a=document.createElement("a");a.href=x.c.toDataURL("image/png");a.download=F;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){window.open("https://wa.me/"+N+"?text="+encodeURIComponent(M+"\\n(রসিদের ছবিটি সংযুক্ত করুন)"),"_blank");},600);}).catch(function(){alert("ছবি তৈরি করা যায়নি।");}).then(function(){b.disabled=false;b.textContent="WhatsApp-এ পাঠান";});};<\/script>';
  var html = '<!DOCTYPE html><html><head><meta charset="utf-8"/><title>' + esc(title) + '</title><link href="https://cdn.jsdelivr.net/gh/sa9ful/karz-hasanah-releases@main/fonts/kh-fonts.css" rel="stylesheet"/><style>' + RC_CSS + '</style></head><body>' +
    '<div class="tbar"><button class="p1" onclick="window.print()" type="button">&#128424; প্রিন্ট</button><button onclick="window.print()" type="button">PDF</button><button class="p3" id="pngB" type="button">PNG ডাউনলোড</button><button class="p4" id="waB" type="button">WhatsApp-এ পাঠান</button><small>A4 সাইজ · এক পাতায় · PDF-এর জন্য প্রিন্ট উইন্ডোতে “Save as PDF” বেছে নিন</small></div>' + sheetHtml + js + '</body></html>';
  w.document.open(); w.document.write(html); w.document.close();
}
function rcM(ref, name, mid){ return memById(ref) || {id: ref, name: name, memberId: mid, status: ""}; }
function rDep(ids){
  var list = String(ids).split(",").map(function(id){ return findIn(allDeps(), id); }).filter(Boolean);
  if(!list.length){ toast("রসিদ লোড হচ্ছে, একটু পর আবার চেষ্টা করুন।"); return; }
  var d = list[0], total = sum(list), m = rcM(d.memberRef, d.memberName, d.memberId), months = list.filter(function(x){ return x.month; }).map(function(x){ return ymLabel(x.month); });
  var what = d.type === "monthly" ? months.join(", ") + " মাসের মাসিক কিস্তি" : (d.type === "onetime" ? "এককালীন জমা" : d.type === "ops" ? "ফান্ড পরিচালনা খরচ (সঞ্চয়ের অংশ নয়)" : d.type === "join" ? "নতুন সদস্য ফি — ওয়েবসাইট ও রক্ষণাবেক্ষণ খরচ বাবদ (সঞ্চয়ের অংশ নয়)" : d.type === "gift" ? "করযে হাসানাহ প্রকল্প পরিচালনার জন্য ডোনেশন (পরিচালনা তহবিলে)" : d.type === "sadaqah" ? "সদকা (পরিচালনা তহবিলে)" : d.type === "xfer" ? "অন্য সদস্যের সঞ্চয় থেকে প্রাপ্ত করযে হাসানাহ (ফান্ড ট্রান্সফার)" : d.type === "xferback" ? "প্রদত্ত করযের ফেরত (ফান্ড ট্রান্সফার)" : "অনুদান");
  var body = rcMember(m) + rcAmt("জমাকৃত টাকা", total, 'সদস্য <b>' + esc(m.name) + '</b>-এর নিকট থেকে ' + what + ' বাবদ গৃহীত হলো।', "জমা গৃহীত", d.date) +
    rcT("জমার বিবরণ") + rcKV([["জমার ধরন", esc(DT[d.type] || d.type)], ["কিস্তির মাস", months.length ? months.join(", ") : "—"], ["রসিদ নং", list.map(function(x){ return esc(x.receiptNo); }).join(", ")], ["পরিশোধের মাধ্যম", esc(d.method || "—")], ["গ্রহণকারী", esc(d.byName || "কোষাধ্যক্ষ")], ["মন্তব্য", esc(d.note || "—")]]) +
    rcSummary(m) + rcKarz(m) + '<div class="two">' + rcRecent(m) + rcGrid(m, d.date) + '</div>';
  printRcpt("জমা রসিদ " + d.receiptNo, rcDoc({vid: "d" + list.map(function(x){ return x.id; }).join("."), pill: d.type === "ops" ? "পরিচালনা খরচ রসিদ" : d.type === "join" ? "সদস্য ফি রসিদ" : "জমার রসিদ", no: d.receiptNo + (list.length > 1 ? " +" + bnd(list.length - 1) : ""), date: d.date, amount: total, by: d.byName, body: body}));
}
function rLoan(id){
  var l = findIn(S.loans, id); if(!l){ toast("তথ্য পাওয়া যায়নি।"); return; }
  var I = loanInfo(l), m = rcM(l.memberRef, l.memberName, l.memberId);
  var sch = loanSchedule(l).map(function(r){ return '<div class="' + (r.paid ? 'pd' : '') + '"><b>' + bnd(r.n) + '. ' + ymLabel(r.ym) + '</b>' + tk(r.amt) + (r.paid ? ' ✓' : '') + '</div>'; }).join("");
  var body = rcMember(m) + rcAmt("মঞ্জুরকৃত করয", l.amount, 'সদস্য <b>' + esc(m.name) + '</b>-কে ' + esc(l.type) + ' বাবদ সুদমুক্ত করযে হাসানাহ প্রদান করা হলো। মাসিক ' + tk(I.inst) + ' করে ' + bnd(l.months) + ' কিস্তিতে পরিশোধযোগ্য।', "করয প্রদত্ত", l.disbursedOn || l.date) +
    rcT("করযের বিবরণ") + rcKV([["করয নং", esc(l.receiptNo || "—")], ["ঋণের ধরন", esc(l.type)], ["বিতরণের তারিখ", fmtD(l.disbursedOn)]].concat(l.topups && l.topups.length ? [["মূল করয", tk(l.baseAmount || ((+l.amount || 0) - topSum(l)))]].concat(l.topups.map(function(x){ return ["পরে যুক্ত (" + fmtD(x.date) + ")", "+ " + tk(x.amount) + " · " + esc(x.no || "")]; })) : []).concat([ ["মেয়াদ", bnd(l.months) + " মাস"], ["মাসিক কিস্তি", tk(I.inst)], ["সুদ / সার্ভিস চার্জ", "৳ ০"], ["এ পর্যন্ত পরিশোধ", tk(I.paid)], ["অবশিষ্ট বকেয়া", tk(I.due)], ["জামিনদার", esc(l.guarantor || "—")], ["ঋণের কারণ", esc(l.reason || "—")]])) +
    rcT("কিস্তি সূচি") + '<div class="sch">' + sch + '</div>' + rcSummary(m) + '<div class="two">' + rcRecent(m) + rcGrid(m, l.disbursedOn || l.date) + '</div>';
  printRcpt("করয রসিদ " + l.receiptNo, rcDoc({vid: "l" + l.id, pill: "করয মঞ্জুরি রসিদ", no: l.receiptNo, date: l.disbursedOn || l.date, amount: l.amount, by: l.byName, body: body, sign: ["করযগ্রহীতার স্বাক্ষর", "জামিনদারের স্বাক্ষর", "কোষাধ্যক্ষ / সভাপতি"]}));
}
function rRep(id){
  var r = findIn(S.repays, id); if(!r){ toast("রসিদ লোড হচ্ছে, একটু পর আবার চেষ্টা করুন।"); return; }
  var m = rcM(r.memberRef, r.memberName, r.memberId), l = findIn(S.loans, r.loanRef);
  var body = rcMember(m) + rcAmt("পরিশোধিত কিস্তি", r.amount, 'সদস্য <b>' + esc(m.name) + '</b>-এর নিকট থেকে করয নং ' + esc(r.loanNo || "") + '-এর কিস্তি বাবদ গৃহীত হলো।', "কিস্তি গৃহীত", r.date) +
    rcT("কিস্তির বিবরণ") + rcKV([["করয নং", esc(r.loanNo || "—")], ["করযের পরিমাণ", l ? tk(l.amount) : "—"], ["ঋণের ধরন", l ? esc(l.type) : "—"], ["মাসিক কিস্তি", l ? tk(loanInfo(l).inst) : "—"], ["এই কিস্তির পর বকেয়া", tk(r.dueAfter)], ["পরিশোধের মাধ্যম", esc(r.method || "—")], ["গ্রহণকারী", esc(r.byName || "কোষাধ্যক্ষ")], ["মন্তব্য", esc(r.note || "—")]]) +
    (+r.dueAfter === 0 ? '<div class="note2">আলহামদুলিল্লাহ! এই কিস্তির মাধ্যমে করযটি সম্পূর্ণ পরিশোধিত হয়েছে।</div>' : '') +
    rcSummary(m) + rcKarz(m) + '<div class="two">' + rcRecent(m) + rcGrid(m, r.date) + '</div>';
  printRcpt("কিস্তি রসিদ " + r.receiptNo, rcDoc({vid: "r" + r.id, pill: "কিস্তি পরিশোধ রসিদ", no: r.receiptNo, date: r.date, amount: r.amount, by: r.byName, body: body}));
}
function rExp(id){
  var x = findIn(S.expenses, id); if(!x) return; S.rcM = null;
  var body = '<div class="mcard"><div class="mav">৳</div><div class="mg3"><div><small>খরচের খাত</small><b>' + esc(x.category) + '</b></div><div><small>প্রাপক</small><b>' + esc(x.paidTo || "—") + '</b></div><div><small>ভাউচার নং</small><b>' + esc(x.voucherNo) + '</b></div></div></div>' +
    rcAmt("খরচের পরিমাণ", x.amount, esc(x.category) + ' খাতে ' + (x.paidTo ? '<b>' + esc(x.paidTo) + '</b>-কে ' : '') + 'পরিশোধ করা হলো। বিবরণ: ' + esc(x.note || "—"), "পরিশোধিত", x.date) +
    (x.items && x.items.length ? rcT("কেনাকাটার তালিকা") + '<table class="t"><tr><th>ক্রম</th><th>জিনিস / বিবরণ</th><th class="r">পরিমাণ</th><th class="r">দর</th><th class="r">মোট</th></tr>' + x.items.map(function(it, i){ return '<tr><td>' + bnd(i + 1) + '</td><td>' + esc(it.n) + '</td><td class="r">' + bnd(it.q) + '</td><td class="r">' + tk(it.r) + '</td><td class="r"><b>' + tk(it.a) + '</b></td></tr>'; }).join("") + '<tr><td colspan="4" class="r"><b>সর্বমোট</b></td><td class="r"><b>' + tk(x.amount) + '</b></td></tr></table>' : '') +
    rcT("খরচের বিবরণ") + rcKV([["খাত", esc(x.category)], ["তারিখ", fmtD(x.date)], ["প্রাপক", esc(x.paidTo || "—")], ["মাধ্যম", esc(x.method || "—")], ["অনুমোদনকারী", esc(x.byName || "কোষাধ্যক্ষ")], ["মন্তব্য", esc(x.note || "—")], ["পরিচালনা তহবিল স্থিতি", tk(totals().opsBal)], ["মোট তহবিল স্থিতি", tk(totals().bal)]]);
  printRcpt("খরচ ভাউচার " + x.voucherNo, rcDoc({pill: "খরচ ভাউচার", no: x.voucherNo, date: x.date, amount: x.amount, by: x.byName, body: body, sign: ["প্রাপকের স্বাক্ষর", "কোষাধ্যক্ষ", "সভাপতি"]}));
}
/* loan application form — premium single A4 page (blank or filled) */
var AF_FONT = '<link href="https://fonts.maateen.me/kalpurush/font.css" rel="stylesheet"/><link href="https://cdn.jsdelivr.net/gh/sa9ful/karz-hasanah-releases@main/fonts/kh-fonts.css" rel="stylesheet"/>';
var AF_CSS = "<style>.af,.af *{font-family:'Kalpurush','Tiro Bangla','SolaimanLipi','KH',serif}" +
  ".af .doc{padding:4px 2px 4px;border:0;border-radius:0;background:#fff}.af .doc:before{display:none}" +
  ".af .frame{position:absolute;inset:4px;border:1.6px solid #4428b8;border-radius:12px;pointer-events:none}.af .frame:after{content:'';position:absolute;inset:4px;border:.6px solid #c9a227;border-radius:9px}" +
  ".af .hd{border-bottom:0;margin-bottom:0;padding:6px 6px 8px}.af .hd h1{font-size:23px}.af .hd p{font-size:12.5px}" +
  ".af .rule{height:3px;background:linear-gradient(90deg,#4428b8,#8b74f2 60%,#c9a227);border-radius:3px;margin:0 6px 8px}" +
  ".af .ttl{display:flex;align-items:center;justify-content:center;gap:10px;margin:2px 0 8px}.af .ttl b{background:linear-gradient(135deg,#4428b8,#6a4fe0);color:#fff;font-size:17px;padding:4px 26px;border-radius:30px;letter-spacing:.3px}.af .ttl i{flex:1;max-width:120px;height:1px;background:linear-gradient(90deg,transparent,#c9a227)}.af .ttl i:last-child{background:linear-gradient(90deg,#c9a227,transparent)}" +
  ".af .top{display:flex;gap:14px;align-items:stretch;margin-bottom:4px}.af .to{flex:1;font-size:13.5px;line-height:1.6}.af .to p{margin:0}" +
  ".af .ph{width:27mm;height:33mm;flex:none;border:1.3px dashed #8b74f2;border-radius:8px;display:flex;align-items:center;justify-content:center;text-align:center;color:#8a86a8;font-size:11.5px;line-height:1.4;background:#faf9ff}" +
  ".af .sh{display:flex;align-items:center;gap:8px;margin:7px 0 3px;font-size:14.5px;font-weight:700;color:#2a1b7a}.af .sh em{font-style:normal;width:22px;height:22px;border-radius:7px;background:#4428b8;color:#fff;display:inline-flex;align-items:center;justify-content:center;font-size:12.5px}.af .sh:after{content:'';flex:1;height:1px;background:#e2dcf7}" +
  ".af .g{display:grid;grid-template-columns:1fr 1fr;gap:3px 18px;padding:0 4px}.af .g .w{grid-column:1/-1}" +
  ".af .f{display:flex;align-items:flex-end;gap:8px;font-size:13.5px;min-height:22px}.af .f span{white-space:nowrap;color:#3a3756}.af .f u{flex:1;text-decoration:none;border-bottom:1px dotted #6b6886;min-height:20px;padding:0 4px;font-weight:700;color:#1e1b3a}" +
  ".af .pl{margin:2px 4px 0;padding:8px 12px;border-radius:10px;background:#f7f5ff;border:1px solid #e6e0fb;font-size:12px;line-height:1.55;color:#2f2c48}.af .pl p{margin:0 0 4px}.af .pl ol{margin:0;padding-left:18px;columns:2;column-gap:22px}.af .pl li{margin:0 0 3px;font-size:11.6px;break-inside:avoid}.af .pl li b{color:#2a1b7a}" +
  ".af .sg{margin-top:30px;gap:30px;padding:0 6px}.af .sg div{font-size:12.5px;border-top:1px solid #1e1b3a}" +
  ".af .off{margin-top:10px;border:1.3px solid #c9a227;border-radius:10px;padding:8px 12px 10px;background:linear-gradient(180deg,#fffcf3,#fff)}.af .off h4{margin:0 0 4px;font-size:13.5px;color:#7a5b00;display:flex;align-items:center;gap:6px}" +
  ".af .off .sg{margin-top:28px}.af .chk{display:flex;gap:18px;font-size:13px;padding:2px 4px}.af .chk span:before{content:'';display:inline-block;width:11px;height:11px;border:1.2px solid #555;border-radius:3px;margin-right:6px;vertical-align:-1px}" +
  ".af .fo{display:flex;justify-content:space-between;margin-top:8px;padding:5px 6px 0;border-top:1px solid #ece8f8;font-size:10.5px;color:#8a86a8}</style>";
function afPledge(){
  if(SET("terms")) return termsList().slice(0, 8).map(function(t){ return '<li>' + esc(t) + '</li>'; }).join("");
  return POLICY.slice(0, 8).map(function(x){ var p = String((x.bn.p || [])[0] || "").trim();
    if(/—$/.test(p) && x.bn.li && x.bn.li.length) p += " " + x.bn.li.map(function(l){ return typeof l === "string" ? l : l[0] + " " + l[1].replace(/।$/, ""); }).join("; ") + "।";
    return '<li><b>' + x.bn.t + ':</b> ' + p + '</li>'; }).join("");
}
function appFormHTML(l, m){
  var F = function(lbl, v, w){ return '<div class="f' + (w ? ' w' : '') + '"><span>' + lbl + '</span><u>' + (v ? esc(v) : '') + '</u></div>'; };
  var no = 'আবেদন নং<b>' + (l ? esc(l.id.slice(0, 8).toUpperCase()) : '..................') + '</b>তারিখ: ' + (l ? dLabel(l.date) : '....../....../..........');
  return AF_FONT + AF_CSS + '<div class="af"><div class="doc fit1">' + docHead(no) + '<div class="rule"></div>' +
    '<div class="ttl"><i></i><b>করযে হাসানাহ আবেদন পত্র</b><i></i></div>' +
    '<div class="top"><div class="to"><p>বরাবর,</p><p>সভাপতি / কোষাধ্যক্ষ</p><p><b>' + esc(SET("orgBn") || SET("orgName")) + '</b></p><p style="margin-top:6px"><b>বিষয়:</b> সুদমুক্ত করযে হাসানাহ প্রাপ্তির আবেদন।</p><p>জনাব, আমি নিম্নোক্ত তথ্য প্রদানপূর্বক সংগঠনের নীতিমালা মেনে করযে হাসানাহ প্রাপ্তির জন্য আবেদন করছি।</p></div>' +
    '<div class="ph">পাসপোর্ট সাইজের<br/>ছবি</div></div>' +
    '<div class="sh"><em>১</em>আবেদনকারীর তথ্য</div><div class="g">' +
      F("সদস্যের নাম:", l && l.memberName) + F("সদস্য আইডি:", l && l.memberId) +
      F("প্রতিষ্ঠান ও পদবি:", m && [m.school, m.designation].filter(Boolean).join(", ")) + F("মোবাইল:", m && m.phone) +
      F("ঠিকানা:", m && m.address, 1) + '</div>' +
    '<div class="sh"><em>২</em>করযের বিবরণ</div><div class="g">' +
      F("ঋণের ধরন:", l && l.type) + F("পরিমাণ (অঙ্কে):", l && tk(l.amount)) +
      F("পরিমাণ (কথায়):", "", 1) +
      F("কিস্তির মেয়াদ:", l && (num(l.months) + " মাস")) + F("মাসিক কিস্তি:", l && tk(l.installment)) +
      F("ঋণের কারণ:", l && l.reason, 1) + '</div>' +
    '<div class="sh"><em>৩</em>জামিনদারের তথ্য</div><div class="g">' +
      F("জামিনদারের নাম ও আইডি:", l && l.guarantor) + F("মোবাইল:", "") + '</div>' +
    '<div class="sh"><em>৪</em>অঙ্গীকারনামা</div><div class="pl"><p>আমি এই মর্মে অঙ্গীকার করছি যে, উপরের সকল তথ্য সত্য এবং সংগঠনের নীতিমালা ও শর্তাবলি মেনে নির্ধারিত সময়ে কিস্তি পরিশোধ করব। বিশেষভাবে:</p><ol>' + afPledge() + '</ol></div>' +
    '<div class="sg"><div>আবেদনকারীর স্বাক্ষর ও তারিখ</div><div>জামিনদারের স্বাক্ষর ও তারিখ</div></div>' +
    '<div class="off"><h4>অফিস কর্তৃক পূরণীয়</h4><div class="chk"><span>অনুমোদিত</span><span>আংশিক অনুমোদিত</span><span>নামঞ্জুর</span></div><div class="g" style="margin-top:4px">' +
      F("অনুমোদিত পরিমাণ:", "") + F("কিস্তি ও মেয়াদ:", "") + F("সিদ্ধান্ত / মন্তব্য:", "", 1) + '</div>' +
      '<div class="sg"><div>কোষাধ্যক্ষ</div><div>সাধারণ সম্পাদক</div><div>সভাপতি</div></div></div>' +
    '<div class="fo"><span>' + esc(SET("orgName") || "") + '</span><span>প্রিন্টের তারিখ: ' + dLabel(today()) + '</span></div></div></div>' +
    '<script>(function(){function afW(){var d=document.querySelector(".af .doc");if(!d)return;var pr=document.createElement("div");pr.style.cssText="position:absolute;visibility:hidden;width:190mm";document.body.appendChild(pr);var W=pr.offsetWidth;pr.remove();var z=1;for(var i=0;i<8;i++){d.style.zoom=1;d.style.width=Math.round(W/z)+"px";var h=d.offsetHeight,nz=Math.min(1,1000/h);if(Math.abs(nz-z)<0.004){z=nz;break;}z=nz;}d.style.width=Math.round(W/z)+"px";d.style.zoom=z.toFixed(3);}afW();(document.fonts&&document.fonts.ready?document.fonts.ready:Promise.resolve()).then(afW);window.addEventListener("load",afW);window.addEventListener("beforeprint",afW);})();<\/script>';
}
/* =================== MEMBER ACCOUNT STATEMENT (banking style, A4, paginated) =================== */
var BS_CSS = "*{box-sizing:border-box}html,body{margin:0}body{background:#e6ebf0;font-family:'KH',sans-serif;color:#1f2a37;-webkit-print-color-adjust:exact;print-color-adjust:exact}" +
  ".tbar{position:sticky;top:0;z-index:9;display:flex;gap:8px;justify-content:center;align-items:center;flex-wrap:wrap;padding:12px;background:#f4f7fa;border-bottom:1px solid #d9e2ea}" +
  ".tbar button{display:inline-flex;align-items:center;gap:6px;border:1px solid #cfdbe5;background:#fff;color:#0c3352;font:600 14px 'KH',sans-serif;padding:9px 18px;border-radius:10px;cursor:pointer}.tbar .p1{background:#0c3352;color:#fff;border-color:#0c3352}.tbar .p2{background:#c4262c;color:#fff;border-color:#c4262c}.tbar .p3{background:#0f8b8d;color:#fff;border-color:#0f8b8d}.tbar button:disabled{opacity:.6}.tbar small{width:100%;text-align:center;color:#6b7785;font-size:12px}" +
  "#src{position:absolute;left:-99999px;top:0;width:794px}" +
  ".pg{width:794px;height:1123px;margin:18px auto;background:#fff;position:relative;overflow:hidden;box-shadow:0 12px 40px rgba(12,51,82,.18);display:flex;flex-direction:column}" +
  ".pg-h{background:#fff;color:#0c3352;display:flex;align-items:center;gap:16px;padding:20px 28px 16px;border-bottom:2px solid #0c3352;box-shadow:0 3px 0 -1px #c9a227;flex:none;position:relative;z-index:1}" +
  ".pg-h.sm{padding:10px 28px 8px;border-bottom-width:1.5px}.pg-h.sm .lg{width:42px;height:42px;border-radius:11px}.pg-h.sm h1{font-size:17px}.pg-h.sm p{display:none}" +
  ".lg{width:78px;height:78px;border-radius:18px;background:#fff;border:1px solid #e3e9ef;display:flex;align-items:center;justify-content:center;flex:none;padding:4px;font-weight:800;color:#0c3352;font-size:24px}.lg img{width:100%;height:100%;object-fit:contain}" +
  ".pg-h h1{margin:0;font-size:24px;line-height:1.2}.pg-h p{margin:2px 0 0;font-size:12.5px;color:#5b6775}.pg-h .rt{margin-left:auto;text-align:right;font-size:12.5px;line-height:1.55;color:#3b4754}.pg-h .rt b{font-size:13.5px}" +
  ".pill{display:inline-block;background:#fff;color:#0c3352;border:1.5px solid #0c3352;font-weight:700;border-radius:30px;padding:3px 14px;font-size:13px;margin-bottom:4px}" +
  ".pg-b{flex:1;padding:18px 28px 8px;position:relative;display:flex;flex-direction:column;min-height:0;overflow:hidden}" +
  ".pg-b>.wm{position:absolute;left:50%;top:50%;width:380px;height:380px;margin:-190px 0 0 -190px;opacity:.05;pointer-events:none}" +
  ".pg-f{flex:none;display:flex;justify-content:space-between;gap:10px;padding:8px 28px;border-top:1px solid #e3e9ef;color:#7b8794;font-size:11px;background:#fafcfd}" +
  ".mc{display:flex;gap:18px;align-items:center;border:1px solid #dde6ee;border-radius:16px;padding:14px 18px;background:linear-gradient(180deg,#f8fbfd,#fff);margin-bottom:12px}" +
  ".mc .ph{width:96px;height:112px;border-radius:12px;overflow:hidden;flex:none;background:#e8f1f5;display:flex;align-items:center;justify-content:center;font-size:40px;font-weight:800;color:#0f6f7d;border:3px solid #fff;box-shadow:0 4px 14px rgba(12,51,82,.15)}.mc .ph img{width:100%;height:100%;object-fit:cover}" +
  ".mc h2{margin:0 0 2px;font-size:20px;color:#0c3352}.mc .id{display:inline-block;background:#0c3352;color:#fff;border-radius:8px;padding:1px 10px;font-weight:700;font-size:13px;letter-spacing:.5px;margin-bottom:6px}" +
  ".mc .gd{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:3px 16px;font-size:12.5px;flex:1}.mc .gd span{color:#7b8794}.mc .gd b{display:block;color:#1f2a37;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
  ".st{display:inline-block;border-radius:20px;padding:1px 10px;font-size:12px;font-weight:700}.st.ok{background:#dcfce7;color:#166534}.st.no{background:#fee2e2;color:#991b1b}" +
  ".tl{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin-bottom:12px}.tl div{border:1px solid #dde6ee;border-radius:12px;padding:8px 11px;background:#fff}.tl small{display:block;color:#7b8794;font-size:11.5px}.tl b{font-size:16px;color:#0c3352;white-space:nowrap}" +
  ".tl .hi{background:linear-gradient(120deg,#0c3352,#0f6f7d);border:0}.tl .hi small{color:#cfe8ee}.tl .hi b{color:#fff}.tl .g b{color:#13803d}.tl .r b{color:#c4262c}" +
  ".sec{display:flex;align-items:center;gap:8px;margin:10px 0 6px;font-size:15px;font-weight:700;color:#0c3352}.sec:before{content:'';width:5px;height:18px;border-radius:3px;background:#0f8b8d}.sec small{margin-left:auto;font-weight:500;color:#7b8794;font-size:12px}" +
  "table.pt{width:100%;border-collapse:collapse;font-size:12px;margin-bottom:6px}.pt th{background:#0c3352;color:#fff;font-weight:600;padding:6px 8px;text-align:center;white-space:nowrap;vertical-align:middle}.pt th:first-child{border-radius:8px 0 0 0}.pt th:last-child{border-radius:0 8px 0 0}" +
  ".pt td{padding:5px 8px;border-bottom:1px solid #e6edf2;white-space:nowrap;vertical-align:middle}.pt tbody tr:nth-child(even) td{background:#f6fafc}.pt .r{text-align:right;font-variant-numeric:tabular-nums}.pt .c{text-align:center}.pt .cr{color:#13803d;font-weight:600}.pt .dr{color:#c4262c;font-weight:600}.pt .bl{font-weight:700;color:#0c3352}" +
  ".pt tr.tot td{background:#eef5f7!important;font-weight:700;color:#0c3352;border-top:2px solid #0c3352}.pt td.em{text-align:center;color:#7b8794;padding:10px}" +
  ".nt{font-size:12px;color:#4b5563;background:#fff8e6;border:1px solid #fde7a8;border-radius:10px;padding:7px 11px;margin:4px 0 8px}" +
  ".sg{margin-top:auto;padding-top:34px;display:flex;gap:22px}.sg div{flex:1;text-align:center;font-size:12.5px;color:#1f2a37}.sg i{display:block;border-top:1.5px solid #1f2a37;margin-bottom:5px}" +
  ".ver{margin-top:10px;text-align:center;font-size:11px;color:#7b8794}" +
  "@page{size:A4 portrait;margin:0}@media print{body{background:#fff}.tbar{display:none}.pg{margin:0;box-shadow:none;page-break-after:always;break-after:page}.pg:last-child{page-break-after:auto;break-after:auto}}";

function bsMem(id){ return memById(id) || (S.me && S.me.id === id ? S.me : null); }
function bankStatement(id){
  var m = bsMem(id); if(!m){ toast("সদস্যের তথ্য লোড হচ্ছে, একটু পর আবার চেষ্টা করুন।"); return; }
  var C = memberCalc(m.id), L = okImg(SET("logo")) ? esc(SET("logo")) : "", now = today();
  var mid = String(m.memberId || "").toUpperCase();
  /* ---- savings ledger (running balance) ---- */
  var sv = [];
  C.deps.forEach(function(d){ sv.push({d: d.date, c: d.createdAt, no: d.receiptNo, t: d.type === "monthly" ? "মাসিক সঞ্চয় — " + ymLabel(d.month) : (DT[d.type] || "জমা"), cr: +d.amount || 0, dr: 0, m: d.method}); });
  C.wds.forEach(function(w){ sv.push({d: w.date, c: w.createdAt, no: w.receiptNo, t: "সঞ্চয় উত্তোলন" + (w.reason ? " — " + w.reason : ""), cr: 0, dr: +w.amount || 0, m: w.method}); });
  var asc = function(a, b){ return String(a.d || "").localeCompare(String(b.d || "")) || (((a.c && a.c.seconds) || 0) - ((b.c && b.c.seconds) || 0)); };
  sv.sort(asc);
  var bal = 0, tcr = 0, tdr = 0;
  var svRows = sv.map(function(x, i){ bal += x.cr - x.dr; tcr += x.cr; tdr += x.dr; return '<tr><td class="c">' + bnd(i + 1) + '</td><td>' + dLabel(x.d) + '</td><td>' + esc(x.no || "—") + '</td><td>' + esc(x.t) + '</td><td class="c">' + esc(x.m || "—") + '</td><td class="r cr">' + (x.cr ? tk(x.cr) : '') + '</td><td class="r dr">' + (x.dr ? tk(x.dr) : '') + '</td><td class="r bl">' + tk(bal) + '</td></tr>'; }).join("");
  svRows += sv.length ? '<tr class="tot"><td colspan="5">মোট</td><td class="r">' + tk(tcr) + '</td><td class="r">' + tk(tdr) + '</td><td class="r">' + tk(bal) + '</td></tr>' : '<tr><td class="em" colspan="8">কোনো লেনদেন নেই</td></tr>';
  /* ---- karz summary + ledger ---- */
  var out = C.loans.filter(isOut).sort(function(a, b){ return String(a.disbursedOn || a.date || "").localeCompare(String(b.disbursedOn || b.date || "")); });
  var lnRows = out.map(function(l){ var I = loanInfo(l), tp = topSum(l); return '<tr><td>' + esc(l.receiptNo || "—") + '</td><td>' + dLabel(l.disbursedOn || l.date) + '</td><td>' + esc(l.type || "—") + '</td><td class="r">' + tk(l.amount) + (tp ? '<br/><small style="color:#7b8794">মূল ' + tk((+l.amount || 0) - tp) + ' + যুক্ত ' + tk(tp) + '</small>' : '') + '</td><td class="c">' + bnd(l.months) + ' মাস</td><td class="r">' + tk(I.inst) + '</td><td class="r cr">' + tk(I.paid) + '</td><td class="r dr">' + tk(I.due) + '</td><td class="c">' + esc((STM[l.status] || [l.status])[0]) + '</td></tr>'; }).join("");
  lnRows += out.length ? '<tr class="tot"><td colspan="3">মোট</td><td class="r">' + tk(C.loan) + '</td><td></td><td></td><td class="r">' + tk(C.repaid) + '</td><td class="r">' + tk(C.due) + '</td><td></td></tr>' : '<tr><td class="em" colspan="9">এই সদস্য কোনো করয নেননি</td></tr>';
  var kl = [];
  out.forEach(function(l){ lEvents(l).forEach(function(e){ kl.push({d: e.d, c: e.top ? null : l.createdAt, no: e.top ? e.no : l.receiptNo, t: (e.top ? "করয বৃদ্ধি (আগের করযে যুক্ত) — " : "করয গ্রহণ — ") + (l.receiptNo || ""), out: e.a, inn: 0}); }); });
  C.reps.forEach(function(r){ kl.push({d: r.date, c: r.createdAt, no: r.receiptNo, t: "কিস্তি পরিশোধ — " + (r.loanNo || ""), out: 0, inn: +r.amount || 0}); });
  kl.sort(asc);
  var due = 0;
  var klRows = kl.map(function(x, i){ due += x.out - x.inn; return '<tr><td class="c">' + bnd(i + 1) + '</td><td>' + dLabel(x.d) + '</td><td>' + esc(x.no || "—") + '</td><td>' + esc(x.t) + '</td><td class="r dr">' + (x.out ? tk(x.out) : '') + '</td><td class="r cr">' + (x.inn ? tk(x.inn) : '') + '</td><td class="r bl">' + tk(due) + '</td></tr>'; }).join("");
  /* ---- other (non-savings) payments ---- */
  var ot = (C.opsList || []).slice().sort(function(a, b){ return String(a.date || "").localeCompare(String(b.date || "")); });
  var otRows = ot.map(function(d){ return '<tr><td>' + dLabel(d.date) + '</td><td>' + esc(d.receiptNo || "—") + '</td><td>' + esc(DT[d.type] || d.type) + '</td><td class="c">' + esc(d.method || "—") + '</td><td class="r">' + tk(d.amount) + '</td></tr>'; }).join("");
  /* ---- monthly dues since joining ---- */
  var MIs = monInfo(C.deps), unpaidAmt = 0;
  var unpaid = []; if(m.status === "active" && m.joinDate){ for(var ym = String(m.joinDate).slice(0, 7), g = 0; ym <= curYM() && g < 600; ym = addMonths(ym, 1), g++){ if(!monFull(MIs, ym)){ unpaid.push(ym); unpaidAmt += monLeft(MIs, ym, monFee(m)); } } }
  var mon = +m.monthly || +SET("monthly") || 0;
  var ok = m.status === "active";
  var src = '<div class="blk mc"><div class="ph">' + (okImg(m.photo) ? '<img alt="" src="' + esc(m.photo) + '"/>' : esc(String(m.name || "?").trim().charAt(0))) + '</div><div style="flex:1;min-width:0"><h2>' + esc(m.name) + '</h2><span class="id">' + esc(mid) + '</span> <span class="st ' + (ok ? 'ok' : 'no') + '">' + esc((STM[m.status] || [m.status])[0]) + '</span>' +
      '<div class="gd"><div><span>পিতার নাম</span><b>' + esc(m.father || "—") + '</b></div><div><span>মোবাইল</span><b>' + esc(m.phone || "—") + '</b></div><div><span>ইমেইল</span><b>' + esc(m.email || "—") + '</b></div>' +
      '<div><span>প্রতিষ্ঠান</span><b>' + esc(m.school || "—") + '</b></div><div><span>যোগদান</span><b>' + dLabel(m.joinDate) + '</b></div><div><span>মাসিক সঞ্চয়</span><b>' + tk(mon) + '</b></div>' +
      '<div><span>পদবি</span><b>' + esc(m.designation || "—") + '</b></div><div><span>নমিনি</span><b>' + esc(m.nominee ? m.nominee + (m.nomineeRel ? " (" + m.nomineeRel + ")" : "") : "—") + '</b></div><div><span>বিবরণী পর্যন্ত</span><b>' + dLabel(now) + '</b></div></div></div></div>' +
    '<div class="blk tl"><div class="hi"><small>সঞ্চয় স্থিতি</small><b>' + tk(C.bal) + '</b></div><div class="g"><small>মোট সঞ্চয় জমা</small><b>' + tk(C.dep) + '</b></div><div><small>মোট উত্তোলন</small><b>' + tk(C.wd) + '</b></div><div class="' + (unpaid.length ? 'r' : 'g') + '"><small>বকেয়া মাসিক সঞ্চয়</small><b>' + (unpaid.length ? bnd(unpaid.length) + ' মাস · ' + tk(unpaidAmt) : 'নেই ✓') + '</b></div>' +
      '<div><small>মোট করয গ্রহণ</small><b>' + tk(C.loan) + '</b></div><div class="g"><small>করয পরিশোধ</small><b>' + tk(C.repaid) + '</b></div><div class="' + (C.due ? 'r' : 'g') + '"><small>করয বকেয়া</small><b>' + tk(C.due) + '</b></div><div><small>সদস্য ফি / পরিচালনা</small><b>' + tk((C.join || 0) + (C.ops || 0)) + '</b></div></div>' +
    (unpaid.length ? '<div class="blk nt"><b>বকেয়া মাস:</b> ' + unpaid.slice(0, 24).map(ymLabel).join(", ") + (unpaid.length > 24 ? " … আরও " + bnd(unpaid.length - 24) + " মাস" : "") + '</div>' : '') +
    '<div class="blk sec">সঞ্চয় হিসাব (আদ্যপান্ত লেনদেন)<small>' + bnd(sv.length) + 'টি লেনদেন</small></div>' +
    '<table class="pt"><thead><tr><th>ক্রম</th><th>তারিখ</th><th>রসিদ নং</th><th>বিবরণ</th><th>মাধ্যম</th><th>জমা (৳)</th><th>উত্তোলন (৳)</th><th>স্থিতি (৳)</th></tr></thead><tbody>' + svRows + '</tbody></table>' +
    '<div class="blk sec">করযে হাসানাহ — সারসংক্ষেপ<small>' + bnd(out.length) + 'টি করয</small></div>' +
    '<table class="pt"><thead><tr><th>করয নং</th><th>বিতরণ</th><th>ধরন</th><th>পরিমাণ</th><th>মেয়াদ</th><th>মাসিক কিস্তি</th><th>পরিশোধ</th><th>বকেয়া</th><th>অবস্থা</th></tr></thead><tbody>' + lnRows + '</tbody></table>' +
    (kl.length ? '<div class="blk sec">করযে হাসানাহ — লেনদেন বিবরণী<small>সুদ / সার্ভিস চার্জ: ৳ ০</small></div><table class="pt"><thead><tr><th>ক্রম</th><th>তারিখ</th><th>রসিদ নং</th><th>বিবরণ</th><th>করয প্রদান (৳)</th><th>পরিশোধ (৳)</th><th>বকেয়া (৳)</th></tr></thead><tbody>' + klRows + '</tbody></table>' : '') +
    (ot.length ? '<div class="blk sec">অন্যান্য প্রদান (সঞ্চয়ের অংশ নয়)</div><table class="pt"><thead><tr><th>তারিখ</th><th>রসিদ নং</th><th>খাত</th><th>মাধ্যম</th><th>পরিমাণ (৳)</th></tr></thead><tbody>' + otRows + '</tbody></table>' : '') +
    '<div class="blk sg"><div><i></i>সদস্যের স্বাক্ষর</div><div><i></i>কোষাধ্যক্ষ</div><div><i></i>সভাপতি / সাধারণ সম্পাদক</div></div>' +
    '<div class="blk ver">এটি কম্পিউটারে প্রস্তুতকৃত হিসাব বিবরণী · যাচাই কোড: <b>' + vcode(mid + "|" + C.bal + "|" + C.due + "|" + now) + '</b></div>';
  var head = function(first){ return '<div class="pg-h' + (first ? '' : ' sm') + '"><div class="lg">' + (L ? '<img alt="" src="' + L + '"/>' : 'KH') + '</div><div><h1>' + esc(SET("orgBn")) + '</h1><p>' + esc(SET("orgSub")) + '</p><p>' + esc([SET("address") || SET("place"), SET("phone"), SET("email")].filter(Boolean).join(" · ")) + '</p></div>' +
    '<div class="rt">' + (first ? '<span class="pill">সদস্য হিসাব বিবরণী</span><br/>' : '') + 'সদস্য: <b>' + esc(mid) + '</b><br/>তারিখ: <b>' + dLabel(now) + '</b></div></div>'; };
  var fname = JSON.stringify(("Statement-" + mid + "-" + now).replace(/[^\w-]+/g, "_"));
  var js = '<script>try{(function(){' +
    'function lib(u){return new Promise(function(ok,no){var t=document.createElement("script");t.src=u;t.onload=ok;t.onerror=no;document.head.appendChild(t);});}' +
    'var LP=null;function libs(){if(window.html2canvas&&window.jspdf)return Promise.resolve();if(!LP){LP=Promise.all([window.html2canvas?1:lib("https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js"),window.jspdf?1:lib("https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js")]).catch(function(e){LP=null;throw e;});}return LP;}window.addEventListener("load",function(){libs().catch(function(){});});' +
    'var H1=' + JSON.stringify(head(true)) + ',H2=' + JSON.stringify(head(false)) + ',WM=' + JSON.stringify(L ? '<img alt="" class="wm" src="' + L + '"/>' : '') + ',F=' + fname + ';' +
    'var src=document.getElementById("src"),pages=document.getElementById("pages");' +
    'function newPg(){var n=pages.children.length,p=document.createElement("div");p.className="pg";p.innerHTML=(n?H2:H1)+"<div class=\\"pg-b\\">"+WM+"</div><div class=\\"pg-f\\"><span>"+' + JSON.stringify(esc(SET("orgBn")) + " · সদস্য হিসাব বিবরণী · " + esc(mid)) + '+"</span><span class=\\"pn\\"></span></div>";pages.appendChild(p);return p.querySelector(".pg-b");}' +
    'function over(b){return b.scrollHeight>b.clientHeight+1;}' +
    'function build(){pages.innerHTML="";var b=newPg(),kids=Array.prototype.slice.call(src.children);' +
    'kids.forEach(function(el,ix){' +
      'if(el.tagName==="TABLE"){var hd=el.tHead,rows=Array.prototype.slice.call(el.tBodies[0].rows),t=null;' +
        'function nt(){t=document.createElement("table");t.className=el.className;t.appendChild(hd.cloneNode(true));t.appendChild(document.createElement("tbody"));b.appendChild(t);}' +
        'nt();if(over(b)&&b.children.length>2){t.remove();b=newPg();nt();}' +
        'rows.forEach(function(r){var c=r.cloneNode(true);t.tBodies[0].appendChild(c);if(over(b)){c.remove();if(!t.tBodies[0].rows.length)t.remove();b=newPg();nt();t.tBodies[0].appendChild(c);}});' +
        'var prev=b.children[b.children.length-2];if(t.tBodies[0].rows.length===0)t.remove();return;}' +
      'var c=el.cloneNode(true);b.appendChild(c);' +
      'if(over(b)){c.remove();b=newPg();b.appendChild(c);}' +
      'if(c.classList.contains("sec")){var nx=kids[ix+1];if(nx&&nx.tagName==="TABLE"){var probe=document.createElement("table");probe.className=nx.className;probe.appendChild(nx.tHead.cloneNode(true));var tb=document.createElement("tbody");if(nx.tBodies[0].rows[0])tb.appendChild(nx.tBodies[0].rows[0].cloneNode(true));probe.appendChild(tb);b.appendChild(probe);var o=over(b);probe.remove();if(o){c.remove();b=newPg();b.appendChild(c);}}}' +
    '});' +
    'var ps=pages.querySelectorAll(".pg");for(var i=0;i<ps.length;i++)ps[i].querySelector(".pn").textContent="পৃষ্ঠা "+(i+1).toLocaleString("bn-BD")+" / "+ps.length.toLocaleString("bn-BD");}' +
    'build();(document.fonts&&document.fonts.ready?document.fonts.ready:Promise.resolve()).then(build);' +
    'function shots(){return Promise.all(Array.prototype.map.call(pages.querySelectorAll(".pg"),function(p){return html2canvas(p,{scale:2,backgroundColor:"#ffffff",useCORS:true});}));}' +
    'function busy(b,t){b.disabled=true;b.dataset.t=b.innerHTML;b.textContent=t;}function done(b){b.disabled=false;b.innerHTML=b.dataset.t;}' +
    'document.getElementById("pdfB").onclick=function(){var b=this;busy(b,"তৈরি হচ্ছে...");' +
      'libs().then(shots,function(){throw new Error("lib");}).then(function(cs){var pdf=new window.jspdf.jsPDF({unit:"mm",format:"a4",orientation:"portrait"});cs.forEach(function(c,i){if(i)pdf.addPage();pdf.addImage(c.toDataURL("image/jpeg",.92),"JPEG",0,0,210,297);});pdf.save(F+".pdf");done(b);}).catch(function(e){alert(e&&e.message==="lib"?"PDF তৈরির টুল লোড হয়নি — ইন্টারনেট সংযোগ দেখুন। প্রিন্ট বাটন থেকে Save as PDF-ও করতে পারেন।":"PDF তৈরি করা যায়নি।");done(b);});};' +
    'document.getElementById("pngB").onclick=function(){var b=this;busy(b,"তৈরি হচ্ছে...");' +
      'libs().then(shots,function(){throw new Error("lib");}).then(function(cs){var g=24,W=cs[0].width,Ht=cs.reduce(function(s,c){return s+c.height;},0)+g*(cs.length-1),o=document.createElement("canvas");o.width=W;o.height=Ht;var x=o.getContext("2d");x.fillStyle="#e6ebf0";x.fillRect(0,0,W,Ht);var y=0;cs.forEach(function(c){x.drawImage(c,0,y);y+=c.height+g;});' +
      'var a=document.createElement("a");a.href=o.toDataURL("image/png");a.download=F+".png";document.body.appendChild(a);a.click();a.remove();done(b);}).catch(function(e){alert(e&&e.message==="lib"?"ছবি তৈরির টুল লোড হয়নি — ইন্টারনেট সংযোগ দেখুন।":"ছবি তৈরি করা যায়নি।");done(b);});};' +
    '})();}catch(e){window.__bsErr=String(e&&e.stack||e);}<\/script>';
  var html = '<!DOCTYPE html><html><head><meta charset="utf-8"/><meta content="width=device-width, initial-scale=1" name="viewport"/><title>' + esc("হিসাব বিবরণী — " + m.name + " (" + mid + ")") + '</title><link href="https://cdn.jsdelivr.net/gh/sa9ful/karz-hasanah-releases@main/fonts/kh-fonts.css" media="print" onload="this.media=\'all\'" rel="stylesheet"/><style>' + BS_CSS + '</style></head><body>' +
    '<div class="tbar"><button class="p1" onclick="window.print()" type="button">&#128424; প্রিন্ট</button><button class="p2" id="pdfB" type="button">PDF ডাউনলোড</button><button class="p3" id="pngB" type="button">PNG ডাউনলোড</button><small>A4 সাইজ · সব পৃষ্ঠা একসাথে · সদস্যের ছবিসহ</small></div>' +
    '<div id="src">' + src + '</div><div id="pages"></div>' + js + '</body></html>';
  var w = window.open("", "_blank", "width=900,height=960");
  if(!w){ toast("পপআপ ব্লক হয়েছে — ব্রাউজারে পপআপের অনুমতি দিন।"); return; }
  w.document.open(); w.document.write(html); w.document.close();
}

function pStatement(id){ return bankStatement(id); }
function pStatementOld(id){
  var m = memById(id); if(!m) return; var C = memberCalc(m.id);
  var inner = '<div class="doc">' + docHead('স্টেটমেন্ট<b>' + esc(m.memberId) + '</b>' + dLabel(today())) + '<div class="tt">সদস্য হিসাব বিবরণী (Statement)</div>' +
    kvRows([["সদস্যের নাম", esc(m.name)], ["মোবাইল", esc(m.phone || "—")], ["প্রতিষ্ঠান", esc(m.school || "—")], ["যোগদান", dLabel(m.joinDate)], ["মাসিক চাঁদা", tk(m.monthly || SET("monthly"))]]) +
    '<div class="sum"><div><small>মোট জমা</small><b>' + tk(C.dep) + '</b></div><div><small>উত্তোলন</small><b>' + tk(C.wd) + '</b></div><div><small>সঞ্চয় স্থিতি</small><b>' + tk(C.bal) + '</b></div><div><small>মোট করয</small><b>' + tk(C.loan) + '</b></div><div><small>মোট পরিশোধ</small><b>' + tk(C.repaid) + '</b></div><div><small>বর্তমান বকেয়া</small><b>' + tk(C.due) + '</b></div></div>' +
    '<h3>জমার বিবরণী</h3><table class="tb"><tr><th>তারিখ</th><th>রসিদ</th><th>ধরন</th><th>মাস</th><th class="r">পরিমাণ</th></tr>' + (C.deps.slice().sort(byDateDesc).map(function(d){ return '<tr><td>' + dLabel(d.date) + '</td><td>' + esc(d.receiptNo) + '</td><td>' + esc(DT[d.type]) + '</td><td>' + (d.month ? ymLabel(d.month) : '—') + '</td><td class="r">' + tk(d.amount) + '</td></tr>'; }).join("") || '<tr><td colspan="5">কোনো জমা নেই</td></tr>') + '</table>' +
    '<h3>করযের বিবরণী</h3><table class="tb"><tr><th>তারিখ</th><th>নং</th><th>ধরন</th><th class="r">পরিমাণ</th><th class="r">পরিশোধ</th><th>অবস্থা</th></tr>' + (C.loans.map(function(l){ return '<tr><td>' + dLabel(l.date) + '</td><td>' + esc(l.receiptNo || "—") + '</td><td>' + esc(l.type) + '</td><td class="r">' + tk(l.amount) + '</td><td class="r">' + tk(l.paid) + '</td><td>' + esc((STM[l.status] || [l.status])[0]) + '</td></tr>'; }).join("") || '<tr><td colspan="6">কোনো করয নেই</td></tr>') + '</table>' +
    '<h3>কিস্তি পরিশোধ</h3><table class="tb"><tr><th>তারিখ</th><th>রসিদ</th><th>করয নং</th><th class="r">পরিমাণ</th><th class="r">অবশিষ্ট</th></tr>' + (C.reps.slice().sort(byDateDesc).map(function(r){ return '<tr><td>' + dLabel(r.date) + '</td><td>' + esc(r.receiptNo) + '</td><td>' + esc(r.loanNo) + '</td><td class="r">' + tk(r.amount) + '</td><td class="r">' + tk(r.dueAfter) + '</td></tr>'; }).join("") || '<tr><td colspan="5">কোনো কিস্তি নেই</td></tr>') + '</table>' +
    '<div class="sg"><div>সদস্যের স্বাক্ষর</div><div>কোষাধ্যক্ষের স্বাক্ষর</div></div>' + foot() + '</div>';
  printDoc("স্টেটমেন্ট — " + m.name, inner);
}
/* member-wise savings: deposits, withdrawals and balance (same figures as each member's profile) */
function memSum(){
  var o = {rows: [], dep: 0, wd: 0, bal: 0, loan: 0, repaid: 0, due: 0};
  S.members.slice().sort(byMid).forEach(function(m){ var C = memberCalc(m.id); o.rows.push({m: m, C: C}); o.dep += C.dep; o.wd += C.wd; o.bal += C.bal; o.loan += C.loan; o.repaid += C.repaid; o.due += C.due; });
  return o;
}
function pReport(){
  var y = String(S.ry || fyOf(today())), rows = yearData(y), T = totals(), MS = memSum();
  var inner = '<div class="doc">' + docHead('অর্থবছর<b>' + fyLabel(y) + '</b>' + dLabel(today())) + '<div class="tt">বার্ষিক আর্থিক প্রতিবেদন</div>' +
    '<div class="sum"><div><small>তহবিল স্থিতি</small><b>' + tk(T.bal) + '</b></div><div><small>মোট সঞ্চয়</small><b>' + tk(T.dep - T.xfer) + '</b></div><div><small>মোট করয বিতরণ</small><b>' + tk(T.disb) + '</b></div><div><small>চলমান বকেয়া</small><b>' + tk(T.due) + '</b></div><div><small>পরিচালনা খরচ আদায়</small><b>' + tk(T.ops) + '</b></div><div><small>মোট খরচ</small><b>' + tk(T.exp) + '</b></div><div><small>সদস্যদের মোট সঞ্চয় স্থিতি</small><b>' + tk(MS.bal) + '</b></div></div>' +
    '<h3>মাসিক আয়-ব্যয়</h3><table class="tb"><tr><th>মাস</th><th class="r">সঞ্চয়</th><th class="r">পরিচালনা</th><th class="r">কিস্তি</th><th class="r">রিটার্ন</th><th class="r">করয বিতরণ</th><th class="r">খরচ</th><th class="r">বিনিয়োগ</th><th class="r">নিট</th></tr>' + rows.map(function(r){ return '<tr><td>' + ymLabel(r.ym) + '</td><td class="r">' + tk(r.dep) + '</td><td class="r">' + tk(r.ops) + '</td><td class="r">' + tk(r.rep) + '</td><td class="r">' + tk(r.ret) + '</td><td class="r">' + tk(r.disb) + '</td><td class="r">' + tk(r.exp) + '</td><td class="r">' + tk(r.inv) + '</td><td class="r">' + tk(r.net) + '</td></tr>'; }).join("") + '</table>' +
    '<h3>সদস্যভিত্তিক সারসংক্ষেপ</h3><table class="tb"><tr><th>আইডি</th><th>নাম</th><th class="r">জমা</th><th class="r">উত্তোলন</th><th class="r">সঞ্চয় স্থিতি</th><th class="r">করয</th><th class="r">পরিশোধ</th><th class="r">বকেয়া</th></tr>' + MS.rows.map(function(x){ var m = x.m, C = x.C; return '<tr><td>' + esc(m.memberId) + '</td><td>' + esc(m.name) + '</td><td class="r">' + tk(C.dep) + '</td><td class="r">' + tk(C.wd) + '</td><td class="r"><b>' + tk(C.bal) + '</b></td><td class="r">' + tk(C.loan) + '</td><td class="r">' + tk(C.repaid) + '</td><td class="r">' + tk(C.due) + '</td></tr>'; }).join("") +
    '<tr style="font-weight:700;background:#f3f6f4"><td colspan="2" class="r">মোট (' + num(MS.rows.length) + ' জন)</td><td class="r">' + tk(MS.dep) + '</td><td class="r">' + tk(MS.wd) + '</td><td class="r">' + tk(MS.bal) + '</td><td class="r">' + tk(MS.loan) + '</td><td class="r">' + tk(MS.repaid) + '</td><td class="r">' + tk(MS.due) + '</td></tr></table>' +
    '<div class="sg"><div>কোষাধ্যক্ষ</div><div>সাধারণ সম্পাদক</div><div>সভাপতি</div></div>' + foot() + '</div>';
  printDoc("বার্ষিক প্রতিবেদন " + fyLabel(y), inner);
}


/* =================== EXPORT =================== */
function download(name, text, type){
  var blob = new Blob([text], {type: type}), a = document.createElement("a");
  a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
  setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 500);
}
function csv(name, rows){ download(name, "﻿" + rows.map(function(r){ return r.map(function(c){ c = String(c == null ? "" : c); if(/^[=+\-@]/.test(c)) c = "'" + c; return '"' + c.replace(/"/g, '""') + '"'; }).join(","); }).join("\r\n"), "text/csv;charset=utf-8"); }

/* =================== ACTIONS =================== */
var ACT = {};
ACT.mclose = closeM;
/* =================== FULL HISTORY · YEARLY STATEMENT · AUDIT PDF · MESSAGE TO ALL =================== */
function fyOpts(sel){ var c = fyOf(today()), o = ""; fyList().filter(function(y){ return y <= c; }).reverse().forEach(function(y){ o += '<option value="' + y + '"' + (+sel === y ? ' selected="selected"' : '') + '>অর্থবছর ' + fyLabel(y) + '</option>'; }); return o; }
/* every money movement since the very first entry, year by year, with running balance (admin) */
function pFullHistory(){
  if(S.role !== "admin") return;
  var L = ledger(), T = totals(), byY = {}, ys = [], tin = 0, tout = 0;
  L.forEach(function(e){ var y = e.date ? fyOf(e.date) : 0; if(!byY[y]){ byY[y] = []; ys.push(y); } byY[y].push(e); tin += e.inn; tout += e.out; });
  ys.sort(function(a, b){ return a - b; });
  var open = 0, n = 0;
  var secs = ys.map(function(y){
    var R = byY[y], yi = 0, yo = 0;
    var rows = R.map(function(e){ n++; yi += e.inn; yo += e.out;
      return '<tr><td class="c">' + bnd(n) + '</td><td>' + dLabel(e.date) + '</td><td>' + esc(e.no || "—") + '</td><td>' + esc(e.t) + '</td><td>' + esc(e.who || "") + '</td><td class="r">' + (e.inn ? tk(e.inn) : '') + '</td><td class="r">' + (e.out ? tk(e.out) : '') + '</td><td class="r">' + tk(e.bal) + '</td></tr>'; }).join("");
    var s = '<h3>' + (y > 0 ? 'অর্থবছর ' + fyLabel(y) : 'তারিখ ছাড়া লেনদেন') + ' — ' + bnd(R.length) + 'টি লেনদেন</h3>' +
      '<table class="tb"><tr><th>ক্রম</th><th>তারিখ</th><th>রসিদ / ভাউচার</th><th>বিবরণ</th><th>নাম</th><th class="r">জমা (আয়)</th><th class="r">খরচ (ব্যয়)</th><th class="r">স্থিতি</th></tr>' +
      '<tr class="tot"><td colspan="7">প্রারম্ভিক স্থিতি</td><td class="r">' + tk(open) + '</td></tr>' + rows +
      '<tr class="tot"><td colspan="5">এই অর্থবছরের মোট · সমাপনী স্থিতি</td><td class="r">' + tk(yi) + '</td><td class="r">' + tk(yo) + '</td><td class="r">' + tk(open + yi - yo) + '</td></tr></table>';
    open = open + yi - yo; return s;
  }).join("");
  var mt = {dep: 0, wd: 0, bal: 0, loan: 0, rep: 0, due: 0};
  var mrows = S.members.slice().sort(function(a, b){ return String(a.memberId || "").localeCompare(String(b.memberId || ""), undefined, {numeric: true}); }).map(function(m){
    var C = memberCalc(m.id); mt.dep += C.dep; mt.wd += C.wd; mt.bal += C.bal; mt.loan += C.loan; mt.rep += C.repaid; mt.due += C.due;
    return '<tr><td>' + esc(m.memberId || "—") + '</td><td>' + esc(m.name || "") + (m.status === "terminated" ? ' <small>(বাতিল)</small>' : '') + '</td><td class="r">' + tk(C.dep) + '</td><td class="r">' + tk(C.wd) + '</td><td class="r">' + tk(C.bal) + '</td><td class="r">' + tk(C.loan) + '</td><td class="r">' + tk(C.repaid) + '</td><td class="r">' + tk(C.due) + '</td></tr>'; }).join("");
  var first = L.length ? L[0].date : "", last = L.length ? L[L.length - 1].date : "";
  var inner = '<div class="doc">' + docHead('সম্পূর্ণ ইতিহাস<b>' + bnd(L.length) + 'টি লেনদেন</b>' + dLabel(today())) +
    '<div class="tt">সম্পূর্ণ লেনদেনের ইতিহাস (শুরু থেকে আজ পর্যন্ত)</div>' +
    '<div class="sum"><div><small>বর্তমান তহবিল স্থিতি</small><b>' + tk(T.bal) + '</b></div><div><small>শুরু থেকে মোট আয়</small><b>' + tk(tin) + '</b></div><div><small>শুরু থেকে মোট ব্যয়</small><b>' + tk(tout) + '</b></div><div><small>মোট লেনদেন</small><b>' + bnd(L.length) + 'টি</b></div></div>' +
    '<p style="font-size:12px;color:#555;margin:6px 0 14px">সময়কাল: ' + (first ? dLabel(first) : "—") + ' থেকে ' + (last ? dLabel(last) : "—") + ' · প্রতিটি জমা, সঞ্চয় উত্তোলন, করয বিতরণ, কিস্তি আদায়, খরচ, ব্যাংক লাভ/চার্জ ও বিনিয়োগ তারিখ অনুযায়ী সাজানো। সুদ বা লাভ নেওয়া হয়নি — করযে হাসানাহ নীতি অনুযায়ী।</p>' +
    secs + (ys.length ? '' : '<p>এখনো কোনো লেনদেন নেই।</p>') +
    '<h3>সদস্যভিত্তিক সারসংক্ষেপ (আজ পর্যন্ত)</h3><table class="tb"><tr><th>আইডি</th><th>নাম</th><th class="r">মোট জমা</th><th class="r">উত্তোলন</th><th class="r">সঞ্চয় স্থিতি</th><th class="r">মোট করয</th><th class="r">পরিশোধ</th><th class="r">বকেয়া</th></tr>' + mrows +
    '<tr class="tot"><td colspan="2">সর্বমোট</td><td class="r">' + tk(mt.dep) + '</td><td class="r">' + tk(mt.wd) + '</td><td class="r">' + tk(mt.bal) + '</td><td class="r">' + tk(mt.loan) + '</td><td class="r">' + tk(mt.rep) + '</td><td class="r">' + tk(mt.due) + '</td></tr></table>' +
    '<div class="sg"><div>কোষাধ্যক্ষ</div><div>সাধারণ সম্পাদক</div><div>সভাপতি</div></div>' + foot() + '</div>';
  printDoc("সম্পূর্ণ লেনদেনের ইতিহাস", inner); pdfHint();
}
/* one member, one financial year: opening balance, every entry of the year, closing balance */
function yStmtHTML(m, y){
  var C = memberCalc(m.id), inY = function(d){ return !!d && fyOf(d) === +y; }, before = function(d){ return !d || fyOf(d) < +y; };
  var byD = function(a, b){ return String(a.d || "").localeCompare(String(b.d || "")); };
  var sv = [];
  C.deps.forEach(function(d){ sv.push({d: d.date, no: d.receiptNo, t: d.type === "monthly" ? "মাসিক সঞ্চয় — " + ymLabel(d.month) : (DT[d.type] || "জমা"), cr: +d.amount || 0, dr: 0}); });
  C.wds.forEach(function(w){ sv.push({d: w.date, no: w.receiptNo, t: "সঞ্চয় উত্তোলন" + (w.reason ? " — " + w.reason : ""), cr: 0, dr: +w.amount || 0}); });
  var ob = 0; sv.forEach(function(x){ if(before(x.d)) ob += x.cr - x.dr; });
  var bal = ob, ycr = 0, ydr = 0;
  var svRows = sv.filter(function(x){ return inY(x.d); }).sort(byD).map(function(x, i){ bal += x.cr - x.dr; ycr += x.cr; ydr += x.dr;
    return '<tr><td class="c">' + bnd(i + 1) + '</td><td>' + dLabel(x.d) + '</td><td>' + esc(x.no || "—") + '</td><td>' + esc(x.t) + '</td><td class="r">' + (x.cr ? tk(x.cr) : '') + '</td><td class="r">' + (x.dr ? tk(x.dr) : '') + '</td><td class="r">' + tk(bal) + '</td></tr>'; }).join("");
  var kl = [];
  C.loans.filter(isOut).forEach(function(l){ lEvents(l).forEach(function(e){ kl.push({d: e.d, no: e.top ? e.no : l.receiptNo, t: (e.top ? "করয বৃদ্ধি — " : "করয গ্রহণ — ") + (l.receiptNo || ""), out: +e.a || 0, inn: 0}); }); });
  C.reps.forEach(function(r){ kl.push({d: r.date, no: r.receiptNo, t: "কিস্তি পরিশোধ — " + (r.loanNo || ""), out: 0, inn: +r.amount || 0}); });
  var od = 0; kl.forEach(function(x){ if(before(x.d)) od += x.out - x.inn; });
  var due = od, yout = 0, yinn = 0;
  var klRows = kl.filter(function(x){ return inY(x.d); }).sort(byD).map(function(x, i){ due += x.out - x.inn; yout += x.out; yinn += x.inn;
    return '<tr><td class="c">' + bnd(i + 1) + '</td><td>' + dLabel(x.d) + '</td><td>' + esc(x.no || "—") + '</td><td>' + esc(x.t) + '</td><td class="r">' + (x.out ? tk(x.out) : '') + '</td><td class="r">' + (x.inn ? tk(x.inn) : '') + '</td><td class="r">' + tk(due) + '</td></tr>'; }).join("");
  var ot = (C.opsList || []).filter(function(d){ return inY(d.date); }), otSum = 0;
  var otRows = ot.map(function(d){ otSum += +d.amount || 0; return '<tr><td>' + dLabel(d.date) + '</td><td>' + esc(d.receiptNo || "—") + '</td><td>' + esc(DT[d.type] || d.type || "") + '</td><td class="r">' + tk(d.amount) + '</td></tr>'; }).join("");
  return '<div class="doc">' + docHead('অর্থবছর<b>' + fyLabel(y) + '</b>' + esc(m.memberId || "")) +
    '<div class="tt">বার্ষিক হিসাব বিবরণী — অর্থবছর ' + fyLabel(y) + '</div>' +
    kvRows([["সদস্যের নাম", esc(m.name || "")], ["সদস্য আইডি", esc(m.memberId || "—")], ["প্রতিষ্ঠান", esc(m.school || "—")], ["মোবাইল", esc(m.phone || "—")]]) +
    '<div class="sum"><div><small>বছরের শুরুতে সঞ্চয়</small><b>' + tk(ob) + '</b></div><div><small>এ বছর জমা</small><b>' + tk(ycr) + '</b></div><div><small>এ বছর উত্তোলন</small><b>' + tk(ydr) + '</b></div><div><small>বছর শেষে সঞ্চয়</small><b>' + tk(ob + ycr - ydr) + '</b></div></div>' +
    '<h3>সঞ্চয় হিসাব</h3><table class="tb"><tr><th>ক্রম</th><th>তারিখ</th><th>রসিদ</th><th>বিবরণ</th><th class="r">জমা</th><th class="r">উত্তোলন</th><th class="r">স্থিতি</th></tr>' +
      '<tr class="tot"><td colspan="6">প্রারম্ভিক স্থিতি</td><td class="r">' + tk(ob) + '</td></tr>' + (svRows || '<tr><td colspan="7">এ বছর কোনো সঞ্চয় লেনদেন নেই</td></tr>') +
      '<tr class="tot"><td colspan="4">মোট · সমাপনী স্থিতি</td><td class="r">' + tk(ycr) + '</td><td class="r">' + tk(ydr) + '</td><td class="r">' + tk(ob + ycr - ydr) + '</td></tr></table>' +
    ((kl.length || od) ? '<h3>করযে হাসানাহ (সুদ / সার্ভিস চার্জ: ৳ ০)</h3><table class="tb"><tr><th>ক্রম</th><th>তারিখ</th><th>নং</th><th>বিবরণ</th><th class="r">করয গ্রহণ</th><th class="r">পরিশোধ</th><th class="r">বাকি</th></tr>' +
      '<tr class="tot"><td colspan="6">বছরের শুরুতে বাকি</td><td class="r">' + tk(od) + '</td></tr>' + (klRows || '<tr><td colspan="7">এ বছর কোনো করয লেনদেন নেই</td></tr>') +
      '<tr class="tot"><td colspan="4">মোট · বছর শেষে বাকি</td><td class="r">' + tk(yout) + '</td><td class="r">' + tk(yinn) + '</td><td class="r">' + tk(od + yout - yinn) + '</td></tr></table>' : '') +
    (ot.length ? '<h3>অন্যান্য প্রদান (সঞ্চয়ের অংশ নয়)</h3><table class="tb"><tr><th>তারিখ</th><th>রসিদ</th><th>ধরন</th><th class="r">পরিমাণ</th></tr>' + otRows + '<tr class="tot"><td colspan="3">মোট</td><td class="r">' + tk(otSum) + '</td></tr></table>' : '') +
    '<div class="sg"><div>সদস্যের স্বাক্ষর</div><div>কোষাধ্যক্ষ</div><div>সভাপতি / সাধারণ সম্পাদক</div></div>' + foot() + '</div>';
}
function pYearStmt(id, y){
  var m = bsMem(id); if(!m){ toast("সদস্যের তথ্য লোড হচ্ছে, একটু পর আবার চেষ্টা করুন।"); return; }
  printDoc("বার্ষিক স্টেটমেন্ট " + fyLabel(y) + " — " + (m.name || ""), yStmtHTML(m, y)); pdfHint();
}
function pYearStmtAll(y){
  if(S.role !== "admin") return;
  var L = S.members.filter(function(m){ var C = memberCalc(m.id); return m.status === "active" || C.bal || C.due; })
    .sort(function(a, b){ return String(a.memberId || "").localeCompare(String(b.memberId || ""), undefined, {numeric: true}); });
  if(!L.length){ toast("কোনো সদস্য নেই।"); return; }
  printDoc("সকল সদস্যের বার্ষিক স্টেটমেন্ট " + fyLabel(y), L.map(function(m){ return '<div style="page-break-after:always">' + yStmtHTML(m, y) + '</div>'; }).join("")); pdfHint();
}
ACT.pFull = function(){ pFullHistory(); };
ACT.yStmt = function(D){
  var id = D.id || "";
  openM(mHead("fa-solid fa-calendar-check", id ? "বার্ষিক স্টেটমেন্ট" : "সকল সদস্যের বার্ষিক স্টেটমেন্ট", "যে অর্থবছরের হিসাব চান সেটি বেছে নিন") +
    '<div style="padding:18px"><select class="sel" id="ysY" style="width:100%">' + fyOpts(fyOf(today())) + '</select>' +
    '<button class="bt bt-blue full" style="margin-top:14px" data-act="yStmtGo" data-id="' + esc(id) + '" type="button"><i class="fa-solid fa-file-pdf"></i> স্টেটমেন্ট তৈরি করুন (PDF)</button></div>');
};
ACT.yStmtGo = function(D){ var y = +(($("ysY") || {}).value) || fyOf(today()); closeM(); if(D.id) pYearStmt(D.id, y); else pYearStmtAll(y); };
/* the change record (audit log) as a printable document */
ACT.auPdf = function(){
  if(S.role !== "admin") return;
  var all = (S.audit || []).slice().sort(function(a, b){ return (b.t || 0) - (a.t || 0); });
  var list = all.filter(function(e){ return (S.auF === "all" || e.op === S.auF) && (S.auC === "all" || e.c === S.auC); });
  if(!list.length){ toast("প্রিন্ট করার মতো কোনো রেকর্ড নেই।"); return; }
  var rows = list.map(function(e, i){ var O = AUD_OP[e.op] || [e.op];
    return '<tr><td class="c">' + bnd(i + 1) + '</td><td>' + audTime(e) + '</td><td>' + esc(e.byName || e.byEmail || "—") + '</td><td>' + esc(e.gl || "") + '<br/><small>' + esc(O[0]) + ' · ' + esc(AUD_COL[e.c] || e.c) + '</small></td><td>' + esc(e.sum || e.d || "") + (audDiff(e) ? '<div style="font-size:11px;color:#444;margin-top:3px">' + audDiff(e) + '</div>' : '') + (e.revertOf ? '<br/><small>(আগের কাজ ফিরিয়ে আনা)</small>' : '') + '</td></tr>'; }).join("");
  var inner = '<div class="doc">' + docHead('সংশোধনের রেকর্ড<b>' + bnd(list.length) + 'টি</b>' + dLabel(today())) +
    '<div class="tt">সংশোধনের রেকর্ড (অডিট লগ) — প্রতিটি যোগ, পরিবর্তন ও মুছে ফেলা</div>' +
    '<table class="tb"><tr><th>ক্রম</th><th>সময়</th><th>কে করেছেন</th><th>কাজ</th><th>বিস্তারিত (আগে → পরে)</th></tr>' + rows + '</table>' + foot() + '</div>';
  printDoc("সংশোধনের রেকর্ড", inner); pdfHint();
};
/* one message to every active member: it lands in each member's inbox and is sent as an app notification */
ACT.chAll = function(){
  var n = S.members.filter(function(m){ return m.status === "active" && m.email; }).length;
  if(!n){ toast("ইমেইলসহ কোনো সক্রিয় সদস্য নেই।"); return; }
  openM(mHead("fa-solid fa-bullhorn", "সকল সদস্যকে বার্তা", bnd(n) + " জন সক্রিয় সদস্যের ইনবক্সে যাবে · অ্যাপে নোটিফিকেশন যাবে") +
    '<div style="padding:18px"><textarea class="inp" id="chAllTx" maxlength="2000" placeholder="বার্তা লিখুন…" rows="6" style="width:100%;box-sizing:border-box;padding:12px;border-radius:12px;border:1px solid #d6dce8;font:inherit"></textarea>' +
    '<button class="bt bt-blue full" style="margin-top:12px" data-act="chAllGo" type="button"><i class="fa-solid fa-paper-plane"></i> সবাইকে পাঠান</button></div>');
};
ACT.chAllGo = function(D, btn){
  var t = String((($("chAllTx") || {}).value) || "").trim();
  if(!t){ toast("বার্তা লিখুন।"); return; }
  var L = S.members.filter(function(m){ return m.status === "active" && m.email; });
  if(!confirm(bnd(L.length) + " জন সদস্যকে এই বার্তা পাঠাবেন?")) return;
  if(btn) btn.disabled = true;
  var p = Promise.resolve();
  for(var i = 0; i < L.length; i += 400){ (function(ch){ p = p.then(function(){ var b = db.batch(); ch.forEach(function(m){ b.set(col("chat").doc(), {mid: m.id, memberEmail: lc(m.email), memberName: m.name || "", memberId: m.memberId || "", from: "admin", text: t, kind: "broadcast", at: TS(), t: Date.now(), byUid: S.user.uid, byName: myName(), readA: true, readM: false}); }); return b.commit(); }); })(L.slice(i, i + 400)); }
  p.then(function(){ closeM(); toast(bnd(L.length) + " জন সদস্যকে বার্তা পাঠানো হয়েছে।"); }).catch(function(e){ if(btn) btn.disabled = false; ERR(e); });
};
/* status of the automatic Google Drive backup (written by the Apps Script after every backup) */
function bkAutoStatus(){
  if(S.bkAuto === undefined && !S.bkAutoBusy){ S.bkAutoBusy = true; col("meta").doc("backup").get().then(function(d){ S.bkAuto = d.exists ? d.data() : null; }, function(){ S.bkAuto = null; }).then(function(){ S.bkAutoBusy = false; if(S.view === "backup") render(true); }); }
  if(S.bkAuto === undefined) return '<p class="mu">স্বয়ংক্রিয় ব্যাকআপের অবস্থা দেখা হচ্ছে…</p>';
  var a = S.bkAuto, d = a && a.at && a.at.toDate ? a.at.toDate() : null;
  if(!d) return '<div class="bk-last warn"><i class="fa-solid fa-triangle-exclamation"></i> প্রতিদিনের স্বয়ংক্রিয় ব্যাকআপ এখনো চালু হয়নি — নিচের Apps Script কোডটি একবার বসিয়ে <b>setupMonthlyBackup</b> চালান (আগে বসানো থাকলেও নতুন কোড দিয়ে বদলে দিন)।</div>';
  var days = Math.floor((Date.now() - d.getTime()) / 864e5), p = function(n){ return ("0" + n).slice(-2); };
  return '<div class="bk-last ' + (days > 2 ? 'warn' : 'ok') + '"><i class="fa-regular fa-clock"></i> সর্বশেষ স্বয়ংক্রিয় ব্যাকআপ: <b>' + dLabel(d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate())) + '</b> (' + (days ? num(days) + ' দিন আগে' : 'আজ') + ') · ' + num(+a.records || 0) + 'টি রেকর্ড' + (a.url ? ' · <a href="' + esc(a.url) + '" rel="noopener" target="_blank">Google Drive-এ দেখুন</a>' : '') + (days > 2 ? ' — ২ দিনের বেশি ব্যাকআপ হয়নি, Apps Script দেখুন।' : '') + '</div>';
}

ACT.sbopen = function(){ $("app").classList.add("sbo"); };
ACT.sbclose = function(){ $("app").classList.remove("sbo"); };
ACT.grp = function(D){ S.open[D.g] = S.open[D.g] === false; render(); };
ACT.theme = function(){ S.dark = !S.dark; ls("kh-dark", S.dark ? "1" : "0"); document.body.classList.toggle("dark", S.dark); try{ if(window.khBars) window.khBars(S.dark); }catch(_){} render(true); };
ACT.refresh = function(){ reconnect(true); };
/* read the login profile; a network hiccup retries instead of wrongly falling back to "member" */
function getProfile(uid, tries){
  tries = tries || 0;
  return db.collection("users").doc(uid).get().then(function(d){ return {ok: true, data: d.exists ? d.data() : null}; }, function(e){
    if(e && e.code === "permission-denied") return {ok: true, data: null};
    if(tries >= 6) return {ok: false, data: null};
    return new Promise(function(r){ setTimeout(r, 700 + tries * 900); }).then(function(){ return getProfile(uid, tries + 1); });
  });
}
function reconnect(msg){
  if(!S.user) return;
  var v = S.view, p = S.param;
  getProfile(S.user.uid).then(function(r){ if(r.ok) S.profile = r.data; }).then(function(){
    S.unsub.forEach(function(f){ try{ f(); }catch(_){} }); S.unsub = []; S.errs = {}; S.ready = {}; S.started = false; S.lastPub = null; S.slowT0 = Date.now();
    S.role = S.profile && S.profile.role === "admin" ? "admin" : "member";
    startApp(); S.view = v; S.param = p; render(true);
    if(msg) toast("Firebase-এর সাথে আবার সংযোগ করা হয়েছে।");
  });
}
ACT.site = function(){ leaveApp(); };
ACT.logout = function(){ if(!confirm("লগআউট করবেন?")) return; ss("kh-in", null); sessForget(); pushForget().then(devForget).then(function(){ return auth.signOut(); }).then(function(){ toast("লগআউট হয়েছে।"); }); };
ACT.gclear = function(){ var q = $("gq"); if(q.value === "" ) document.body.classList.remove("srch-on"); q.value = ""; gsearch(); };
ACT.tab = function(D){ S[D.k] = D.val; render(); };
ACT.open = function(D){ go("member", D.id); };
ACT.fMember = function(D){ fMember(null, D.u); };
ACT.eMember = function(D){ fMember(D.id); };
ACT.ucMenu = function(){ var m = $("ucm"); if(m) m.classList.toggle("on"); };
ACT.ucPhoto = function(){ var i = $("ucFile"); if(i) i.click(); };
ACT.ucPhotoDel = function(){ if(!confirm("প্রোফাইল ছবি মুছে ফেলবেন?")) return; col("users").doc(S.user.uid).update({photo: ""}).then(function(){ if(S.profile) S.profile.photo = ""; render(true); toast("ছবি মুছে ফেলা হয়েছে।"); }).catch(ERR); };
ACT.galA = function(D){ S.galA = D.a; render(); };
ACT.galOpen = function(D){ openLB(D.id, S.galA); };
ACT.dGal = function(D){ if(!confirm("ছবিটি গ্যালারি থেকে মুছে ফেলবেন?")) return; var b = db.batch(); b.delete(col("gallery").doc(D.id)); b.delete(col("galleryFull").doc(D.id)); b.commit().then(function(){ toast("ছবি মুছে ফেলা হয়েছে।"); }).catch(ERR); };
ACT.fDetail = function(D){ fDetail(D.id); };
ACT.fWithdraw = function(D){ fWithdraw(D.m); };
ACT.rWd = function(D){ rWd(D.id); };
ACT.dWd = function(D){ del("withdrawals", D.id, "এই উত্তোলন রসিদ মুছে ফেলবেন?"); };
ACT.pfTab = function(D){ S.pft = D.t; render(); };
ACT.pfPrint = pfPrintTab;
ACT.pfPdf = function(){ pfPrintTab(); toast("প্রিন্ট উইন্ডোতে Destination: ‘Save as PDF’ বেছে নিন।"); };
ACT.pfExcel = function(){ var P = S.pfCache; if(P) csv(P.m.memberId + "-" + (S.pft || "statement") + ".csv", P.T.csv); };
ACT.pfForm = function(D){ pMemberForm(D.id); };
ACT.bdPhoto = function(D){ var i = $("bdFile"); if(i){ i.setAttribute("data-id", D.id); i.click(); } };
ACT.pfPhoto = function(){ var i = $("pfFile"); if(i) i.click(); };
ACT.mPrint = memPrint; ACT.mPdf = function(){ memPrint(); toast("প্রিন্ট উইন্ডোতে Destination: ‘Save as PDF’ বেছে নিন।"); };
ACT.phClear = function(D, a){ var f = a.closest("form"); f.elements.photo.value = ""; f.elements.photoFile.value = ""; $("phPrev").innerHTML = '<i class="fa-regular fa-user"></i>'; a.remove(); };
ACT.fDeposit = function(D){ if(!S.members.some(function(m){ return m.status === "active"; })){ toast("আগে সদস্য যুক্ত করুন।"); return; } fDeposit(D.m, D.ym, D.t); };
ACT.fLoan = function(D){ S.applyM = D.m || null; go("apply"); };
ACT.fRepay = function(D){ fRepay(D.l); };
ACT.fExpense = fExpense; ACT.fInvest = fInvest; ACT.fNotice = fNotice; ACT.fLink = fLink;
ACT.fBoard = function(D){ fBoard(D.id); };
ACT.cInv = function(D){ fCloseInv(D.id); };
ACT.rDep = function(D){ rDep(D.id); };
ACT.rLoan = function(D){ rLoan(D.id); };
ACT.rRep = function(D){ rRep(D.id); };
ACT.rExp = function(D){ rExp(D.id); };
ACT.pApp = function(D){ var l = findIn(S.loans, D.id); if(l) printDoc("আবেদন ফর্ম", appFormHTML(l, memById(l.memberRef))); };
ACT.pBlank = function(){ printDoc("আবেদন ফর্ম", appFormHTML(null, null)); };
ACT.pStatement = function(D){ pStatement(D.id); };
ACT.bStmt = function(D){ bankStatement(D.id); };
/* =================== LOG OUT FROM ALL DEVICES ===================
   users/{uid}.sessV is a session version. Each device remembers the version it signed in with;
   when the version goes up (button below, or an admin forces it) every device signs itself out. */
function sessKey(){ return "kh-sv-" + (S.user ? S.user.uid : ""); }
function sessForget(){ try{ localStorage.removeItem(sessKey()); }catch(_){} }
function sessCheck(d){
  if(!S.user) return false;
  var sv = +(d.exists && d.data().sessV) || 0, mine = ls(sessKey());
  if(S.freshLogin || mine === null || mine === undefined || mine === ""){ S.freshLogin = false; ls(sessKey(), String(sv)); return false; }
  if(sv > (+mine || 0)){
    sessForget(); ss("kh-in", null); S.forcedOut = true;
    devForget().then(function(){ return auth.signOut(); }).then(function(){ toast(T("নিরাপত্তার জন্য এই ডিভাইস থেকে লগআউট করা হয়েছে। আবার লগইন করুন।", "You were signed out on this device for security. Please sign in again.")); });
    return true;
  }
  return false;
}
ACT.logoutAll = function(){
  if(!S.user) return;
  if(!confirm("আপনার অ্যাকাউন্ট যত ফোন, কম্পিউটার ও অ্যাপে লগইন আছে — এই ডিভাইসসহ সব জায়গা থেকে লগআউট হবে। আবার ঢুকতে ইমেইল ও পাসওয়ার্ড লাগবে।\n\nচালিয়ে যাবেন?")) return;
  devAll(S.user.uid).forEach(function(d){ if(d.id !== devDocId()) col("devices").doc(d.id).delete().catch(function(){}); });
  col("users").doc(S.user.uid).update({sessV: Date.now()}).then(function(){ toast("সব ডিভাইস থেকে লগআউট করা হচ্ছে…"); })
    .catch(function(e){ toast("করা যায়নি: " + ((e && e.message) || e)); });
};
ACT.forceOut = function(D){
  var u = findIn(S.users || [], D.id); if(!u) return;
  if(!confirm((u.name || u.email) + " — এই অ্যাকাউন্ট সব ডিভাইস থেকে লগআউট করাবেন? (হারানো ফোন বা সন্দেহজনক লগইনের ক্ষেত্রে)")) return;
  devAll(u.id).forEach(function(d){ col("devices").doc(d.id).delete().catch(function(){}); });
  col("users").doc(u.id).update({sessV: Date.now(), sessBy: myName()}).then(function(){ toast((u.name || u.email) + " — সব ডিভাইস থেকে লগআউট করানো হয়েছে।"); })
    .catch(function(e){ toast("করা যায়নি: " + ((e && e.message) || e)); });
};
function sessPanel(){
  var me = S.user && S.user.uid, L = (S.users || []).slice().sort(function(a, b){ return (b.role === "admin") - (a.role === "admin") || String(a.name || a.email).localeCompare(String(b.name || b.email)); });
  return panel("নিরাপত্তা — ডিভাইস ও লগইন", "fa-solid fa-shield-halved", '<div class="pn-b"><p class="mu" style="margin:0 0 12px">ফোন হারালে বা অন্য কেউ আপনার অ্যাকাউন্টে ঢুকেছে মনে হলে সব ডিভাইস থেকে লগআউট করে দিন, তারপর পাসওয়ার্ড বদলে নিন। চালু থাকা ডিভাইস সাথে সাথে, বন্ধ বা অফলাইন ডিভাইস পরের বার খুললেই লগআউট হবে।</p>' +
    '<button class="bt bt-outr" data-act="logoutAll" type="button"><i class="fa-solid fa-mobile-screen-button"></i> আমার অ্যাকাউন্ট সব ডিভাইস থেকে লগআউট</button></div>' +
    table(["নাম","ইমেইল","ভূমিকা","শেষবার সব-ডিভাইস লগআউট",""], L.map(function(u){
      return '<tr><td><b>' + esc(u.name || "—") + '</b>' + (u.id === me ? ' <small class="mu">(আপনি)</small>' : '') + '</td><td>' + esc(u.email || "—") + '</td><td>' + (u.role === "admin" ? '<span class="st blue">এডমিন</span>' : '<span class="st">সদস্য</span>') + '</td><td>' + (u.sessV ? dLabel(new Date(u.sessV).toISOString().slice(0, 10)) + (u.sessBy ? ' <small class="mu">(' + esc(u.sessBy) + ')</small>' : '') : '<span class="mu">—</span>') + '</td><td>' +
        (u.id === me ? '' : '<button class="bt bt-ghost bt-sm" data-act="forceOut" data-id="' + u.id + '" type="button"><i class="fa-solid fa-right-from-bracket"></i> লগআউট করান</button>') + '</td></tr>';
    }), "কোনো লগইন অ্যাকাউন্ট নেই"));
}

/* =================== BANK ACCOUNTS (একাধিক ব্যাংক / মোবাইল ব্যাংকিং হিসাব) ===================
   Deposit to bank / withdraw from bank / bank-to-bank move only change WHERE the money sits (the fund total stays).
   Bank profit adds to the fund, bank charges reduce it — both show in reports and the ledger. */
var BK_KIND = {dep: "ব্যাংকে জমা", wd: "ব্যাংক থেকে উত্তোলন", move: "হিসাব থেকে হিসাবে", profit: "ব্যাংক লাভ", charge: "ব্যাংক চার্জ / শুল্ক"};
function isBankKey(k){ return k === CASH_BANK || String(k || "").indexOf("acc:") === 0; }
function bankAcc(k){ var id = String(k || "").replace(/^acc:/, ""); return findIn(S.bankAccs || [], id); }
function bankName(k){ var b = bankAcc(k); return b ? (b.name || b.bank || "ব্যাংক হিসাব") : (k === CASH_BANK ? "ব্যাংক (পুরোনো এন্ট্রি)" : "মুছে ফেলা ব্যাংক হিসাব"); }
function bankSum(kind){ return sum((S.bankTx || []).filter(function(x){ return x.kind === kind; })); }
function maskNo(n){ n = String(n || "").replace(/\s+/g, ""); return n.length > 4 ? "••••" + n.slice(-4) : n; }
function bankRows(){ return cashBook().rows.filter(function(x){ return isBankKey(x.k); }); }
function bankTotal(){ return sum(bankRows(), function(x){ return x.bal; }); }
function bankBal(k){ var r = null; cashBook().rows.forEach(function(x){ if(x.k === k) r = x; }); return r ? r.bal : 0; }
function handOpts(sel){ return cashBook().rows.filter(function(x){ return !isBankKey(x.k); }).map(function(x){ return '<option value="' + esc(x.k) + '"' + (x.k === sel ? ' selected="selected"' : '') + '>' + esc(x.name) + ' — ' + tk(x.bal) + '</option>'; }).join(""); }
function accOpts(sel, skip){ return (S.bankAccs || []).filter(function(b){ return b.active !== false && "acc:" + b.id !== skip; }).map(function(b){ var k = "acc:" + b.id; return '<option value="' + k + '"' + (k === sel ? ' selected="selected"' : '') + '>' + esc(b.name) + (b.accNo ? ' (' + esc(maskNo(b.accNo)) + ')' : '') + ' — ' + tk(bankBal(k)) + '</option>'; }).join(""); }
/* one list of every movement that touches a bank account (bankTx + old hand-overs to/from a bank) */
function bankLines(k){
  var L = [];
  (S.bankTx || []).forEach(function(t){
    var a = +t.amount || 0;
    if(t.kind === "move"){ L.push({x: t, k: t.acc, date: t.date, inn: 0, out: a, t: "স্থানান্তর → " + bankName(t.to)}); L.push({x: t, k: t.to, date: t.date, inn: a, out: 0, t: "স্থানান্তর ← " + bankName(t.acc)}); return; }
    var inn = t.kind === "dep" || t.kind === "profit";
    L.push({x: t, k: t.acc, date: t.date, inn: inn ? a : 0, out: inn ? 0 : a, t: BK_KIND[t.kind] + (t.kind === "dep" ? " — " + cashName(t.from) : t.kind === "wd" ? " — " + cashName(t.to) : "")});
  });
  (S.transfers || []).forEach(function(t){ var a = +t.amount || 0;
    if(isBankKey(t.to)) L.push({tr: t, k: t.to, date: t.date, inn: a, out: 0, t: "হস্তান্তর — " + (t.fromName || cashName(t.from))});
    if(isBankKey(t.from)) L.push({tr: t, k: t.from, date: t.date, inn: 0, out: a, t: "হস্তান্তর — " + (t.toName || cashName(t.to))}); });
  if(k) L = L.filter(function(l){ return l.k === k; });
  L.sort(function(a, b){ return String(a.date || "").localeCompare(String(b.date || "")) || (((a.x || a.tr).createdAt || {}).seconds || 0) - (((b.x || b.tr).createdAt || {}).seconds || 0); });
  var bal = 0; L.forEach(function(l){ bal += l.inn - l.out; l.bal = bal; });
  return L;
}
VIEWS.bank = function(){
  var accs = S.bankAccs || [], sel = S.bankSel || "", T = totals(), bt = bankTotal(), L = bankLines(sel);
  var dIn = sum(L.filter(function(l){ return l.x ? l.x.kind === "dep" || (l.x.kind === "move" && l.inn) : l.inn; }), function(l){ return l.inn; });
  var dOut = sum(L.filter(function(l){ return l.x ? l.x.kind === "wd" || (l.x.kind === "move" && l.out) : l.out; }), function(l){ return l.out; });
  var h = '<div class="vh"><div class="vh-r"><label class="lb">হিসাব</label><select class="sel" data-bind="bankSel"><option value="">সব ব্যাংক হিসাব</option>' + accs.map(function(b){ var k = "acc:" + b.id; return '<option value="' + k + '"' + (k === sel ? ' selected="selected"' : '') + '>' + esc(b.name) + '</option>'; }).join("") + ((S.transfers || []).some(function(t){ return t.to === CASH_BANK || t.from === CASH_BANK; }) ? '<option value="' + CASH_BANK + '"' + (sel === CASH_BANK ? ' selected="selected"' : '') + '>ব্যাংক (পুরোনো এন্ট্রি)</option>' : '') + '</select></div>' +
    '<div class="vh-r bk-acts"><button class="bt bt-green" data-act="fBank" data-k="dep" type="button"><i class="fa-solid fa-arrow-right-to-bracket"></i> ব্যাংকে জমা</button><button class="bt bt-orange" data-act="fBank" data-k="wd" type="button"><i class="fa-solid fa-arrow-right-from-bracket"></i> উত্তোলন</button><button class="bt bt-teal" data-act="fBank" data-k="profit" type="button"><i class="fa-solid fa-hand-holding-dollar"></i> ব্যাংক লাভ</button><button class="bt bt-outr" data-act="fBank" data-k="charge" type="button"><i class="fa-solid fa-scissors"></i> চার্জ / শুল্ক</button><button class="bt bt-out" data-act="fBank" data-k="move" type="button"><i class="fa-solid fa-right-left"></i> হিসাব থেকে হিসাবে</button><button class="bt bt-purple" data-act="fBankAcc" type="button"><i class="fa-solid fa-plus"></i> নতুন ব্যাংক হিসাব</button></div></div>';
  h += '<div class="kg">' +
    kpi({c:"green", l:"মোট ব্যাংকে জমা", v:tk(dIn), i:"fa-solid fa-arrow-right-to-bracket", f1: sel ? esc(bankName(sel)) : "সব হিসাব", f2:"", go:false}) +
    kpi({c:"orange", l:"মোট ব্যাংক থেকে উত্তোলন", v:tk(dOut), i:"fa-solid fa-arrow-right-from-bracket", f1: sel ? esc(bankName(sel)) : "সব হিসাব", f2:"", go:false}) +
    kpi({c:"blue", l:"এখন ব্যাংকে আছে", v:tk(sel ? bankBal(sel) : bt), i:"fa-solid fa-building-columns", f1:"লাভ: " + tk(sum(L.filter(function(l){ return l.x && l.x.kind === "profit"; }), function(l){ return l.inn; })), f2:"চার্জ: " + tk(sum(L.filter(function(l){ return l.x && l.x.kind === "charge"; }), function(l){ return l.out; })), go:false}) +
    kpi({c:"violet", l:"হাতে নগদ (কোষাধ্যক্ষদের কাছে)", v:tk(T.bal - bt), i:"fa-solid fa-hand-holding-dollar", f1:"মোট তহবিল: " + tk(T.bal), f2:"ব্যাংকে: " + tk(bt), go:"act:cashBk"}) + '</div>';
  if(!accs.length) h += '<div class="pn"><div class="emp" style="padding:26px"><i class="fa-solid fa-building-columns" style="font-size:26px;color:#8b74f2"></i><br/><br/>এখনো কোনো ব্যাংক হিসাব যোগ করা হয়নি।<br/><button class="bt bt-purple" data-act="fBankAcc" style="margin-top:12px" type="button"><i class="fa-solid fa-plus"></i> প্রথম ব্যাংক হিসাব যোগ করুন</button></div></div>';
  else h += '<div class="bk-g">' + accs.map(function(b){
    var k = "acc:" + b.id, bal = bankBal(k), sb = b.stmtBal, has = sb !== undefined && sb !== null && sb !== "", diff = has ? Math.round(+sb - bal) : 0;
    return '<div class="bk-c' + (b.active === false ? ' off' : '') + (k === sel ? ' on' : '') + '"><div class="bk-h"><span class="bk-i"><i class="fa-solid ' + (b.type === "mobile" ? "fa-mobile-screen-button" : "fa-building-columns") + '"></i></span><div><b>' + esc(b.name) + '</b><small>' + esc([b.bank, b.branch].filter(Boolean).join(" · ")) + (b.accNo ? ' · হিসাব নং ' + esc(maskNo(b.accNo)) : '') + '</small></div>' +
      '<button class="ib sm" data-act="fBankAcc" data-id="' + b.id + '" title="সম্পাদনা" type="button"><i class="fa-regular fa-pen-to-square"></i></button></div>' +
      '<div class="bk-b"><span>সাইটের হিসাবে ব্যালেন্স</span><strong>' + tk(bal) + '</strong></div>' +
      '<div class="bk-r ' + (!has ? 'n' : diff === 0 ? 'ok' : 'bad') + '">' + (!has ? '<i class="fa-regular fa-circle-question"></i> ব্যাংকের স্টেটমেন্টের সাথে এখনো মেলানো হয়নি' : diff === 0 ? '<i class="fa-solid fa-circle-check"></i> ব্যাংকের স্টেটমেন্টের সাথে মিলেছে (' + tk(sb) + (b.stmtDate ? ', ' + dLabel(b.stmtDate) : '') + ')' : '<i class="fa-solid fa-triangle-exclamation"></i> ব্যাংকে ' + tk(sb) + (b.stmtDate ? ' (' + dLabel(b.stmtDate) + ')' : '') + ' — পার্থক্য ' + tk(Math.abs(diff)) + (diff > 0 ? ' (ব্যাংকে বেশি — লাভ/জমা এন্ট্রি বাকি?)' : ' (ব্যাংকে কম — চার্জ/উত্তোলন এন্ট্রি বাকি?)')) + '</div>' +
      '<div class="bk-f"><button class="bt bt-ghost bt-sm" data-act="fBankRec" data-id="' + b.id + '" type="button"><i class="fa-solid fa-scale-balanced"></i> ব্যাংকের সাথে মেলান</button><button class="bt bt-ghost bt-sm" data-act="bankPick" data-k="' + k + '" type="button"><i class="fa-solid fa-list"></i> খাতা দেখুন</button></div></div>';
  }).join("") + '</div>';
  var rows = L.slice().reverse().map(function(l){
    var o = l.x || l.tr, isTr = !l.x;
    return '<tr><td>' + dLabel(l.date) + '</td><td>' + esc(o.no || "—") + '</td>' + (sel ? '' : '<td>' + esc(bankName(l.k)) + '</td>') + '<td><b>' + esc(l.t) + '</b>' + (o.ref ? '<br/><small class="mu">স্লিপ/চেক: ' + esc(o.ref) + '</small>' : '') + (o.note ? '<br/><small class="mu">' + esc(o.note) + '</small>' : '') + '</td><td class="am g">' + (l.inn ? tk(l.inn) : '—') + '</td><td class="am r">' + (l.out ? tk(l.out) : '—') + '</td>' + (sel ? '<td class="am"><b>' + tk(l.bal) + '</b></td>' : '') + '<td><small class="mu">' + esc(o.byName || "") + '</small></td><td>' + (isTr ? '<small class="mu" title="টাকা হস্তান্তর থেকে">হস্তান্তর</small>' : '<button class="ib sm" data-act="dBankTx" data-id="' + o.id + '" title="মুছুন" type="button"><i class="fa-regular fa-trash-can"></i></button>') + '</td></tr>';
  });
  h += panel((sel ? esc(bankName(sel)) + " — " : "") + "ব্যাংক খাতা", "fa-solid fa-book", table(["তারিখ","নং"].concat(sel ? [] : ["হিসাব"]).concat(["বিবরণ","জমা (+)","উত্তোলন (−)"]).concat(sel ? ["অবশিষ্ট"] : []).concat(["এন্ট্রি দিয়েছেন",""]), rows, "এখনো কোনো ব্যাংক লেনদেন নেই"),
    '<button class="bt bt-ghost bt-sm" data-act="bankPrint" type="button"><i class="fa-solid fa-print"></i> প্রিন্ট / PDF</button>');
  return h;
};
function fBankAcc(D){
  var b = D && D.id ? findIn(S.bankAccs || [], D.id) : null; b = b || {};
  openM('<form data-form="bankAcc"' + (b.id ? ' data-id="' + b.id + '"' : '') + '>' + mHead("fa-solid fa-building-columns", b.id ? "ব্যাংক হিসাব সম্পাদনা" : "নতুন ব্যাংক হিসাব", "ইসলামী ব্যাংক, অন্য ব্যাংক বা বিকাশ/নগদ — প্রতিটি আলাদা হিসাব হিসেবে যোগ করুন") + '<div class="frm">' +
    fx("name", "হিসাবের নাম (যেমন: ইসলামী ব্যাংক — সঞ্চয়ী) *", b.name, "text", 'maxlength="80" required="required"') +
    fsel("type", "ধরন", '<option value="bank"' + (b.type !== "mobile" ? ' selected="selected"' : '') + '>ব্যাংক হিসাব</option><option value="mobile"' + (b.type === "mobile" ? ' selected="selected"' : '') + '>মোবাইল ব্যাংকিং (বিকাশ/নগদ/রকেট)</option>') +
    fx("bank", "ব্যাংক / প্রতিষ্ঠানের নাম", b.bank || "", "text", 'maxlength="80"') + fx("branch", "শাখা", b.branch || "", "text", 'maxlength="80"') +
    fx("accNo", "হিসাব নম্বর (শুধু এডমিন দেখবেন)", b.accNo || "", "text", 'maxlength="40"') +
    fsel("active", "অবস্থা", '<option value="1"' + (b.active !== false ? ' selected="selected"' : '') + '>চালু</option><option value="0"' + (b.active === false ? ' selected="selected"' : '') + '>বন্ধ (নতুন এন্ট্রিতে দেখাবে না)</option>') +
    fta("note", "মন্তব্য", b.note || "", 'maxlength="300"') + '</div>' +
    (b.id ? '<div class="bk-del"><button class="bt bt-outr bt-sm" data-act="dBankAcc" data-id="' + b.id + '" type="button"><i class="fa-regular fa-trash-can"></i> এই হিসাব মুছুন</button><small class="mu">শুধু লেনদেনহীন হিসাব মোছা যায়</small></div>' : '') +
    mFoot(b.id ? "সংরক্ষণ" : "হিসাব যোগ করুন", "bt-purple") + '</form>', "lg");
}
FORM.bankAcc = function(f){
  var v = vals(f), id = f.getAttribute("data-id");
  if(!String(v.name || "").trim()){ toast("হিসাবের নাম দিন।"); return; }
  var d = {name: v.name.trim(), type: v.type === "mobile" ? "mobile" : "bank", bank: (v.bank || "").trim(), branch: (v.branch || "").trim(), accNo: (v.accNo || "").trim(), active: v.active !== "0", note: (v.note || "").trim(), updatedAt: TS()};
  var p = id ? col("bankAccounts").doc(id).update(d) : col("bankAccounts").add(Object.assign(d, {createdAt: TS(), by: S.user.uid, byName: myName()}));
  return p.then(function(){ closeM(); toast(id ? "ব্যাংক হিসাব হালনাগাদ হয়েছে।" : "নতুন ব্যাংক হিসাব যোগ হয়েছে।"); });
};
function fBank(D){
  var k = (D && D.k) || "dep", me = S.user && S.user.uid, sel = S.bankSel && String(S.bankSel).indexOf("acc:") === 0 ? S.bankSel : "";
  if(!sel){ var fa = (S.bankAccs || []).filter(function(b){ return b.active !== false; })[0]; if(fa) sel = "acc:" + fa.id; }
  if(!(S.bankAccs || []).filter(function(b){ return b.active !== false; }).length){ toast("আগে একটি ব্যাংক হিসাব যোগ করুন।"); fBankAcc(); return; }
  if(k === "move" && (S.bankAccs || []).filter(function(b){ return b.active !== false; }).length < 2){ toast("হিসাব থেকে হিসাবে নিতে কমপক্ষে দুটি চালু ব্যাংক হিসাব লাগবে।"); return; }
  var ic = {dep: "fa-arrow-right-to-bracket", wd: "fa-arrow-right-from-bracket", move: "fa-right-left", profit: "fa-hand-holding-dollar", charge: "fa-scissors"}[k];
  var sub = {dep: "কোষাধ্যক্ষের হাত থেকে ব্যাংকে — মোট তহবিল বদলায় না", wd: "ব্যাংক থেকে কোষাধ্যক্ষের হাতে — মোট তহবিল বদলায় না", move: "এক ব্যাংক/মোবাইল হিসাব থেকে অন্যটিতে — মোট তহবিল বদলায় না", profit: "ব্যাংক যে মুনাফা/লাভ জমা করেছে — তহবিলে যোগ হবে", charge: "আবগারি শুল্ক, সার্ভিস চার্জ, SMS চার্জ ইত্যাদি — তহবিল থেকে কমবে"}[k];
  var refL = {dep: "জমা স্লিপ নম্বর", wd: "চেক / উত্তোলন স্লিপ নম্বর", move: "রেফারেন্স / TrxID", profit: "রেফারেন্স (ঐচ্ছিক)", charge: "রেফারেন্স (ঐচ্ছিক)"}[k];
  openM('<form data-form="bankTx" data-k="' + k + '">' + mHead("fa-solid " + ic, BK_KIND[k], sub) + '<div class="frm">' +
    fsel("acc", k === "move" ? "কোন হিসাব থেকে *" : "ব্যাংক হিসাব *", accOpts(sel)) +
    (k === "dep" ? fsel("from", "কার হাত থেকে জমা হল *", handOpts(me)) : "") +
    (k === "wd" ? fsel("to", "কে তুললেন / কার হাতে গেল *", handOpts(me)) : "") +
    (k === "move" ? fsel("to", "কোন হিসাবে *", accOpts("", sel)) : "") +
    (k === "charge" ? fsel("cat", "চার্জের ধরন", opts(["আবগারি শুল্ক", "বার্ষিক সার্ভিস চার্জ", "SMS / কার্ড চার্জ", "লেনদেন ফি", "অন্যান্য চার্জ"])) : "") +
    fx("amount", "পরিমাণ (৳) *", "", "number", 'min="0.01" step="0.01" required="required"') + fx("date", "তারিখ *", today(), "date", 'required="required"') +
    fx("ref", refL, "", "text", 'maxlength="60"') + fx("note", "মন্তব্য", "", "text", 'maxlength="200"') + '</div>' +
    mFoot("সংরক্ষণ", k === "charge" ? "bt-red" : "bt-purple") + '</form>', "lg");
}
FORM.bankTx = function(f){
  var k = f.getAttribute("data-k"), v = vals(f), a = Math.round((+v.amount || 0) * 100) / 100;
  if(!BK_KIND[k]){ return; }
  if(!(a > 0)){ toast("পরিমাণ সঠিক নয়।"); return; }
  if(!v.acc){ toast("ব্যাংক হিসাব বেছে নিন।"); return; }
  if(k === "dep" && !v.from){ toast("কার হাত থেকে জমা হল বেছে নিন।"); return; }
  if((k === "wd" || k === "move") && !v.to){ toast(k === "wd" ? "কার হাতে গেল বেছে নিন।" : "কোন হিসাবে যাবে বেছে নিন।"); return; }
  if(k === "move" && v.to === v.acc){ toast("একই হিসাবে স্থানান্তর করা যায় না।"); return; }
  var have = bankBal(v.acc);
  if((k === "wd" || k === "move" || k === "charge") && a > have && !confirm(bankName(v.acc) + "-এ সাইটের হিসাবে আছে " + tk(have) + "। তার চেয়ে বেশি (" + tk(a) + ") লিখবেন?")) return;
  if(k === "dep"){ var hb = bankBal(v.from); if(a > hb && !confirm(cashName(v.from) + "-এর হাতে আছে " + tk(hb) + "। তার চেয়ে বেশি (" + tk(a) + ") ব্যাংকে জমা লিখবেন?")) return; }
  var d = {kind: k, acc: v.acc, accName: bankName(v.acc), amount: a, date: v.date || today(), ref: (v.ref || "").trim(), note: ((k === "charge" && v.cat ? v.cat + (v.note ? " — " : "") : "") + (v.note || "")).trim(), by: S.user.uid, byName: myName(), createdAt: TS()};
  if(k === "dep"){ d.from = v.from; d.fromName = cashName(v.from); }
  if(k === "wd"){ d.to = v.to; d.toName = cashName(v.to); }
  if(k === "move"){ d.to = v.to; d.toName = bankName(v.to); }
  var ref = col("bankTx").doc();
  return seqTx("bk", 1, function(tx, n){ d.no = rno("BK", n); tx.set(ref, d); })
    .then(function(){ closeM(); toast(BK_KIND[k] + " সংরক্ষিত: " + tk(a)); });
};
function fBankRec(D){
  var b = findIn(S.bankAccs || [], D.id); if(!b) return; var k = "acc:" + b.id;
  openM('<form data-form="bankRec" data-id="' + b.id + '">' + mHead("fa-solid fa-scale-balanced", "ব্যাংকের সাথে মেলান — " + esc(b.name), "ব্যাংকের স্টেটমেন্ট / অ্যাপে যে ব্যালেন্স দেখাচ্ছে তা লিখুন") + '<div class="frm">' +
    '<div class="f full"><div class="calcb sm"><div><span>সাইটের হিসাবে ব্যালেন্স</span><b>' + tk(bankBal(k)) + '</b></div></div></div>' +
    fx("stmtBal", "ব্যাংকের স্টেটমেন্টে ব্যালেন্স (৳) *", b.stmtBal == null ? "" : b.stmtBal, "number", 'step="0.01" required="required"') + fx("stmtDate", "স্টেটমেন্টের তারিখ", b.stmtDate || today(), "date") + '</div>' + mFoot("সংরক্ষণ", "bt-purple") + '</form>');
}
FORM.bankRec = function(f){
  var v = vals(f), id = f.getAttribute("data-id"); if(v.stmtBal === "" || isNaN(+v.stmtBal)){ toast("ব্যালেন্স লিখুন।"); return; }
  return col("bankAccounts").doc(id).update({stmtBal: Math.round(+v.stmtBal * 100) / 100, stmtDate: v.stmtDate || today(), stmtBy: myName(), updatedAt: TS()}).then(function(){
    closeM(); var b = findIn(S.bankAccs || [], id), diff = Math.round(+v.stmtBal - bankBal("acc:" + id));
    toast(diff === 0 ? "মিলেছে — সাইট ও ব্যাংকের ব্যালেন্স এক।" : "পার্থক্য " + tk(Math.abs(diff)) + " — বাকি এন্ট্রি খুঁজে দেখুন।");
  });
};
function bankPrint(){
  var sel = S.bankSel || "", L = bankLines(sel), B = sel ? bankAcc(sel) : null;
  var body = '<div class="doc">' + docHead("প্রিন্টের তারিখ: " + dLabel(today())) + '<h2 class="tt">' + esc(sel ? bankName(sel) : "সকল ব্যাংক হিসাব") + ' — ব্যাংক খাতা</h2>' +
    (B ? '<p style="text-align:center;margin:-6px 0 10px">' + esc([B.bank, B.branch].filter(Boolean).join(", ")) + (B.accNo ? ' · হিসাব নং ' + esc(maskNo(B.accNo)) : '') + '</p>' : '') +
    '<table class="t"><thead><tr><th>তারিখ</th><th>নং</th>' + (sel ? '' : '<th>হিসাব</th>') + '<th>বিবরণ</th><th>জমা</th><th>উত্তোলন</th>' + (sel ? '<th>অবশিষ্ট</th>' : '') + '</tr></thead><tbody>' +
    L.map(function(l){ var o = l.x || l.tr; return '<tr><td>' + dLabel(l.date) + '</td><td>' + esc(o.no || "") + '</td>' + (sel ? '' : '<td>' + esc(bankName(l.k)) + '</td>') + '<td>' + esc(l.t) + (o.ref ? ' (' + esc(o.ref) + ')' : '') + '</td><td class="r">' + (l.inn ? tk(l.inn) : '') + '</td><td class="r">' + (l.out ? tk(l.out) : '') + '</td>' + (sel ? '<td class="r">' + tk(l.bal) + '</td>' : '') + '</tr>'; }).join("") +
    '</tbody><tfoot><tr><th colspan="' + (sel ? 3 : 4) + '">মোট</th><th class="r">' + tk(sum(L, function(l){ return l.inn; })) + '</th><th class="r">' + tk(sum(L, function(l){ return l.out; })) + '</th>' + (sel ? '<th class="r">' + tk(bankBal(sel)) + '</th>' : '') + '</tr></tfoot></table>' +
    '<div class="sg"><div>কোষাধ্যক্ষ</div><div>সাধারণ সম্পাদক</div><div>সভাপতি</div></div></div>';
  printDoc("ব্যাংক খাতা", body);
}
ACT.fBank = fBank;
ACT.fBankAcc = fBankAcc;
ACT.fBankRec = fBankRec;
ACT.bankPrint = bankPrint;
ACT.bankPick = function(D){ S.bankSel = D.k; render(true); var p = document.querySelector(".bk-g"); if(p) p.scrollIntoView({behavior: "smooth", block: "start"}); };
ACT.dBankTx = function(D){ del("bankTx", D.id, "এই ব্যাংক লেনদেনটি মুছে ফেলবেন?"); };
ACT.dBankAcc = function(D){
  var k = "acc:" + D.id;
  if(bankLines(k).length){ toast("এই হিসাবে লেনদেন আছে — মোছা যাবে না। চাইলে অবস্থা “বন্ধ” করে দিন।"); return; }
  closeM(); del("bankAccounts", D.id, "এই ব্যাংক হিসাবটি মুছে ফেলবেন?");
};

/* =================== MOBILE APP-STYLE HOME (phones only; desktop unchanged) =================== */
/* ---- home: "অ্যাপ আপডেট" wheel button and the admin's "আরও সেবা" sheet ---- */
function updItem(){
  if(!window.KH_APP) return [];
  var T = updTarget(), newer = !!(T && S.myBuild && T.code > S.myBuild);
  return [{t:"অ্যাপ আপডেট", i:"fa-solid fa-arrows-rotate", c:"#16a34a", a:"updHome", u:1, b: newer ? 1 : 0}];
}
function updTileSet(txt){ var el = document.querySelector(".mh-upd small"); if(el) el.textContent = txt; }
function updTileBusy(on){ var t = document.querySelector(".mh-upd"); if(t) t.classList.toggle("busy", !!on); }
ACT.updHome = function(){
  if(S.updBusy){ toast("আপডেট নামানো চলছে — " + bnd(S.updPct || 0) + "%"); return; }
  updTileBusy(true); updTileSet("খোঁজা হচ্ছে…");
  Promise.all([relCheck(), appInfoP()]).then(function(){
    var T = updTarget();
    if(!(T && S.myBuild && T.code > S.myBuild)){
      updTileBusy(false); updTileSet("অ্যাপ আপডেট");
      toast(S.relErr && !T ? "আপডেট খোঁজা যায়নি — ইন্টারনেট সংযোগ দেখুন।" : "আপনি সর্বশেষ সংস্করণ" + (S.myVer ? " (" + S.myVer + ")" : "") + " ব্যবহার করছেন ✔");
      return;
    }
    updRun(T, function(st, p, err){
      if(st === "dl"){ updTileBusy(true); updTileSet("নামছে " + bnd(p) + "%"); }
      else { updTileBusy(false); updTileSet("অ্যাপ আপডেট"); if(st === "err") toast(err || "আপডেট নামানো যায়নি।"); }
    });
    if(!S.updBusy){ updTileBusy(false); updTileSet("অ্যাপ আপডেট"); }
  });
};
/* ---- home grid = the services used every day; "আরও সেবা" = everything else (app) ---- */
function mainItems(){
  var me = S.me && S.me.id;
  if(S.role === "admin") return [
    {t:"সদস্য", i:"fa-solid fa-users", c:"#5b3fd6", v:"members", b: muPending().length},
    {t:"মাসিক জমা", i:"fa-solid fa-hand-holding-dollar", c:"#059669", a:"fDeposit"},
    {t:"নতুন করয", i:"fa-solid fa-heart-circle-plus", c:"#ea580c", a:"fLoan"},
    {t:"কিস্তি গ্রহণ", i:"fa-solid fa-money-bill-transfer", c:"#0d9488", a:"fRepay"},
    {t:"পেমেন্ট যাচাই", i:"fa-solid fa-mobile-screen-button", c:"#e11d48", v:"payreq", b: prPending().length},
    {t:"ইনবক্স", i:"fa-regular fa-comments", c:"#2563eb", v:"inbox", b: chUnread()},
    {t:"খরচ", i:"fa-solid fa-receipt", c:"#dc2626", a:"fExpense"},
    {t:"অভিযোগ", i:"fa-solid fa-bullhorn", c:"#b91c1c", v:"complain", b: (S.cmp || []).filter(function(c){ return c.status === "open"; }).length},
    {t:"ফান্ড ট্রান্সফার", i:"fa-solid fa-people-arrows", c:"#4f46e5", v:"ft", b: ftPending().length},
    {t:"টপআপ ও দান", i:"fa-solid fa-mobile-retro", c:"#0284c7", v:"svc", b: svPending().length},
    {t:"করযের তালিকা", i:"fa-regular fa-rectangle-list", c:"#be185d", v:"loans"},
    {t:"জমার তালিকা", i:"fa-solid fa-list-check", c:"#16a34a", v:"deposits"},
    {t:"নতুন সদস্য", i:"fa-solid fa-user-plus", c:"#4f46e5", a:"fMember"},
    {t:"নোটিশ", i:"fa-solid fa-bullhorn", c:"#d97706", v:"notices"},
    {t:"পরিশোধ", i:"fa-solid fa-coins", c:"#0891b2", v:"repay"}];
  return [
    {t:"আমার প্রোফাইল", i:"fa-regular fa-id-card", c:"#5b3fd6", v:"profile"},
    {t:"স্টেটমেন্ট", i:"fa-solid fa-file-invoice-dollar", c:"#059669", a:"bStmt", id: me},
    {t:"ঋণের আবেদন", i:"fa-solid fa-hand-holding-heart", c:"#ea580c", v:"apply"},
    {t:"টাকা পাঠান", i:"fa-solid fa-mobile-screen-button", c:"#e11d48", a:"fPay"},
    {t:"বার্তা", i:"fa-regular fa-comments", c:"#2563eb", v:"inbox", b: chUnread()},
    {t:"সভা ও ভোট", i:"fa-solid fa-people-group", c:"#7c3aed", v:"meet", b: (S.polls || []).filter(function(p){ return p.open && myVote(p.id) === null; }).length},
    {t:"ফান্ড ট্রান্সফার", i:"fa-solid fa-people-arrows", c:"#4f46e5", v:"ft"},
    {t:"নোটিশ", i:"fa-solid fa-bullhorn", c:"#d97706", v:"notices"}];
}
function moreItems(){
  var me = S.me && S.me.id, setV = window.KH_APP ? "appset" : "settings";
  if(S.role === "admin") return [
    {t:"রিপোর্ট", i:"fa-solid fa-chart-column", c:"#7c3aed", v:"reports"},
    {t:"সভা ও ভোট", i:"fa-solid fa-people-group", c:"#7c3aed", v:"meet"},
    {t:"ব্যাংক হিসাব", i:"fa-solid fa-building-columns", c:"#0e7490", v:"bank"},
    {t:"নগদ হিসাব", i:"fa-solid fa-people-arrows", c:"#9333ea", a:"cashBk"},
    {t:"টাকা হস্তান্তর", i:"fa-solid fa-right-left", c:"#0f766e", a:"fTransfer"},
    {t:"বিনিয়োগ", i:"fa-solid fa-seedling", c:"#65a30d", v:"invest"},
    {t:"খরচের তালিকা", i:"fa-solid fa-file-invoice", c:"#dc2626", v:"expenses"},
    {t:"ঋণের আবেদন", i:"fa-regular fa-pen-to-square", c:"#ea580c", v:"apply"},
    {t:"আবেদন ফর্ম", i:"fa-regular fa-file-lines", c:"#475569", v:"printform"},
    {t:"গ্যালারি", i:"fa-regular fa-image", c:"#db2777", v:"gallery"},
    {t:"আল কুরআন", i:"fa-solid fa-book-quran", c:"#047857", v:"quran"},
    {t:"যাকাত", i:"fa-solid fa-scale-balanced", c:"#b45309", v:"zakat"},
    {t:"আমার আয়-ব্যয়", i:"fa-solid fa-wallet", c:"#0f766e", v:"ledger"},
    {t:"হিসাব যাচাই", i:"fa-solid fa-scale-balanced", c:"#16a34a", v:"recon", b: (function(){ try{ return reconRun().filter(function(x){ return x.lvl === "r"; }).length; }catch(_){ return 0; } })()},
    {t:"অডিট লগ", i:"fa-solid fa-clock-rotate-left", c:"#b45309", v:"audit"},
    {t:"ব্যাকআপ", i:"fa-solid fa-cloud-arrow-down", c:"#1d4ed8", v:"backup"},
    {t:"সেটিংস", i:"fa-solid fa-gear", c:"#334155", v: setV}].concat(updItem());
  return [
    {t:"মোবাইল টপআপ", i:"fa-solid fa-mobile-retro", c:"#0284c7", v:"svc", p:"topup"},
    {t:"দান ও সদকা", i:"fa-solid fa-hand-holding-heart", c:"#16a34a", v:"svc", p:"donate"},
    {t:"আইডি কার্ড", i:"fa-regular fa-id-badge", c:"#0d9488", a:"idView", id: me},
    {t:"অভিযোগ", i:"fa-solid fa-bullhorn", c:"#b91c1c", v:"complain"},
    {t:"যাকাত ক্যালকুলেটর", i:"fa-solid fa-scale-balanced", c:"#b45309", v:"zakat"},
    {t:"আল কুরআন", i:"fa-solid fa-book-quran", c:"#047857", v:"quran"},
    {t:"আয়-ব্যয়", i:"fa-solid fa-wallet", c:"#0f766e", v:"ledger"},
    {t:"ফরম হালনাগাদ", i:"fa-solid fa-user-pen", c:"#7c3aed", a:"fMyUpd"},
    {t:"পাসওয়ার্ড", i:"fa-solid fa-key", c:"#be185d", a:"pwChange"},
    {t:"আবেদন ফর্ম", i:"fa-regular fa-file-lines", c:"#475569", v:"printform"},
    {t:"গ্যালারি", i:"fa-regular fa-image", c:"#db2777", v:"gallery"},
    {t:"পরিচালনা পর্ষদ", i:"fa-solid fa-sitemap", c:"#4f46e5", v:"board"},
    {t:"নীতিমালা", i:"fa-regular fa-file", c:"#334155", v:"terms"}].concat(window.KH_APP ? [{t:"সেটিংস", i:"fa-solid fa-gear", c:"#475569", v:"appset"}] : [], updItem());
}
/* one tile, the same on the home grid and in the "আরও সেবা" sheet */
function mTile(x){
  var at = x.v ? ' data-v="' + x.v + '"' + (x.p ? ' data-p="' + x.p + '"' : '') : ' data-act="' + x.a + '"' + (x.id ? ' data-id="' + esc(x.id) + '"' : '');
  return '<button class="mh-it' + (x.u ? ' mh-upd' + (S.updBusy ? ' busy' : '') : '') + '"' + at + ' style="--ic:' + x.c + '" type="button"><span class="mh-ti">' + (x.u ? '<span class="upw"><i class="fa-solid fa-arrows-rotate"></i></span>' : '<i class="' + x.i + '"></i>') + (x.b ? '<em>' + (x.u || x.nw ? 'নতুন' : num(x.b)) + '</em>' : '') + '</span><small>' + (x.u && S.updBusy ? 'নামছে ' + bnd(S.updPct || 0) + '%' : x.t) + '</small></button>';
}
/* every service on the home grid: daily work first, less-used lower down, "অ্যাপ আপডেট" last */
function mItems(){ return mainItems().concat(moreItems()); }
/* side-menu items that run an action: close the drawer first */
ACT.sbGo = function(D, el){ ACT.sbclose(); var f = ACT[D.a]; if(f) f(D, el); };
ACT.muList = function(){ if(!muPending().length){ toast("এখন কোনো তথ্য হালনাগাদের আবেদন অপেক্ষমাণ নেই।"); return; } go("members"); };

/* ---- লিমিট: how much Karz Hasanah a member can take now (policy: a multiple of total savings) ---- */
function loanX(){ return +SET("loanX") > 0 ? +SET("loanX") : 4; }
/* money received from another member as karz (fund transfer) and not yet returned is a debt, not own savings */
function ftOwed(mref){ return sum(ftAll().filter(function(x){ return x.kind === "lend" && x.status === "done" && x.toRef === mref; }), function(x){ return ftLeft(x); }); }
function memLimit(m){
  var C = memberCalc(m.id), owed = ftOwed(m.id), own = Math.max(0, C.bal - owed), cap = +SET("maxAmount") || 0, byBal = Math.max(0, Math.floor(own * loanX()));
  var max = cap ? Math.min(byBal, cap) : byBal;
  return {C: C, own: own, owed: owed, byBal: byBal, max: max, due: Math.max(0, C.due), avail: Math.max(0, max - Math.max(0, C.due))};
}
VIEWS.limit = function(){
  var rules = '<div class="zk-note"><b><i class="fa-solid fa-scale-balanced"></i> নীতিমালা অনুযায়ী সীমা</b><ul>' +
    '<li>একজন সদস্য তাঁর মোট সঞ্চয়ের সর্বোচ্চ <b>' + bnd(loanX()) + ' গুণ</b> পর্যন্ত করযে হাসানাহ নিতে পারবেন (শর্ত সাপেক্ষে)। অন্য সদস্যের কাছ থেকে ফান্ড ট্রান্সফারে পাওয়া (ফেরত না দেওয়া) টাকা নিজস্ব সঞ্চয় হিসেবে ধরা হয় না।</li>' +
    '<li>করয চলমান থাকলে বকেয়ার সমান সঞ্চয় আটকে থাকে — বাকিটুকু তোলা, টপআপ বা দান করা যায়।</li>' +
    (+SET("maxAmount") ? '<li>একবারে সর্বোচ্চ করয: <b>' + tk(SET("maxAmount")) + '</b></li>' : '') +
    '<li>কিস্তির মেয়াদ সর্বোচ্চ <b>' + bnd(SET("maxMonths")) + ' মাস</b>।</li>' +
    (+SET("minMonths") ? '<li>আবেদনের আগে অন্তত <b>' + bnd(SET("minMonths")) + ' মাস</b> সঞ্চয় থাকতে হবে।</li>' : '') +
    '<li>মাসিক জমা সর্বনিম্ন ৳ ১০০, সর্বোচ্চ ৳ ১,০০,০০০ (এক লক্ষ)।</li>' +
    '<li>চলমান করযের বকেয়া থাকলে তা বাদ দিয়ে বাকিটুকু নেওয়া যাবে। চূড়ান্ত অনুমোদন পরিচালনা কমিটির।</li></ul></div>';
  if(S.role === "admin"){
    var T = totals(), rows = S.members.filter(function(m){ return m.status === "active"; }).sort(byMid).map(function(m){
      var L = memLimit(m);
      return '<tr><td>' + esc(m.memberId) + '</td><td><b>' + esc(m.name) + '</b></td><td>' + tk(L.own) + (L.owed ? '<br/><small class="mu">ট্রান্সফারে পাওয়া ' + tk(L.owed) + ' বাদে</small>' : '') + '</td><td>' + tk(L.max) + '</td><td>' + tk(L.due) + '</td><td><b class="g">' + tk(L.avail) + '</b></td></tr>';
    });
    return '<div class="kg">' + kpi({c:"blue", l:"করয দেওয়ার মতো তহবিল (কোটা)", v: tk(T.quota), i:"fa-solid fa-sack-dollar", f1:"কোটা: তহবিলের " + num(SET("quota")) + "%", f2:""}) +
      kpi({c:"orange", l:"চলমান করয বকেয়া", v: tk(T.due), i:"fa-solid fa-hand-holding-heart", f1: num(T.running) + "টি চলমান করয", f2:""}) + '</div>' + rules +
      panel("সদস্যভিত্তিক করয লিমিট", "fa-solid fa-gauge-high", table(["সদস্য নং","নাম","সঞ্চয়","সর্বোচ্চ লিমিট","চলমান বকেয়া","এখন নেওয়া যাবে"], rows));
  }
  if(!S.me) return vMemberHome();
  var L = memLimit(S.me), pct = L.max ? Math.round(L.avail * 100 / L.max) : 0;
  return '<div class="lim-c"><small>এখন সর্বোচ্চ যত টাকা করয নিতে পারবেন</small><b>' + tk(L.avail) + '</b><span class="lim-bar"><i style="width:' + Math.max(2, pct) + '%"></i></span>' +
    '<div class="lim-g"><div><span>' + (L.owed ? 'নিজস্ব সঞ্চয় (ট্রান্সফারে পাওয়া ' + tk(L.owed) + ' বাদে)' : 'মোট সঞ্চয়') + '</span><em>' + tk(L.own) + '</em></div><div><span>সর্বোচ্চ লিমিট (' + bnd(loanX()) + ' গুণ)</span><em>' + tk(L.max) + '</em></div><div><span>চলমান করয বকেয়া</span><em>' + tk(L.due) + '</em></div></div>' +
    '<button class="bt bt-blue" data-v="apply" type="button"><i class="fa-solid fa-hand-holding-heart"></i> ঋণের আবেদন করুন</button></div>' + rules;
};

/* ---- হিসাব যাচাই: one page that cross-checks the books and lists anything that does not add up ---- */
function reconRun(){
  var out = [], T = totals(), memIds = {}, num0 = function(x){ return Math.round((+x || 0) * 100) / 100; };
  S.members.forEach(function(m){ memIds[m.id] = m; });
  function add(lvl, title, rows, fix){ out.push({lvl: lvl, title: title, rows: rows, fix: fix || ""}); }
  /* 1) every karz: "paid" on the karz = the sum of its instalment receipts; status follows it */
  var byLoan = {}; S.repays.forEach(function(r){ byLoan[r.loanRef] = (byLoan[r.loanRef] || 0) + (+r.amount || 0); });
  var bad = S.loans.filter(isOut).filter(function(l){ return num0(l.paid) !== num0(byLoan[l.id] || 0); });
  if(bad.length) add("r", "করযের “পরিশোধিত” অঙ্ক কিস্তির রসিদের যোগফলের সাথে মিলছে না", bad.map(function(l){ return [esc(l.receiptNo || "—"), esc(l.memberName || ""), "করযে লেখা " + tk(l.paid || 0), "রসিদের যোগফল " + tk(byLoan[l.id] || 0)]; }), '<button class="bt bt-blue bt-sm" data-act="reconFixPaid" type="button"><i class="fa-solid fa-wand-magic-sparkles"></i> রসিদ অনুযায়ী ঠিক করুন</button>');
  var st = S.loans.filter(function(l){ var p = +l.paid || 0, a = +l.amount || 0; return (l.status === "closed" && p < a) || (l.status === "running" && a > 0 && p >= a); });
  if(st.length) add("o", "করযের অবস্থা (চলমান / পরিশোধিত) পরিশোধের সাথে মিলছে না", st.map(function(l){ return [esc(l.receiptNo || "—"), esc(l.memberName || ""), "অবস্থা: " + (l.status === "closed" ? "পরিশোধিত" : "চলমান"), tk(l.paid || 0) + " / " + tk(l.amount || 0)]; }), '<button class="bt bt-blue bt-sm" data-act="reconFixPaid" type="button"><i class="fa-solid fa-wand-magic-sparkles"></i> ঠিক করুন</button>');
  var orphanR = S.repays.filter(function(r){ return !findIn(S.loans, r.loanRef); });
  if(orphanR.length) add("r", "কিস্তির রসিদ আছে, কিন্তু সংশ্লিষ্ট করয নেই", orphanR.map(function(r){ return [esc(r.receiptNo || "—"), esc(r.memberName || ""), tk(r.amount), dLabel(r.date)]; }));
  /* 2) savings */
  var neg = S.members.filter(function(m){ return memberCalc(m.id).bal < 0; });
  if(neg.length) add("r", "সদস্যের সঞ্চয় ঋণাত্মক (উত্তোলন জমার চেয়ে বেশি)", neg.map(function(m){ var C = memberCalc(m.id); return [esc(m.memberId), esc(m.name), "জমা " + tk(C.dep), "উত্তোলন " + tk(C.wd)]; }));
  var orphan = allDeps().concat(S.wds, S.loans).filter(function(d){ return d.memberRef && !memIds[d.memberRef]; });
  if(orphan.length) add("o", "রসিদে এমন সদস্য, যিনি সদস্য তালিকায় নেই", orphan.slice(0, 50).map(function(d){ return [esc(d.receiptNo || "—"), esc(d.memberName || ""), tk(d.amount), dLabel(d.date)]; }));
  /* 3) fund */
  if(T.bal < 0) add("r", "তহবিল স্থিতি ঋণাত্মক", [["তহবিল স্থিতি", tk(T.bal), "", ""]]);
  var hand = T.bal - bankTotal();
  if(hand < 0) add("o", "হাতে নগদ ঋণাত্মক — ব্যাংকের হিসাবে বেশি টাকা লেখা হয়েছে, অথবা কোনো জমা এন্ট্রি বাকি", [["তহবিল " + tk(T.bal), "ব্যাংকে " + tk(bankTotal()), "হাতে " + tk(hand), ""]]);
  if(T.xfer !== T.xferW) add("o", "ফান্ড ট্রান্সফারের দুই দিক মিলছে না (একটি রসিদ মুছে গেছে)", [["ট্রান্সফারে জমা " + tk(T.xfer), "ট্রান্সফারে উত্তোলন " + tk(T.xferW), "", ""]]);
  /* 4) receipt numbers used twice */
  var seen = {}, dup = [];
  allDeps().concat(S.repays, S.wds, S.loans).forEach(function(d){ var n = d.receiptNo; if(!n) return; if(seen[n]) dup.push([esc(n), esc(seen[n].memberName || ""), esc(d.memberName || ""), ""]); else seen[n] = d; });
  if(dup.length) add("o", "একই রসিদ নম্বর দুইবার ব্যবহার হয়েছে", dup);
  /* 5) monthly savings taken twice for the same month */
  var mm = {}, dm = [];
  S.deposits.forEach(function(d){ if(d.type !== "monthly" || !d.month) return; var k = d.memberRef + "|" + d.month; (mm[k] = mm[k] || []).push(d); });
  Object.keys(mm).forEach(function(k){ var L = mm[k], m = memIds[L[0].memberRef], fee = monFee(m), tot = sum(L); if(L.length > 1 && (!L.some(function(d){ return +d.fee; }) || tot > (+L[L.length - 1].fee || fee))) dm.push([esc(L[0].memberName || ""), ymLabel(L[0].month), bnd(L.length) + "টি রসিদ", tk(tot)]); });
  if(dm.length) add("y", "একই মাসের মাসিক জমা একাধিকবার নেওয়া হয়েছে (দেখে নিন — দুইবার এন্ট্রি হয়ে থাকতে পারে)", dm);
  /* 6) the same mobile-banking TrxID approved more than once */
  var tx = {}, dt = [];
  (S.payReq || []).forEach(function(p){ if(p.status !== "ok" || !p.trx) return; var k = String(p.trx).trim().toUpperCase(); if(tx[k]) dt.push([esc(p.trx), esc(tx[k].memberName || ""), esc(p.memberName || ""), tk(p.amount)]); else tx[k] = p; });
  if(dt.length) add("r", "একই TrxID দুইবার অনুমোদিত হয়েছে", dt);
  /* 7) member ⇄ member transfers: returned more than lent */
  var ftb = (S.ft || []).filter(function(x){ return x.kind === "lend" && (+x.returned || 0) > (+x.amount || 0); });
  if(ftb.length) add("o", "ফান্ড ট্রান্সফারে লেনদেনের চেয়ে বেশি ফেরত লেখা হয়েছে", ftb.map(function(x){ return [esc(x.fromName || ""), esc(x.toName || ""), tk(x.amount), "ফেরত " + tk(x.returned)]; }));
  return out;
}
VIEWS.recon = function(){
  if(S.role !== "admin") return "";
  var R = reconRun(), T = totals(), ok = !R.length;
  var h = '<div class="rc-sum ' + (ok ? 'ok' : 'bad') + '"><i class="fa-solid ' + (ok ? 'fa-circle-check' : 'fa-triangle-exclamation') + '"></i><div><b>' + (ok ? 'সব হিসাব মিলেছে ✓' : bnd(R.length) + 'টি বিষয়ে দেখা দরকার') + '</b><small>তহবিল ' + tk(T.bal) + ' · ব্যাংকে ' + tk(bankTotal()) + ' · হাতে ' + tk(T.bal - bankTotal()) + ' · চলমান করয বকেয়া ' + tk(T.due) + '</small></div><button class="bt bt-ghost bt-sm" data-act="refresh" type="button"><i class="fa-solid fa-rotate"></i> আবার যাচাই</button></div>';
  h += '<div class="zk-note"><b><i class="fa-solid fa-list-check"></i> যা যাচাই করা হয়</b><ul><li>প্রতিটি করযের পরিশোধিত অঙ্ক = তার কিস্তির রসিদের যোগফল, আর অবস্থা (চলমান / পরিশোধিত) ঠিক আছে কি না</li><li>কোনো সদস্যের সঞ্চয় ঋণাত্মক কি না, রসিদের সদস্য তালিকায় আছেন কি না</li><li>তহবিল ও হাতে নগদ ঋণাত্মক কি না, ফান্ড ট্রান্সফারের দুই দিক মিলছে কি না</li><li>একই রসিদ নম্বর, একই মাসের মাসিক জমা বা একই TrxID দুইবার হয়েছে কি না</li></ul></div>';
  R.forEach(function(x){
    h += '<div class="pn rcn ' + x.lvl + '"><div class="pn-h"><h3><i class="fa-solid ' + (x.lvl === "r" ? 'fa-circle-exclamation' : x.lvl === "o" ? 'fa-triangle-exclamation' : 'fa-circle-info') + '"></i> ' + x.title + ' <span class="cnt">' + num(x.rows.length) + '</span></h3>' + x.fix + '</div>' +
      '<div class="tw"><table class="tb2"><tbody>' + x.rows.slice(0, 100).map(function(r){ return '<tr>' + r.map(function(c){ return '<td>' + c + '</td>'; }).join("") + '</tr>'; }).join("") + '</tbody></table></div></div>';
  });
  return h;
};
ACT.reconFixPaid = function(){
  var byLoan = {}; S.repays.forEach(function(r){ byLoan[r.loanRef] = (byLoan[r.loanRef] || 0) + (+r.amount || 0); });
  var L = S.loans.filter(isOut).map(function(l){ var p = byLoan[l.id] || 0, a = +l.amount || 0, s = p >= a && a > 0 ? "closed" : "running"; return {l: l, p: p, s: s}; })
    .filter(function(x){ return Math.round((+x.l.paid || 0) * 100) !== Math.round(x.p * 100) || x.l.status !== x.s; });
  if(!L.length){ toast("ঠিক করার মতো কিছু নেই।"); return; }
  if(!confirm(bnd(L.length) + "টি করযের পরিশোধিত অঙ্ক ও অবস্থা কিস্তির রসিদ অনুযায়ী ঠিক করা হবে (রসিদ বদলাবে না)। চালিয়ে যাবেন?")) return;
  var b = db.batch();
  L.forEach(function(x){ var u = {paid: x.p, status: x.s}; if(x.s === "closed" && x.l.status !== "closed") u.closedOn = today(); if(x.s === "running" && x.l.closedOn) u.closedOn = FDEL(); b.update(col("loans").doc(x.l.id), u); });
  b.commit().then(function(){ toast(bnd(L.length) + "টি করয ঠিক করা হয়েছে।"); }).catch(ERR);
};

/* ---- গ্রাহক সেবা: every way to reach the treasurer, in one sheet ---- */
ACT.care = function(){
  var adm = S.role === "admin", ph = SET("phone"), wa = waPhone(SET("whatsapp") || ph), rows = "";
  if(adm){
    rows = asRow('data-v="inbox"', "fa-regular fa-comments", "#2563EB", "ইনবক্স", bnd(chUnread()) + "টি না-পড়া বার্তা") +
      asRow('data-v="complain"', "fa-solid fa-bullhorn", "#B91C1C", "অভিযোগ", bnd((S.cmp || []).filter(function(c){ return c.status === "open"; }).length) + "টি খোলা অভিযোগ") +
      asRow('data-v="payreq"', "fa-solid fa-mobile-screen-button", "#E11D48", "পেমেন্ট যাচাই", bnd(prPending().length) + "টি অপেক্ষমাণ") +
      asRow('data-v="faq"', "fa-regular fa-circle-question", "#475569", "প্রশ্নোত্তর (FAQ)", "সদস্যরা যা দেখেন");
  } else {
    rows = asRow('data-v="inbox"', "fa-regular fa-comments", "#2563EB", "কোষাধ্যক্ষকে বার্তা পাঠান", "অ্যাপের ভেতরে সরাসরি") +
      (ph ? asRow('data-act="careCall"', "fa-solid fa-phone", "#16A34A", "ফোন করুন", esc(ph)) : '') +
      (wa ? asRow('data-act="careWa"', "fa-brands fa-whatsapp", "#16A34A", "হোয়াটসঅ্যাপ", "মেসেজ বা কল") : '') +
      asRow('data-v="complain"', "fa-solid fa-bullhorn", "#B91C1C", "অভিযোগ জানান", "উত্তর এখানেই পাবেন") +
      asRow('data-v="faq"', "fa-regular fa-circle-question", "#475569", "প্রশ্নোত্তর (FAQ)", "সাধারণ প্রশ্নের উত্তর");
  }
  openM(mHead("fa-solid fa-headset", "গ্রাহক সেবা", adm ? "সদস্যদের বার্তা, অভিযোগ ও পেমেন্ট" : (SET("hours") ? "সময়: " + esc(SET("hours")) : "")) + '<div class="care">' + asGroup("", rows) + '</div>');
};
ACT.careCall = function(){ var p = String(SET("phone") || "").replace(/[^\d+]/g, ""); if(p) window.open("tel:" + p, "_system"); };
ACT.careWa = function(){ var p = waPhone(SET("whatsapp") || SET("phone")); if(p) window.open("https://wa.me/" + p); };

/* ---- বিজ্ঞাপন / ব্যানার: admin uploads, everyone sees an auto-sliding strip on home ---- */
var BNR_TGT = [["", "চাপলে ছবিটি বড় করে দেখাবে"], ["v:notices", "নোটিশ বোর্ড খুলবে"], ["v:apply", "ঋণের আবেদন খুলবে"], ["v:meet", "সভা ও ভোট খুলবে"], ["v:gallery", "গ্যালারি খুলবে"], ["v:zakat", "যাকাত ক্যালকুলেটর খুলবে"], ["url", "ওয়েবসাইট লিংক খুলবে"]];
function bnrList(all){ return (S.banners || []).filter(function(b){ return okImg(b.img) && (all || !b.hidden); }); }
function bannerSlider(){
  var L = bnrList(); if(!L.length) return "";
  return '<div class="bnr" id="bnr"><div class="bnr-tr">' + L.map(function(b){
    return '<button class="bnr-s" data-act="bnrTap" data-id="' + esc(b.id) + '" type="button" aria-label="' + esc(b.title || "বিজ্ঞাপন") + '"><img alt="" src="' + esc(b.img) + '"/></button>';
  }).join("") + '</div>' + (L.length > 1 ? '<div class="bnr-d">' + L.map(function(b, i){ return '<i' + (i === (S.bnrI || 0) % L.length ? ' class="on"' : '') + '></i>'; }).join("") + '</div>' : '') + '</div>';
}
function bnrGo(i, smooth){
  var tr = document.querySelector("#bnr .bnr-tr"); if(!tr) return;
  var n = tr.children.length; if(!n) return; i = ((i % n) + n) % n; S.bnrI = i;
  try{ tr.scrollTo({left: i * tr.clientWidth, behavior: smooth ? "smooth" : "auto"}); }catch(_){ tr.scrollLeft = i * tr.clientWidth; }
  bnrDots(i);
}
function bnrDots(i){ var d = document.querySelectorAll("#bnr .bnr-d i"); for(var k = 0; k < d.length; k++) d[k].classList.toggle("on", k === i); }
document.addEventListener("scroll", function(e){
  var t = e.target; if(!t || !t.classList || !t.classList.contains("bnr-tr") || !t.clientWidth) return;
  var i = Math.round(t.scrollLeft / t.clientWidth); if(i !== S.bnrI){ S.bnrI = i; bnrDots(i); }
}, true);
["touchstart", "pointerdown"].forEach(function(ev){ document.addEventListener(ev, function(e){ if(e.target && e.target.closest && e.target.closest(".bnr")) S.bnrHold = Date.now(); }, {passive: true, capture: true}); });
setInterval(function(){
  if(document.hidden || !document.querySelector("#bnr .bnr-tr")) return;
  if(S.bnrHold && Date.now() - S.bnrHold < 6000) return;
  bnrGo((S.bnrI || 0) + 1, true);
}, 4000);
ACT.bnrTap = function(D){
  var b = findIn(S.banners || [], D.id); if(!b) return;
  var l = String(b.link || "");
  if(l.indexOf("v:") === 0){ go(l.slice(2)); return; }
  if(okUrl(l)){ window.open(l); return; }
  openM('<div class="bnr-big"><img alt="" src="' + esc(b.img) + '"/>' + (b.title ? '<b>' + esc(b.title) + '</b>' : '') + '</div>', "lg");
};
VIEWS.banners = function(){
  if(S.role !== "admin") return "";
  var L = bnrList(true), tg = BNR_TGT.map(function(o){ return '<option value="' + o[0] + '">' + o[1] + '</option>'; }).join("");
  var h = '<div class="pn"><div class="pn-h"><h3><i class="fa-regular fa-images"></i> নতুন ব্যানার যোগ করুন</h3></div>' +
    '<form class="bnr-f" data-form="banner"><label class="drop"><input accept="image/*" name="file" type="file"/><i class="fa-solid fa-cloud-arrow-up"></i><span id="bnrTxt">ব্যানারের ছবি বেছে নিন (সবচেয়ে ভালো মাপ ১২০০ × ৪০০)</span></label>' +
    '<div class="frm">' + fx("title", "শিরোনাম (ঐচ্ছিক)", "", "text", 'maxlength="80"') +
    '<div class="f"><label>চাপলে কী হবে</label><select name="tgt">' + tg + '</select></div>' +
    fx("url", "ওয়েবসাইট লিংক (শুধু “ওয়েবসাইট লিংক” বাছলে)", "", "url", 'placeholder="https://..."', true) + '</div>' +
    '<div class="mf"><span class="mu" id="bnrProg"></span><button class="bt bt-blue" type="submit"><i class="fa-solid fa-upload"></i> আপলোড করুন</button></div></form></div>';
  h += panel('বর্তমান ব্যানার <span class="cnt">' + num(L.length) + '</span>', "fa-solid fa-rectangle-ad", L.length ? '<div class="bnr-ls">' + L.map(function(b, i){
    var tl = BNR_TGT.filter(function(o){ return o[0] && String(b.link || "").indexOf(o[0]) === 0; })[0], lt = okUrl(b.link) ? esc(b.link) : tl ? tl[1] : "ছবি বড় করে দেখাবে";
    return '<div class="bnr-it' + (b.hidden ? ' off' : '') + '"><img alt="" src="' + esc(b.img) + '"/><div class="bnr-m"><b>' + (esc(b.title) || 'ব্যানার ' + bnd(i + 1)) + '</b><small>' + lt + (b.hidden ? ' · <span class="r">লুকানো</span>' : '') + '</small></div><div class="bnr-a">' +
      '<button class="ib" data-act="bnrMove" data-id="' + b.id + '" data-d="-1" title="উপরে" type="button"' + (i ? '' : ' disabled="disabled"') + '><i class="fa-solid fa-arrow-up"></i></button>' +
      '<button class="ib" data-act="bnrMove" data-id="' + b.id + '" data-d="1" title="নিচে" type="button"' + (i < L.length - 1 ? '' : ' disabled="disabled"') + '><i class="fa-solid fa-arrow-down"></i></button>' +
      '<button class="ib" data-act="bnrHide" data-id="' + b.id + '" title="' + (b.hidden ? 'দেখান' : 'লুকান') + '" type="button"><i class="fa-regular fa-eye' + (b.hidden ? '' : '-slash') + '"></i></button>' +
      '<button class="ib r" data-act="bnrDel" data-id="' + b.id + '" title="মুছুন" type="button"><i class="fa-regular fa-trash-can"></i></button></div></div>';
  }).join("") + '</div>' : '<p class="mu" style="padding:14px">এখনো কোনো ব্যানার নেই। উপরে থেকে ছবি আপলোড করলে সবার হোমে স্লাইডার হিসেবে দেখাবে।</p>');
  return h;
};
FORM.banner = function(f){
  var file = f.elements.file.files && f.elements.file.files[0], v = vals(f);
  if(!file || !/^image\//.test(file.type)){ toast("আগে ব্যানারের ছবি বেছে নিন।"); return; }
  if(bnrList(true).length >= 10){ toast("সর্বোচ্চ ১০টি ব্যানার রাখা যায় — পুরোনো একটি মুছে নিন।"); return; }
  var link = v.tgt === "url" ? String(v.url || "").trim() : (v.tgt || "");
  if(v.tgt === "url" && !okUrl(link)){ toast("সঠিক ওয়েবসাইট লিংক দিন (https:// দিয়ে শুরু)।"); return; }
  $("bnrProg").textContent = "আপলোড হচ্ছে…";
  var last = bnrList(true).reduce(function(m, b){ return Math.max(m, +b.order || 0); }, 0);
  return resizeImg(file, 1200, .78).then(function(img){
    if(!okImg(img)) return resizeImg(file, 900, .7);
    return img;
  }).then(function(img){
    if(!okImg(img)) throw new Error("ছবিটি অনেক বড় — অন্য ছবি দিন।");
    return col("public").doc("bnr-" + Date.now().toString(36)).set({kind: "banner", img: img, title: String(v.title || "").slice(0, 80), link: link, hidden: false, order: last + 1, createdAt: TS(), by: myName()});
  }).then(function(){ f.reset(); $("bnrProg").textContent = ""; S.dirty = false; toast("ব্যানার যুক্ত হয়েছে — সবার হোমে দেখাবে।"); });
};
document.addEventListener("change", function(e){ var t = e.target; if(t && t.name === "file" && t.closest && t.closest(".bnr-f") && $("bnrTxt")) $("bnrTxt").textContent = t.files && t.files[0] ? "✔ " + t.files[0].name : "ব্যানারের ছবি বেছে নিন"; });
ACT.bnrDel = function(D){ if(!confirm("ব্যানারটি মুছে ফেলবেন? সবার হোম থেকেও সরে যাবে।")) return; col("public").doc(D.id).delete().then(function(){ toast("ব্যানার মুছে ফেলা হয়েছে।"); }).catch(ERR); };
ACT.bnrHide = function(D){ var b = findIn(S.banners || [], D.id); if(!b) return; col("public").doc(D.id).update({hidden: !b.hidden}).then(function(){ toast(b.hidden ? "ব্যানার আবার দেখানো হচ্ছে।" : "ব্যানার লুকানো হয়েছে।"); }).catch(ERR); };
ACT.bnrMove = function(D){
  var L = bnrList(true), i = -1; L.forEach(function(b, k){ if(b.id === D.id) i = k; });
  var j = i + (+D.d || 0); if(i < 0 || j < 0 || j >= L.length) return;
  var t = db.batch(); L.forEach(function(b, k){ var o = k === i ? j : k === j ? i : k; if((+b.order || 0) !== o + 1) t.update(col("public").doc(b.id), {order: o + 1}); });
  t.commit().catch(ERR);
};
function mBalVal(){
  if(S.role === "admin") return {l: "তহবিল স্থিতি", v: tk(totals().bal)};
  var m = S.me; return {l: "আমার মোট সঞ্চয়", v: m ? tk(memberCalc(m.id).bal) : "—"};
}
var LAND_SVG = '<svg class="mh-land" viewBox="0 0 400 170" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><g class="ls-st" fill="#fff"><circle cx="150" cy="14" r="1.2"/><circle cx="214" cy="30" r="1"/><circle cx="262" cy="8" r="1.3"/><circle cx="372" cy="58" r="1"/><circle cx="120" cy="40" r="1"/><circle cx="236" cy="52" r="1.1"/></g><g class="ls-sun"><circle cx="330" cy="34" r="26" style="fill:var(--ls-halo,#d8caff)" opacity=".16"/><path d="M330 14a20 20 0 1 0 14 34a16 16 0 1 1 -14 -34z" style="fill:var(--ls-sun,#c9b6ff)"/><path d="M352 22l1.6 3.4 3.7.4-2.8 2.5.8 3.6-3.3-1.9-3.3 1.9.8-3.6-2.8-2.5 3.7-.4z" style="fill:var(--ls-sun,#c9b6ff)"/></g><path class="ls-cl2" d="M70 30c3-7 14-7 17 0 6-1 9 6 5 9h-27c-5-2-2-9 5-9z" fill="#fff" opacity=".14"/><g class="ls-bd" fill="none" style="stroke:var(--ls-bd,#efe9ff)" stroke-width="1.4" stroke-linecap="round"><path d="M0 0q4-4 8 0q4-4 8 0"/><path d="M14 8q3-3 6 0q3-3 6 0"/></g><g class="ls-lan"><line x1="388" y1="0" x2="388" y2="30" stroke="#e6d3a3" stroke-width=".8" opacity=".8"/><path d="M382 30h12l-2 4v12l2 4h-12l2-4v-12z" style="fill:var(--ls-sun,#c9b6ff)"/><rect class="ls-win" x="385.5" y="35" width="5" height="10" rx="2.5" fill="#fff7d6"/><path d="M385 50h6l-3 5z" style="fill:var(--ls-sun,#c9b6ff)"/></g><g class="ls-lan ls-lan2"><line x1="370" y1="0" x2="370" y2="18" stroke="#e6d3a3" stroke-width=".8" opacity=".7"/><path d="M366 18h8l-1.5 3v8l1.5 3h-8l1.5-3v-8z" style="fill:var(--ls-sun,#c9b6ff)"/><rect class="ls-win" x="368.3" y="22" width="3.4" height="7" rx="1.7" fill="#fff7d6"/></g><path d="M0 110 C40 92 80 100 120 96 S200 80 240 90 S330 84 400 96 V170 H0Z" style="fill:var(--ls-h1,#8c6be8)" opacity=".55"/><g style="fill:var(--ls-ms,#5f3fcf)"><rect x="248" y="66" width="7" height="50" rx="1"/><path d="M246.5 66h10l-5-12z"/><rect x="331" y="66" width="7" height="50" rx="1"/><path d="M329.5 66h10l-5-12z"/><rect x="262" y="92" width="62" height="28"/><path d="M266 93 Q293 52 320 93Z"/><rect x="292.2" y="56" width="1.6" height="12"/></g><path d="M293 50a4 4 0 1 0 3 6a3.2 3.2 0 1 1 -3 -6z" style="fill:var(--ls-sun,#c9b6ff)"/><g class="ls-win" style="fill:var(--ls-sun,#c9b6ff)"><path d="M288 120v-10a5 5 0 0 1 10 0v10z"/><path d="M270 106v-6a3 3 0 0 1 6 0v6z"/><path d="M310 106v-6a3 3 0 0 1 6 0v6z"/><rect x="250" y="74" width="3" height="5" rx="1.5"/><rect x="333" y="74" width="3" height="5" rx="1.5"/></g><path d="M0 124 C30 112 60 118 95 114 C130 110 160 120 200 119 C250 118 290 112 330 116 C360 118 380 113 400 116 V170 H0Z" style="fill:var(--ls-h2,#7552dd)"/><g style="fill:var(--ls-dr,#5b38c8)"><circle cx="92" cy="96" r="5"/><path d="M84 122c0-10 2-17 8-18 5 0 7 4 8 8l10 1-1 3-11-1c0 3 0 5-1 7z"/><circle cx="152" cy="96" r="5"/><path d="M160 122c0-10-2-17-8-18-5 0-7 4-8 8l-9 2 1 3 10-2c0 3 0 5 1 7z"/></g><g class="ls-gift"><path transform="scale(1.6)" d="M0 2.6c-1.6-2.6-5.4-1.8-5.4 1 0 2.4 3.2 4.2 5.4 6 2.2-1.8 5.4-3.6 5.4-6 0-2.8-3.8-3.6-5.4-1z" style="fill:var(--ls-sun,#c9b6ff)"/><animateMotion dur="3.2s" repeatCount="indefinite" path="M108 102 Q122 86 136 102" keyTimes="0;1" calcMode="spline" keySplines=".45 0 .55 1"/><animate attributeName="opacity" dur="3.2s" repeatCount="indefinite" values="0;1;1;0" keyTimes="0;.15;.85;1"/></g><g class="ls-glow"><circle cx="122" cy="100" r="16" style="fill:var(--ls-sun,#c9b6ff)" opacity=".12"/></g><path class="ls-rv" d="M30 150 C80 140 140 152 200 146 S320 138 390 146" fill="none" stroke="#fff" stroke-width="1.2" stroke-linecap="round" opacity=".35"/></svg>';
function mHome(){
  var adm = S.role === "admin", m = S.me, list = mItems(), more = !!S.mMore || !!window.KH_APP, show = more ? list : list.slice(0, 8);
  var nm = adm ? myName() : (m && m.name) || myName();
  var ph = adm ? (S.profile && okImg(S.profile.photo) ? '<img alt="" src="' + esc(S.profile.photo) + '"/>' : '<b>' + esc(String(nm || "A").trim().charAt(0).toUpperCase()) + '</b>') : (m ? avatar(m, 58) : '<b>?</b>');
  var sub = adm ? T("এডমিন · কোষাধ্যক্ষ", "Admin · Treasurer") : (m ? esc(m.memberId || "") : "");
  var B = mBalVal();
  var h = '<section class="mh-app">' +
    '<div class="mh-top"><svg class="mh-art" viewBox="0 0 400 150" preserveAspectRatio="none" aria-hidden="true"><path d="M0 92 C60 70 110 104 170 88 S290 60 400 84 L400 150 L0 150Z" fill="rgba(255,255,255,.10)"/><path d="M0 118 C80 96 150 128 230 112 S340 98 400 110 L400 150 L0 150Z" fill="rgba(255,255,255,.14)"/><circle cx="320" cy="40" r="26" fill="rgba(255,255,255,.12)"/><circle cx="250" cy="22" r="9" fill="rgba(255,207,122,.4)"/></svg>' +
      '<div class="mh-row"><span class="mh-ph">' + ph + '</span><div class="mh-who"><b>' + esc(nm) + '</b><small>' + sub + '</small>' +
      '<button class="mh-bal' + (S.balShow ? ' on' : '') + '" data-act="mBal"' + (S.balShow ? ' style="--run:' + S.balRunPx + 'px"' : '') + ' type="button"><span class="mh-tk">৳</span><span class="mh-bv" id="mhBal">' + (S.balShow ? esc(B.v) : T("ব্যালেন্স দেখুন", "Tap for balance")) + '</span></button></div>' +
      '<button class="mh-ic" data-act="mSearch" aria-label="Search" type="button"><i class="fa-solid fa-magnifying-glass"></i></button>' +
      '<button class="mh-menu" data-act="sbopen" aria-label="Menu" type="button"><span class="mh-lg">' + logoHTML() + '</span><i class="fa-solid fa-bars"></i></button></div>' + '<div class="mh-msn" aria-hidden="true" style="--md:-' + ((((Date.now() - (window.KH_T0 || (window.KH_T0 = Date.now()))) / 1000) % 15).toFixed(2)) + 's"><p class="ar"><b lang="ar">مَنْ ذَا الَّذِي يُقْرِضُ اللَّهَ قَرْضًا حَسَنًا</b><small>কে আছে, যে আল্লাহকে উত্তম ঋণ দেবে? — আল-বাকারা ২:২৪৫</small></p><p><b>সুদমুক্ত করযে হাসানাহ</b><small>শিক্ষকের বিপদে শিক্ষকের পাশে</small></p><p><b>সঞ্চয় · সহায়তা · কল্যাণ</b><small>একে অপরের সাহায্যে, আল্লাহর সন্তুষ্টির জন্য</small></p></div>' + LAND_SVG + '</div>' +
    '<div class="mh-sheet"><div class="mh-grid">' + show.map(mTile).join("") + '</div>' +
    (list.length > 8 ? '<button class="mh-more" data-act="mMore" type="button">' + (more ? T("বন্ধ করুন", "Show less") + ' <i class="fa-solid fa-chevron-up"></i>' : T("আরও দেখুন", "Show more") + ' <i class="fa-solid fa-chevron-down"></i>') + '</button>' : '') + '</div></section>';
  return h;
}
function mTab(){
  var app = $("app"); if(!app) return;
  var el = $("mTab"); if(!el){ el = document.createElement("nav"); el.id = "mTab"; el.className = "mtab"; app.appendChild(el); }
  var adm = S.role === "admin", v = S.view;
  var tabs = adm ? [["dashboard", "fa-solid fa-house", "হোম"], ["members", "fa-solid fa-users", "সদস্য"], ["inbox", "fa-regular fa-comments", "ইনবক্স", chUnread()], ["menu", "fa-solid fa-bars", "মেনু"]]
                 : [["dashboard", "fa-solid fa-house", "হোম"], ["profile", "fa-regular fa-id-card", "প্রোফাইল"], ["inbox", "fa-regular fa-comments", "বার্তা", chUnread()], ["menu", "fa-solid fa-bars", "মেনু"]];
  el.innerHTML = tabs.map(function(t){
    var on = t[0] === v || (t[0] === "members" && v === "member");
    return '<button class="mt-b' + (on ? ' on' : '') + '" ' + (t[0] === "menu" ? 'data-act="sbopen"' : 'data-v="' + t[0] + '"') + ' type="button"><span><i class="' + t[1] + '"></i>' + (t[3] ? '<em>' + num(t[3]) + '</em>' : '') + '</span><small>' + T(t[2], {"হোম": "Home", "সদস্য": "Members", "ইনবক্স": "Inbox", "মেনু": "Menu", "প্রোফাইল": "Profile", "বার্তা": "Messages"}[t[2]]) + '</small></button>';
  }).join("");
  appI18n(el);
}
ACT.mMore = function(){ S.mMore = !S.mMore; render(true); };
ACT.mBal = function(){
  if(window.KH_APP) return balRun();
  var e = $("mhBal"); if(!e) return; var B = mBalVal();
  e.innerHTML = '<i>' + esc(T(B.l, B.l === "তহবিল স্থিতি" ? "Fund balance" : "My savings")) + '</i> ' + B.v; e.parentNode.classList.add("on");
  clearTimeout(S.mBalT); S.mBalT = setTimeout(function(){ var x = $("mhBal"); if(x){ x.textContent = T("ব্যালেন্স দেখুন", "Tap for balance"); x.parentNode.classList.remove("on"); } }, 5000);
};
function balRun(){
  var b = document.querySelector(".mh-bal"); if(!b || S.balBusy) return;
  var tkn = b.querySelector(".mh-tk"); S.balRunPx = Math.max(60, b.clientWidth - tkn.offsetWidth - 12);
  b.style.setProperty("--run", S.balRunPx + "px"); S.balBusy = true; b.classList.add("ld");
  setTimeout(function(){
    var bb = document.querySelector(".mh-bal"), x = $("mhBal"); S.balShow = true;
    if(bb && x){ bb.style.setProperty("--run", S.balRunPx + "px"); x.textContent = mBalVal().v; bb.classList.remove("ld"); bb.classList.add("on"); }
    clearTimeout(S.mBalT); S.mBalT = setTimeout(function(){
      var b2 = document.querySelector(".mh-bal"); if(b2) b2.classList.add("bk");
      setTimeout(function(){ S.balShow = false; S.balBusy = false; var b3 = document.querySelector(".mh-bal"), x3 = $("mhBal"); if(b3){ b3.classList.remove("on", "bk", "ld"); } if(x3) x3.textContent = T("ব্যালেন্স দেখুন", "Tap for balance"); }, 650);
    }, 5000);
  }, 2000);
}
function appDash(full){
  var adm = S.role === "admin", o = S.dashOpen || "", t = [];
  function tile(k, ic, c, ti, sub, b){ return '<button class="ad-i' + (o === k ? ' on' : '') + '" data-act="dashT" data-k="' + k + '" style="--ic:' + c + '" type="button"><span class="ad-ic"><i class="' + ic + '"></i>' + (b ? '<em>' + num(b) + '</em>' : '') + '</span><span class="ad-t"><b>' + ti + '</b><small>' + sub + '</small></span><i class="fa-solid fa-chevron-down ad-c"></i></button>'; }
  if(adm){
    var dl = dueList(fyOf(today()), curYM()).length, P = totals().pending || 0;
    t.push(tile("full", "fa-solid fa-chart-pie", "#5b2fc9", "সংগঠনের হিসাব", "তহবিল, সঞ্চয়, করয, খরচ ও চার্ট"));
    t.push(tile("due", "fa-solid fa-user-clock", "#e11d48", "মাসিক জমা বাকি", dl ? bnd(dl) + " জন সদস্য এখনো জমা দেননি" : "সবাই জমা দিয়েছেন ✓", dl));
    if(P) t.push('<button class="ad-i" data-v="loans" style="--ic:#d97706" type="button"><span class="ad-ic"><i class="fa-solid fa-hourglass-half"></i><em>' + num(P) + '</em></span><span class="ad-t"><b>করযের আবেদন</b><small>' + bnd(P) + 'টি অনুমোদনের অপেক্ষায়</small></span><i class="fa-solid fa-chevron-right ad-c"></i></button>');
    return '<div class="ad">' + t.join("") + '</div>' + (o === "full" ? '<div class="ad-b">' + full + '</div>' : o === "due" ? '<div class="ad-b">' + defaulterPanel() + '</div>' : '');
  }
  var m = S.me; if(!m) return full;
  var al = memAlerts(m) + gReqPanel() + meetHomePanel();
  t.push(tile("full", "fa-solid fa-wallet", "#5b2fc9", "আমার পূর্ণ হিসাব", "সঞ্চয়, করয, কিস্তি ও সাম্প্রতিক জমা"));
  t.push('<button class="ad-i" data-act="fPay" style="--ic:#e11d48" type="button"><span class="ad-ic"><i class="fa-solid fa-mobile-screen-button"></i></span><span class="ad-t"><b>টাকা পাঠানোর তথ্য দিন</b><small>বিকাশ / নগদ / ব্যাংকে পাঠিয়ে জানান</small></span><i class="fa-solid fa-chevron-right ad-c"></i></button>');
  return (o === "full" ? '' : al) + '<div class="ad">' + t.join("") + '</div>' + (o === "full" ? '<div class="ad-b">' + full + '</div>' : '');
}
ACT.dashT = function(D){ S.dashOpen = S.dashOpen === D.k ? "" : D.k; render(true); };
ACT.mSearch = function(){ var i = $("gq"); if(!i){ fSearchOpen(); return; } if(!i){ toast(T("খোঁজার ঘর পাওয়া যায়নি।", "Search box not found.")); return; } document.body.classList.add("srch-on"); window.scrollTo(0, 0); setTimeout(function(){ i.focus(); }, 60); };
ACT.srchT = function(){ var on = document.body.classList.toggle("srch-on"); var i = $("gq"); if(on && i) setTimeout(function(){ i.focus(); }, 60); if(!on && i){ i.value = ""; var r = $("gres"); if(r) r.innerHTML = ""; } };

/* =================== MEMBER SELF-UPDATE OF THE MEMBER FORM (admin approves) =================== */
var MU_LOCK = {email: 1, joinDate: 1, monthly: 1, introducer: 1, note: 1};
function muKeys(){ return mformKeys().filter(function(k){ return !MU_LOCK[k]; }); }
function muLabel(k){ var L = k; MFORM.forEach(function(s){ s[2].forEach(function(f){ if(f[0] === k) L = f[1].replace(/\s*\*$/, ""); }); }); return L; }
function muPending(){ return (S.mupd || []).filter(function(r){ return r.status === "pending"; }); }
function muSorted(){ return (S.mupd || []).slice().sort(function(a, b){ return ((b.createdAt && b.createdAt.seconds) || 0) - ((a.createdAt && a.createdAt.seconds) || 0); }); }
function muMine(st){ var me = S.me; if(!me) return null; var r = null; muSorted().some(function(x){ if(x.memberRef === me.id && (!st || x.status === st)){ r = x; return true; } return false; }); return r; }
function muNote(){
  var r = muMine(); if(!r) return "";
  if(r.status === "pending") return '<div class="mu-note p"><i class="fa-regular fa-clock"></i><div><b>সদস্য ফরম হালনাগাদের আবেদন অপেক্ষমাণ</b><small>' + num(Object.keys(r.changes || {}).length) + 'টি তথ্য পরিবর্তনের আবেদন এডমিনের অনুমোদনের অপেক্ষায় আছে।</small></div></div>';
  if(r.status === "rejected" && !r.seenM) return '<div class="mu-note r"><i class="fa-solid fa-circle-xmark"></i><div><b>হালনাগাদের আবেদন গৃহীত হয়নি</b><small>' + (r.reason ? esc(r.reason) : 'বিস্তারিত জানতে এডমিনের সাথে যোগাযোগ করুন।') + '</small></div><button class="ib sm" data-act="muSeen" data-id="' + r.id + '" title="ঠিক আছে" type="button"><i class="fa-solid fa-xmark"></i></button></div>';
  if(r.status === "approved" && !r.seenM) return '<div class="mu-note ok"><i class="fa-solid fa-circle-check"></i><div><b>সদস্য ফরম হালনাগাদ হয়েছে</b><small>আপনার দেওয়া তথ্য এডমিন অনুমোদন করেছেন।</small></div><button class="ib sm" data-act="muSeen" data-id="' + r.id + '" title="ঠিক আছে" type="button"><i class="fa-solid fa-xmark"></i></button></div>';
  return "";
}
function fMyUpd(only){
  only = typeof only === "string" ? only : "";
  var m = S.me; if(!m){ toast("আপনার সদস্য তথ্য পাওয়া যায়নি।"); return; }
  var p = muMine("pending");
  if(p){
    openM('<div class="mu-rv">' + mHead("fa-solid fa-user-pen", "সদস্য ফরম হালনাগাদ", "আপনার আগের আবেদনটি এখনো অপেক্ষমাণ") + muDiff(p, m) +
      '<div class="mft"><button class="bt bt-ghost" data-act="mclose" type="button">বন্ধ করুন</button><button class="bt bt-red" data-act="muCancel" data-id="' + p.id + '" type="button"><i class="fa-solid fa-rotate-left"></i> আবেদন প্রত্যাহার করুন</button></div></div>', "lg");
    return;
  }
  var html = MFORM.filter(function(sec){ return !only || sec[0] === only; }).map(function(sec){
    var fs = sec[2].filter(function(f){ return !MU_LOCK[f[0]]; }); if(!fs.length) return "";
    return '<div class="sec-h"><i class="' + sec[1] + '"></i> ' + sec[0] + '</div>' + fs.map(function(f){
      var k = f[0], v = m[k] == null ? "" : m[k], req = f[3] ? ' required="required"' : '';
      if(f[2] === "area") return fta(k, f[1], v, 'maxlength="300"' + req);
      if(f[2].indexOf("sel:") === 0) return fsel(k, f[1], '<option value="">—</option>' + f[2].slice(4).split("|").map(function(o){ return '<option' + (o === v ? ' selected="selected"' : '') + '>' + o + '</option>'; }).join(""));
      return fx(k, f[1], v, f[2], (f[2] === "number" ? 'min="0"' : 'maxlength="120"') + req);
    }).join("");
  }).join("");
  var lock = '<div class="mu-lock"><i class="fa-solid fa-lock"></i><span>লগইন ইমেইল, সদস্যপদে যোগদানের তারিখ, মাসিক কিস্তি, পরিচয়দানকারী ও মন্তব্য এডমিন পরিবর্তন করেন। এগুলো বদলাতে চাইলে ইনবক্সে বার্তা দিন।</span></div>';
  openM('<form class="mform" data-form="mupd"><div class="mx"><h3>' + (only ? 'নমিনির তথ্য হালনাগাদ' : 'সদস্য ফরম হালনাগাদ') + ' <small class="mu">' + esc(m.memberId || "") + '</small></h3><button class="mx-x" data-act="mclose" type="button"><i class="fa-solid fa-xmark"></i></button></div><div class="mb">' +
    '<div class="mu-info"><i class="fa-solid fa-circle-info"></i><span>প্রয়োজনীয় তথ্য বদলে “আবেদন জমা দিন” চাপুন। এডমিন অনুমোদন করলে তবেই আপনার সদস্য ফরমে পরিবর্তন হবে।</span></div>' + (only ? '' : lock) +
    '<div class="frm">' + html + '</div></div><div class="mft"><button class="bt bt-ghost" data-act="mclose" type="button">বাতিল</button><button class="bt bt-purple" type="submit"><i class="fa-solid fa-paper-plane"></i> আবেদন জমা দিন</button></div></form>', "lg");
}
FORM.mupd = function(f){
  var m = S.me; if(!m) return;
  var v = vals(f), ch = {}, old = {};
  muKeys().forEach(function(k){
    if(v[k] === undefined) return;
    var nv = String(v[k] == null ? "" : v[k]).trim(), ov = String(m[k] == null ? "" : m[k]).trim();
    if(nv !== ov){ ch[k] = nv; old[k] = ov; }
  });
  if(!Object.keys(ch).length){ toast("কোনো তথ্য পরিবর্তন করা হয়নি।"); return; }
  if(ch.name !== undefined && !ch.name){ toast("নাম খালি রাখা যাবে না।"); return; }
  return col("memberUpdates").add({memberRef: m.id, memberId: m.memberId || "", memberName: m.name || "", memberEmail: lc(S.user.email), changes: ch, old: old, status: "pending", createdAt: TS()})
    .then(function(){ closeM(); toast("আবেদন জমা হয়েছে। এডমিন অনুমোদন করলে আপনার সদস্য ফরম হালনাগাদ হবে।"); });
};
function muDiff(r, m){
  var keys = Object.keys(r.changes || {}), order = mformKeys();
  keys.sort(function(a, b){ return order.indexOf(a) - order.indexOf(b); });
  return '<div class="tw"><table class="tb2 mu-t"><thead><tr><th>তথ্য</th><th>আগের তথ্য</th><th>নতুন তথ্য</th></tr></thead><tbody>' + keys.map(function(k){
    var o = r.old && r.old[k] !== undefined ? r.old[k] : (m && m[k]), n = r.changes[k];
    var cur = m && String(m[k] == null ? "" : m[k]) !== String(o == null ? "" : o);
    return '<tr><td><b>' + esc(muLabel(k)) + '</b></td><td class="mu-o">' + (o ? esc(o) : '<span class="mu">—</span>') + (cur && S.role === "admin" ? '<br/><small class="r">বর্তমানে: ' + esc(m[k] || "—") + '</small>' : '') + '</td><td class="mu-n">' + (n ? esc(n) : '<span class="mu">(খালি)</span>') + '</td></tr>';
  }).join("") + '</tbody></table></div>';
}
function muPanel(){
  var L = muPending(); if(!L.length) return "";
  return panel('সদস্য ফরম হালনাগাদের আবেদন <span class="cnt">' + num(L.length) + '</span>', "fa-solid fa-user-pen", table(["তারিখ","সদস্য","পরিবর্তন",""], L.slice().sort(function(a, b){ return ((a.createdAt && a.createdAt.seconds) || 0) - ((b.createdAt && b.createdAt.seconds) || 0); }).map(function(r){
    var keys = Object.keys(r.changes || {});
    return '<tr><td>' + dLabel(tsDate(r.createdAt)) + '</td><td><b>' + esc(r.memberName) + '</b><br/><small class="mu">' + esc(r.memberId) + '</small></td><td>' + num(keys.length) + 'টি: <small class="mu">' + esc(keys.slice(0, 4).map(muLabel).join(", ")) + (keys.length > 4 ? " …" : "") + '</small></td><td><button class="bt bt-purple bt-sm" data-act="muView" data-id="' + r.id + '" type="button"><i class="fa-regular fa-eye"></i> দেখুন ও অনুমোদন</button></td></tr>';
  })), "", "pn-hl");
}
ACT.fMyUpd = fMyUpd;
ACT.fNomUpd = function(){ fMyUpd("নমিনির তথ্য"); };
ACT.muView = function(D){
  var r = findIn(S.mupd || [], D.id); if(!r) return; var m = memById(r.memberRef);
  openM('<div class="mu-rv">' + mHead("fa-solid fa-user-pen", "সদস্য ফরম হালনাগাদের আবেদন", esc(r.memberName) + " · " + esc(r.memberId) + " · " + dLabel(tsDate(r.createdAt))) +
    (m ? '' : '<div class="warn"><i class="fa-solid fa-triangle-exclamation"></i> এই সদস্যের প্রোফাইল পাওয়া যায়নি।</div>') + muDiff(r, m) +
    '<div class="f full" style="margin-top:10px"><label>বাতিলের কারণ (বাতিল করলে সদস্য দেখতে পাবেন)</label><input class="inp" id="muReason" maxlength="200" type="text"/></div>' +
    '<div class="mft"><button class="bt bt-ghost" data-act="mclose" type="button">পরে দেখব</button><button class="bt bt-outr" data-act="muNo" data-id="' + r.id + '" type="button"><i class="fa-solid fa-xmark"></i> বাতিল</button>' +
    (m ? '<button class="bt bt-green" data-act="muOk" data-id="' + r.id + '" type="button"><i class="fa-solid fa-check"></i> অনুমোদন করে হালনাগাদ করুন</button>' : '') + '</div></div>', "lg");
};
ACT.muOk = function(D){
  var r = findIn(S.mupd || [], D.id), m = r && memById(r.memberRef); if(!r || !m) return;
  if(r.status !== "pending"){ toast("এই আবেদনটি আগেই নিষ্পত্তি হয়েছে।"); return; }
  var d = {}; Object.keys(r.changes || {}).forEach(function(k){ if(!MU_LOCK[k] && muKeys().indexOf(k) >= 0) d[k] = r.changes[k]; });
  if(d.name !== undefined && !String(d.name).trim()){ toast("নাম খালি — অনুমোদন করা যাবে না।"); return; }
  d.updatedAt = TS();
  return col("members").doc(m.id).update(d).then(function(){
    if(d.name !== undefined && d.name !== m.name) return propagate(m.id, {memberName: d.name, memberEmail: lc(m.email), memberId: m.memberId});
  }).then(function(){
    return col("memberUpdates").doc(r.id).update({status: "approved", reviewedBy: S.user.uid, reviewedByName: myName(), reviewedAt: TS()});
  }).then(function(){ closeM(); toast(m.name + "-এর সদস্য ফরম হালনাগাদ হয়েছে।"); })
    .catch(function(e){ toast("হালনাগাদ করা যায়নি: " + ((e && e.message) || e)); });
};
ACT.muNo = function(D){
  var r = findIn(S.mupd || [], D.id); if(!r) return;
  var why = (($("muReason") || {}).value || "").trim();
  return col("memberUpdates").doc(r.id).update({status: "rejected", reason: why, reviewedBy: S.user.uid, reviewedByName: myName(), reviewedAt: TS()})
    .then(function(){ closeM(); toast("আবেদন বাতিল করা হয়েছে।"); });
};
ACT.muCancel = function(D){
  if(!confirm("হালনাগাদের আবেদনটি প্রত্যাহার করবেন?")) return;
  return col("memberUpdates").doc(D.id).delete().then(function(){ closeM(); toast("আবেদন প্রত্যাহার করা হয়েছে।"); });
};
ACT.muSeen = function(D){ return col("memberUpdates").doc(D.id).update({seenM: true}).catch(function(){}); };

/* member profile — latest notices: headline only, full notice opens in a pop-up */
function noticeHeads(list){
  if(!list.length) return '<div class="emp">' + T("এখনো কোনো নোটিশ নেই", "No notices yet") + '</div>';
  var now = Date.now();
  return '<div class="nh-l">' + list.map(function(n){
    var d = tsDate(n.createdAt), p = d.split("-"), fresh = n.createdAt && (now - new Date(d).getTime()) < 7 * 864e5;
    var att = n.att || n.attThumb;
    return '<div class="nh-r">' +
      '<div class="nh-d">' + (p.length === 3 ? '<b>' + (isEN() ? +p[2] : bnd(+p[2])) + '</b><small>' + (isEN() ? MON_EN[+p[1] - 1].slice(0, 3) : MONS[+p[1] - 1]) + '</small>' : '<i class="fa-solid fa-bullhorn"></i>') + '</div>' +
      '<div class="nh-t"><h4 class="notr">' + esc(n.title || T("নোটিশ", "Notice")) + '</h4><small>' + (fresh ? '<span class="nh-new">' + T("নতুন", "New") + '</span>' : '') + dLabel(d) + (hijri(d) ? ' · ' + hijriT(d) : '') + (att ? ' · <i class="fa-solid fa-paperclip"></i>' : '') + '</small></div>' +
      '<button class="nh-b" data-act="ntView" data-id="' + n.id + '" type="button"><span>' + T("পড়ুন", "Read") + '</span><i class="fa-solid fa-arrow-right"></i></button></div>';
  }).join("") + '</div>';
}
ACT.ntView = function(D){
  var n = findIn(S.notices, D.id); if(!n) return;
  var d = tsDate(n.createdAt);
  openM('<div class="nv">' + mHead("fa-solid fa-bullhorn", '<span class="notr">' + esc(n.title || T("নোটিশ", "Notice")) + '</span>', '<i class="fa-regular fa-calendar"></i> ' + dLabel(d) + (hijri(d) ? ' · ' + hijriT(d) : '')) +
    '<div class="nv-b notr">' + esc(n.body || "") + '</div>' + noticeAtt(n) +
    '<div class="nv-f"><span><i class="fa-solid fa-building-columns"></i> ' + esc(SET("orgBn") || "") + '</span><button class="bt bt-purple bt-sm" data-act="mclose" type="button">' + T("বন্ধ করুন", "Close") + '</button></div></div>', "lg");
};

ACT.pReport = pReport;
ACT.termsM = function(){ openM(mHead("fa-solid fa-shield-halved", "করযে হাসানাহ নীতিমালা ও শর্তাবলি") + '<ol class="terms">' + termsUI().map(function(t){ return '<li>' + esc(t) + '</li>'; }).join("") + '</ol><div class="mf"><button class="bt bt-blue" data-act="mclose" type="button">বুঝেছি</button></div>', "lg"); };
ACT.py = function(D){ S.py = D.y; render(); };
ACT.clrDep = function(){ S.dym = ""; S.dtp = "all"; render(true); };
ACT.aApprove = function(D){
  var l = findIn(S.loans, D.id); if(!l) return; var T = totals();
  if(l.amount > T.bal){ toast("তহবিলে পর্যাপ্ত অর্থ নেই (স্থিতি " + tk(T.bal) + ")।"); return; }
  var msg = l.memberName + " -কে " + tk(l.amount) + " করয অনুমোদন ও বিতরণ করবেন?" + (l.amount > T.quota ? "\n⚠ পরিমাণটি করযযোগ্য কোটার (" + tk(T.quota) + ") বেশি।" : "") + (function(){ var gm = l.guarantorRef ? memById(l.guarantorRef) : null, n = gm ? guarantees(gm).filter(function(x){ return x.id !== l.id; }).length : 0; return gm ? "\nজামিনদার: " + gm.name + " (আরও " + n + "টি করয-এর জামিনদার)" + (n >= (+SET("maxGuar") || 2) ? " ⚠" : "") : ""; })() + (memberCalc(l.memberRef).running.length ? "\n⚠ সদস্যের একটি চলমান করয আছে।" : "");
  if(l.guarantorRef && l.gStatus === "pending") msg += "\n\n⚠ জামিনদার এখনো সম্মতি দেননি।";
  if(l.gStatus === "no") msg += "\n\n⚠ জামিনদার অসম্মতি জানিয়েছেন" + (l.gNote ? ": " + l.gNote : "") + "।";
  if(!confirm(msg)) return;
  seqTx("loan", 1, function(tx, n){ tx.update(col("loans").doc(l.id), {status: "running", disbursedOn: today(), receiptNo: rno("KH", n), approvedBy: S.user.uid, approvedByName: myName(), decidedAt: TS()}); })
    .then(function(){ toast("করয অনুমোদিত ও বিতরণ হিসেবে যুক্ত হয়েছে।"); }).catch(ERR);
};
ACT.aReject = function(D){ var r = prompt("বাতিলের কারণ লিখুন:"); if(!r) return; col("loans").doc(D.id).update({status: "rejected", rejectReason: r.slice(0, 300), decidedAt: TS(), approvedBy: S.user.uid}).then(function(){ toast("আবেদন বাতিল করা হয়েছে।"); }).catch(ERR); };
function del(c, id, msg){ var ld = S.role === "admin" ? recDate(c, id) : "";
  var lk = c === "withdrawals" ? findIn(S.wds, id) : c === "deposits" ? findIn(allDeps(), id) : null;
  if(lk && (lk.ft || (lk.svc && (c === "deposits" || lk.mailed === "skip")))){ toast("এই রসিদটি " + (lk.ft ? "ফান্ড ট্রান্সফারের" : "দান/সদকার") + " জোড়া এন্ট্রির অংশ — আলাদাভাবে মোছা যাবে না। অডিট লগ থেকে পুরো কাজটি “ফিরিয়ে আনুন (Undo)” করুন।"); return; } if(ld && lockedYM(ld)){ toast(lockMsg(ld)); return; } if(!confirm((msg || "মুছে ফেলবেন?") + "\n\n(ভুল হলে ৩০ সেকেন্ডের মধ্যে Undo করা যাবে, পরে অডিট লগ থেকেও ফিরিয়ে আনা যাবে।)")) return; col(c).doc(id).delete().catch(ERR); }
ACT.dDep = function(D){ var d = findIn(allDeps(), D.id); del("deposits", D.id, "জমা রসিদ " + (d ? d.receiptNo : "") + " মুছে ফেলবেন?"); };
ACT.dLoan = function(D){ if(S.repays.some(function(r){ return r.loanRef === D.id; })){ toast("এই করযের কিস্তি আছে — আগে কিস্তিগুলো মুছুন।"); return; } del("loans", D.id, "এই করয / আবেদনটি মুছে ফেলবেন?"); };
ACT.dRep = function(D){
  var R = findIn(S.repays, D.id); if(R && lockedYM(R.date)){ toast(lockMsg(R.date)); return; } if(!R || !confirm("কিস্তি " + R.receiptNo + " মুছে ফেললে করযের বকেয়া আবার বাড়বে। মুছবেন?")) return;
  var lref = col("loans").doc(R.loanRef);
  db.runTransaction(function(tx){ return tx.get(lref).then(function(d){ if(d.exists){ var L = d.data(), paid = Math.max(0, (+L.paid || 0) - (+R.amount || 0)), u = {paid: paid}; if(L.status === "closed" && paid < L.amount){ u.status = "running"; u.closedOn = FDEL(); } tx.update(lref, u); } tx.delete(col("repayments").doc(R.id)); }); })
    .then(function(){ toast("কিস্তি মুছে ফেলা হয়েছে, বকেয়া হালনাগাদ হয়েছে।"); }).catch(ERR);
};
ACT.dExp = function(D){ del("expenses", D.id); };
ACT.dInv = function(D){ del("investments", D.id); };
ACT.dNotice = function(D){ del("notices", D.id); };
ACT.dBoard = function(D){ del("board", D.id); };
ACT.dReq = function(D){ del("users", D.id, "এই নিবন্ধন অনুরোধটি বাতিল করবেন? (লগইন অ্যাকাউন্টটি Firebase Console → Authentication থেকে মুছতে হবে)"); };
ACT.dMsg = function(D){ del("messages", D.id); };
ACT.dLink = function(D){ if(!confirm("লিংকটি মুছবেন?")) return; var L = (SET("links") || []).slice(); L.splice(+D.i, 1); col("settings").doc("app").set({links: L}, {merge: true}).catch(ERR); };
ACT.tStatus = function(D){
  var m = memById(D.id); if(!m) return; var C = memberCalc(m.id);
  if(m.status === "active"){
    var msg = m.name + " -এর সদস্যপদ বাতিল (Terminate) করবেন?";
    if(C.due > 0) msg += "\n⚠ চলমান করয বকেয়া: " + tk(C.due);
    if(C.bal > 0) msg += "\nফেরতযোগ্য সঞ্চয়: " + tk(C.bal) + " (পরে “উত্তোলন” দিয়ে ফেরত দিন)";
    if(!confirm(msg)) return;
    col("members").doc(m.id).update({status: "terminated", terminatedOn: today()}).then(function(){ toast("সদস্যপদ বাতিল করা হয়েছে।"); }).catch(ERR);
  } else {
    if(!confirm(m.name + " -কে পুনরায় সক্রিয় করবেন?")) return;
    col("members").doc(m.id).update({status: "active", terminatedOn: ""}).then(function(){ toast("সদস্যপদ পুনরায় সক্রিয় হয়েছে।"); }).catch(ERR);
  }
};
/* ---------- tables: always fit the screen — no sideways scrolling, nothing wraps ----------
   wide screens: tighten spacing / type step by step until the table fits; if it still does not
   (or on a phone), every row becomes a card of "label: value" lines. Display only — data untouched. */
(function(){
  var LV = ["", "fit1", "fit2", "fit3"], pend = 0;
  function labels(t){
    var hs = [].map.call(t.querySelectorAll("thead th"), function(th){ return th.textContent.trim(); });
    [].forEach.call(t.querySelectorAll("tbody tr"), function(tr){ var i = 0; [].forEach.call(tr.children, function(td){ td.setAttribute("data-l", hs[i] || ""); i += (+td.colSpan || 1); }); });
  }
  function fit(w){
    var t = w.querySelector("table.tb2"); if(!t) return;
    w.classList.remove("fit1", "fit2", "fit3", "tcard");
    if(!w.clientWidth) return;
    if(window.innerWidth > 700) for(var k = 0; k < LV.length; k++){
      if(LV[k]) w.classList.add(LV[k]);
      if(t.scrollWidth <= w.clientWidth + 1) return;
      if(LV[k]) w.classList.remove(LV[k]);
    }
    labels(t); w.classList.add("tcard");
  }
  function all(){ pend = 0; [].forEach.call(document.querySelectorAll(".tw"), function(w){ try{ fit(w); }catch(_){} }); }
  function later(){ if(!pend) pend = requestAnimationFrame(all); }
  window.khFitTables = all;
  try{ new MutationObserver(function(ms){ for(var i = 0; i < ms.length; i++) if(ms[i].addedNodes.length){ later(); return; } }).observe(document.body, {childList: true, subtree: true}); }catch(_){}
  window.addEventListener("resize", later);
  window.addEventListener("load", later);
  try{ document.fonts.ready.then(later); }catch(_){}
  document.addEventListener("click", function(e){
    var t = e.target; if(!t || !t.closest || t.closest("a,button,input,select,textarea,label,[data-act],[data-v]")) return;
    var r = t.closest("tr[data-row]"); if(r && $("view").contains(r)) go("member", r.getAttribute("data-row"));
  });
})();
ACT.mfSet = function(D){ S.mf = D.f === "terminated" ? "terminated" : "active"; render(true); };
ACT.mDel = function(D){
  var m = memById(D.id); if(!m || S.role !== "admin") return;
  var C = memberCalc(m.id), mid = m.id, em = lc(m.email);
  var logins = (S.users || []).filter(function(u){ return u.memberRef === mid || (em && lc(u.email) === em); });
  if(logins.some(function(u){ return u.role === "admin"; })){ toast("এই সদস্যের লগইন এডমিন — আগে এডমিন অনুমতি সরিয়ে নিন, তারপর মুছুন।"); return; }
  function own(a){ return (a || []).filter(function(x){ return x.memberRef === mid; }); }
  var hist = own(S.deposits).length + own(S.opsDeps).length + own(S.wds).length + own(S.loans).length + own(S.repays).length + (S.ft || []).filter(function(x){ return x.fromRef === mid || x.toRef === mid; }).length;
  var label = m.name + (m.memberId ? " (" + m.memberId + ")" : "");
  if(C.due > 0){ toast("এই সদস্যের করয বকেয়া " + tk(C.due) + " — আগে পরিশোধ করান, তারপর মুছুন।"); return; }
  if(C.bal !== 0){ toast("এই সদস্যের সঞ্চয় স্থিতি " + tk(C.bal) + " — আগে “উত্তোলন” দিয়ে হিসাব শূন্য করুন, তারপর মুছুন।"); return; }
  var guard = (S.loans || []).some(function(l){ return (l.status === "running" || l.status === "pending") && l.memberRef !== mid && (l.guarantorRef === mid); });
  if(guard){ toast("এই সদস্য একটি চলমান করযের জামিনদার — আগে জামিনদার পরিবর্তন করুন।"); return; }
  var msg = hist
    ? label + " -এর আগের লেনদেন আছে, তাই হিসাবের খাতা ঠিক রাখতে রেকর্ড থেকে যাবে। নাম ও সদস্য আইডি হিসাবে থেকে যাবে; ফোন, ইমেইল, ঠিকানা, NID, ছবি ইত্যাদি ব্যক্তিগত তথ্য মুছে ফেলা হবে, লগইন বন্ধ হবে এবং সদস্য তালিকা থেকে সরে “বাতিল ও মুছে ফেলা” তালিকায় থাকবে।\n\nএটি আর ফেরানো যাবে না। এগিয়ে যাবেন?"
    : label + " -কে স্থায়ীভাবে মুছে ফেলবেন? (কোনো লেনদেন নেই, তাই পুরো প্রোফাইল ও লগইন তথ্য মুছে যাবে।)\n\nএটি আর ফেরানো যাবে না।";
  if(!confirm(msg)) return;
  var key = String(m.memberId || m.name || "").trim();
  var typed = prompt("নিশ্চিত করতে সদস্য আইডি লিখুন: " + key);
  if(typed === null) return;
  if(String(typed).trim().toLowerCase() !== key.toLowerCase()){ toast("আইডি মেলেনি — কিছুই মোছা হয়নি।"); return; }
  var b = db.batch();
  logins.forEach(function(u){ b.delete(col("users").doc(u.id)); });
  (S.chat || []).forEach(function(c){ if(c.mid === mid) b.delete(col("chat").doc(c.id)); });
  (S.mupd || []).forEach(function(c){ if(c.memberRef === mid) b.delete(col("memberUpdates").doc(c.id)); });
  (S.payReq || []).forEach(function(c){ if(c.memberRef === mid && c.status === "pending") b.delete(col("payReq").doc(c.id)); });
  var gone = "মুছে ফেলা সদস্য" + (m.memberId ? " (" + m.memberId + ")" : "");
  if(!hist) b.delete(col("members").doc(mid));
  else b.update(col("members").doc(mid), {status: "terminated", terminatedOn: m.terminatedOn || today(), deleted: true, deletedOn: today(), deletedBy: myName(), phone: "", email: "", school: "", designation: "", father: "", address: "", nominee: "", nomineeRel: "", nid: "", photo: "", loginAt: firebase.firestore.FieldValue.delete(), updatedAt: TS()});
  b.commit().then(function(){
    logins.forEach(function(u){ devAll(u.id).forEach(function(d){ col("devices").doc(d.id).delete().catch(function(){}); }); });
    return hist ? propagate(mid, {memberName: m.name || "", memberEmail: "", memberId: m.memberId || ""}, m.email) : null;
  }).then(function(){ closeM(); S.mf = "active"; go("members"); toast(hist ? "অ্যাকাউন্ট মুছে ফেলা হয়েছে — হিসাবের রেকর্ড “বাতিল ও মুছে ফেলা” তালিকায় সংরক্ষিত।" : "সদস্য স্থায়ীভাবে মুছে ফেলা হয়েছে।"); render(true); }).catch(ERR);
};
ACT.mkAdmin = function(D){ if(!confirm(D.r === "admin" ? "এই ইউজারকে এডমিন (পূর্ণ নিয়ন্ত্রণ) করবেন?" : "এডমিন অনুমতি সরিয়ে নেবেন?")) return; col("users").doc(D.id).update({role: D.r}).then(function(){ toast("রোল হালনাগাদ হয়েছে।"); }).catch(ERR); };
ACT.mkLogin = function(D){
  var m = findIn(S.members, D.id); if(!m) return;
  var em = lc((m.email || "").trim());
  if(!em || em.indexOf("@") < 1){ toast("আগে সদস্যের ইমেইল যোগ করুন (সম্পাদনা বাটন)।"); return; }
  if(!confirm(m.name + "\n" + em + "\n\nএই ইমেইলে লগইন অ্যাকাউন্ট খোলা হবে এবং পাসওয়ার্ড সেট করার লিংক সদস্যের ইমেইলে পাঠানো হবে। চালিয়ে যাবেন?")) return;
  var app2; try{ app2 = firebase.app("acct"); }catch(_){ app2 = firebase.initializeApp(firebaseConfig, "acct"); }
  var a2 = app2.auth(), pw = "", existed = false, cs = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789@#%";
  try{ var r = new Uint32Array(20); crypto.getRandomValues(r); for(var i = 0; i < r.length; i++) pw += cs.charAt(r[i] % cs.length); }catch(_){ pw = Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2) + "#A9"; }
  toast("অ্যাকাউন্ট তৈরি হচ্ছে…");
  a2.createUserWithEmailAndPassword(em, pw).catch(function(err){ if(err && err.code === "auth/email-already-in-use"){ existed = true; return null; } throw err; })
    .then(function(cr){ var uid = cr && cr.user && cr.user.uid; if(!uid) return null; return col("users").doc(uid).set({email: em, name: m.name || "", phone: m.phone || "", role: "member", memberRef: m.id, createdAt: TS()}, {merge: true}).catch(function(){}); })
    .then(function(){ return a2.signOut().catch(function(){}); })
    .then(function(){ try{ auth.languageCode = "bn"; }catch(_){} return auth.sendPasswordResetEmail(em); })
    .then(function(){ return db.collection("members").doc(m.id).update({loginAt: TS()}); })
    .then(function(){ toast(existed ? "এই ইমেইলে অ্যাকাউন্ট আগে থেকেই আছে — পাসওয়ার্ড সেট করার লিংক আবার পাঠানো হয়েছে।" : "লগইন অ্যাকাউন্ট খোলা হয়েছে। পাসওয়ার্ড সেট করার লিংক " + em + " ঠিকানায় পাঠানো হয়েছে।"); })
    .catch(ERR);
};
/* email verification — a login can see member data only when its e-mail is proven (or the account was opened by the admin) */
ACT.evSend = function(){
  var u = auth.currentUser; if(!u) return;
  try{ auth.languageCode = "bn"; }catch(_){}
  u.sendEmailVerification().then(function(){ toast("যাচাইয়ের লিংক " + u.email + " ঠিকানায় পাঠানো হয়েছে।"); }).catch(function(e){ toast(e && e.code === "auth/too-many-requests" ? "অল্প সময়ে অনেকবার চেষ্টা হয়েছে — কিছুক্ষণ পর আবার চেষ্টা করুন।" : "লিংক পাঠানো যায়নি — একটু পর আবার চেষ্টা করুন।"); });
};
ACT.evDone = function(){
  var u = auth.currentUser; if(!u) return;
  u.reload().then(function(){ return auth.currentUser.getIdToken(true); }).then(function(){
    if(auth.currentUser.emailVerified){ toast("ধন্যবাদ — ইমেইল যাচাই হয়েছে।"); reconnect(true); }
    else toast("এখনো যাচাই হয়নি — ইমেইলের লিংকে ক্লিক করে আবার চাপুন।");
  }).catch(ERR);
};
ACT.pwReset = function(){ auth.sendPasswordResetEmail(S.user.email).then(function(){ toast("পাসওয়ার্ড পরিবর্তনের লিংক " + S.user.email + " -এ পাঠানো হয়েছে।"); }).catch(ERR); };
ACT.csvMembers = function(){ csv("members.csv", [["ID","Name","Phone","Email","School","Designation","Monthly","Total Deposit","Withdrawal","Savings Balance","Total Karz","Repaid","Due","Status","Join Date"]].concat(S.members.slice().sort(byMid).map(function(m){ var C = memberCalc(m.id); return [m.memberId, m.name, m.phone, m.email, m.school, m.designation, m.monthly, C.dep, C.wd, C.bal, C.loan, C.repaid, C.due, m.status, m.joinDate]; }))); };
ACT.csvDeposits = function(){ csv("deposits.csv", [["Receipt","Date","Member ID","Name","Type","Month","Method","Amount"]].concat(allDeps().slice().sort(byDateDesc).map(function(d){ return [d.receiptNo, d.date, d.memberId, d.memberName, DT[d.type], d.month, d.method, d.amount]; }))); };
ACT.csvLoans = function(){ csv("karz.csv", [["No","Date","Member ID","Name","Type","Amount","Months","Installment","Paid","Due","Status","Disbursed"]].concat(S.loans.slice().sort(byDateDesc).map(function(l){ var I = loanInfo(l); return [l.receiptNo, l.date, l.memberId, l.memberName, l.type, l.amount, l.months, I.inst, I.paid, isOut(l) ? I.due : "", l.status, l.disbursedOn || ""]; }))); };
ACT.csvMonthly = function(){ var y = String(S.ry || fyOf(today())); csv("monthly-FY" + y + ".csv", [["Month","Savings","Fund operation fee","Repaid","Invest Return","Disbursed","Expense","Withdrawal","Investment","Net"]].concat(yearData(y).map(function(r){ return [r.ym, r.dep, r.ops, r.rep, r.ret, r.disb, r.exp, r.wd, r.inv, r.net]; }))); };
ACT.csvLedger = function(){ csv("ledger.csv", [["Date","Ref","Description","Name","In","Out","Balance"]].concat(ledger().map(function(e){ return [e.date, e.no, e.t, e.who, e.inn, e.out, e.bal]; }))); };

function defRowsCSV(){ var C = S.defCache || {list: []}; return [["Serial","ID","Name","Mobile","Monthly","Paid","Due","Due months"]].concat(C.list.map(function(x, i){ return [i + 1, x.m.memberId, x.m.name, x.m.phone, x.m.monthly, x.paid, x.due, x.un.join(" ")]; })); }
function defPrintDoc(){
  var C = S.defCache || {list: []};
  printDoc("বকেয়া তালিকা", '<div class="doc">' + docHead('মাস<b>' + ymLabel(C.ym) + '</b>' + dLabel(today())) + '<div class="tt">মাসিক চাঁদা বকেয়া তালিকা</div><p>অর্থবছর ' + fyLabel(C.fy) + ' — ' + ymLabel(C.ym) + ' পর্যন্ত যাদের কিস্তি বকেয়া</p>' +
    '<table class="tb"><tr><th>ক্রমিক</th><th>আইডি</th><th>নাম</th><th>মোবাইল</th><th class="r">মাসিক</th><th class="r">জমা</th><th class="r">বকেয়া</th><th>বকেয়া মাস</th></tr>' + (C.list.map(function(x, i){ return '<tr><td>' + num(i + 1) + '</td><td>' + esc(x.m.memberId) + '</td><td>' + esc(x.m.name) + '</td><td>' + esc(x.m.phone || "") + '</td><td class="r">' + tk(x.m.monthly) + '</td><td class="r">' + tk(x.paid) + '</td><td class="r">' + tk(x.due) + '</td><td>' + x.un.map(ymLabel).join(", ") + '</td></tr>'; }).join("") || '<tr><td colspan="8">কোনো বকেয়া নেই</td></tr>') +
    '</table><div class="big"><span>মোট বকেয়া (' + num(C.list.length) + ' জন)</span><b>' + tk(sum(C.list, function(x){ return x.due; })) + '</b></div><div class="sg"><div>কোষাধ্যক্ষ</div><div>সভাপতি</div></div>' + foot() + '</div>');
}
function pdfHint(){ toast("প্রিন্ট উইন্ডোতে Destination: ‘Save as PDF’ বেছে নিন।"); }
ACT.defPrint = defPrintDoc;
ACT.defPdf = function(){ defPrintDoc(); pdfHint(); };
ACT.defExcel = function(){ var C = S.defCache || {}; csv("due-list-" + (C.ym || "") + ".csv", defRowsCSV()); };
ACT.dPrint = function(){ S.ry = S.fy && S.fy !== "all" ? S.fy : String(fyOf(today())); pReport(); };
ACT.dPdf = function(){ ACT.dPrint(); pdfHint(); };
ACT.dExcel = function(){
  var fy = S.fy || "all", T = totals(), P = period(fy), y = fy === "all" ? String(fyOf(today())) : fy, MS = memSum();
  csv("dashboard-summary.csv", [["Item","Amount"],["Fund balance",T.bal],["Total savings (period)",P.dep],["Karz disbursed (period)",P.disb],["Repaid (period)",P.rep],["Outstanding karz",T.due],["Loanable quota",T.quota],["Expenses (period)",P.exp],["Active members",T.active],["Members' total savings balance",MS.bal],[],["Month","Savings","Repaid","Invest return","Disbursed","Expense","Investment","Net"]].concat(yearData(y).map(function(r){ return [r.ym, r.dep, r.rep, r.ret, r.disb, r.exp, r.inv, r.net]; }),
    [[],["Member-wise"],["ID","Name","Status","Total deposit","Withdrawal","Savings balance","Karz","Repaid","Due"]], MS.rows.map(function(x){ return [x.m.memberId, x.m.name, x.m.deleted ? "deleted" : x.m.status, x.C.dep, x.C.wd, x.C.bal, x.C.loan, x.C.repaid, x.C.due]; }),
    [["Total", MS.rows.length + " members", "", MS.dep, MS.wd, MS.bal, MS.loan, MS.repaid, MS.due]]));
};
ACT.remindAll = function(){
  var C = S.defCache || {list: []}, all = C.list.map(waMsg).join("\n\n----------\n\n");
  S.remText = all;
  openM(mHead("fa-brands fa-whatsapp", "সবাইকে WhatsApp রিমাইন্ডার", ymLabel(C.ym) + " পর্যন্ত " + num(C.list.length) + " জনের চাঁদা বকেয়া · প্রতিটি “পাঠান” চাপলে WhatsApp-এ বার্তা তৈরি হয়ে খুলবে") +
    '<div class="rl">' + C.list.map(function(x){ var wl = waLink(x); return '<div class="rl-i">' + avatar(x.m, 36) + '<div><b>' + esc(x.m.name) + '</b><small>' + esc(x.m.phone || "মোবাইল নেই") + ' · বকেয়া ' + tk(x.due) + ' (' + num(x.un.length) + ' মাস)</small></div>' + (wl ? '<a class="bt bt-wa bt-sm" href="' + esc(wl) + '" rel="noopener" target="_blank"><i class="fa-brands fa-whatsapp"></i> পাঠান</a>' : '<span class="st gray">নম্বর সঠিক নয়</span>') + '</div>'; }).join("") + '</div>' +
    '<div class="mf"><button class="bt bt-ghost" data-act="mclose" type="button">বন্ধ করুন</button><button class="bt bt-blue" data-act="copyRem" type="button"><i class="fa-regular fa-copy"></i> সব বার্তা কপি করুন</button></div>', "lg");
};
ACT.copyRem = function(){ try{ navigator.clipboard.writeText(S.remText || "").then(function(){ toast("সব বার্তা কপি হয়েছে — WhatsApp গ্রুপে পেস্ট করতে পারেন।"); }, function(){ toast("কপি করা যায়নি।"); }); }catch(_){ toast("কপি করা যায়নি।"); } };

/* =================== MEMBER EXTRAS =================== */
function tr(bn, en){ return isEN() ? en : bn; }
function dueDay(ym){ var y = +ym.slice(0, 4), mo = +ym.slice(5, 7), last = new Date(y, mo, 0).getDate(); return ym + "-" + ("0" + Math.min(30, last)).slice(-2); }
function daysTo(d){ return Math.round((Date.parse(d + "T00:00:00") - Date.parse(today() + "T00:00:00")) / 864e5); }
function memDue(m){
  var C = memberCalc(m.id), paid = {}, now = curYM(), td = today(), cfy = fyOf(td), join = String(m.joinDate || "0000-00").slice(0, 7);
  var MI = monInfo(C.deps), amt = monFee(m), overAmt = 0;
  var start = join > fyStartYM(cfy) ? join : fyStartYM(cfy), over = [];
  if(m.status === "active") for(var x = start, g = 0; x <= now && g < 240; x = addMonths(x, 1), g++){ if(!monFull(MI, x) && (x < now || td > dueDay(x))){ over.push(x); overAmt += monLeft(MI, x, amt); } }
  var next = now > join ? now : join, k = 0; while((monFull(MI, next) || dueDay(next) < td) && k < 120){ next = addMonths(next, 1); k++; }
  var nd = dueDay(next), nextAmt = monLeft(MI, next, amt) || amt;
  var loans = C.running.map(function(l){ var I = loanInfo(l); return {l: l, I: I, nd: I.nextYM ? dueDay(I.nextYM) : ""}; });
  return {over: over, overAmt: overAmt, next: next, nd: nd, days: daysTo(nd), amt: nextAmt, fee: amt, loans: loans, C: C, active: m.status === "active"};
}
function dueWhen(days){ return days <= 0 ? tr("আজই শেষ দিন", "today is the last day") : tr("আর " + bnd(days) + " দিন বাকি", days + " day" + (days > 1 ? "s" : "") + " left"); }
function memAlerts(m){
  var D = memDue(m), h = "";
  if(!D.active) return "";
  h += remBanner(m);
  var nx = '<div class="nxd"><div class="nxd-i"><span class="nxd-ic"><i class="fa-regular fa-calendar-check"></i></span><div><small>' + tr('পরের মাসিক কিস্তি', 'Next monthly installment') + ' · ' + ymLabel(D.next) + '</small><b>' + dLabel(D.nd) + '</b><em class="' + (D.days <= 3 ? 'soon' : '') + '">' + tk(D.amt) + ' · ' + dueWhen(D.days) + '</em></div></div>';
  D.loans.forEach(function(x){ if(x.nd) nx += '<div class="nxd-i"><span class="nxd-ic k"><i class="fa-regular fa-heart"></i></span><div><small>' + tr('করযের পরের কিস্তি', 'Next karz installment') + ' · ' + esc(x.l.receiptNo || "") + '</small><b>' + dLabel(x.nd) + '</b><em class="' + (daysTo(x.nd) <= 3 ? 'soon' : '') + '">' + tk(x.I.inst) + ' · ' + dueWhen(daysTo(x.nd)) + '</em></div></div>'; });
  return h + nx + '</div>';
}
/* loan application progress: submitted → review → approved */
function loanSteps(l){
  var s = l.status, rej = s === "rejected", ok = s === "running" || s === "closed";
  var st = [[tr("আবেদন জমা", "Submitted"), dLabel(l.date), "done"], [tr("কমিটির যাচাই", "Committee review"), s === "pending" ? tr("চলছে…", "In progress…") : "", s === "pending" ? "cur" : "done"],
    [rej ? tr("বাতিল", "Rejected") : tr("অনুমোদন ও বিতরণ", "Approved & disbursed"), rej ? esc(l.rejectReason || "") : (ok ? dLabel(l.disbursedOn || l.date) : ""), rej ? "fail" : (ok ? "done" : "")]];
  return '<div class="lst">' + st.map(function(x, i){ return '<div class="lst-s ' + x[2] + '"><span class="lst-d">' + (x[2] === "done" ? '<i class="fa-solid fa-check"></i>' : x[2] === "fail" ? '<i class="fa-solid fa-xmark"></i>' : (isEN() ? i + 1 : bnd(i + 1))) + '</span><b>' + x[0] + '</b><small>' + x[1] + '</small></div>'; }).join('<span class="lst-l"></span>') + '</div>';
}
function myApps(C){
  var lim = addMonths(curYM(), -3), list = C.loans.filter(function(l){ return l.status === "pending" || ((l.status === "rejected" || l.status === "running") && String(l.disbursedOn || l.decidedOn || l.date || "").slice(0, 7) >= lim); }).sort(byDateDesc);
  if(!list.length) return "";
  return panel(tr("আমার ঋণ আবেদনের অগ্রগতি", "My loan application progress"), "fa-solid fa-list-check", '<div class="pn-b">' + list.map(function(l){ return '<div class="lap"><div class="lap-h"><b>' + esc(l.type) + ' · ' + tk(l.amount) + '</b>' + st(l.status) + '</div>' + loanSteps(l) + '</div>'; }).join("") + '</div>');
}
/* password change */
ACT.pwChange = function(){
  var u = auth && auth.currentUser, prov = ((u && u.providerData) || []).map(function(p){ return p.providerId; });
  if(prov.indexOf("password") < 0){
    openM(mHead("fa-solid fa-key", tr("পাসওয়ার্ড পরিবর্তন", "Change password")) + '<div class="pn-b"><p>' + tr('আপনি <b>Google</b> দিয়ে লগইন করেন, তাই পাসওয়ার্ড লাগে না। চাইলে ইমেইল ও পাসওয়ার্ড দিয়েও লগইনের জন্য একটি পাসওয়ার্ড সেট করতে পারেন — নিচের বাটনে চাপ দিলে ইমেইলে লিংক যাবে।', 'You sign in with <b>Google</b>, so no password is needed. You can still set a password for email login — press the button below to get a link by email.') + '</p></div><div class="mf"><button class="bt bt-ghost" data-act="mclose" type="button">' + tr("বন্ধ করুন", "Close") + '</button><button class="bt bt-blue" data-act="pwReset" type="button"><i class="fa-regular fa-paper-plane"></i> ' + tr("ইমেইলে লিংক পাঠান", "Send link by email") + '</button></div>');
    return;
  }
  openM('<form data-form="pwChange">' + mHead("fa-solid fa-key", tr("পাসওয়ার্ড পরিবর্তন", "Change password"), esc(u.email || "")) + '<div class="frm">' +
    '<div class="f full"><label>' + tr("বর্তমান পাসওয়ার্ড *", "Current password *") + '</label><input autocomplete="current-password" class="inp" name="cur" required="required" type="password"/></div>' +
    '<div class="f"><label>' + tr("নতুন পাসওয়ার্ড *", "New password *") + '</label><input autocomplete="new-password" class="inp" minlength="6" name="np" required="required" type="password"/></div>' +
    '<div class="f"><label>' + tr("আবার নতুন পাসওয়ার্ড *", "Repeat new password *") + '</label><input autocomplete="new-password" class="inp" minlength="6" name="np2" required="required" type="password"/></div>' +
    '<p class="mu full" style="margin:0">' + tr("কমপক্ষে ৬ অক্ষর। অক্ষর, সংখ্যা ও চিহ্ন মিলিয়ে দিলে বেশি নিরাপদ।", "At least 6 characters. Mixing letters, numbers and symbols is safer.") + '</p></div>' + mFoot(tr("পাসওয়ার্ড বদলান", "Change password")) + '</form>');
};
FORM.pwChange = function(f){
  var v = vals(f), u = auth.currentUser;
  if(v.np !== v.np2){ toast(tr("নতুন পাসওয়ার্ড দুটো মেলেনি।", "The new passwords do not match.")); return; }
  if(String(v.np).length < 6){ toast(tr("পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।", "Password must be at least 6 characters.")); return; }
  var cred = firebase.auth.EmailAuthProvider.credential(u.email, v.cur);
  return u.reauthenticateWithCredential(cred).then(function(){ return u.updatePassword(v.np); }).then(function(){ closeM(); toast(tr("পাসওয়ার্ড পরিবর্তন হয়েছে।", "Password changed.")); })
    .catch(function(err){ if(err && (err.code === "auth/wrong-password" || err.code === "auth/invalid-credential" || err.code === "auth/invalid-login-credentials")) toast(tr("বর্তমান পাসওয়ার্ড সঠিক নয়।", "Current password is incorrect.")); else ERR(err); });
};
/* dashboard language (member pages) */
ACT.dLang = function(){ setLang(isEN() ? "bn" : "en"); render(true); };
var DEN = {"স্ট্যাটাস": "Status", "মেয়াদ": "Period", "অনলাইন আবেদন (পূরণকৃত ফর্ম)": "Online application (filled form)", "আমার অপেক্ষমাণ আবেদন": "My pending applications", "আমি": "I", "চলমান করযে হাসানাহ": "Running Karz Hasanah", "পাসওয়ার্ড পরিবর্তন": "Change password", "সতর্কতা": "Warning", "বাং": "বাং", "NID নম্বর": "NID number", "অন্যান্য": "Other", "অন্যান্য মোবাইল ব্যাংকিং নম্বর": "Other mobile banking number", "অবশিষ্ট": "Remaining", "অবস্থা": "Status", "আবেদন জমা দিন": "Submit application", "আবেদন ফর্ম": "Application form", "আবেদন ফর্ম প্রিন্ট": "Print application form", "আবেদনকারী": "Applicant", "আমাদের সম্পর্কে": "About us", "আমার প্রোফাইল": "My profile", "আমার মোট সঞ্চয়": "My total savings", "ইমেইল (লগইনের জন্য)": "Email (for login)", "উত্তোলন": "Withdrawals", "উত্তোলন (−)": "Withdrawal (−)", "উপায় নম্বর": "Upay number", "ঋণের আবেদন": "Loan application", "ঋণের কারণ *": "Reason for loan *", "ঋণের ধরন *": "Loan type *", "এখনো কোনো ছবি যুক্ত হয়নি": "No photos added yet", "করয নং": "Karz no.", "করয পরিশোধ / বকেয়া": "Karz repaid / due", "করযে হাসানাহ": "Karz Hasanah", "করযে হাসানাহ আবেদন": "Karz Hasanah application", "করযে হাসানাহ গ্রহণ": "Karz Hasanah received", "করযে হাসানাহ নীতিমালা": "Karz Hasanah policies", "করযে হাসানাহ নীতিমালা ও শর্তাবলি": "Karz Hasanah policies & terms", "কারণ": "Reason", "কিস্তি": "Installment", "কিস্তি পরিশোধ": "Installment payments", "কিস্তির মেয়াদ (মাস) *": "Repayment period (months) *", "কোনো তথ্য নেই": "No data", "কোষাধ্যক্ষ": "Treasurer", "ক্ষুদ্র ব্যবসা ঋণ": "Small business loan", "খালি ফর্ম": "Blank form", "খালি ফর্ম প্রিন্ট": "Print blank form", "খালি ফর্মটি প্রিন্ট করে হাতে পূরণ করা যাবে, অথবা অনলাইন আবেদন থেকে পূরণকৃত ফর্ম প্রিন্ট করুন।": "Print the blank form and fill it by hand, or print a filled form from your online application.", "গৃহ মেরামত ঋণ": "Home repair loan", "গ্যালারি": "Gallery", "ঘোষণা ও বিজ্ঞপ্তি": "Announcements & notices", "চলমান করয": "Running karz", "চলমান বকেয়া করয": "Outstanding karz", "চাকরিতে যোগদান": "Job joining date", "চিকিৎসা ঋণ": "Medical loan", "জন্ম তারিখ": "Date of birth", "জমা (+)": "Deposit (+)", "জমা − উত্তোলন": "Deposits − withdrawals", "জমার ইতিহাস": "Deposit history", "জরুরি সহায়তা ঋণ": "Emergency aid loan", "জামিনদার সদস্যের নাম ও আইডি *": "Guarantor member name & ID *", "টিচার্স ওয়েলফেয়ার · সদস্য হিসাব": "Teachers Welfare · Member account", "টিচার্স ওয়েলফেয়ার করযে হাসানাহ — সঞ্চয় · সহায়তা · কল্যাণ": "Teachers Welfare Karz Hasanah — Savings · Support · Welfare", "টিচার্স ওয়েলফেয়ার করযে হাসানাহ, Faridpur": "Teachers Welfare Karz Hasanah, Faridpur", "ঠিকানা": "Address", "ডার্ক / লাইট মোড": "Dark / light mode", "ড্যাশবোর্ড": "Dashboard", "তারিখ": "Date", "ধরন": "Type", "নং": "No.", "নগদ (Cash)": "Cash", "নগদ নম্বর": "Nagad number", "নতুন করযে হাসানাহ আবেদন": "New Karz Hasanah application", "নমিনির NID": "Nominee NID", "নমিনির তথ্য": "Nominee details", "নমিনির নাম": "Nominee name", "নমিনির মোবাইল": "Nominee mobile", "নাম (ইংরেজি)": "Name (English)", "নাম (বাংলা)": "Name (Bangla)", "নির্ধারিত চাঁদা:": "Fixed contribution:", "নোটিশ / আপডেট": "Notices / updates", "নোটিশ বোর্ড": "Notice board", "পছন্দের পেমেন্ট মাধ্যম": "Preferred payment method", "পড়েছি এবং মেনে চলার অঙ্গীকার করছি।": "I have read them and promise to follow them.", "পদবি": "Designation", "পরিচয়দানকারী সদস্য": "Introducing member", "পরিচালনা পর্ষদ": "Governing board", "পরিবারের সদস্য": "Family member", "পরিমাণ": "Amount", "পরিমাণ (টাকা) *": "Amount (Taka) *", "পরিশোধ": "Repaid", "পরিশোধিত": "Paid", "পাসওয়ার্ড পরিবর্তন (ইমেইলে লিংক)": "Reset password (email link)", "পিতার নাম": "Father's name", "পেশাগত তথ্য": "Professional details", "প্রতিষ্ঠান": "Institution", "প্রশ্নোত্তর (FAQ)": "FAQ", "প্রিন্ট": "Print", "প্রিন্টযোগ্য করযে হাসানাহ আবেদন পত্র": "Printable Karz Hasanah application", "প্রোফাইল ছবি আপলোড / পরিবর্তন": "Upload / change profile photo", "ফটো গ্যালারি": "Photo gallery", "ফরম প্রিন্ট": "Print form", "ফর্মের প্রিভিউ": "Form preview", "বকেয়া": "Due", "বকেয়া করয:": "Karz due:", "বকেয়া কিস্তি": "Due installments", "বর্তমান ঠিকানা": "Present address", "বর্তমান সঞ্চয় স্থিতি": "Current savings balance", "বিকল্প মোবাইল": "Alternative mobile", "বিকাশ": "bKash", "বিকাশ নম্বর": "bKash number", "বিবরণ": "Description", "বিবাহ ঋণ": "Marriage loan", "বিস্তারিত": "Details", "বিস্তারিত দেখুন →": "See details →", "ব্যক্তিগত তথ্য": "Personal details", "ব্যক্তিগত তথ্য ও লেনদেন বিবরণী": "Personal details & transaction statement", "ব্যাংক হিসাব নম্বর": "Bank account number", "ব্যাংক হিসাবের তথ্য": "Bank account details", "ব্যাংকের নাম": "Bank name", "মন্তব্য": "Remarks", "মাতার নাম": "Mother's name", "মাধ্যম": "Method", "মাস": "Month", "মাসিক কিস্তি": "Monthly installment", "মাসিক কিস্তি (৳)": "Monthly installment (৳)", "মাসিক কিস্তির অবস্থা": "Monthly installment status", "মাসিক সঞ্চয়": "Monthly savings", "মূল ওয়েবসাইট": "Main website", "মোট করয গ্রহণ:": "Total karz received:", "মোট করয বিতরণ": "Total karz disbursed", "মোট জমা": "Total deposits", "মোট পরিশোধ": "Total repaid", "মোট মেয়াদ": "Total period", "মোট সঞ্চয়": "Total savings", "মোবাইল": "Mobile", "মোবাইল ব্যাংকিং": "Mobile banking", "যোগদান": "Joined", "রকেট নম্বর": "Rocket number", "রক্তের গ্রুপ": "Blood group", "রসিদ": "Receipt", "রাউটিং নম্বর": "Routing number", "রিফ্রেশ": "Refresh", "লগআউট": "Logout", "লিঙ্গ": "Gender", "শর্তাবলি ও নীতিমালা": "Terms & policies", "শাখার নাম": "Branch name", "শিক্ষা ঋণ": "Education loan", "শিক্ষাগত যোগ্যতা": "Education", "সংগঠনের সার্বিক চিত্র": "Organisation at a glance", "সকল প্রকল্প ও কার্যক্রমের ছবি": "Photos of all projects and activities", "সক্রিয়": "Active", "সক্রিয় সদস্য": "Active members", "সদস্য · লগইন আছে": "Member · logged in", "সদস্য আইডি:": "Member ID:", "সদস্য ফরম": "Member form", "সদস্য ফরম পূরণ:": "Member form completed:", "সদস্যপদ ও পেমেন্ট": "Membership & payment", "সদস্যপদে যোগদান": "Membership date", "সব": "All", "সব দেখুন": "See all", "সভাপতি": "President", "সম্পর্ক": "Relation", "সর্বশেষ নোটিশ": "Latest notices", "সাধারণ প্রশ্নোত্তর": "Frequently asked questions", "সাধারণ সম্পাদক": "General secretary", "সাম্প্রতিক জমা": "Recent deposits", "সিনিয়র শিক্ষক": "Senior teacher", "সহকারী শিক্ষক": "Assistant teacher", "সুদ / সার্ভিস চার্জ": "Interest / service charge", "স্টেটমেন্ট": "Statement", "স্টেটমেন্ট প্রিন্ট": "Print statement", "স্ত্রী/স্বামী": "Spouse", "স্থায়ী ঠিকানা": "Permanent address", "স্থিতি": "Balance", "স্বামী / স্ত্রীর নাম": "Spouse's name", "হালনাগাদ": "Up to date", "হিসাবধারীর নাম": "Account holder name", "হিসাবের ধরন": "Account type", "আমার চলমান করয": "My running karz", "করয পরিমাণ": "Karz amount", "পরবর্তী কিস্তি": "Next installment", "এখনো কোনো জমা নেই": "No deposits yet", "চলমান": "Running", "অপেক্ষমাণ": "Pending", "বাতিল": "Rejected", "টার্মিনেটেড": "Terminated", "এককালীন": "One-time", "অনুদান": "Donation", "এককালীন জমা": "One-time deposit", "সদস্য": "Member", "পুরুষ": "Male", "মহিলা": "Female", "আবেদন": "Application", "নোটিশ": "Notice", "PDF": "PDF", "Excel": "Excel", "ব্যাংক ট্রান্সফার": "Bank transfer", "রকেট": "Rocket", "নগদ (Nagad)": "Nagad", "সঞ্চয়ী (Savings)": "Savings", "চলতি (Current)": "Current", "ব্যাংক": "Bank", "নগদ": "Nagad", "উপায়": "Upay", "নগদ টাকা (Cash)": "Cash", "— বেছে নিন —": "— Select —", "বেছে নিন": "Select", "বন্ধ করুন": "Close", "বাতিল করুন": "Cancel", "সংরক্ষণ": "Save", "আপনার সদস্য প্রোফাইল এখনো সক্রিয় হয়নি": "Your member profile is not active yet", "ওয়েবসাইটে ফিরে যান": "Back to website", "সদস্য প্রোফাইল": "Member profile", "ঋণ অনুমোদনে কত সময় লাগে?": "How long does loan approval take?", "আমার সঞ্চয়ের হিসাব কীভাবে দেখব?": "How can I see my savings account?", "করযে হাসানাহ ঋণে কি কোনো সুদ বা সার্ভিস চার্জ আছে?": "Is there any interest or service charge on Karz Hasanah?", "কিস্তি দিতে দেরি হলে কি জরিমানা হবে?": "Is there a penalty for late installments?", "কে সদস্য হতে পারবেন?": "Who can become a member?", "না। যত টাকা ঋণ নেবেন, ঠিক তত টাকাই কিস্তিতে ফেরত দেবেন। কোনো সুদ, মুনাফা বা অতিরিক্ত চার্জ নেই।": "No. You repay exactly the amount you borrow, in installments. There is no interest, profit or extra charge.", "লগইন করে ‘আমার প্রোফাইল’-এ সঞ্চয়, করয, কিস্তি ও সব রসিদ দেখতে পারবেন।": "Log in and open ‘My profile’ to see your savings, karz, installments and all receipts.", "সংশ্লিষ্ট প্রতিষ্ঠানের শিক্ষক-শিক্ষিকারা কমিটির কাছে সদস্য ফরম জমা দিয়ে অনুমোদন সাপেক্ষে সদস্য হতে পারবেন।": "Teachers of the participating institutions can become members by submitting the membership form to the committee, subject to approval.", "সাধারণত কমিটির পরবর্তী সভায় সিদ্ধান্ত হয়। জরুরি চিকিৎসা ঋণ অগ্রাধিকার পায়। অবস্থা পোর্টালেই দেখা যাবে।": "Usually decided at the next committee meeting. Urgent medical loans get priority. You can follow the status in the portal.", "সুদ বা আর্থিক জরিমানা নেওয়া হয় না। তবে নিয়মিত কিস্তি না দিলে ভবিষ্যৎ ঋণের যোগ্যতা স্থগিত হতে পারে।": "No interest is charged. However, irregular installments may suspend eligibility for future loans.", "ছবি": "Photo", "সদস্য তালিকা": "Members", "পাসওয়ার্ড": "Password", "করযের তালিকা": "Karz list", "বকেয়া চাঁদা": "Contribution due", "উত্তোলন রসিদ": "Withdrawal receipt", "জমা রসিদ": "Deposit receipt", "কিস্তি রসিদ": "Installment receipt"}, DEN_RULES = [["^(.+) -এর ইতিমধ্যে একটি চলমান করয আছে \\(বকেয়া (.+)\\)।$", "$1 already has a running karz (due $2)."], ["^অর্থবছর (.+)$", "FY $1"], ["^(.+) মাসের চাঁদা$", "$1 contribution"], ["^মাসিক জমা — (.+)$", "Monthly deposit — $1"], ["^মাসিক জমা: (.+) মাস$", "Monthly deposits: $1 months"], ["^চলমান করয: (.+)টি$", "Running karz: $1"], ["^মোট করয: (.+)টি$", "Total karz: $1"], ["^কিস্তি: (.+)$", "Installments: $1"], ["^চলমান: (.+)$", "Running: $1"], ["^উত্তোলন সংখ্যা: (.+)$", "Withdrawals: $1"], ["^এককালীন: (.+)$", "One-time: $1"], ["^আসসালামু আলাইকুম, (.+)$", "Assalamu Alaikum, $1"], ["^(.+)টি ছবি$", "$1 photos"], ["^(.+) জন$", "$1"], ["^(.+) মাস$", "$1 months"], ["^(.+)টি$", "$1"], ["^(.+)% পরিশোধিত$", "$1% paid"], ["^বকেয়া কিস্তি (.+)$", "Overdue installment $1"]].map(function(r){ return [new RegExp(r[0]), r[1]]; });
var DEN_FRAG = [["ক্ষুদ্র ব্যবসা ঋণ", "Small business loan"], ["জরুরি সহায়তা ঋণ", "Emergency aid loan"], ["গৃহ মেরামত ঋণ", "Home repair loan"], ["চিকিৎসা ঋণ", "Medical loan"], ["শিক্ষা ঋণ", "Education loan"], ["বিবাহ ঋণ", "Marriage loan"], ["করযে হাসানাহ", "Karz Hasanah"]];
/* admin-panel English (added) */
(function(){ var A = {"মাসিক জমা": "Monthly deposits", "পরিশোধ ও কিস্তি": "Repayments", "সাধারণ খরচ": "General expenses", "বিনিয়োগ প্রকল্প": "Investment projects", "রিপোর্ট ও হিসাব": "Reports & accounts", "সেটিংস ও নিরাপত্তা": "Settings & security", "সেটিংস ও ভূমিকা": "Settings & roles", "অডিট লগ": "Audit log", "ব্যাকআপ ও রিস্টোর": "Backup & restore", "বাং": "বাং", "অ্যাডমিন · লগইন আছে": "Admin · logged in", "পাসওয়ার্ড ভুলে গেছি (ইমেইলে লিংক)": "Forgot password (email link)", "টিচার্স ওয়েলফেয়ার করযে হাসানাহ — হিসাব ড্যাশবোর্ড": "Teachers Welfare Karz Hasanah — Accounts dashboard", "সদস্যদের সঞ্চয়, করযে হাসানাহ বিতরণ, কিস্তি আদায় ও খরচের স্বচ্ছ হিসাব — শুরু থেকে আজ পর্যন্ত": "Transparent accounts of members' savings, Karz Hasanah disbursement, repayments and expenses — from the start to today", "সব অর্থবছর": "All fiscal years", "নতুন করয": "New karz", "খরচ": "Expense", "তহবিল স্থিতি (নগদ)": "Fund balance (cash)", "মোট সঞ্চয় জমা": "Total savings deposited", "আদায়যোগ্য কিস্তি": "Installments receivable", "সদস্যদের মোট বকেয়া চাঁদা": "Members' total due contributions", "আদায়যোগ্য মাসিক জমা": "Monthly deposits receivable", "চলতি মাসের জমা": "This month's deposits", "ফান্ডের খরচ": "Fund expenses", "অফিস ও ব্যবস্থাপনা": "Office & management", "মোট প্রদত্ত": "Total disbursed", "আদায়": "Collected", "বর্তমান পাওনা": "Currently receivable", "মেয়াদোত্তীর্ণ কিস্তি": "Overdue installments", "অপেক্ষমাণ আবেদন": "Pending applications", "ফান্ড পরিচালনা হিসাব": "Fund operation account", "সদস্যদের থেকে আলাদাভাবে নেওয়া পরিচালনা খরচ ও তা থেকে সাধারণ খরচ": "Operation fees collected separately from members, and general expenses paid from them", "খরচ ফান্ডে আদায়": "Collected into expense fund", "ঘাটতি (মূল তহবিল থেকে)": "Deficit (from main fund)", "আদায়ের চেয়ে খরচ বেশি": "Expenses exceed collections", "পরিচালনা তহবিলে অবশিষ্ট": "Remaining in operation fund", "ভবিষ্যৎ খরচের জন্য": "For future expenses", "খরচের হিসাব": "Expense account", "কোষাধ্যক্ষভিত্তিক নগদ হিসাব": "Cash by treasurer", "টাকা হস্তান্তর": "Hand over money", "হস্তান্তরের তালিকা": "Hand-over list", "কার কাছে": "Held by", "আদায় / গ্রহণ": "Collected / received", "প্রদান / খরচ": "Paid out / spent", "হস্তান্তর (+ / −)": "Hand-over (+ / −)", "এখন আছে": "In hand now", "(আপনি)": "(you)", "অনির্ধারিত (পুরোনো এন্ট্রি)": "Unassigned (old entries)", "ব্যাংক / মোবাইল ব্যাংকিং": "Bank / mobile banking", "মোট": "Total", "মিলেছে": "matches", "প্রত্যেক কোষাধ্যক্ষ নিজের লগইন থেকে যে জমা / কিস্তি নেন তা তাঁর হাতে ধরা হয়; যিনি করয, উত্তোলন বা খরচ দেন তাঁর হাত থেকে কমে। একজন অন্যজনকে বা ব্যাংকে টাকা দিলে “টাকা হস্তান্তর” এন্ট্রি দিন — এতে মোট তহবিল বদলায় না।": "Deposits and installments each treasurer takes from their own login are counted in their hand; karz, withdrawals or expenses they pay reduce it. When one hands money to another or to the bank, add a “Hand over money” entry — the total fund does not change.", "নতুন করযের আবেদন অনুমোদনের অপেক্ষায় আছে।": "new karz application(s) awaiting approval.", "এখনই দেখুন": "View now", "যারা এখনো মাসিক কিস্তি জমা দেননি": "Members who have not paid the monthly deposit yet", "সবাইকে রিমাইন্ডার": "Remind everyone", "ক্রমিক": "No.", "আইডি": "ID", "সদস্যের নাম": "Member name", "জমা": "Deposit", "বকেয়া মাস": "Due months", "রিমাইন্ডার": "Reminder", "সাম্প্রতিক মাসিক জমা": "Recent monthly deposits", "মেম্বার": "Member", "করযে হাসানাহ স্থিতি": "Karz Hasanah status", "সঞ্চয় জমা": "Savings deposited", "কিস্তি আদায়": "Installments collected", "করয বিতরণ": "Karz disbursed", "কিস্তি বকেয়া (মেয়াদোত্তীর্ণ)": "Installments overdue", "মোট বকেয়া": "Total due", "কিস্তি নিন": "Take installment", "নাম / আইডি / মোবাইল / রসিদ / টাকা দিয়ে খুঁজুন...": "Search by name / ID / mobile / receipt / amount...", "বাংলা / English": "বাংলা / English", "Firebase-এর সাথে লাইভ সংযুক্ত": "Live-connected to Firebase", "WhatsApp রিমাইন্ডার": "WhatsApp reminder", "সকল সদস্যের তথ্য ও হিসাব": "All members' details and accounts", "সকল সদস্যের জমা, করয, পরিশোধ ও বকেয়া": "Deposits, karz, repayments and dues of all members", "আইডি কার্ড": "ID cards", "নতুন সদস্য": "New member", "অনলাইন নিবন্ধন অনুরোধ": "Online registration requests", "নাম": "Name", "সদস্য করুন": "Make member", "সদস্য নং": "Member no.", "মোট করয": "Total karz", "বকেয়া করয": "Karz due", "প্রোফাইল দেখুন": "View profile", "সম্পাদনা": "Edit", "জমা গ্রহণ": "Receive deposit", "মাসিক সঞ্চয় ও অন্যান্য জমা": "Monthly savings and other deposits", "এ মাসের আদায়": "Collected this month", "আজকের আদায়": "Collected today", "মোট সঞ্চয় ও জমা": "Total savings & deposits", "এ মাসে জমা দেননি": "Not paid this month", "তাগাদা তালিকা": "Reminder list", "দেখুন": "View", "সব ধরন": "All types", "ফান্ড পরিচালনা খরচ": "Fund operation fee", "নতুন সদস্য ফি": "New member fee", "নতুন জমা গ্রহণ": "Receive new deposit", "জমার তালিকা": "Deposit list", "রসিদ নং": "Receipt no.", "মুছুন": "Delete", "করযে হাসানাহ তালিকা": "Karz Hasanah list", "সকল করয ও আবেদনের অবস্থা": "Status of all karz and applications", "মোট আদায়": "Total collected", "চলমান বকেয়া": "Running dues", "করযযোগ্য কোটা": "Lendable quota", "মেয়াদ / কিস্তি": "Term / installment", "কিস্তি আদায় ও বকেয়া": "Installment collection & dues", "মোট কিস্তি আদায়": "Total installments collected", "কিস্তি গ্রহণ": "Receive installment", "কিস্তি বকেয়া (Overdue)": "Installments overdue", "কিস্তি আদায়ের তালিকা": "Installment collection list", "খরচ হিসাব": "Expense accounts", "তহবিলের ব্যবস্থাপনা ব্যয়": "Fund management expenses", "ফান্ডের মোট খরচ": "Total fund expenses", "এ মাসের খরচ": "This month's expenses", "চলতি বছরের খরচ": "This year's expenses", "পরিচালনা তহবিলের স্থিতি": "Operation fund balance", "ঘাটতি — মূল তহবিল থেকে": "Deficit — from main fund", "নতুন খরচ": "New expense", "খরচের তালিকা": "Expense list", "ভাউচার": "Voucher", "খাত": "Category", "আপ্যায়ন": "Hospitality", "মাসিক সভা": "Monthly meeting", "প্রিন্টিং ও স্টেশনারি": "Printing & stationery", "রসিদ বই ছাপা": "Receipt book printing", "ইনভেস্টমেন্ট": "Investment", "হালাল বিনিয়োগ ও রিটার্ন": "Halal investments & returns", "মোট বিনিয়োগ": "Total invested", "চলমান বিনিয়োগ": "Running investments", "রিটার্ন প্রাপ্ত": "Returns received", "নিট লাভ / লোকসান": "Net profit / loss", "সমাপ্ত প্রকল্পে": "On completed projects", "শুধুমাত্র শরিয়াহসম্মত (মুদারাবা / মুশারাকা) হালাল বিনিয়োগ লিপিবদ্ধ করুন।": "Record only Shariah-compliant (Mudaraba / Musharaka) halal investments.", "নতুন বিনিয়োগ": "New investment", "বিনিয়োগের তালিকা": "Investment list", "প্রকল্প": "Project", "অংশীদার / বিবরণ": "Partner / details", "বিনিয়োগ": "Investment", "রিটার্ন": "Return", "রিপোর্ট ও গ্রাফ": "Reports & charts", "সম্পূর্ণ আর্থিক বিবরণী ও লেজার": "Full financial statements and ledger", "অর্থবছর": "Fiscal year", "মাসিক CSV": "Monthly CSV", "লেজার CSV": "Ledger CSV", "ব্যাকআপ": "Backup", "রিপোর্ট প্রিন্ট": "Print report", "তহবিল স্থিতি (বর্তমান)": "Fund balance (current)", "সঞ্চয় + খরচ ফান্ড (সদস্য ফি ও পরিচালনা) + কিস্তি + রিটার্ন": "Savings + expense fund (member fee & operation) + installments + returns", "করয + খরচ + উত্তোলন + বিনিয়োগ": "Karz + expenses + withdrawals + investments", "মাসিক আয়-ব্যয় বিবরণী": "Monthly income & expenditure", "পরিচালনা খরচ আদায়": "Operation fees collected", "বিনিয়োগ রিটার্ন": "Investment returns", "নিট": "Net", "সর্বমোট": "Grand total", "সদস্যভিত্তিক সারসংক্ষেপ": "Member-wise summary", "রসিদ / ভাউচার": "Receipt / voucher", "জমা (Dr)": "In (Dr)", "খরচ (Cr)": "Out (Cr)", "প্রারম্ভিক স্থিতি (Opening Balance)": "Opening balance", "নোটিশ প্রকাশ করলে ওয়েবসাইটের নোটিশ বোর্ড ও নিউজ টিকারে সাথে সাথে দেখাবে।": "Published notices appear instantly on the website's notice board and news ticker.", "নতুন নোটিশ": "New notice", "এখানে যুক্ত করা পর্ষদ সদস্যরা ওয়েবসাইটের “পরিচালনা কমিটি” অংশে দেখাবে।": "Board members added here appear in the website's “Management committee” section.", "পর্ষদ সদস্য যুক্ত করুন": "Add board member", "ছবি আপলোড": "Upload photo", "নতুন ছবি আপলোড": "Upload new photos", "একসাথে সর্বোচ্চ 20টি ছবি · ছবি নিজে থেকে ছোট করে সংরক্ষণ হবে": "Up to 20 photos at once · photos are resized automatically", "একসাথে সর্বোচ্চ ২০টি ছবি · ছবি নিজে থেকে ছোট করে সংরক্ষণ হবে": "Up to 20 photos at once · photos are resized automatically", "ছবি নির্বাচন করুন *": "Choose photos *", "এখানে চাপ দিয়ে ছবি বেছে নিন": "Tap here to choose photos", "প্রকল্প / অ্যালবাম *": "Project / album *", "ক্যাপশন (ঐচ্ছিক)": "Caption (optional)", "আপলোড করুন": "Upload", "যেমন: বার্ষিক সভা 2026": "e.g. Annual meeting 2026", "যেমন: বার্ষিক সভা ২০২৬": "e.g. Annual meeting 2026", "সেটিংস": "Settings", "সংগঠন ও সিস্টেম কনফিগারেশন": "Organisation & system configuration", "সংগঠনের তথ্য ও হিসাবের নিয়ম": "Organisation details & accounting rules", "সংগঠনের নাম (বাংলা)": "Organisation name (Bangla)", "সংগঠনের নাম (ইংরেজি)": "Organisation name (English)", "FY শুরুর মাস": "FY start month", "উপশিরোনাম": "Subtitle", "স্থাপিত সাল (যেমন 2023)": "Established (e.g. 2023)", "স্থাপিত সাল (যেমন ২০২৩)": "Established (e.g. 2023)", "স্থান": "Place", "অফিস সময় (ওয়েবসাইটে দেখাবে)": "Office hours (shown on website)", "লোগো লিংক (খালি রাখলে সংগঠনের নিজস্ব লোগো)": "Logo link (blank = organisation logo)", "সদস্য আইডির প্রিফিক্স": "Member ID prefix", "ডিফল্ট মাসিক চাঁদা (৳)": "Default monthly contribution (৳)", "করযযোগ্য কোটা (%)": "Lendable quota (%)", "সর্বোচ্চ কিস্তির মেয়াদ (মাস)": "Maximum installment term (months)", "সর্বোচ্চ করয পরিমাণ (৳)": "Maximum karz amount (৳)", "আবেদনের জন্য ন্যূনতম সঞ্চয় (মাস)": "Minimum savings to apply (months)", "একজন সর্বোচ্চ কতজনের জামিনদার হতে পারবেন": "Maximum loans one member may guarantee", "ফান্ড পরিচালনা খরচ — ডিফল্ট পরিমাণ (৳)": "Fund operation fee — default amount (৳)", "নতুন সদস্য ফি — এককালীন (৳)": "New member fee — one-time (৳)", "WhatsApp নম্বর (ওয়েবসাইটের ভাসমান বাটনের জন্য)": "WhatsApp number (for the website's floating button)", "প্রশ্নোত্তর (প্রতি লাইনে: প্রশ্ন || উত্তর) — খালি রাখলে ডিফল্ট": "FAQ (one per line: question || answer) — blank = default", "শর্তাবলি (প্রতি লাইনে একটি ধারা) — খালি রাখলে নীতিমালার 24টি ধারা ব্যবহার হবে": "Terms (one clause per line) — blank = the 24 policy clauses", "শর্তাবলি (প্রতি লাইনে একটি ধারা) — খালি রাখলে নীতিমালার ২৪টি ধারা ব্যবহার হবে": "Terms (one clause per line) — blank = the 24 policy clauses", "ইউজার অ্যাকাউন্ট ও রোল": "User accounts & roles", "রোল": "Role", "আপনি": "You", "এডমিন": "Admin", "এডমিন করুন": "Make admin", "সদস্য করুন ": "Make member", "নিরাপত্তা ও ডেটা": "Security & data", "পাসওয়ার্ড পরিবর্তনের ইমেইল পাঠান": "Send password-change email", "সম্পূর্ণ ডেটা ব্যাকআপ (JSON)": "Full data backup (JSON)", "খালি রাখুন — ওয়েবসাইটের নীতিমালা পেজের 24টি ধারা নিজে থেকেই ব্যবহার হবে": "Leave blank — the website's 24 policy clauses are used automatically", "খালি রাখুন — ওয়েবসাইটের নীতিমালা পেজের ২৪টি ধারা নিজে থেকেই ব্যবহার হবে": "Leave blank — the website's 24 policy clauses are used automatically", "তথ্যের নিরাপত্তা কপি ও পুনরুদ্ধার": "Safety copy and recovery of data", "ব্যাকআপ নিন": "Take backup", "সব সদস্য, জমা, করয, কিস্তি, খরচ, বিনিয়োগ, নোটিশ, গ্যালারি, সেটিংস ও অডিট লগ — সবকিছু একটি ফাইলে আপনার কম্পিউটার বা ফোনে ডাউনলোড হবে।": "All members, deposits, karz, installments, expenses, investments, notices, gallery, settings and audit log — everything downloads as one file to your computer or phone.", "সর্বশেষ ব্যাকআপ:": "Last backup:", "এখনো নেওয়া হয়নি": "Not taken yet", "গ্যালারির বড় ছবি ও নোটিশের ফাইল বাদ দিন (ফাইল ছোট হবে)": "Skip large gallery photos and notice files (smaller file)", "এখনই ব্যাকআপ ডাউনলোড করুন": "Download backup now", "ব্যাকআপ থেকে রিস্টোর": "Restore from backup", "আগে ডাউনলোড করা ব্যাকআপ ফাইল (.json) — ওয়েবসাইট থেকে নেওয়া বা ইমেইলে আসা — বেছে নিন। ফাইলে কী কী আছে আগে দেখাবে, তারপর আপনি নিশ্চিত করলে রিস্টোর হবে।": "Choose a backup file (.json) downloaded earlier — from the website or the monthly email. Its contents are shown first; it is restored only after you confirm.", "ব্যাকআপ ফাইল বেছে নিন": "Choose backup file", "প্রতি ৭ দিনে নিজে থেকে ইমেইলে ব্যাকআপ": "Automatic backup by email every 7 days", "ওয়েবসাইট নিজে ইমেইল পাঠাতে পারে না, তাই আপনার Google অ্যাকাউন্টের ফ্রি": "The website cannot send email itself, so your Google account's free", "প্রতি মাসের 1 তারিখ সকাল 9টায় সব তথ্যের ব্যাকআপ নিয়ে এবং ওয়েবসাইটের “বার্তা পাঠান” ফর্মের প্রতিটি বার্তা (10 মিনিট পরপর)": "takes a full backup of all data every 7 days (checked daily at 9 AM) and sends every message from the website's “Send message” form (every 10 minutes)", "প্রতি ৭ দিনে (সকাল ৯টায় পরীক্ষা করে) সব তথ্যের ব্যাকআপ নিয়ে এবং ওয়েবসাইটের “বার্তা পাঠান” ফর্মের প্রতিটি বার্তা (১০ মিনিট পরপর)": "takes a full backup of all data every 7 days (checked daily at 9 AM) and sends every message from the website's “Send message” form (every 10 minutes)", "-এ পাঠাবে এবং Google Drive-এর “করযে হাসানাহ Backups” ফোল্ডারে জমা রাখবে। একবার চালু করলেই হবে:": "and keeps it in the “Karz Hasanah Backups” folder on Google Drive. Set it up once:", "খুলে নতুন প্রজেক্ট তৈরি করুন (যে Gmail দিয়ে Firebase খুলেছেন সেটি দিয়ে)।": "and create a new project (with the Gmail you used for Firebase).", "বাম পাশের ⚙️": "On the left ⚙️", "চালু করুন।": "turn it on.", "নিচের": "Copy the", "কপি করে Code.gs ফাইলে বসান, আর": "below into the Code.gs file, and copy", "কপি করে appsscript.json ফাইলে বসান। Save (💾) চাপুন।": "into the appsscript.json file. Press Save (💾).", "উপরের ফাংশন তালিকা থেকে": "From the function list at the top choose", "বেছে": "", "চাপুন → অনুমতি (Allow) দিন।": "press → Allow.", "কয়েক মিনিটের মধ্যে প্রথম ব্যাকআপ ইমেইল আসবে। এরপর প্রতি ৭ দিনে নিজে থেকেই আসবে।": "The first backup email arrives within minutes, then automatically every 7 days.", "Code.gs কপি": "Copy Code.gs", "appsscript.json কপি": "Copy appsscript.json", "দুটো ফাইল ডাউনলোড": "Download both files", "সকল যোগ, পরিবর্তন ও মুছে ফেলার স্থায়ী রেকর্ড": "Permanent record of every addition, change and deletion", "এডমিনের প্রতিটি যোগ, পরিবর্তন ও মুছে ফেলার রেকর্ড এখানে স্থায়ীভাবে থাকে — কেউ মুছতে পারে না। ভুল এন্ট্রি হলে": "Every admin addition, change and deletion is kept here permanently — nobody can delete it. For a wrong entry, pressing", "“আগের অবস্থায় ফেরান”": "“Restore previous state”", "চাপলে কাজটি উল্টে যাবে, আর সেটিও লগে লেখা থাকবে।": "reverses it, and that is logged too.", "সব ধরনের কাজ": "All actions", "যোগ": "Added", "পরিবর্তন": "Changed", "মুছে ফেলা": "Deleted", "সব বিভাগ": "All sections", "এখনো কোনো রেকর্ড নেই।": "No records yet.", "সদস্য *": "Member *", "— সদস্য নির্বাচন করুন —": "— Select member —", "জামিনদার সদস্য *": "Guarantor member *", "প্রক্রিয়া": "Process", "সরাসরি অনুমোদন ও বিতরণ": "Approve and disburse now", "আবেদন হিসেবে রাখুন": "Keep as application", "তহবিল স্থিতি": "Fund balance", "সংরক্ষণ করুন": "Save", "সদস্য ফি নিন": "Take member fee", "হিসাব বিবরণী (স্টেটমেন্ট)": "Account statement", "করযে হাসানাহ প্রদান": "Give Karz Hasanah", "ছবি আপলোড / পরিবর্তন": "Upload / change photo", "সদস্য আইডি কার্ড": "Member ID card", "লগইন অ্যাকাউন্ট খুলুন": "Create login account", "লগইন লিংক আবার পাঠান": "Resend login link", "সদস্যপদ বাতিল (Terminate)": "Terminate membership", "পুনরায় সক্রিয় করুন": "Reactivate", "সদস্য ফরম হালনাগাদ": "Update member form", "রসিদ নম্বর স্বয়ংক্রিয়ভাবে তৈরি হবে": "Receipt number is generated automatically", "জমার ধরন": "Deposit type", "শুরুর মাস": "Starting month", "কয় মাসের জমা": "Number of months", "প্রতি মাসে / মোট পরিমাণ (৳) *": "Per month / total amount (৳) *", "জমার তারিখ": "Deposit date", "মাস": "Month", "মোট জমা": "Total deposit", "আমার সঞ্চয় স্থিতি": "My savings balance", "সঞ্চয় স্থিতি": "Savings balance", "জমা নিশ্চিত করুন": "Confirm deposit", "সঞ্চয় উত্তোলন": "Savings withdrawal", "সঞ্চয় স্থিতি": "Savings balance", "উত্তোলনের পরিমাণ (৳) *": "Withdrawal amount (৳) *", "সদস্যপদ বাতিল — সঞ্চয় ফেরত": "Membership ended — savings returned", "আংশিক উত্তোলন": "Partial withdrawal", "করয সমন্বয়": "Karz adjustment", "উত্তোলন নিশ্চিত করুন": "Confirm withdrawal", "নাম (বাংলা) *": "Name (Bangla) *", "সদস্যপদে যোগদান *": "Joined *", "মাসিক কিস্তি (৳) *": "Monthly installment (৳) *", "সামনের দিক": "Front", "পেছনের দিক": "Back", "PNG ডাউনলোড": "Download PNG", "PDF ডাউনলোড": "Download PDF", "প্রিন্ট": "Print", "ইংরেজি নাম না থাকলে বাংলা নাম দেখাবে — \"সম্পাদনা\" থেকে \"নাম (ইংরেজি)\" দিন।": "Without an English name the Bangla name is shown — add “Name (English)” from “Edit”.", "এক ভাউচারে এক বা একাধিক জিনিসের খরচ লিখুন — মোট টাকা নিজে থেকে হিসাব হবে": "Enter one or more items in one voucher — the total is calculated automatically", "অফিস খরচ": "Office expense", "যাতায়াত": "Travel", "ব্যাংক চার্জ": "Bank charge", "ওয়েবসাইট ও প্রযুক্তি": "Website & technology", "প্রাপক / দোকান": "Payee / shop", "খরচের বিবরণ (জিনিস, পরিমাণ, দর)": "Expense details (item, quantity, rate)", "জিনিস / বিবরণ": "Item / description", "দর (৳)": "Rate (৳)", "আরও সারি": "More rows", "তালিকা পেস্ট করুন": "Paste a list", "মোট:": "Total:", "ফরম্যাট: নাম, পরিমাণ, দর — অথবা শুধু নাম, টাকা": "Format: name, quantity, rate — or just name, amount", "সারিতে বসান": "Put into rows", "মন্তব্য (ঐচ্ছিক)": "Note (optional)", "খরচ সংরক্ষণ": "Save expense", "যেমন: রসিদ বই": "e.g. receipt book", "সারি মুছুন": "Delete row", "প্রতি লাইনে একটি জিনিস — যেমন: রসিদ বই, 5, 120 কলম, 20, 10 চা-নাস্তা, 350": "One item per line — e.g.:\nReceipt book, 5, 120\nPens, 20, 10\nTea & snacks, 350", "প্রতি লাইনে একটি জিনিস — যেমন: রসিদ বই, ৫, ১২০ কলম, ২০, ১০ চা-নাস্তা, ৩৫০": "One item per line — e.g.:\nReceipt book, 5, 120\nPens, 20, 10\nTea & snacks, 350", "শরিয়াহসম্মত হালাল বিনিয়োগ": "Shariah-compliant halal investment", "প্রকল্পের নাম *": "Project name *", "বিনিয়োগের পরিমাণ (৳) *": "Investment amount (৳) *", "অংশীদার / প্রতিষ্ঠান": "Partner / organisation", "চুক্তির ধরন": "Contract type", "মুদারাবা": "Mudaraba", "মুশারাকা": "Musharaka", "অন্যান্য হালাল": "Other halal", "বিনিয়োগ সংরক্ষণ": "Save investment", "ওয়েবসাইটে সাথে সাথে প্রকাশিত হবে": "Published on the website immediately", "শিরোনাম *": "Title *", "বিস্তারিত *": "Details *", "ছবি বা PDF সংযুক্ত করুন (ঐচ্ছিক, সর্বোচ্চ 700 KB PDF)": "Attach a photo or PDF (optional, PDF up to 700 KB)", "ছবি বা PDF সংযুক্ত করুন (ঐচ্ছিক, সর্বোচ্চ ৭০০ KB PDF)": "Attach a photo or PDF (optional, PDF up to 700 KB)", "অথবা ফাইলের লিংক (Google Drive ইত্যাদি)": "Or a file link (Google Drive etc.)", "প্রকাশ করুন": "Publish", "নাম *": "Name *", "পদ *": "Position *", "ক্রম": "Order", "সভাপতি / কোষাধ্যক্ষ ...": "President / treasurer ...", "সদস্য নং *": "Member no. *", "যোগদানের তারিখ *": "Joining date *", "নমিনি ও সম্পর্ক": "Nominee & relation", "নতুন সদস্য ফি নেওয়া হয়েছে": "New member fee received", "ওয়েবসাইট ও রক্ষণাবেক্ষণ খরচ বাবদ এককালীন — টাকা খরচ ফান্ডে জমা হবে, সঞ্চয়ে নয়": "One-time, for website & maintenance — goes to the expense fund, not savings", "পরিমাণ (৳)": "Amount (৳)", "এক কোষাধ্যক্ষ থেকে অন্যজনকে বা ব্যাংকে — মোট তহবিল বদলায় না": "From one treasurer to another or to the bank — total fund does not change", "কার কাছ থেকে *": "From *", "কাকে / কোথায় *": "To *", "পরিমাণ (৳) *": "Amount (৳) *", "নগদ হাতে হাতে": "Cash in hand", "হস্তান্তরের পর": "After hand-over", "মোট তহবিল স্থিতি": "Total fund balance", "হস্তান্তর সংরক্ষণ": "Save hand-over", "পরিশোধের পর বকেয়া ও স্ট্যাটাস স্বয়ংক্রিয়ভাবে হালনাগাদ হবে": "Due and status update automatically after payment", "চলমান করয *": "Running karz *", "— চলমান করয নির্বাচন করুন —": "— Select running karz —", "কিস্তির পরিমাণ (৳) *": "Installment amount (৳) *", "করয নির্বাচন করুন": "Select a karz", "কিস্তি নিশ্চিত করুন": "Confirm installment", "তারিখ": "Date", "মাধ্যম": "Method", "মন্তব্য": "Note", "পরিমাণ": "Amount", "অবস্থা": "Status", "সদস্য": "Member", "বাতিল": "Cancel", "সংরক্ষণ": "Save", "বন্ধ করুন": "Close", "রসিদ দেখুন (প্রিন্ট / PDF)": "View receipt (print / PDF)", "নগদ (Cash)": "Cash", "বিকাশ": "bKash", "নগদ (Nagad)": "Nagad", "রকেট": "Rocket", "ব্যাংক ট্রান্সফার": "Bank transfer", "মাসিক সঞ্চয়": "Monthly savings", "এককালীন জমা": "One-time deposit", "অনুদান": "Donation", "চলমান": "Running", "পরিশোধিত": "Repaid", "অপেক্ষমাণ": "Pending", "সক্রিয়": "Active", "টার্মিনেটেড": "Terminated", "রসিদ": "Receipt", "ধরন": "Type", "বিবরণ": "Description", "করয নং": "Karz no.", "উত্তোলন": "Withdrawal", "পরিশোধ": "Repaid", "বকেয়া": "Due", "জামিনদার": "Guarantor", "মাসিক কিস্তি": "Monthly installment", "নতুন সদস্য যুক্ত হয়েছে": "New member added", "ছবি": "Photo", "পিতার নাম": "Father's name", "মোবাইল": "Mobile", "ইমেইল": "Email", "NID নম্বর": "NID number", "প্রতিষ্ঠান": "Institution", "ঠিকানা": "Address", "পদবি": "Designation", "আগের করযের সঙ্গে যোগ করুন": "Add to the previous karz", "নতুন আলাদা করয হিসেবে দিন": "Give as a new separate karz", "অতিরিক্ত মেয়াদ (মাস) — ঐচ্ছিক": "Extra term (months) — optional", "এখন যোগ হবে": "Adding now", "নতুন মোট করয": "New karz total", "মোট বকেয়া হবে": "Total due will be", "নতুন মাসিক কিস্তি": "New monthly installment", "বাকি কিস্তি": "Remaining installments", "শেষ মাস": "Final month", "মাসিক কিস্তি ": "Monthly installment", "মোট মেয়াদ": "Total term", "সুদ / সার্ভিস চার্জ": "Interest / service charge", "মোট পরিশোধ": "Total repayment", "সতর্কতা": "Warning", "জুলা": "Jul", "আগ": "Aug", "সেপ্টে": "Sep", "অক্টো": "Oct", "নভে": "Nov", "ডিসে": "Dec", "জানু": "Jan", "ফেব্রু": "Feb", "এপ্রি": "Apr", "অনলাইন আবেদন": "Online applications", "আবেদন": "Application", "অনুমোদন": "Approve", "বাতিল করুন": "Reject", "অর্থবছর শুরুর মাস": "FY start month"};
Object.assign(DEN, {"অ্যাপ সেটিংস": "App settings", "পেমেন্ট যাচাই": "Payment check", "সভা ও ভোট": "Meetings & polls", "সেটিংস": "Settings", "টাকা পাঠান": "Send payment info", "সংগঠনের হিসাব": "Organisation accounts", "মাসিক জমা বাকি": "Monthly dues pending", "করযের আবেদন": "Loan applications", "আমার পূর্ণ হিসাব": "My full account", "টাকা পাঠানোর তথ্য দিন": "Report a payment", "ব্যালেন্স দেখুন": "Tap for balance"}); for(var k in A){ if(DEN[k] === undefined) DEN[k] = A[k]; } DEN["।"] = "."; (function(){ var B = {"ইনবক্স / বার্তা": "Inbox / messages", "বার্তা (কোষাধ্যক্ষ)": "Messages (treasurer)", "সদস্য ও কোষাধ্যক্ষের মধ্যে সরাসরি বার্তা": "Direct messages between members and treasurers", "বকেয়াদের সবাইকে রিমাইন্ডার": "Remind everyone with dues", "＋ নতুন বার্তা — সদস্য বেছে নিন": "＋ New message — choose a member", "কথোপকথন খুঁজুন…": "Search conversations…", "রিমাইন্ডার": "Reminder", "প্রোফাইল": "Profile", "এখনো কোনো বার্তা নেই": "No messages yet", "নিচে লিখে প্রথম বার্তা পাঠান।": "Type below to send the first message.", "একটি কথোপকথন বেছে নিন": "Choose a conversation", "বামের তালিকা থেকে, অথবা “নতুন বার্তা” দিয়ে যেকোনো সদস্যকে লিখুন।": "From the list on the left, or write to any member with “New message”.", "এখনো কোনো কথোপকথন নেই।": "No conversations yet.", "কোষাধ্যক্ষ / পরিচালনা কমিটি": "Treasurer / management committee", "সাধারণত ২৪ ঘণ্টার মধ্যে উত্তর দেওয়া হয়": "Usually replied within 24 hours", "এখানে আপনার বার্তা লিখুন…": "Type your message here…", "পেমেন্ট রিমাইন্ডার": "Payment reminder", "পেমেন্ট বকেয়া আছে": "Payment overdue", "পেমেন্টের সময় হয়েছে": "Payment is due", "মোট দেয়": "Total payable", "কোষাধ্যক্ষের কাছে পরিশোধ করলে রিমাইন্ডারটি নিজে থেকেই চলে যাবে।": "The reminder disappears automatically once you pay the treasurer.", "কোষাধ্যক্ষকে বার্তা": "Message the treasurer", "ঠিক আছে": "OK", "আমার হিসাব দেখুন": "View my account", "করযের কিস্তি বকেয়া": "Karz installment overdue", "করযের কিস্তি দেওয়ার সময় হয়েছে": "Karz installment is due"}; for(var k in B){ if(DEN[k] === undefined) DEN[k] = B[k]; } })(); DEN["-এ পাঠাবে এবং Google Drive-এর “Karz Hasanah Backups” ফোল্ডারে জমা রাখবে। একবার চালু করলেই হবে:"] = "and keeps it in the “Karz Hasanah Backups” folder on Google Drive. Set it up once:"; })();
Object.assign(DEN, {"যাকাত ক্যালকুলেটর": "Zakat calculator", "যাকাত": "Zakat", "আল কুরআন": "Al-Quran", "আমার আয়-ব্যয়": "My income & expense", "আয়-ব্যয়": "Income & expense", "অভিযোগ": "Complaints", "মোবাইল টপআপ": "Mobile top-up", "দান ও সদকা": "Donation & sadaqah", "টপআপ ও দান": "Top-up & donation", "টপআপ ও দান-সদকা": "Top-up & donation", "ফান্ড ট্রান্সফার": "Fund transfer", "সেবাসমূহ": "Services", "ইসলামিক ও ব্যক্তিগত": "Islamic & personal", "নিসাব যাচাই ও প্রদেয় যাকাতের হিসাব": "Nisab check and zakat payable", "করযে হাসানাহ, ঋণ, সুদ ও দান সংক্রান্ত আয়াত": "Verses on qard hasan, debt, riba and charity", "ব্যক্তিগত দৈনিক হিসাব — শুধু আপনার জন্য": "Personal daily accounts — only for you", "করযে হাসানাহ সংক্রান্ত অভিযোগ ও তার উত্তর": "Complaints and replies", "সঞ্চয় থেকে মোবাইল রিচার্জ, ডোনেশন ও সদকা": "Mobile recharge, donation and sadaqah from savings", "সদস্য থেকে সদস্যকে করযে হাসানাহ — সঞ্চয় থেকে": "Member-to-member qard hasan — from savings", "আমার সম্পদ": "My assets", "সোনা ও রুপা": "Gold & silver", "বাদ যাবে (দেনা)": "Deductions (debts)", "প্রদেয় যাকাত (২.৫%)": "Zakat payable (2.5%)", "মোট যাকাতযোগ্য সম্পদ": "Total zakatable assets", "নিট সম্পদ": "Net assets", "বাদ: দেনা": "Less: debts", "নতুন করে হিসাব": "Reset", "হিসাব PDF / প্রিন্ট": "PDF / Print", "জেনে রাখুন": "Good to know", "আয়": "Income", "ব্যয়": "Expense", "উদ্বৃত্ত": "Surplus", "আজ": "Today", "এই মাস": "This month", "এই বছর": "This year", "সারাজীবন": "Lifetime", "খাতভিত্তিক ব্যয়": "Expenses by category", "এই তালিকার PDF": "PDF of this list", "নতুন অভিযোগ": "New complaint", "সমাধান": "Resolved", "বিবেচনাধীন": "Under review", "সমাধান হয়েছে": "Resolved", "উত্তর দিন": "Reply", "অভিযোগ ও পরামর্শ": "Complaints & suggestions", "সদস্যদের অভিযোগ": "Members' complaints", "ব্যবহারযোগ্য সঞ্চয়": "Usable savings", "টপআপের অনুরোধ": "Request top-up", "দান করুন": "Donate", "সম্পন্ন": "Completed", "সেবা সেটিংস": "Service settings", "আমার টপআপের অনুরোধ": "My top-up requests", "আমার দান ও সদকা": "My donations & sadaqah", "টপআপ ও দানের অনুরোধ": "Top-up & donation requests", "অনুমোদন দিন": "Approve", "নতুন ফান্ড ট্রান্সফার": "New fund transfer", "আমি দিয়েছি — পাওনা বাকি": "I lent — still to receive", "আমি নিয়েছি — ফেরত দিতে হবে": "I borrowed — to repay", "যাঁদের কাছ থেকে করয নিয়েছি": "Karz I received", "আমি যাঁদের করয দিয়েছি": "Karz I gave", "ফেরতের লেনদেন": "Repayments", "সঞ্চয় থেকে ফেরত দিন": "Repay from savings", "অনুমোদনের অপেক্ষায়": "Awaiting approval", "সদস্য থেকে সদস্যে করযে হাসানাহ": "Member-to-member qard hasan", "ফান্ড ট্রান্সফার (সদস্যকে করয)": "Fund transfer (karz to a member)"});
var DEN_LBL = {"চলমান করয": "Running karz", "কোটা": "Quota", "এন্ট্রি": "Entries", "কিস্তি আদায়": "Installments", "টার্মিনেটেড": "Terminated", "মোট": "Total", "খরচ": "Expense", "করযগ্রহীতা": "Borrowers", "ভাউচার": "Vouchers", "সঞ্চয় জমা": "Savings", "করয বিতরণ": "Karz disbursed", "মোট রসিদ": "Total receipts", "করয সংখ্যা": "Karz count", "পরিশোধিত করয": "Repaid karz", "তহবিল স্থিতি": "Fund balance", "মোট ভাউচার": "Total vouchers", "বছর": "Year", "প্রিন্টিং ও স্টেশনারি": "Printing & stationery", "আপ্যায়ন": "Hospitality", "অফিস খরচ": "Office expense", "যাতায়াত": "Travel", "ব্যাংক চার্জ": "Bank charge", "ওয়েবসাইট ও প্রযুক্তি": "Website & technology", "মাসিক সভা": "Monthly meeting", "প্রকল্প সংখ্যা": "Projects", "চলমান": "Running", "সমাপ্ত": "Completed", "করযযোগ্য কোটা": "Lendable quota", "প্রারম্ভিক স্থিতি": "Opening balance", "সর্বশেষ ব্যাকআপ": "Last backup", "সদস্য ফি": "Member fee", "পরিচালনা খরচ": "Operation fee", "বকেয়া": "Due", "এককালীন": "One-time"};
[["^মাসিক সঞ্চয় বকেয়া — (.+) মাস$", "Monthly savings overdue — $1 months"], ["^(.+) মাসের সঞ্চয় জমার সময় হয়েছে$", "Time to deposit savings for $1"], ["^(.+) কথোপকথন · (.+) অপঠিত$", "$1 conversations · $2 unread"], ["^(.+)-কে বার্তা লিখুন…$", "Write to $1…"], ["^অর্থবছর (.+) — মোট আয়$", "FY $1 — total income"], ["^অর্থবছর (.+) — মোট ব্যয়$", "FY $1 — total expenditure"], ["^অর্থবছর (.+) — নিট প্রবাহ$", "FY $1 — net flow"], ["^(.+) মাসের জমা আগেই আছে — বাদ দেওয়া হবে$", "$1 deposit already exists — will be skipped"], ["^আদায়ের (.+)% খরচ হয়েছে$", "$1% of collections spent"], ["^নির্বাচিত সময়ে যাদের কিস্তি বকেয়া আছে — (.+)$", "Members with dues in the selected period — $1"], ["^মাসিক আদায় ও বিতরণ \\(শেষ (.+) মাস\\)$", "Monthly collection & disbursement (last $1 months)"], ["^(.+) — মোট আয়$", "$1 — total income"], ["^(.+) — মোট ব্যয়$", "$1 — total expenditure"], ["^(.+) — নিট প্রবাহ$", "$1 — net flow"], ["^মাসভিত্তিক লেনদেন — অর্থবছর (.+)$", "Monthly transactions — FY $1"], ["^লেজার \\(ক্যাশ বুক\\) — অর্থবছর (.+)$", "Ledger (cash book) — FY $1"], ["^খরচ — (.+)$", "Expense — $1"], ["^সবার হাতের টাকা মিলিয়ে মোট তহবিল স্থিতি \\((.+)\\)-এর সাথে$", "Cash in everyone's hands together equals the fund balance ($1) —"], ["^মোট \\((.+)\\) আর তহবিল স্থিতি \\((.+)\\) মিলছে না — দয়া করে জানান।$", "Total ($1) and fund balance ($2) do not match — please report."], ["^\\((.+)টি · (.+)\\)$", "($1 · $2)"], ["^করযযোগ্য কোটা \\((.+)\\)$", "Lendable quota ($1)"], ["^নগদ স্থিতির (.+)$", "$1 of cash balance"], ["^(.+)টি কাজ$", "$1 actions"], ["^(.+)টি এন্ট্রি · মুছলে ৩০ সেকেন্ডের মধ্যে Undo করা যায়$", "$1 entries · deletions can be undone within 30 seconds"], ["^(.+) — এখন আছে$", "$1 — in hand now"], ["^(.+) — হস্তান্তরের পর$", "$1 — after hand-over"], ["^(.+) \\(অপরিবর্তিত\\)$", "$1 (unchanged)"]].reverse().forEach(function(r){ DEN_RULES.unshift([new RegExp(r[0]), r[1]]); });
DEN_FRAG = DEN_FRAG.concat([["(চলতি মাস)", "(current month)"], ["(চলতি)", "(current)"], ["(আগাম)", "(advance)"], ["সব সদস্য", "All members"], ["টার্মিনেটেড", "Terminated"], ["সক্রিয়", "Active"], ["টি রসিদ", " receipts"], ["টি ভাউচার", " vouchers"], ["সদস্য ফি", "Member fee"], ["পরিচালনা খরচ", "Operation fee"], ["পরিচালনা", "operation"], [" · বকেয়া ", " · due "], ["/মাস", "/month"]]);
/* English for screens added or missed earlier (display text only) */
Object.assign(DEN, {"করয লিমিট": "Karz limit", "ব্যাংক হিসাব": "Bank accounts", "বিজ্ঞাপন / ব্যানার": "Ads / banners", "হিসাব যাচাই": "Reconciliation", "অ্যাপ": "App", "করযে হাসানাহ অ্যাপ ডাউনলোড (Android)": "Download the Karz Hasanah app (Android)", "ভাষা / Language": "Language", "খুঁজুন": "Search", "বাংলা / English": "Bangla / English", "করযে হাসানাহ অ্যান্ড্রয়েড অ্যাপ ডাউনলোড": "Download the Karz Hasanah Android app", "আপডেট খুঁজুন": "Check for updates", "পূর্ণ পর্দা (F11)": "Full screen (F11)", "পূর্ণ পর্দা বন্ধ (F11)": "Exit full screen (F11)", "নতুন আপডেট এসেছে": "New update available", "সক্রিয় সদস্যদের জমা, করয, পরিশোধ ও বকেয়া": "Deposits, karz, repayments and dues of active members", "সবার লগইন": "Logins for all", "কথোপকথন ·": "Conversations ·", "অপঠিত": "Unread", "সবাইকে বার্তা": "Message everyone", "সদস্যদের বিকাশ / নগদ / ব্যাংকে পাঠানো টাকার তথ্য": "Payments members sent by bKash / Nagad / bank", "যাচাই বাকি": "Awaiting check", "অনুমোদিত": "Approved", "সেটিংসে “টাকা পাঠানোর নম্বর/হিসাব” লিখে দিন — সদস্যরা ফর্মে সেটি দেখতে পাবেন।": "Add the “payment number / account” in Settings — members will see it on the form.", "সদস্যদের পাঠানো টাকার তথ্য": "Payments sent by members", "ছবি নেই": "No image", "যাচাই চলছে": "Being checked", "কিসের": "For", "টাকা": "Amount", "নম্বর": "Number", "যাচাই করে রসিদ দিন": "Verify and issue receipt", "সভার নোটিশ, কার্যবিবরণী ও সদস্যদের মতামত": "Meeting notices, minutes and members' opinions", "ভোট / মতামত": "Votes / opinions", "সভা": "Meetings", "নতুন ভোট": "New vote", "চলছে": "Open", "ভোট শেষ করুন": "Close vote", "হ্যাঁ": "Yes", "না": "No", "মতামত নেই": "No opinion", "শেষ": "Closed", "একমত": "Agree", "একমত নই": "Disagree", "চলমান সদস্য-করয": "Running member karz", "ফেরত বাকি (মোট)": "Still to return (total)", "চালু": "On", "দাতা (যাঁর সঞ্চয় থেকে কাটা হবে)": "Giver (savings deducted from)", "গ্রহীতা (যাঁর সঞ্চয়ে জমা হবে)": "Receiver (savings credited to)", "দাতার ব্যবহারযোগ্য সঞ্চয় অনুরোধের চেয়ে কম।": "The giver's usable savings are less than the request.", "আইডি, নাম ও মোবাইল নম্বর মিলেছে": "ID, name and mobile number match", "হিসাবে যা হয়": "Effect on the accounts", "অনুমোদন দিলে দাতার সঞ্চয় থেকে “উত্তোলন” আর গ্রহীতার সঞ্চয়ে “জমা” রসিদ তৈরি হয় — তহবিলের মোট নগদ বদলায় না।": "On approval a “withdrawal” receipt is made from the giver's savings and a “deposit” receipt to the receiver's savings — the fund's total cash does not change.", "দাতা তাঁর ব্যবহারযোগ্য সঞ্চয়ের বেশি দিতে পারবেন না। গ্রহীতা ফেরত দিলে একইভাবে উল্টো দিকে রসিদ হয় এবং মূল করযের “বাকি” কমে যায়।": "A giver cannot give more than their usable savings. When the receiver pays back, receipts are made the other way round and the original karz's “remaining” goes down.", "আইডি, নাম ও মোবাইল নম্বর না মিললে অনুমোদন দেওয়া যাবে না।": "Cannot be approved unless ID, name and mobile number match.", "তথ্য না মিললে অনুমোদন দেওয়া যাবে না — বাতিল করে সদস্যকে সঠিক তথ্য দিয়ে আবার পাঠাতে বলুন": "Cannot be approved while details do not match — reject it and ask the member to send it again with correct details", "অপেক্ষমাণ অনুরোধ": "Pending requests", "মোট টপআপ (সম্পন্ন)": "Total top-ups (completed)", "মোট দান ও সদকা": "Total donations and sadaqah", "সদকা": "Sadaqah", "সঞ্চয়": "Savings", "ব্যবহারযোগ্য": "Usable", "অপারেটর": "Operator", "গ্রামীণফোন · প্রিপেইড": "Grameenphone · Prepaid", "রিচার্জ করেছি — সম্পন্ন": "Recharged — completed", "সদস্যের সঞ্চয় থেকে “উত্তোলন (মোবাইল টপআপ)” রসিদ হয়, তহবিলের নগদ কমে — কারণ রিচার্জের টাকা তহবিল থেকে দেওয়া হয়েছে।": "A “withdrawal (mobile top-up)” receipt is made from the member's savings and the fund's cash goes down — the recharge was paid from the fund.", "সঞ্চয় থেকে উত্তোলন এবং একই টাকা “পরিচালনা তহবিল”-এ অনুদান হিসেবে জমা হয় — তহবিলের মোট নগদ বদলায় না, শুধু সঞ্চয় থেকে পরিচালনা তহবিলে যায়।": "A withdrawal from savings, and the same amount is credited to the “operation fund” as a donation — total cash is unchanged; it only moves from savings to the operation fund.", "লক করা মাসে কোনো এন্ট্রি হবে না — আজকের তারিখে হিসাব হয়।": "No entries go into a locked month — entries are dated today.", "কপি": "Copy", "অভিযোগের উত্তর দিন ও অবস্থা হালনাগাদ করুন — সদস্য নোটিফিকেশন পাবেন।": "Reply to complaints and update their status — the member gets a notification.", "জমা / হিসাব": "Deposits / accounts", "লিমিট": "Limits", "কত টাকা পর্যন্ত করযে হাসানাহ নেওয়া যাবে": "How much Karz Hasanah can be taken", "করয দেওয়ার মতো তহবিল (কোটা)": "Fund available for karz (quota)", "চলমান করয বকেয়া": "Running karz due", "নীতিমালা অনুযায়ী সীমা": "Limits under the policy", "একজন সদস্য তাঁর মোট সঞ্চয়ের সর্বোচ্চ": "A member can take Karz Hasanah of up to", "পর্যন্ত করযে হাসানাহ নিতে পারবেন (শর্ত সাপেক্ষে)। অন্য সদস্যের কাছ থেকে ফান্ড ট্রান্সফারে পাওয়া (ফেরত না দেওয়া) টাকা নিজস্ব সঞ্চয় হিসেবে ধরা হয় না।": "their total savings (conditions apply). Money received from another member by fund transfer (not yet returned) is not counted as own savings.", "করয চলমান থাকলে বকেয়ার সমান সঞ্চয় আটকে থাকে — বাকিটুকু তোলা, টপআপ বা দান করা যায়।": "While a karz is running, savings equal to the due stay locked — the rest can be withdrawn, used for top-ups or donated.", "কিস্তির মেয়াদ সর্বোচ্চ": "Maximum installment period", "আবেদনের আগে অন্তত": "Before applying, at least", "সঞ্চয় থাকতে হবে।": "in savings is required.", "মাসিক জমা সর্বনিম্ন ৳ ১০০, সর্বোচ্চ ৳ ১,০০,০০০ (এক লক্ষ)।": "Monthly deposit: minimum ৳ 100, maximum ৳ 1,00,000 (one lakh).", "চলমান করযের বকেয়া থাকলে তা বাদ দিয়ে বাকিটুকু নেওয়া যাবে। চূড়ান্ত অনুমোদন পরিচালনা কমিটির।": "If a running karz is due, the rest after deducting it can be taken. Final approval rests with the operating committee.", "সদস্যভিত্তিক করয লিমিট": "Karz limit per member", "সর্বোচ্চ লিমিট": "Maximum limit", "এখন নেওয়া যাবে": "Available now", "ব্যাংকে জমা, উত্তোলন, লাভ ও চার্জ — সব ব্যাংক হিসাব এক জায়গায়": "Bank deposits, withdrawals, profit and charges — all bank accounts in one place", "হিসাব": "Account", "ব্যাংকে জমা": "Deposit to bank", "ব্যাংক লাভ": "Bank profit", "চার্জ / শুল্ক": "Charges / duty", "হিসাব থেকে হিসাবে": "Account to account", "নতুন ব্যাংক হিসাব": "New bank account", "মোট ব্যাংকে জমা": "Total deposited to bank", "সব হিসাব": "All accounts", "মোট ব্যাংক থেকে উত্তোলন": "Total withdrawn from bank", "এখন ব্যাংকে আছে": "In bank now", "হাতে নগদ (কোষাধ্যক্ষদের কাছে)": "Cash in hand (with treasurers)", "এখনো কোনো ব্যাংক হিসাব যোগ করা হয়নি।": "No bank account added yet.", "প্রথম ব্যাংক হিসাব যোগ করুন": "Add the first bank account", "ব্যাংক খাতা": "Bank book", "প্রিন্ট / PDF": "Print / PDF", "এন্ট্রি দিয়েছেন": "Entered by", "এখনো কোনো ব্যাংক লেনদেন নেই": "No bank transactions yet", "সম্পূর্ণ লেনদেন ইতিহাস (PDF)": "Complete transaction history (PDF)", "সকলের বার্ষিক স্টেটমেন্ট": "Yearly statement for all", "ব্যাংক লাভ − চার্জ": "Bank profit − charges", "আল কুরআনে করযে হাসানাহ": "Karz Hasanah in the Qur'an", "উত্তম ঋণ, ঋণের নীতিমালা, সুদ নিষেধ ও দান-সদকা সংক্রান্ত ২৮টি আয়াত — আরবি ও বাংলা অর্থসহ": "28 verses on the goodly loan, lending rules, the ban on riba and charity — Arabic text with Bengali meaning", "ঋণ লেনদেনের নীতিমালা": "Rules of lending", "সুদ নিষিদ্ধ": "Riba is forbidden", "দান, সদকা ও সহযোগিতা": "Charity, sadaqah and help", "উত্তম ঋণের বহুগুণ প্রতিদান ও সম্মানজনক পুরস্কার": "Manifold return and a noble reward for a goodly loan", "উত্তম ঋণে দ্বিগুণ প্রতিদান ও ক্ষমা": "Double return and forgiveness for a goodly loan", "সালাত, যাকাত ও উত্তম ঋণের নির্দেশ": "The command of salah, zakat and the goodly loan", "ঋণ লিখে রাখা ও সাক্ষী রাখার বিধান": "Writing down debts and having witnesses", "বন্ধক ও আমানত রক্ষা": "Pledges and keeping trusts", "অভাবী ঋণগ্রহীতাকে সময় দেওয়া": "Giving time to a debtor in hardship", "আমানত তার প্রাপকের কাছে পৌঁছে দেওয়া": "Returning trusts to their owners", "সুদের বকেয়া ছেড়ে দাও": "Give up what remains of riba", "চক্রবৃদ্ধি হারে সুদ খেয়ো না": "Do not consume riba, doubled and multiplied", "সুদ নয়, যাকাতেই প্রকৃত বৃদ্ধি": "Real growth is in zakat, not riba", "এক বীজে সাতশো দানা — দানের দৃষ্টান্ত": "One seed, seven hundred grains — the parable of charity", "দানের পর খোঁটা না দেওয়া": "Not reminding people of a gift", "উত্তম কথা ও ক্ষমা খোঁটাযুক্ত দানের চেয়ে ভালো": "Kind words and forgiveness are better than charity followed by hurt", "খোঁটা ও কষ্ট দিয়ে দান নষ্ট কোরো না": "Do not spoil charity with reminders and hurt", "গোপনে দান করা উত্তম": "Giving in secret is better", "দিনে-রাতে, গোপনে-প্রকাশ্যে দান": "Giving by night and day, secretly and openly", "সৎকাজে পরস্পরকে সাহায্য করো": "Help one another in good deeds", "অভাবী, এতিম ও বন্দীকে আহার দান": "Feeding the needy, the orphan and the captive", "যাকাতের আটটি খাত (ঋণগ্রস্তও অন্তর্ভুক্ত)": "The eight categories of zakat (debtors included)", "যাকাত সম্পদকে পবিত্র করে": "Zakat purifies wealth", "আরবি পাঠ: উসমানি লিপি (The Noble Qur’an Encyclopedia, quranenc.com) · বাংলা অর্থ: মাওলানা মুহিউদ্দীন খান (tanzil.net)। অনুবাদ অর্থের সহায়ক মাত্র — বিস্তারিত বোঝার জন্য তাফসির দেখুন।": "Arabic text: Uthmani script (The Noble Qur’an Encyclopedia, quranenc.com) · Bengali meaning: Maulana Muhiuddin Khan (tanzil.net). A translation only helps with the meaning — see a tafsir for details.", "ছোট লেখা": "Smaller text", "বড় লেখা": "Larger text", "শেয়ার": "Share", "সম্পদ পবিত্র করুন — নিসাব, যাকাতযোগ্য সম্পদ ও প্রদেয় যাকাত এক নজরে": "Purify your wealth — nisab, zakatable assets and zakat due at a glance", "সোনা-রুপার আজকের দাম এখনো দেওয়া হয়নি — নিচের ঘরে লিখুন অথবা “সেবা সেটিংস”-এ সবার জন্য সংরক্ষণ করুন।": "Today's gold and silver prices have not been set — enter them below, or save them for everyone in “Service settings”.", "হাতে নগদ টাকা": "Cash in hand", "ব্যাংক / বিকাশ / নগদ / সঞ্চয়পত্রে জমা": "In bank / bKash / Nagad / savings certificates", "করযে হাসানাহয় আমার সঞ্চয়": "My savings in Karz Hasanah", "ব্যবসার পণ্য (বর্তমান বিক্রয়মূল্য)": "Business stock (current sale value)", "অন্যের কাছে পাওনা (ফেরত পাওয়ার আশা আছে)": "Money owed to you (expected back)", "শেয়ার / বিনিয়োগ / বিক্রির জন্য কেনা জমি": "Shares / investments / land bought for resale", "অন্যান্য যাকাতযোগ্য সম্পদ": "Other zakatable assets", "সোনা (ভরি)": "Gold (bhori)", "ক্যারেট": "Carat", "২২ ক্যারেট সোনার দাম (প্রতি ভরি)": "22-carat gold price (per bhori)", "রুপা (ভরি)": "Silver (bhori)", "রুপার দাম (প্রতি ভরি)": "Silver price (per bhori)", "এখনই পরিশোধযোগ্য ঋণ / করযের বকেয়া": "Debts / karz due now", "শুধু এখন পরিশোধযোগ্য দেনা বাদ যাবে। দীর্ঘমেয়াদি ঋণের ক্ষেত্রে চলতি বছরের কিস্তি ধরুন।": "Only debts payable now are deducted. For long-term loans, count this year's installments.", "নিসাব যাচাইয়ের জন্য রুপার দাম লিখুন": "Enter the silver price to check nisab", "সোনার মূল্য": "Gold value", "রুপার মূল্য": "Silver value", "রুপার নিসাব (সাড়ে ৫২ ভরি)": "Silver nisab (52.5 bhori)", "নিসাব পরিমাণ সম্পদ এক চান্দ্র বছর (হিজরি বছর) মালিকানায় থাকলে তার ২.৫% যাকাত ফরজ হয়।": "If wealth at or above nisab is owned for one lunar (Hijri) year, 2.5% of it is due as zakat.", "নিসাব: সোনা সাড়ে ৭ ভরি (৮৭.৪৮ গ্রাম) অথবা রুপা সাড়ে ৫২ ভরি (৬১২.৩৬ গ্রাম)। শুধু সোনা থাকলে সোনার নিসাব, আর নগদ টাকা বা একাধিক ধরনের সম্পদ থাকলে রুপার নিসাব ধরা হয় (হানাফি মাযহাব)।": "Nisab: gold 7.5 bhori (87.48 g) or silver 52.5 bhori (612.36 g). With gold only, the gold nisab applies; with cash or mixed assets, the silver nisab applies (Hanafi school).", "বসবাসের বাড়ি, ব্যবহারের গাড়ি, আসবাব, পরিধেয় পোশাক ইত্যাদিতে যাকাত নেই।": "There is no zakat on the house you live in, a car you use, furniture, clothes and the like.", "এটি একটি সহায়ক হিসাব। নির্দিষ্ট মাসআলায় বিজ্ঞ আলেমের পরামর্শ নিন।": "This is a helper calculation. Ask a qualified scholar about specific cases.", "এই হিসাব শুধু আপনি দেখতে পারবেন — কোষাধ্যক্ষ বা অন্য কেউ নয়। করযে হাসানাহর হিসাবের সাথে এর কোনো সম্পর্ক নেই।": "Only you can see this calculation — not the treasurer or anyone else. It is not connected to the Karz Hasanah accounts.", "এক ক্লিকে PDF:": "PDF in one click:", "বছর": "Year", "করয লিমিট — সঞ্চয়ের কত গুণ": "Karz limit — how many times savings", "টাকা পাঠানোর নম্বর/হিসাব — সদস্যরা “টাকা পাঠানোর তথ্য দিন” ফর্মে দেখবেন": "Payment number / account — members see it on the “send payment details” form", "⚠ নিজে খোলা — ইমেইল যাচাই লাগবে": "⚠ Self-registered — e-mail verification needed", "মাস লক — পুরোনো হিসাব সুরক্ষা": "Month lock — protect past accounts", "মাসের হিসাব মিলিয়ে চূড়ান্ত হলে মাসটি লক করুন। লক করা মাসে কেউ নতুন এন্ট্রি, পরিবর্তন বা মুছে ফেলতে পারবে না — ওয়েবসাইট, অ্যাপ, এমনকি সার্ভারের নিয়মেও আটকে যাবে। দরকার হলে কারণ লিখে আবার খোলা যাবে, যা লগে থেকে যাবে।": "Once a month's accounts are reconciled and final, lock the month. Nobody can add, change or delete entries in a locked month — the website, the app and even the server rules block it. If needed it can be reopened with a reason, which stays in the log.", "গত মাস পর্যন্ত সব লক করুন": "Lock everything up to last month", "অ্যাপের নতুন সংস্করণ প্রকাশ": "Publish a new app version", "নতুন APK Google Drive-এ রেখে লিংকটি “Anyone with the link” করে এখানে দিন। পুরোনো সংস্করণের অ্যাপ খুললেই সদস্যরা “নতুন আপডেট আছে” দেখবেন এবং এক চাপে ডাউনলোড করতে পারবেন।": "Put the new APK on Google Drive, set the link to “Anyone with the link” and paste it here. Members opening an old version will see “update available” and can download it with one tap.", "এখন স্বয়ংক্রিয়": "Now automatic", "নতুন অ্যাপ তৈরি হলেই তা অফিসিয়াল রিলিজে চলে যায়, ৫ মিনিটের মধ্যে সবার ফোনে নোটিফিকেশন যায় এবং অ্যাপের ভেতর থেকেই আপডেট হয়। নিচের ঘর পূরণ করার দরকার নেই — শুধু বিকল্প (Drive) হিসেবে রাখা হলো।": "As soon as a new app is built it goes to the official release, everyone's phone is notified within 5 minutes, and it updates from inside the app. The fields below are not needed — they are kept only as an alternative (Drive).", "সংস্করণ নম্বর — APK ফাইলের নামে যা আছে": "Version number — as in the APK file name", "APK ডাউনলোড লিংক (Google Drive)": "APK download link (Google Drive)", "নতুন কী আছে (ঐচ্ছিক)": "What's new (optional)", "প্রকাশ করলে সবার ফোনে নোটিফিকেশন যাবে আর পুরোনো অ্যাপ খুললে আপডেটের পরামর্শ আসবে। কেউ “পরে করব” চাপলে পুরোনো অ্যাপই চালাতে পারবেন — একদিন পর আবার মনে করিয়ে দেওয়া হবে।": "Publishing notifies everyone's phone, and opening an old app suggests updating. Anyone who taps “later” can keep using the old app — they are reminded again after a day.", "নিরাপত্তা — ডিভাইস ও লগইন": "Security — devices and logins", "ফোন হারালে বা অন্য কেউ আপনার অ্যাকাউন্টে ঢুকেছে মনে হলে সব ডিভাইস থেকে লগআউট করে দিন, তারপর পাসওয়ার্ড বদলে নিন। চালু থাকা ডিভাইস সাথে সাথে, বন্ধ বা অফলাইন ডিভাইস পরের বার খুললেই লগআউট হবে।": "If a phone is lost or you think someone else got into your account, log out of all devices and then change your password. Devices that are on log out at once; devices that are off or offline log out the next time they open.", "আমার অ্যাকাউন্ট সব ডিভাইস থেকে লগআউট": "Log my account out of all devices", "ভূমিকা": "Role", "শেষবার সব-ডিভাইস লগআউট": "Last all-device logout", "লগআউট করান": "Log out", "বিকাশ (পার্সোনাল): 01XXXXXXXXX নগদ: 01XXXXXXXXX ইসলামী ব্যাংক হিসাব নং: …": "bKash (personal): 01XXXXXXXXX Nagad: 01XXXXXXXXX Islami Bank account no: …", "এই লগইনটি এডমিনের “লগইন তৈরি” বাটনে খোলা হয়নি। ইমেইল যাচাই না করা পর্যন্ত এটি কোনো সদস্যের হিসাব দেখতে পারবে না।": "This login was not created with the admin's “create login” button. Until its e-mail is verified it cannot see any member's account.", "হোমের স্লাইডারে যা দেখাবে — যোগ, সাজানো, লুকানো ও মুছে ফেলা": "What the home slider shows — add, reorder, hide and delete", "নতুন ব্যানার যোগ করুন": "Add a new banner", "ব্যানারের ছবি বেছে নিন (সবচেয়ে ভালো মাপ ১২০০ × ৪০০)": "Choose the banner image (best size 1200 × 400)", "শিরোনাম (ঐচ্ছিক)": "Title (optional)", "চাপলে কী হবে": "What happens on tap", "ওয়েবসাইট লিংক (শুধু “ওয়েবসাইট লিংক” বাছলে)": "Website link (only if “website link” is chosen)", "বর্তমান ব্যানার": "Current banners", "এখনো কোনো ব্যানার নেই। উপরে থেকে ছবি আপলোড করলে সবার হোমে স্লাইডার হিসেবে দেখাবে।": "No banners yet. Upload an image above and it shows as a slider on everyone's home.", "সব হিসাব মিলছে কি না — এক চাপে পরীক্ষা": "Do all accounts match? — check with one tap", "সব হিসাব মিলেছে ✓": "All accounts match ✓", "আবার যাচাই": "Check again", "যা যাচাই করা হয়": "What is checked", "প্রতিটি করযের পরিশোধিত অঙ্ক = তার কিস্তির রসিদের যোগফল, আর অবস্থা (চলমান / পরিশোধিত) ঠিক আছে কি না": "Each karz's paid amount = the sum of its installment receipts, and its status (running / repaid) is right", "কোনো সদস্যের সঞ্চয় ঋণাত্মক কি না, রসিদের সদস্য তালিকায় আছেন কি না": "No member's savings are negative, and every receipt's member is in the member list", "তহবিল ও হাতে নগদ ঋণাত্মক কি না, ফান্ড ট্রান্সফারের দুই দিক মিলছে কি না": "The fund and cash in hand are not negative, and both sides of fund transfers match", "একই রসিদ নম্বর, একই মাসের মাসিক জমা বা একই TrxID দুইবার হয়েছে কি না": "No receipt number, monthly deposit for the same month or TrxID appears twice", "PDF / প্রিন্ট": "PDF / Print", "আগের অবস্থায় ফেরান": "Restore previous state", "সম্পূর্ণ লেনদেনের ইতিহাস": "Complete transaction history", "শুরু থেকে আজ পর্যন্ত প্রতিটি লেনদেন — তারিখ, রসিদ, বিবরণ, নাম, আয়, ব্যয় ও চলমান স্থিতিসহ, অর্থবছর অনুযায়ী — এক PDF-এ।": "Every transaction from the start until today — with date, receipt, description, name, income, expense and running balance, by financial year — in one PDF.", "সম্পূর্ণ লেনদেন ইতিহাস ডাউনলোড (PDF)": "Download complete transaction history (PDF)", "প্রতিদিন নিজে থেকে Google Drive-এ ব্যাকআপ (প্রতি ৭ দিনে ইমেইলেও)": "Automatic daily backup to Google Drive (and by e-mail every 7 days)", "প্রতিদিনের স্বয়ংক্রিয় ব্যাকআপ এখনো চালু হয়নি — নিচের Apps Script কোডটি একবার বসিয়ে": "The daily automatic backup is not on yet — paste the Apps Script code below once and run", "চালান (আগে বসানো থাকলেও নতুন কোড দিয়ে বদলে দিন)।": "(replace it with the new code even if an older one is installed).", "বাতিল ও মুছে ফেলা সদস্য": "Terminated & deleted members", "এদের পুরনো জমা, উত্তোলন ও করযের হিসাব সংরক্ষিত আছে — সদস্য তালিকায় দেখানো হয় না": "Their past deposits, withdrawals and karz records are kept — they are not shown in the member list", "বার্ষিক স্টেটমেন্ট (PDF)": "Yearly statement (PDF)", "সদস্য মুছুন (অ্যাকাউন্ট ডিলিট)": "Delete member (account)", "সদস্যপদ বাতিল": "Membership terminated", "বার্ষিক স্টেটমেন্ট": "Yearly statement", "যে অর্থবছরের হিসাব চান সেটি বেছে নিন": "Choose the financial year you want", "স্টেটমেন্ট তৈরি করুন (PDF)": "Create statement (PDF)", "সকল সদস্যকে বার্তা": "Message to all members", "সবাইকে পাঠান": "Send to all", "বার্তা লিখুন…": "Write a message…", "মুছে ফেলা": "Deleted", "অ্যাপ ডাউনলোড": "App download", "উত্তোলন": "Withdrawal", "সঞ্চয় স্থিতি": "Savings balance", "ছোট করুন": "Minimise", "বন্ধ করুন": "Close", "কোনো বাতিল বা মুছে ফেলা সদস্য নেই": "No terminated or deleted members", "এখনো কোনো সক্রিয় সদস্য নেই — উপরের “নতুন সদস্য” বাটন চাপুন": "No active members yet — press “New member” above", "অ্যাকাউন্ট মুছে ফেলা হয়েছে — হিসাবের রেকর্ড “বাতিল ও মুছে ফেলা” তালিকায় সংরক্ষিত।": "Account deleted — its records are kept in the “Terminated & deleted” list."});
Object.assign(DEN_LBL, {"ব্যাংকে": "In bank", "হাতে": "In hand", "সদস্যদের সঞ্চয় স্থিতি": "Members' savings balance", "লাভ": "Profit", "চার্জ": "Charges", "মোট তহবিল": "Total fund", "মোট ভোট": "Total votes", "নাম মেলেনি — রেকর্ডে": "Name does not match — on record", "মোবাইল নম্বর মেলেনি — রেকর্ডে": "Mobile does not match — on record", "টপআপ": "Top-up", "দান": "Donation", "একবারে সর্বোচ্চ করয": "Maximum karz at a time", "কোটা": "Quota"});
[["^বাতিল ও মুছে ফেলা \\(([০-৯]+)\\)$", "Terminated & deleted ($1)"], ["^সক্রিয় সদস্য \\(([০-৯]+)\\)$", "Active members ($1)"], ["^([০-৯]+) জন সক্রিয় সদস্যের ইনবক্সে যাবে · অ্যাপে নোটিফিকেশন যাবে$", "Goes to the inbox of $1 active members · app notification is sent"], ["^([০-৯]+)টি চলমান করয$", "$1 running karz"], ["^([০-৯.]+) গুণ$", "$1×"], ["^ফান্ড ট্রান্সফার \\(করয\\) — (.+)$", "Fund transfer (karz) — $1"], ["^(.+) · সঞ্চয় (৳ [০-৯,]+) · ব্যবহারযোগ্য$", "$1 · Savings $2 · usable"], ["^ট্রান্সফারে পাওয়া (৳ [০-৯,]+) বাদে$", "Excluding $1 received by transfer"], ["^সদস্য ফি (৳ [০-৯,]+) · দান (৳ [০-৯,]+)$", "Member fee $1 · Donation $2"], ["^তহবিল (৳ [০-৯,]+) · ব্যাংকে (৳ [০-৯,]+) · হাতে (৳ [০-৯,]+) · চলমান করয বকেয়া (৳ [০-৯,]+)$", "Fund $1 · In bank $2 · In hand $3 · Running karz due $4"], ["^মোট জমা (৳ [০-৯,]+) · কিস্তি ([০-৯]+)$", "Total deposit $1 · Installments $2"], ["^করযের কিস্তি · (.+)$", "Karz installment · $1"], ["^([০-৯]+) / ([০-৯]+) সক্রিয় সদস্য$", "$1 / $2 active members"], ["^তহবিলের ([০-৯.]+)%$", "$1% of fund"], ["^আরও ([০-৯]+)টি পরিবর্তন…$", "$1 more changes…"], ["^অ্যাকাউন্ট মুছে ফেলা হয়েছে: (.+) — ব্যক্তিগত তথ্য ও লগইন নেই, শুধু হিসাবের রেকর্ড সংরক্ষিত।$", "Account deleted: $1 — no personal details or login; only the account records are kept."]].reverse().forEach(function(r){ DEN_RULES.unshift([new RegExp(r[0]), r[1]]); });
var MON_EN = ["January","February","March","April","May","June","July","August","September","October","November","December"];
function denText(o){
  var k = o.replace(/\s+/g, " ").trim(); if(!k) return o;
  var lead = (o.match(/^\s*/) || [""])[0], trail = (o.match(/\s*$/) || [""])[0];
  if(DEN[k] !== undefined) return lead + DEN[k] + trail;
  if(EN[k] !== undefined) return lead + EN[k] + trail;
  var t = k, lm = /^([^:]{1,40}):\s*(.*)$/.exec(k);
  if(lm && (DEN_LBL[lm[1]] || DEN[lm[1]])) return lead + (DEN_LBL[lm[1]] || DEN[lm[1]]) + ":" + (lm[2] ? " " + (/[ঀ-৿]/.test(lm[2].replace(/৳/g, "")) ? denText(lm[2]) : enD(lm[2])) : "") + trail;
  for(var i = 0; i < DEN_RULES.length; i++){ var R = DEN_RULES[i]; if(R[0].test(t)){ t = t.replace(R[0], R[1]); break; } }
  t = t.replace(/(?<![\u0980-\u09FF])(জানুয়ারি|ফেব্রুয়ারি|মার্চ|এপ্রিল|মে|জুন|জুলাই|আগস্ট|সেপ্টেম্বর|অক্টোবর|নভেম্বর|ডিসেম্বর)(?![\u0980-\u09FF])/g, function(x){ return MON_EN[MON.indexOf(x)] || x; });
  DEN_FRAG.forEach(function(F){ if(t.indexOf(F[0]) >= 0) t = t.split(F[0]).join(F[1]); });
  t = t.replace(/ টাকা মাত্র/g, " taka only");
  if(/[ঀ-৿]/.test(t.replace(/৳/g, ""))) t = t.split(/( — | · )/).map(function(x){ var y = x.trim(); return DEN[y] !== undefined ? DEN[y] : x; }).join("");
  return lead + enD(t) + trail;
}
function appI18n(root){
  if(!isEN() || !root) return;
  var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), n, list = [];
  while((n = w.nextNode())){ var pn = n.parentNode && n.parentNode.nodeName; if(pn === "SCRIPT" || pn === "STYLE" || pn === "OPTION" && false) continue; if(n.parentNode.closest && n.parentNode.closest(".notr")) continue; if(/[ঀ-৿]/.test(n.nodeValue)) list.push(n); }
  list.forEach(function(x){ x.nodeValue = denText(x.nodeValue); });
  Array.prototype.forEach.call(root.querySelectorAll("[placeholder],[title],[aria-label]"), function(el){ ["placeholder", "title", "aria-label"].forEach(function(a){ var v = el.getAttribute(a); if(v && /[ঀ-৿]/.test(v)) el.setAttribute(a, denText(v)); }); });
}
function policyShortEN(){ return POLICY.map(function(x){ var b = x.en, li = (b.li || []).map(function(l){ return typeof l === "string" ? l : l[0] + " " + l[1]; }); return b.t + " — " + b.p.join(" ") + (li.length ? " " + li.join("; ") : "") + (b.n || []).map(function(n){ return " " + (n[1] ? n[1] + " " : "") + n[2]; }).join(""); }); }
function termsUI(){ return isEN() && !SET("terms") ? policyShortEN() : termsList(); }

ACT.idCard = function(D){ var m = memById(D.id) || (S.me && S.me.id === D.id ? S.me : null); if(m) printCards([m]); };
ACT.idCardsAll = function(){ var list = (S.memCache || S.members).filter(function(m){ return m.status === "active"; }); if(list.length > 40 && !confirm(list.length + " জন সদস্যের কার্ড একসাথে তৈরি হবে। চালিয়ে যাবেন?")) return; printCards(list); };
/* =================== NOTICE ATTACHMENTS =================== */
var NF_MAX = 700 * 1024;
function fileData(file){ return new Promise(function(res, rej){ var r = new FileReader(); r.onload = function(){ res(r.result); }; r.onerror = rej; r.readAsDataURL(file); }); }
function noticeAtt(n, pub){
  if(!n) return "";
  var h = "";
  if(n.attThumb && okImg(n.attThumb)) h += '<button class="na-img" data-nfile="' + n.id + '" type="button"><img alt="" loading="lazy" src="' + esc(n.attThumb) + '"/></button>';
  if(n.att && n.att.kind === "pdf") h += '<button class="na-btn" data-nfile="' + n.id + '" type="button"><i class="fa-regular fa-file-pdf"></i> ' + esc(n.att.name || "PDF") + ' <small>(' + Math.max(1, Math.round((n.att.size || 0) / 1024)) + ' KB)</small></button>';
  if(n.attUrl && okUrl(n.attUrl)) h += '<a class="na-btn" href="' + esc(n.attUrl) + '" rel="noopener" target="_blank"><i class="fa-solid fa-link"></i> ' + (pub ? T("সংযুক্ত ফাইল দেখুন", "View attachment") : "সংযুক্ত ফাইল দেখুন") + '</a>';
  return h ? '<div class="na">' + h + '</div>' : "";
}
function openNoticeFile(id){
  var w = window.open("", "_blank");
  if(w) try{ w.document.write('<p style="font-family:sans-serif;padding:20px">লোড হচ্ছে…</p>'); }catch(_){}
  db.collection("noticeFiles").doc(id).get().then(function(d){
    if(!d.exists){ if(w) w.close(); toast("ফাইল পাওয়া যায়নি।"); return; }
    var f = d.data(), data = String(f.data || ""), m = /^data:([^;]+);base64,(.*)$/.exec(data);
    if(!m){ if(w) w.close(); return; }
    var bin = atob(m[2]), arr = new Uint8Array(bin.length); for(var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    var url = URL.createObjectURL(new Blob([arr], {type: m[1]}));
    if(w) w.location.href = url; else window.open(url, "_blank");
  }).catch(function(err){ if(w) w.close(); ERR(err); });
}
document.addEventListener("click", function(e){ var t = e.target.closest && e.target.closest("[data-nfile]"); if(t){ e.preventDefault(); openNoticeFile(t.getAttribute("data-nfile")); } });
function noticeFormFields(){
  return '<div class="f full"><label>ছবি বা PDF সংযুক্ত করুন (ঐচ্ছিক, সর্বোচ্চ ৭০০ KB PDF)</label><input accept="image/*,application/pdf" class="inp" name="attFile" type="file"/></div>' +
    '<div class="f full"><label>অথবা ফাইলের লিংক (Google Drive ইত্যাদি)</label><input class="inp" name="attUrl" placeholder="https://drive.google.com/..." type="url"/></div>';
}
function noticeSave(f, v){
  var file = f.elements.attFile && f.elements.attFile.files && f.elements.attFile.files[0];
  if(v.attUrl && !okUrl(v.attUrl)){ toast("লিংক http:// বা https:// দিয়ে শুরু হতে হবে।"); return; }
  var ref = col("notices").doc(), doc = {title: v.title, body: v.body, createdAt: TS()}, fdata = null;
  if(v.attUrl) doc.attUrl = v.attUrl;
  var p = Promise.resolve();
  if(file){
    if(/^image\//.test(file.type)) p = Promise.all([resizeImg(file, 520, .75), resizeImg(file, 1600, .82)]).then(function(r){ doc.attThumb = r[0]; doc.att = {kind: "img", name: file.name, size: r[1].length}; fdata = {name: file.name, type: "image/jpeg", data: r[1]}; });
    else if(file.type === "application/pdf"){
      if(file.size > NF_MAX){ toast("PDF ফাইলটি " + Math.round(file.size / 1024) + " KB — সর্বোচ্চ ৭০০ KB দেওয়া যাবে। বড় ফাইল Google Drive-এ রেখে লিংক দিন।"); return; }
      p = fileData(file).then(function(d){ doc.att = {kind: "pdf", name: file.name, size: file.size}; fdata = {name: file.name, type: "application/pdf", data: d}; });
    } else { toast("শুধু ছবি বা PDF ফাইল দেওয়া যাবে।"); return; }
  }
  return p.then(function(){ return fdata ? col("noticeFiles").doc(ref.id).set(fdata) : null; }).then(function(){ return ref.set(doc); }).then(function(){ closeM(); toast("নোটিশ প্রকাশিত হয়েছে।"); });
}
ACT.dNotice = function(D){
  if(!confirm("নোটিশটি মুছে ফেলবেন?\n\n(ভুল হলে ৩০ সেকেন্ডের মধ্যে Undo করা যাবে।)")) return;
  var n = findIn(S.notices, D.id), b = db.batch();
  b["delete"](col("notices").doc(D.id));
  var p = (n && n.att) ? col("noticeFiles").doc(D.id).get().then(function(d){ if(d.exists){ S.nfCache = S.nfCache || {}; S.nfCache[D.id] = d.data(); b["delete"](col("noticeFiles").doc(D.id)); } }) : Promise.resolve();
  p.then(function(){ return b.commit(); }).catch(ERR);
};

/* =================== AUTO LOGOUT (7 days without use) =================== */
var IDLE = {lim: 7 * 24 * 60 * 60 * 1000, warn: 0, last: 0, t: null, shown: false};
function idleTouch(){ var n = Date.now(); if(n - IDLE.last > 5000){ IDLE.last = n; ls("kh-act", String(n)); } if(IDLE.shown) idleHide(); }
["mousemove", "mousedown", "keydown", "touchstart", "scroll", "wheel"].forEach(function(ev){ window.addEventListener(ev, idleTouch, {passive: true}); });
function idleLast(){ var v = +(ls("kh-act") || 0); if(!v){ v = Date.now(); ls("kh-act", String(v)); } return Math.max(IDLE.last, v); }
function idleHide(){ IDLE.shown = false; var b = $("idleBar"); if(b) b.classList.remove("on"); }
function idleCheck(){
  if(!S.user || !auth) return;
  var idle = Date.now() - idleLast();
  if(idle >= IDLE.lim){ idleHide(); ss("kh-in", null); auth.signOut().then(function(){ toast(T("৭ দিন ব্যবহার না হওয়ায় নিরাপত্তার জন্য লগআউট করা হয়েছে। আবার লগইন করুন।", "Logged out for security after 7 days without use. Please log in again.")); showModal("login"); }); return; }
  if(IDLE.warn && idle >= IDLE.lim - IDLE.warn){
    var b = $("idleBar"); if(!b){ b = document.createElement("div"); b.id = "idleBar"; b.className = "idle"; document.body.appendChild(b); }
    var left = Math.max(0, Math.ceil((IDLE.lim - idle) / 1000));
    b.innerHTML = '<i class="fa-regular fa-clock"></i><span>' + T("কোনো কাজ না থাকায় <b>" + bnd(left) + " সেকেন্ড</b> পর নিজে থেকে লগআউট হবে।", "You will be logged out in <b>" + left + " seconds</b> due to inactivity.") + '</span><button data-idle="1" type="button">' + T("লগইন থাকুন", "Stay logged in") + '</button>';
    b.classList.add("on"); IDLE.shown = true;
  }
}
document.addEventListener("click", function(e){ if(e.target.closest && e.target.closest("[data-idle]")){ IDLE.last = 0; idleTouch(); idleHide(); } });
setInterval(idleCheck, 60000); setTimeout(idleCheck, 3000);

/* =================== CONTACT DETAILS (from settings) =================== */
function fillContact(){
  var v = {address: SET("address") || DEF.address, phone: SET("phone") || DEF.phone, email: SET("email") || DEF.email, hours: SET("hours") || DEF.hours};
  Array.prototype.forEach.call(document.querySelectorAll("[data-ct]"), function(el){
    var k = el.getAttribute("data-ct"), x = v[k] || "";
    if(k === "phone"){ el.textContent = T(bnd(x), x); el.setAttribute("href", "tel:" + String(x).replace(/[^0-9+]/g, "")); }
    else if(k === "email"){ el.textContent = x; el.setAttribute("href", "mailto:" + x); }
    else if(k === "hours"){ el.textContent = isEN() && x === DEF.hours ? "Saturday – Friday, 24/7" : (isEN() ? enD(x) : x); }
    else el.textContent = x;
  });
}
fillContact();
/* =================== FLOATING WHATSAPP =================== */
function waFloat(){
  var n = waNum(SET("whatsapp") || SET("phone")), b = $("waFloat");
  if(!n){ if(b) b.remove(); return; }
  if(!b){ b = document.createElement("a"); b.id = "waFloat"; b.className = "waf"; b.target = "_blank"; b.rel = "noopener"; document.body.appendChild(b); }
  b.href = "https://wa.me/" + n + "?text=" + encodeURIComponent("আসসালামু আলাইকুম, " + SET("orgBn") + " সম্পর্কে জানতে চাই।");
  b.setAttribute("aria-label", "WhatsApp"); b.title = T("কোষাধ্যক্ষের সাথে WhatsApp-এ কথা বলুন", "Chat with the treasurer on WhatsApp");
  b.innerHTML = '<svg aria-hidden="true" viewBox="0 0 32 32" width="30" height="30"><path fill="#fff" d="M16 3C8.8 3 3 8.7 3 15.8c0 2.5.7 4.9 2 7L3 29l6.4-2c2 1.1 4.3 1.7 6.6 1.7 7.2 0 13-5.7 13-12.8S23.2 3 16 3zm0 23.4c-2.1 0-4.1-.6-5.9-1.7l-.4-.3-3.8 1.2 1.2-3.7-.3-.4c-1.2-1.8-1.8-3.8-1.8-5.9C5 9.9 9.9 5.2 16 5.2s11 4.7 11 10.6-4.9 10.6-11 10.6zm6-7.9c-.3-.2-2-1-2.3-1.1-.3-.1-.5-.2-.8.2-.2.3-.9 1.1-1.1 1.3-.2.2-.4.2-.7.1-.3-.2-1.4-.5-2.7-1.7-1-.9-1.7-2-1.9-2.3-.2-.3 0-.5.1-.7l.5-.6c.2-.2.2-.4.3-.6.1-.2 0-.4 0-.6l-1-2.5c-.3-.7-.6-.6-.8-.6h-.7c-.2 0-.6.1-.9.4-.3.3-1.2 1.1-1.2 2.8s1.2 3.2 1.4 3.5c.2.2 2.4 3.6 5.8 5 .8.3 1.4.5 1.9.7.8.3 1.6.2 2.2.1.7-.1 2-.8 2.3-1.6.3-.8.3-1.5.2-1.6-.1-.2-.3-.3-.6-.4z"/></svg><span>' + T("কথা বলুন", "Chat") + '</span>';
}

/* =================== FUND OPERATION ACCOUNT (পরিচালনা তহবিল) =================== */
function opsPanel(P, T, fy){
  var inP = fy === "all" ? T.ops : P.ops, exP = fy === "all" ? T.exp : P.exp, balP = inP - exP, pct = inP > 0 ? Math.min(100, Math.round(exP * 100 / inP)) : (exP > 0 ? 100 : 0);
  return '<div class="ops"><div class="ops-t"><i class="fa-solid fa-briefcase"></i><div><b>ফান্ড পরিচালনা হিসাব</b><small>সদস্যদের থেকে আলাদাভাবে নেওয়া পরিচালনা খরচ ও তা থেকে সাধারণ খরচ' + (fy === "all" ? '' : ' — অর্থবছর ' + fyLabel(fy)) + '</small></div></div>' +
    '<div class="ops-s"><div><small>খরচ ফান্ডে আদায়</small><b class="g">' + tk(inP) + '</b><em>' + (function(){ var L = (S.opsDeps || []).filter(function(d){ return fy === "all" || inFY(d.date, fy); }), j = sum(L.filter(function(d){ return d.type === "join"; })), g = sum(L.filter(function(d){ return d.type === "gift" || d.type === "sadaqah"; })); return 'সদস্য ফি ' + tk(j) + ' · পরিচালনা খরচ ' + tk(inP - j - g) + (g ? ' · দান ও সদকা ' + tk(g) : '') + ' · ' + num(L.length) + 'টি রসিদ'; })() + '</em></div>' +
    '<div><small>সাধারণ খরচ</small><b class="r">' + tk(exP) + '</b><em>' + num(fy === "all" ? S.expenses.length : P.expN) + 'টি ভাউচার</em></div>' +
    '<div class="' + (balP < 0 ? 'neg' : 'pos') + '"><small>' + (balP < 0 ? 'ঘাটতি (মূল তহবিল থেকে)' : 'পরিচালনা তহবিলে অবশিষ্ট') + '</small><b>' + tk(Math.abs(balP)) + '</b><em>' + (balP < 0 ? 'আদায়ের চেয়ে খরচ বেশি' : 'ভবিষ্যৎ খরচের জন্য') + '</em></div></div>' +
    '<div class="ops-p"><div class="prog big"><i style="width:' + pct + '%;' + (pct >= 100 ? 'background:linear-gradient(90deg,#f97316,#ef4444)' : '') + '"></i></div><span>আদায়ের ' + bnd(pct) + '% খরচ হয়েছে</span><button class="bt bt-out bt-sm" data-v="expenses" type="button"><i class="fa-solid fa-receipt"></i> খরচের হিসাব</button></div></div>';
}
/* =================== MULTI-ITEM EXPENSE (একসাথে অনেক কেনাকাটা) =================== */
function exRow(it){ it = it || {}; return '<tr class="exr"><td><input class="inp" maxlength="80" name="it_n" placeholder="যেমন: রসিদ বই" value="' + esc(it.n || "") + '"/></td><td><input class="inp" min="0" name="it_q" step="any" type="number" value="' + esc(it.q != null ? it.q : 1) + '"/></td><td><input class="inp" min="0" name="it_r" step="any" type="number" value="' + esc(it.r != null ? it.r : "") + '"/></td><td class="am ex-a">৳ ০</td><td><button class="ib sm" data-act="exDel" title="সারি মুছুন" type="button"><i class="fa-solid fa-xmark"></i></button></td></tr>'; }
function fExpense(){
  openM('<form data-calc="expense" data-form="expense">' + mHead("fa-solid fa-receipt", "নতুন খরচ", "এক ভাউচারে এক বা একাধিক জিনিসের খরচ লিখুন — মোট টাকা নিজে থেকে হিসাব হবে") + '<div class="frm">' +
    fsel("category", "খাত", opts(ECATS)) + fx("date", "তারিখ", today(), "date") + fx("paidTo", "প্রাপক / দোকান", "", "text", 'maxlength="80"') + fsel("method", "মাধ্যম", opts(METHODS)) +
    '<div class="f full"><label>খরচের বিবরণ (জিনিস, পরিমাণ, দর)</label><div class="tw exw"><table class="tb2 ext"><thead><tr><th>জিনিস / বিবরণ</th><th>পরিমাণ</th><th>দর (৳)</th><th>মোট</th><th></th></tr></thead><tbody id="exBody">' + exRow() + exRow() + exRow() + '</tbody></table></div>' +
    '<div class="ex-bar"><button class="bt bt-ghost bt-sm" data-act="exAdd" type="button"><i class="fa-solid fa-plus"></i> আরও সারি</button><button class="bt bt-ghost bt-sm" data-act="exPasteT" type="button"><i class="fa-regular fa-paste"></i> তালিকা পেস্ট করুন</button><div class="ex-tot">মোট: <b id="exTot">৳ ০</b></div></div>' +
    '<div class="hide ex-paste" id="exPaste"><textarea class="inp" id="exPasteTx" placeholder="প্রতি লাইনে একটি জিনিস — যেমন:\nরসিদ বই, 5, 120\nকলম, 20, 10\nচা-নাস্তা, 350" rows="5"></textarea><div class="ex-bar"><small class="mu">ফরম্যাট: নাম, পরিমাণ, দর — অথবা শুধু নাম, টাকা</small><button class="bt bt-blue bt-sm" data-act="exPaste" type="button"><i class="fa-solid fa-table-list"></i> সারিতে বসান</button></div></div></div>' +
    fx("note", "মন্তব্য (ঐচ্ছিক)", "", "text", 'maxlength="200"', true) + '</div>' + mFoot("খরচ সংরক্ষণ", "bt-red") + '</form>', "lg");
  CALC.expense($("appModalBox").querySelector("form"));
}
function exItems(f){
  var out = [];
  Array.prototype.forEach.call(f.querySelectorAll("#exBody .exr"), function(tr){
    var n = tr.querySelector("[name=it_n]").value.trim(), q = parseFloat(tr.querySelector("[name=it_q]").value), r = parseFloat(tr.querySelector("[name=it_r]").value);
    if(!(q >= 0)) q = 1; var a = Math.round((r > 0 ? r : 0) * q * 100) / 100;
    tr.querySelector(".ex-a").textContent = tk(a);
    if(n || a > 0) out.push({n: n, q: q, r: r > 0 ? r : 0, a: a});
  });
  return out;
}
CALC.expense = function(f){ var it = exItems(f), t = 0; it.forEach(function(x){ t += x.a; }); var e = $("exTot"); if(e) e.textContent = tk(t); };
ACT.exAdd = function(){ var b = $("exBody"); if(!b) return; b.insertAdjacentHTML("beforeend", exRow()); var inp = b.lastElementChild.querySelector("input"); if(inp) inp.focus(); };
ACT.exDel = function(D, a){ var tr = a.closest("tr"), b = $("exBody"); if(b && b.children.length > 1) tr.remove(); else tr.querySelectorAll("input").forEach(function(i){ i.value = i.name === "it_q" ? 1 : ""; }); CALC.expense(a.closest("form")); };
ACT.exPasteT = function(){ var p = $("exPaste"); if(p){ p.classList.toggle("hide"); if(!p.classList.contains("hide")) $("exPasteTx").focus(); } };
ACT.exPaste = function(D, a){
  var lines = String($("exPasteTx").value || "").split(/\n+/).map(function(l){ return l.trim(); }).filter(Boolean), b = $("exBody");
  if(!lines.length){ toast("আগে তালিকা লিখুন বা পেস্ট করুন।"); return; }
  var rows = lines.map(function(l){ var p = l.split(/\s*[,،\t|]\s*/).map(function(x){ return enD(x).replace(/[৳tk]/gi, "").trim(); }), n = p[0] || "";
    if(p.length >= 3) return {n: n, q: parseFloat(p[1]) || 1, r: parseFloat(p[2]) || 0};
    if(p.length === 2) return {n: n, q: 1, r: parseFloat(p[1]) || 0};
    var m = /^(.*?)[\s:=-]+([\d.]+)$/.exec(enD(l)); return m ? {n: m[1].trim(), q: 1, r: parseFloat(m[2]) || 0} : {n: l, q: 1, r: 0}; });
  Array.prototype.slice.call(b.querySelectorAll(".exr")).forEach(function(tr){ if(!tr.querySelector("[name=it_n]").value.trim() && !tr.querySelector("[name=it_r]").value) tr.remove(); });
  b.insertAdjacentHTML("beforeend", rows.map(exRow).join(""));
  $("exPasteTx").value = ""; $("exPaste").classList.add("hide"); CALC.expense(a.closest("form")); toast(bnd(rows.length) + "টি জিনিস যোগ হয়েছে।");
};
FORM.expense = function(f){
  var v = vals(f), items = exItems(f), amt = 0; items.forEach(function(x){ amt += x.a; }); amt = Math.round(amt * 100) / 100;
  if(!items.length || !(amt > 0)){ toast("অন্তত একটি জিনিসের নাম ও দর লিখুন।"); return; }
  if(items.some(function(x){ return !x.n; })){ toast("প্রতিটি সারিতে জিনিসের নাম লিখুন।"); return; }
  if(amt > totals().bal && !confirm("খরচের পরিমাণ তহবিল স্থিতির চেয়ে বেশি। তবুও সংরক্ষণ করবেন?")) return;
  var T = totals(); if(T.ops > 0 && amt > T.opsBal && !confirm("এই খরচের পর পরিচালনা তহবিলে ঘাটতি হবে (অবশিষ্ট " + tk(Math.max(0, T.opsBal)) + ")। বাকি টাকা মূল তহবিল থেকে যাবে। চালিয়ে যাবেন?")) return;
  var note = v.note || items.map(function(x){ return x.n + (x.q !== 1 ? " ×" + x.q : ""); }).join(", ").slice(0, 200);
  var ref = col("expenses").doc();
  return seqTx("exp", 1, function(tx, n){ tx.set(ref, {category: v.category, amount: amt, items: items, date: v.date || today(), paidTo: v.paidTo || "", method: v.method || "", note: note, voucherNo: rno("EXP", n), createdAt: TS(), by: S.user.uid, byName: myName()}); })
    .then(function(){ successM("খরচ সংরক্ষিত হয়েছে", esc(v.category) + " · " + bnd(items.length) + "টি জিনিস · " + tk(amt), "rExp", ref.id); });
};
ACT.fExpense = fExpense;
/* ID card actions */
ACT.idPng = function(D){ var m = memById(D.id) || (S.me && S.me.id === D.id ? S.me : null); if(!m) return; toast("ছবি তৈরি হচ্ছে…"); var nm = "ID-" + (m.memberId || "member");
  if(D.s === "f") idShot(idv2Front(m), nm + "-front"); else if(D.s === "b") idShot(idv2Back(m), nm + "-back"); else idShot(idv2Front(m) + idv2Back(m), nm); };

/* =================== MEMBER ID CARD (portrait, CR80 54 × 85.6 mm) =================== */
var ID2_CSS = ".idv{width:54mm;height:85.6mm;position:relative;overflow:hidden;border-radius:3mm;background:#fff;text-align:left;line-height:1.3;font-family:'KH','KH','KH',sans-serif;color:#1d1b2f;flex:none;-webkit-print-color-adjust:exact;print-color-adjust:exact;box-shadow:0 1mm 4mm rgba(40,20,120,.16)}" +
  ".idv *{box-sizing:border-box}.idv .art{position:absolute;left:0;top:0;width:54mm;height:85.6mm;z-index:1;display:block}" +
  ".idv .bgs{position:absolute;inset:0;background:repeating-linear-gradient(160deg,rgba(150,135,255,.05) 0 6mm,rgba(255,255,255,0) 6mm 12mm)}" +
  ".idv .top{position:absolute;left:0;right:0;top:0;height:33mm;background:linear-gradient(135deg,#8f80ff,#7c6cf6);clip-path:polygon(0 0,100% 0,100% 70%,50% 100%,0 70%)}" +
  ".idv .hdr{position:absolute;left:4mm;right:3mm;top:4.2mm;display:flex;align-items:center;gap:2.2mm;color:#ece9ff;z-index:2}" +
  ".idv .hdr .lg{width:8.6mm;height:8.6mm;border-radius:50%;background:#fff;flex:none;display:block;position:relative;box-shadow:0 .3mm 1mm rgba(30,10,90,.25)}.idv .hdr .lg .lgi{position:absolute;left:.35mm;top:.35mm;width:calc(100% - .7mm)!important;height:calc(100% - .7mm)!important;margin:0;border-radius:50%;background:#fff;object-fit:contain;display:block}" +
  ".idv .hdr b{display:block;font-size:2.85mm;line-height:1.22;font-weight:500;letter-spacing:.12mm;text-transform:uppercase}" +
  ".idv .ph{position:absolute;left:50%;top:14.3mm;width:25.5mm;height:25.5mm;margin-left:-12.75mm;border-radius:50%;padding:1.15mm;background:#b9b1ff;z-index:2}" +
  ".idv .ph>div{width:100%;height:100%;border-radius:50%;overflow:hidden;background:#efebfd;display:flex;align-items:center;justify-content:center;font-size:11mm;font-weight:700;color:#7c6cf6}.idv .ph>div{position:relative}.idv .ph .phi{position:absolute;left:0;top:0;width:100%!important;height:100%!important;margin:0;border-radius:50%;background:#efebfd;object-fit:cover;object-position:50% 30%;display:block}" +
  ".idv .nm{position:absolute;left:2mm;right:2mm;top:43.2mm;text-align:center;font-size:4.15mm;font-weight:800;letter-spacing:.1mm;text-transform:uppercase;line-height:1.15;z-index:2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
  ".idv .nm.bn{font-family:'KH',sans-serif;text-transform:none;font-size:4.3mm}" +
  ".idv .rl{position:absolute;left:50%;top:49mm;transform:translateX(-50%);background:#b6aeff;color:#1d1b2f;border-radius:2.4mm;padding:.9mm 5.4mm;font-size:2.75mm;letter-spacing:.42mm;z-index:2;white-space:nowrap}" +
  ".idv table{position:absolute;left:5mm;right:3mm;top:56mm;border-collapse:collapse;font-size:2.45mm;z-index:2}.idv td{padding:.42mm 0;vertical-align:top;white-space:nowrap}.idv td:first-child{font-weight:700;letter-spacing:.15mm;padding-right:2.4mm;width:1%}.idv td:last-child{letter-spacing:.12mm;overflow:hidden;text-overflow:ellipsis;max-width:34mm}" +
  ".idv .qr{position:absolute;left:50%;bottom:2.4mm;width:12mm;height:12mm;margin-left:-6mm;background:#fff;padding:.6mm;z-index:2}.idv .qr img{width:100%;height:100%;image-rendering:pixelated;display:block}" +
  ".idv .cl,.idv .cr{position:absolute;bottom:-2mm;width:8.5mm;height:13mm;background:#b9b1ff;z-index:1}.idv .cl{left:-1mm;border-radius:0 3.2mm 0 0;clip-path:polygon(0 0,70% 0,100% 18%,100% 100%,0 100%)}.idv .cr{right:-1mm;border-radius:3.2mm 0 0 0;clip-path:polygon(30% 0,100% 0,100% 100%,0 100%,0 18%)}" +
  ".idv.bk{background:#fff}.idv.bk .top{height:70mm;clip-path:polygon(0 0,100% 0,100% 86%,50% 100%,0 86%)}" +
  ".idv.bk .hdr{top:5.5mm;left:4.5mm;right:2.5mm;color:#fff}.idv.bk .hdr .lg{width:10mm;height:10mm}.idv.bk .hdr b{font-weight:800;font-size:2.95mm;letter-spacing:.05mm}" +
  ".idv .tc{position:absolute;left:4.5mm;right:3.5mm;top:19.5mm;color:#fff;z-index:2}.idv .tc h4{margin:0 0 2mm;text-align:center;font-size:3.45mm;font-weight:800;letter-spacing:.12mm;color:#fff}" +
  ".idv .tc ul{margin:0;padding-left:3.6mm;font-size:2.3mm;line-height:1.36}.idv .tc li{margin-bottom:.5mm}" +
  ".idv .dt{position:absolute;left:7mm;top:52.5mm;color:#fff;font-size:2.75mm;font-weight:700;z-index:2;border-collapse:collapse}.idv .dt td{padding:.5mm 0}.idv .dt td:first-child{width:12mm;font-weight:700}" +
  ".idv .web{position:absolute;left:0;right:0;bottom:4.2mm;text-align:center;font-size:2.4mm;letter-spacing:.2mm;z-index:2;color:#1d1b2f}" +
  ".idv.bk .cl,.idv.bk .cr{height:17mm;bottom:-1mm}";
(function(){ try{ var st = document.createElement("style"); st.id = "id2css"; st.textContent = ID2_CSS; document.head.appendChild(st); }catch(_){} })();
function idDate(s){ var p = String(s || "").split("-"); return p.length === 3 ? p[2] + "/" + p[1] + "/" + p[0] : "—"; }
function idSite(){ var h = ""; try{ h = location.hostname; }catch(_){} return /\./.test(h) && !/localhost|^127\./.test(h) ? h.replace(/^www\./, "") : "karzhasanah.blogspot.com"; }
function idPhone(p){ var d = String(p || "").replace(/\D/g, ""); if(/^01\d{9}$/.test(d)) return "+88" + d; if(/^8801\d{9}$/.test(d)) return "+" + d; return p || "—"; }
/* card is valid until the last day of the current fiscal year (e.g. FY 2026-2027 → 30/06/2027); renews itself every year */
function idExpire(){ var st = fyS(), y = fyOf(today()), ey = st === 1 ? y : y + 1, em = st === 1 ? 12 : st - 1, last = new Date(ey, em, 0).getDate(); return ey + "-" + pad(em) + "-" + pad(last); }
function idBg(u){ return "background-image:url('" + String(u).replace(/['"\\()\s]/g, function(c){ return encodeURIComponent(c); }) + "')"; }
function idLogo(){ var L = okImg(SET("logo")) ? SET("logo") : DEF.logo; return L ? '<img alt="" class="lgi" data-fit="contain" src="' + esc(L) + '"/>' : ''; }
function idArt(bk){
  var g = '<defs><linearGradient id="ig' + (bk ? 'b' : 'f') + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8f80ff"/><stop offset="1" stop-color="#7c6cf6"/></linearGradient></defs>', st = "";
  if(!bk) for(var i = -6; i < 12; i++) st += '<path d="M' + (i * 12) + ' 0 l6 0 l-31.2 85.6 l-6 0 z" fill="#9687ff" fill-opacity=".05"/>';
  var top = bk ? 'M0 0H54V60.2L27 70L0 60.2Z' : 'M0 0H54V23.1L27 33L0 23.1Z', y = bk ? 69.6 : 74.6;
  return '<svg class="art" viewBox="0 0 54 85.6" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">' + g + st + '<path d="' + top + '" fill="url(#ig' + (bk ? 'b' : 'f') + ')"/>' +
    '<path d="M0 ' + y + 'H4.6A3 3 0 0 1 7.6 ' + (y + 3) + 'V85.6H0Z" fill="#b9b1ff"/><path d="M54 ' + y + 'H49.4A3 3 0 0 0 46.4 ' + (y + 3) + 'V85.6H54Z" fill="#b9b1ff"/></svg>';
}
function idv2Front(m){
  var nmEn = String(m.nameEn || "").trim(), nm = nmEn || m.name || "", isBn = !nmEn && /[ঀ-৿]/.test(nm);
  var ph = okImg(m.photo) ? '<img alt="" class="phi" data-fit="cover" src="' + esc(m.photo) + '"/>' : esc(String(m.name || "?").trim().charAt(0));
  var qr = qrData("https://karzhasanah.blogspot.com", 2); /* website QR — scanning opens the site */
  return '<div class="idv fr">' + idArt(0) + '<div class="hdr"><span class="lg">' + idLogo() + '</span><b>Teachers Welfare<br/>Karz Hasanah</b></div>' +
    '<div class="ph"><div>' + ph + '</div></div><div class="nm' + (isBn ? ' bn' : '') + '">' + esc(nm) + '</div><div class="rl">' + esc(m.idRole || "member") + '</div>' +
    '<table><tr><td>ID No</td><td>' + esc(String(m.memberId || "—").toUpperCase()) + '</td></tr><tr><td>E-mail</td><td>' + esc(m.email || "—") + '</td></tr><tr><td style="font-weight:500">Phone</td><td>' + esc(idPhone(m.phone)) + '</td></tr></table>' +
    (qr ? '<div class="qr"><img alt="QR" src="' + qr + '"/></div>' : '') + '</div>';
}
function idv2Back(m){
  return '<div class="idv bk">' + idArt(1) + '<div class="hdr"><span class="lg">' + idLogo() + '</span><b>Teachers Welfare<br/>Karz Hasanah</b></div>' +
    '<div class="tc"><h4>TERMS &amp; CONDITIONS</h4><ul><li>Identification: Carry the ID card at all times during working hours for identification purposes.</li><li>Authorized Use: The ID card is strictly for official use and should not be shared or used for unauthorized purposes.</li></ul></div>' +
    '<table class="dt"><tr><td>Join</td><td>:' + idDate(m.joinDate) + '</td></tr><tr><td>Expire</td><td>:' + idDate(idExpire()) + '</td></tr></table>' +
    '<div class="web">' + esc(idSite()) + '</div></div>';
}
/* profile panel with both sides — click a side to download it as PNG */
/* ID card viewer (modal) — front + back with PNG / PDF / print */
function idMem(id){ return memById(id) || (S.me && S.me.id === id ? S.me : null); }
ACT.idView = function(D){ var m = idMem(D.id); if(!m) return;
  openM(mHead("fa-regular fa-id-badge", "সদস্য আইডি কার্ড", esc(m.name) + " · " + esc(m.memberId || "")) +
    '<div class="idm-w"><div class="idw idm"><div class="idb"><span>সামনের দিক</span>' + idv2Front(m) + '</div><div class="idb"><span>পেছনের দিক</span>' + idv2Back(m) + '</div></div>' +
    '<div class="idw-a"><button class="bt bt-purple" data-act="idPng" data-id="' + m.id + '" data-s="both" type="button"><i class="fa-regular fa-image"></i> PNG ডাউনলোড</button>' +
    '<button class="bt bt-red" data-act="idPdf" data-id="' + m.id + '" type="button"><i class="fa-regular fa-file-pdf"></i> PDF ডাউনলোড</button>' +
    '<button class="bt bt-out" data-act="idCard" data-id="' + m.id + '" type="button"><i class="fa-solid fa-print"></i> প্রিন্ট</button></div>' +
    '<p class="mu idm-n">ইংরেজি নাম না থাকলে বাংলা নাম দেখাবে — "সম্পাদনা" থেকে "নাম (ইংরেজি)" দিন।</p></div>', "lg idvb");
};
var JSPDF = null;
function loadPDF(){ if(window.jspdf && window.jspdf.jsPDF) return Promise.resolve(window.jspdf.jsPDF); if(JSPDF) return JSPDF;
  JSPDF = new Promise(function(res, rej){ var s = document.createElement("script"); s.src = "https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"; s.onload = function(){ res(window.jspdf.jsPDF); }; s.onerror = function(){ JSPDF = null; rej(new Error("PDF তৈরির টুল লোড হয়নি — ইন্টারনেট সংযোগ দেখুন।")); }; document.head.appendChild(s); });
  return JSPDF; }
function idFit(root){
  return Promise.all(Array.prototype.map.call(root.querySelectorAll("img[data-fit]"), function(im){
    return new Promise(function(done){
      var src = im.getAttribute("src"), o = new Image(); if(/^https?:/i.test(src)) o.crossOrigin = "anonymous";
      o.onload = function(){ try{
          var w = o.naturalWidth, h = o.naturalHeight, cov = im.getAttribute("data-fit") === "cover", s = Math.min(1000, cov ? Math.min(w, h) : Math.max(w, h)), c = document.createElement("canvas"); c.width = c.height = s;
          var x = c.getContext("2d"); x.imageSmoothingQuality = "high";
          if(cov){ var m = Math.min(w, h); x.drawImage(o, (w - m) / 2, (h - m) * .3, m, m, 0, 0, s, s); }
          else { x.fillStyle = "#fff"; x.fillRect(0, 0, s, s); var k = s / Math.max(w, h); x.drawImage(o, (s - w * k) / 2, (s - h * k) / 2, w * k, h * k); }
          var d = c.toDataURL("image/png"); im.onload = im.onerror = function(){ done(); }; im.src = d;
        }catch(_){ done(); } };
      o.onerror = function(){ done(); }; o.src = src;
    });
  }));
}
function idCanvas(html, bg){
  var box = document.createElement("div"); box.style.cssText = "position:fixed;left:-9999px;top:0;padding:0;background:transparent;z-index:-1"; box.innerHTML = html; document.body.appendChild(box);
  var el = box.firstChild; el.style.boxShadow = "none";
  return idFit(box).then(loadH2C).then(function(h2c){ return (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(function(){ return h2c(el, {scale: 5, backgroundColor: bg || null, useCORS: true}); }); })
    .then(function(c){ box.remove(); return c; }, function(e){ box.remove(); throw e; });
}
/* A4 PDF: front and back at real card size (54 × 85.6 mm), with cut marks */
ACT.idPdf = function(D){ var m = idMem(D.id); if(!m) return; toast("PDF তৈরি হচ্ছে…");
  Promise.all([loadPDF(), idCanvas(idv2Front(m), "#ffffff"), idCanvas(idv2Back(m), "#ffffff")]).then(function(r){
    var pdf = new r[0]({unit: "mm", format: "a4", orientation: "portrait"}), W = 54, H = 85.6, gap = 10, x0 = (210 - W * 2 - gap) / 2, y0 = 30;
    pdf.setFontSize(11); pdf.setTextColor(80); pdf.text("Teachers Welfare Karz Hasanah - Member ID Card (" + String(m.memberId || "") + ")", 105, 18, {align: "center"});
    pdf.addImage(r[1].toDataURL("image/jpeg", .93), "JPEG", x0, y0, W, H); pdf.addImage(r[2].toDataURL("image/jpeg", .93), "JPEG", x0 + W + gap, y0, W, H);
    pdf.setFontSize(8); pdf.setTextColor(140); pdf.text("Front", x0 + W / 2, y0 + H + 6, {align: "center"}); pdf.text("Back", x0 + W * 1.5 + gap, y0 + H + 6, {align: "center"});
    pdf.text("Print at 100% (actual size) - card size 54 x 85.6 mm", 105, y0 + H + 16, {align: "center"});
    pdf.save("ID-" + (m.memberId || "member") + ".pdf");
  }).catch(function(err){ toast(err.message || "PDF তৈরি করা যায়নি।"); });
};
var H2C = null;
function loadH2C(){ if(window.html2canvas) return Promise.resolve(window.html2canvas); if(H2C) return H2C;
  H2C = new Promise(function(res, rej){ var s = document.createElement("script"); s.src = "https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js"; s.onload = function(){ res(window.html2canvas); }; s.onerror = function(){ H2C = null; rej(new Error("ছবি তৈরির টুল লোড হয়নি — ইন্টারনেট সংযোগ দেখুন।")); }; document.head.appendChild(s); });
  return H2C; }
function idShot(html, name){
  var box = document.createElement("div"); box.style.cssText = "position:fixed;left:-9999px;top:0;display:flex;gap:6mm;padding:4mm;background:transparent;z-index:-1";
  box.innerHTML = html; document.body.appendChild(box);
  return idFit(box).then(loadH2C).then(function(h2c){ return (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(function(){ return h2c(box, {scale: 4, backgroundColor: null, useCORS: true}); }); })
    .then(function(c){ var a = document.createElement("a"); a.href = c.toDataURL("image/png"); a.download = name + ".png"; document.body.appendChild(a); a.click(); a.remove(); box.remove(); })
    .catch(function(err){ box.remove(); toast(err.message || "ছবি তৈরি করা যায়নি।"); });
}

/* =================== TREASURER-WISE CASH (কোষাধ্যক্ষভিত্তিক নগদ হিসাব) ===================
   Nothing new is stored on old entries: every deposit / repayment / withdrawal / loan / expense already
   records who entered it (by). Money in someone's hand = what they received − what they paid out
   ± hand-overs (transfers collection). The sum of all hands always equals the fund balance. */
var CASH_BANK = "bank", CASH_NONE = "?";
function cashName(k){
  if(k === CASH_BANK) return "ব্যাংক / মোবাইল ব্যাংকিং (পুরোনো এন্ট্রি)";
  if(String(k).indexOf("acc:") === 0) return bankName(k);
  if(k === CASH_NONE) return "অনির্ধারিত (পুরোনো এন্ট্রি)";
  var u = findIn(S.users || [], k); if(u && (u.name || u.email)) return u.name || u.email;
  if(S.user && S.user.uid === k) return myName();
  return (S.cashNames && S.cashNames[k]) || "কোষাধ্যক্ষ";
}
function cashBook(){
  var H = {}, names = {};
  function h(k){ k = k || CASH_NONE; return H[k] || (H[k] = {k: k, inn: 0, out: 0, tin: 0, tout: 0, n: 0}); }
  function add(k, nm, a, side){ var x = h(k); a = +a || 0; if(side === "in") x.inn += a; else x.out += a; x.n++; if(k && nm) names[k] = nm; }
  allDeps().forEach(function(d){ add(d.by, d.byName, d.amount, "in"); });
  S.repays.forEach(function(r){ add(r.by, r.byName, r.amount, "in"); });
  S.invests.forEach(function(i){ add(i.by, i.byName, i.amount, "out"); if(i.status === "closed") add(i.closedBy || i.by, i.closedByName || i.byName, i.returnAmount, "in"); });
  S.wds.forEach(function(w){ add(w.by, w.byName, w.amount, "out"); });
  S.expenses.forEach(function(x){ add(x.by, x.byName, x.amount, "out"); });
  S.loans.filter(isOut).forEach(function(l){
    add(l.approvedBy || l.by, l.approvedByName || l.byName, (+l.amount || 0) - topSum(l), "out");
    (l.topups || []).forEach(function(t){ add(t.by, t.byName, t.amount, "out"); });
  });
  (S.transfers || []).forEach(function(t){ var a = +t.amount || 0, f = h(t.from), to = h(t.to); f.tout += a; to.tin += a; if(t.fromName) names[t.from] = t.fromName; if(t.toName) names[t.to] = t.toName; });
  (S.bankTx || []).forEach(function(t){ var a = +t.amount || 0, ac = h(t.acc);
    if(t.kind === "dep"){ h(t.from).tout += a; ac.tin += a; }
    else if(t.kind === "wd"){ ac.tout += a; h(t.to).tin += a; }
    else if(t.kind === "move"){ ac.tout += a; h(t.to).tin += a; }
    else if(t.kind === "profit"){ ac.inn += a; ac.n++; }
    else if(t.kind === "charge"){ ac.out += a; ac.n++; } });
  (S.bankAccs || []).forEach(function(b){ h("acc:" + b.id); });
  S.cashNames = names;
  (S.users || []).forEach(function(u){ if(u.role === "admin") h(u.id); });
  var rows = Object.keys(H).map(function(k){ var x = H[k]; x.bal = x.inn - x.out + x.tin - x.tout; x.name = cashName(k); return x; })
    .filter(function(x){ return (x.k !== CASH_NONE && x.k !== CASH_BANK) || x.n || x.tin || x.tout; })
    .sort(function(a, b){ return isBankKey(a.k) - isBankKey(b.k) || (a.k === CASH_NONE) - (b.k === CASH_NONE) || b.bal - a.bal; });
  var tot = sum(rows, function(x){ return x.bal; });
  return {rows: rows, total: tot, fund: totals().bal};
}
function cashPanel(){
  var B = cashBook(), ok = Math.round(B.total) === Math.round(B.fund), me = S.user && S.user.uid;
  var body = '<div class="tw"><table class="tb2 cbk"><thead><tr><th>কার কাছে</th><th class="r">আদায় / গ্রহণ</th><th class="r">প্রদান / খরচ</th><th class="r">হস্তান্তর (+ / −)</th><th class="r">এখন আছে</th></tr></thead><tbody>' +
    B.rows.map(function(x){ var ic = isBankKey(x.k) ? "fa-solid fa-building-columns" : x.k === CASH_NONE ? "fa-regular fa-circle-question" : "fa-solid fa-user-tie";
      return '<tr><td><span class="cbk-n"><i class="' + ic + '"></i><b>' + esc(x.name) + '</b>' + (x.k === me ? ' <small>(আপনি)</small>' : '') + '</span></td><td class="am g">' + tk(x.inn) + '</td><td class="am r">' + tk(x.out) + '</td><td class="am">' + (x.tin || x.tout ? '<span class="g">+' + tk(x.tin) + '</span> / <span class="r">−' + tk(x.tout) + '</span>' : '—') + '</td><td class="am"><b class="' + (x.bal < 0 ? 'r' : '') + '">' + tk(x.bal) + '</b></td></tr>'; }).join("") +
    '</tbody><tfoot><tr><td><b>মোট</b></td><td></td><td></td><td></td><td class="am"><b>' + tk(B.total) + '</b></td></tr></tfoot></table></div>' +
    '<div class="cbk-f ' + (ok ? 'ok' : 'bad') + '"><i class="fa-solid ' + (ok ? 'fa-circle-check' : 'fa-triangle-exclamation') + '"></i> ' + (ok ? 'সবার হাতের টাকা মিলিয়ে মোট তহবিল স্থিতি (' + tk(B.fund) + ')-এর সাথে <b>মিলেছে</b>।' : 'মোট (' + tk(B.total) + ') আর তহবিল স্থিতি (' + tk(B.fund) + ') মিলছে না — দয়া করে জানান।') + '</div>' +
    '<p class="mu cbk-h">প্রত্যেক কোষাধ্যক্ষ নিজের লগইন থেকে যে জমা / কিস্তি নেন তা তাঁর হাতে ধরা হয়; যিনি করয, উত্তোলন বা খরচ দেন তাঁর হাত থেকে কমে। একজন অন্যজনকে বা ব্যাংকে টাকা দিলে “টাকা হস্তান্তর” এন্ট্রি দিন — এতে মোট তহবিল বদলায় না।</p>';
  return panel("কোষাধ্যক্ষভিত্তিক নগদ হিসাব", "fa-solid fa-people-arrows", '<div class="pn-b">' + body + '</div>',
    '<span class="pn-x"><button class="bt bt-purple bt-sm" data-act="fTransfer" type="button"><i class="fa-solid fa-right-left"></i> টাকা হস্তান্তর</button><button class="bt bt-out bt-sm" data-act="trList" type="button"><i class="fa-solid fa-list"></i> হস্তান্তরের তালিকা</button></span>');
}
function cashOpts(sel, none){
  var B = cashBook(); return B.rows.filter(function(x){ return x.k !== CASH_NONE || (none && Math.round(x.bal) !== 0); }).map(function(x){ return '<option value="' + esc(x.k) + '"' + (x.k === sel ? ' selected="selected"' : '') + '>' + esc(x.name) + ' — ' + tk(x.bal) + '</option>'; }).join("");
}
function fTransfer(){
  var me = S.user && S.user.uid;
  openM('<form data-calc="transfer" data-form="transfer">' + mHead("fa-solid fa-right-left", "টাকা হস্তান্তর", "এক কোষাধ্যক্ষ থেকে অন্যজনকে বা ব্যাংকে — মোট তহবিল বদলায় না") + '<div class="frm">' +
    fsel("from", "কার কাছ থেকে *", cashOpts(me, true)) + fsel("to", "কাকে / কোথায় *", cashOpts(CASH_BANK)) +
    fx("amount", "পরিমাণ (৳) *", "", "number", 'min="1" required="required"') + fx("date", "তারিখ", today(), "date") +
    fsel("method", "মাধ্যম", opts(["নগদ হাতে হাতে"].concat(METHODS))) + fx("note", "মন্তব্য", "", "text", 'maxlength="200"') +
    '<div class="f full"><div class="calcb sm" id="tcalc"></div></div></div>' + mFoot("হস্তান্তর সংরক্ষণ", "bt-purple") + '</form>', "lg");
  CALC.transfer($("appModalBox").querySelector("form"));
}
CALC.transfer = function(f){
  var E = f.elements, B = cashBook(), fr = findIn(B.rows.map(function(x){ x.id = x.k; return x; }), E.from.value), to = findIn(B.rows, E.to.value), a = +E.amount.value || 0;
  $("tcalc").innerHTML = '<div><span>' + esc(fr ? fr.name : "—") + ' — এখন আছে</span><b>' + tk(fr ? fr.bal : 0) + '</b></div><div><span>হস্তান্তরের পর</span><b class="' + (fr && fr.bal - a < 0 ? 'r' : '') + '">' + tk(fr ? fr.bal - a : 0) + '</b></div>' +
    '<div><span>' + esc(to ? to.name : "—") + ' — হস্তান্তরের পর</span><b>' + tk(to ? to.bal + a : a) + '</b></div><div><span>মোট তহবিল স্থিতি</span><b>' + tk(B.fund) + ' (অপরিবর্তিত)</b></div>';
};
FORM.transfer = function(f){
  var v = vals(f), a = Math.round(+v.amount || 0), B = cashBook();
  if(!(a > 0)){ toast("পরিমাণ সঠিক নয়।"); return; }
  if(!v.from || !v.to || v.from === v.to){ toast("ভিন্ন দুইজন / দুই হিসাব বেছে নিন।"); return; }
  var fr = null, to = null; B.rows.forEach(function(x){ if(x.k === v.from) fr = x; if(x.k === v.to) to = x; });
  if(fr && a > fr.bal && !confirm(fr.name + "-এর হাতে আছে " + tk(fr.bal) + "। তার চেয়ে বেশি (" + tk(a) + ") হস্তান্তর লিখবেন?")) return;
  var ref = col("transfers").doc();
  return seqTx("tr", 1, function(tx, n){ tx.set(ref, {from: v.from, fromName: fr ? fr.name : cashName(v.from), to: v.to, toName: to ? to.name : cashName(v.to), amount: a, date: v.date || today(), method: v.method || "", note: v.note || "", no: rno("TR", n), createdAt: TS(), by: S.user.uid, byName: myName()}); })
    .then(function(){ closeM(); toast("হস্তান্তর সংরক্ষিত: " + (fr ? fr.name : "") + " → " + (to ? to.name : "") + " · " + tk(a)); });
};
function trList(){
  var L = (S.transfers || []).slice().sort(byDateDesc);
  openM(mHead("fa-solid fa-list", "হস্তান্তরের তালিকা", bnd(L.length) + "টি এন্ট্রি · মুছলে ৩০ সেকেন্ডের মধ্যে Undo করা যায়") +
    '<div class="tw"><table class="tb2"><thead><tr><th>তারিখ</th><th>নং</th><th>কার কাছ থেকে</th><th>কাকে</th><th class="r">পরিমাণ</th><th>মাধ্যম</th><th></th></tr></thead><tbody>' +
    (L.map(function(t){ return '<tr><td>' + dLabel(t.date) + '</td><td>' + esc(t.no || "—") + '</td><td>' + esc(cashName(t.from) || t.fromName) + '</td><td>' + esc(cashName(t.to) || t.toName) + '</td><td class="am">' + tk(t.amount) + '</td><td>' + esc(t.method || "—") + (t.note ? '<br/><small class="mu">' + esc(t.note) + '</small>' : '') + '</td><td><button class="ib sm" data-act="dTr" data-id="' + t.id + '" title="মুছুন" type="button"><i class="fa-regular fa-trash-can"></i></button></td></tr>'; }).join("") || '<tr><td class="mu" colspan="7" style="text-align:center;padding:18px">এখনো কোনো হস্তান্তর নেই</td></tr>') +
    '</tbody></table></div>', "lg");
}
ACT.fTransfer = fTransfer;
ACT.trList = trList;
ACT.dTr = function(D){ closeM(); del("transfers", D.id, "এই হস্তান্তর এন্ট্রিটি মুছে ফেলবেন?"); };
ACT.cashBk = function(){ openM(mHead("fa-solid fa-wallet", "তহবিল স্থিতি — কার কাছে কত", "মোট " + tk(totals().bal)) + cashPanel().replace(/^<div class="pn[^"]*">/, '<div class="pn cbk-m">'), "lg"); };

/* =================== INBOX (মেসেঞ্জার-ধাঁচের বার্তা: এডমিন ⇄ সদস্য) =================== */
function chTime(m){ var s = m.at && m.at.seconds ? m.at.seconds * 1000 : (m.t || Date.now()); return s; }
function chWhen(ms){ var d = new Date(ms), n = new Date(), p = function(x){ return ("0" + x).slice(-2); };
  var hm = (d.getHours() % 12 || 12) + ":" + p(d.getMinutes()) + (d.getHours() < 12 ? " AM" : " PM");
  if(d.toDateString() === n.toDateString()) return bnd(hm);
  return dLabel(d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate())) + " · " + bnd(hm); }
function chUnread(){ var me = S.role === "admin"; return (S.chat || []).filter(function(m){ return me ? (m.from === "member" && !m.readA) : (m.from === "admin" && !m.readM); }).length; }
function chThreads(){
  var T = {};
  (S.chat || []).forEach(function(m){ var k = m.mid || m.memberEmail; var t = T[k] || (T[k] = {mid: m.mid, email: m.memberEmail, name: m.memberName, id: m.memberId, last: null, un: 0});
    if(!t.last || chTime(m) >= chTime(t.last)) t.last = m; if(m.from === "member" && !m.readA) t.un++; });
  return Object.keys(T).map(function(k){ return T[k]; }).sort(function(a, b){ return chTime(b.last) - chTime(a.last); });
}
function chMsgs(mid, email){ return (S.chat || []).filter(function(m){ return mid ? m.mid === mid : m.memberEmail === email; }).sort(function(a, b){ return chTime(a) - chTime(b); }); }
function chBubbles(list){
  if(!list.length) return '<div class="ch-empty"><i class="fa-regular fa-comments"></i><b>এখনো কোনো বার্তা নেই</b><span>নিচে লিখে প্রথম বার্তা পাঠান।</span></div>';
  var mine = S.role === "admin" ? "admin" : "member", h = "", lastDay = "";
  list.forEach(function(m){
    var ms = chTime(m), day = new Date(ms).toDateString();
    if(day !== lastDay){ lastDay = day; var d = new Date(ms), p = function(x){ return ("0" + x).slice(-2); }; h += '<div class="ch-day"><span>' + dLabel(d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate())) + '</span></div>'; }
    var me = m.from === mine, seen = me && (mine === "admin" ? m.readM : m.readA);
    var im = chImgOk(m.img) ? '<img class="ch-img" src="' + m.img + '" alt="ছবি" loading="lazy" data-act="chImgView" data-id="' + m.id + '"/>' : '', tx = String(m.text || ""), emo = !im && chEmoOnly(tx);
    h += '<div class="ch-b ' + (me ? 'me' : 'them') + (m.kind === "reminder" ? ' rem' : '') + (im ? ' pic' : '') + (emo ? ' emo' : '') + '">' + im + (tx || !im ? '<div class="ch-t">' + (m.kind === "reminder" ? '<b class="ch-rl"><i class="fa-solid fa-bell"></i> পেমেন্ট রিমাইন্ডার</b>' : '') + esc(tx).replace(/\n/g, "<br/>") + '</div>' : '') +
      '<small>' + (!me || mine === "member" ? '' : esc(m.byName || "") + ' · ') + chWhen(ms) + (me ? ' <i class="fa-solid fa-check' + (seen ? '-double seen' : '') + '"></i>' : '') + '</small></div>';
  });
  return h;
}
var CH_EMO = "😀 😁 😂 🤣 😊 😇 🙂 😉 😍 🥰 😘 😋 😎 🤗 🤔 😐 😴 😢 😭 😡 😮 🥺 🙏 🤲 👍 👎 👌 ✌️ 👏 🙌 💪 🤝 ❤️ 💚 💙 💜 🌹 🌸 🌙 ⭐ ✨ 🔥 🎉 🎁 📌 ✅ ❌ ⚠️ 💰 💵 🏦 📄 📞 📷 🕌 📿 ☕ 🍵 🍰 🤍".split(" ");
function chImgOk(v){ return typeof v === "string" && v.length < 1000000 && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/=]+$/.test(v); }
function chEmoOnly(t){ t = String(t || "").replace(/\s+/g, ""); return !!t && t.length <= 12 && !/[\wঀ-৿.,!?;:'"()\-]/.test(t); }
function chComposer(ph){
  return '<div class="ch-emo' + (S.chEmo ? ' on' : '') + '" id="chEmo">' + CH_EMO.map(function(e){ return '<button type="button" data-act="chEmoAdd" data-e="' + e + '">' + e + '</button>'; }).join("") + '</div>' +
    '<div class="ch-in"><button class="ch-ib" data-act="chPic" title="ছবি পাঠান" type="button"><i class="fa-solid fa-image"></i></button><input id="chFile" type="file" accept="image/*" hidden/>' +
    '<div class="ch-tw"><textarea id="chatTx" maxlength="2000" placeholder="' + esc(ph) + '" rows="1">' + esc(S.chatDraft || "") + '</textarea><button class="ch-eb' + (S.chEmo ? ' on' : '') + '" data-act="chEmoT" title="ইমোজি" type="button"><i class="fa-regular fa-face-smile"></i></button></div>' +
    '<button class="ch-send" data-act="chSend" title="পাঠান (Enter)" type="button"><i class="fa-solid fa-paper-plane"></i></button></div>';
}
VIEWS.inbox = function(){
  var adm = S.role === "admin";
  if(!adm){
    var m = S.me; if(!m) return '<div class="pn pend"><h2>সদস্য প্রোফাইল পাওয়া যায়নি</h2><p>কোষাধ্যক্ষের সাথে যোগাযোগ করুন।</p></div>';
    chMarkRead(m.id, m.email);
    return '<div class="pn ch-wrap one open"><div class="ch-main"><div class="ch-hd"><button class="ch-back" data-v="dashboard" title="ফিরে যান" type="button"><i class="fa-solid fa-arrow-left"></i></button><span class="ch-av adm"><i class="fa-solid fa-user-tie"></i></span><div><b>কোষাধ্যক্ষ / পরিচালনা কমিটি</b><small>সাধারণত ২৪ ঘণ্টার মধ্যে উত্তর দেওয়া হয়</small></div></div>' +
      '<div class="ch-box" id="chatBox">' + chBubbles(chMsgs(m.id, lc(m.email))) + '</div>' + chComposer("এখানে আপনার বার্তা লিখুন…") + '</div></div>';
  }
  var th = chThreads(), sel = S.chatM || (th[0] && th[0].mid) || "", q = lc(S.chatQ || "");
  var mm = sel ? memById(sel) : null;
  var list = th.filter(function(t){ return !q || lc(t.name + " " + t.id).indexOf(q) >= 0; }).map(function(t){
    var lm = t.last, pre = (lm.from === "admin" ? "আপনি: " : "") + (chImgOk(lm.img) && !lm.text ? "📷 ছবি" : String(lm.text || "").replace(/\s+/g, " ").slice(0, 46));
    var mem = memById(t.mid) || {name: t.name};
    return '<button class="ch-th' + (t.mid === sel ? ' on' : '') + (t.un ? ' un' : '') + '" data-act="chOpen" data-id="' + esc(t.mid || "") + '" type="button">' + avatar(mem, 42) + '<span class="ch-tm"><b>' + esc(mem.name || t.name || "") + '</b><small>' + esc(pre) + '</small></span><span class="ch-tr"><small>' + chWhen(chTime(lm)) + '</small>' + (t.un ? '<em>' + bnd(t.un) + '</em>' : '') + '</span></button>'; }).join("");
  var right = mm ? '<div class="ch-hd"><button class="ch-back" data-act="chBack" title="সব কথোপকথন" type="button"><i class="fa-solid fa-arrow-left"></i></button>' + avatar(mm, 40) + '<div class="ch-hn"><b>' + esc(mm.name) + '</b><small>' + esc(String(mm.memberId || "").toUpperCase()) + (mm.phone ? ' · ' + esc(mm.phone) : '') + '</small></div><div class="ch-ha"><button class="bt bt-out bt-sm" data-act="chRemind" data-id="' + mm.id + '" title="বকেয়ার হিসাবসহ রিমাইন্ডার পাঠান" type="button"><i class="fa-solid fa-bell"></i><span> রিমাইন্ডার</span></button><button class="bt bt-ghost bt-sm" data-v="member" data-p="' + mm.id + '" title="প্রোফাইল" type="button"><i class="fa-regular fa-user"></i><span> প্রোফাইল</span></button></div></div>' +
      '<div class="ch-box" id="chatBox">' + chBubbles(chMsgs(mm.id)) + '</div>' + chComposer(mm.name + "-কে বার্তা লিখুন…")
    : '<div class="ch-empty big"><i class="fa-regular fa-comments"></i><b>একটি কথোপকথন বেছে নিন</b><span>বামের তালিকা থেকে, অথবা “নতুন বার্তা” দিয়ে যেকোনো সদস্যকে লিখুন।</span></div>';
  if(mm && (S.chOpenM || !chMob())) chMarkRead(mm.id);
  return '<div class="ch-top"><div class="ch-sum"><b>' + bnd(th.length) + '</b> কথোপকথন · <b>' + bnd(chUnread()) + '</b> অপঠিত</div><div class="ch-acts"><button class="bt bt-blue bt-sm" data-act="chAll" type="button"><i class="fa-solid fa-bullhorn"></i> সবাইকে বার্তা</button><button class="bt bt-red bt-sm" data-act="chRemindAll" type="button"><i class="fa-solid fa-bell"></i> বকেয়াদের সবাইকে রিমাইন্ডার</button></div></div>' +
    '<div class="pn ch-wrap' + (S.chOpenM && mm ? ' open' : '') + '"><aside class="ch-side"><div class="ch-lh"><b>চ্যাট</b><small>' + bnd(chUnread()) + ' অপঠিত</small></div><div class="ch-sh"><select id="chNew"><option value="">＋ নতুন বার্তা — সদস্য বেছে নিন</option>' + S.members.filter(function(m){ return m.status === "active"; }).slice().sort(byMid).map(function(m){ return '<option value="' + m.id + '">' + esc(String(m.memberId || "").toUpperCase() + " — " + m.name) + '</option>'; }).join("") + '</select>' +
    '<input id="chQ" placeholder="কথোপকথন খুঁজুন…" value="' + esc(S.chatQ || "") + '"/></div><div class="ch-list">' + (list || '<p class="mu ch-none">এখনো কোনো কথোপকথন নেই।</p>') + '</div></aside><div class="ch-main">' + right + '</div></div>';
};
function chMarkRead(mid, email){
  var adm = S.role === "admin", un = (S.chat || []).filter(function(m){ return (mid ? m.mid === mid : m.memberEmail === email) && (adm ? (m.from === "member" && !m.readA) : (m.from === "admin" && !m.readM)); });
  if(!un.length || S.chMarking) return; S.chMarking = true;
  var b = db.batch(); un.slice(0, 400).forEach(function(m){ var u = {}; u[adm ? "readA" : "readM"] = true; b.update(col("chat").doc(m.id), u); });
  b.commit().catch(function(e){ console.warn("chat read", e); }).then(function(){ S.chMarking = false; });
}
ACT.accDel = function(){
  var m = S.me; if(!m) return;
  if(!confirm("আপনার লগইন অ্যাকাউন্ট ও ব্যক্তিগত তথ্য (নাম, ছবি, ঠিকানা, NID ইত্যাদি) মুছে ফেলার অনুরোধ কোষাধ্যক্ষের কাছে পাঠানো হবে।\n\nসঞ্চয় ও করযের হিসাব নিষ্পত্তির পর অনুরোধটি কার্যকর হবে; সংগঠনের আর্থিক রেকর্ড (সদস্য নম্বর ও পরিমাণ) নিয়ম অনুযায়ী সংরক্ষিত থাকতে পারে।\n\nঅনুরোধ পাঠাবেন?")) return;
  chPost(m, "🗑️ অ্যাকাউন্ট ও ব্যক্তিগত তথ্য মুছে ফেলার অনুরোধ: আমি আমার লগইন অ্যাকাউন্ট ও ব্যক্তিগত তথ্য মুছে ফেলতে চাই। অনুগ্রহ করে আমার হিসাব নিষ্পত্তি করে ব্যবস্থা নিন।").then(function(){ toast("অনুরোধ পাঠানো হয়েছে — কোষাধ্যক্ষ আপনার সাথে যোগাযোগ করবেন।"); }).catch(ERR);
};
function chPost(m, text, kind, img){
  var adm = S.role === "admin", d = {mid: m.id, memberEmail: lc(m.email || ""), memberName: m.name || "", memberId: m.memberId || "", from: adm ? "admin" : "member", text: String(text).slice(0, 2000), at: TS(), t: Date.now(), byUid: S.user.uid, byName: myName(), readA: adm, readM: !adm};
  if(kind) d.kind = kind;
  if(img) d.img = img;
  return col("chat").add(d);
}
ACT.chSend = function(){
  var tx = $("chatTx"), v = tx ? tx.value.trim() : ""; if(!v) return;
  var m = S.role === "admin" ? memById(S.chatM || ((chThreads()[0] || {}).mid)) : S.me;
  if(!m){ toast("আগে একজন সদস্য বেছে নিন।"); return; }
  if(!m.email){ toast("এই সদস্যের ইমেইল নেই — আগে প্রোফাইলে ইমেইল যোগ করুন, তবেই তিনি বার্তা দেখতে পাবেন।"); return; }
  S.chatDraft = ""; tx.value = ""; tx.style.height = "auto"; S.chatM = m.id; S.chEmo = false;
  chPost(m, v).then(chScroll).catch(ERR);
};
ACT.chOpen = function(D){ S.chatM = D.id; S.chatDraft = ""; S.chOpenM = true; S.chEmo = false; render(true); chScroll(); };
ACT.chBack = function(){ S.chOpenM = false; S.chEmo = false; render(true); };
function chMob(){ return window.matchMedia && window.matchMedia("(max-width:820px)").matches; }
function chScroll(){ setTimeout(function(){ var cb = $("chatBox"); if(cb) cb.scrollTop = cb.scrollHeight; }, 30); }
ACT.chEmoT = function(){ S.chEmo = !S.chEmo; var p = $("chEmo"); if(p) p.classList.toggle("on", S.chEmo); var b = document.querySelector(".ch-eb"); if(b) b.classList.toggle("on", S.chEmo); };
ACT.chEmoAdd = function(D, el){ var e = (el && el.getAttribute("data-e")) || D.e || ""; var tx = $("chatTx"); if(!tx || !e) return;
  var a = tx.selectionStart != null ? tx.selectionStart : tx.value.length, b = tx.selectionEnd != null ? tx.selectionEnd : a;
  tx.value = tx.value.slice(0, a) + e + tx.value.slice(b); S.chatDraft = tx.value; try{ tx.setSelectionRange(a + e.length, a + e.length); }catch(_){} };
ACT.chPic = function(){ var f = $("chFile"); if(f){ f.value = ""; f.click(); } };
ACT.chImgView = function(D){ var m = findIn(S.chat || [], D.id); if(!m || !chImgOk(m.img)) return;
  var o = document.createElement("div"); o.className = "ch-lb"; o.innerHTML = '<img src="' + m.img + '" alt=""/><button class="ch-lbx" type="button" title="বন্ধ করুন"><i class="fa-solid fa-xmark"></i></button>';
  o.addEventListener("click", function(e){ if(e.target.tagName !== "IMG") o.remove(); }); document.body.appendChild(o); };
function chTarget(){ return S.role === "admin" ? memById(S.chatM || ((chThreads()[0] || {}).mid)) : S.me; }
/* shrink a photo in the phone/browser before sending — keeps each message well under Firestore's 1 MB document limit */
function chShrink(file){ return new Promise(function(ok, no){
  if(!file || !/^image\//.test(file.type)){ no(new Error("শুধু ছবি পাঠানো যাবে।")); return; }
  var url = URL.createObjectURL(file), img = new Image();
  img.onload = function(){ URL.revokeObjectURL(url); var max = 1280, q = 0.72, out = "";
    for(var i = 0; i < 6; i++){ var k = Math.min(1, max / Math.max(img.width, img.height)), c = document.createElement("canvas"); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      var g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height); out = c.toDataURL("image/jpeg", q);
      if(out.length <= 420000) break; max = Math.round(max * 0.8); q = Math.max(0.5, q - 0.06); }
    out.length <= 850000 ? ok(out) : no(new Error("ছবিটি অনেক বড় — ছোট একটি ছবি দিন।")); };
  img.onerror = function(){ URL.revokeObjectURL(url); no(new Error("ছবিটি খোলা যায়নি।")); };
  img.src = url; }); }
function chSendPic(file){
  var m = chTarget(); if(!m){ toast("আগে একজন সদস্য বেছে নিন।"); return; }
  if(!m.email){ toast("এই সদস্যের ইমেইল নেই — আগে প্রোফাইলে ইমেইল যোগ করুন।"); return; }
  toast("ছবি পাঠানো হচ্ছে…");
  chShrink(file).then(function(du){ var tx = $("chatTx"), cap = tx ? tx.value.trim() : ""; if(tx){ tx.value = ""; } S.chatDraft = ""; S.chatM = m.id; return chPost(m, cap, null, du); })
    .then(function(){ toast("ছবি পাঠানো হয়েছে।"); chScroll(); }).catch(function(e){ toast((e && e.message) || "ছবি পাঠানো যায়নি।"); });
}
function dueText(m){
  var D = memDue(m), L = [];
  if(D.over.length) L.push("• মাসিক সঞ্চয় বকেয়া: " + D.over.map(ymLabel).join(", ") + " — মোট " + tk(D.overAmt));
  else L.push("• পরের মাসিক সঞ্চয়: " + ymLabel(D.next) + " — " + tk(D.amt) + " (শেষ তারিখ " + dLabel(D.nd) + ")");
  D.loans.forEach(function(x){ if(x.I.overdue) L.push("• করয " + (x.l.receiptNo || "") + " — কিস্তি বকেয়া " + tk(x.I.overdue)); else if(x.nd) L.push("• করয " + (x.l.receiptNo || "") + " — পরের কিস্তি " + tk(x.I.inst) + " (" + dLabel(x.nd) + ")"); });
  return {txt: "আসসালামু আলাইকুম, " + m.name + "।\n" + SET("orgBn") + " — বিনীত রিমাইন্ডার:\n" + L.join("\n") + "\nনির্ধারিত সময়ে পরিশোধ করার অনুরোধ রইল। জাযাকাল্লাহ খাইরান।", due: D.over.length > 0 || D.loans.some(function(x){ return x.I.overdue > 0; })};
}
ACT.chRemind = function(D){ var m = memById(D.id); if(!m) return; if(!m.email){ toast("এই সদস্যের ইমেইল নেই।"); return; } chPost(m, dueText(m).txt, "reminder").then(function(){ toast("রিমাইন্ডার পাঠানো হয়েছে।"); }).catch(ERR); };
ACT.chRemindAll = function(){
  var L = S.members.filter(function(m){ return m.status === "active" && m.email && dueText(m).due; });
  if(!L.length){ toast("এখন কারো বকেয়া নেই — রিমাইন্ডার পাঠানোর দরকার নেই।"); return; }
  if(!confirm(bnd(L.length) + " জন বকেয়া সদস্যকে তাদের নিজ নিজ হিসাবসহ রিমাইন্ডার বার্তা পাঠাবেন?")) return;
  var b = db.batch(); L.forEach(function(m){ var d = {mid: m.id, memberEmail: lc(m.email), memberName: m.name || "", memberId: m.memberId || "", from: "admin", text: dueText(m).txt, kind: "reminder", at: TS(), t: Date.now(), byUid: S.user.uid, byName: myName(), readA: true, readM: false}; b.set(col("chat").doc(), d); });
  b.commit().then(function(){ toast(bnd(L.length) + " জনকে রিমাইন্ডার পাঠানো হয়েছে।"); }).catch(ERR);
};
document.addEventListener("input", function(e){ var t = e.target; if(!t) return; if(t.id === "chatTx"){ S.chatDraft = t.value; t.style.height = "auto"; t.style.height = Math.min(140, t.scrollHeight) + "px"; } if(t.id === "chQ"){ S.chatQ = t.value; clearTimeout(S.chqT); S.chqT = setTimeout(function(){ render(true); var q = $("chQ"); if(q){ q.focus(); q.setSelectionRange(q.value.length, q.value.length); } }, 250); } });
document.addEventListener("change", function(e){ var t = e.target; if(t && t.id === "chFile" && t.files && t.files[0]){ chSendPic(t.files[0]); return; } if(t && t.id === "chNew" && t.value){ S.chatM = t.value; S.chatDraft = ""; S.chOpenM = true; render(true); setTimeout(function(){ var x = $("chatTx"); if(x) x.focus(); }, 50); } });
document.addEventListener("keydown", function(e){ if(e.target && e.target.id === "chatTx" && e.key === "Enter" && !e.shiftKey && !e.isComposing){ e.preventDefault(); ACT.chSend(); } });

/* =================== PAYMENT REMINDER (সদস্যের সামনে লাল রিমাইন্ডার) =================== */
function remInfo(m){
  if(!m || m.status !== "active") return null;
  var D = memDue(m), it = [], soon = 5;
  if(D.over.length) it.push({ic: "fa-solid fa-triangle-exclamation", t: "মাসিক সঞ্চয় বকেয়া — " + bnd(D.over.length) + " মাস", s: D.over.map(ymLabel).join(", "), a: D.overAmt, bad: true});
  else if(D.days <= soon) it.push({ic: "fa-regular fa-calendar", t: ymLabel(D.next) + " মাসের সঞ্চয় জমার সময় হয়েছে", s: "শেষ তারিখ " + dLabel(D.nd) + " · " + dueWhen(D.days), a: D.amt, bad: false});
  D.loans.forEach(function(x){
    if(x.I.overdue) it.push({ic: "fa-solid fa-hand-holding-dollar", t: "করযের কিস্তি বকেয়া", s: "করয নং " + (x.l.receiptNo || "") + " · অবশিষ্ট মোট " + tk(x.I.due), a: x.I.overdue, bad: true});
    else if(x.nd && daysTo(x.nd) <= soon) it.push({ic: "fa-regular fa-clock", t: "করযের কিস্তি দেওয়ার সময় হয়েছে", s: "করয নং " + (x.l.receiptNo || "") + " · শেষ তারিখ " + dLabel(x.nd) + " · " + dueWhen(daysTo(x.nd)), a: x.I.inst, bad: false});
  });
  if(!it.length) return null;
  return {items: it, total: sum(it, function(x){ return x.a; }), bad: it.some(function(x){ return x.bad; })};
}
function remBanner(m){
  var R = remInfo(m); if(!R) return "";
  return '<div class="rmd' + (R.bad ? ' bad' : '') + '"><div class="rmd-h"><span class="rmd-ic"><i class="fa-solid fa-bell"></i></span><div><b>' + (R.bad ? 'পেমেন্ট বকেয়া আছে' : 'পেমেন্টের সময় হয়েছে') + '</b><small>' + esc(SET("orgBn")) + ' — স্বয়ংক্রিয় রিমাইন্ডার</small></div><div class="rmd-t"><small>মোট দেয়</small><b>' + tk(R.total) + '</b></div></div>' +
    '<div class="rmd-l">' + R.items.map(function(x){ return '<div class="rmd-i"><i class="' + x.ic + '"></i><div><b>' + esc(x.t) + '</b><span>' + esc(x.s) + '</span></div><em>' + tk(x.a) + '</em></div>'; }).join("") + '</div>' +
    '<div class="rmd-f"><span><i class="fa-solid fa-circle-info"></i> কোষাধ্যক্ষের কাছে পরিশোধ করলে রিমাইন্ডারটি নিজে থেকেই চলে যাবে।</span><button class="bt bt-sm rmd-b" data-v="inbox" type="button"><i class="fa-regular fa-comments"></i> কোষাধ্যক্ষকে বার্তা</button></div></div>';
}
/* pop-up once per day when the member opens the portal */
function remPopup(){
  if(S.role === "admin" || !S.me || S.remShown) return;
  var R = remInfo(S.me); if(!R) return;
  var key = "kh-rem-" + S.me.id, td = today(); try{ if(localStorage.getItem(key) === td) { S.remShown = true; return; } localStorage.setItem(key, td); }catch(_){}
  S.remShown = true;
  setTimeout(function(){ if(S.role === "admin" || !S.me) return; openM('<div class="rmd-pop">' + remBanner(S.me) + '<div class="rmd-pa"><button class="bt bt-ghost" data-act="mclose" type="button">ঠিক আছে</button><button class="bt bt-red" data-act="mclose" data-v="profile" type="button"><i class="fa-regular fa-id-card"></i> আমার হিসাব দেখুন</button></div></div>', "rmd-m"); }, 900);
}

/* skeleton (loading shimmer) */
function skel(n){ var h = '<div class="sk-w">'; for(var i = 0; i < (n || 4); i++) h += '<div class="sk-row"><span class="sk sk-c"></span><span class="sk-l"><span class="sk" style="width:' + (40 + (i * 17) % 45) + '%"></span><span class="sk" style="width:' + (20 + (i * 23) % 35) + '%"></span></span></div>'; return h + '</div>'; }
function skelPage(){ return '<div class="sk-kg">' + [1,2,3,4].map(function(){ return '<div class="sk-k"><span class="sk sk-c"></span><span class="sk-l"><span class="sk" style="width:60%"></span><span class="sk" style="width:40%;height:18px"></span></span></div>'; }).join("") + '</div><div class="pn">' + skel(6) + '</div>'; }
/* =================== AUDIT LOG + UNDO =================== */
var AUD = {ok: false, cur: null, mem: {}, seq: 0, skip: {audit: 1, meta: 1, "public": 1, chat: 1, memberEmails: 1, pledger: 1, devices: 1}, inAdd: 0, list: []};
var AUD_CACHE = {members: "members", deposits: "deposits", withdrawals: "wds", loans: "loans", repayments: "repays", expenses: "expenses", investments: "invests", notices: "notices", board: "board", gallery: "gallery", messages: "messages", users: "users", transfers: "transfers", payReq: "payReq", svcReq: "svc", ftReq: "ft", complaints: "cmp", meetings: "meetings", polls: "polls"};
var AUD_COL = {"public": "ওয়েবসাইটের পরিসংখ্যান", meta: "রসিদ নম্বরের কাউন্টার", audit: "অডিট লগ", members: "সদস্য", deposits: "জমা", withdrawals: "উত্তোলন", loans: "করয", repayments: "কিস্তি", expenses: "খরচ", investments: "বিনিয়োগ", notices: "নোটিশ", noticeFiles: "নোটিশ সংযুক্তি", board: "পরিচালনা পর্ষদ", gallery: "গ্যালারি", galleryFull: "গ্যালারি (বড় ছবি)", messages: "বার্তা", users: "ইউজার", settings: "সেটিংস"};
var AUD_LBL = {"f:svDone": "টপআপ / দান সম্পন্ন", ftOk: "ফান্ড ট্রান্সফার অনুমোদন", "f:cmpRep": "অভিযোগের উত্তর", "f:svcSet": "সেবা সেটিংস", dDep: "জমা রসিদ মুছে ফেলা", dLoan: "করয মুছে ফেলা", dRep: "কিস্তি রসিদ মুছে ফেলা", dExp: "খরচ মুছে ফেলা", dInv: "বিনিয়োগ মুছে ফেলা", dNotice: "নোটিশ মুছে ফেলা", dBoard: "পর্ষদ সদস্য মুছে ফেলা", dMsg: "বার্তা মুছে ফেলা", dGal: "ছবি মুছে ফেলা", dWd: "উত্তোলন রসিদ মুছে ফেলা", dReq: "নিবন্ধন অনুরোধ বাতিল", dLink: "লিংক মুছে ফেলা",
  tStatus: "সদস্যপদের অবস্থা পরিবর্তন", aApprove: "করয অনুমোদন", aReject: "করয আবেদন বাতিল", mkAdmin: "ইউজারের ভূমিকা পরিবর্তন", mkLogin: "লগইন অ্যাকাউন্ট খোলা", ucPhotoDel: "প্রোফাইল ছবি মুছে ফেলা",
  "f:deposit": "জমা এন্ট্রি", "f:member": "নতুন সদস্য যোগ", "f:detail": "সদস্যের তথ্য হালনাগাদ", "f:loan": "করয এন্ট্রি / আবেদন", "f:repay": "কিস্তি আদায়", "f:expense": "খরচ এন্ট্রি", "f:invest": "বিনিয়োগ এন্ট্রি", "f:closeInv": "বিনিয়োগ সমাপ্তি", "f:notice": "নোটিশ প্রকাশ",
  "f:board": "পর্ষদ সদস্য সংরক্ষণ", "f:link": "লিংক যোগ", "f:settings": "সেটিংস সংরক্ষণ", "f:withdraw": "উত্তোলন এন্ট্রি", "f:gallery": "গ্যালারিতে ছবি যোগ", photo: "ছবি আপলোড", revert: "ফিরিয়ে আনা (Undo)", restore: "ব্যাকআপ থেকে রিস্টোর"};
function audBegin(name, extra){ AUD.cur = {g: "g" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), n: name, l: AUD_LBL[name] || name, x: extra || null}; return AUD.cur; }
function audOn(c){ return AUD.ok && S.user && S.role === "admin" && !AUD.skip[c] && !AUD.off; }
function audPlain(o){ var r = {}; if(!o) return null; for(var k in o){ if(k !== "id" && o.hasOwnProperty(k)) r[k] = o[k]; } return r; }
function audBefore(c, id){
  if(c === "settings" && id === "app") return audPlain(S.settings);
  if(c === "deposits"){ var od = findIn(S.opsDeps || [], id); if(od) return audPlain(od); }
  if(c === "galleryFull") return S.galFull && S.galFull[id] ? {img: S.galFull[id]} : null;
  if(c === "noticeFiles") return S.nfCache && S.nfCache[id] ? audPlain(S.nfCache[id]) : null;
  var k = AUD_CACHE[c]; if(!k || !S[k]) return null;
  var o = findIn(S[k], id); return o ? audPlain(o) : null;
}
function audIsFV(v){ try{ return v instanceof firebase.firestore.FieldValue; }catch(_){ return false; } }
function audVal(v){
  if(audIsFV(v)){ try{ if(v.isEqual(firebase.firestore.FieldValue.delete())) return undefined; }catch(_){} return firebase.firestore.Timestamp.now(); }
  return v;
}
function audMerge(base, data){ var r = audPlain(base) || {}; for(var k in data){ var v = audVal(data[k]); if(v === undefined) delete r[k]; else r[k] = v; } return r; }
function audSum(c, o){
  o = o || {}; var p = [];
  if(o.memberName || o.name) p.push(o.memberName || o.name);
  if(o.memberId) p.push(o.memberId);
  if(o.receiptNo || o.voucherNo) p.push(o.receiptNo || o.voucherNo);
  if(o.title) p.push(o.title);
  if(o.category) p.push(o.category);
  if(o.amount) p.push("৳" + (+o.amount).toLocaleString("en-IN"));
  return p.join(" · ").slice(0, 160);
}
function audBig(o){ try{ return JSON.stringify(o).length; }catch(_){ return 0; } }
function audTrim(o){ if(!o) return o; var r = {}; for(var k in o){ var v = o[k]; r[k] = (typeof v === "string" && v.length > 60000) ? "[বড় ফাইল — লগে রাখা হয়নি]" : v; } return r; }
function audLog(op, c, id, before, after, ctx){
  if(!audOn(c)) return;
  ctx = ctx || AUD.cur || audBegin("other");
  var e = {t: Date.now(), at: TS(), by: S.user.uid, byName: (S.profile && S.profile.name) || S.user.email || "", byEmail: S.user.email || "", g: ctx.g, gl: ctx.l, op: op, c: c, d: id, sum: audSum(c, after || before), before: before || null, after: after || null, n: ++AUD.seq};
  if(ctx.x && ctx.x.revertOf) e.revertOf = ctx.x.revertOf;
  if(audBig(e) > 900000){ e.before = audTrim(e.before); e.after = audTrim(e.after); e.trimmed = true; }
  (AUD.mem[ctx.g] = AUD.mem[ctx.g] || []).push(e);
  AUD.off = true;
  try{ col("audit").add(e).catch(function(err){ console.warn("audit", err); }); }catch(err){ console.warn("audit", err); }
  AUD.off = false;
  if(op === "delete" && !e.revertOf && ctx.n !== "restore") showUndo(ctx);
}
function audRec(ref){ try{ return {c: ref.parent.id, id: ref.id}; }catch(_){ return null; } }
function audInstall(){
  try{
    var F = firebase.firestore, DR = F.DocumentReference.prototype, CR = F.CollectionReference.prototype, TX = F.Transaction.prototype, WB = F.WriteBatch.prototype, FS = F.Firestore.prototype;
    var oSet = DR.set, oUpd = DR.update, oDel = DR.delete, oAdd = CR.add;
    DR.set = function(data, opt){
      var r = audRec(this), ctx = AUD.cur, me = this;
      if(!r || AUD.inAdd || !audOn(r.c)) return oSet.apply(this, arguments);
      var b = audBefore(r.c, r.id), a = opt && opt.merge ? audMerge(b, data) : audMerge(null, data);
      return oSet.apply(this, arguments).then(function(x){ audLog(b ? "update" : "create", r.c, me.id, b, a, ctx); return x; });
    };
    DR.update = function(data){
      var r = audRec(this), ctx = AUD.cur, me = this;
      if(!r || !audOn(r.c) || typeof data !== "object") return oUpd.apply(this, arguments);
      var b = audBefore(r.c, r.id), a = audMerge(b, data);
      return oUpd.apply(this, arguments).then(function(x){ audLog("update", r.c, me.id, b, a, ctx); return x; });
    };
    DR.delete = function(){
      var r = audRec(this), ctx = AUD.cur, me = this;
      if(!r || !audOn(r.c)) return oDel.apply(this, arguments);
      var b = audBefore(r.c, r.id);
      return oDel.apply(this, arguments).then(function(x){ audLog("delete", r.c, me.id, b, null, ctx); return x; });
    };
    CR.add = function(data){
      var c = this.id, ctx = AUD.cur;
      if(!audOn(c)) return oAdd.apply(this, arguments);
      var a = audMerge(null, data), p;
      AUD.inAdd++; try{ p = oAdd.apply(this, arguments); } finally { AUD.inAdd--; }
      return p.then(function(ref){ audLog("create", c, ref.id, null, a, ctx); return ref; });
    };
    function wrapW(P){
      var s = P.set, u = P.update, d = P["delete"];
      P.set = function(ref, data, opt){ var r = audRec(ref); if(r && audOn(r.c)){ var b = audBefore(r.c, r.id); (this.__aud = this.__aud || []).push([b ? "update" : "create", r.c, r.id, b, opt && opt.merge ? audMerge(b, data) : audMerge(null, data)]); } return s.apply(this, arguments); };
      P.update = function(ref, data){ var r = audRec(ref); if(r && audOn(r.c) && typeof data === "object"){ var b = audBefore(r.c, r.id); (this.__aud = this.__aud || []).push(["update", r.c, r.id, b, audMerge(b, data)]); } return u.apply(this, arguments); };
      P["delete"] = function(ref){ var r = audRec(ref); if(r && audOn(r.c)){ (this.__aud = this.__aud || []).push(["delete", r.c, r.id, audBefore(r.c, r.id), null]); } return d.apply(this, arguments); };
    }
    wrapW(TX); wrapW(WB);
    var oCommit = WB.commit;
    WB.commit = function(){ var me = this, ctx = AUD.cur; return oCommit.apply(this, arguments).then(function(x){ (me.__aud || []).forEach(function(e){ audLog(e[0], e[1], e[2], e[3], e[4], ctx); }); me.__aud = []; return x; }); };
    var oRun = FS.runTransaction;
    FS.runTransaction = function(fn){ var last = null, ctx = AUD.cur; return oRun.call(this, function(tx){ tx.__aud = []; last = tx; return fn(tx); }).then(function(x){ if(last) (last.__aud || []).forEach(function(e){ audLog(e[0], e[1], e[2], e[3], e[4], ctx); }); return x; }); };
    AUD.ok = true;
  }catch(err){ console.warn("Audit log unavailable:", err); AUD.ok = false; }
}
/* revert a whole action (group) — newest write first */
function audGroup(g){ var m = AUD.mem[g]; if(m && m.length) return m.slice(); return (S.audit || []).filter(function(e){ return e.g === g; }); }
function audRevert(g, quiet){
  var list = audGroup(g).filter(function(e){ return !e.revertOf; }).sort(function(a, b){ return (b.t - a.t) || ((b.n || 0) - (a.n || 0)); });
  if(!list.length){ toast("এই কাজের বিস্তারিত পাওয়া যায়নি।"); return Promise.resolve(false); }
  var bad = list.filter(function(e){ return e.op !== "create" && !e.before; });
  if(bad.length){ toast("পুরনো তথ্য সংরক্ষিত না থাকায় এটি ফিরিয়ে আনা যাচ্ছে না।"); return Promise.resolve(false); }
  var ctx = audBegin("revert", {revertOf: g});
  var p = Promise.resolve();
  list.forEach(function(e){
    p = p.then(function(){
      AUD.cur = ctx;
      var ref = col(e.c).doc(e.d);
      if(e.op === "create") return ref.delete();
      return ref.set(e.before);
    });
  });
  return p.then(function(){ if(!quiet) toast("আগের অবস্থায় ফিরিয়ে আনা হয়েছে।"); hideUndo(); return true; }).catch(function(err){ ERR(err); return false; });
}
/* 30-second undo bar */
var UNDO = {t: null, g: null, left: 0};
function showUndo(ctx){
  if(UNDO.g === ctx.g) return;
  UNDO.g = ctx.g; UNDO.left = 30;
  var b = $("undoBar");
  if(!b){ b = document.createElement("div"); b.id = "undoBar"; b.className = "undo"; document.body.appendChild(b); }
  function paint(){ b.innerHTML = '<i class="fa-regular fa-trash-can"></i><span><b>' + esc(ctx.l) + '</b> সম্পন্ন হয়েছে</span><button data-undo="1" type="button"><i class="fa-solid fa-rotate-left"></i> Undo (' + bnd(UNDO.left) + ')</button><button aria-label="বন্ধ" class="ux" data-undox="1" type="button">×</button>'; }
  paint(); b.classList.add("on");
  clearInterval(UNDO.t);
  UNDO.t = setInterval(function(){ UNDO.left--; if(UNDO.left <= 0){ hideUndo(); return; } var btn = b.querySelector("[data-undo]"); if(btn) btn.innerHTML = '<i class="fa-solid fa-rotate-left"></i> Undo (' + bnd(UNDO.left) + ')'; }, 1000);
}
function hideUndo(){ clearInterval(UNDO.t); UNDO.g = null; var b = $("undoBar"); if(b) b.classList.remove("on"); }
document.addEventListener("click", function(e){
  var t = e.target; if(!t.closest) return;
  if(t.closest("[data-undo]")){ var g = UNDO.g; if(g){ var btn = t.closest("[data-undo]"); btn.disabled = true; audRevert(g); } return; }
  if(t.closest("[data-undox]")) hideUndo();
});

/* ---------- Audit log view ---------- */
S.auF = "all"; S.auC = "all"; S.auLim = 200;
var AUD_OP = {create: ["যোগ", "green"], update: ["পরিবর্তন", "blue"], "delete": ["মুছে ফেলা", "red"]};
function audTime(e){ var d = e.t ? new Date(e.t) : (e.at && e.at.toDate ? e.at.toDate() : null); if(!d) return "—"; var p = function(n){ return ("0" + n).slice(-2); }; return dLabel(d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate())) + ", " + bnd(p(d.getHours()) + ":" + p(d.getMinutes())); }
function audDiff(e){
  if(e.op !== "update" || !e.before || !e.after) return "";
  var keys = {}, out = [];
  Object.keys(e.before).concat(Object.keys(e.after)).forEach(function(k){ keys[k] = 1; });
  Object.keys(keys).forEach(function(k){
    if(k === "updatedAt" || k === "createdAt") return;
    var a = e.before[k], b = e.after[k], sa = typeof a === "object" ? JSON.stringify(a) : String(a == null ? "" : a), sb = typeof b === "object" ? JSON.stringify(b) : String(b == null ? "" : b);
    if(sa === sb) return;
    var short = function(s){ s = String(s); return /^data:/.test(s) ? "[ছবি]" : (s.length > 40 ? s.slice(0, 40) + "…" : s); };
    out.push('<span class="au-k"><b>' + esc(k) + '</b> ' + esc(short(sa) || "—") + ' → ' + esc(short(sb) || "—") + '</span>');
  });
  return out.slice(0, 6).join("");
}
VIEWS.audit = function(){
  var all = (S.audit || []).slice().sort(function(a, b){ return (b.t || 0) - (a.t || 0); });
  var reverted = {}; all.forEach(function(e){ if(e.revertOf) reverted[e.revertOf] = e; });
  var cols = {}; all.forEach(function(e){ cols[e.c] = 1; });
  var list = all.filter(function(e){ return (S.auF === "all" || e.op === S.auF) && (S.auC === "all" || e.c === S.auC); });
  var groups = [], gi = {};
  list.forEach(function(e){ if(gi[e.g] === undefined){ gi[e.g] = groups.length; groups.push({g: e.g, l: e.gl, t: e.t, by: e.byName || e.byEmail, items: [], rv: e.revertOf}); } groups[gi[e.g]].items.push(e); });
  var h = '<div class="note"><i class="fa-solid fa-shield-halved"></i><span>এডমিনের প্রতিটি যোগ, পরিবর্তন ও মুছে ফেলার রেকর্ড এখানে স্থায়ীভাবে থাকে — কেউ মুছতে পারে না। ভুল এন্ট্রি হলে <b>“আগের অবস্থায় ফেরান”</b> চাপলে কাজটি উল্টে যাবে, আর সেটিও লগে লেখা থাকবে।</span></div>';
  h += '<div class="vh"><div class="vh-r"><select class="sel" data-bind="auF"><option value="all">সব ধরনের কাজ</option>' + Object.keys(AUD_OP).map(function(k){ return '<option value="' + k + '"' + (S.auF === k ? ' selected="selected"' : '') + '>' + AUD_OP[k][0] + '</option>'; }).join("") + '</select>' +
    '<select class="sel" data-bind="auC"><option value="all">সব বিভাগ</option>' + Object.keys(cols).map(function(k){ return '<option value="' + k + '"' + (S.auC === k ? ' selected="selected"' : '') + '>' + esc(AUD_COL[k] || k) + '</option>'; }).join("") + '</select></div>' +
    '<span class="mu">' + num(groups.length) + 'টি কাজ</span><button class="bt bt-blue bt-sm" data-act="auPdf" type="button"><i class="fa-solid fa-file-pdf"></i> PDF / প্রিন্ট</button></div>';
  if(!S.ready.audit) return h + skel(6);
  if(!groups.length) return h + '<div class="pn"><div class="empty">এখনো কোনো রেকর্ড নেই।</div></div>';
  h += '<div class="aul">' + groups.map(function(G){
    var ops = {}; G.items.forEach(function(e){ ops[e.op] = 1; });
    var main = ops["delete"] ? "delete" : ops.update ? "update" : "create", O = AUD_OP[main], done = reverted[G.g];
    var canRv = !G.rv && !done && G.items.every(function(e){ return e.op === "create" || e.before; });
    return '<div class="au-i' + (done ? ' rv' : '') + (G.rv ? ' isrv' : '') + '"><span class="au-ic ' + (G.rv ? 'purple' : O[1]) + '"><i class="fa-solid ' + (G.rv ? 'fa-rotate-left' : main === "delete" ? 'fa-trash-can' : main === "update" ? 'fa-pen' : 'fa-plus') + '"></i></span>' +
      '<div class="au-b"><div class="au-h"><b>' + esc(G.l || "কাজ") + '</b><span class="st ' + (G.rv ? 'purple' : O[1]) + '">' + (G.rv ? 'ফিরিয়ে আনা' : O[0]) + '</span>' + (done ? '<span class="st gray">উল্টানো হয়েছে · ' + audTime(done) + '</span>' : '') + '</div>' +
      '<div class="au-m"><i class="fa-regular fa-clock"></i> ' + audTime(G) + ' · <i class="fa-regular fa-user"></i> ' + esc(G.by || "—") + '</div>' +
      G.items.slice(0, 5).map(function(e){ return '<div class="au-r"><span class="au-c">' + esc(AUD_COL[e.c] || e.c) + '</span>' + esc(e.sum || e.d) + (e.op !== main ? ' <small class="mu">(' + AUD_OP[e.op][0] + ')</small>' : '') + (audDiff(e) ? '<div class="au-d">' + audDiff(e) + '</div>' : '') + '</div>'; }).join("") + (G.items.length > 5 ? '<div class="mu">আরও ' + num(G.items.length - 5) + 'টি পরিবর্তন…</div>' : '') + '</div>' +
      (canRv ? '<button class="bt bt-out bt-sm" data-act="auRevert" data-g="' + G.g + '" type="button"><i class="fa-solid fa-rotate-left"></i> আগের অবস্থায় ফেরান</button>' : '') + '</div>';
  }).join("") + '</div>';
  if(all.length >= S.auLim) h += '<div class="c" style="margin-top:14px"><button class="bt bt-ghost" data-act="auMore" type="button">আরও পুরনো রেকর্ড দেখুন</button></div>';
  return h;
};
ACT.auRevert = function(D){
  var g = D.g, list = audGroup(g);
  var later = (S.audit || []).filter(function(e){ return e.g !== g && !e.revertOf && list.some(function(x){ return x.c === e.c && x.d === e.d && e.t > x.t; }); });
  if(!confirm("এই কাজটি উল্টে আগের অবস্থায় ফিরিয়ে আনবেন?" + (later.length ? "\n\nসতর্কতা: এই তথ্যে পরে আরও " + later.length + "টি পরিবর্তন হয়েছে — সেগুলোও মুছে যাবে।" : ""))) return;
  audRevert(g);
};
ACT.auMore = function(){ S.auLim += 300; reconnectAudit(); };
function reconnectAudit(){ if(S.auUnsub){ try{ S.auUnsub(); }catch(_){} } var before = S.unsub.length; listen("audit", col("audit").orderBy("t", "desc").limit(S.auLim)); S.auUnsub = S.unsub[S.unsub.length - 1]; }
/* =================== BACKUP & RESTORE =================== */
var BK_COLS = ["members", "deposits", "withdrawals", "loans", "repayments", "expenses", "investments", "transfers", "bankAccounts", "bankTx", "chat", "memberUpdates", "notices", "noticeFiles", "board", "gallery", "galleryFull", "messages", "users", "settings", "public", "meta", "audit", "payReq", "meetings", "polls", "votes", "complaints", "svcReq", "ftReq"];
var BK_BIG = {galleryFull: 1, noticeFiles: 1};
function bkEnc(v){
  if(v == null) return v;
  if(Array.isArray(v)) return v.map(bkEnc);
  if(typeof v === "object"){
    if(typeof v.toDate === "function"){ try{ return {__ts: v.toDate().toISOString()}; }catch(_){ return null; } }
    if(v instanceof Date) return {__ts: v.toISOString()};
    var r = {}; for(var k in v){ if(v.hasOwnProperty(k)) r[k] = bkEnc(v[k]); } return r;
  }
  return v;
}
function bkDec(v){
  if(v == null) return v;
  if(Array.isArray(v)) return v.map(bkDec);
  if(typeof v === "object"){
    if(typeof v.__ts === "string" && Object.keys(v).length === 1){ var d = new Date(v.__ts); return isNaN(d) ? null : firebase.firestore.Timestamp.fromDate(d); }
    var r = {}; for(var k in v){ if(v.hasOwnProperty(k)) r[k] = bkDec(v[k]); } return r;
  }
  return v;
}
function bkFetchAll(withBig, onStep){
  var out = {}, p = Promise.resolve(), cols = BK_COLS.filter(function(c){ return withBig || !BK_BIG[c]; });
  cols.forEach(function(c, i){
    p = p.then(function(){ if(onStep) onStep(c, i, cols.length); return col(c).get(); }).then(function(q){ var o = {}; q.forEach(function(d){ o[d.id] = bkEnc(d.data()); }); out[c] = o; }).catch(function(err){ console.warn("backup", c, err); out[c] = out[c] || {}; });
  });
  return p.then(function(){ return out; });
}
function bkFileName(){ var d = new Date(), p = function(n){ return ("0" + n).slice(-2); }; return "karz-hasanah-backup-" + d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()) + "_" + p(d.getHours()) + p(d.getMinutes()) + ".json"; }
ACT.backup = function(D, btn){
  var withBig = !$("bkSmall") || !$("bkSmall").checked;
  if(btn) btn.disabled = true;
  var bar = $("bkProg");
  bkFetchAll(withBig, function(c, i, n){ if(bar) bar.innerHTML = '<div class="prog big"><i style="width:' + Math.round(i * 100 / n) + '%"></i></div><small>' + esc(AUD_COL[c] || c) + ' সংগ্রহ হচ্ছে…</small>'; }).then(function(data){
    var counts = {}, total = 0; Object.keys(data).forEach(function(c){ counts[c] = Object.keys(data[c]).length; total += counts[c]; });
    var file = {app: "teachers-welfare-karz-hasanah", format: 2, exportedAt: new Date().toISOString(), by: S.user && S.user.email, project: firebaseConfig.projectId, counts: counts, collections: data};
    download(bkFileName(), JSON.stringify(file), "application/json");
    ls("kh-lastBackup", new Date().toISOString());
    AUD.off = true; col("settings").doc("app").set({lastBackup: new Date().toISOString()}, {merge: true}).catch(function(){}).then(function(){ AUD.off = false; });
    if(bar) bar.innerHTML = '<div class="rs-ok2"><i class="fa-solid fa-circle-check"></i> ব্যাকআপ ডাউনলোড হয়েছে — মোট ' + num(total) + 'টি রেকর্ড।</div>';
    toast("ব্যাকআপ ফাইল ডাউনলোড হয়েছে।");
  }).catch(ERR).then(function(){ if(btn) btn.disabled = false; });
};
/* normalise both the new (format 2) and the old array backup */
function bkParse(obj){
  if(obj && obj.collections && typeof obj.collections === "object") return obj.collections;
  var map = {members: "members", deposits: "deposits", withdrawals: "withdrawals", loans: "loans", repayments: "repayments", expenses: "expenses", investments: "investments", notices: "notices", board: "board"}, out = {};
  Object.keys(map).forEach(function(k){ if(Array.isArray(obj[k])){ var o = {}; obj[k].forEach(function(x){ if(x && x.id){ var c = {}; for(var f in x) if(f !== "id") c[f] = x[f]; o[x.id] = c; } }); out[map[k]] = o; } });
  if(obj.settings && typeof obj.settings === "object") out.settings = {app: obj.settings};
  return Object.keys(out).length ? out : null;
}
S.bk = null;
document.addEventListener("change", function(e){
  var t = e.target; if(!t || t.id !== "rsFile") return;
  var f = t.files && t.files[0]; if(!f) return;
  var r = new FileReader();
  r.onload = function(){
    var obj = null; try{ obj = JSON.parse(r.result); }catch(_){}
    var data = obj && bkParse(obj);
    if(!data){ toast("এটি সঠিক ব্যাকআপ ফাইল নয়।"); S.bk = null; render(true); return; }
    S.bk = {name: f.name, at: obj.exportedAt || "", data: data};
    render(true);
  };
  r.readAsText(f);
});
VIEWS.backup = function(){
  var last = SET("lastBackup") || ls("kh-lastBackup"), lastD = last ? new Date(last) : null, days = lastD ? Math.floor((Date.now() - lastD) / 864e5) : null;
  var h = '<div class="g2">' +
    panel("ব্যাকআপ নিন", "fa-solid fa-cloud-arrow-down", '<div class="pn-b"><p class="mu">সব সদস্য, জমা, করয, কিস্তি, খরচ, বিনিয়োগ, নোটিশ, গ্যালারি, সেটিংস ও অডিট লগ — সবকিছু একটি ফাইলে আপনার কম্পিউটার বা ফোনে ডাউনলোড হবে।</p>' +
      '<div class="bk-last ' + (days === null || days > 31 ? 'warn' : 'ok') + '"><i class="fa-regular fa-clock"></i> সর্বশেষ ব্যাকআপ: <b>' + (lastD ? dLabel(lastD.toISOString().slice(0, 10)) + ' (' + num(days) + ' দিন আগে)' : 'এখনো নেওয়া হয়নি') + '</b></div>' +
      '<label class="ck"><input id="bkSmall" type="checkbox"/> গ্যালারির বড় ছবি ও নোটিশের ফাইল বাদ দিন (ফাইল ছোট হবে)</label>' +
      '<button class="bt bt-blue full" data-act="backup" type="button"><i class="fa-solid fa-download"></i> এখনই ব্যাকআপ ডাউনলোড করুন</button><div id="bkProg" class="bk-prog"></div></div>') +
    panel("ব্যাকআপ থেকে রিস্টোর", "fa-solid fa-clock-rotate-left", '<div class="pn-b">' + bkRestoreHTML() + '</div>') + '</div>';
  h += panel("সম্পূর্ণ লেনদেনের ইতিহাস", "fa-solid fa-file-pdf", '<div class="pn-b"><p class="mu">শুরু থেকে আজ পর্যন্ত প্রতিটি লেনদেন — তারিখ, রসিদ, বিবরণ, নাম, আয়, ব্যয় ও চলমান স্থিতিসহ, অর্থবছর অনুযায়ী — এক PDF-এ।</p><button class="bt bt-blue full" data-act="pFull" type="button"><i class="fa-solid fa-file-pdf"></i> সম্পূর্ণ লেনদেন ইতিহাস ডাউনলোড (PDF)</button></div>');
  h += panel("প্রতিদিন নিজে থেকে Google Drive-এ ব্যাকআপ (প্রতি ৭ দিনে ইমেইলেও)", "fa-regular fa-envelope", '<div class="pn-b">' + bkAutoStatus() + bkAutoHTML() + '</div>');
  return h;
};
function bkRestoreHTML(){
  if(!S.bk) return '<p class="mu">আগে ডাউনলোড করা ব্যাকআপ ফাইল (.json) — ওয়েবসাইট থেকে নেওয়া বা ইমেইলে আসা — বেছে নিন। ফাইলে কী কী আছে আগে দেখাবে, তারপর আপনি নিশ্চিত করলে রিস্টোর হবে।</p><label class="drop"><input accept=".json,application/json" class="hide" id="rsFile" type="file"/><i class="fa-solid fa-file-arrow-up"></i><span>ব্যাকআপ ফাইল বেছে নিন</span></label>';
  var B = S.bk, rows = Object.keys(B.data).filter(function(c){ return BK_COLS.indexOf(c) >= 0 && Object.keys(B.data[c] || {}).length; }).map(function(c){ var n = Object.keys(B.data[c] || {}).length; return '<tr><td><label class="ck"><input checked="checked" data-rc="' + c + '" type="checkbox"/> ' + esc(AUD_COL[c] || c) + '</label></td><td class="am">' + num(n) + 'টি</td></tr>'; });
  return '<div class="bk-f"><i class="fa-regular fa-file-lines"></i><div><b>' + esc(B.name) + '</b><small>' + (B.at ? 'ব্যাকআপের সময়: ' + esc(audTime({t: Date.parse(B.at)})) : '') + '</small></div><button class="bt bt-ghost bt-sm" data-act="rsClear" type="button">বদলান</button></div>' +
    table(["বিভাগ", "রেকর্ড"], rows, "") +
    '<div class="f"><label>কীভাবে রিস্টোর হবে</label><select class="inp" id="rsMode"><option value="missing">শুধু যা এখন নেই তা যোগ হবে (নিরাপদ)</option><option value="overwrite">ব্যাকআপের তথ্য দিয়ে বদলে দিন (একই রেকর্ড পুরনো অবস্থায় ফিরবে)</option></select></div>' +
    '<div class="note warn"><i class="fa-solid fa-triangle-exclamation"></i><span>রিস্টোরের আগে বর্তমান অবস্থার একটি ব্যাকআপ নিয়ে রাখুন। নিশ্চিত করতে নিচের ঘরে <b>RESTORE</b> লিখুন।</span></div>' +
    '<div class="f"><input autocomplete="off" class="inp" id="rsConfirm" placeholder="RESTORE" type="text"/></div>' +
    '<button class="bt bt-orange full" data-act="rsRun" type="button"><i class="fa-solid fa-clock-rotate-left"></i> রিস্টোর শুরু করুন</button><div class="bk-prog" id="rsProg"></div>';
}
ACT.rsClear = function(){ S.bk = null; render(true); };
ACT.rsRun = function(D, btn){
  var B = S.bk; if(!B) return;
  if(($("rsConfirm").value || "").trim().toUpperCase() !== "RESTORE"){ toast("নিশ্চিত করতে ঘরে RESTORE লিখুন।"); return; }
  var mode = $("rsMode").value, cols = Array.prototype.map.call(document.querySelectorAll("[data-rc]:checked"), function(x){ return x.getAttribute("data-rc"); });
  if(!cols.length){ toast("অন্তত একটি বিভাগ বেছে নিন।"); return; }
  btn.disabled = true;
  var prog = $("rsProg"), done = 0, skipped = 0, total = 0, stats = {};
  cols.forEach(function(c){ total += Object.keys(B.data[c] || {}).length; });
  function paint(msg){ prog.innerHTML = '<div class="prog big"><i style="width:' + (total ? Math.round(done * 100 / total) : 100) + '%"></i></div><small>' + msg + '</small>'; }
  paint("শুরু হচ্ছে…");
  AUD.off = true;
  var p = Promise.resolve();
  cols.forEach(function(c){
    p = p.then(function(){ return col(c).get(); }).then(function(q){
      var have = {}; q.forEach(function(d){ have[d.id] = 1; });
      var ids = Object.keys(B.data[c] || {}).filter(function(id){ var ex = have[id]; if(ex && (mode === "missing" || c === "audit")){ skipped++; done++; return false; } return true; });
      stats[c] = ids.length;
      var chain = Promise.resolve();
      for(var i = 0; i < ids.length; i += 400){ (function(chunk){ chain = chain.then(function(){ var b = db.batch(); chunk.forEach(function(id){ b.set(col(c).doc(id), bkDec(B.data[c][id])); }); return b.commit().then(function(){ done += chunk.length; paint(esc(AUD_COL[c] || c) + " রিস্টোর হচ্ছে… " + num(done) + " / " + num(total)); }); }); })(ids.slice(i, i + 400)); }
      return chain;
    });
  });
  p.then(function(){
    AUD.off = false;
    var ctx = audBegin("restore"), n = 0; Object.keys(stats).forEach(function(k){ n += stats[k]; });
    try{ col("audit").add({t: Date.now(), at: TS(), by: S.user.uid, byName: (S.profile && S.profile.name) || S.user.email, byEmail: S.user.email, g: ctx.g, gl: ctx.l, op: "restore", c: "backup", d: B.name, sum: B.name + " — " + n + "টি রেকর্ড (" + (mode === "missing" ? "শুধু অনুপস্থিত" : "বদলে দেওয়া") + ")", before: null, after: {counts: stats, mode: mode}}); }catch(_){}
    prog.innerHTML = '<div class="rs-ok2"><i class="fa-solid fa-circle-check"></i> রিস্টোর সম্পন্ন — ' + num(n) + 'টি রেকর্ড লেখা হয়েছে' + (skipped ? ', ' + num(skipped) + 'টি আগে থেকেই ছিল বলে বাদ' : '') + '।</div>';
    toast("রিস্টোর সম্পন্ন হয়েছে।"); S.bk = null;
    setTimeout(function(){ reconnect(true); }, 1200);
  }).catch(function(err){ AUD.off = false; ERR(err); btn.disabled = false; });
};
function bkAutoHTML(){
  return '<div class="bk-auto"><div><p>ওয়েবসাইট নিজে ইমেইল পাঠাতে পারে না, তাই আপনার Google অ্যাকাউন্টের ফ্রি <b>Google Apps Script</b> প্রতি ৭ দিনে (সকাল ৯টায় পরীক্ষা করে) সব তথ্যের ব্যাকআপ নিয়ে এবং ওয়েবসাইটের “বার্তা পাঠান” ফর্মের প্রতিটি বার্তা (১০ মিনিট পরপর) <b>' + esc((S.user && S.user.email) || "আপনার ইমেইল") + '</b>-এ পাঠাবে এবং Google Drive-এর “Karz Hasanah Backups” ফোল্ডারে জমা রাখবে। একবার চালু করলেই হবে:</p>' +
    '<ol class="bk-steps"><li><a href="https://script.google.com/home/projects/create" rel="noopener" target="_blank">script.google.com</a> খুলে নতুন প্রজেক্ট তৈরি করুন (যে Gmail দিয়ে Firebase খুলেছেন সেটি দিয়ে)।</li>' +
    '<li>বাম পাশের ⚙️ <b>Project Settings</b> → <b>Show "appsscript.json" manifest file in editor</b> চালু করুন।</li>' +
    '<li>নিচের <b>Code.gs</b> কপি করে Code.gs ফাইলে বসান, আর <b>appsscript.json</b> কপি করে appsscript.json ফাইলে বসান। Save (💾) চাপুন।</li>' +
    '<li>উপরের ফাংশন তালিকা থেকে <b>setupMonthlyBackup</b> বেছে <b>Run</b> চাপুন → অনুমতি (Allow) দিন।</li>' +
    '<li>কয়েক মিনিটের মধ্যে প্রথম ব্যাকআপ ইমেইল আসবে। এরপর প্রতি ৭ দিনে নিজে থেকেই আসবে।</li></ol></div>' +
    '<div class="bk-btns"><button class="bt bt-purple" data-act="gsCopy" data-k="code" type="button"><i class="fa-regular fa-copy"></i> Code.gs কপি</button><button class="bt bt-out" data-act="gsCopy" data-k="manifest" type="button"><i class="fa-regular fa-copy"></i> appsscript.json কপি</button><button class="bt bt-ghost" data-act="gsDl" type="button"><i class="fa-solid fa-download"></i> দুটো ফাইল ডাউনলোড</button></div></div>';
}
function gsManifest(){ return JSON.stringify({timeZone: "Asia/Dhaka", exceptionLogging: "STACKDRIVER", runtimeVersion: "V8", oauthScopes: ["https://www.googleapis.com/auth/datastore", "https://www.googleapis.com/auth/script.external_request", "https://www.googleapis.com/auth/script.send_mail", "https://www.googleapis.com/auth/drive", "https://www.googleapis.com/auth/script.scriptapp", "https://www.googleapis.com/auth/userinfo.email", "https://www.googleapis.com/auth/firebase.messaging"]}, null, 2); }
function gsCode(){ return GS_TEMPLATE.replace("__PROJECT_ID__", firebaseConfig.projectId).replace("__EMAIL__", (S.user && S.user.email) || ""); }
ACT.gsCopy = function(D){ var txt = D.k === "manifest" ? gsManifest() : gsCode(); try{ navigator.clipboard.writeText(txt).then(function(){ toast((D.k === "manifest" ? "appsscript.json" : "Code.gs") + " কপি হয়েছে।"); }, function(){ download(D.k === "manifest" ? "appsscript.json" : "Code.gs", txt, "text/plain"); }); }catch(_){ download(D.k === "manifest" ? "appsscript.json" : "Code.gs", txt, "text/plain"); } };
ACT.gsDl = function(){ download("Code.gs", gsCode(), "text/plain"); setTimeout(function(){ download("appsscript.json", gsManifest(), "application/json"); }, 400); };
var GS_TEMPLATE = "/**\n * Teachers Welfare Karz Hasanah — automatic backup\n * Every day (~9 AM) this script reads every Firestore collection and saves a JSON\n * backup file to Google Drive (\"Karz Hasanah Backups\" folder; backups older than 60 days\n * are moved to the bin, the newest 10 are always kept). Every 7 days the backup is also\n * e-mailed to you. The same file can be restored from the website:\n * Dashboard → সেটিংস ও নিরাপত্তা → ব্যাকআপ ও রিস্টোর.\n *\n * It also forwards every message sent from the website's contact form\n * (\"বার্তা পাঠান\") to your email, checking every 10 minutes.\n *\n * It also e-mails every member a receipt when a deposit, savings withdrawal,\n * loan (karz) or loan instalment is entered for them, sends app notifications\n * (checked every 5 minutes), and after each financial year e-mails every member\n * a yearly statement (PDF).\n *\n * First time: choose \"setupMonthlyBackup\" in the toolbar and press Run.\n * (Already set up the backup before? Just run \"setupMemberMail\" once.)\n */\nvar PROJECT_ID = \"__PROJECT_ID__\";\nvar EMAIL_TO = \"__EMAIL__\";            // backup + website messages are sent here (empty = this Google account)\nvar ORG_NAME = \"টিচার্স ওয়েলফেয়ার করযে হাসানাহ, ফরিদপুর\";\nvar SENDER_NAME = \"Teachers Welfare Karz Hasanah\";\nvar SITE_URL = \"https://karzhasanah.blogspot.com\";\nvar MAIL_WITHDRAWALS = true;                   // false = no e-mail for savings withdrawals\nvar FOLDER_NAME = \"Karz Hasanah Backups\";\nvar COLLECTIONS = [\"members\", \"deposits\", \"withdrawals\", \"loans\", \"repayments\", \"expenses\", \"investments\", \"transfers\", \"bankAccounts\", \"bankTx\", \"chat\", \"memberUpdates\", \"payReq\", \"meetings\", \"polls\", \"votes\", \"complaints\", \"svcReq\", \"ftReq\",\n  \"notices\", \"noticeFiles\", \"board\", \"gallery\", \"galleryFull\", \"messages\", \"users\", \"settings\", \"public\", \"meta\", \"audit\"];\nvar MAX_MAIL_BYTES = 20 * 1024 * 1024;  // bigger files are only linked from Drive\n\n/** Run this once. It creates the monthly backup + message e-mail schedules and sends the first backup now. */\nfunction setupMonthlyBackup() {\n  stopMonthlyBackup();\n  ScriptApp.newTrigger(\"autoBackup\").timeBased().everyDays(1).atHour(9).create();\n  setupMessageEmail();\n  setupMemberMail();\n  monthlyBackup();\n  PropertiesService.getScriptProperties().setProperty(\"lastBackup\", String(Date.now()));\n}\n\n/** Runs daily: a full backup to Drive every day; it is e-mailed too when 7 days have passed since the last e-mail. */\nfunction autoBackup() {\n  var P = PropertiesService.getScriptProperties();\n  var last = Number(P.getProperty(\"lastBackup\") || 0);\n  try { annualCheck_(); } catch (e) { console.warn(\"annual: \" + e); }\n  var mail = Date.now() - last >= 7 * 24 * 3600 * 1000 - 6 * 3600 * 1000;\n  monthlyBackup(mail);\n  if (mail) P.setProperty(\"lastBackup\", String(Date.now()));\n}\n\n/** Keeps the Drive folder tidy: backups older than 60 days go to the bin; the newest 10 always stay. */\nfunction cleanOldBackups_() {\n  var cutoff = Date.now() - 60 * 24 * 3600 * 1000, it = getFolder_().getFiles(), list = [];\n  while (it.hasNext()) { var f = it.next(); if (/^karz-hasanah-backup-/.test(f.getName())) list.push(f); }\n  list.sort(function (a, b) { return b.getDateCreated().getTime() - a.getDateCreated().getTime(); });\n  list.forEach(function (f, i) { if (i >= 10 && f.getDateCreated().getTime() < cutoff) f.setTrashed(true); });\n}\n\n/** Run this once to get website contact-form messages by e-mail (every 10 minutes). */\nfunction setupMessageEmail() {\n  ScriptApp.getProjectTriggers().forEach(function (t) {\n    if (t.getHandlerFunction() === \"forwardMessages\") ScriptApp.deleteTrigger(t);\n  });\n  ScriptApp.newTrigger(\"forwardMessages\").timeBased().everyMinutes(10).create();\n  forwardMessages();\n}\n\n/** Sends every not-yet-forwarded website message to your e-mail, then marks it as sent. */\nfunction forwardMessages() {\n  var to = EMAIL_TO || Session.getEffectiveUser().getEmail();\n  var docs = listDocs_(\"messages\"), sent = 0;\n  docs.sort(function (a, b) { return String(a.data.createdAt && a.data.createdAt.__ts || \"\").localeCompare(String(b.data.createdAt && b.data.createdAt.__ts || \"\")); });\n  for (var i = 0; i < docs.length && sent < 25; i++) {\n    var d = docs[i], m = d.data;\n    if (m.emailed === true) continue;\n    var when = m.createdAt && m.createdAt.__ts ? Utilities.formatDate(new Date(m.createdAt.__ts), \"Asia/Dhaka\", \"dd MMM yyyy, hh:mm a\") : \"\";\n    var phone = String(m.phone || \"\").replace(/[^0-9+]/g, \"\");\n    var html = \"<div style='font-family:Arial,sans-serif;font-size:14px;color:#222;max-width:560px'>\" +\n      \"<h2 style='color:#4428b8;margin:0 0 10px'>ওয়েবসাইট থেকে নতুন বার্তা</h2>\" +\n      \"<table style='border-collapse:collapse;font-size:14px'>\" +\n      \"<tr><td style='padding:4px 14px 4px 0;color:#666'>নাম</td><td><b>\" + esc_(m.name || \"—\") + \"</b></td></tr>\" +\n      \"<tr><td style='padding:4px 14px 4px 0;color:#666'>মোবাইল</td><td><b>\" + esc_(m.phone || \"—\") + \"</b>\" + (phone ? \" &nbsp;<a href='tel:\" + phone + \"'>কল করুন</a>\" : \"\") + \"</td></tr>\" +\n      \"<tr><td style='padding:4px 14px 4px 0;color:#666'>সময়</td><td>\" + when + \"</td></tr></table>\" +\n      \"<div style='margin-top:12px;padding:12px 14px;background:#f6f3ff;border-left:4px solid #5b3fd6;border-radius:6px;white-space:pre-wrap'>\" + esc_(m.msg || \"\") + \"</div>\" +\n      \"<p style='color:#888;font-size:12px;margin-top:14px'>এই বার্তাটি ওয়েবসাইটের “বার্তা পাঠান” ফর্ম থেকে এসেছে।</p></div>\";\n    MailApp.sendEmail({to: to, subject: \"📩 ওয়েবসাইটের বার্তা — \" + (m.name || \"নতুন বার্তা\"), htmlBody: html, name: \"Karz Hasanah Website\"});\n    markEmailed_(d.id);\n    sent++;\n  }\n}\n\n/* ===================== MEMBER RECEIPT E-MAILS + PUSH NOTIFICATIONS ===================== */\n\n/** Run once (again after every code update): every 5 minutes new deposits / withdrawals / loans / instalments\n    are e-mailed to the member, and app notifications (chat, notices, polls, payments, guarantor requests) are sent.\n    Older entries are NOT e-mailed. */\nfunction setupMemberMail() {\n  ScriptApp.getProjectTriggers().forEach(function (t) {\n    if (t.getHandlerFunction() === \"mailReceipts\") ScriptApp.deleteTrigger(t);\n  });\n  var P = PropertiesService.getScriptProperties();\n  if (!P.getProperty(\"mailStart\")) P.setProperty(\"mailStart\", new Date().toISOString());\n  ScriptApp.newTrigger(\"mailReceipts\").timeBased().everyMinutes(5).create();\n  mailReceipts();\n}\n\n/** Turn member receipt e-mails and app notifications off (backup keeps running). */\nfunction stopMemberMail() {\n  ScriptApp.getProjectTriggers().forEach(function (t) {\n    if (t.getHandlerFunction() === \"mailReceipts\") ScriptApp.deleteTrigger(t);\n  });\n}\n\nfunction mailReceipts() {\n  var P = PropertiesService.getScriptProperties(), start = P.getProperty(\"mailStart\");\n  if (!start) return;\n  var lock = LockService.getScriptLock();\n  if (!lock.tryLock(1000)) return;\n  try {\n    var runAt = Date.now(), last = Number(P.getProperty(\"lastRun\") || 0);\n    var since = new Date(Math.max(new Date(start).getTime(), (last || runAt) - 3 * 3600 * 1000)).toISOString();\n    var budget = {left: Math.max(0, Math.min(60, MailApp.getRemainingDailyQuota() - 5))};\n    var steps = [\n      function () { mailDeposits_(since, budget); },\n      function () { mailRepayments_(since, budget); },\n      function () { if (MAIL_WITHDRAWALS) mailWithdrawals_(since, budget); },\n      function () { mailLoans_(start, since, budget); },\n      function () { mailGuarantors_(since, budget); },\n      function () { pushChat_(since); },\n      function () { pushPayReq_(since); },\n      function () { pushSvc_(since); },\n      function () { pushFt_(since); },\n      function () { pushComplaints_(since); },\n      function () { pushNews_(since); },\n      function () { pushAppVersion_(); }\n    ], errs = [];\n    steps.forEach(function (f) { try { f(); } catch (e) { errs.push(String(e && e.message || e)); } });\n    if (!errs.length) P.setProperty(\"lastRun\", String(runAt));\n    else console.warn(errs.join(\"\\n\"));\n  } finally { lock.releaseLock(); }\n}\n\nfunction sinceQ_(collection, field, since) { return queryDocs_(collection, [fFilter_(field, \"GREATER_THAN_OR_EQUAL\", {timestampValue: since})]); }\n\nfunction mailDeposits_(since, budget) {\n  var groups = {};\n  sinceQ_(\"deposits\", \"createdAt\", since).forEach(function (d) {\n    var x = d.data; if (x.mailed === true || x.mailed === \"skip\") return;\n    var k = (x.memberRef || \"\") + \"|\" + (x.createdAt && x.createdAt.__ts || d.id);\n    (groups[k] = groups[k] || []).push(d);\n  });\n  Object.keys(groups).forEach(function (k) {\n    var g = groups[k], x = g[0].data;\n    g.sort(function (a, b) { return String(a.data.month || \"\").localeCompare(String(b.data.month || \"\")); });\n    var total = 0; g.forEach(function (d) { total += +d.data.amount || 0; });\n    if (!okMail_(x.memberEmail)) { g.forEach(function (d) { patch_(\"deposits\", d.id, {mailed: \"skip\"}); }); pushMember_(x.memberEmail, \"✅ জমা গ্রহণ — \" + tk_(total), \"আপনার জমা সফলভাবে গ্রহণ করা হয়েছে।\", \"profile\"); return; }\n    if (budget.left <= 0) return;\n    var rows = g.map(function (d) { return [d.data.type === \"monthly\" ? \"মাসিক জমা — \" + ym_(d.data.month) : depType_(d.data.type), tk_(d.data.amount), d.data.receiptNo || \"\"]; });\n    var bal = savings_(x.memberRef);\n    var body = \"<p>আপনার নিচের জমাটি সফলভাবে গ্রহণ করা হয়েছে। জাযাকাল্লাহু খাইরান।</p>\" +\n      table_([\"বিবরণ\", \"পরিমাণ\", \"রসিদ নং\"], rows) +\n      kv_([[\"মোট জমা (এবার)\", \"<b>\" + tk_(total) + \"</b>\"], [\"তারিখ\", dt_(x.date)], [\"মাধ্যম\", esc_(x.method || \"—\")],\n           [\"আপনার সঞ্চয় স্থিতি\", \"<b>\" + tk_(bal) + \"</b>\"]]);\n    var subj = \"✅ জমা গ্রহণ — \" + tk_(total) + (g.length > 1 ? \" (\" + bn_(g.length) + \" মাস)\" : \"\");\n    send_(x, subj, \"জমার রসিদ\", body);\n    pushMember_(x.memberEmail, subj, \"আপনার সঞ্চয় স্থিতি এখন \" + tk_(bal), \"profile\");\n    g.forEach(function (d) { patch_(\"deposits\", d.id, {mailed: true}); });\n    budget.left--;\n  });\n}\n\nfunction mailWithdrawals_(since, budget) {\n  sinceQ_(\"withdrawals\", \"createdAt\", since).forEach(function (d) {\n    var x = d.data; if (x.mailed === true || x.mailed === \"skip\") return;\n    var subj = \"💸 সঞ্চয় উত্তোলন — \" + tk_(x.amount);\n    if (!okMail_(x.memberEmail)) { patch_(\"withdrawals\", d.id, {mailed: \"skip\"}); return; }\n    if (budget.left <= 0) return;\n    var body = \"<p>আপনার সঞ্চয় থেকে নিচের টাকা উত্তোলন করা হয়েছে।</p>\" +\n      kv_([[\"উত্তোলনের পরিমাণ\", \"<b>\" + tk_(x.amount) + \"</b>\"], [\"রসিদ নং\", esc_(x.receiptNo || \"—\")], [\"তারিখ\", dt_(x.date)],\n           [\"কারণ\", esc_(x.reason || \"—\")], [\"মাধ্যম\", esc_(x.method || \"—\")], [\"উত্তোলনের পর সঞ্চয় স্থিতি\", \"<b>\" + tk_(x.balAfter) + \"</b>\"]]) +\n      \"<p style='color:#888;font-size:12px'>এই উত্তোলন আপনার জানা না থাকলে অনুগ্রহ করে কোষাধ্যক্ষের সাথে যোগাযোগ করুন।</p>\";\n    send_(x, subj, \"উত্তোলনের রসিদ\", body);\n    pushMember_(x.memberEmail, subj, \"উত্তোলনের পর সঞ্চয় স্থিতি \" + tk_(x.balAfter), \"profile\");\n    patch_(\"withdrawals\", d.id, {mailed: true});\n    budget.left--;\n  });\n}\n\nfunction mailRepayments_(since, budget) {\n  sinceQ_(\"repayments\", \"createdAt\", since).forEach(function (d) {\n    var x = d.data; if (x.mailed === true || x.mailed === \"skip\") return;\n    var done = +x.dueAfter <= 0, subj = (done ? \"🎉 করয সম্পূর্ণ পরিশোধিত — \" : \"✅ কিস্তি গ্রহণ — \") + tk_(x.amount);\n    if (!okMail_(x.memberEmail)) { patch_(\"repayments\", d.id, {mailed: \"skip\"}); return; }\n    if (budget.left <= 0) return;\n    var body = (done ? \"<p style='font-size:16px;color:#1a7f37'><b>আলহামদুলিল্লাহ! আপনার করযে হাসানাহ সম্পূর্ণ পরিশোধিত হয়েছে।</b></p>\" : \"<p>আপনার করযের কিস্তি সফলভাবে গ্রহণ করা হয়েছে। জাযাকাল্লাহু খাইরান।</p>\") +\n      kv_([[\"কিস্তির পরিমাণ\", \"<b>\" + tk_(x.amount) + \"</b>\"], [\"রসিদ নং\", esc_(x.receiptNo || \"—\")], [\"করয নং\", esc_(x.loanNo || \"—\")],\n           [\"তারিখ\", dt_(x.date)], [\"মাধ্যম\", esc_(x.method || \"—\")], [\"করযের বাকি\", \"<b>\" + tk_(x.dueAfter) + \"</b>\"]]);\n    send_(x, subj, \"কিস্তির রসিদ\", body);\n    pushMember_(x.memberEmail, subj, done ? \"আলহামদুলিল্লাহ! করয সম্পূর্ণ পরিশোধিত।\" : \"করযের বাকি \" + tk_(x.dueAfter), \"profile\");\n    patch_(\"repayments\", d.id, {mailed: true});\n    budget.left--;\n  });\n}\n\nfunction mailLoans_(start, since, budget) {\n  var t0 = new Date(start).getTime(), startDay = String(start).slice(0, 10), seen = {}, list = [];\n  [\"createdAt\", \"decidedAt\", \"updatedAt\"].forEach(function (f) {\n    sinceQ_(\"loans\", f, since).forEach(function (d) { if (!seen[d.id]) { seen[d.id] = 1; list.push(d); } });\n  });\n  list.forEach(function (d) {\n    var x = d.data; if (x.status !== \"running\") return;\n    var tops = x.topups || [], sentTops = +x.mailedTops || 0;\n    var when = Math.max(ts_(x.decidedAt), ts_(x.createdAt));\n    if (x.mailed !== true && x.mailed !== \"skip\") {\n      if (when < t0 || !okMail_(x.memberEmail)) {\n        var oldTops = tops.filter(function (t) { return String(t.date || \"\") < startDay; }).length;\n        patch_(\"loans\", d.id, {mailed: when < t0 ? true : \"skip\", mailedTops: when < t0 ? oldTops : tops.length});\n        if (when < t0) x.mailed = true, sentTops = oldTops; else return;\n      } else {\n        if (budget.left <= 0) return;\n        var first = addMonths_(String(x.disbursedOn || x.date || \"\").slice(0, 7), 1);\n        var body = \"<p>আপনার করযে হাসানাহ বিতরণ করা হয়েছে। আল্লাহ তাআলা এতে বরকত দান করুন।</p>\" +\n          kv_([[\"করয নং\", \"<b>\" + esc_(x.receiptNo || \"—\") + \"</b>\"], [\"করযের পরিমাণ\", \"<b>\" + tk_(x.amount) + \"</b>\"], [\"বিতরণের তারিখ\", dt_(x.disbursedOn || x.date)],\n               [\"মেয়াদ\", bn_(x.months) + \" মাস\"], [\"মাসিক কিস্তি\", \"<b>\" + tk_(x.installment) + \"</b>\"], [\"প্রথম কিস্তির মাস\", ym_(first)],\n               [\"জামিনদার\", esc_(x.guarantor || \"—\")]]) +\n          \"<p>সময়মতো কিস্তি পরিশোধ করে অন্য সদস্যদের করয পাওয়ার সুযোগ করে দিন। প্রতিটি কিস্তি জমা হলে আপনি ইমেইলে রসিদ পাবেন।</p>\";\n        send_(x, \"🤝 করযে হাসানাহ বিতরণ — \" + tk_(x.amount), \"করয বিতরণের তথ্য\", body);\n        pushMember_(x.memberEmail, \"🤝 করযে হাসানাহ মঞ্জুর — \" + tk_(x.amount), \"মাসিক কিস্তি \" + tk_(x.installment) + \", প্রথম কিস্তি \" + ym_(first), \"dashboard\");\n        patch_(\"loans\", d.id, {mailed: true, mailedTops: tops.length});\n        budget.left--;\n        return;\n      }\n    }\n    if (tops.length > sentTops && x.mailed === true && okMail_(x.memberEmail)) {\n      if (budget.left <= 0) return;\n      var t = tops[tops.length - 1];\n      var body2 = \"<p>আপনার চলমান করযের সঙ্গে অতিরিক্ত টাকা যুক্ত করা হয়েছে।</p>\" +\n        kv_([[\"করয নং\", esc_(x.receiptNo || \"—\")], [\"যুক্ত হলো\", \"<b>\" + tk_(t.amount) + \"</b>\"], [\"রসিদ নং\", esc_(t.no || \"—\")], [\"তারিখ\", dt_(t.date)],\n             [\"নতুন মোট করয\", \"<b>\" + tk_(x.amount) + \"</b>\"], [\"নতুন মাসিক কিস্তি\", \"<b>\" + tk_(x.installment) + \"</b>\"], [\"করযের বাকি\", tk_((+x.amount || 0) - (+x.paid || 0))]]);\n      send_(x, \"➕ করযে অতিরিক্ত টাকা যুক্ত — \" + tk_(t.amount), \"করয বৃদ্ধির তথ্য\", body2);\n      pushMember_(x.memberEmail, \"➕ করযে \" + tk_(t.amount) + \" যুক্ত হয়েছে\", \"নতুন মাসিক কিস্তি \" + tk_(x.installment), \"dashboard\");\n      patch_(\"loans\", d.id, {mailedTops: tops.length});\n      budget.left--;\n    } else if (tops.length > sentTops) {\n      patch_(\"loans\", d.id, {mailedTops: tops.length});\n    }\n  });\n}\n\n/** A member was named as guarantor — ask for consent by e-mail + app notification. */\nfunction mailGuarantors_(since, budget) {\n  sinceQ_(\"loans\", \"gReqAt\", since).forEach(function (d) {\n    var x = d.data; if (x.status !== \"pending\" || x.gStatus !== \"pending\" || x.gMailed === true) return;\n    if (!okMail_(x.guarantorEmail)) { patch_(\"loans\", d.id, {gMailed: true}); return; }\n    if (budget.left <= 0) return;\n    var g = String(x.guarantor || \"\").split(\" — \"), gName = g[1] || g[0] || \"সম্মানিত সদস্য\";\n    var body = \"<p><b>\" + esc_(x.memberName || \"\") + \"</b> (\" + esc_(x.memberId || \"\") + \") আপনাকে তাঁর করযে হাসানাহ আবেদনে <b>জামিনদার</b> হিসেবে উল্লেখ করেছেন।</p>\" +\n      kv_([[\"করযের পরিমাণ\", \"<b>\" + tk_(x.amount) + \"</b>\"], [\"মেয়াদ\", bn_(x.months) + \" মাস\"], [\"মাসিক কিস্তি\", tk_(x.installment)], [\"ধরন\", esc_(x.type || \"—\")]]) +\n      \"<p>অ্যাপ বা ওয়েবসাইটে লগইন করে ড্যাশবোর্ডে <b>“সম্মতি দিন”</b> অথবা <b>“অসম্মতি”</b> চাপুন। জামিনদার হলে করযগ্রহীতা কিস্তি দিতে ব্যর্থ হলে বকেয়া পরিশোধের দায়িত্ব নীতিমালা অনুযায়ী আপনার ওপর আসতে পারে।</p>\";\n    send_({memberEmail: x.guarantorEmail, memberName: gName}, \"🛡️ জামিনদার হওয়ার অনুরোধ — \" + (x.memberName || \"\"), \"জামিনদার হওয়ার অনুরোধ\", body);\n    pushMember_(x.guarantorEmail, \"🛡️ জামিনদার হওয়ার অনুরোধ\", (x.memberName || \"\") + \" — \" + tk_(x.amount) + \"। সম্মতি দিতে চাপুন।\", \"dashboard\");\n    patch_(\"loans\", d.id, {gMailed: true});\n    budget.left--;\n  });\n}\n\n/* ---------- app notifications only ---------- */\nfunction pushChat_(since) {\n  sinceQ_(\"chat\", \"at\", since).forEach(function (d) {\n    var x = d.data; if (x.pushed === true) return;\n    var txt = x.text ? String(x.text).slice(0, 120) : (x.img ? \"📷 ছবি\" : \"\");\n    if (x.from === \"admin\") pushMember_(x.memberEmail, \"💬 কোষাধ্যক্ষের বার্তা\", txt, \"inbox\");\n    else pushAdmins_(\"💬 \" + (x.memberName || \"সদস্য\"), txt, \"inbox\");\n    patch_(\"chat\", d.id, {pushed: true});\n  });\n}\nfunction pushPayReq_(since) {\n  sinceQ_(\"payReq\", \"createdAt\", since).forEach(function (d) {\n    var x = d.data; if (x.pushed === true) return;\n    pushAdmins_(\"📲 নতুন পেমেন্ট তথ্য — \" + tk_(x.amount), (x.memberName || \"\") + \" · \" + (x.method || \"\") + \" · TrxID \" + (x.trx || \"\"), \"payreq\");\n    patch_(\"payReq\", d.id, {pushed: true});\n  });\n  sinceQ_(\"payReq\", \"decidedAt\", since).forEach(function (d) {\n    var x = d.data; if (x.pushedD === true || x.status !== \"no\") return;\n    pushMember_(x.memberEmail, \"⚠️ পেমেন্ট তথ্য গ্রহণ করা যায়নি\", (x.reason || \"\") + \" — বিস্তারিত অ্যাপে দেখুন।\", \"dashboard\");\n    patch_(\"payReq\", d.id, {pushedD: true});\n  });\n}\n/** Mobile top-up / donation requests: new one → admins; rejected → the member (a completed one is announced by its receipt e-mail). */\nfunction pushSvc_(since) {\n  sinceQ_(\"svcReq\", \"createdAt\", since).forEach(function (d) {\n    var x = d.data; if (x.pushed === true) return;\n    if (x.kind === \"topup\") pushAdmins_(\"📱 টপআপের অনুরোধ — \" + tk_(x.amount), (x.memberName || \"\") + \" · \" + (x.phone || \"\") + \" · \" + (x.op || \"\"), \"svc\");\n    else pushAdmins_(\"🤲 দান / সদকার অনুরোধ — \" + tk_(x.amount), (x.memberName || \"\") + \" · \" + (x.dtype === \"sadaqah\" ? \"সদকা\" : \"ডোনেশন\"), \"svc\");\n    patch_(\"svcReq\", d.id, {pushed: true});\n  });\n  sinceQ_(\"svcReq\", \"decidedAt\", since).forEach(function (d) {\n    var x = d.data; if (x.pushedD === true || x.status !== \"no\") return;\n    pushMember_(x.memberEmail, x.kind === \"topup\" ? \"⚠️ টপআপের অনুরোধ বাতিল\" : \"⚠️ দানের অনুরোধ বাতিল\", (x.reason || \"\") + \" — বিস্তারিত অ্যাপে দেখুন।\", \"svc\");\n    patch_(\"svcReq\", d.id, {pushedD: true});\n  });\n}\n/** Member-to-member transfers: new request → admins; rejected → the member (completed ones are announced by their receipts). */\nfunction pushFt_(since) {\n  sinceQ_(\"ftReq\", \"createdAt\", since).forEach(function (d) {\n    var x = d.data; if (x.pushed === true) return;\n    pushAdmins_((x.kind === \"return\" ? \"🔁 করয ফেরতের অনুরোধ — \" : \"🤝 ফান্ড ট্রান্সফারের অনুরোধ — \") + tk_(x.amount), (x.fromName || \"\") + \" → \" + (x.toName || \"\") + \" (\" + (x.toId || \"\") + \")\", \"ft\");\n    patch_(\"ftReq\", d.id, {pushed: true});\n  });\n  sinceQ_(\"ftReq\", \"decidedAt\", since).forEach(function (d) {\n    var x = d.data; if (x.pushedD === true || x.status !== \"no\") return;\n    pushMember_(x.fromEmail, \"⚠️ ফান্ড ট্রান্সফার বাতিল\", (x.reason || \"\") + \" — বিস্তারিত অ্যাপে দেখুন।\", \"ft\");\n    patch_(\"ftReq\", d.id, {pushedD: true});\n  });\n}\n/** Complaints: a new one → admins; an answer → the member who complained. */\nfunction pushComplaints_(since) {\n  sinceQ_(\"complaints\", \"createdAt\", since).forEach(function (d) {\n    var x = d.data; if (x.pushed === true) return;\n    pushAdmins_(\"📣 নতুন অভিযোগ — \" + (x.memberName || \"\"), (x.cat ? x.cat + \" · \" : \"\") + String(x.subject || x.text || \"\").slice(0, 100), \"complain\");\n    patch_(\"complaints\", d.id, {pushed: true});\n  });\n  sinceQ_(\"complaints\", \"repliedAt\", since).forEach(function (d) {\n    var x = d.data, k = String(x.repliedAt && x.repliedAt.__ts || \"\"); if (!k || x.pushedR === k) return;\n    pushMember_(x.memberEmail, \"💬 আপনার অভিযোগের উত্তর এসেছে\", String(x.reply || \"\").slice(0, 120), \"complain\");\n    patch_(\"complaints\", d.id, {pushedR: k});\n  });\n}\nfunction pushNews_(since) {\n  sinceQ_(\"notices\", \"createdAt\", since).forEach(function (d) {\n    var x = d.data; if (x.pushed === true) return;\n    pushAll_(\"📢 নতুন নোটিশ\", String(x.title || \"\").slice(0, 120), \"notices\");\n    patch_(\"notices\", d.id, {pushed: true});\n  });\n  sinceQ_(\"polls\", \"createdAt\", since).forEach(function (d) {\n    var x = d.data; if (x.pushed === true) return;\n    pushAll_(\"🗳️ নতুন ভোট — আপনার মতামত দিন\", String(x.title || \"\").slice(0, 120), \"meet\");\n    patch_(\"polls\", d.id, {pushed: true});\n  });\n  sinceQ_(\"meetings\", \"createdAt\", since).forEach(function (d) {\n    var x = d.data; if (x.pushed === true) return;\n    pushAll_(\"👥 সভার নোটিশ: \" + String(x.title || \"\").slice(0, 60), dt_(x.date) + (x.time ? \" · \" + x.time : \"\") + (x.place ? \" · \" + x.place : \"\"), \"meet\");\n    patch_(\"meetings\", d.id, {pushed: true});\n  });\n}\n\n/** A new app version was published (Settings → App version) — tell every phone to update. */\nvar REL_ = \"https://raw.githubusercontent.com/sa9ful/karz-hasanah-releases/main/\";\n/** Sets the given fields of a document, creating it when missing (other fields are kept). */\nfunction writeDoc_(collection, id, obj) {\n  var fields = {}, mask = Object.keys(obj).map(function (k) {\n    var v = obj[k];\n    fields[k] = typeof v === \"number\" ? {integerValue: String(v)} : {stringValue: String(v)};\n    return \"updateMask.fieldPaths=\" + k;\n  });\n  fields.at = {timestampValue: new Date().toISOString()}; mask.push(\"updateMask.fieldPaths=at\");\n  var res = UrlFetchApp.fetch(\"https://firestore.googleapis.com/v1/projects/\" + PROJECT_ID + \"/databases/(default)/documents/\" + collection + \"/\" + id + \"?\" + mask.join(\"&\"), {\n    method: \"patch\", contentType: \"application/json\", muteHttpExceptions: true,\n    headers: {Authorization: \"Bearer \" + ScriptApp.getOAuthToken(), \"X-Goog-User-Project\": PROJECT_ID}, payload: JSON.stringify({fields: fields})});\n  if (res.getResponseCode() !== 200) console.warn(\"writeDoc_ \" + collection + \"/\" + id + \": \" + res.getContentText().slice(0, 300));\n}\n/** New app version: read the official release list (filled automatically by every app build); announce it once\n *  and mirror it into public/app, so the website download button and older apps point to the same file. */\nfunction pushAppVersion_() {\n  var P = PropertiesService.getScriptProperties(), sent = +(P.getProperty(\"pushedAppCode\") || 0);\n  var v = null;\n  try {\n    var r = UrlFetchApp.fetch(REL_ + \"version.json?t=\" + Date.now(), {muteHttpExceptions: true});\n    if (r.getResponseCode() === 200) v = JSON.parse(r.getContentText());\n  } catch (e) { v = null; }\n  if (v && +v.versionCode > 0 && /^KarzHasanah-[\\w.-]+\\.apk$/.test(v.apk || \"\")) {\n    var code = +v.versionCode;\n    if (code > sent) {\n      writeDoc_(\"public\", \"app\", {name: String(v.versionName || \"\"), code: code, url: REL_ + \"KarzHasanah-latest.apk\", notes: String(v.notes || \"\").slice(0, 500), by: \"স্বয়ংক্রিয় রিলিজ\"});\n      pushAll_(\"🔔 অ্যাপের নতুন সংস্করণ \" + (v.versionName || \"\") + \" এসেছে\", \"চাইলে হোমের “অ্যাপ আপডেট” বাটন থেকে এক চাপে আপডেট করে নিতে পারেন।\", \"dashboard\");\n      P.setProperty(\"pushedAppCode\", String(code));\n    }\n    return;\n  }\n  /* fallback: a version published by hand in Settings (Drive link) */\n  var A = readDoc_(\"public\", \"app\"), c2 = +A.code || 0;\n  if (!c2 || !A.url || c2 === sent) return;\n  pushAll_(\"🔔 অ্যাপের নতুন সংস্করণ \" + (A.name || \"\") + \" এসেছে\", \"এখনই আপডেট করুন — অ্যাপ খুললেই আপডেটের বাটন পাবেন।\", \"dashboard\");\n  P.setProperty(\"pushedAppCode\", String(c2));\n}\n\nvar USERS_ = null;\nfunction users_() { if (!USERS_) USERS_ = listDocs_(\"users\"); return USERS_; }\nfunction pushMember_(email, title, body, view) {\n  email = String(email || \"\").trim().toLowerCase(); if (!email) return;\n  pushUsers_(users_().filter(function (u) { return String(u.data.email || \"\").toLowerCase() === email; }), title, body, view);\n}\nfunction pushAdmins_(title, body, view) { pushUsers_(users_().filter(function (u) { return u.data.role === \"admin\"; }), title, body, view); }\nfunction pushAll_(title, body, view) { pushUsers_(users_(), title, body, view); }\n\n/** Sends an app notification (Firebase Cloud Messaging) to every phone the given users are signed in on. */\nfunction pushUsers_(users, title, body, view) {\n  var reqs = [], who = [];\n  users.forEach(function (u) {\n    Object.keys(u.data.fcmT || {}).forEach(function (tok) {\n      who.push({u: u, tok: tok});\n      reqs.push({\n        url: \"https://fcm.googleapis.com/v1/projects/\" + PROJECT_ID + \"/messages:send\", method: \"post\", contentType: \"application/json\", muteHttpExceptions: true,\n        headers: {Authorization: \"Bearer \" + ScriptApp.getOAuthToken(), \"X-Goog-User-Project\": PROJECT_ID},\n        payload: JSON.stringify({message: {token: tok, notification: {title: String(title).slice(0, 100), body: String(body || \"\").slice(0, 240)},\n          data: {view: view || \"dashboard\"}, android: {priority: \"high\", notification: {channel_id: \"kh\", color: \"#5B3FD6\", sound: \"default\"}}}})\n      });\n    });\n  });\n  if (!reqs.length) return;\n  var res = UrlFetchApp.fetchAll(reqs), dead = {};\n  res.forEach(function (r, i) {\n    var c = r.getResponseCode(); if (c === 200) return;\n    var t = r.getContentText();\n    if (c === 404 || /UNREGISTERED|registration-token-not-registered|INVALID_ARGUMENT/.test(t)) (dead[who[i].u.id] = dead[who[i].u.id] || {u: who[i].u, toks: []}).toks.push(who[i].tok);\n    else console.warn(\"push \" + c + \": \" + t.slice(0, 200));\n  });\n  Object.keys(dead).forEach(function (id) {\n    var u = dead[id].u, keep = {}; Object.keys(u.data.fcmT || {}).forEach(function (k) { if (dead[id].toks.indexOf(k) < 0) keep[k] = u.data.fcmT[k]; });\n    u.data.fcmT = keep; patchMap_(\"users\", id, \"fcmT\", keep);\n  });\n}\n\nfunction patchMap_(collection, id, field, map) {\n  var fields = {}; Object.keys(map).forEach(function (k) { fields[k] = {integerValue: String(Math.round(+map[k] || 0))}; });\n  var body = {fields: {}}; body.fields[field] = {mapValue: {fields: fields}};\n  UrlFetchApp.fetch(\"https://firestore.googleapis.com/v1/projects/\" + PROJECT_ID + \"/databases/(default)/documents/\" + collection + \"/\" + id + \"?updateMask.fieldPaths=\" + field, {\n    method: \"patch\", contentType: \"application/json\", muteHttpExceptions: true,\n    headers: {Authorization: \"Bearer \" + ScriptApp.getOAuthToken(), \"X-Goog-User-Project\": PROJECT_ID}, payload: JSON.stringify(body)\n  });\n}\n\n/** Test: sends one app notification to every admin phone. */\nfunction testPush() { pushAdmins_(\"🔔 পরীক্ষামূলক নোটিফিকেশন\", \"করযে হাসানাহ অ্যাপের নোটিফিকেশন ঠিকমতো কাজ করছে।\", \"dashboard\"); }\n\n/* ===================== YEARLY STATEMENT (sent automatically after the financial year ends) ===================== */\n\nfunction fyStartMonth_() {\n  try { var s = readDoc_(\"settings\", \"app\"); return Math.min(12, Math.max(1, +s.fyStart || 1)); } catch (e) { return 1; }\n}\nfunction readDoc_(collection, id) {\n  var r = UrlFetchApp.fetch(\"https://firestore.googleapis.com/v1/projects/\" + PROJECT_ID + \"/databases/(default)/documents/\" + collection + \"/\" + id, {\n    headers: {Authorization: \"Bearer \" + ScriptApp.getOAuthToken(), \"X-Goog-User-Project\": PROJECT_ID}, muteHttpExceptions: true});\n  return r.getResponseCode() === 200 ? fromFields_(JSON.parse(r.getContentText()).fields || {}) : {};\n}\n/** The financial year that ended most recently: {from: \"2025-07-01\", to: \"2026-06-30\", label}. */\nfunction lastFY_() {\n  var st = fyStartMonth_(), now = new Date(), y = now.getFullYear(), m = now.getMonth() + 1;\n  var curStartY = m >= st ? y : y - 1, from = (curStartY - 1) + \"-\" + (\"0\" + st).slice(-2) + \"-01\";\n  var to = new Date(curStartY, st - 1, 0), toS = Utilities.formatDate(to, \"Asia/Dhaka\", \"yyyy-MM-dd\");\n  var label = st === 1 ? bn_(curStartY - 1) : bn_(curStartY - 1) + \"–\" + bn_(String(curStartY).slice(2));\n  return {from: from, to: toS, key: String(curStartY - 1), label: label, startMonth: st};\n}\n\n/** Runs daily (from autoBackup): during the first 45 days of a new financial year, sends every member\n    last year's statement — about 40 a day so Gmail's daily limit is never crossed. */\nfunction annualCheck_() {\n  var F = lastFY_(), P = PropertiesService.getScriptProperties();\n  if (P.getProperty(\"annualDone\") === F.key) return;\n  var dayIn = (Date.now() - new Date(F.to + \"T23:59:59+06:00\").getTime()) / 864e5;\n  if (dayIn < 0 || dayIn > 45) return;\n  var sent = JSON.parse(P.getProperty(\"annualSent_\" + F.key) || \"[]\");\n  var n = sendStatements_(F, sent, Math.min(40, MailApp.getRemainingDailyQuota() - 15));\n  P.setProperty(\"annualSent_\" + F.key, JSON.stringify(sent));\n  if (n.left === 0) P.setProperty(\"annualDone\", F.key);\n}\n\n/** Preview: e-mails the first member's statement for the last financial year to EMAIL_TO (nothing goes to members). */\nfunction previewAnnualStatement() {\n  var F = lastFY_(), D = fyData_(F), m = D.members.filter(function (x) { return x.data.status === \"active\"; })[0];\n  if (!m) throw new Error(\"কোনো সদস্য পাওয়া যায়নি\");\n  var st = statementFor_(F, D, m), to = EMAIL_TO || Session.getEffectiveUser().getEmail();\n  MailApp.sendEmail({to: to, subject: \"[নমুনা] \" + st.subject, htmlBody: st.html, attachments: [st.pdf], name: SENDER_NAME});\n}\n\n/** Sends the yearly statement to every member now (use only if the automatic run was missed). */\nfunction sendAnnualStatementsNow() {\n  var F = lastFY_(), P = PropertiesService.getScriptProperties(), sent = JSON.parse(P.getProperty(\"annualSent_\" + F.key) || \"[]\");\n  var n = sendStatements_(F, sent, Math.min(40, MailApp.getRemainingDailyQuota() - 15));\n  P.setProperty(\"annualSent_\" + F.key, JSON.stringify(sent));\n  if (n.left === 0) P.setProperty(\"annualDone\", F.key);\n  console.log(\"পাঠানো হয়েছে: \" + n.sent + \", বাকি: \" + n.left + (n.left ? \" — কাল আবার চালান (বা স্বয়ংক্রিয়ভাবে পাঠানো হবে)\" : \"\"));\n}\n\nfunction fyData_(F) {\n  return {members: listDocs_(\"members\"), deps: listDocs_(\"deposits\"), wds: listDocs_(\"withdrawals\"), loans: listDocs_(\"loans\"), reps: listDocs_(\"repayments\")};\n}\nfunction sendStatements_(F, sent, max) {\n  var D = fyData_(F), done = 0;\n  var todo = D.members.filter(function (m) { return okMail_(m.data.email) && sent.indexOf(m.id) < 0 && (m.data.status === \"active\" || String(m.data.terminatedOn || \"\") >= F.from); });\n  todo.slice(0, Math.max(0, max)).forEach(function (m) {\n    var st = statementFor_(F, D, m);\n    MailApp.sendEmail({to: String(m.data.email).trim(), subject: st.subject, htmlBody: st.html, attachments: [st.pdf], name: SENDER_NAME});\n    sent.push(m.id); done++;\n  });\n  return {sent: done, left: Math.max(0, todo.length - done)};\n}\n\nfunction statementFor_(F, D, mem) {\n  var m = mem.data, id = mem.id, OPS = {ops: 1, join: 1, gift: 1, sadaqah: 1};\n  function mine(list) { return list.filter(function (d) { return d.data.memberRef === id; }).map(function (d) { d.data._id = d.id; return d.data; }); }\n  var deps = mine(D.deps), wds = mine(D.wds), loans = mine(D.loans), reps = mine(D.reps);\n  function inFY(x) { var d = String(x || \"\"); return d >= F.from && d <= F.to; }\n  function sum(a) { var t = 0; a.forEach(function (x) { t += +x.amount || 0; }); return t; }\n  var sav = deps.filter(function (d) { return !OPS[d.type]; });\n  var open = sum(sav.filter(function (d) { return String(d.date || \"\") < F.from; })) - sum(wds.filter(function (w) { return String(w.date || \"\") < F.from; }));\n  var dIn = sav.filter(function (d) { return inFY(d.date); }).sort(function (a, b) { return String(a.date).localeCompare(String(b.date)); });\n  var wIn = wds.filter(function (w) { return inFY(w.date); });\n  var opsIn = deps.filter(function (d) { return OPS[d.type] && inFY(d.date); });\n  var close = open + sum(dIn) - sum(wIn);\n  var lIn = loans.filter(function (l) { return (l.status === \"running\" || l.status === \"closed\") && inFY(l.disbursedOn); });\n  var rIn = reps.filter(function (r) { return inFY(r.date); });\n  var dueEnd = 0; loans.filter(function (l) { return (l.status === \"running\" || l.status === \"closed\") && String(l.disbursedOn || \"\") <= F.to; }).forEach(function (l) {\n    var paid = 0; reps.forEach(function (r) { if (r.loanRef === l._id) { if (String(r.date || \"\") <= F.to) paid += +r.amount || 0; } });\n    dueEnd += Math.max(0, (+l.amount || 0) - paid);\n  });\n  var months = dIn.filter(function (d) { return d.type === \"monthly\"; }).map(function (d) { return ym_(d.month); });\n  var inner = \"<p>বিগত অর্থবছর <b>\" + F.label + \"</b> (\" + dt_(F.from) + \" — \" + dt_(F.to) + \")-এ আপনার হিসাবের সারসংক্ষেপ নিচে দেওয়া হলো।</p>\" +\n    \"<h3 style='color:#4428b8;margin:16px 0 6px;font-size:16px'>সঞ্চয় হিসাব</h3>\" +\n    kv_([[\"বছরের শুরুতে সঞ্চয় স্থিতি\", tk_(open)], [\"এ বছর জমা (\" + bn_(dIn.length) + \"টি)\", \"<b>\" + tk_(sum(dIn)) + \"</b>\"], [\"এ বছর উত্তোলন\", tk_(sum(wIn))], [\"বছর শেষে সঞ্চয় স্থিতি\", \"<b>\" + tk_(close) + \"</b>\"]].concat(opsIn.length ? [[\"পরিচালনা / সদস্য ফি (সঞ্চয়ের বাইরে)\", tk_(sum(opsIn))]] : [])) +\n    (months.length ? \"<p style='font-size:13px;color:#555'>মাসিক জমা পাওয়া গেছে: \" + months.join(\", \") + \"</p>\" : \"\") +\n    \"<h3 style='color:#4428b8;margin:16px 0 6px;font-size:16px'>করযে হাসানাহ</h3>\" +\n    kv_([[\"এ বছর করয গ্রহণ\", lIn.length ? tk_(sum(lIn)) + \" (\" + lIn.map(function (l) { return esc_(l.receiptNo || \"\"); }).join(\", \") + \")\" : \"—\"], [\"এ বছর কিস্তি পরিশোধ (\" + bn_(rIn.length) + \"টি)\", tk_(sum(rIn))], [\"বছর শেষে করয বকেয়া\", \"<b>\" + tk_(dueEnd) + \"</b>\"]]) +\n    (dIn.length ? \"<h3 style='color:#4428b8;margin:16px 0 6px;font-size:16px'>জমার বিবরণ</h3>\" + table_([\"তারিখ\", \"বিবরণ\", \"পরিমাণ\"], dIn.map(function (d) { return [dt_(d.date), d.type === \"monthly\" ? \"মাসিক — \" + ym_(d.month) : depType_(d.type), tk_(d.amount)]; })) : \"\") +\n    \"<p style='font-size:12.5px;color:#666'>হিসাবে কোনো অমিল দেখলে ৩০ দিনের মধ্যে কোষাধ্যক্ষকে জানান। সংযুক্ত PDF ফাইলটি সংরক্ষণ করে রাখুন।</p>\";\n  var x = {memberEmail: m.email, memberName: m.name, memberId: m.memberId};\n  var html = wrap_(x, \"বার্ষিক হিসাব বিবরণী — অর্থবছর \" + F.label, inner);\n  var pdf = Utilities.newBlob(html, \"text/html\", \"statement.html\").getAs(\"application/pdf\").setName(\"হিসাব-বিবরণী-\" + (m.memberId || id) + \"-\" + F.key + \".pdf\");\n  return {subject: \"📊 বার্ষিক হিসাব বিবরণী — অর্থবছর \" + F.label, html: html, pdf: pdf};\n}\n\nfunction savings_(memberRef) {\n  if (!memberRef) return 0;\n  var f = [fFilter_(\"memberRef\", \"EQUAL\", {stringValue: memberRef})], s = 0;\n  queryDocs_(\"deposits\", f).forEach(function (d) { if ({ops: 1, join: 1, gift: 1, sadaqah: 1}[d.data.type] !== 1) s += +d.data.amount || 0; });\n  queryDocs_(\"withdrawals\", f).forEach(function (d) { s -= +d.data.amount || 0; });\n  return s;\n}\n\nfunction wrap_(x, title, inner) {\n  return \"<div style='background:#f4f1fb;padding:22px 10px;font-family:Arial,\\\"Noto Sans Bengali\\\",sans-serif'>\" +\n    \"<div style='max-width:560px;margin:auto;background:#fff;border-radius:14px;overflow:hidden;box-shadow:0 4px 18px rgba(60,30,140,.12)'>\" +\n    \"<div style='background:linear-gradient(135deg,#4428b8,#7b3fc0);color:#fff;padding:18px 22px'>\" +\n    \"<div style='font-size:13px;opacity:.85'>\" + ORG_NAME + \"</div><div style='font-size:20px;font-weight:bold;margin-top:4px'>\" + title + \"</div></div>\" +\n    \"<div style='padding:20px 22px;font-size:14.5px;color:#222;line-height:1.6'>\" +\n    \"<p>আসসালামু আলাইকুম, <b>\" + esc_(x.memberName || \"সম্মানিত সদস্য\") + \"</b>\" + (x.memberId ? \" <span style='color:#888'>(\" + esc_(x.memberId) + \")</span>\" : \"\") + \"</p>\" + inner +\n    \"<p style='margin-top:18px'><a href='\" + SITE_URL + \"' style='background:#5b3fd6;color:#fff;text-decoration:none;padding:10px 18px;border-radius:8px;display:inline-block'>বিস্তারিত দেখুন</a></p></div>\" +\n    \"<div style='background:#faf8ff;padding:12px 22px;font-size:11.5px;color:#888'>এটি স্বয়ংক্রিয় ইমেইল — হিসাবে কোনো ভুল দেখলে কোষাধ্যক্ষকে জানান।</div></div></div>\";\n}\nfunction send_(x, subject, title, inner) {\n  MailApp.sendEmail({to: String(x.memberEmail).trim(), subject: subject, htmlBody: wrap_(x, title, inner), name: SENDER_NAME});\n}\n\nfunction kv_(rows) {\n  return \"<table style='border-collapse:collapse;width:100%;margin:10px 0;font-size:14px'>\" + rows.map(function (r) {\n    return \"<tr><td style='padding:7px 10px;border-bottom:1px solid #eee;color:#666;width:45%'>\" + r[0] + \"</td><td style='padding:7px 10px;border-bottom:1px solid #eee'>\" + r[1] + \"</td></tr>\";\n  }).join(\"\") + \"</table>\";\n}\nfunction table_(head, rows) {\n  return \"<table style='border-collapse:collapse;width:100%;margin:10px 0;font-size:14px'><tr>\" + head.map(function (h) { return \"<th style='text-align:left;padding:7px 10px;background:#f2eefc;color:#4428b8'>\" + h + \"</th>\"; }).join(\"\") + \"</tr>\" +\n    rows.map(function (r) { return \"<tr>\" + r.map(function (c) { return \"<td style='padding:7px 10px;border-bottom:1px solid #eee'>\" + esc_(c) + \"</td>\"; }).join(\"\") + \"</tr>\"; }).join(\"\") + \"</table>\";\n}\nfunction okMail_(e) { return /^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$/.test(String(e || \"\").trim()); }\nfunction bn_(n) { return String(n).replace(/[0-9]/g, function (c) { return \"০১২৩৪৫৬৭৮৯\"[c]; }); }\nfunction tk_(n) { n = Math.round(+n || 0); return \"৳ \" + bn_(String(Math.abs(n)).replace(/\\B(?=(\\d{3})+(?!\\d))/g, \",\")).replace(/^/, n < 0 ? \"-\" : \"\"); }\nvar BN_MON_ = [\"জানুয়ারি\", \"ফেব্রুয়ারি\", \"মার্চ\", \"এপ্রিল\", \"মে\", \"জুন\", \"জুলাই\", \"আগস্ট\", \"সেপ্টেম্বর\", \"অক্টোবর\", \"নভেম্বর\", \"ডিসেম্বর\"];\nfunction ym_(ym) { var p = String(ym || \"\").split(\"-\"); return p.length < 2 ? \"—\" : BN_MON_[+p[1] - 1] + \" \" + bn_(p[0]); }\nfunction dt_(d) { var p = String(d || \"\").split(\"-\"); return p.length < 3 ? \"—\" : bn_(+p[2]) + \" \" + BN_MON_[+p[1] - 1] + \" \" + bn_(p[0]); }\nfunction addMonths_(ym, n) { var p = String(ym).split(\"-\"); if (p.length < 2) return \"\"; var t = (+p[0]) * 12 + (+p[1] - 1) + n; return Math.floor(t / 12) + \"-\" + (\"0\" + (t % 12 + 1)).slice(-2); }\nfunction depType_(t) { return {onetime: \"এককালীন জমা\", join: \"ভর্তি ফি\", ops: \"পরিচালনা ফি\", gift: \"ডোনেশন (পরিচালনা তহবিল)\", sadaqah: \"সদকা\", xfer: \"ফান্ড ট্রান্সফার — প্রাপ্ত করযে হাসানাহ\", xferback: \"করয ফেরত (প্রাপ্ত)\"}[t] || \"জমা\"; }\nfunction ts_(v) { return v && v.__ts ? new Date(v.__ts).getTime() : 0; }\n\nfunction fFilter_(field, op, value) { return {fieldFilter: {field: {fieldPath: field}, op: op, value: value}}; }\n\nfunction queryDocs_(collection, filters) {\n  var q = {from: [{collectionId: collection}]};\n  if (filters.length === 1) q.where = filters[0];\n  else if (filters.length > 1) q.where = {compositeFilter: {op: \"AND\", filters: filters}};\n  var res = UrlFetchApp.fetch(\"https://firestore.googleapis.com/v1/projects/\" + PROJECT_ID + \"/databases/(default)/documents:runQuery\", {\n    method: \"post\", contentType: \"application/json\", muteHttpExceptions: true,\n    headers: {Authorization: \"Bearer \" + ScriptApp.getOAuthToken(), \"X-Goog-User-Project\": PROJECT_ID},\n    payload: JSON.stringify({structuredQuery: q})\n  });\n  if (res.getResponseCode() !== 200) throw new Error(collection + \" query: HTTP \" + res.getResponseCode() + \" — \" + res.getContentText().slice(0, 300));\n  return JSON.parse(res.getContentText()).filter(function (r) { return r.document; }).map(function (r) {\n    return {id: r.document.name.split(\"/\").pop(), data: fromFields_(r.document.fields || {})};\n  });\n}\n\nfunction patch_(collection, id, obj) {\n  var fields = {}, mask = Object.keys(obj).map(function (k) {\n    var v = obj[k];\n    fields[k] = typeof v === \"boolean\" ? {booleanValue: v} : typeof v === \"number\" ? {integerValue: String(v)} : {stringValue: String(v)};\n    return \"updateMask.fieldPaths=\" + k;\n  });\n  fields.mailedAt = {timestampValue: new Date().toISOString()}; mask.push(\"updateMask.fieldPaths=mailedAt\");\n  var res = UrlFetchApp.fetch(\"https://firestore.googleapis.com/v1/projects/\" + PROJECT_ID + \"/databases/(default)/documents/\" + collection + \"/\" + id + \"?\" + mask.join(\"&\") + \"&currentDocument.exists=true\", {\n    method: \"patch\", contentType: \"application/json\", muteHttpExceptions: true,\n    headers: {Authorization: \"Bearer \" + ScriptApp.getOAuthToken(), \"X-Goog-User-Project\": PROJECT_ID},\n    payload: JSON.stringify({fields: fields})\n  });\n  if (res.getResponseCode() !== 200) throw new Error(collection + \"/\" + id + \": HTTP \" + res.getResponseCode() + \" — \" + res.getContentText().slice(0, 300));\n}\n\nfunction esc_(s) { return String(s).replace(/&/g, \"&amp;\").replace(/</g, \"&lt;\").replace(/>/g, \"&gt;\"); }\n\nfunction markEmailed_(id) {\n  var url = \"https://firestore.googleapis.com/v1/projects/\" + PROJECT_ID + \"/databases/(default)/documents/messages/\" + id +\n    \"?updateMask.fieldPaths=emailed&updateMask.fieldPaths=emailedAt\";\n  var res = UrlFetchApp.fetch(url, {\n    method: \"patch\", contentType: \"application/json\", muteHttpExceptions: true,\n    headers: {Authorization: \"Bearer \" + ScriptApp.getOAuthToken(), \"X-Goog-User-Project\": PROJECT_ID},\n    payload: JSON.stringify({fields: {emailed: {booleanValue: true}, emailedAt: {timestampValue: new Date().toISOString()}}})\n  });\n  if (res.getResponseCode() !== 200) throw new Error(\"messages/\" + id + \": HTTP \" + res.getResponseCode() + \" — \" + res.getContentText().slice(0, 300));\n}\n\nfunction listDocs_(collection) {\n  var map = readCollection_(collection);\n  return Object.keys(map).map(function (id) { return {id: id, data: map[id]}; });\n}\n\n/** Turn EVERYTHING off in this Google account (backup + message e-mails) — use it on an old account\n    after the script has been set up in a new one, so nothing runs twice. */\nfunction stopAll() {\n  ScriptApp.getProjectTriggers().forEach(function (t) { ScriptApp.deleteTrigger(t); });\n}\n\n/** Turn the automatic backup off. */\nfunction stopMonthlyBackup() {\n  ScriptApp.getProjectTriggers().forEach(function (t) {\n    var h = t.getHandlerFunction();\n    if (h === \"monthlyBackup\" || h === \"autoBackup\") ScriptApp.deleteTrigger(t);\n  });\n}\n\nfunction monthlyBackup(mail) {\n  if (mail === undefined) mail = true;\n  var to = EMAIL_TO || Session.getEffectiveUser().getEmail();\n  try {\n    var data = {}, counts = {}, total = 0;\n    COLLECTIONS.forEach(function (c) {\n      data[c] = readCollection_(c);\n      counts[c] = Object.keys(data[c]).length;\n      total += counts[c];\n    });\n    var now = new Date();\n    var stamp = Utilities.formatDate(now, \"Asia/Dhaka\", \"yyyy-MM-dd_HHmm\");\n    var file = {app: \"teachers-welfare-karz-hasanah\", format: 2, exportedAt: now.toISOString(), by: \"apps-script:\" + to,\n      project: PROJECT_ID, counts: counts, collections: data};\n    var name = \"karz-hasanah-backup-\" + stamp + \".json\";\n    var blob = Utilities.newBlob(JSON.stringify(file), \"application/json\", name);\n    var saved = getFolder_().createFile(blob);\n    var size = blob.getBytes().length;\n    var rows = COLLECTIONS.map(function (c) { return \"<tr><td style='padding:4px 12px 4px 0'>\" + c + \"</td><td style='text-align:right'>\" + counts[c] + \"</td></tr>\"; }).join(\"\");\n    var html = \"<div style='font-family:Arial,sans-serif;font-size:14px;color:#222'>\" +\n      \"<h2 style='color:#4428b8;margin:0 0 8px'>করযে হাসানাহ — সাপ্তাহিক ব্যাকআপ</h2>\" +\n      \"<p>আসসালামু আলাইকুম। \" + Utilities.formatDate(now, \"Asia/Dhaka\", \"dd MMMM yyyy, hh:mm a\") + \" সময়ের সম্পূর্ণ ব্যাকআপ তৈরি হয়েছে — মোট <b>\" + total + \"</b>টি রেকর্ড।</p>\" +\n      \"<table style='border-collapse:collapse;font-size:13px'>\" + rows + \"</table>\" +\n      \"<p>Google Drive-এ রাখা আছে: <a href='\" + saved.getUrl() + \"'>\" + name + \"</a> (\" + Math.round(size / 1024) + \" KB)</p>\" +\n      \"<p style='color:#666;font-size:12px'>রিস্টোর করতে: ওয়েবসাইটে এডমিন লগইন → সেটিংস ও নিরাপত্তা → ব্যাকআপ ও রিস্টোর → ফাইলটি বেছে নিন।<br/>এই ফাইলে সদস্যদের ব্যক্তিগত ও আর্থিক তথ্য আছে — কারো সাথে শেয়ার করবেন না।</p></div>\";\n    var opts = {to: to, subject: \"করযে হাসানাহ ব্যাকআপ — \" + Utilities.formatDate(now, \"Asia/Dhaka\", \"dd MMMM yyyy\"), htmlBody: html, name: \"Karz Hasanah Backup\"};\n    if (size <= MAX_MAIL_BYTES) opts.attachments = [blob];\n    if (mail) MailApp.sendEmail(opts);\n    try { writeDoc_(\"meta\", \"backup\", {file: name, size: size, records: total, url: saved.getUrl()}); } catch (e2) { console.warn(\"backup status: \" + e2); }\n    try { cleanOldBackups_(); } catch (e3) { console.warn(\"cleanup: \" + e3); }\n  } catch (err) {\n    MailApp.sendEmail({to: to, subject: \"⚠️ করযে হাসানাহ ব্যাকআপ ব্যর্থ হয়েছে\",\n      htmlBody: \"<p>এবারের স্বয়ংক্রিয় ব্যাকআপ নেওয়া যায়নি।</p><pre>\" + String(err && err.stack || err) + \"</pre><p>ওয়েবসাইট থেকে হাতে ব্যাকআপ নিয়ে রাখুন।</p>\"});\n    throw err;\n  }\n}\n\nfunction getFolder_() {\n  var it = DriveApp.getFoldersByName(FOLDER_NAME);\n  return it.hasNext() ? it.next() : DriveApp.createFolder(FOLDER_NAME);\n}\n\nfunction readCollection_(collection) {\n  var out = {}, token = \"\";\n  var base = \"https://firestore.googleapis.com/v1/projects/\" + PROJECT_ID + \"/databases/(default)/documents/\" + collection + \"?pageSize=300\";\n  do {\n    var res = UrlFetchApp.fetch(base + (token ? \"&pageToken=\" + encodeURIComponent(token) : \"\"), {\n      headers: {Authorization: \"Bearer \" + ScriptApp.getOAuthToken(), \"X-Goog-User-Project\": PROJECT_ID},\n      muteHttpExceptions: true\n    });\n    var code = res.getResponseCode();\n    if (code === 404) return out;\n    if (code !== 200) throw new Error(collection + \": HTTP \" + code + \" — \" + res.getContentText().slice(0, 400));\n    var body = JSON.parse(res.getContentText());\n    (body.documents || []).forEach(function (d) {\n      var id = d.name.split(\"/\").pop();\n      out[id] = fromFields_(d.fields || {});\n    });\n    token = body.nextPageToken || \"\";\n  } while (token);\n  return out;\n}\n\nfunction fromFields_(fields) {\n  var o = {};\n  Object.keys(fields).forEach(function (k) { o[k] = fromValue_(fields[k]); });\n  return o;\n}\n\nfunction fromValue_(v) {\n  if (\"stringValue\" in v) return v.stringValue;\n  if (\"integerValue\" in v) return Number(v.integerValue);\n  if (\"doubleValue\" in v) return Number(v.doubleValue);\n  if (\"booleanValue\" in v) return v.booleanValue;\n  if (\"nullValue\" in v) return null;\n  if (\"timestampValue\" in v) return {__ts: new Date(v.timestampValue).toISOString()};\n  if (\"mapValue\" in v) return fromFields_(v.mapValue.fields || {});\n  if (\"arrayValue\" in v) return (v.arrayValue.values || []).map(fromValue_);\n  if (\"referenceValue\" in v) return v.referenceValue;\n  if (\"geoPointValue\" in v) return v.geoPointValue;\n  if (\"bytesValue\" in v) return v.bytesValue;\n  return null;\n}\n";

/* =================== SEARCH =================== */

/* =====================================================================
   NEW FEATURES (Nov 2026): month lock · QR verification · guarantor consent ·
   bulk logins · payment submissions · meetings & polls · app update · push · app lock
   ===================================================================== */
var SITE_HOME = "https://karzhasanah.blogspot.com";
function siteHome(){ try{ if(!window.KH_APP && /^https?:/.test(location.protocol) && !/^(localhost|127\.)/.test(location.hostname)) return location.origin; }catch(_){} return SITE_HOME; }

/* ---------------- 5) MONTH LOCK ---------------- */
function lkMonths(){ return (S.locks && S.locks.months) || []; }
function lockedYM(d){ d = String(d || ""); return d.length >= 7 && lkMonths().indexOf(d.slice(0, 7)) >= 0; }
function lockMsg(d){ return ymLabel(String(d).slice(0, 7)) + " মাসের হিসাব লক করা আছে — এই মাসে নতুন এন্ট্রি, পরিবর্তন বা মুছে ফেলা যাবে না। (সেটিংস → মাস লক থেকে খোলা যাবে)"; }
var LOCK_FORMS = {deposit: 1, repay: 1, withdraw: 1, expense: 1, transfer: 1, bankTx: 1, invest: 1, loan: 1};
function lockFormBlock(f){
  if(S.role !== "admin" || !LOCK_FORMS[f.getAttribute("data-form")]) return false;
  var d = f.elements && f.elements.date ? f.elements.date.value : today();
  if(f.getAttribute("data-form") === "loan" && f.elements.mode && !f.querySelector('[name=mode][value=running]:checked')) return false;
  if(lockedYM(d)){ toast(lockMsg(d)); return true; }
  return false;
}
function recDate(c, id){
  var map = {deposits: allDeps(), withdrawals: S.wds, repayments: S.repays, expenses: S.expenses, investments: S.invests, transfers: S.transfers, bankTx: S.bankTx, loans: S.loans};
  var r = map[c] ? findIn(map[c] || [], id) : null; if(!r) return "";
  return c === "loans" ? (r.status === "pending" || r.status === "rejected" ? "" : (r.disbursedOn || r.date)) : r.date;
}
function lockPanel(){
  var L = lkMonths(), first = curYM(), all = [];
  S.deposits.concat(S.loans, S.expenses).forEach(function(x){ var d = String(x.date || ""); if(d.length >= 7 && d.slice(0, 7) < first) first = d.slice(0, 7); });
  for(var ym = curYM(), i = 0; ym >= first && i < 60; ym = addMonths(ym, -1), i++) all.push(ym);
  var log = ((S.locks && S.locks.log) || []).slice(-6).reverse();
  return panel("মাস লক — পুরোনো হিসাব সুরক্ষা", "fa-solid fa-lock", '<div class="pn-b"><p class="mu" style="margin:0 0 12px">মাসের হিসাব মিলিয়ে চূড়ান্ত হলে মাসটি লক করুন। লক করা মাসে কেউ নতুন এন্ট্রি, পরিবর্তন বা মুছে ফেলতে পারবে না — ওয়েবসাইট, অ্যাপ, এমনকি সার্ভারের নিয়মেও আটকে যাবে। দরকার হলে কারণ লিখে আবার খোলা যাবে, যা লগে থেকে যাবে।</p>' +
    '<div class="lk-g">' + all.map(function(ym){ var on = L.indexOf(ym) >= 0; return '<button class="lk' + (on ? ' on' : '') + '" data-act="lkToggle" data-ym="' + ym + '" type="button"><i class="fa-solid fa-' + (on ? 'lock' : 'lock-open') + '"></i> ' + ymLabel(ym) + '</button>'; }).join("") + '</div>' +
    '<div class="tools" style="margin-top:12px"><button class="bt bt-out" data-act="lkUpto" type="button"><i class="fa-solid fa-lock"></i> গত মাস পর্যন্ত সব লক করুন</button></div>' +
    (log.length ? '<div class="lk-log">' + log.map(function(x){ return '<div><i class="fa-solid fa-' + (x.a === "lock" ? 'lock' : 'lock-open') + '"></i> <b>' + esc(x.ym === "*" ? "একসাথে কয়েকটি মাস" : ymLabel(x.ym)) + '</b> — ' + (x.a === "lock" ? 'লক' : 'খোলা') + ' · ' + esc(x.by || "") + ' · ' + dLabel(String(x.at || "").slice(0, 10)) + (x.why ? ' · <span class="mu">' + esc(x.why) + '</span>' : '') + '</div>'; }).join("") + '</div>' : '') + '</div>');
}
function lkSave(months, entry){
  var log = ((S.locks && S.locks.log) || []).slice(-80); log.push(entry);
  return col("settings").doc("locks").set({months: months.sort(), log: log, updatedAt: TS()}).catch(ERR);
}
ACT.lkToggle = function(D){
  var L = lkMonths().slice(), on = L.indexOf(D.ym) >= 0, why = "";
  if(on){ why = prompt(ymLabel(D.ym) + " মাসটি খুলবেন? খোলার কারণ লিখুন (লগে থাকবে):"); if(!why) return; L.splice(L.indexOf(D.ym), 1); }
  else { if(!confirm(ymLabel(D.ym) + " মাসের হিসাব লক করবেন? এরপর এই মাসে কোনো এন্ট্রি যোগ, বদল বা মুছে ফেলা যাবে না।")) return; L.push(D.ym); }
  lkSave(L, {ym: D.ym, a: on ? "unlock" : "lock", by: myName(), at: new Date().toISOString(), why: String(why || "").slice(0, 200)}).then(function(){ toast(on ? "মাসটি খোলা হয়েছে।" : "মাসটি লক করা হয়েছে।"); });
};
ACT.lkUpto = function(){
  var L = lkMonths().slice(), first = curYM(); S.deposits.concat(S.loans, S.expenses, S.repays).forEach(function(x){ var d = String(x.date || ""); if(d.length >= 7 && d.slice(0, 7) < first) first = d.slice(0, 7); });
  var add = []; for(var ym = addMonths(curYM(), -1); ym >= first; ym = addMonths(ym, -1)) if(L.indexOf(ym) < 0) add.push(ym);
  if(!add.length){ toast("গত মাস পর্যন্ত সব মাস আগেই লক করা আছে।"); return; }
  if(!confirm(ymLabel(add[add.length - 1]) + " থেকে " + ymLabel(add[0]) + " পর্যন্ত " + bnd(add.length) + "টি মাস লক করবেন?")) return;
  lkSave(L.concat(add), {ym: "*", a: "lock", by: myName(), at: new Date().toISOString(), why: bnd(add.length) + "টি মাস"}).then(function(){ toast("লক করা হয়েছে।"); });
};

/* ---------------- 6) QR VERIFICATION ---------------- */
function vUrl(code){ return siteHome() + "/?verify=" + code; }
function verifyBoot(){
  var q = ""; try{ q = new URLSearchParams(location.search).get("verify") || ""; }catch(_){}
  if(!q || window.KH_APP) return;
  var kind = q.charAt(0), ids = q.slice(1).split(".").filter(function(x){ return /^[A-Za-z0-9]{3,40}$/.test(x); }).slice(0, 12);
  var C = {d: "deposits", r: "repayments", w: "withdrawals", l: "loans"}[kind];
  var box = document.createElement("div"); box.className = "vf-o"; box.innerHTML = '<div class="vf"><div class="vf-h"><i class="fa-solid fa-shield-halved"></i> রসিদ যাচাই</div><div class="vf-b"><div class="vf-sp"></div><p>যাচাই করা হচ্ছে…</p></div><button class="vf-x" type="button">বন্ধ করুন</button></div>';
  document.body.appendChild(box); box.querySelector(".vf-x").onclick = function(){ box.remove(); try{ history.replaceState(null, "", location.pathname); }catch(_){} };
  function show(ok, html){ box.querySelector(".vf-b").innerHTML = '<div class="vf-i ' + (ok ? 'ok' : 'bad') + '"><i class="fa-solid fa-' + (ok ? 'circle-check' : 'circle-xmark') + '"></i></div>' + html; }
  if(!C || !ids.length){ show(false, '<h3>রসিদের কোডটি সঠিক নয়</h3><p>QR কোডটি আবার স্ক্যান করুন।</p>'); return; }
  /* the public "verify" copy first (no e-mail / balance); the original receipt only as a fallback (owner / admin, or older rules) */
  function one(id){
    return db.collection("verify").doc(kind + "_" + id).get().then(function(d){
      if(d.exists){ var v = d.data(); return {receiptNo: v.no, memberName: v.name, memberId: v.mid, amount: v.amount, date: v.date, month: v.month, status: v.status}; }
      return db.collection(C).doc(id).get().then(function(o){ return o.exists ? o.data() : null; });
    }).catch(function(e){ if(e && e.code === "permission-denied") return db.collection(C).doc(id).get().then(function(o){ return o.exists ? o.data() : null; }).catch(function(e2){ throw e2; }); throw e; });
  }
  Promise.all(ids.map(one)).then(function(L){
    if(L.some(function(x){ return !x; })){ show(false, '<h3>রসিদটি আমাদের হিসাবে পাওয়া যায়নি</h3><p>রসিদটি বাতিল করা হয়েছে অথবা জাল হতে পারে। কোষাধ্যক্ষের সাথে যোগাযোগ করুন।</p>'); return; }
    var x = L[0], tot = sum(L), no = L.map(function(y){ return y.receiptNo; }).filter(Boolean).join(", ");
    var what = {deposits: "জমা রসিদ", repayments: "কিস্তি পরিশোধ রসিদ", withdrawals: "উত্তোলন রসিদ", loans: "করয মঞ্জুরি রসিদ"}[C];
    var rows = [["রসিদের ধরন", what], ["রসিদ নং", esc(no || x.receiptNo || "—")], ["সদস্য", esc((x.memberName || "—") + (x.memberId ? " (" + x.memberId + ")" : ""))], ["পরিমাণ", "<b>" + tk(tot) + "</b>"], ["তারিখ", dLabel(x.disbursedOn || x.date)]];
    if(C === "deposits" && L.some(function(y){ return y.month; })) rows.push(["মাস", L.map(function(y){ return ymLabel(y.month); }).join(", ")]);
    if(C === "loans") rows.push(["বর্তমান অবস্থা", x.status === "closed" ? "সম্পূর্ণ পরিশোধিত" : x.status === "running" ? "চলমান" : esc(x.status || "")]);
    if(C === "loans" && x.status === "pending"){ show(false, '<h3>এটি এখনো মঞ্জুর হওয়া করয নয়</h3><p>আবেদনটি অপেক্ষমাণ আছে।</p>'); return; }
    show(true, '<h3>আসল রসিদ ✓</h3><p class="mu">এই রসিদটি টিচার্স ওয়েলফেয়ার করযে হাসানাহ-এর হিসাবে নথিভুক্ত আছে।</p><table class="vf-t">' + rows.map(function(r){ return '<tr><td>' + r[0] + '</td><td>' + r[1] + '</td></tr>'; }).join("") + '</table>');
  }).catch(function(){ show(false, '<h3>এখন যাচাই করা যাচ্ছে না</h3><p>ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করুন।</p>'); });
}

/* ---------------- 7) GUARANTOR CONSENT ---------------- */
function gStat(l){
  if(!l.guarantorRef) return '<span class="chip">জামিনদার নির্ধারিত হয়নি</span>';
  var s = l.gStatus, g = memById(l.guarantorRef), n = esc(g ? g.name : String(l.guarantor || "").replace(/^.* — /, ""));
  if(s === "ok") return '<span class="st green">✓ ' + n + ' সম্মতি দিয়েছেন</span>';
  if(s === "no") return '<span class="st red">✗ ' + n + ' অসম্মতি' + (l.gNote ? ': ' + esc(l.gNote) : '') + '</span>';
  if(s === "pending") return '<span class="st orange">⏳ ' + n + '-এর সম্মতির অপেক্ষা</span>';
  return '<span class="chip">' + n + '</span>';
}
ACT.gAssign = function(D){
  var l = findIn(S.loans, D.id); if(!l) return;
  openM('<form data-form="gAssign" data-id="' + l.id + '">' + mHead("fa-solid fa-user-shield", "জামিনদার নির্ধারণ", esc(l.memberName) + " · " + tk(l.amount)) + '<div class="frm">' +
    (l.guarantor && !l.guarantorRef ? '<div class="f full"><div class="ro">আবেদনে লেখা: <b>' + esc(l.guarantor) + '</b></div></div>' : '') +
    fsel("guarantor", "জামিনদার সদস্য *", memOpts(l.guarantorRef || "", true), 'required="required"', true) +
    '<div class="f full"><p class="mu" style="margin:0">জামিনদারের অ্যাপ/প্রোফাইলে সম্মতির অনুরোধ যাবে (ইমেইলেও জানানো হবে)। তিনি “সম্মতি দিন” চাপলে এখানে সবুজ চিহ্ন দেখা যাবে।</p></div></div>' + mFoot("অনুরোধ পাঠান", "bt-purple") + '</form>');
};
FORM.gAssign = function(f){
  var l = findIn(S.loans, f.getAttribute("data-id")), g = memById(vals(f).guarantor); if(!l || !g) return;
  if(g.id === l.memberRef){ toast("আবেদনকারী নিজে জামিনদার হতে পারবেন না।"); return; }
  if(!g.email){ toast(g.name + " -এর ইমেইল নেই — প্রোফাইলে ইমেইল যোগ করলে তিনি অ্যাপে সম্মতি দিতে পারবেন।"); }
  return col("loans").doc(l.id).update({guarantorRef: g.id, guarantor: g.memberId + " — " + g.name, guarantorEmail: lc(g.email || ""), gStatus: "pending", gReqAt: TS(), gNote: "", gMailed: false})
    .then(function(){ closeM(); toast("জামিনদারের কাছে সম্মতির অনুরোধ পাঠানো হয়েছে।"); });
};
function gReqPanel(){
  var L = (S.gLoans || []).filter(function(l){ return l.status === "pending" && l.gStatus === "pending"; });
  if(!L.length) return "";
  return panel('জামিনদার হওয়ার অনুরোধ <span class="cnt">' + num(L.length) + '</span>', "fa-solid fa-user-shield", '<div class="pn-b">' + L.map(function(l){
    return '<div class="gq"><div><b>' + esc(l.memberName) + '</b> <small class="mu">(' + esc(l.memberId || "") + ')</small> আপনাকে তাঁর করযের জামিনদার হিসেবে উল্লেখ করেছেন।<div class="gq-m"><span>পরিমাণ <b>' + tk(l.amount) + '</b></span><span>মেয়াদ <b>' + num(l.months) + ' মাস</b></span><span>কিস্তি <b>' + tk(l.installment) + '/মাস</b></span><span>ধরন <b>' + esc(l.type || "—") + '</b></span></div>' +
      '<small class="mu">জামিনদার হলে করযগ্রহীতা কিস্তি দিতে ব্যর্থ হলে বকেয়া পরিশোধের দায়িত্ব আপনার ওপর আসতে পারে (নীতিমালা অনুযায়ী)।</small></div>' +
      '<div class="gq-b"><button class="bt bt-green" data-act="gYes" data-id="' + l.id + '" type="button"><i class="fa-solid fa-check"></i> সম্মতি দিন</button><button class="bt bt-outr" data-act="gNo" data-id="' + l.id + '" type="button"><i class="fa-solid fa-xmark"></i> অসম্মতি</button></div></div>';
  }).join("") + '</div>', "", "pn-hl");
}
ACT.gYes = function(D){ if(!confirm("আপনি কি এই করযের জামিনদার হতে সম্মত?")) return; col("loans").doc(D.id).update({gStatus: "ok", gAt: TS(), gNote: ""}).then(function(){ toast("জাযাকাল্লাহু খাইরান — আপনার সম্মতি জানানো হয়েছে।"); }).catch(ERR); };
ACT.gNo = function(D){ var r = prompt("অসম্মতির কারণ (ঐচ্ছিক):", ""); if(r === null) return; col("loans").doc(D.id).update({gStatus: "no", gAt: TS(), gNote: String(r).slice(0, 200)}).then(function(){ toast("আপনার অসম্মতি জানানো হয়েছে।"); }).catch(ERR); };

/* ---------------- 11) BULK LOGIN CREATION ---------------- */
function needLogin(){
  var have = {}; (S.users || []).forEach(function(u){ if(u.email) have[lc(u.email)] = 1; });
  return S.members.filter(function(m){ var e = lc(m.email || ""); return m.status === "active" && e.indexOf("@") > 0 && !have[e] && !m.loginAt; }).sort(byMid);
}
ACT.bulkLogin = function(){
  var L = needLogin(), noMail = S.members.filter(function(m){ return m.status === "active" && !(m.email && m.email.indexOf("@") > 0); }).length;
  openM(mHead("fa-solid fa-users-gear", "একসাথে সদস্যদের লগইন তৈরি", "প্রত্যেকে নিজের ইমেইলে পাসওয়ার্ড সেট করার লিংক পাবেন") + '<div class="pn-b">' +
    (L.length ? '<p class="mu" style="margin:0 0 8px">যাঁদের এখনো লগইন নেই (' + num(L.length) + ' জন) — যাঁদের বাদ দিতে চান টিক তুলে দিন:</p><div class="bl-l">' + L.map(function(m){ return '<label><input checked="checked" type="checkbox" value="' + m.id + '"/> <b>' + esc(m.memberId) + '</b> ' + esc(m.name) + ' <small class="mu">' + esc(m.email) + '</small></label>'; }).join("") + '</div>' +
      '<div class="bl-p" id="blProg"></div><div class="mf"><button class="bt bt-ghost" data-act="mclose" type="button">বাতিল</button><button class="bt bt-blue" data-act="bulkRun" type="button"><i class="fa-solid fa-play"></i> লগইন তৈরি শুরু করুন</button></div>'
      : '<p>সব সক্রিয় সদস্যের (যাঁদের ইমেইল আছে) লগইন আগেই তৈরি হয়েছে। ✓</p>') +
    (noMail ? '<p class="wr" style="margin-top:10px"><i class="fa-solid fa-circle-info"></i> ' + num(noMail) + ' জন সক্রিয় সদস্যের প্রোফাইলে ইমেইল নেই — ইমেইল যোগ করলে তাঁদেরও লগইন করা যাবে।</p>' : '') + '</div>', "lg");
};
function mkLoginCore(m){
  var em = lc((m.email || "").trim()), app2; try{ app2 = firebase.app("acct"); }catch(_){ app2 = firebase.initializeApp(firebaseConfig, "acct"); }
  var a2 = app2.auth(), pw = "", cs = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789@#%", r = new Uint32Array(20); crypto.getRandomValues(r); for(var i = 0; i < r.length; i++) pw += cs.charAt(r[i] % cs.length);
  return a2.createUserWithEmailAndPassword(em, pw).catch(function(err){ if(err && err.code === "auth/email-already-in-use") return null; throw err; })
    .then(function(cr){ var uid = cr && cr.user && cr.user.uid; if(!uid) return null; return col("users").doc(uid).set({email: em, name: m.name || "", phone: m.phone || "", role: "member", memberRef: m.id, createdAt: TS()}, {merge: true}).catch(function(){}); })
    .then(function(){ return a2.signOut().catch(function(){}); })
    .then(function(){ try{ auth.languageCode = "bn"; }catch(_){} return auth.sendPasswordResetEmail(em); })
    .then(function(){ return col("members").doc(m.id).update({loginAt: TS()}); });
}
ACT.bulkRun = function(D, btn){
  var ids = Array.prototype.map.call(document.querySelectorAll(".bl-l input:checked"), function(i){ return i.value; });
  if(!ids.length){ toast("কাউকে নির্বাচন করা হয়নি।"); return; }
  if(!confirm(bnd(ids.length) + " জন সদস্যের লগইন তৈরি করে প্রত্যেকের ইমেইলে পাসওয়ার্ড সেট করার লিংক পাঠানো হবে। চালিয়ে যাবেন?")) return;
  btn.disabled = true; var ok = 0, bad = [], P = $("blProg"), i = 0;
  function step(){
    if(i >= ids.length){ P.innerHTML = '<b class="g">✓ ' + bnd(ok) + ' জনের লগইন তৈরি হয়েছে।</b>' + (bad.length ? '<br/><span class="r">' + bnd(bad.length) + ' জন বাকি: ' + bad.map(esc).join(", ") + '</span>' : ''); btn.disabled = false; return; }
    var m = memById(ids[i++]); P.innerHTML = '<div class="prog"><i style="width:' + Math.round(i * 100 / ids.length) + '%"></i></div>' + bnd(i) + '/' + bnd(ids.length) + ' — ' + esc(m ? m.name : "");
    if(!m){ step(); return; }
    mkLoginCore(m).then(function(){ ok++; }).catch(function(e){ bad.push(m.name + " (" + ((e && e.code) || "ত্রুটি").replace("auth/", "") + ")"); if(e && e.code === "auth/too-many-requests") i = ids.length; })
      .then(function(){ setTimeout(step, 1500); });
  }
  step();
};

/* ---------------- 3) PAYMENT SUBMISSIONS (member → admin approval) ---------------- */
var PR_KIND = {monthly: "মাসিক সঞ্চয়", onetime: "এককালীন জমা", repay: "করযের কিস্তি"};
var PR_METHODS = ["বিকাশ", "নগদ (Nagad)", "রকেট", "ব্যাংক ট্রান্সফার", "অন্যান্য"];
function prPending(){ return (S.payReq || []).filter(function(p){ return p.status === "pending"; }); }
function prChip(p){ return p.status === "ok" ? '<span class="st green">অনুমোদিত</span>' : p.status === "no" ? '<span class="st red">বাতিল</span>' : '<span class="st orange">যাচাই চলছে</span>'; }
ACT.fPay = function(){
  var m = S.me; if(!m){ toast("আপনার সদস্য প্রোফাইল পাওয়া যায়নি।"); return; }
  var run = memberCalc(m.id).running, info = SET("payInfo");
  openM('<form data-calc="payReq" data-form="payReq">' + mHead("fa-solid fa-mobile-screen-button", "টাকা পাঠানোর তথ্য দিন", "বিকাশ / নগদ / ব্যাংকে পাঠিয়ে এখানে জানান — কোষাধ্যক্ষ যাচাই করে রসিদ দেবেন") + '<div class="frm">' +
    (info ? '<div class="f full"><div class="pay-i"><b><i class="fa-solid fa-circle-info"></i> যেখানে টাকা পাঠাবেন</b><div>' + esc(info).replace(/\n/g, "<br/>") + '</div></div></div>' : '') +
    fsel("kind", "কিসের টাকা *", Object.keys(PR_KIND).filter(function(k){ return k !== "repay" || run.length; }).map(function(k){ return '<option value="' + k + '">' + PR_KIND[k] + '</option>'; }).join("")) +
    fx("month", "কোন মাস থেকে", curYM(), "month") + fx("count", "কয় মাসের", 1, "number", 'min="1" max="12"') +
    (run.length ? fsel("loan", "কোন করয", run.map(function(l){ return '<option value="' + l.id + '">' + esc(l.receiptNo) + ' · বকেয়া ' + tk(loanInfo(l).due) + '</option>'; }).join("")) : '') +
    fx("amount", "মোট টাকা (৳) *", m.monthly || SET("monthly"), "number", 'min="1" required="required"') + fsel("method", "কীভাবে পাঠিয়েছেন *", opts(PR_METHODS)) +
    fx("trx", "ট্রানজেকশন আইডি (TrxID) *", "", "text", 'maxlength="40" required="required"') + fx("sender", "যে নম্বর/হিসাব থেকে পাঠিয়েছেন", m.phone || "", "text", 'maxlength="40"') +
    fx("date", "পাঠানোর তারিখ", today(), "date") + fx("note", "মন্তব্য", "", "text", 'maxlength="200"') +
    '<div class="f full"><label>স্ক্রিনশট (ঐচ্ছিক, তবে দিলে যাচাই দ্রুত হয়)</label><input accept="image/*" id="prImg" type="file"/><div id="prPrev"></div></div>' +
    '</div>' + mFoot("তথ্য পাঠান", "bt-blue") + '</form>', "lg");
  CALC.payReq($("appModalBox").querySelector("form"));
};
CALC.payReq = function(f){ var E = f.elements, k = E.kind.value; E.month.closest(".f").style.display = E.count.closest(".f").style.display = k === "monthly" ? "" : "none"; if(E.loan) E.loan.closest(".f").style.display = k === "repay" ? "" : "none"; };
FORM.payReq = function(f){
  var v = vals(f), m = S.me, amt = Math.round(+v.amount || 0); if(!m) return;
  if(!(amt > 0)){ toast("টাকার পরিমাণ লিখুন।"); return; }
  if(!String(v.trx || "").trim()){ toast("ট্রানজেকশন আইডি লিখুন।"); return; }
  var d = {memberRef: m.id, memberId: m.memberId || "", memberName: m.name || "", memberEmail: lc(m.email), kind: v.kind, amount: amt, method: v.method, trx: String(v.trx).trim().slice(0, 40), sender: String(v.sender || "").slice(0, 40), date: v.date || today(), note: String(v.note || "").slice(0, 200), status: "pending", createdAt: TS()};
  if(v.kind === "monthly"){ d.month = v.month || curYM(); d.count = Math.min(12, Math.max(1, +v.count || 1)); }
  if(v.kind === "repay"){ var l = findIn(S.loans, v.loan); if(!l){ toast("করয নির্বাচন করুন।"); return; } d.loanRef = l.id; d.loanNo = l.receiptNo || ""; }
  var fi = $("prImg"), file = fi && fi.files && fi.files[0];
  return (file ? chShrink(file).then(function(u){ d.img = u; }) : Promise.resolve()).then(function(){ return col("payReq").add(d); })
    .then(function(){ closeM(); toast("তথ্য পাঠানো হয়েছে। কোষাধ্যক্ষ যাচাই করে রসিদ দেবেন — ইমেইলেও রসিদ পাবেন।"); });
};
function prMemberPanel(){
  var L = (S.payReq || []).slice().sort(function(a, b){ return (b.createdAt && b.createdAt.seconds || 9e9) - (a.createdAt && a.createdAt.seconds || 9e9); }).slice(0, 6);
  return panel("টাকা পাঠানোর তথ্য", "fa-solid fa-mobile-screen-button", '<div class="pn-b tools"><button class="bt bt-blue" data-act="fPay" type="button"><i class="fa-solid fa-paper-plane"></i> বিকাশ/নগদে টাকা পাঠিয়েছি — তথ্য দিন</button></div>' +
    (L.length ? table(["তারিখ","কিসের","টাকা","TrxID","অবস্থা"], L.map(function(p){ return '<tr><td>' + dLabel(p.date) + '</td><td>' + esc(PR_KIND[p.kind] || p.kind) + (p.month ? '<br/><small class="mu">' + ymLabel(p.month) + (p.count > 1 ? ' +' + bnd(p.count - 1) : '') + '</small>' : '') + '</td><td class="am">' + tk(p.amount) + '</td><td class="mu">' + esc(p.trx) + '</td><td>' + prChip(p) + (p.status === "no" && p.reason ? '<br/><small class="r">' + esc(p.reason) + '</small>' : '') + (p.status === "pending" ? ' <button class="ib" data-act="prCancel" data-id="' + p.id + '" title="প্রত্যাহার" type="button"><i class="fa-solid fa-xmark"></i></button>' : '') + '</td></tr>'; })) : ''));
}
ACT.prCancel = function(D){ if(!confirm("এই তথ্যটি প্রত্যাহার করবেন?")) return; col("payReq").doc(D.id).delete().catch(ERR); };
VIEWS.payreq = function(){
  var all = (S.payReq || []).slice().sort(function(a, b){ return (b.createdAt && b.createdAt.seconds || 9e9) - (a.createdAt && a.createdAt.seconds || 9e9); }), f = S.prf || "pending";
  var list = all.filter(function(p){ return f === "all" || p.status === f; });
  var h = '<div class="vh"><div class="tabs2">' + tabBtn("prf", "pending", "যাচাই বাকি", prPending().length) + tabBtn("prf", "ok", "অনুমোদিত", all.filter(function(p){ return p.status === "ok"; }).length) + tabBtn("prf", "no", "বাতিল", all.filter(function(p){ return p.status === "no"; }).length) + tabBtn("prf", "all", "সব", all.length) + '</div></div>';
  h += SET("payInfo") ? '' : '<div class="wr" style="margin-bottom:12px"><i class="fa-solid fa-circle-info"></i> সেটিংসে “টাকা পাঠানোর নম্বর/হিসাব” লিখে দিন — সদস্যরা ফর্মে সেটি দেখতে পাবেন।</div>';
  h += panel("সদস্যদের পাঠানো টাকার তথ্য", "fa-solid fa-mobile-screen-button", list.length ? '<div class="pr-l">' + list.map(function(p){
    var dup = all.some(function(q){ return q.id !== p.id && q.trx && lc(q.trx) === lc(p.trx) && q.status !== "no"; });
    return '<div class="pr"><div class="pr-a">' + (chImgOk(p.img) ? '<img alt="স্ক্রিনশট" data-act="prImg" data-id="' + p.id + '" src="' + p.img + '"/>' : '<span><i class="fa-regular fa-image"></i><small>ছবি নেই</small></span>') + '</div><div class="pr-b"><div class="pr-t"><b>' + esc(p.memberName) + '</b> <small class="mu">' + esc(p.memberId) + '</small> ' + prChip(p) + '</div>' +
      '<div class="pr-g"><span>কিসের <b>' + esc(PR_KIND[p.kind] || p.kind) + (p.month ? ' · ' + ymLabel(p.month) + (p.count > 1 ? ' থেকে ' + bnd(p.count) + ' মাস' : '') : '') + (p.loanNo ? ' · ' + esc(p.loanNo) : '') + '</b></span><span>টাকা <b>' + tk(p.amount) + '</b></span><span>মাধ্যম <b>' + esc(p.method) + '</b></span><span>TrxID <b class="' + (dup ? 'r' : '') + '">' + esc(p.trx) + (dup ? ' ⚠ আগেও এসেছে' : '') + '</b></span><span>নম্বর <b>' + esc(p.sender || "—") + '</b></span><span>তারিখ <b>' + dLabel(p.date) + '</b></span></div>' +
      (p.note ? '<div class="mu">' + esc(p.note) + '</div>' : '') + (p.status === "no" && p.reason ? '<div class="r">বাতিলের কারণ: ' + esc(p.reason) + '</div>' : '') + (p.status === "ok" && p.byName ? '<div class="mu">অনুমোদন: ' + esc(p.byName) + '</div>' : '') +
      (p.status === "pending" ? '<div class="pr-btn"><button class="bt bt-green bt-sm" data-act="prOk" data-id="' + p.id + '" type="button"><i class="fa-solid fa-check"></i> যাচাই করে রসিদ দিন</button><button class="bt bt-outr bt-sm" data-act="prNo" data-id="' + p.id + '" type="button"><i class="fa-solid fa-xmark"></i> বাতিল</button></div>' : '') + '</div></div>';
  }).join("") + '</div>' : '<div class="empty">এই তালিকায় কিছু নেই</div>');
  return h;
};
ACT.prImg = function(D){ var p = findIn(S.payReq || [], D.id); if(!p || !chImgOk(p.img)) return; var o = document.createElement("div"); o.className = "ch-lb"; o.innerHTML = '<img src="' + p.img + '" alt=""/><button class="ch-lbx" type="button"><i class="fa-solid fa-xmark"></i></button>'; o.addEventListener("click", function(e){ if(e.target.tagName !== "IMG") o.remove(); }); document.body.appendChild(o); };
ACT.prNo = function(D){ var r = prompt("বাতিলের কারণ লিখুন (সদস্য দেখতে পাবেন):"); if(!r) return; col("payReq").doc(D.id).update({status: "no", reason: r.slice(0, 200), decidedAt: TS(), byName: myName()}).then(function(){ toast("বাতিল করা হয়েছে।"); }).catch(ERR); };
ACT.prOk = function(D){
  var p = findIn(S.payReq || [], D.id); if(!p) return;
  var m = memById(p.memberRef); if(!m){ toast("সদস্যটি পাওয়া যায়নি।"); return; }
  var meth = METHODS.indexOf(p.method) >= 0 ? p.method : "";
  var note = "TrxID: " + p.trx + (p.sender ? " · " + p.sender : "");
  if(p.kind === "repay"){ fRepay(p.loanRef); } else { fDeposit(m.id, p.month || curYM(), p.kind === "monthly" ? "monthly" : "onetime"); }
  var f = $("appModalBox").querySelector("form"); if(!f) return; var E = f.elements;
  f.setAttribute("data-prq", p.id);
  if(p.kind === "repay"){ E.amount.value = p.amount; } else { if(p.kind === "monthly"){ E.count.value = p.count || 1; E.amount.value = Math.round(p.amount / (p.count || 1)); } else E.amount.value = p.amount; }
  if(E.date) E.date.value = p.date || today(); if(meth && E.method) E.method.value = meth; if(E.note) E.note.value = note;
  var c = f.getAttribute("data-calc"); if(c && CALC[c]) CALC[c](f, {});
  var hd = f.querySelector(".mh"); if(hd) hd.insertAdjacentHTML("afterend", '<div class="wr" style="margin:0 0 10px;background:#eef6ff;color:#1e40af"><i class="fa-solid fa-circle-info"></i> ' + esc(p.memberName) + '-এর পাঠানো তথ্য থেকে পূরণ করা হয়েছে — ' + esc(p.method) + ' · TrxID ' + esc(p.trx) + '। বিকাশ/নগদ/ব্যাংকে টাকা এসেছে কি না মিলিয়ে নিশ্চিত করুন।</div>');
};
function prMark(f, p){
  var id = f && f.getAttribute && f.getAttribute("data-prq"); if(!id || !p || !p.then) return p;
  return p.then(function(r){ return col("payReq").doc(id).update({status: "ok", decidedAt: TS(), byName: myName()}).catch(function(){}).then(function(){ return r; }); });
}

/* ---------------- 10) MEETINGS & POLLS ---------------- */
function mtSorted(){ return (S.meetings || []).slice().sort(function(a, b){ return String(b.date || "").localeCompare(String(a.date || "")); }); }
function plSorted(){ return (S.polls || []).slice().sort(function(a, b){ return (b.t || 0) - (a.t || 0); }); }
function myVote(pid){ var uid = S.user && S.user.uid; var v = (S.votes || []).filter(function(x){ return x.pid === pid && x.uid === uid; })[0]; return v ? v.opt : null; }
function plCounts(p){ var c = (p.options || []).map(function(){ return 0; }); if(!p.open && p.results) return p.results; (S.votes || []).forEach(function(v){ if(v.pid === p.id && c[v.opt] !== undefined) c[v.opt]++; }); return c; }
VIEWS.meet = function(){
  var adm = S.role === "admin", tab = S.mtab || "polls", now = today();
  var h = '<div class="vh"><div class="tabs2">' + tabBtn("mtab", "polls", "ভোট / মতামত", (S.polls || []).filter(function(p){ return p.open && (adm || myVote(p.id) === null); }).length) + tabBtn("mtab", "meetings", "সভা", (S.meetings || []).filter(function(m){ return m.date >= now; }).length) + '</div>' +
    (adm ? '<div class="vh-r">' + (tab === "polls" ? '<button class="bt bt-purple" data-act="fPoll" type="button"><i class="fa-solid fa-plus"></i> নতুন ভোট</button>' : '<button class="bt bt-blue" data-act="fMeet" type="button"><i class="fa-solid fa-plus"></i> নতুন সভা</button>') + '</div>' : '') + '</div>';
  if(tab === "polls"){
    var P = plSorted();
    h += P.length ? '<div class="pl-l">' + P.map(function(p){
      var mine = myVote(p.id), c = plCounts(p), tot = c.reduce(function(a, b){ return a + b; }, 0), showRes = adm || !p.open, act = (S.members || []).filter(function(m){ return m.status === "active"; }).length;
      return '<div class="pn pl"><div class="pl-h"><div><b>' + esc(p.title) + '</b>' + (p.open ? ' <span class="st green">চলছে</span>' : ' <span class="st">শেষ</span>') + (p.closeOn ? ' <small class="mu">শেষ তারিখ: ' + dLabel(p.closeOn) + '</small>' : '') + '</div>' +
        (adm ? '<div>' + (p.open ? '<button class="bt bt-ghost bt-sm" data-act="plClose" data-id="' + p.id + '" type="button"><i class="fa-solid fa-flag-checkered"></i> ভোট শেষ করুন</button>' : '') + ib("plDel", p.id, "fa-solid fa-trash", "মুছুন", "red") + '</div>' : '') + '</div>' +
        (p.desc ? '<p class="pl-d">' + esc(p.desc).replace(/\n/g, "<br/>") + '</p>' : '') +
        '<div class="pl-o">' + (p.options || []).map(function(o, i){
          var pc = tot ? Math.round(c[i] * 100 / tot) : 0, me = mine === i;
          return '<button class="pl-b' + (me ? ' me' : '') + (showRes ? ' res' : '') + '" ' + (p.open && !adm ? 'data-act="plVote" data-id="' + p.id + '" data-i="' + i + '"' : 'disabled="disabled"') + ' type="button"><i style="width:' + (showRes ? pc : 0) + '%"></i><span>' + (me ? '<i class="fa-solid fa-circle-check"></i> ' : '') + esc(o) + '</span>' + (showRes ? '<em>' + bnd(c[i]) + ' (' + bnd(pc) + '%)</em>' : '') + '</button>';
        }).join("") + '</div>' +
        '<div class="mu pl-f">' + (adm ? 'মোট ভোট: ' + bnd(tot) + (act ? ' / ' + bnd(act) + ' সক্রিয় সদস্য' : '') : p.open ? (mine === null ? 'একটি অপশনে চাপ দিয়ে ভোট দিন। ভোট চলাকালীন মত বদলানো যাবে।' : 'আপনার ভোট নেওয়া হয়েছে। ফলাফল ভোট শেষে দেখা যাবে।') : 'চূড়ান্ত ফলাফল — মোট ভোট ' + bnd(tot)) + '</div></div>';
    }).join("") + '</div>' : '<div class="pn empty">' + (adm ? 'এখনো কোনো ভোট নেই — “নতুন ভোট” দিয়ে সদস্যদের মতামত নিন।' : 'এখন কোনো ভোট চলছে না।') + '</div>';
  } else {
    var M = mtSorted();
    h += M.length ? M.map(function(m){
      var up = m.date >= now, att = (m.attend || []).length;
      return '<div class="pn mtg"><div class="mtg-d"><b>' + bnd(String(m.date || "").slice(8, 10)) + '</b><small>' + (MON[+String(m.date || "").slice(5, 7) - 1] || "") + '</small></div><div class="mtg-b"><div class="pl-h"><div><b>' + esc(m.title) + '</b> ' + (up ? '<span class="st blue">আসন্ন</span>' : '<span class="st">সম্পন্ন</span>') + '</div>' +
        (adm ? '<div><button class="bt bt-ghost bt-sm" data-act="fMeet" data-id="' + m.id + '" type="button"><i class="fa-solid fa-pen"></i> ' + (up ? 'সম্পাদনা' : 'কার্যবিবরণী / উপস্থিতি') + '</button>' + ib("mtPrint", m.id, "fa-solid fa-print", "প্রিন্ট") + ib("mtDel", m.id, "fa-solid fa-trash", "মুছুন", "red") + '</div>' : ib("mtPrint", m.id, "fa-solid fa-print", "প্রিন্ট")) + '</div>' +
        '<div class="mu"><i class="fa-regular fa-clock"></i> ' + dLabel(m.date) + (m.time ? ' · ' + esc(m.time) : '') + (m.place ? ' · <i class="fa-solid fa-location-dot"></i> ' + esc(m.place) : '') + (att ? ' · উপস্থিত ' + bnd(att) + ' জন' : '') + '</div>' +
        (m.agenda ? '<div class="mtg-s"><b>আলোচ্যসূচি</b><div>' + esc(m.agenda).replace(/\n/g, "<br/>") + '</div></div>' : '') +
        (m.minutes ? '<div class="mtg-s"><b>কার্যবিবরণী ও সিদ্ধান্ত</b><div>' + esc(m.minutes).replace(/\n/g, "<br/>") + '</div></div>' : '') + '</div></div>';
    }).join("") : '<div class="pn empty">এখনো কোনো সভার তথ্য নেই।</div>';
  }
  return h;
};
ACT.fPoll = function(){
  openM('<form data-form="poll">' + mHead("fa-solid fa-square-poll-vertical", "নতুন ভোট / মতামত", "সদস্যরা অ্যাপ ও ওয়েবসাইট থেকে ভোট দেবেন — প্রত্যেকে একটি করে") + '<div class="frm">' +
    fx("title", "প্রশ্ন / বিষয় *", "", "text", 'maxlength="200" required="required"', true) + fta("desc", "বিস্তারিত (ঐচ্ছিক)", "") +
    '<div class="f full"><label>অপশন (প্রতি লাইনে একটি, ২–৮টি) *</label><textarea name="options" required="required" rows="4">হ্যাঁ, একমত\nনা, একমত নই\nমতামত নেই</textarea></div>' +
    fx("closeOn", "শেষ তারিখ (ঐচ্ছিক)", "", "date") + '</div>' + mFoot("ভোট শুরু করুন", "bt-purple") + '</form>');
};
FORM.poll = function(f){
  var v = vals(f), o = String(v.options || "").split("\n").map(function(x){ return x.trim(); }).filter(Boolean).slice(0, 8);
  if(o.length < 2){ toast("কমপক্ষে দুটি অপশন দিন।"); return; }
  return col("polls").add({title: v.title.slice(0, 200), desc: String(v.desc || "").slice(0, 1500), options: o, open: true, closeOn: v.closeOn || "", t: Date.now(), createdAt: TS(), byName: myName()}).then(function(){ closeM(); S.mtab = "polls"; toast("ভোট শুরু হয়েছে — সদস্যদের নোটিফিকেশন যাবে।"); render(true); });
};
ACT.plVote = function(D){
  var p = findIn(S.polls || [], D.id), uid = S.user && S.user.uid; if(!p || !uid || !p.open) return;
  var i = +D.i; if(myVote(p.id) === i) return;
  col("votes").doc(p.id + "_" + uid).set({pid: p.id, uid: uid, opt: i, name: myName(), memberId: (S.me && S.me.memberId) || "", at: TS()}).then(function(){ toast("আপনার ভোট নেওয়া হয়েছে: " + p.options[i]); }).catch(ERR);
};
ACT.plClose = function(D){ var p = findIn(S.polls || [], D.id); if(!p || !confirm("“" + p.title + "” — ভোট শেষ করে ফলাফল সবার জন্য প্রকাশ করবেন?")) return; col("polls").doc(p.id).update({open: false, results: plCounts(p), closedAt: TS()}).then(function(){ toast("ভোট শেষ, ফলাফল প্রকাশিত।"); }).catch(ERR); };
ACT.plDel = function(D){ if(!confirm("এই ভোটটি মুছে ফেলবেন?")) return; var vs = (S.votes || []).filter(function(v){ return v.pid === D.id; }); var b = db.batch(); vs.slice(0, 450).forEach(function(v){ b.delete(col("votes").doc(v.id)); }); b.delete(col("polls").doc(D.id)); b.commit().catch(ERR); };
ACT.fMeet = function(D){
  var m = D && D.id ? findIn(S.meetings || [], D.id) : null, att = {}; ((m && m.attend) || []).forEach(function(x){ att[x] = 1; });
  var act = S.members.filter(function(x){ return x.status === "active"; }).sort(byMid);
  openM('<form data-form="meet"' + (m ? ' data-id="' + m.id + '"' : '') + '>' + mHead("fa-solid fa-people-group", m ? "সভার তথ্য" : "নতুন সভা", "সদস্যরা অ্যাপে সভার নোটিশ ও কার্যবিবরণী দেখতে পাবেন") + '<div class="frm">' +
    fx("title", "সভার নাম *", m ? m.title : "মাসিক সাধারণ সভা", "text", 'maxlength="150" required="required"', true) + fx("date", "তারিখ *", m ? m.date : today(), "date", 'required="required"') + fx("time", "সময়", m ? m.time : "বিকাল ৪টা", "text", 'maxlength="40"') +
    fx("place", "স্থান", m ? m.place : "", "text", 'maxlength="150"', true) + fta("agenda", "আলোচ্যসূচি", m ? m.agenda : "") + fta("minutes", "কার্যবিবরণী ও সিদ্ধান্ত (সভার পরে)", m ? m.minutes : "") +
    '<div class="f full"><label>উপস্থিত সদস্য (সভার পরে টিক দিন) <a class="lnk2" data-act="mtAll">সবাই</a></label><div class="bl-l mt-a">' + act.map(function(x){ return '<label><input name="att" type="checkbox" value="' + x.id + '"' + (att[x.id] ? ' checked="checked"' : '') + '/> ' + esc(x.memberId) + ' ' + esc(x.name) + '</label>'; }).join("") + '</div></div>' +
    '</div>' + mFoot("সংরক্ষণ", "bt-blue") + '</form>', "lg");
};
ACT.mtAll = function(){ var b = document.querySelectorAll(".mt-a input"), all = Array.prototype.every.call(b, function(i){ return i.checked; }); Array.prototype.forEach.call(b, function(i){ i.checked = !all; }); };
FORM.meet = function(f){
  var v = vals(f), id = f.getAttribute("data-id"), att = Array.prototype.map.call(f.querySelectorAll("[name=att]:checked"), function(i){ return i.value; });
  var d = {title: v.title.slice(0, 150), date: v.date, time: String(v.time || "").slice(0, 40), place: String(v.place || "").slice(0, 150), agenda: String(v.agenda || "").slice(0, 4000), minutes: String(v.minutes || "").slice(0, 8000), attend: att, updatedAt: TS(), byName: myName()};
  var p = id ? col("meetings").doc(id).update(d) : (d.createdAt = TS(), col("meetings").add(d));
  return p.then(function(){ closeM(); S.mtab = "meetings"; toast("সভার তথ্য সংরক্ষিত হয়েছে।"); render(true); });
};
ACT.mtDel = function(D){ del("meetings", D.id, "এই সভার তথ্য মুছে ফেলবেন?"); };
ACT.mtPrint = function(D){
  var m = findIn(S.meetings || [], D.id); if(!m) return;
  var names = (m.attend || []).map(function(id){ var x = memById(id); return x ? esc(x.memberId + " " + x.name) : ""; }).filter(Boolean);
  printDoc(m.title, docHead("") + '<h2 style="text-align:center;margin:6px 0 2px">' + esc(m.title) + '</h2><p style="text-align:center;margin:0 0 14px">' + dLabel(m.date) + (m.time ? ' · ' + esc(m.time) : '') + (m.place ? ' · ' + esc(m.place) : '') + '</p>' +
    (m.agenda ? '<h3>আলোচ্যসূচি</h3><p>' + esc(m.agenda).replace(/\n/g, "<br/>") + '</p>' : '') + (m.minutes ? '<h3>কার্যবিবরণী ও সিদ্ধান্ত</h3><p>' + esc(m.minutes).replace(/\n/g, "<br/>") + '</p>' : '') +
    (names.length ? '<h3>উপস্থিত সদস্য (' + bnd(names.length) + ' জন)</h3><p>' + names.join(", ") + '</p>' : '') + '<div style="display:flex;justify-content:space-between;margin-top:70px"><span>সভাপতি</span><span>সাধারণ সম্পাদক</span><span>কোষাধ্যক্ষ</span></div>');
};
function meetHomePanel(){
  var now = today(), up = (S.meetings || []).filter(function(m){ return m.date >= now; }).sort(function(a, b){ return String(a.date).localeCompare(String(b.date)); })[0];
  var open = (S.polls || []).filter(function(p){ return p.open && myVote(p.id) === null; });
  if(!up && !open.length) return "";
  return '<div class="mtp">' + (open.length ? '<button class="mtp-i pl" data-v="meet" type="button"><i class="fa-solid fa-square-poll-vertical"></i><div><b>' + bnd(open.length) + 'টি ভোটে আপনার মতামত দরকার</b><small>' + esc(open[0].title) + '</small></div></button>' : '') +
    (up ? '<button class="mtp-i" data-v="meet" type="button"><i class="fa-solid fa-people-group"></i><div><b>আসন্ন সভা: ' + esc(up.title) + '</b><small>' + dLabel(up.date) + (up.time ? ' · ' + esc(up.time) : '') + (up.place ? ' · ' + esc(up.place) : '') + '</small></div></button>' : '') + '</div>';
}

/* ---------------- 2) APP UPDATE · 1) PUSH · 4) APP LOCK (Android app) ---------------- */
function appVerPanel(){
  var A = S.appVer || {};
  return '<form class="pn" data-form="appVer"><div class="pn-h"><h3><i class="fa-brands fa-android"></i> অ্যাপের নতুন সংস্করণ প্রকাশ</h3><button class="bt bt-blue" type="submit"><i class="fa-solid fa-floppy-disk"></i> প্রকাশ করুন</button></div><div class="pn-b"><p class="mu" style="margin:0 0 10px">নতুন APK Google Drive-এ রেখে লিংকটি “Anyone with the link” করে এখানে দিন। পুরোনো সংস্করণের অ্যাপ খুললেই সদস্যরা “নতুন আপডেট আছে” দেখবেন এবং এক চাপে ডাউনলোড করতে পারবেন।</p><div class="frm">' +
    '<div class="f full"><div class="pay-i"><b><i class="fa-solid fa-wand-magic-sparkles"></i> এখন স্বয়ংক্রিয়</b><div>নতুন অ্যাপ তৈরি হলেই তা অফিসিয়াল রিলিজে চলে যায়' + (S.rel ? ' (সর্বশেষ: <b>' + esc(S.rel.versionName) + '</b>)' : '') + ', ৫ মিনিটের মধ্যে সবার ফোনে নোটিফিকেশন যায় এবং অ্যাপের ভেতর থেকেই আপডেট হয়। নিচের ঘর পূরণ করার দরকার নেই — শুধু বিকল্প (Drive) হিসেবে রাখা হলো।</div></div></div>' +
    '<div class="f"><label>সংস্করণ নম্বর — APK ফাইলের নামে যা আছে</label><input name="name" placeholder="1.0.24" value="' + esc(A.name || "") + '"/></div>' +
    '<div class="f full"><label>APK ডাউনলোড লিংক (Google Drive)</label><input name="url" placeholder="https://drive.google.com/file/d/…" value="' + esc(A.url || "") + '"/></div>' +
    '<div class="f full"><label>নতুন কী আছে (ঐচ্ছিক)</label><textarea name="notes" rows="2">' + esc(A.notes || "") + '</textarea></div>' +
    '<div class="f full"><small class="mu">প্রকাশ করলে সবার ফোনে নোটিফিকেশন যাবে আর পুরোনো অ্যাপ খুললে আপডেটের পরামর্শ আসবে। কেউ “পরে করব” চাপলে পুরোনো অ্যাপই চালাতে পারবেন — একদিন পর আবার মনে করিয়ে দেওয়া হবে।</small></div></div></div></form>';
}
FORM.appVer = function(f){
  var v = vals(f), nm2 = String(v.name || "").trim(), code = +(nm2.split(".")[2] || 0);
  if(nm2 && !(code > 0)){ toast("সংস্করণ নম্বর 1.0.12 ধরনের হতে হবে।"); return; }
  if(v.url && !/^https:\/\//.test(v.url)){ toast("লিংকটি https:// দিয়ে শুরু হতে হবে।"); return; }
  if(nm2 && !confirm("সংস্করণ " + nm2 + " প্রকাশ করবেন?\n\nনিশ্চিত হয়ে নিন: Drive-এ রাখা APK ফাইলের নামেও ঠিক এই নম্বর আছে (যেমন karz-hasanah-" + nm2 + ".apk)। নম্বর ভুল হলে সবার ফোনে অকারণে আপডেটের পরামর্শ আসবে।")) return;
  return col("public").doc("app").set({name: nm2, code: code, url: String(v.url || "").trim(), notes: String(v.notes || "").slice(0, 500), force: !!v.force, at: TS(), by: myName()}).then(function(){ toast("প্রকাশ করা হয়েছে — ৫ মিনিটের মধ্যে সবার ফোনে আপডেটের নোটিফিকেশন যাবে, অ্যাপ খুললেই আপডেটের পপআপ আসবে।"); });
};
function driveDirect(u){ var m = String(u || "").match(/\/d\/([A-Za-z0-9_-]{10,})/) || String(u || "").match(/[?&]id=([A-Za-z0-9_-]{10,})/); return m ? "https://drive.google.com/uc?export=download&id=" + m[1] : u; }
/* =================== অ্যাপ আপডেট — অফিসিয়াল রিলিজ থেকে অ্যাপের ভেতরেই নামিয়ে ইনস্টল =================== */
var REL = "https://raw.githubusercontent.com/sa9ful/karz-hasanah-releases/main/";
var REL_LATEST = REL + "KarzHasanah-latest.apk";
/* reads version.json from the public release repo; only a well-formed entry is trusted */
function relCheck(){
  if(S.relBusy) return S.relBusy;
  S.relBusy = fetch(REL + "version.json?t=" + Date.now(), {cache: "no-store"}).then(function(r){ if(!r.ok) throw new Error("HTTP " + r.status); return r.json(); }).then(function(v){
    S.relBusy = null;
    S.rel = v && +v.versionCode > 0 && /^KarzHasanah-[\w.-]+\.apk$/.test(v.apk || "") && /^[a-f0-9]{64}$/i.test(v.sha256 || "") ? v : null;
    S.relErr = ""; return S.rel;
  }).catch(function(e){ S.relBusy = null; S.relErr = String((e && e.message) || e); return null; });
  return S.relBusy;
}
/* what to update to: the release repo first, the version published in Settings as a fallback */
function updTarget(){
  if(window.KH_DESK){
    var W = S.rel;
    if(W && /^KarzHasanah-Setup-[\d.]+\.exe$/.test(W.win || "") && /^[a-f0-9]{64}$/i.test(W.winSha256 || "") && /^desktop-v[\d.]+$/.test(W.winTag || ""))
      return {code: +W.versionCode, name: W.versionName || "", notes: W.notes || "", desk: true, url: "https://github.com/sa9ful/karz-hasanah-releases/releases/download/" + W.winTag + "/" + W.win, sha: W.winSha256};
    return null;
  }
  var R = S.rel, A = S.appVer || {};
  if(R && (!(A.code > 0) || R.versionCode >= A.code)) return {code: +R.versionCode, name: R.versionName || "", notes: R.notes || "", rel: true, apk: REL + R.apk, sha: R.sha256};
  if(A.code > 0 && A.url) return {code: +A.code, name: A.name || "", notes: A.notes || "", rel: false, url: A.url};
  return null;
}
function appInfoP(){
  if(window.KH_DESK){ S.fromPlay = false; S.myVer = String(window.KH_DESK_VER || ""); S.myBuild = +(S.myVer.split(".")[2]) || 0; return Promise.resolve({version: S.myVer, build: S.myBuild, installer: ""}); }
  if(!(window.khNative && window.khNative.appInfo)) return Promise.resolve({version: "", build: 0, installer: ""});
  return Promise.all([window.khNative.appInfo(), window.khNative.installer ? window.khNative.installer().catch(function(){ return ""; }) : ""]).then(function(rr){
    S.fromPlay = rr[1] === "com.android.vending"; S.myBuild = +(rr[0] && rr[0].build) || 0; S.myVer = (rr[0] && rr[0].version) || "";
    return {version: S.myVer, build: S.myBuild, installer: rr[1]};
  });
}
/* =================== UPDATE ANIMATION (app + PC) ===================
   While the update downloads: a teacher carrying the Karz Hasanah emblem walks to a colleague's house,
   the colleague comes out, they shake hands and money changes hands (interest-free help). This repeats
   until the download is finished; then the two embrace and the install step appears. */
var UFX = (function(){
  var o = null, svg = null, A = null, B = null, N = null, st = {}, tm = [];
  function T(f, ms){ tm.push(setTimeout(f, ms)); }
  function clr(){ tm.forEach(clearTimeout); tm = []; }
  function person(cls, kurta, badge){
    return '<g class="' + cls + '"><g class="uf-in">' +
      '<g class="lg lg2"><rect x="-1" y="-30" width="6" height="30" rx="3" fill="#2b3443"/></g>' +
      '<g class="lg lg1"><rect x="-5" y="-30" width="6" height="30" rx="3" fill="#36404f"/></g>' +
      '<path d="M-11 -63 Q0 -67 11 -63 L15 -14 Q0 -11 -15 -14 Z" fill="' + kurta + '" stroke="rgba(0,0,0,.12)" stroke-width="1"/>' +
      (badge ? '<circle cx="-1" cy="-47" r="6" fill="#D6B36A" stroke="#fff" stroke-width="1.4"/><path d="M-1.5 -51.5a4.5 4.5 0 1 0 3.6 7.4a3.6 3.6 0 1 1 -3.6 -7.4z" fill="#0b4d3b"/>' : '') +
      '<rect x="-3.5" y="-68" width="7" height="6" rx="2" fill="#e6bf94"/>' +
      '<circle cx="0" cy="-76" r="9.5" fill="#e6bf94"/>' +
      '<path d="M-9.6 -78 A9.6 9.6 0 0 1 9.6 -78 Z" fill="#ffffff" stroke="rgba(0,0,0,.1)" stroke-width=".8"/>' +
      '<g class="arm"><rect x="-3" y="-60" width="6" height="27" rx="3" fill="' + kurta + '" stroke="rgba(0,0,0,.12)" stroke-width="1"/><circle cx="0" cy="-32" r="3.6" fill="#e6bf94"/></g>' +
      '</g></g>';
  }
  function scene(){
    var stars = ""; [[40,24],[96,46],[150,18],[214,40],[268,22],[440,30],[470,58]].forEach(function(s){ stars += '<circle cx="' + s[0] + '" cy="' + s[1] + '" r="1.3" fill="#fff" opacity=".75"/>'; });
    return '<svg class="uf-s" viewBox="0 0 480 240" preserveAspectRatio="xMidYMid meet" aria-hidden="true">' +
      '<defs><linearGradient id="ufSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#062a55"/><stop offset=".7" stop-color="#2f6aa8"/><stop offset="1" stop-color="#9cc6e8"/></linearGradient>' +
      '<linearGradient id="ufGr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1f8a63"/><stop offset="1" stop-color="#0e5a40"/></linearGradient></defs>' +
      '<rect width="480" height="240" fill="url(#ufSky)"/>' + stars +
      '<path d="M372 28a16 16 0 1 0 12 27a12.5 12.5 0 1 1 -12 -27z" fill="#f1dfb1"/>' +
      '<path d="M0 176 Q120 160 240 172 T480 168 V240 H0 Z" fill="#2a7d5c" opacity=".55"/>' +
      '<g opacity=".35" fill="#0b3550"><rect x="60" y="128" width="8" height="48"/><path d="M58 128 L64 112 L70 128Z"/><path d="M90 176 V150 Q112 128 134 150 V176Z"/><rect x="150" y="134" width="7" height="42"/><path d="M148 134 L153.5 120 L159 134Z"/></g>' +
      '<rect y="186" width="480" height="54" fill="url(#ufGr)"/>' +
      '<path d="M0 200 H480" stroke="#e9d9a8" stroke-width="10" opacity=".55"/><path d="M0 200 H480" stroke="#fff" stroke-width="1.2" stroke-dasharray="10 12" opacity=".6"/>' +
      /* house */
      '<g><rect x="372" y="132" width="88" height="58" fill="#f6efe2" stroke="#d9cdb6"/><path d="M364 134 L416 98 L468 134Z" fill="#b5452f"/><rect x="438" y="104" width="9" height="20" fill="#8a3524"/>' +
      '<rect x="436" y="146" width="16" height="14" rx="2" fill="#ffd77a" stroke="#c9a85c"/><path d="M444 146 V160 M436 153 H452" stroke="#c9a85c" stroke-width="1.2"/>' +
      '<rect x="384" y="148" width="26" height="42" fill="#3d2615"/><g class="uf-door"><rect x="384" y="148" width="26" height="42" fill="#8b5a2b" stroke="#6d4420"/><circle cx="405" cy="170" r="1.8" fill="#f1dfb1"/></g></g>' +
      person("pB", "#dfe9fb", false) + person("pA", "#fbfaf6", true) +
      '<g class="uf-note"><rect x="-9" y="-5.5" width="18" height="11" rx="2" fill="#4caf7a" stroke="#2e7d55"/><text x="0" y="3.6" text-anchor="middle" font-size="9" font-weight="700" fill="#fff">৳</text></g>' +
      '<g class="uf-love"><path d="M0 -6 C-6 -14 -16 -6 0 6 C16 -6 6 -14 0 -6Z" fill="#e8584f"/><path d="M-20 -14 l2 5 5 .3 -4 3.2 1.4 5 -4.4 -2.8 -4.4 2.8 1.4 -5 -4 -3.2 5 -.3Z" fill="#f1dfb1"/><path d="M20 -18 l1.6 4 4 .3 -3.2 2.5 1.1 4 -3.5 -2.2 -3.5 2.2 1.1 -4 -3.2 -2.5 4 -.3Z" fill="#f1dfb1"/></g>' +
      '</svg>';
  }
  function at(g, x, y, ms){ if(!g) return; g.style.transition = ms ? "transform " + ms + "ms " + (ms > 1500 ? "linear" : "ease") : "none"; g.style.transform = "translate(" + x + "px," + (y || 196) + "px)"; }
  function cls(c){ if(svg) svg.setAttribute("class", "uf-s " + c); }
  function cycle(){
    clr(); if(!o) return;
    if(st.done){ hug(); return; }
    cls(""); st.ph = "walk";
    at(A, 24, 196, 0); at(B, 397, 196, 0); B.style.opacity = "0"; N.style.opacity = "0"; at(N, 0, 0, 0);
    void svg.getBoundingClientRect();
    T(function(){ cls("walk"); at(A, 300, 196, 3600); }, 60);
    T(function(){ st.ph = "door"; cls("dop bwalk"); B.style.opacity = "1"; at(B, 346, 196, 1100); }, 3700);
    T(function(){ st.ph = "shake"; cls("dop shake"); N.style.transition = "none"; at(N, 316, 146, 0); N.style.opacity = "1";
      T(function(){ at(N, 331, 146, 1200); }, 450); }, 4900);
    T(function(){ if(st.done){ hug(); return; } st.ph = "fade"; cls("dop fade"); N.style.opacity = "0"; }, 7300);
    T(cycle, 7900);
  }
  function hug(){
    clr(); if(!o) return; st.ph = "hug";
    N.style.opacity = "0"; B.style.opacity = "1";
    cls("dop walk bwalk"); at(A, 311, 196, 900); at(B, 333, 196, 900);
    T(function(){ cls("dop hug"); }, 950);
    T(function(){ if(st.onDone) st.onDone(); }, 2600);
  }
  function txt(h, p){ if(!o) return; var a = o.querySelector(".uf-b h3"), b = o.querySelector(".uf-b p"); if(h != null) a.textContent = h; if(p != null) b.textContent = p; }
  function acts(html){ if(o) o.querySelector(".uf-a").innerHTML = html || ""; }
  function open(){
    close(); st = {};
    o = document.createElement("div"); o.className = "ufo";
    o.innerHTML = '<div class="ufc" role="dialog" aria-live="polite">' + scene() +
      '<div class="uf-b"><h3>আপডেট নামানো হচ্ছে…</h3><p>একে অপরের পাশে — সুদমুক্ত সহযোগিতায়। একটু অপেক্ষা করুন।</p>' +
      '<div class="uf-pg"><i style="width:3%"></i></div><b class="uf-pt">০%</b><div class="uf-a"></div></div></div>';
    document.body.appendChild(o);
    svg = o.querySelector("svg"); A = svg.querySelector(".pA"); B = svg.querySelector(".pB"); N = svg.querySelector(".uf-note");
    o.addEventListener("click", function(e){ var b = e.target.closest && e.target.closest("[data-uf]"); if(!b) return; var f = st.btn && st.btn[b.getAttribute("data-uf")]; if(f) f(); });
    cycle();
  }
  function pct(p){
    if(!o) return; p = Math.max(0, Math.min(100, Math.round(+p || 0)));
    o.querySelector(".uf-pg i").style.width = Math.max(3, p) + "%";
    o.querySelector(".uf-pt").textContent = bnd(p) + "%";
  }
  /* opt: {title, text, buttons: [{k, label, cls, fn}]} — shown after the embrace */
  function done(opt){
    if(!o) return; opt = opt || {}; pct(100); st.done = true;
    txt("ডাউনলোড সম্পন্ন", "নতুন সংস্করণ প্রস্তুত হচ্ছে…");
    st.onDone = function(){
      txt(opt.title || "আপডেট প্রস্তুত", opt.text || "");
      st.btn = {}; (opt.buttons || []).forEach(function(b){ st.btn[b.k] = b.fn; });
      acts((opt.buttons || []).map(function(b){ return '<button class="' + (b.cls || "uf-x") + '" data-uf="' + b.k + '" type="button">' + b.label + '</button>'; }).join(""));
    };
    /* a handshake already under way finishes first; otherwise they meet and embrace right away */
    if(st.ph !== "door" && st.ph !== "shake" && st.ph !== "hug") hug();
  }
  function fail(msg){
    if(!o) return; clr(); cls("dop");
    txt("আপডেট নামানো যায়নি", msg || "ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করুন।");
    o.querySelector(".uf-pt").textContent = "";
    st.btn = {x: close}; acts('<button class="uf-x" data-uf="x" type="button">বন্ধ করুন</button>');
  }
  function close(){ clr(); if(o && o.parentNode) o.parentNode.removeChild(o); o = svg = A = B = N = null; }
  return {open: open, pct: pct, done: done, fail: fail, close: close, isOpen: function(){ return !!o; }};
})();

/* ---- PC software (Windows): talks to its small Windows shell through WebView2 messages ---- */
var DK = window.KH_DESK && window.chrome && window.chrome.webview ? window.chrome.webview : null;
function dkPost(m){ try{ if(DK) DK.postMessage(m); }catch(_){} }
if(DK){
  DK.addEventListener("message", function(ev){
    var d = String(ev.data || ""), p = d.split("|"), msg = p.slice(1).join("|");
    if(p[0] === "upd-p"){ S.updPct = +p[1] || 0; UFX.pct(S.updPct); if(S.updOn) S.updOn("dl", S.updPct); }
    else if(p[0] === "upd-ok"){
      S.updBusy = false; if(S.updOn) S.updOn("inst", 100);
      UFX.done({title: "আপডেট ইনস্টলের জন্য প্রস্তুত", text: "“এখনই ইনস্টল করুন” চাপলে প্রোগ্রামটি বন্ধ হয়ে নতুন সংস্করণ বসবে, তারপর নিজে থেকেই আবার খুলবে। আপনার কোনো তথ্য মুছবে না।",
        buttons: [{k: "i", label: '<i class="fa-solid fa-box-open"></i> এখনই ইনস্টল করুন', cls: "uf-go", fn: function(){ dkPost("install"); }}, {k: "l", label: "পরে", cls: "uf-x", fn: UFX.close}]});
    }
    else if(p[0] === "upd-err"){ S.updBusy = false; if(S.updOn) S.updOn("err", 0, msg); UFX.fail(msg); }
    else if(p[0] === "fs"){ S.dkFs = p[1] === "1"; if(S.started) render(true); }
  });
  document.addEventListener("keydown", function(e){ if(e.key === "F11"){ e.preventDefault(); dkPost("fs"); } });
}
function dkTopBtns(){
  var T = updTarget(), nw = !!(T && S.myBuild && T.code > S.myBuild);
  return '<button class="ib dk-tbb" data-act="deskUpd" title="' + (nw ? 'নতুন আপডেট এসেছে' : 'আপডেট খুঁজুন') + '" type="button"><i class="fa-solid fa-cloud-arrow-down"></i>' + (nw ? '<span class="dot"></span>' : '') + '</button>' +
    '<button class="ib" data-act="dkFs" title="' + (S.dkFs ? 'পূর্ণ পর্দা বন্ধ (F11)' : 'পূর্ণ পর্দা (F11)') + '" type="button"><i class="fa-solid ' + (S.dkFs ? 'fa-compress' : 'fa-expand') + '"></i></button>' +
    '';
}
ACT.dkFs = function(){ dkPost("fs"); };
ACT.dkMin = function(){ dkPost("min"); };
ACT.deskUpd = function(){
  if(S.updBusy){ toast("আপডেট নামানো চলছে — " + bnd(S.updPct || 0) + "%"); return; }
  toast("আপডেট খোঁজা হচ্ছে…");
  Promise.all([relCheck(), appInfoP()]).then(function(){
    var T = updTarget();
    if(!(T && S.myBuild && T.code > S.myBuild)){ toast(S.relErr && !T ? "আপডেট খোঁজা যায়নি — ইন্টারনেট সংযোগ দেখুন।" : "আপনি সর্বশেষ সংস্করণ" + (S.myVer ? " (" + S.myVer + ")" : "") + " ব্যবহার করছেন ✔"); return; }
    if(confirm("নতুন সংস্করণ " + T.name + " এসেছে (আপনার: " + (S.myVer || "—") + ")।\n\nএখনই আপডেট নামাবেন?")) updRun(T, function(){});
  });
};
/* the one action behind every "update" button: Play → Play Store; release → download inside the app; otherwise the published link */
function updRun(T, onState){
  onState = onState || function(){};
  if(!T) return;
  if(T.desk){
    if(!DK){ toast("এই আপডেট শুধু পিসি সফটওয়্যারের ভেতরে কাজ করে।"); return; }
    if(S.updBusy) return;
    S.updBusy = true; S.updPct = 0; S.updOn = onState; onState("dl", 0); UFX.open();
    dkPost("upd|" + T.url + "|" + T.sha);
    return;
  }
  if(S.fromPlay){ window.open("https://play.google.com/store/apps/details?id=com.teacherswelfare.karzhasanah"); return; }
  var U = window.khNative && window.khNative.updater;
  if(T.rel && U){
    if(S.updBusy) return;
    U.canInstall().then(function(ok){
      if(!ok){
        if(confirm("আপডেট বসাতে একবার অনুমতি দিতে হবে।\n\nপরের পর্দায় “Allow from this source / এই উৎস থেকে অনুমতি দিন” চালু করে ফিরে আসুন, তারপর আবার “আপডেট করুন” চাপুন।\n\n(শুধু প্রথমবার লাগবে।)")) U.openSettings();
        return;
      }
      S.updBusy = true; S.updPct = 0; onState("dl", 0); UFX.open();
      U.install(T.apk, T.sha, function(p){ S.updPct = p; onState("dl", p); UFX.pct(p); }).then(function(){
        S.updBusy = false; onState("inst", 100); toast("ইনস্টলার খুলেছে — “আপডেট / Install” চাপুন।");
        UFX.done({title: "আপডেট প্রস্তুত", text: "ফোনের ইনস্টল পর্দায় “Install / আপডেট” চাপুন। আপনার কোনো তথ্য মুছবে না।", buttons: [{k: "x", label: "ঠিক আছে", cls: "uf-go", fn: UFX.close}]});
      }, function(e){ S.updBusy = false; var m = (e && e.message) || String(e); onState("err", 0, m); UFX.fail(m); });
    }).catch(function(e){ onState("err", 0, (e && e.message) || String(e)); });
    return;
  }
  var u = T.rel ? T.apk : driveDirect(T.url);
  if(okUrl(u)) window.open(u); else toast("আপডেটের লিংক সঠিক নয় — কোষাধ্যক্ষকে জানান।");
}
function updProgressHTML(p){ return '<span class="upd-pg"><i style="width:' + Math.max(3, Math.min(100, p || 0)) + '%"></i></span><span class="upd-pt">' + bnd(p || 0) + '% নামানো হয়েছে…</span>'; }
/* Settings → অ্যাপ আপডেট */
function updPage(){
  var T = updTarget(), mine = S.myBuild || 0, newer = T && mine && T.code > mine;
  var st = !window.KH_APP ? '<p class="as-n">অ্যাপ ব্যবহার করলে এখান থেকে এক চাপে আপডেট করা যায়। ওয়েবসাইট সবসময় সর্বশেষ সংস্করণেই চলে।</p>' : '';
  var h = '<div class="up-card"><div class="up-ic"><i class="fa-solid ' + (newer ? 'fa-cloud-arrow-down' : 'fa-circle-check') + '"></i></div>' +
    '<b>' + (S.updChecking ? 'আপডেট খোঁজা হচ্ছে…' : newer ? 'নতুন সংস্করণ ' + esc(T.name) + ' এসেছে' : (mine ? 'আপনি সর্বশেষ সংস্করণ ব্যবহার করছেন' : 'অ্যাপ আপডেট')) + '</b>' +
    '<div class="up-vs"><div><small>আপনার সংস্করণ</small><em>' + esc(S.myVer || "—") + '</em></div><div><small>সর্বশেষ সংস্করণ</small><em class="nw">' + esc(T ? T.name : "—") + '</em></div></div>' +
    (newer && T.notes ? '<div class="up-nt"><b>নতুন যা আছে</b>' + esc(T.notes) + '</div>' : '') +
    '<div id="upAct">' + (S.updBusy ? updProgressHTML(S.updPct) : newer ? '<button class="bt bt-blue up-go" data-act="updNow" type="button"><i class="fa-solid fa-download"></i> আপডেট করুন</button>' : '<button class="bt bt-ghost up-go" data-act="updCheck" type="button"><i class="fa-solid fa-rotate"></i> আবার খুঁজুন</button>') + '</div>' +
    (S.relErr && !T ? '<small class="r">আপডেটের তথ্য আনা যায়নি — ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করুন।</small>' : '') + '</div>' + st +
    '<div class="zk-note"><b><i class="fa-solid fa-circle-info"></i> কীভাবে কাজ করে</b><ul><li>“আপডেট করুন” চাপলে অ্যাপের ভেতরেই নতুন সংস্করণ নামবে, তারপর Android জিজ্ঞেস করবে — <b>Install / আপডেট</b> চাপুন। আপনার কোনো তথ্য মুছবে না।</li>' +
    '<li>প্রথমবার Android একবার অনুমতি চাইবে (“এই উৎস থেকে অনুমতি দিন”)। চালু করে ফিরে এসে আবার চাপুন — পরে আর লাগবে না।</li>' +
    '<li>নামানো ফাইলটি অফিসিয়াল রিলিজের সাথে মিলিয়ে যাচাই করা হয়; না মিললে ইনস্টল হয় না। Android নিজেও শুধু আমাদের স্বাক্ষর করা ফাইলই আপডেট হিসেবে নেয়।</li></ul></div>';
  return h;
}
ACT.updCheck = function(){ S.updChecking = true; render(); Promise.all([relCheck(), appInfoP()]).then(function(){ S.updChecking = false; render(); var T = updTarget(); if(!(T && S.myBuild && T.code > S.myBuild)) toast(S.relErr && !T ? "আপডেট খোঁজা যায়নি — ইন্টারনেট দেখুন।" : "আপনি সর্বশেষ সংস্করণ ব্যবহার করছেন ✔"); }); };
ACT.updNow = function(){
  updRun(updTarget(), function(st, p, err){
    var a = $("upAct"); if(!a) return;
    if(st === "dl") a.innerHTML = updProgressHTML(p);
    else if(st === "inst") a.innerHTML = '<button class="bt bt-blue up-go" data-act="updNow" type="button"><i class="fa-solid fa-box-open"></i> ইনস্টলার আবার খুলুন</button>';
    else if(st === "err"){ a.innerHTML = '<button class="bt bt-blue up-go" data-act="updNow" type="button"><i class="fa-solid fa-rotate-right"></i> আবার চেষ্টা করুন</button>'; toast(err || "আপডেট নামানো যায়নি।"); }
  });
};
function appUpdateCheck(){
  if(!window.KH_APP || !window.khNative || !window.khNative.appInfo) return;
  /* no automatic popup: updating is the member's own choice, from the home "অ্যাপ আপডেট" button (it shows a "নতুন" badge) */
  appInfoP().then(function(){ if(S.view === "dashboard" && !S.dirty) render(true); }).catch(function(){});
}
function appUpdatePopup(){
  if(!window.KH_APP || !window.khNative || !window.khNative.appInfo || S.updShown) return;
  var A = updTarget(); if(!A) return;
  appInfoP().then(function(info){
    var mine = +(info && info.build) || 0; if(!mine || mine >= A.code || S.updShown) return;
    var sk0 = String(ls("kh-upd-skip") || "").split("|"); if(sk0[0] === String(A.code) && Date.now() - (+sk0[1] || 0) < 864e5) return;
    S.updShown = true;
    var cur = esc((info && info.version) || ""), nx = esc(A.name || "");
    var art = '<svg class="upd-art" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
      '<g class="up-cl" fill="#fff" opacity=".7"><path d="M40 210c6-14 28-14 34 0 12-2 18 12 10 18h-52c-10-4-6-18 8-18z"/><path d="M300 240c5-11 22-11 27 0 10-2 14 10 8 14h-42c-8-3-5-14 7-14z"/></g>' +
      '<path d="M60 170 C120 120 160 200 230 150" fill="none" stroke="#7a8db8" stroke-width="2" stroke-dasharray="4 7" opacity=".6"/>' +
      '<path d="M250 70 C300 90 330 120 400 125" fill="none" stroke="#7a8db8" stroke-width="2" stroke-dasharray="4 7" opacity=".6"/>' +
      '<g class="up-p1"><path d="M230 150 L300 118 L262 160 Z" fill="#f08a7a"/><path d="M262 160 L300 118 L270 168 Z" fill="#d46a5c"/></g>' +
      '<g class="up-p2"><path d="M240 60 L330 92 L292 96 Z" fill="#5cc1e6"/><path d="M292 96 L330 92 L300 116 Z" fill="#3a9cc4"/></g>' +
      '<g fill="#D6B36A"><path d="M352 40a14 14 0 1 0 10 24a11 11 0 1 1 -10 -24z"/></g></svg>';
    var o = document.createElement("div"); o.className = "upd-o"; o.innerHTML = art + '<div class="upd"><div class="upd-mq">' + LAND_SVG + '</div><div class="upd-i"><i class="fa-solid fa-cloud-arrow-down"></i></div><h3>নতুন আপডেট এসেছে</h3>' +
      '<p>আপনি সংস্করণ <b>' + cur + '</b> ব্যবহার করছেন। নতুন সংস্করণ <b>' + nx + '</b> এসেছে — নতুন সুবিধা পেতে আপডেট করে নিন।</p>' +
      '<div class="upd-v"><div><small>বর্তমান সংস্করণ</small><b>' + cur + '</b></div><i class="fa-solid fa-arrow-right"></i><div><small>সর্বশেষ সংস্করণ</small><b class="nw">' + nx + '</b></div></div>' +
      (A.notes ? '<div class="upd-n"><b>নতুন যা আছে</b>' + esc(A.notes).replace(/\n/g, "<br/>") + '</div>' : '') +
      '<button class="upd-go" type="button"><i class="fa-solid fa-download"></i> এখনই আপডেট করুন</button>' +
      '<button class="upd-later" type="button">পরে করব</button>' +
      '<small class="upd-h">ডাউনলোড শেষে ফাইলটি খুলে “Install / আপডেট” চাপুন — আপনার কোনো তথ্য মুছবে না।</small>' +
      (S.role === "admin" ? '<div class="upd-adm"><button class="upd-fix" type="button"><i class="fa-solid fa-pen"></i> সংস্করণ নম্বর ভুল? ঠিক করুন</button></div>' : '') + '</div>';
    document.body.appendChild(o);
    var fx = o.querySelector(".upd-fix"), sk = o.querySelector(".upd-skip");
    if(fx) fx.onclick = function(){ o.remove(); go("appset", "appver"); };
    o.querySelector(".upd-later").onclick = function(){ ls("kh-upd-skip", A.code + "|" + Date.now()); o.remove(); };
    o.querySelector(".upd-go").onclick = function(){ var b = this;
      updRun(A, function(st, p, err){
        if(st === "dl"){ b.disabled = true; b.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> নামানো হচ্ছে ' + bnd(p) + '%'; }
        else if(st === "inst"){ b.disabled = false; b.innerHTML = '<i class="fa-solid fa-box-open"></i> ইনস্টলার আবার খুলুন'; }
        else if(st === "err"){ b.disabled = false; b.innerHTML = '<i class="fa-solid fa-rotate-right"></i> আবার চেষ্টা করুন'; toast(err || "আপডেট নামানো যায়নি।"); }
      });
    };
    if(A.rel && !S.fromPlay && window.khNative && window.khNative.updater){ var uh0 = o.querySelector(".upd-h"); if(uh0) uh0.textContent = "অ্যাপের ভেতরেই নামবে — তারপর “Install / আপডেট” চাপুন। আপনার কোনো তথ্য মুছবে না।"; }
    if(S.fromPlay){ var uh = o.querySelector(".upd-h"); if(uh) uh.textContent = "Google Play থেকে আপডেট হবে — আপনার কোনো তথ্য মুছবে না।"; }

  }).catch(function(){});
}
window.khPushToken = function(tok){
  if(!S.user || !tok || !S.profile || S.pushSent === S.user.uid + tok) return; S.pushTok = tok; S.pushSent = S.user.uid + tok;
  var cur = S.profile.fcmT || {}; if(cur[tok] && Date.now() - cur[tok] < 7 * 864e5) return;
  col("users").doc(S.user.uid).update(new firebase.firestore.FieldPath("fcmT", tok), Date.now()).catch(function(e){ console.warn("push token", e); });
};
function pushForget(){ S.pushSent = null; try{ if(S.user && S.pushTok) return col("users").doc(S.user.uid).update(new firebase.firestore.FieldPath("fcmT", S.pushTok), FDEL()).catch(function(){}); }catch(_){} return Promise.resolve(); }
window.khGo = function(v, p){ if(S.user && VIEWS[v]) go(v, p || null); };
function appLockPanel(){
  if(!window.KH_APP) return "";
  var on = ls("kh-lock") === "1";
  return panel("অ্যাপ লক — আঙুলের ছাপ / ফোনের PIN", "fa-solid fa-fingerprint", '<div class="pn-b"><p class="mu" style="margin:0 0 12px">চালু করলে অ্যাপ খোলার সময় (এবং কিছুক্ষণ বন্ধ থাকার পর) আঙুলের ছাপ, ফেস আনলক বা ফোনের PIN/প্যাটার্ন চাইবে। ফোন অন্যের হাতে গেলেও আপনার হিসাব কেউ দেখতে পারবে না।</p>' +
    '<button class="bt ' + (on ? 'bt-outr' : 'bt-green') + '" data-act="appLock" type="button"><i class="fa-solid fa-' + (on ? 'lock-open' : 'lock') + '"></i> ' + (on ? 'অ্যাপ লক বন্ধ করুন' : 'অ্যাপ লক চালু করুন') + '</button> ' + (on ? '<span class="st green">চালু আছে</span>' : '') + '</div>');
}
ACT.appLock = function(){
  var K = window.khNative; if(!K || !K.lockAuth){ toast("এই সুবিধা শুধু অ্যাপে কাজ করে।"); return; }
  var on = ls("kh-lock") === "1";
  K.lockAuth(on ? "অ্যাপ লক বন্ধ করতে যাচাই করুন" : "অ্যাপ লক চালু করতে যাচাই করুন").then(function(ok){
    if(!ok) return; ls("kh-lock", on ? "0" : "1"); toast(on ? "অ্যাপ লক বন্ধ হয়েছে।" : "অ্যাপ লক চালু হয়েছে।"); render(true);
  }).catch(function(e){ toast((e && e.message) || "এই ফোনে আঙুলের ছাপ বা স্ক্রিন লক সেট করা নেই — আগে ফোনের সেটিংসে স্ক্রিন লক চালু করুন।"); });
};


/* ---------------- App settings (Android app): language, theme, search, password, lock, logout ---------------- */
var AS_SUB = {upd: "অ্যাপ আপডেট", account: "অ্যাকাউন্ট ও লগইন", notif: "নোটিফিকেশন", privacy: "গোপনীয়তা ও নিরাপত্তা কেন্দ্র", admin: "এডমিন টুলস", lock: "মাস লক", appver: "অ্যাপ সংস্করণ প্রকাশ", sess: "লগইন ডিভাইস — সব সদস্য", mydev: "আমার লগইন ডিভাইস", about: "অ্যাপ সম্পর্কে"};
function asRow(act, icon, c, t, sub, extra){ return '<button class="as-r" ' + act + ' type="button"><span class="as-i" style="--ic:' + c + '"><i class="' + icon + '"></i></span><span class="as-t"><b>' + t + '</b>' + (sub ? '<small>' + sub + '</small>' : '') + '</span>' + (extra || '<i class="fa-solid fa-chevron-right as-c"></i>') + '</button>'; }
function asGroup(label, rows){ return '<div class="as-g">' + (label ? '<div class="as-l">' + label + '</div>' : '') + rows + '</div>'; }
function asSw(on){ return '<span class="as-sw' + (on ? ' on' : '') + '"><i></i></span>'; }
VIEWS.appset = function(){
  var adm = S.role === "admin", who = (S.profile && S.profile.name) || (S.me && S.me.name) || "", p = S.param || "", lockOn = ls("kh-lock") === "1";
  var head = p ? '<div class="as-st"><b>' + AS_SUB[p] + '</b></div>' : '';
  var h = "";
  if(!p){
    h += '<div class="as-h">' + avatar({name: who, photo: (S.profile && S.profile.photo) || (S.me && S.me.photo) || ""}, 56) + '<div><b>' + esc(who) + '</b><small>' + esc(S.user && S.user.email) + '</small><span class="st ' + (adm ? 'blue' : '') + '">' + (adm ? 'এডমিন · কোষাধ্যক্ষ' : 'সদস্য' + (S.me ? ' · ' + esc(S.me.memberId) : '')) + '</span></div></div>';
    h += asGroup("অ্যাকাউন্ট",
      (adm ? '' : asRow('data-v="profile"', "fa-regular fa-id-card", "#2563EB", "আমার প্রোফাইল", "সদস্য তথ্য, সঞ্চয় ও করয")) +
      asRow('data-v="appset" data-p="account"', "fa-solid fa-user-shield", "#1D4ED8", "অ্যাকাউন্ট ও লগইন", "প্রোফাইল ছবি, পাসওয়ার্ড") +
      (adm ? asRow('data-v="banners"', "fa-regular fa-images", "#DB2777", "বিজ্ঞাপন / ব্যানার", bnd(bnrList(true).length) + "টি ব্যানার · হোমের স্লাইডার") : ''));
    h += asGroup("পছন্দ",
      asRow('data-act="dLang"', "fa-solid fa-language", "#2563EB", "ভাষা / Language", isEN() ? "English" : "বাংলা", '<span class="as-v">' + (isEN() ? "EN" : "বাং") + '</span>') +
      asRow('data-act="theme"', S.dark ? "fa-solid fa-sun" : "fa-regular fa-moon", "#0B1730", "ডার্ক মোড", S.dark ? "চালু" : "বন্ধ", asSw(S.dark)) +
      asRow('data-v="appset" data-p="notif"', "fa-regular fa-bell", "#D97706", "নোটিফিকেশন", "কোন কোন বার্তা ফোনে আসবে") +
      asRow('data-act="refresh"', "fa-solid fa-rotate", "#0891b2", "রিফ্রেশ", "সর্বশেষ তথ্য আবার আনুন") +
      (window.KH_APP ? asRow('data-v="appset" data-p="upd"', "fa-solid fa-cloud-arrow-down", "#16A34A", "অ্যাপ আপডেট", (function(){ var T = updTarget(); return T && S.myBuild && T.code > S.myBuild ? "নতুন সংস্করণ " + esc(T.name) + " এসেছে" : "সর্বশেষ সংস্করণ খুঁজুন ও আপডেট করুন"; })(), (function(){ var T = updTarget(); return T && S.myBuild && T.code > S.myBuild ? '<span class="as-new">নতুন</span>' : ''; })()) : ''));
    h += asGroup("গোপনীয়তা ও নিরাপত্তা",
      asRow('data-v="appset" data-p="privacy"', "fa-solid fa-shield-halved", "#16A34A", "গোপনীয়তা ও নিরাপত্তা কেন্দ্র", "অ্যাপ লক, লগইন ডিভাইস, আপনার তথ্য"));
    if(adm) h += asGroup("এডমিন",
      asRow('data-act="mSearch"', "fa-solid fa-magnifying-glass", "#0f766e", "খুঁজুন", "নাম / আইডি / মোবাইল / রসিদ / টাকা") +
      asRow('data-v="appset" data-p="admin"', "fa-solid fa-screwdriver-wrench", "#0B1730", "এডমিন টুলস", "সংগঠনের নিয়ম, মাস লক, ব্যাকআপ, অ্যাপ সংস্করণ"));
    h += asGroup("সাহায্য ও তথ্য",
      asRow('data-v="faq"', "fa-regular fa-circle-question", "#2563EB", "প্রশ্নোত্তর (FAQ)", "") +
      asRow('data-v="terms"', "fa-regular fa-file-lines", "#475569", "শর্তাবলি ও নীতিমালা", "") +
      (adm ? '' : asRow('data-v="inbox"', "fa-regular fa-comments", "#1D4ED8", "কোষাধ্যক্ষের সাথে যোগাযোগ", "সরাসরি বার্তা পাঠান")) +
      asRow('data-v="appset" data-p="about"', "fa-solid fa-circle-info", "#94A3B8", "অ্যাপ সম্পর্কে", "সংস্করণ ও সংগঠন"));
    h += '<button class="as-out" data-act="logout" type="button"><i class="fa-solid fa-right-from-bracket"></i> লগআউট</button>';
  } else if(p === "account"){
    h += asGroup("", asRow('data-act="ucPhoto"', "fa-regular fa-image", "#D97706", "প্রোফাইল ছবি", "আপলোড / পরিবর্তন") +
      ((S.profile && S.profile.photo) ? asRow('data-act="ucPhotoDel"', "fa-regular fa-trash-can", "#DC2626", "ছবি মুছুন", "") : '') +
      asRow('data-act="pwChange"', "fa-solid fa-key", "#1D4ED8", "পাসওয়ার্ড পরিবর্তন", "পুরোনো পাসওয়ার্ড দিয়ে নতুন সেট করুন") +
      asRow('data-act="pwReset"', "fa-regular fa-envelope", "#475569", "পাসওয়ার্ড ভুলে গেছি", "ইমেইলে নতুন পাসওয়ার্ড সেট করার লিংক যাবে"));
    h += '<p class="as-n">লগইন ইমেইল: <b>' + esc(S.user && S.user.email) + '</b>. ইমেইল বদলাতে কোষাধ্যক্ষের সাথে যোগাযোগ করুন।</p>';
  } else if(p === "notif"){
    var L = adm ? ["সদস্যের নতুন বার্তা", "সদস্যের পাঠানো টাকার তথ্য (বিকাশ / নগদ)", "নতুন নোটিশ, ভোট ও সভা"] : ["জমা, উত্তোলন ও কিস্তির রসিদ", "করয মঞ্জুরি ও করযে টাকা যুক্ত হওয়া", "কোষাধ্যক্ষের বার্তা", "জামিনদার হওয়ার অনুরোধ", "নতুন নোটিশ, ভোট ও সভা", "মাসিক কিস্তির রিমাইন্ডার (নির্ধারিত দিনের আগে)"];
    h += asGroup("এগুলো ফোনে নোটিফিকেশন হিসেবে আসবে", L.map(function(x){ return '<div class="as-r as-ro"><span class="as-i" style="--ic:#16A34A"><i class="fa-solid fa-check"></i></span><span class="as-t"><b>' + x + '</b></span></div>'; }).join(""));
    h += '<p class="as-n">নোটিফিকেশন না এলে ফোনের <b>Settings → Apps → করযে হাসানাহ → Notifications</b> চালু আছে কি না দেখুন। ব্যাটারি সেভার চালু থাকলে কিছুটা দেরিতে আসতে পারে।</p>';
  } else if(p === "privacy"){
    h += asGroup("নিরাপত্তা",
      asRow('data-act="appLock"', "fa-solid fa-fingerprint", "#16A34A", "অ্যাপ লক", lockOn ? "চালু — আঙুলের ছাপ / ফোনের PIN" : "বন্ধ", asSw(lockOn)) +
      asRow('data-v="appset" data-p="mydev"', "fa-solid fa-mobile-screen", "#2563EB", "আমার লগইন ডিভাইস", bnd(devAll(S.user && S.user.uid).filter(devActive).length) + "টি ডিভাইসে লগইন আছে") +
      asRow('data-act="logoutAll"', "fa-solid fa-mobile-screen-button", "#DC2626", "সব ডিভাইস থেকে লগআউট", "ফোন হারালে বা সন্দেহজনক লগইন মনে হলে") +
      (adm ? asRow('data-v="appset" data-p="sess"', "fa-solid fa-users-gear", "#0B1730", "লগইন ডিভাইস — সব সদস্য", bnd(devAll().filter(function(d){ return devActive(d) && d.kind === "app"; }).length) + "টি ফোনে অ্যাপ লগইন আছে") : ''));
    h += asGroup("আপনার তথ্য",
      '<div class="as-p"><p><i class="fa-solid fa-lock"></i> আপনার সঞ্চয়, করয ও কিস্তির হিসাব শুধু আপনি এবং সংগঠনের এডমিন (কোষাধ্যক্ষ) দেখতে পান। অন্য সদস্যরা দেখতে পান না।</p><p><i class="fa-solid fa-database"></i> সব তথ্য Google Firebase-এর সুরক্ষিত সার্ভারে থাকে; প্রতি সপ্তাহে স্বয়ংক্রিয় ব্যাকআপ হয়।</p><p><i class="fa-solid fa-qrcode"></i> রসিদের QR কোড স্ক্যান করলে শুধু সেই রসিদটি আসল কি না দেখা যায়।</p></div>' +
      asRow('data-act="privOpen"', "fa-solid fa-user-lock", "#2563EB", "গোপনীয়তা নীতি (পূর্ণ)", "ওয়েবসাইটে খুলবে") +
      (adm || !S.me ? '' : asRow('data-act="accDel"', "fa-solid fa-user-xmark", "#DC2626", "অ্যাকাউন্ট ও ব্যক্তিগত তথ্য মুছে ফেলার অনুরোধ", "সদস্যপদ ছাড়তে চাইলে কোষাধ্যক্ষকে অনুরোধ পাঠান")));
  } else if(p === "admin" && adm){
    h += asGroup("সংগঠন",
      asRow('data-v="settings"', "fa-solid fa-building", "#0B1730", "সংগঠনের তথ্য ও হিসাবের নিয়ম", "নাম, চাঁদা, কোটা, অর্থবছর, পেমেন্ট নম্বর") +
      asRow('data-v="board"', "fa-solid fa-sitemap", "#1D4ED8", "পরিচালনা পর্ষদ", ""));
    h += asGroup("হিসাব সুরক্ষা",
      asRow('data-v="appset" data-p="lock"', "fa-solid fa-lock", "#D6B36A", "মাস লক", bnd(lkMonths().length) + "টি মাস লক করা আছে") +
      asRow('data-v="recon"', "fa-solid fa-scale-balanced", "#16A34A", "হিসাব যাচাই", "সব হিসাব মিলছে কি না — এক চাপে পরীক্ষা") +
      asRow('data-v="audit"', "fa-solid fa-clock-rotate-left", "#D97706", "অডিট লগ", "কে কখন কী বদলেছেন") +
      asRow('data-v="backup"', "fa-solid fa-cloud-arrow-down", "#16A34A", "ব্যাকআপ ও রিস্টোর", ""));
    h += asGroup("অ্যাপ",
      asRow('data-v="appset" data-p="appver"', "fa-brands fa-android", "#16A34A", "অ্যাপ সংস্করণ প্রকাশ", (S.appVer && S.appVer.name) ? "সর্বশেষ প্রকাশিত: " + esc(S.appVer.name) : "এখনো প্রকাশ করা হয়নি") +
      asRow('data-v="appset" data-p="sess"', "fa-solid fa-mobile-screen", "#0B1730", "লগইন ডিভাইস", bnd(devAll().filter(function(d){ return devActive(d) && d.kind === "app"; }).length) + "টি ফোনে অ্যাপ লগইন আছে") +
      asRow('data-act="bulkLogin"', "fa-solid fa-user-plus", "#2563EB", "সদস্যদের লগইন তৈরি", "একসাথে সবার লগইন"));
  } else if(p === "lock" && adm){ h += lockPanel(); }
  else if(p === "appver" && adm){ h += appVerPanel(); }
  else if(p === "sess" && adm){ h += devPanel(); }
  else if(p === "mydev"){ h += myDevPanel(); }
  else if(p === "upd"){
    h += updPage();
    if(!S.updChecking && (!S.relAt || Date.now() - S.relAt > 60000)){ S.relAt = Date.now(); setTimeout(ACT.updCheck, 30); }
  }
  else if(p === "about"){
    h += '<div class="as-ab"><span class="as-lg">' + logoHTML() + '</span><b>করযে হাসানাহ</b><small>' + esc(SET("orgBn")) + (SET("place") ? ', ' + esc(SET("place")) : '') + '</small><span class="as-ver" id="asVer">সংস্করণ —</span></div>';
    h += asGroup("", '<div class="as-p"><p>শিক্ষকদের জন্য সম্পূর্ণ সুদমুক্ত সঞ্চয় ও করযে হাসানাহ ব্যবস্থাপনা — সঞ্চয় · সহায়তা · কল্যাণ।</p></div>' +
      asRow('data-act="privOpen"', "fa-solid fa-globe", "#2563EB", "ওয়েবসাইট", SITE_HOME.replace("https://", "")));
    h += asGroup("আমাদের সম্পর্কে",
      asRow('data-v="board"', "fa-solid fa-sitemap", "#4F46E5", "পরিচালনা পর্ষদ", "") +
      asRow('data-v="terms"', "fa-regular fa-file-lines", "#475569", "শর্তাবলি ও নীতিমালা", "") +
      asRow('data-v="faq"', "fa-regular fa-circle-question", "#2563EB", "প্রশ্নোত্তর (FAQ)", "") +
      asRow('data-act="care"', "fa-solid fa-headset", "#16A34A", "গ্রাহক সেবা", SET("hours") ? esc(SET("hours")) : "") +
      (window.KH_APP ? asRow('data-v="appset" data-p="upd"', "fa-solid fa-cloud-arrow-down", "#16A34A", "অ্যাপ আপডেট", "সর্বশেষ সংস্করণ খুঁজুন") : ''));
    setTimeout(function(){ try{ if(window.khNative && window.khNative.appInfo) window.khNative.appInfo().then(function(i){ var e = $("asVer"); if(e) e.textContent = "সংস্করণ " + i.version + " (" + i.build + ")"; }); }catch(_){} }, 50);
  }
  return '<div class="as">' + head + h + '</div>';
};
ACT.privOpen = function(D, el){ var a = el && el.querySelector(".as-t b"); window.open(SITE_HOME + (a && /গোপনীয়তা/.test(a.textContent) ? "/#privacy" : "/")); };
if(window.KH_APP){
  [MENU_ADMIN, MENU_MEMBER].forEach(function(M){ M.splice(1, 0, {v:"appset", i:"fa-solid fa-gear", t:"সেটিংস"}); });
  for(var mi = MENU_ADMIN.length - 1; mi >= 0; mi--) if(MENU_ADMIN[mi].g === "sys") MENU_ADMIN.splice(mi, 1);
}


/* ---------------- Login devices: every phone / browser that is signed in registers itself ---------------- */
function devId(){ var d = ls("kh-dev"); if(!d || !/^[A-Za-z0-9]{12,40}$/.test(d)){ d = ""; var c = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789", r = new Uint32Array(20); crypto.getRandomValues(r); for(var i = 0; i < 20; i++) d += c.charAt(r[i] % c.length); ls("kh-dev", d); } return d; }
function devDocId(){ return S.user ? S.user.uid + "_" + devId() : ""; }
function devDescribe(){
  var ua = navigator.userAgent || "", os = "", model = "", br = "";
  var m = ua.match(/Android\s([\d.]+)/); if(m) os = "Android " + m[1].split(".")[0];
  else if(/iPhone|iPad/.test(ua)) os = "iOS"; else if(/Windows/.test(ua)) os = "Windows"; else if(/Mac OS X/.test(ua)) os = "Mac"; else if(/Linux/.test(ua)) os = "Linux";
  var mm = ua.match(/Android[^;)]*;\s*([^;)]+?)(?:\sBuild|\))/); if(mm){ model = mm[1].trim(); if(/^K$/i.test(model)) model = ""; }
  if(/^SM-/.test(model)) model = "Samsung " + model; else if(/^(RMX|CPH)/.test(model)) model = (/^RMX/.test(model) ? "Realme " : "Oppo ") + model; else if(/^(V2|vivo)/i.test(model)) model = "Vivo " + model.replace(/^vivo\s*/i, ""); else if(/^(Redmi|M2|2201|2209|2211|22|23)/.test(model)) model = "Xiaomi " + model; else if(/^(TECNO|Infinix|itel)/i.test(model)) model = model;
  if(!window.KH_APP){ br = /Edg\//.test(ua) ? "Edge" : /OPR\//.test(ua) ? "Opera" : /SamsungBrowser/.test(ua) ? "Samsung Internet" : /Firefox\//.test(ua) ? "Firefox" : /Chrome\//.test(ua) ? "Chrome" : /Safari\//.test(ua) ? "Safari" : "ব্রাউজার"; }
  return {os: os, model: model, br: br};
}
function devRegister(){
  if(!S.user) return;
  var id = devDocId(), dd = devDescribe(), day = today();
  var put = function(ver, build){
    var key = id + "|" + day + "|" + (build || ""); if(ls("kh-dev-seen") === key) return;
    var d = {uid: S.user.uid, email: lc(S.user.email || ""), name: myName() || "", kind: window.KH_APP ? "app" : "web", os: dd.os, model: dd.model, browser: dd.br, appVer: ver || "", appBuild: +build || 0, last: Date.now(), lastDay: day};
    if(ls("kh-dev-first") !== id) d.first = Date.now();
    col("devices").doc(id).set(d, {merge: true}).then(function(){ ls("kh-dev-seen", key); ls("kh-dev-first", id); }).catch(function(e){ console.warn("device", e && e.code); });
  };
  if(window.KH_APP && window.khNative && window.khNative.appInfo) window.khNative.appInfo().then(function(i){ put(i && i.version, i && i.build); }, function(){ put("", 0); });
  else put("", 0);
}
function devForget(){ try{ var id = devDocId(); ls("kh-dev-seen", null); if(id) return col("devices").doc(id).delete().catch(function(){}); }catch(_){} return Promise.resolve(); }
/* Admin account: at most ADMIN_DEV_MAX signed-in devices (app or browser). A new login always gets in; the devices
   that signed in longest ago beyond the limit are signed out (users/{uid}.kick[deviceDocId]) and see a warning,
   and the admin's remaining devices are told a new device signed in (users/{uid}.devAlert). */
var ADMIN_DEV_MAX = 5;
function devMyLabel(){ var dd = devDescribe(); return devLabel({kind: window.KH_APP ? "app" : "web", os: dd.os, model: dd.model, browser: dd.br}); }
function devGate(u, fresh){
  S.devOut = false;
  if(S.role !== "admin") return Promise.resolve(true);
  var mine = devDocId(), K = (S.profile && S.profile.kick) || {}, now = Date.now(), uref = col("users").doc(u.uid);
  if(!fresh && K[mine]) return Promise.resolve(false);                     /* replaced by a newer login earlier */
  var prep = Promise.resolve();
  if(fresh){
    var dd = devDescribe(), o = {};
    if(K[mine]) o["kick." + mine] = FDEL();
    prep = (Object.keys(o).length ? uref.update(o).catch(function(){}) : Promise.resolve()).then(function(){
      return col("devices").doc(mine).set({uid: u.uid, email: lc(u.email || ""), name: myName() || "", kind: window.KH_APP ? "app" : "web", os: dd.os, model: dd.model, browser: dd.br, first: now, last: now, lastDay: today()}, {merge: true})
        .then(function(){ ls("kh-dev-first", mine); }, function(){});
    });
  }
  return Promise.all([prep, col("devices").where("uid", "==", u.uid).get()]).then(function(a){ var q = a[1];
    var L = []; q.forEach(function(d){ var x = d.data(); if(d.id === mine || devActive(x)) L.push({id: d.id, t: d.id === mine && fresh ? now : (+x.first || +x.last || 0)}); });
    if(fresh && !L.some(function(x){ return x.id === mine; })) L.push({id: mine, t: now});
    L.sort(function(a, b){ return b.t - a.t; });                              /* newest first */
    var out = L.slice(ADMIN_DEV_MAX).map(function(x){ return x.id; });
    if(out.indexOf(mine) >= 0) return false;                                /* this device is among the oldest */
    if(!out.length) return true;
    var b = db.batch(), o = {devAlert: {at: now, dev: devMyLabel()}};
    out.forEach(function(id){ o["kick." + id] = now; b.delete(col("devices").doc(id)); });
    b.update(uref, o); ls("kh-da-seen", String(now));
    return b.commit().then(function(){ return true; }, function(){ return true; });
  }, function(){ return true; });
}
function devOut(){
  if(S.devOut) return; S.devOut = true;
  sessForget(); ss("kh-in", null); S.forcedOut = true;
  pushForget().then(function(){ return auth.signOut(); }).then(function(){
    setTimeout(function(){ alert("⚠️ নিরাপত্তা সতর্কতা\n\nআপনার এডমিন অ্যাকাউন্টে নতুন একটি ডিভাইসে লগইন হয়েছে। এডমিন অ্যাকাউন্ট একসাথে সর্বোচ্চ " + bnd(ADMIN_DEV_MAX) + "টি ডিভাইসে থাকতে পারে, তাই সবচেয়ে পুরনো এই ডিভাইস থেকে লগআউট করা হলো।\n\nএখানে আবার ঢুকতে লগইন করুন। নতুন লগইনটি আপনার না হলে এখনই পাসওয়ার্ড বদলান।"); }, 400);
  });
}
/* live: this device was replaced → sign out; another device signed in → tell the user */
function devWatch(d){
  var x = d.exists && d.data(); if(!x || S.role !== "admin") return false;
  if(x.kick && x.kick[devDocId()]){ devOut(); return true; }
  var a = x.devAlert;
  if(a && a.at && a.at > (+ls("kh-da-seen") || 0) && Date.now() - a.at < 864e5){
    ls("kh-da-seen", String(a.at));
    setTimeout(function(){ alert("⚠️ নিরাপত্তা সতর্কতা\n\nআপনার এডমিন অ্যাকাউন্টে একটি নতুন ডিভাইসে (" + (a.dev || "অজানা ডিভাইস") + ") লগইন হয়েছে, তাই সবচেয়ে পুরনো ডিভাইস লগআউট করা হয়েছে।\n\nলগইনটি আপনার না হলে এখনই পাসওয়ার্ড বদলান এবং “সব ডিভাইস থেকে লগআউট” করুন।"); }, 600);
  }
  return false;
}
function devAll(uid){ return (S.devices || []).filter(function(d){ return !uid || d.uid === uid; }); }
function devActive(d){ return Date.now() - (+d.last || 0) < 60 * 864e5; }
function devLabel(d){ return d.kind === "app" ? (d.model || "Android ফোন") + (d.os ? " · " + d.os : "") : (d.browser || "ব্রাউজার") + (d.os ? " · " + d.os : ""); }
function devAgo(ms){ var m = Math.round((Date.now() - (+ms || 0)) / 60000); if(m < 2) return "এইমাত্র"; if(m < 60) return bnd(m) + " মিনিট আগে"; var h = Math.round(m / 60); if(h < 24) return bnd(h) + " ঘণ্টা আগে"; var d = Math.round(h / 24); return d < 60 ? bnd(d) + " দিন আগে" : "অনেক দিন আগে"; }
function devRow(d, mine){
  var latest = (S.appVer && +S.appVer.code) || 0, old = d.kind === "app" && latest && d.appBuild && d.appBuild < latest, act = devActive(d);
  return '<div class="dv' + (act ? '' : ' off') + '"><span class="dv-i k-' + d.kind + '"><i class="fa-solid fa-' + (d.kind === "app" ? 'mobile-screen' : 'laptop') + '"></i></span><div class="dv-t"><b>' + esc(devLabel(d)) + (mine && d.id === devDocId() ? ' <em class="st blue">এই ডিভাইস</em>' : '') + '</b>' +
    '<small>' + (d.kind === "app" ? 'অ্যাপ' + (d.appVer ? ' ' + esc(d.appVer) : '') + (old ? ' <span class="r">· পুরোনো সংস্করণ</span>' : '') : 'ওয়েবসাইট') + ' · শেষ ব্যবহার ' + devAgo(d.last) + (act ? '' : ' · <span class="mu">নিষ্ক্রিয়</span>') + '</small></div></div>';
}
function devPanel(){
  var all = devAll(), act = all.filter(devActive), apps = act.filter(function(d){ return d.kind === "app"; }), webs = act.filter(function(d){ return d.kind !== "app"; });
  var td = today(), todayN = act.filter(function(d){ return d.lastDay === td; }).length, latest = (S.appVer && +S.appVer.code) || 0;
  var oldN = apps.filter(function(d){ return latest && d.appBuild && d.appBuild < latest; }).length;
  var by = {}; act.forEach(function(d){ (by[d.uid] = by[d.uid] || []).push(d); });
  var users = (S.users || []).slice().sort(function(a, b){ return (by[b.id] || []).length - (by[a.id] || []).length || String(a.name || a.email).localeCompare(String(b.name || b.email)); });
  var me = S.user && S.user.uid;
  var h = '<div class="dv-s"><div><b>' + bnd(apps.length) + '</b><small>ফোনে অ্যাপ</small></div><div><b>' + bnd(webs.length) + '</b><small>ব্রাউজারে</small></div><div><b>' + bnd(todayN) + '</b><small>আজ সক্রিয়</small></div><div><b class="' + (oldN ? 'r' : '') + '">' + bnd(oldN) + '</b><small>পুরোনো অ্যাপ</small></div></div>';
  h += '<p class="as-n">গত ৬০ দিনে খোলা ডিভাইস গণনা করা হয়েছে। মোট লগইন অ্যাকাউন্ট: ' + bnd((S.users || []).length) + ', কোনো ডিভাইসে লগইন নেই: ' + bnd(users.filter(function(u){ return !(by[u.id] || []).length; }).length) + ' জন।</p>';
  h += users.map(function(u){
    var L = (by[u.id] || []).sort(function(a, b){ return (b.last || 0) - (a.last || 0); });
    return '<div class="as-g dv-u"><div class="dv-uh"><div><b>' + esc(u.name || u.email || "—") + (u.id === me ? ' <small class="mu">(আপনি)</small>' : '') + '</b><small>' + esc(u.email || "") + ' · ' + (u.role === "admin" ? 'এডমিন' : 'সদস্য') + '</small></div><span class="dv-n' + (L.length ? '' : ' z') + '">' + bnd(L.length) + '</span></div>' +
      (L.length ? L.map(function(d){ return devRow(d); }).join("") : '<div class="dv-e">কোনো ডিভাইসে লগইন নেই</div>') +
      (L.length && u.id !== me ? '<button class="dv-x" data-act="forceOut" data-id="' + u.id + '" type="button"><i class="fa-solid fa-right-from-bracket"></i> সব ডিভাইস থেকে লগআউট করান</button>' : '') + '</div>';
  }).join("");
  return h;
}
function myDevPanel(){
  var L = devAll(S.user && S.user.uid).sort(function(a, b){ return (b.last || 0) - (a.last || 0); });
  return '<div class="as-g">' + (L.length ? L.map(function(d){ return devRow(d, true); }).join("") : '<div class="dv-e">কোনো ডিভাইস পাওয়া যায়নি</div>') + '</div><p class="as-n">অচেনা কোনো ফোন বা ব্রাউজার দেখলে “সব ডিভাইস থেকে লগআউট” চাপুন, তারপর পাসওয়ার্ড বদলে নিন।</p>' +
    '<div class="as-g">' + asRow('data-act="logoutAll"', "fa-solid fa-mobile-screen-button", "#DC2626", "সব ডিভাইস থেকে লগআউট", "এই ডিভাইসসহ সব জায়গা থেকে") + '</div>';
}


/* ---------------- Download the latest Android app (website only) ---------------- */
/* Android app download — a small button in the top bar (website + PC); the big dashboard panel is no longer shown */
function adlTopBtn(){ return '<a class="tb-adl" href="' + esc(REL_LATEST) + '" download="KarzHasanah.apk" rel="noopener" target="_blank" title="' + T("করযে হাসানাহ অ্যান্ড্রয়েড অ্যাপ ডাউনলোড", "Download the Karz Hasanah Android app") + '"><i class="fa-brands fa-android"></i><span class="l1">' + T("অ্যাপ ডাউনলোড", "App download") + '</span><span class="l2">' + T("অ্যাপ", "App") + '</span></a>'; }
function appDlPanel(){
  if(window.KH_APP) return "";
  var A = S.rel ? {name: S.rel.versionName, url: REL_LATEST} : (S.appVer || {});
  if(!A.url) return S.role === "admin" ? '<div class="adl adl-x"><i class="fa-brands fa-android"></i><div><b>সদস্যদের জন্য অ্যাপ ডাউনলোড বাটন</b><small>সেটিংস → “অ্যাপের নতুন সংস্করণ প্রকাশ”-এ APK-এর Drive লিংক দিলে এখানে সবার জন্য ডাউনলোড বাটন দেখাবে।</small></div></div>' : "";
  return '<div class="adl"><span class="adl-i"><i class="fa-brands fa-android"></i></span><div class="adl-t"><b>করযে হাসানাহ অ্যাপ</b><small>সর্বশেষ সংস্করণ ' + esc(A.name || "") + ' · অ্যান্ড্রয়েড ফোনের জন্য</small></div>' +
    '<a class="adl-b" href="' + esc(okUrl(driveDirect(A.url)) ? driveDirect(A.url) : "#") + '" download="KarzHasanah-' + esc(A.name || "latest") + '.apk" rel="noopener" target="_blank"><i class="fa-solid fa-download"></i> ডাউনলোড</a>' +
    '<details class="adl-h"><summary>কীভাবে ইনস্টল করবেন?</summary><ol><li>“ডাউনলোড” চাপুন — ফাইলটি (karz-hasanah-' + esc(A.name || "") + '.apk) ফোনে নামবে।</li><li>ডাউনলোড শেষে ফাইলটি খুলুন। “Install unknown apps / অজানা উৎস” অনুমতি চাইলে চালু করে দিন।</li><li>“Install” চাপুন। “Play Protect” সতর্কবার্তা এলে “More details → Install anyway” চাপুন।</li><li>অ্যাপ খুলে আপনার ইমেইল ও পাসওয়ার্ড দিয়ে লগইন করুন। আগের অ্যাপ থাকলে তার উপরেই বসবে, কোনো তথ্য মুছবে না।</li></ol></details></div>';
}


/* =====================================================================
   NEW SERVICES — যাকাত ক্যালকুলেটর · আল কুরআন · ব্যক্তিগত আয়-ব্যয় · অভিযোগ · মোবাইল টপআপ · দান ও সদকা
   ===================================================================== */
/* quiet listener: a collection that is not yet allowed by the rules must never show the red Firebase error banner */
function qlisten(key, q){
  S.qerr = S.qerr || {};
  S.unsub.push(q.onSnapshot(function(snap){ var a = []; snap.forEach(function(d){ if(!idOk(d.id)) return; var o = d.data(); o.id = d.id; a.push(o); }); S[key] = a; S.qerr[key] = 0; schedule(); },
    function(e){ console.warn(key, e); S[key] = S[key] || []; S.qerr[key] = (e && e.code) || "error"; schedule(); }));
}
function qerrNote(key){
  return S.qerr && S.qerr[key] ? '<div class="wr" style="margin-bottom:12px"><i class="fa-solid fa-circle-info"></i> ' + (S.role === "admin" ? 'এই অংশ চালু করতে Firebase → Firestore → Rules-এ সর্বশেষ <b>firestore.rules</b> Publish করুন।' : 'এই সেবাটি এখনো চালু হয়নি — কোষাধ্যক্ষ শিগগিরই চালু করবেন।') + '</div>' : '';
}
function accStart(){
  if(S.role !== "admin") return;
  S.unsub.push(col("memberEmails").onSnapshot(function(snap){ var a = []; snap.forEach(function(d){ a.push(d.id); }); S.accList = a; setTimeout(accSync, 1500); }, function(e){ console.warn("memberEmails", e); S.accList = null; }));
}
function accSync(){
  if(S.role !== "admin" || !S.started || !S.ready.members || S.errs.members || S.accBusy || !S.accList) return;
  var want = {}, have = {};
  S.members.forEach(function(m){ var e = lc(m.email); if(e && e.length <= 200 && e.indexOf("/") < 0 && e.indexOf("@") > 0) want[e] = 1; });
  S.accList.forEach(function(e){ have[e] = 1; });
  var add = Object.keys(want).filter(function(e){ return !have[e]; }), rem = Object.keys(have).filter(function(e){ return !want[e]; });
  if(!add.length && !rem.length){
    if(!S.accReady && S.members.length){ S.accBusy = 1; var r = col("settings").doc("access");
      r.get().then(function(d){ if(!d.exists){ AUD.off = true; return r.set({ready: true}).then(function(){ AUD.off = false; }, function(e){ AUD.off = false; throw e; }); } }).then(function(){ S.accReady = 1; }).catch(function(e){ console.warn("access", e); }).then(function(){ S.accBusy = 0; }); }
    return;
  }
  S.accBusy = 1; var b = db.batch();
  add.slice(0, 200).forEach(function(e){ b.set(col("memberEmails").doc(e), {on: true}); });
  rem.slice(0, 200).forEach(function(e){ b.delete(col("memberEmails").doc(e)); });
  b.commit().catch(function(e){ console.warn("memberEmails", e); }).then(function(){ S.accBusy = 0; });
}
function svcStart(){
  accStart();
  var uid = S.user.uid, em = lc(S.user.email);
  qlisten("pled", col("pledger").where("uid", "==", uid));
  ftStart();
  if(S.role === "admin"){ qlisten("cmp", col("complaints")); qlisten("svc", col("svcReq")); }
  else { qlisten("cmp", col("complaints").where("memberEmail", "==", em)); qlisten("svc", col("svcReq").where("memberEmail", "==", em)); }
}
function byCreated(a, b){ return ((b.createdAt && b.createdAt.seconds) || 9e9) - ((a.createdAt && a.createdAt.seconds) || 9e9); }
function copyText(t){
  try{ if(navigator.clipboard && navigator.clipboard.writeText){ return navigator.clipboard.writeText(t).then(function(){ toast("কপি হয়েছে।"); }, function(){ copyOld(t); }); } }catch(_){}
  copyOld(t);
}
function copyOld(t){ var a = document.createElement("textarea"); a.value = t; a.style.cssText = "position:fixed;opacity:0;top:0"; document.body.appendChild(a); a.select(); try{ document.execCommand("copy"); toast("কপি হয়েছে।"); }catch(_){ toast("কপি করা যায়নি।"); } a.remove(); }
ACT.cpy = function(D){ copyText(D.t || ""); };
function nIn(v){ var x = parseFloat(String(v == null ? "" : v).replace(/[০-৯]/g, function(c){ return "০১২৩৪৫৬৭৮৯".indexOf(c); }).replace(/,/g, "")); return isFinite(x) && x > 0 ? x : 0; }
function svcSetBtn(){ return S.role === "admin" ? '<button class="bt bt-ghost bt-sm" data-act="fSvcSet" type="button"><i class="fa-solid fa-sliders"></i> সেবা সেটিংস</button>' : ''; }

/* ---------- service settings (admin) — stored in settings/app ---------- */
DEF.goldVori = 0; DEF.silverVori = 0; DEF.priceDate = ""; DEF.topupOn = "on"; DEF.donateOn = "on"; DEF.topMax = 500; DEF.topMonth = 1000; DEF.svcKeep = 1000;
ACT.fSvcSet = function(){
  openM('<form data-form="svcSet">' + mHead("fa-solid fa-sliders", "সেবা সেটিংস", "যাকাতের জন্য সোনা-রুপার দাম · টপআপ ও দানের নিয়ম") + '<div class="frm">' +
    '<div class="f full"><b class="sv-h"><i class="fa-solid fa-coins"></i> আজকের বাজারদর (প্রতি ভরি) — বাজুস (BAJUS) নির্ধারিত দাম দেখে লিখুন</b></div>' +
    fx("goldVori", "২২ ক্যারেট সোনা (৳/ভরি)", SET("goldVori") || "", "number", 'min="0"') + fx("silverVori", "২২ ক্যারেট রুপা (৳/ভরি)", SET("silverVori") || "", "number", 'min="0"') +
    fx("priceDate", "দাম হালনাগাদের তারিখ", SET("priceDate") || today(), "date") +
    '<div class="f full"><b class="sv-h"><i class="fa-solid fa-mobile-retro"></i> মোবাইল টপআপ</b></div>' +
    fsel("topupOn", "টপআপ সেবা", '<option value="on"' + (SET("topupOn") === "on" ? ' selected="selected"' : '') + '>চালু</option><option value="off"' + (SET("topupOn") !== "on" ? ' selected="selected"' : '') + '>বন্ধ</option>') +
    fx("topMax", "এক অনুরোধে সর্বোচ্চ (৳)", SET("topMax"), "number", 'min="10"') + fx("topMonth", "মাসে সর্বোচ্চ (৳)", SET("topMonth"), "number", 'min="10"') +
    '<div class="f full"><b class="sv-h"><i class="fa-solid fa-hand-holding-heart"></i> দান ও সদকা</b></div>' +
    fsel("donateOn", "দান ও সদকা সেবা", '<option value="on"' + (SET("donateOn") === "on" ? ' selected="selected"' : '') + '>চালু</option><option value="off"' + (SET("donateOn") !== "on" ? ' selected="selected"' : '') + '>বন্ধ</option>') +
    fx("svcKeep", "করযগ্রহীতা / জামিনদারের ন্যূনতম রাখতে হবে (৳)", SET("svcKeep"), "number", 'min="0"', true) +
    '<div class="f full"><b class="sv-h"><i class="fa-solid fa-people-arrows"></i> ফান্ড ট্রান্সফার (সদস্য থেকে সদস্যে করয)</b></div>' +
    fsel("ftOn", "ফান্ড ট্রান্সফার সেবা", '<option value="on"' + (SET("ftOn") === "on" ? ' selected="selected"' : '') + '>চালু</option><option value="off"' + (SET("ftOn") !== "on" ? ' selected="selected"' : '') + '>বন্ধ</option>', "", true) +
    '</div>' + mFoot("সংরক্ষণ করুন", "bt-blue") + '</form>');
};
FORM.svcSet = function(f){
  var v = vals(f), d = {goldVori: Math.round(nIn(v.goldVori)), silverVori: Math.round(nIn(v.silverVori)), priceDate: v.priceDate || today(), topupOn: v.topupOn === "on" ? "on" : "off", donateOn: v.donateOn === "on" ? "on" : "off", ftOn: v.ftOn === "on" ? "on" : "off",
    topMax: Math.max(10, Math.round(nIn(v.topMax)) || 500), topMonth: Math.max(10, Math.round(nIn(v.topMonth)) || 1000), svcKeep: Math.round(nIn(v.svcKeep))};
  return col("settings").doc("app").set(d, {merge: true}).then(function(){ closeM(); toast("সেবা সেটিংস সংরক্ষিত হয়েছে।"); render(true); });
};

/* =================== ১) যাকাত ক্যালকুলেটর =================== */
var ZK_A = [["cash", "হাতে নগদ টাকা", "fa-solid fa-money-bill-wave"], ["bank", "ব্যাংক / বিকাশ / নগদ / সঞ্চয়পত্রে জমা", "fa-solid fa-building-columns"], ["kh", "করযে হাসানাহয় আমার সঞ্চয়", "fa-regular fa-heart"],
  ["trade", "ব্যবসার পণ্য (বর্তমান বিক্রয়মূল্য)", "fa-solid fa-store"], ["recv", "অন্যের কাছে পাওনা (ফেরত পাওয়ার আশা আছে)", "fa-solid fa-hand-holding-dollar"], ["invest", "শেয়ার / বিনিয়োগ / বিক্রির জন্য কেনা জমি", "fa-solid fa-chart-line"], ["other", "অন্যান্য যাকাতযোগ্য সম্পদ", "fa-solid fa-box-open"]];
var ZK_D = [["debt", "এখনই পরিশোধযোগ্য ঋণ / করযের বকেয়া"], ["bills", "বকেয়া বিল, বেতন, ভাড়া ইত্যাদি"]];
function zkSaved(){ try{ return JSON.parse(ls("kh-zk-" + (S.user && S.user.uid)) || "{}") || {}; }catch(_){ return {}; } }
VIEWS.zakat = function(){
  var sv = zkSaved(), m = S.me, C = m ? memberCalc(m.id) : null, gp = SET("goldVori"), spr = SET("silverVori");
  var val = function(k, d){ return sv[k] !== undefined && sv[k] !== "" ? sv[k] : (d || ""); };
  var inp = function(k, l, ic, d){ return '<label class="zk-f"><span><i class="' + ic + '"></i> ' + l + '</span><em>৳</em><input inputmode="decimal" min="0" name="' + k + '" placeholder="০" type="number" value="' + esc(val(k, d)) + '"/></label>'; };
  var h = '<div class="zk-hero"><div><span class="zk-ar" dir="rtl" lang="ar">خُذْ مِنْ أَمْوَالِهِمْ صَدَقَةً تُطَهِّرُهُمْ</span><b>যাকাত ক্যালকুলেটর</b><small>সম্পদ পবিত্র করুন — নিসাব, যাকাতযোগ্য সম্পদ ও প্রদেয় যাকাত এক নজরে</small></div><i class="fa-solid fa-scale-balanced"></i></div>';
  if(!gp || !spr) h += '<div class="wr" style="margin-bottom:12px"><i class="fa-solid fa-circle-info"></i> ' + (S.role === "admin" ? 'সোনা-রুপার আজকের দাম এখনো দেওয়া হয়নি — নিচের ঘরে লিখুন অথবা “সেবা সেটিংস”-এ সবার জন্য সংরক্ষণ করুন।' : 'সোনা-রুপার আজকের দাম নিচের ঘরে লিখে নিন (বাজুসের দাম দেখে)।') + '</div>';
  h += '<form class="zk" data-calc="zakat" data-form="zakat"><div class="zk-g">' +
    '<div class="pn zk-p"><div class="pn-h"><h3><i class="fa-solid fa-wallet"></i> আমার সম্পদ</h3>' + svcSetBtn() + '</div><div class="zk-b">' +
      ZK_A.map(function(a){ return inp(a[0], a[1], a[2], a[0] === "kh" && C ? Math.max(0, C.bal) : ""); }).join("") + '</div></div>' +
    '<div class="pn zk-p"><div class="pn-h"><h3><i class="fa-solid fa-ring"></i> সোনা ও রুপা</h3></div><div class="zk-b">' +
      '<div class="zk-2"><label class="zk-f"><span><i class="fa-solid fa-ring" style="color:#D6B36A"></i> সোনা (ভরি)</span><input inputmode="decimal" min="0" name="goldV" placeholder="০" step="0.01" type="number" value="' + esc(val("goldV")) + '"/></label>' +
      '<label class="zk-f"><span>ক্যারেট</span><select name="goldK">' + [["22", "২২ ক্যারেট"], ["21", "২১ ক্যারেট"], ["18", "১৮ ক্যারেট"], ["24", "২৪ ক্যারেট"]].map(function(k){ return '<option value="' + k[0] + '"' + (String(val("goldK", "22")) === k[0] ? ' selected="selected"' : '') + '>' + k[1] + '</option>'; }).join("") + '</select></label></div>' +
      '<label class="zk-f"><span>২২ ক্যারেট সোনার দাম (প্রতি ভরি)</span><em>৳</em><input inputmode="decimal" min="0" name="goldP" type="number" value="' + esc(val("goldP", gp || "")) + '"/></label>' +
      '<div class="zk-2"><label class="zk-f"><span><i class="fa-solid fa-circle" style="color:#94A3B8"></i> রুপা (ভরি)</span><input inputmode="decimal" min="0" name="silverV" placeholder="০" step="0.01" type="number" value="' + esc(val("silverV")) + '"/></label>' +
      '<label class="zk-f"><span>রুপার দাম (প্রতি ভরি)</span><em>৳</em><input inputmode="decimal" min="0" name="silverP" type="number" value="' + esc(val("silverP", spr || "")) + '"/></label></div>' +
      (SET("priceDate") && gp ? '<small class="mu">কোষাধ্যক্ষের দেওয়া দাম: ' + dLabel(SET("priceDate")) + ' তারিখের। আপনি চাইলে বদলে নিতে পারেন।</small>' : '') +
    '</div></div>' +
    '<div class="pn zk-p"><div class="pn-h"><h3><i class="fa-solid fa-file-invoice"></i> বাদ যাবে (দেনা)</h3></div><div class="zk-b">' +
      ZK_D.map(function(a){ return inp(a[0], a[1], "fa-solid fa-minus", a[0] === "debt" && C ? Math.max(0, Math.min(C.due, sum(C.running, function(l){ return Math.min(loanInfo(l).due, 12 * (loanInfo(l).inst || 0)); }))) : ""); }).join("") +
      '<small class="mu">শুধু এখন পরিশোধযোগ্য দেনা বাদ যাবে। দীর্ঘমেয়াদি ঋণের ক্ষেত্রে চলতি বছরের কিস্তি ধরুন।</small></div></div>' +
    '<div class="pn zk-res" id="zkRes"></div>' +
  '</div><div class="zk-act"><button class="bt bt-ghost" data-act="zkReset" type="button"><i class="fa-solid fa-rotate-left"></i> নতুন করে হিসাব</button><button class="bt bt-blue" type="submit"><i class="fa-regular fa-file-pdf"></i> হিসাব PDF / প্রিন্ট</button></div></form>' +
  '<div class="zk-note"><b><i class="fa-solid fa-book-open"></i> জেনে রাখুন</b><ul>' +
    '<li>নিসাব পরিমাণ সম্পদ এক চান্দ্র বছর (হিজরি বছর) মালিকানায় থাকলে তার ২.৫% যাকাত ফরজ হয়।</li>' +
    '<li>নিসাব: সোনা সাড়ে ৭ ভরি (৮৭.৪৮ গ্রাম) অথবা রুপা সাড়ে ৫২ ভরি (৬১২.৩৬ গ্রাম)। শুধু সোনা থাকলে সোনার নিসাব, আর নগদ টাকা বা একাধিক ধরনের সম্পদ থাকলে রুপার নিসাব ধরা হয় (হানাফি মাযহাব)।</li>' +
    '<li>বসবাসের বাড়ি, ব্যবহারের গাড়ি, আসবাব, পরিধেয় পোশাক ইত্যাদিতে যাকাত নেই।</li>' +
    '<li>যাকাতের খাত আটটি (সূরা তাওবা ৯:৬০) — “আল কুরআন” অংশে আয়াতটি পড়ুন।</li>' +
    '<li>এটি একটি সহায়ক হিসাব। নির্দিষ্ট মাসআলায় বিজ্ঞ আলেমের পরামর্শ নিন।</li></ul></div>';
  return h;
};
function zkCalc(f){
  var E = f.elements, g = function(n){ return E[n] ? nIn(E[n].value) : 0; };
  var gk = +(E.goldK && E.goldK.value) || 22, gp = g("goldP"), sp = g("silverP"), gv = g("goldV"), sv = g("silverV");
  var goldVal = gv * gp * gk / 22, silverVal = sv * sp, A = {gold: goldVal, silver: silverVal}, assets = goldVal + silverVal;
  ZK_A.forEach(function(a){ A[a[0]] = g(a[0]); assets += A[a[0]]; });
  var debts = g("debt") + g("bills"), net = Math.max(0, assets - debts);
  var onlyGold = gv > 0 && !sv && ZK_A.every(function(a){ return !A[a[0]]; });
  var nisab = onlyGold ? 7.5 * gp : 52.5 * sp, nisabT = onlyGold ? "সোনার নিসাব (সাড়ে ৭ ভরি)" : "রুপার নিসাব (সাড়ে ৫২ ভরি)";
  var ok = onlyGold ? (gv * gk / 22 >= 7.5) : (sp > 0 && net >= nisab);
  return {A: A, assets: assets, debts: debts, net: net, nisab: nisab, nisabT: nisabT, onlyGold: onlyGold, need: !onlyGold && !sp, ok: ok, zakat: ok ? Math.ceil(net * 0.025) : 0, gv: gv, sv: sv, gk: gk, gp: gp, sp: sp};
}
CALC.zakat = function(f){
  if(!f) return; var R = zkCalc(f), o = {}, box = $("zkRes"); if(!box) return;
  Array.prototype.forEach.call(f.elements, function(e){ if(e.name) o[e.name] = e.value; }); ls("kh-zk-" + (S.user && S.user.uid), JSON.stringify(o));
  box.innerHTML = '<div class="zk-r1"><small>প্রদেয় যাকাত (২.৫%)</small><b>' + tk(R.zakat) + '</b><span class="zk-st ' + (R.ok ? 'ok' : (R.need ? 'q' : 'no')) + '">' +
      (R.need ? '<i class="fa-solid fa-circle-info"></i> নিসাব যাচাইয়ের জন্য রুপার দাম লিখুন' : R.ok ? '<i class="fa-solid fa-circle-check"></i> নিসাব পূর্ণ — যাকাত ফরজ' : '<i class="fa-regular fa-circle"></i> নিসাব পূর্ণ হয়নি — যাকাত ফরজ নয়') + '</span></div>' +
    '<div class="zk-rows">' +
      '<div><span>মোট যাকাতযোগ্য সম্পদ</span><b>' + tk(R.assets) + '</b></div>' +
      '<div><span>সোনার মূল্য' + (R.gv ? ' (' + bnd(R.gv) + ' ভরি, ' + bnd(R.gk) + 'K)' : '') + '</span><b>' + tk(R.A.gold) + '</b></div>' +
      '<div><span>রুপার মূল্য' + (R.sv ? ' (' + bnd(R.sv) + ' ভরি)' : '') + '</span><b>' + tk(R.A.silver) + '</b></div>' +
      '<div><span>বাদ: দেনা</span><b class="r">− ' + tk(R.debts) + '</b></div>' +
      '<div class="zk-net"><span>নিট সম্পদ</span><b>' + tk(R.net) + '</b></div>' +
      '<div><span>' + R.nisabT + '</span><b>' + (R.nisab ? tk(R.nisab) : '—') + '</b></div>' +
    '</div>' + (R.ok ? '<div class="zk-tip"><i class="fa-solid fa-hand-holding-heart"></i> যাকাত দেওয়ার খাত: ফকির, মিসকিন, ঋণগ্রস্ত, মুসাফির ইত্যাদি (৯:৬০)। নিকটাত্মীয় গরিবকে দিলে দ্বিগুণ সওয়াব — আত্মীয়তা ও সদকা।</div>' : '');
};
ACT.zkReset = function(){ if(!confirm("সব ঘর খালি করে নতুন করে হিসাব করবেন?")) return; ls("kh-zk-" + (S.user && S.user.uid), "{}"); S.dirty = false; render(true); };
FORM.zakat = function(f){
  var R = zkCalc(f), m = S.me, nmv = m ? m.name + " (" + (m.memberId || "") + ")" : myName();
  var rows = [["হাতে নগদ টাকা", R.A.cash], ["ব্যাংক / মোবাইল ব্যাংকিং / সঞ্চয়পত্র", R.A.bank], ["করযে হাসানাহয় সঞ্চয়", R.A.kh], ["সোনা" + (R.gv ? " — " + bnd(R.gv) + " ভরি (" + bnd(R.gk) + " ক্যারেট)" : ""), R.A.gold], ["রুপা" + (R.sv ? " — " + bnd(R.sv) + " ভরি" : ""), R.A.silver],
    ["ব্যবসার পণ্য", R.A.trade], ["পাওনা টাকা", R.A.recv], ["শেয়ার / বিনিয়োগ", R.A.invest], ["অন্যান্য সম্পদ", R.A.other]];
  printDoc("যাকাতের হিসাব", '<div class="doc">' + docHead("") + '<div class="tt">যাকাতের হিসাব</div>' +
    kvRows([["নাম", esc(nmv)], ["হিসাবের তারিখ", dLabel(today()) + (hijri(today()) ? " · " + hijri(today()) : "")], ["সোনার দাম (২২K/ভরি)", R.gp ? tk(R.gp) : "—"], ["রুপার দাম (ভরি)", R.sp ? tk(R.sp) : "—"]]) +
    '<h3>যাকাতযোগ্য সম্পদ</h3><table class="tb"><tr><th>বিবরণ</th><th class="r">মূল্য</th></tr>' + rows.map(function(r){ return '<tr><td>' + r[0] + '</td><td class="r">' + tk(r[1]) + '</td></tr>'; }).join("") +
    '<tr class="tot"><td>মোট সম্পদ</td><td class="r">' + tk(R.assets) + '</td></tr><tr><td>বাদ: দেনা</td><td class="r">− ' + tk(R.debts) + '</td></tr><tr class="tot"><td>নিট যাকাতযোগ্য সম্পদ</td><td class="r">' + tk(R.net) + '</td></tr></table>' +
    '<div class="sum"><div><small>' + R.nisabT + '</small><b>' + (R.nisab ? tk(R.nisab) : "—") + '</b></div><div><small>ফলাফল</small><b>' + (R.ok ? "নিসাব পূর্ণ — যাকাত ফরজ" : "নিসাব পূর্ণ হয়নি") + '</b></div></div>' +
    '<div class="big"><span>প্রদেয় যাকাত (২.৫%)</span><b>' + tk(R.zakat) + '</b></div>' +
    '<p style="font-size:12px;color:#5f5b7d">এটি একটি সহায়ক হিসাব — নির্দিষ্ট মাসআলায় বিজ্ঞ আলেমের পরামর্শ নিন। “তাদের সম্পদ থেকে সদকা (যাকাত) গ্রহণ করুন, যা দ্বারা আপনি তাদের পবিত্র ও পরিশুদ্ধ করবেন।” — সূরা তাওবা ৯:১০৩</p>' + foot() + '</div>');
  pdfHint();
};

/* =================== ২) আল কুরআন — করযে হাসানাহ সংক্রান্ত আয়াত =================== */
var QR_SN = {2: "আল-বাকারাহ", 3: "আলে ইমরান", 4: "আন-নিসা", 5: "আল-মায়িদাহ", 9: "আত-তাওবাহ", 30: "আর-রূম", 57: "আল-হাদীদ", 64: "আত-তাগাবুন", 73: "আল-মুযযাম্মিল", 76: "আল-ইনসান"};
var QR_G = [
  {k: "qard", t: "করযে হাসানাহ — আল্লাহকে উত্তম ঋণ", i: "fa-solid fa-hand-holding-heart", a: [["2:245", "কে আছে যে আল্লাহকে উত্তম ঋণ দেবে?"], ["57:11", "উত্তম ঋণের বহুগুণ প্রতিদান ও সম্মানজনক পুরস্কার"], ["57:18", "দানশীল নারী-পুরুষ যারা উত্তম ঋণ দেয়"], ["64:17", "উত্তম ঋণে দ্বিগুণ প্রতিদান ও ক্ষমা"], ["5:12", "অঙ্গীকারের অংশ: আল্লাহকে উত্তম ঋণ দেওয়া"], ["73:20", "সালাত, যাকাত ও উত্তম ঋণের নির্দেশ"]]},
  {k: "debt", t: "ঋণ লেনদেনের নীতিমালা", i: "fa-solid fa-file-signature", a: [["2:282", "ঋণ লিখে রাখা ও সাক্ষী রাখার বিধান"], ["2:283", "বন্ধক ও আমানত রক্ষা"], ["2:280", "অভাবী ঋণগ্রহীতাকে সময় দেওয়া"], ["4:58", "আমানত তার প্রাপকের কাছে পৌঁছে দেওয়া"]]},
  {k: "riba", t: "সুদ নিষিদ্ধ", i: "fa-solid fa-ban", a: [["2:275", "আল্লাহ ব্যবসা হালাল ও সুদ হারাম করেছেন"], ["2:276", "আল্লাহ সুদ নিশ্চিহ্ন করেন, সদকা বাড়িয়ে দেন"], ["2:278", "সুদের বকেয়া ছেড়ে দাও"], ["2:279", "সুদ না ছাড়লে আল্লাহ ও রাসূলের সাথে যুদ্ধ"], ["3:130", "চক্রবৃদ্ধি হারে সুদ খেয়ো না"], ["30:39", "সুদ নয়, যাকাতেই প্রকৃত বৃদ্ধি"]]},
  {k: "sadaqa", t: "দান, সদকা ও সহযোগিতা", i: "fa-solid fa-seedling", a: [["2:261", "এক বীজে সাতশো দানা — দানের দৃষ্টান্ত"], ["2:262", "দানের পর খোঁটা না দেওয়া"], ["2:263", "উত্তম কথা ও ক্ষমা খোঁটাযুক্ত দানের চেয়ে ভালো"], ["2:264", "খোঁটা ও কষ্ট দিয়ে দান নষ্ট কোরো না"], ["2:271", "গোপনে দান করা উত্তম"], ["2:274", "দিনে-রাতে, গোপনে-প্রকাশ্যে দান"], ["2:177", "প্রকৃত সৎকর্ম কী"], ["5:2", "সৎকাজে পরস্পরকে সাহায্য করো"], ["76:8", "অভাবী, এতিম ও বন্দীকে আহার দান"], ["76:9", "শুধু আল্লাহর সন্তুষ্টির জন্য দান"]]},
  {k: "zakat", t: "যাকাত", i: "fa-solid fa-scale-balanced", a: [["9:60", "যাকাতের আটটি খাত (ঋণগ্রস্তও অন্তর্ভুক্ত)"], ["9:103", "যাকাত সম্পদকে পবিত্র করে"]]}
];
var QR_AY = {"2:245": {"ar": "مَّن ذَا ٱلَّذِي يُقۡرِضُ ٱللَّهَ قَرۡضًا حَسَنٗا فَيُضَٰعِفَهُۥ لَهُۥٓ أَضۡعَافٗا كَثِيرَةٗۚ وَٱللَّهُ يَقۡبِضُ وَيَبۡصُۜطُ وَإِلَيۡهِ تُرۡجَعُونَ", "bn": "এমন কে আছে যে, আল্লাহকে করজ দেবে, উত্তম করজ; অতঃপর আল্লাহ তাকে দ্বিগুণ-বহুগুণ বৃদ্ধি করে দিবেন। আল্লাহই সংকোচিত করেন এবং তিনিই প্রশস্ততা দান করেন এবং তাঁরই নিকট তোমরা সবাই ফিরে যাবে।"}, "5:12": {"ar": "۞وَلَقَدۡ أَخَذَ ٱللَّهُ مِيثَٰقَ بَنِيٓ إِسۡرَـٰٓءِيلَ وَبَعَثۡنَا مِنۡهُمُ ٱثۡنَيۡ عَشَرَ نَقِيبٗاۖ وَقَالَ ٱللَّهُ إِنِّي مَعَكُمۡۖ لَئِنۡ أَقَمۡتُمُ ٱلصَّلَوٰةَ وَءَاتَيۡتُمُ ٱلزَّكَوٰةَ وَءَامَنتُم بِرُسُلِي وَعَزَّرۡتُمُوهُمۡ وَأَقۡرَضۡتُمُ ٱللَّهَ قَرۡضًا حَسَنٗا لَّأُكَفِّرَنَّ عَنكُمۡ سَيِّـَٔاتِكُمۡ وَلَأُدۡخِلَنَّكُمۡ جَنَّـٰتٖ تَجۡرِي مِن تَحۡتِهَا ٱلۡأَنۡهَٰرُۚ فَمَن كَفَرَ بَعۡدَ ذَٰلِكَ مِنكُمۡ فَقَدۡ ضَلَّ سَوَآءَ ٱلسَّبِيلِ", "bn": "আল্লাহ বনী-ইসরাঈলের কাছ থেকে অঙ্গীকার নিয়েছিলেন এবং আমি তাদের মধ্য থেকে বার জন সর্দার নিযুক্ত করেছিলাম। আল্লাহ বলে দিলেনঃ আমি তোমাদের সঙ্গে আছি। যদি তোমরা নামায প্রতিষ্ঠিত কর, যাকাত দিতে থাক, আমার পয়গম্বরদের প্রতি বিশ্বাস রাখ, তাঁদের সাহায্য কর এবং আল্লাহকে উত্তম পন্থায় ঋন দিতে থাক, তবে আমি অবশ্যই তোমাদের গোনাহ দুর করে দিব এবং অবশ্যই তোমাদেরকে উদ্যান সমূহে প্রবিষ্ট করব, যেগুলোর তলদেশ দিয়ে নিঝরিনীসমূহ প্রবাহিত হয়। অতঃপর তোমাদের মধ্য থেকে যে ব্যক্তি এরপরও কাফের হয়, সে নিশ্চিতই সরল পথ থেকে বিচ্যুত হয়ে পড়ে।"}, "57:11": {"ar": "مَّن ذَا ٱلَّذِي يُقۡرِضُ ٱللَّهَ قَرۡضًا حَسَنٗا فَيُضَٰعِفَهُۥ لَهُۥ وَلَهُۥٓ أَجۡرٞ كَرِيمٞ", "bn": "কে সেই ব্যক্তি, যে আল্লাহকে উত্তম ধার দিবে, এরপর তিনি তার জন্যে তা বহুগুণে বৃদ্ধি করবেন এবং তার জন্যে রয়েছে সম্মানিত পুরস্কার।"}, "57:18": {"ar": "إِنَّ ٱلۡمُصَّدِّقِينَ وَٱلۡمُصَّدِّقَٰتِ وَأَقۡرَضُواْ ٱللَّهَ قَرۡضًا حَسَنٗا يُضَٰعَفُ لَهُمۡ وَلَهُمۡ أَجۡرٞ كَرِيمٞ", "bn": "নিশ্চয় দানশীল ব্যক্তি ও দানশীলা নারী, যারা আল্লাহকে উত্তমরূপে ধার দেয়, তাদেরকে দেয়া হবে বহুগুণ এবং তাদের জন্যে রয়েছে সম্মানজনক পুরস্কার।"}, "64:17": {"ar": "إِن تُقۡرِضُواْ ٱللَّهَ قَرۡضًا حَسَنٗا يُضَٰعِفۡهُ لَكُمۡ وَيَغۡفِرۡ لَكُمۡۚ وَٱللَّهُ شَكُورٌ حَلِيمٌ", "bn": "যদি তোমরা আল্লাহকে উত্তম ঋণ দান কর, তিনি তোমাদের জন্যে তা দ্বিগুণ করে দেবেন এবং তোমাদেরকে ক্ষমা করবেন। আল্লাহ গুণগ্রাহী, সহনশীল।"}, "73:20": {"ar": "۞إِنَّ رَبَّكَ يَعۡلَمُ أَنَّكَ تَقُومُ أَدۡنَىٰ مِن ثُلُثَيِ ٱلَّيۡلِ وَنِصۡفَهُۥ وَثُلُثَهُۥ وَطَآئِفَةٞ مِّنَ ٱلَّذِينَ مَعَكَۚ وَٱللَّهُ يُقَدِّرُ ٱلَّيۡلَ وَٱلنَّهَارَۚ عَلِمَ أَن لَّن تُحۡصُوهُ فَتَابَ عَلَيۡكُمۡۖ فَٱقۡرَءُواْ مَا تَيَسَّرَ مِنَ ٱلۡقُرۡءَانِۚ عَلِمَ أَن سَيَكُونُ مِنكُم مَّرۡضَىٰ وَءَاخَرُونَ يَضۡرِبُونَ فِي ٱلۡأَرۡضِ يَبۡتَغُونَ مِن فَضۡلِ ٱللَّهِ وَءَاخَرُونَ يُقَٰتِلُونَ فِي سَبِيلِ ٱللَّهِۖ فَٱقۡرَءُواْ مَا تَيَسَّرَ مِنۡهُۚ وَأَقِيمُواْ ٱلصَّلَوٰةَ وَءَاتُواْ ٱلزَّكَوٰةَ وَأَقۡرِضُواْ ٱللَّهَ قَرۡضًا حَسَنٗاۚ وَمَا تُقَدِّمُواْ لِأَنفُسِكُم مِّنۡ خَيۡرٖ تَجِدُوهُ عِندَ ٱللَّهِ هُوَ خَيۡرٗا وَأَعۡظَمَ أَجۡرٗاۚ وَٱسۡتَغۡفِرُواْ ٱللَّهَۖ إِنَّ ٱللَّهَ غَفُورٞ رَّحِيمُۢ", "bn": "আপনার পালনকর্তা জানেন, আপনি এবাদতের জন্যে দন্ডায়মান হন রাত্রির প্রায় দু’তৃতীয়াংশ, অর্ধাংশ ও তৃতীয়াংশ এবং আপনার সঙ্গীদের একটি দলও দন্ডায়মান হয়। আল্লাহ দিবা ও রাত্রি পরিমাপ করেন। তিনি জানেন, তোমরা এর পূর্ণ হিসাব রাখতে পার না। অতএব তিনি তোমাদের প্রতি ক্ষমা পরায়ন হয়েছেন। কাজেই কোরআনের যতটুকু তোমাদের জন্যে সহজ, ততটুকু আবৃত্তি কর। তিনি জানেন তোমাদের মধ্যে কেউ কেউ অসুস্থ হবে, কেউ কেউ আল্লাহর অনুগ্রহ সন্ধানে দেশে-বিদেশে যাবে এবং কেউ কেউ আল্লাহর পথে জেহাদে লিপ্ত হবে। কাজেই কোরআনের যতটুকু তোমাদের জন্যে সহজ ততটুকু আবৃত্তি কর। তোমরা নামায কায়েম কর, যাকাত দাও এবং আল্লাহকে উত্তম ঋণ দাও। তোমরা নিজেদের জন্যে যা কিছু অগ্রে পাঠাবে, তা আল্লাহর কাছে উত্তম আকারে এবং পুরস্কার হিসেবে বর্ধিতরূপে পাবে। তোমরা আল্লাহর কাছে ক্ষমাপ্রার্থনা কর। নিশ্চয় আল্লাহ ক্ষমাশীল, দয়ালু।"}, "2:280": {"ar": "وَإِن كَانَ ذُو عُسۡرَةٖ فَنَظِرَةٌ إِلَىٰ مَيۡسَرَةٖۚ وَأَن تَصَدَّقُواْ خَيۡرٞ لَّكُمۡ إِن كُنتُمۡ تَعۡلَمُونَ", "bn": "যদি খাতক অভাবগ্রস্থ হয়, তবে তাকে সচ্ছলতা আসা পর্যন্ত সময় দেয়া উচিত। আর যদি ক্ষমা করে দাও, তবে তা খুবই উত্তম যদি তোমরা উপলব্ধি কর।"}, "2:282": {"ar": "يَـٰٓأَيُّهَا ٱلَّذِينَ ءَامَنُوٓاْ إِذَا تَدَايَنتُم بِدَيۡنٍ إِلَىٰٓ أَجَلٖ مُّسَمّٗى فَٱكۡتُبُوهُۚ وَلۡيَكۡتُب بَّيۡنَكُمۡ كَاتِبُۢ بِٱلۡعَدۡلِۚ وَلَا يَأۡبَ كَاتِبٌ أَن يَكۡتُبَ كَمَا عَلَّمَهُ ٱللَّهُۚ فَلۡيَكۡتُبۡ وَلۡيُمۡلِلِ ٱلَّذِي عَلَيۡهِ ٱلۡحَقُّ وَلۡيَتَّقِ ٱللَّهَ رَبَّهُۥ وَلَا يَبۡخَسۡ مِنۡهُ شَيۡـٔٗاۚ فَإِن كَانَ ٱلَّذِي عَلَيۡهِ ٱلۡحَقُّ سَفِيهًا أَوۡ ضَعِيفًا أَوۡ لَا يَسۡتَطِيعُ أَن يُمِلَّ هُوَ فَلۡيُمۡلِلۡ وَلِيُّهُۥ بِٱلۡعَدۡلِۚ وَٱسۡتَشۡهِدُواْ شَهِيدَيۡنِ مِن رِّجَالِكُمۡۖ فَإِن لَّمۡ يَكُونَا رَجُلَيۡنِ فَرَجُلٞ وَٱمۡرَأَتَانِ مِمَّن تَرۡضَوۡنَ مِنَ ٱلشُّهَدَآءِ أَن تَضِلَّ إِحۡدَىٰهُمَا فَتُذَكِّرَ إِحۡدَىٰهُمَا ٱلۡأُخۡرَىٰۚ وَلَا يَأۡبَ ٱلشُّهَدَآءُ إِذَا مَا دُعُواْۚ وَلَا تَسۡـَٔمُوٓاْ أَن تَكۡتُبُوهُ صَغِيرًا أَوۡ كَبِيرًا إِلَىٰٓ أَجَلِهِۦۚ ذَٰلِكُمۡ أَقۡسَطُ عِندَ ٱللَّهِ وَأَقۡوَمُ لِلشَّهَٰدَةِ وَأَدۡنَىٰٓ أَلَّا تَرۡتَابُوٓاْ إِلَّآ أَن تَكُونَ تِجَٰرَةً حَاضِرَةٗ تُدِيرُونَهَا بَيۡنَكُمۡ فَلَيۡسَ عَلَيۡكُمۡ جُنَاحٌ أَلَّا تَكۡتُبُوهَاۗ وَأَشۡهِدُوٓاْ إِذَا تَبَايَعۡتُمۡۚ وَلَا يُضَآرَّ كَاتِبٞ وَلَا شَهِيدٞۚ وَإِن تَفۡعَلُواْ فَإِنَّهُۥ فُسُوقُۢ بِكُمۡۗ وَٱتَّقُواْ ٱللَّهَۖ وَيُعَلِّمُكُمُ ٱللَّهُۗ وَٱللَّهُ بِكُلِّ شَيۡءٍ عَلِيمٞ", "bn": "হে মুমিনগণ! যখন তোমরা কোন নির্দিষ্ট সময়ের জন্যে ঋনের আদান-প্রদান কর, তখন তা লিপিবদ্ধ করে নাও এবং তোমাদের মধ্যে কোন লেখক ন্যায়সঙ্গতভাবে তা লিখে দেবে; লেখক লিখতে অস্বীকার করবে না। আল্লাহ তাকে যেমন শিক্ষা দিয়েছেন, তার উচিত তা লিখে দেয়া। এবং ঋন গ্রহীতা যেন লেখার বিষয় বলে দেয় এবং সে যেন স্বীয় পালনকর্তা আল্লাহকে ভয় করে এবং লেখার মধ্যে বিন্দুমাত্রও বেশ কম না করে। অতঃপর ঋণগ্রহীতা যদি নির্বোধ হয় কিংবা দূর্বল হয় অথবা নিজে লেখার বিষয়বস্তু বলে দিতে অক্ষম হয়, তবে তার অভিভাবক ন্যায়সঙ্গতভাবে লিখাবে। দুজন সাক্ষী কর, তোমাদের পুরুষদের মধ্যে থেকে। যদি দুজন পুরুষ না হয়, তবে একজন পুরুষ ও দুজন মহিলা। ঐ সাক্ষীদের মধ্য থেকে যাদেরকে তোমরা পছন্দ কর যাতে একজন যদি ভুলে যায়, তবে একজন অন্যজনকে স্মরণ করিয়ে দেয়। যখন ডাকা হয়, তখন সাক্ষীদের অস্বীকার করা উচিত নয়। তোমরা এটা লিখতে অলসতা করোনা, তা ছোট হোক কিংবা বড়, নির্দিষ্ট সময় পর্যন্ত। এ লিপিবদ্ধ করণ আল্লাহর কাছে সুবিচারকে অধিক কায়েম রাখে, সাক্ষ্যকে অধিক সুসংহত রাখে এবং তোমাদের সন্দেহে পতিত না হওয়ার পক্ষে অধিক উপযুক্ত। কিন্তু যদি কারবার নগদ হয়, পরস্পর হাতে হাতে আদান-প্রদান কর, তবে তা না লিখলে তোমাদের প্রতি কোন অভিযোগ নেই। তোমরা ক্রয়-বিক্রয়ের সময় সাক্ষী রাখ। কোন লেখক ও সাক্ষীকে ক্ষতিগ্রস্ত করো না। যদি তোমরা এরূপ কর, তবে তা তোমাদের পক্ষে পাপের বিষয়। আল্লাহকে ভয় কর তিনি তোমাদেরকে শিক্ষা দেন। আল্লাহ সব কিছু জানেন।"}, "2:283": {"ar": "۞وَإِن كُنتُمۡ عَلَىٰ سَفَرٖ وَلَمۡ تَجِدُواْ كَاتِبٗا فَرِهَٰنٞ مَّقۡبُوضَةٞۖ فَإِنۡ أَمِنَ بَعۡضُكُم بَعۡضٗا فَلۡيُؤَدِّ ٱلَّذِي ٱؤۡتُمِنَ أَمَٰنَتَهُۥ وَلۡيَتَّقِ ٱللَّهَ رَبَّهُۥۗ وَلَا تَكۡتُمُواْ ٱلشَّهَٰدَةَۚ وَمَن يَكۡتُمۡهَا فَإِنَّهُۥٓ ءَاثِمٞ قَلۡبُهُۥۗ وَٱللَّهُ بِمَا تَعۡمَلُونَ عَلِيمٞ", "bn": "আর তোমরা যদি প্রবাসে থাক এবং কোন লেখক না পাও তবে বন্ধকী বন্তু হস্তগত রাখা উচিত। যদি একে অন্যকে বিশ্বাস করে, তবে যাকে বিশ্বাস করা হয়, তার উচিত অন্যের প্রাপ্য পরিশোধ করা এবং স্বীয় পালনকর্তা আল্লাহকে ভয় কর! তোমরা সাক্ষ্য গোপন করো না। যে কেউ তা গোপন করবে, তার অন্তর পাপপূর্ণ হবে। তোমরা যা করা, আল্লাহ সে সম্পর্কে খুব জ্ঞাত।"}, "2:275": {"ar": "ٱلَّذِينَ يَأۡكُلُونَ ٱلرِّبَوٰاْ لَا يَقُومُونَ إِلَّا كَمَا يَقُومُ ٱلَّذِي يَتَخَبَّطُهُ ٱلشَّيۡطَٰنُ مِنَ ٱلۡمَسِّۚ ذَٰلِكَ بِأَنَّهُمۡ قَالُوٓاْ إِنَّمَا ٱلۡبَيۡعُ مِثۡلُ ٱلرِّبَوٰاْۗ وَأَحَلَّ ٱللَّهُ ٱلۡبَيۡعَ وَحَرَّمَ ٱلرِّبَوٰاْۚ فَمَن جَآءَهُۥ مَوۡعِظَةٞ مِّن رَّبِّهِۦ فَٱنتَهَىٰ فَلَهُۥ مَا سَلَفَ وَأَمۡرُهُۥٓ إِلَى ٱللَّهِۖ وَمَنۡ عَادَ فَأُوْلَـٰٓئِكَ أَصۡحَٰبُ ٱلنَّارِۖ هُمۡ فِيهَا خَٰلِدُونَ", "bn": "যারা সুদ খায়, তারা কিয়ামতে দন্ডায়মান হবে, যেভাবে দন্ডায়মান হয় ঐ ব্যক্তি, যাকে শয়তান আসর করে মোহাবিষ্ট করে দেয়। তাদের এ অবস্থার কারণ এই যে, তারা বলেছেঃ ক্রয়-বিক্রয় ও তো সুদ নেয়ারই মত! অথচ আল্লা’হ তা’আলা ক্রয়-বিক্রয় বৈধ করেছেন এবং সুদ হারাম করেছেন। অতঃপর যার কাছে তার পালনকর্তার পক্ষ থেকে উপদেশ এসেছে এবং সে বিরত হয়েছে, পূর্বে যা হয়ে গেছে, তা তার। তার ব্যাপার আল্লাহর উপর নির্ভরশীল। আর যারা পুনরায় সুদ নেয়, তারাই দোযখে যাবে। তারা সেখানে চিরকাল অবস্থান করবে।"}, "2:276": {"ar": "يَمۡحَقُ ٱللَّهُ ٱلرِّبَوٰاْ وَيُرۡبِي ٱلصَّدَقَٰتِۗ وَٱللَّهُ لَا يُحِبُّ كُلَّ كَفَّارٍ أَثِيمٍ", "bn": "আল্লাহ তা’আলা সুদকে নিশ্চিহ্ন করেন এবং দান খয়রাতকে বর্ধিত করেন। আল্লাহ পছন্দ করেন না কোন অবিশ্বাসী পাপীকে।"}, "2:278": {"ar": "يَـٰٓأَيُّهَا ٱلَّذِينَ ءَامَنُواْ ٱتَّقُواْ ٱللَّهَ وَذَرُواْ مَا بَقِيَ مِنَ ٱلرِّبَوٰٓاْ إِن كُنتُم مُّؤۡمِنِينَ", "bn": "হে ঈমানদারগণ, তোমরা আল্লাহকে ভয় কর এবং সুদের যে সমস্ত বকেয়া আছে, তা পরিত্যাগ কর, যদি তোমরা ঈমানদার হয়ে থাক।"}, "2:279": {"ar": "فَإِن لَّمۡ تَفۡعَلُواْ فَأۡذَنُواْ بِحَرۡبٖ مِّنَ ٱللَّهِ وَرَسُولِهِۦۖ وَإِن تُبۡتُمۡ فَلَكُمۡ رُءُوسُ أَمۡوَٰلِكُمۡ لَا تَظۡلِمُونَ وَلَا تُظۡلَمُونَ", "bn": "অতঃপর যদি তোমরা পরিত্যাগ না কর, তবে আল্লাহ ও তাঁর রসূলের সাথে যুদ্ধ করতে প্রস্তুত হয়ে যাও। কিন্তু যদি তোমরা তওবা কর, তবে তোমরা নিজের মূলধন পেয়ে যাবে। তোমরা কারও প্রতি অত্যাচার করো না এবং কেউ তোমাদের প্রতি অত্যাচার করবে না।"}, "3:130": {"ar": "يَـٰٓأَيُّهَا ٱلَّذِينَ ءَامَنُواْ لَا تَأۡكُلُواْ ٱلرِّبَوٰٓاْ أَضۡعَٰفٗا مُّضَٰعَفَةٗۖ وَٱتَّقُواْ ٱللَّهَ لَعَلَّكُمۡ تُفۡلِحُونَ", "bn": "হে ঈমানদারগণ! তোমরা চক্রবৃদ্ধি হারে সুদ খেয়ো না। আর আল্লাহকে ভয় করতে থাক, যাতে তোমরা কল্যাণ অর্জন করতে পারো।"}, "30:39": {"ar": "وَمَآ ءَاتَيۡتُم مِّن رِّبٗا لِّيَرۡبُوَاْ فِيٓ أَمۡوَٰلِ ٱلنَّاسِ فَلَا يَرۡبُواْ عِندَ ٱللَّهِۖ وَمَآ ءَاتَيۡتُم مِّن زَكَوٰةٖ تُرِيدُونَ وَجۡهَ ٱللَّهِ فَأُوْلَـٰٓئِكَ هُمُ ٱلۡمُضۡعِفُونَ", "bn": "মানুষের ধন-সম্পদে তোমাদের ধন-সম্পদ বৃদ্ধি পাবে, এই আশায় তোমরা সুদে যা কিছু দাও, আল্লাহর কাছে তা বৃদ্ধি পায় না। পক্ষান্তরে, আল্লাহর সন্তুষ্টি লাভের আশায় পবিত্র অন্তরে যারা দিয়ে থাকে, অতএব, তারাই দ্বিগুণ লাভ করে।"}, "2:261": {"ar": "مَّثَلُ ٱلَّذِينَ يُنفِقُونَ أَمۡوَٰلَهُمۡ فِي سَبِيلِ ٱللَّهِ كَمَثَلِ حَبَّةٍ أَنۢبَتَتۡ سَبۡعَ سَنَابِلَ فِي كُلِّ سُنۢبُلَةٖ مِّاْئَةُ حَبَّةٖۗ وَٱللَّهُ يُضَٰعِفُ لِمَن يَشَآءُۚ وَٱللَّهُ وَٰسِعٌ عَلِيمٌ", "bn": "যারা আল্লাহর রাস্তায় স্বীয় ধন সম্পদ ব্যয় করে, তাদের উদাহরণ একটি বীজের মত, যা থেকে সাতটি শীষ জন্মায়। প্রত্যেকটি শীষে একশ করে দানা থাকে। আল্লাহ অতি দানশীল, সর্বজ্ঞ।"}, "2:262": {"ar": "ٱلَّذِينَ يُنفِقُونَ أَمۡوَٰلَهُمۡ فِي سَبِيلِ ٱللَّهِ ثُمَّ لَا يُتۡبِعُونَ مَآ أَنفَقُواْ مَنّٗا وَلَآ أَذٗى لَّهُمۡ أَجۡرُهُمۡ عِندَ رَبِّهِمۡ وَلَا خَوۡفٌ عَلَيۡهِمۡ وَلَا هُمۡ يَحۡزَنُونَ", "bn": "যারা স্বীয় ধন সম্পদ আল্লাহর রাস্তায় ব্যয় করে, এরপর ব্যয় করার পর সে অনুগ্রহের কথা প্রকাশ করে না এবং কষ্টও দেয় না, তাদেরই জন্যে তাদের পালনকর্তার কাছে রয়েছে পুরস্কার এবং তাদের কোন আশংকা নেই, তারা চিন্তিতও হবে না।"}, "2:263": {"ar": "۞قَوۡلٞ مَّعۡرُوفٞ وَمَغۡفِرَةٌ خَيۡرٞ مِّن صَدَقَةٖ يَتۡبَعُهَآ أَذٗىۗ وَٱللَّهُ غَنِيٌّ حَلِيمٞ", "bn": "নম্র কথা বলে দেয়া এবং ক্ষমা প্রদর্শন করা ঐ দান খয়রাত অপেক্ষা উত্তম, যার পরে কষ্ট দেয়া হয়। আল্লাহ তা’আলা সম্পদশালী, সহিঞ্চু।"}, "2:264": {"ar": "يَـٰٓأَيُّهَا ٱلَّذِينَ ءَامَنُواْ لَا تُبۡطِلُواْ صَدَقَٰتِكُم بِٱلۡمَنِّ وَٱلۡأَذَىٰ كَٱلَّذِي يُنفِقُ مَالَهُۥ رِئَآءَ ٱلنَّاسِ وَلَا يُؤۡمِنُ بِٱللَّهِ وَٱلۡيَوۡمِ ٱلۡأٓخِرِۖ فَمَثَلُهُۥ كَمَثَلِ صَفۡوَانٍ عَلَيۡهِ تُرَابٞ فَأَصَابَهُۥ وَابِلٞ فَتَرَكَهُۥ صَلۡدٗاۖ لَّا يَقۡدِرُونَ عَلَىٰ شَيۡءٖ مِّمَّا كَسَبُواْۗ وَٱللَّهُ لَا يَهۡدِي ٱلۡقَوۡمَ ٱلۡكَٰفِرِينَ", "bn": "হে ঈমানদারগণ!তোমরা অনুগ্রহের কথা প্রকাশ করে এবং কষ্ট দিয়ে নিজেদের দান খয়রাত বরবাদ করো না সে ব্যক্তির মত যে নিজের ধন-সম্পদ লোক দেখানোর উদ্দেশ্যে ব্যয় করে এবং আল্লাহ ও পরকালের প্রতি বিশ্বাস রাখে না। অতএব, এ ব্যাক্তির দৃষ্টান্ত একটি মসৃণ পাথরের মত যার উপর কিছু মাটি পড়েছিল। অতঃপর এর উপর প্রবল বৃষ্টি বর্ষিত হলো, অনন্তর তাকে সম্পূর্ণ পরিষ্কার করে দিল। তারা ঐ বস্তুর কোন সওয়াব পায় না, যা তারা উপার্জন করেছে। আল্লাহ কাফের সম্প্রদায়কে পথ প্রদর্শন করেন না।"}, "2:274": {"ar": "ٱلَّذِينَ يُنفِقُونَ أَمۡوَٰلَهُم بِٱلَّيۡلِ وَٱلنَّهَارِ سِرّٗا وَعَلَانِيَةٗ فَلَهُمۡ أَجۡرُهُمۡ عِندَ رَبِّهِمۡ وَلَا خَوۡفٌ عَلَيۡهِمۡ وَلَا هُمۡ يَحۡزَنُونَ", "bn": "যারা স্বীয় ধন-সম্পদ ব্যয় করে, রাত্রে ও দিনে, গোপনে ও প্রকাশ্যে। তাদের জন্যে তাদের সওয়াব রয়েছে তাদের পালনকর্তার কাছে। তাদের কোন আশংঙ্কা নেই এবং তারা চিন্তিত ও হবে না।"}, "5:2": {"ar": "يَـٰٓأَيُّهَا ٱلَّذِينَ ءَامَنُواْ لَا تُحِلُّواْ شَعَـٰٓئِرَ ٱللَّهِ وَلَا ٱلشَّهۡرَ ٱلۡحَرَامَ وَلَا ٱلۡهَدۡيَ وَلَا ٱلۡقَلَـٰٓئِدَ وَلَآ ءَآمِّينَ ٱلۡبَيۡتَ ٱلۡحَرَامَ يَبۡتَغُونَ فَضۡلٗا مِّن رَّبِّهِمۡ وَرِضۡوَٰنٗاۚ وَإِذَا حَلَلۡتُمۡ فَٱصۡطَادُواْۚ وَلَا يَجۡرِمَنَّكُمۡ شَنَـَٔانُ قَوۡمٍ أَن صَدُّوكُمۡ عَنِ ٱلۡمَسۡجِدِ ٱلۡحَرَامِ أَن تَعۡتَدُواْۘ وَتَعَاوَنُواْ عَلَى ٱلۡبِرِّ وَٱلتَّقۡوَىٰۖ وَلَا تَعَاوَنُواْ عَلَى ٱلۡإِثۡمِ وَٱلۡعُدۡوَٰنِۚ وَٱتَّقُواْ ٱللَّهَۖ إِنَّ ٱللَّهَ شَدِيدُ ٱلۡعِقَابِ", "bn": "হে মুমিনগণ! হালাল মনে করো না আল্লাহর নিদর্শনসমূহ এবং সম্মানিত মাসসমূহকে এবং হরমে কুরবানীর জন্যে নির্দিষ্ট জন্তুকে এবং ঐসব জন্তুকে, যাদের গলায় কন্ঠাভরণ রয়েছে এবং ঐসব লোককে যারা সম্মানিত গৃহ অভিমুখে যাচ্ছে, যারা স্বীয় পালনকর্তার অনুগ্রহ ও সন্তুষ্টি কামনা করে। যখন তোমরা এহরাম থেকে বের হয়ে আস, তখন শিকার কর। যারা পবিত্র মসজিদ থেকে তোমাদেরকে বাধা প্রদান করেছিল, সেই সম্প্রদায়ের শুত্রুতা যেন তোমাদেরকে সীমালঙ্ঘনে প্ররোচিত না করে। সৎকর্ম ও খোদাভীতিতে একে অন্যের সাহায্য কর। পাপ ও সীমালঙ্ঘনের ব্যাপারে একে অন্যের সহায়তা করো না। আল্লাহকে ভয় কর। নিশ্চয় আল্লাহ তা’আলা কঠোর শাস্তিদাতা।"}, "4:58": {"ar": "۞إِنَّ ٱللَّهَ يَأۡمُرُكُمۡ أَن تُؤَدُّواْ ٱلۡأَمَٰنَٰتِ إِلَىٰٓ أَهۡلِهَا وَإِذَا حَكَمۡتُم بَيۡنَ ٱلنَّاسِ أَن تَحۡكُمُواْ بِٱلۡعَدۡلِۚ إِنَّ ٱللَّهَ نِعِمَّا يَعِظُكُم بِهِۦٓۗ إِنَّ ٱللَّهَ كَانَ سَمِيعَۢا بَصِيرٗا", "bn": "নিশ্চয়ই আল্লাহ তোমাদিগকে নির্দেশ দেন যে, তোমরা যেন প্রাপ্য আমানতসমূহ প্রাপকদের নিকট পৌছে দাও। আর যখন তোমরা মানুষের কোন বিচার-মীমাংসা করতে আরম্ভ কর, তখন মীমাংসা কর ন্যায় ভিত্তিক। আল্লাহ তোমাদিগকে সদুপদেশ দান করেন। নিশ্চয়ই আল্লাহ শ্রবণকারী, দর্শনকারী।"}, "2:177": {"ar": "۞لَّيۡسَ ٱلۡبِرَّ أَن تُوَلُّواْ وُجُوهَكُمۡ قِبَلَ ٱلۡمَشۡرِقِ وَٱلۡمَغۡرِبِ وَلَٰكِنَّ ٱلۡبِرَّ مَنۡ ءَامَنَ بِٱللَّهِ وَٱلۡيَوۡمِ ٱلۡأٓخِرِ وَٱلۡمَلَـٰٓئِكَةِ وَٱلۡكِتَٰبِ وَٱلنَّبِيِّـۧنَ وَءَاتَى ٱلۡمَالَ عَلَىٰ حُبِّهِۦ ذَوِي ٱلۡقُرۡبَىٰ وَٱلۡيَتَٰمَىٰ وَٱلۡمَسَٰكِينَ وَٱبۡنَ ٱلسَّبِيلِ وَٱلسَّآئِلِينَ وَفِي ٱلرِّقَابِ وَأَقَامَ ٱلصَّلَوٰةَ وَءَاتَى ٱلزَّكَوٰةَ وَٱلۡمُوفُونَ بِعَهۡدِهِمۡ إِذَا عَٰهَدُواْۖ وَٱلصَّـٰبِرِينَ فِي ٱلۡبَأۡسَآءِ وَٱلضَّرَّآءِ وَحِينَ ٱلۡبَأۡسِۗ أُوْلَـٰٓئِكَ ٱلَّذِينَ صَدَقُواْۖ وَأُوْلَـٰٓئِكَ هُمُ ٱلۡمُتَّقُونَ", "bn": "সৎকর্ম শুধু এই নয় যে, পূর্ব কিংবা পশ্চিমদিকে মুখ করবে, বরং বড় সৎকাজ হল এই যে, ঈমান আনবে আল্লাহর উপর কিয়ামত দিবসের উপর, ফেরেশতাদের উপর এবং সমস্ত নবী-রসূলগণের উপর, আর সম্পদ ব্যয় করবে তাঁরই মহব্বতে আত্নীয়-স্বজন, এতীম-মিসকীন, মুসাফির-ভিক্ষুক ও মুক্তিকামী ক্রীতদাসদের জন্যে। আর যারা নামায প্রতিষ্ঠা করে, যাকাত দান করে এবং যারা কৃত প্রতিজ্ঞা সম্পাদনকারী এবং অভাবে, রোগে-শোকে ও যুদ্ধের সময় ধৈর্য্য ধারণকারী তারাই হল সত্যাশ্রয়ী, আর তারাই পরহেযগার।"}, "9:60": {"ar": "۞إِنَّمَا ٱلصَّدَقَٰتُ لِلۡفُقَرَآءِ وَٱلۡمَسَٰكِينِ وَٱلۡعَٰمِلِينَ عَلَيۡهَا وَٱلۡمُؤَلَّفَةِ قُلُوبُهُمۡ وَفِي ٱلرِّقَابِ وَٱلۡغَٰرِمِينَ وَفِي سَبِيلِ ٱللَّهِ وَٱبۡنِ ٱلسَّبِيلِۖ فَرِيضَةٗ مِّنَ ٱللَّهِۗ وَٱللَّهُ عَلِيمٌ حَكِيمٞ", "bn": "যাকাত হল কেবল ফকির, মিসকীন, যাকাত আদায় কারী ও যাদের চিত্ত আকর্ষণ প্রয়োজন তাদে হক এবং তা দাস-মুক্তির জন্যে-ঋণ গ্রস্তদের জন্য, আল্লাহর পথে জেহাদকারীদের জন্যে এবং মুসাফিরদের জন্যে, এই হল আল্লাহর নির্ধারিত বিধান। আল্লাহ সর্বজ্ঞ, প্রজ্ঞাময়।"}, "9:103": {"ar": "خُذۡ مِنۡ أَمۡوَٰلِهِمۡ صَدَقَةٗ تُطَهِّرُهُمۡ وَتُزَكِّيهِم بِهَا وَصَلِّ عَلَيۡهِمۡۖ إِنَّ صَلَوٰتَكَ سَكَنٞ لَّهُمۡۗ وَٱللَّهُ سَمِيعٌ عَلِيمٌ", "bn": "তাদের মালামাল থেকে যাকাত গ্রহণ কর যাতে তুমি সেগুলোকে পবিত্র করতে এবং সেগুলোকে বরকতময় করতে পার এর মাধ্যমে। আর তুমি তাদের জন্য দোয়া কর, নিঃসন্দেহে তোমার দোয়া তাদের জন্য সান্ত্বনা স্বরূপ। বস্তুতঃ আল্লাহ সবকিছুই শোনেন, জানেন।"}, "76:8": {"ar": "وَيُطۡعِمُونَ ٱلطَّعَامَ عَلَىٰ حُبِّهِۦ مِسۡكِينٗا وَيَتِيمٗا وَأَسِيرًا", "bn": "তারা আল্লাহর প্রেমে অভাবগ্রস্ত, এতীম ও বন্দীকে আহার্য দান করে।"}, "76:9": {"ar": "إِنَّمَا نُطۡعِمُكُمۡ لِوَجۡهِ ٱللَّهِ لَا نُرِيدُ مِنكُمۡ جَزَآءٗ وَلَا شُكُورًا", "bn": "তারা বলেঃ কেবল আল্লাহর সন্তুষ্টির জন্যে আমরা তোমাদেরকে আহার্য দান করি এবং তোমাদের কাছে কোন প্রতিদান ও কৃতজ্ঞতা কামনা করি না।"}, "2:271": {"ar": "إِن تُبۡدُواْ ٱلصَّدَقَٰتِ فَنِعِمَّا هِيَۖ وَإِن تُخۡفُوهَا وَتُؤۡتُوهَا ٱلۡفُقَرَآءَ فَهُوَ خَيۡرٞ لَّكُمۡۚ وَيُكَفِّرُ عَنكُم مِّن سَيِّـَٔاتِكُمۡۗ وَٱللَّهُ بِمَا تَعۡمَلُونَ خَبِيرٞ", "bn": "যদি তোমরা প্রকাশ্যে দান-খয়রাত কর, তবে তা কতইনা উত্তম। আর যদি খয়রাত গোপনে কর এবং অভাবগ্রস্তদের দিয়ে দাও, তবে তা তোমাদের জন্যে আরও উত্তম। আল্লাহ তা’আলা তোমাদের কিছু গোনাহ দূর করে দিবেন। আল্লাহ তোমাদের কাজ কর্মের খুব খবর রাখেন।"}};
var QR_BISM = "بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ";
function qFont(){ if(document.getElementById("qFontL")) return; var l = document.createElement("link"); l.id = "qFontL"; l.rel = "stylesheet"; l.href = "https://fonts.googleapis.com/css2?family=Amiri+Quran&family=Amiri:wght@400;700&display=swap"; document.head.appendChild(l); }
function qRef(k){ var p = k.split(":"); return "সূরা " + (QR_SN[p[0]] || "") + " (" + bnd(p[0]) + ") : আয়াত " + bnd(p[1]); }
VIEWS.quran = function(){
  qFont();
  var g = S.qg || "all", fs = +(S.qfs || ls("kh-qfs") || 0) || 0, n = 0;
  QR_G.forEach(function(x){ n += x.a.length; });
  var h = '<div class="qr-hero"><div class="qr-bism" dir="rtl" lang="ar">' + QR_BISM + '</div><b>আল কুরআনে করযে হাসানাহ</b><small>উত্তম ঋণ, ঋণের নীতিমালা, সুদ নিষেধ ও দান-সদকা সংক্রান্ত ' + bnd(n) + 'টি আয়াত — আরবি ও বাংলা অর্থসহ</small></div>' +
    '<div class="qr-bar"><div class="qr-chips"><button class="' + (g === "all" ? "on" : "") + '" data-act="tab" data-k="qg" data-val="all" type="button">সব</button>' +
    QR_G.map(function(x){ return '<button class="' + (g === x.k ? "on" : "") + '" data-act="tab" data-k="qg" data-val="' + x.k + '" type="button"><i class="' + x.i + '"></i> ' + x.t.split(" — ")[0] + '</button>'; }).join("") + '</div>' +
    '<div class="qr-fs"><button data-act="qFs" data-d="-1" title="ছোট লেখা" type="button">অ−</button><button data-act="qFs" data-d="1" title="বড় লেখা" type="button">অ+</button></div></div>';
  h += '<div class="qr-wrap" style="--qfs:' + fs + '">' + QR_G.filter(function(x){ return g === "all" || g === x.k; }).map(function(x){
    return '<section class="qr-sec"><h3 class="qr-st"><i class="' + x.i + '"></i> ' + x.t + '</h3>' + x.a.map(function(a){
      var A = QR_AY[a[0]] || {}, txt = A.ar + "\n\n" + A.bn + "\n— " + qRef(a[0]);
      return '<article class="qr-c"><div class="qr-h"><span class="qr-n">' + bnd(a[0].split(":")[1]) + '</span><div><b>' + a[1] + '</b><small>' + qRef(a[0]) + '</small></div>' +
        '<div class="qr-a"><button data-act="cpy" data-t="' + esc(txt) + '" title="কপি" type="button"><i class="fa-regular fa-copy"></i></button><button data-act="qShare" data-k="' + a[0] + '" title="শেয়ার" type="button"><i class="fa-solid fa-share-nodes"></i></button></div></div>' +
        '<p class="qr-ar" dir="rtl" lang="ar">' + esc(A.ar) + ' <span class="qr-end">' + bnd(a[0].split(":")[1]) + '</span></p><p class="qr-bn">' + esc(A.bn) + '</p></article>';
    }).join("") + '</section>';
  }).join("") + '</div><div class="qr-src">আরবি পাঠ: উসমানি লিপি (The Noble Qur’an Encyclopedia, quranenc.com) · বাংলা অর্থ: মাওলানা মুহিউদ্দীন খান (tanzil.net)। অনুবাদ অর্থের সহায়ক মাত্র — বিস্তারিত বোঝার জন্য তাফসির দেখুন।</div>';
  return h;
};
function arNum(n){ return "۝" + String(n).replace(/[0-9]/g, function(d){ return "٠١٢٣٤٥٦٧٨٩"[d]; }); }
ACT.qFs = function(D){ var v = Math.max(-2, Math.min(4, (+(S.qfs || ls("kh-qfs") || 0) || 0) + (+D.d))); S.qfs = String(v); ls("kh-qfs", String(v)); render(); };
ACT.qShare = function(D){
  var A = QR_AY[D.k] || {}, txt = A.ar + "\n\n" + A.bn + "\n— " + qRef(D.k);
  if(navigator.share){ navigator.share({title: qRef(D.k), text: txt}).catch(function(){}); } else copyText(txt);
};

/* =================== ৩) আয়-ব্যয় — সদস্যের ব্যক্তিগত দৈনিক হিসাব (করযে হাসানাহর হিসাব থেকে সম্পূর্ণ আলাদা) =================== */
var PL_IN = ["বেতন", "ব্যবসা", "টিউশনি / প্রাইভেট", "বাড়ি ভাড়া", "কৃষি", "উপহার / প্রাপ্তি", "অন্যান্য আয়"];
var PL_OUT = ["বাজার-সদাই", "বাসা ভাড়া", "বিদ্যুৎ-গ্যাস-পানি", "যাতায়াত", "শিক্ষা", "চিকিৎসা", "মোবাইল-ইন্টারনেট", "পোশাক", "দান-সদকা", "কিস্তি / ঋণ পরিশোধ", "সামাজিকতা / উৎসব", "অন্যান্য ব্যয়"];
function plAll(){ return (S.pled || []).slice().sort(function(a, b){ return String(b.date || "").localeCompare(String(a.date || "")) || (((b.t && b.t.seconds) || 0) - ((a.t && a.t.seconds) || 0)); }); }
function plSum(L){ var i = 0, o = 0; L.forEach(function(x){ if(x.kind === "in") i += +x.amount || 0; else o += +x.amount || 0; }); return {i: i, o: o, b: i - o}; }
function plFilter(p, ym, y){ return plAll().filter(function(x){ var d = String(x.date || ""); return p === "all" ? true : p === "y" ? d.slice(0, 4) === y : d.slice(0, 7) === ym; }); }
function plCard(t, ic, s, cls){ return '<div class="pl-k ' + cls + '"><span><i class="' + ic + '"></i> ' + t + '</span><b>' + tk(s.b) + '</b><small><em class="g">+' + tk(s.i) + '</em><em class="r">−' + tk(s.o) + '</em></small></div>'; }
VIEWS.ledger = function(){
  var A = plAll(), td = today(), ym = S.plM || curYM(), y = S.plY || curY(), p = S.plP || "m";
  var L = plFilter(p, ym, y), T = plSum(L);
  var years = {}; years[curY()] = 1; A.forEach(function(x){ if(x.date) years[String(x.date).slice(0, 4)] = 1; });
  var h = qerrNote("pled") + '<div class="pl-top"><div class="pl-lock"><i class="fa-solid fa-lock"></i> এই হিসাব শুধু আপনি দেখতে পারবেন — কোষাধ্যক্ষ বা অন্য কেউ নয়। করযে হাসানাহর হিসাবের সাথে এর কোনো সম্পর্ক নেই।</div>' +
    '<div class="pl-add"><button class="bt bt-green" data-act="fPl" data-k="in" type="button"><i class="fa-solid fa-plus"></i> আয়</button><button class="bt bt-red" data-act="fPl" data-k="out" type="button"><i class="fa-solid fa-minus"></i> ব্যয়</button></div></div>';
  h += '<div class="pl-ks">' + plCard("আজ", "fa-regular fa-sun", plSum(A.filter(function(x){ return x.date === td; })), "k1") + plCard("এই মাস", "fa-regular fa-calendar", plSum(A.filter(function(x){ return String(x.date || "").slice(0, 7) === curYM(); })), "k2") +
    plCard("এই বছর", "fa-regular fa-calendar-check", plSum(A.filter(function(x){ return String(x.date || "").slice(0, 4) === curY(); })), "k3") + plCard("সারাজীবন", "fa-solid fa-infinity", plSum(A), "k4") + '</div>';
  h += '<div class="pl-dl"><span><i class="fa-regular fa-file-pdf"></i> এক ক্লিকে PDF:</span><button data-act="plPdf" data-p="m" type="button">এই মাস</button><button data-act="plPdf" data-p="y" type="button">এই বছর</button><button data-act="plPdf" data-p="all" type="button">সারাজীবন</button></div>';
  var per = '<div class="vh-r pl-per"><div class="tabs2">' + tabBtn("plP", "m", "মাস") + tabBtn("plP", "y", "বছর") + tabBtn("plP", "all", "সব") + '</div>' +
    (p === "m" ? '<input class="inp" data-bind="plM" type="month" value="' + esc(ym) + '"/>' : p === "y" ? '<select class="sel" data-bind="plY">' + Object.keys(years).sort().reverse().map(function(k){ return '<option value="' + k + '"' + (k === y ? ' selected="selected"' : '') + '>' + bnd(k) + '</option>'; }).join("") + '</select>' : '') +
    '<button class="bt bt-ghost bt-sm" data-act="plPdf" data-p="' + p + '" data-sel="1" type="button"><i class="fa-regular fa-file-pdf"></i> এই তালিকার PDF</button></div>';
  /* category breakdown of expenses */
  var cat = {}; L.forEach(function(x){ if(x.kind !== "in"){ cat[x.cat || "অন্যান্য ব্যয়"] = (cat[x.cat || "অন্যান্য ব্যয়"] || 0) + (+x.amount || 0); } });
  var ck = Object.keys(cat).sort(function(a, b){ return cat[b] - cat[a]; }), cmax = ck.length ? cat[ck[0]] : 1;
  var bars = ck.length ? '<div class="pl-cats">' + ck.map(function(k){ return '<div class="pl-cb"><span>' + esc(k) + '</span><i><u style="width:' + Math.max(3, Math.round(cat[k] * 100 / cmax)) + '%"></u></i><b>' + tk(cat[k]) + '</b></div>'; }).join("") + '</div>' : '<div class="empty">এই সময়ে কোনো ব্যয় নেই</div>';
  /* list grouped by date */
  var grp = {}, order = []; L.forEach(function(x){ if(!grp[x.date]){ grp[x.date] = []; order.push(x.date); } grp[x.date].push(x); });
  var list = order.length ? order.map(function(d){ var s = plSum(grp[d]);
    return '<div class="pl-day"><div class="pl-dh"><b>' + dLabel(d) + '</b><span><em class="g">+' + tk(s.i) + '</em> <em class="r">−' + tk(s.o) + '</em></span></div>' + grp[d].map(function(x){
      return '<div class="pl-row ' + (x.kind === "in" ? "in" : "out") + '"><span class="pl-ic"><i class="fa-solid fa-arrow-' + (x.kind === "in" ? "down" : "up") + '"></i></span><div><b>' + esc(x.cat || "") + '</b>' + (x.note ? '<small>' + esc(x.note) + '</small>' : '') + '</div><strong>' + (x.kind === "in" ? "+" : "−") + tk(x.amount) + '</strong>' + ib("fPlEdit", x.id, "fa-regular fa-pen-to-square", "সম্পাদনা") + ib("dPl", x.id, "fa-regular fa-trash-can", "মুছুন", "red") + '</div>';
    }).join("") + '</div>'; }).join("") : '<div class="empty"><i class="fa-solid fa-book-open" style="font-size:28px;display:block;margin-bottom:8px;opacity:.5"></i>এখনো কোনো হিসাব লেখা হয়নি — “আয়” বা “ব্যয়” চাপ দিয়ে শুরু করুন</div>';
  h += '<div class="pl-sum"><div><small>আয়</small><b class="g">' + tk(T.i) + '</b></div><div><small>ব্যয়</small><b class="r">' + tk(T.o) + '</b></div><div><small>উদ্বৃত্ত</small><b class="' + (T.b < 0 ? 'r' : '') + '">' + tk(T.b) + '</b></div></div>';
  h += '<div class="g2 pl-g">' + panel("লেনদেন", "fa-solid fa-list-ul", per + '<div class="pl-list">' + list + '</div>') + panel("খাতভিত্তিক ব্যয়", "fa-solid fa-chart-pie", bars) + '</div>';
  return h;
};
function plForm(kind, x){
  x = x || {}; var cats = kind === "in" ? PL_IN : PL_OUT;
  openM('<form data-form="pled"' + (x.id ? ' data-id="' + x.id + '"' : '') + ' data-k="' + kind + '">' + mHead(kind === "in" ? "fa-solid fa-arrow-down" : "fa-solid fa-arrow-up", (x.id ? "সম্পাদনা — " : "") + (kind === "in" ? "আয় লিখুন" : "ব্যয় লিখুন"), "শুধু আপনার জন্য — অন্য কেউ দেখতে পাবে না") + '<div class="frm">' +
    fx("amount", "টাকার পরিমাণ (৳) *", x.amount || "", "number", 'min="1" step="any" required="required" inputmode="decimal"') + fx("date", "তারিখ", x.date || today(), "date") +
    fsel("cat", "খাত", opts(cats, x.cat || cats[0])) + fx("note", "বিবরণ (ঐচ্ছিক)", x.note || "", "text", 'maxlength="150" placeholder="যেমন: চাল ১০ কেজি"') +
    '</div>' + mFoot(x.id ? "হালনাগাদ করুন" : "সংরক্ষণ করুন", kind === "in" ? "bt-green" : "bt-red") + '</form>');
}
ACT.fPl = function(D){ plForm(D.k === "in" ? "in" : "out"); };
ACT.fPlEdit = function(D){ var x = findIn(S.pled || [], D.id); if(x) plForm(x.kind === "in" ? "in" : "out", x); };
ACT.dPl = function(D){ if(!confirm("এই এন্ট্রিটি মুছে ফেলবেন?")) return; col("pledger").doc(D.id).delete().then(function(){ toast("মুছে ফেলা হয়েছে।"); }).catch(ERR); };
FORM.pled = function(f){
  var v = vals(f), id = f.getAttribute("data-id"), amt = Math.round(nIn(v.amount) * 100) / 100;
  if(!(amt > 0)){ toast("টাকার পরিমাণ লিখুন।"); return; }
  if(!/^\d{4}-\d{2}-\d{2}$/.test(v.date || "")){ toast("সঠিক তারিখ দিন।"); return; }
  var d = {uid: S.user.uid, kind: f.getAttribute("data-k") === "in" ? "in" : "out", amount: amt, date: v.date, cat: String(v.cat || "").slice(0, 40), note: String(v.note || "").slice(0, 150)};
  var p = id ? col("pledger").doc(id).update({amount: d.amount, date: d.date, cat: d.cat, note: d.note}) : (d.t = TS(), col("pledger").add(d));
  return p.then(function(){ closeM(); toast(id ? "হালনাগাদ হয়েছে।" : (d.kind === "in" ? "আয় যোগ হয়েছে।" : "ব্যয় যোগ হয়েছে।")); });
};
ACT.plPdf = function(D){
  var p = D.p, sel = !!D.sel, ym = sel ? (S.plM || curYM()) : curYM(), y = sel ? (S.plY || curY()) : curY();
  var L = plFilter(p, ym, y).slice().reverse(), T = plSum(L), m = S.me;
  if(!L.length){ toast("এই সময়ে কোনো হিসাব নেই।"); return; }
  var label = p === "m" ? ymLabel(ym) + " মাসের" : p === "y" ? bnd(y) + " সালের" : "সারাজীবনের";
  var bal = 0, rows = L.map(function(x){ bal += (x.kind === "in" ? 1 : -1) * (+x.amount || 0);
    return '<tr><td class="c">' + dLabel(x.date) + '</td><td>' + esc(x.cat || "") + '</td><td style="white-space:normal">' + esc(x.note || "") + '</td><td class="r pd">' + (x.kind === "in" ? tk(x.amount) : "") + '</td><td class="r du">' + (x.kind !== "in" ? tk(x.amount) : "") + '</td><td class="r">' + tk(bal) + '</td></tr>'; }).join("");
  var by = {}; L.forEach(function(x){ var k = (x.kind === "in" ? "আয়: " : "ব্যয়: ") + (x.cat || ""); by[k] = (by[k] || 0) + (+x.amount || 0); });
  var catRows = Object.keys(by).sort().map(function(k){ return '<tr><td>' + esc(k) + '</td><td class="r">' + tk(by[k]) + '</td></tr>'; }).join("");
  var per = "";
  if(p !== "m"){ var gb = {}, gk = []; L.forEach(function(x){ var k = p === "y" ? String(x.date).slice(0, 7) : String(x.date).slice(0, 4); if(!gb[k]){ gb[k] = []; gk.push(k); } gb[k].push(x); });
    per = '<h3>' + (p === "y" ? "মাসভিত্তিক সারাংশ" : "বছরভিত্তিক সারাংশ") + '</h3><table class="tb"><tr><th>' + (p === "y" ? "মাস" : "বছর") + '</th><th class="r">আয়</th><th class="r">ব্যয়</th><th class="r">উদ্বৃত্ত</th></tr>' +
      gk.map(function(k){ var s = plSum(gb[k]); return '<tr><td>' + (p === "y" ? ymLabel(k) : bnd(k)) + '</td><td class="r pd">' + tk(s.i) + '</td><td class="r du">' + tk(s.o) + '</td><td class="r">' + tk(s.b) + '</td></tr>'; }).join("") + '</table>'; }
  printDoc("আয়-ব্যয় বিবরণী — " + label, '<div class="doc">' + docHead("") + '<div class="tt">ব্যক্তিগত আয়-ব্যয় বিবরণী</div>' +
    kvRows([["নাম", esc(m ? m.name + " (" + (m.memberId || "") + ")" : myName())], ["সময়কাল", label + " হিসাব" + (p === "all" && L.length ? " (" + dLabel(L[0].date) + " — " + dLabel(L[L.length - 1].date) + ")" : "")], ["মোট এন্ট্রি", bnd(L.length) + "টি"]]) +
    '<div class="sum"><div><small>মোট আয়</small><b class="pd">' + tk(T.i) + '</b></div><div><small>মোট ব্যয়</small><b class="du">' + tk(T.o) + '</b></div><div><small>উদ্বৃত্ত / ঘাটতি</small><b>' + tk(T.b) + '</b></div></div>' + per +
    '<h3>খাতভিত্তিক হিসাব</h3><table class="tb"><tr><th>খাত</th><th class="r">মোট</th></tr>' + catRows + '</table>' +
    '<h3>বিস্তারিত লেনদেন</h3><table class="tb"><tr><th>তারিখ</th><th>খাত</th><th>বিবরণ</th><th class="r">আয়</th><th class="r">ব্যয়</th><th class="r">স্থিতি</th></tr>' + rows +
    '<tr class="tot"><td colspan="3">মোট</td><td class="r">' + tk(T.i) + '</td><td class="r">' + tk(T.o) + '</td><td class="r">' + tk(T.b) + '</td></tr></table>' +
    '<p style="font-size:11.5px;color:#8a86a8">এটি সদস্যের ব্যক্তিগত হিসাব — করযে হাসানাহর হিসাবের অংশ নয়।</p>' + foot() + '</div>');
  pdfHint();
};

/* =================== ৪) অভিযোগ =================== */
var CM_CAT = ["জমা / হিসাব", "করয / কিস্তি", "সেবা / আচরণ", "ওয়েবসাইট / অ্যাপ", "সভা / সিদ্ধান্ত", "অন্যান্য"];
var CM_ST = {open: ["অপেক্ষমাণ", "orange"], review: ["বিবেচনাধীন", "blue"], done: ["সমাধান হয়েছে", "green"]};
function cmOpen(){ return (S.cmp || []).filter(function(c){ return c.status !== "done"; }); }
function cmChip(c){ var x = CM_ST[c.status] || CM_ST.open; return '<span class="st ' + x[1] + '">' + x[0] + '</span>'; }
function cmTime(c){ var s = c.createdAt && c.createdAt.seconds; if(!s) return "এইমাত্র"; var d = new Date(s * 1000); return dLabel(d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate())) + " · " + bnd(pad(d.getHours() % 12 || 12) + ":" + pad(d.getMinutes())) + (d.getHours() < 12 ? " AM" : " PM"); }
VIEWS.complain = function(){
  var adm = S.role === "admin", all = (S.cmp || []).slice().sort(byCreated), f = S.cmf || (adm ? "open" : "all");
  var list = all.filter(function(c){ return f === "all" || (f === "open" ? c.status !== "done" : c.status === f); });
  var h = qerrNote("cmp") + '<div class="cm-top"><div><b><i class="fa-solid fa-bullhorn"></i> ' + (adm ? "সদস্যদের অভিযোগ" : "অভিযোগ ও পরামর্শ") + '</b><small>' + (adm ? "অভিযোগের উত্তর দিন ও অবস্থা হালনাগাদ করুন — সদস্য নোটিফিকেশন পাবেন।" : "করযে হাসানাহ সংক্রান্ত যেকোনো অভিযোগ নির্ভয়ে জানান। আপনার অভিযোগ শুধু আপনি ও কোষাধ্যক্ষ দেখতে পাবেন।") + '</small></div>' +
    (adm ? '' : '<button class="bt bt-blue" data-act="fCmp" type="button"><i class="fa-solid fa-pen-to-square"></i> নতুন অভিযোগ</button>') + '</div>';
  h += '<div class="vh"><div class="tabs2">' + (adm ? tabBtn("cmf", "open", "চলমান", cmOpen().length) : tabBtn("cmf", "all", "সব", all.length)) + tabBtn("cmf", "done", "সমাধান", all.filter(function(c){ return c.status === "done"; }).length) + (adm ? tabBtn("cmf", "all", "সব", all.length) : tabBtn("cmf", "open", "চলমান", cmOpen().length)) + '</div></div>';
  h += list.length ? '<div class="cm-l">' + list.map(function(c){
    var ini = String(c.memberName || "?").trim().charAt(0).toUpperCase();
    return '<article class="cm"><div class="cm-h"><span class="cm-av">' + esc(ini) + '</span><div><b>' + esc(c.memberName) + '</b><small>' + esc(c.memberId || "") + ' · ' + cmTime(c) + '</small></div>' + cmChip(c) + '</div>' +
      '<div class="cm-cat"><i class="fa-solid fa-tag"></i> ' + esc(c.cat || "") + '</div>' + (c.subject ? '<h4>' + esc(c.subject) + '</h4>' : '') + '<p>' + esc(c.text || "").replace(/\n/g, "<br/>") + '</p>' +
      (chImgOk(c.img) ? '<img alt="সংযুক্ত ছবি" class="cm-img" data-act="cmImg" data-id="' + c.id + '" src="' + c.img + '"/>' : '') +
      (c.reply ? '<div class="cm-rep"><div><i class="fa-solid fa-user-tie"></i> <b>' + esc(c.byName || "কোষাধ্যক্ষ") + '</b> <small>উত্তর দিয়েছেন</small></div><p>' + esc(c.reply).replace(/\n/g, "<br/>") + '</p></div>' : '') +
      '<div class="cm-f">' + (adm ? '<button class="bt bt-blue bt-sm" data-act="fCmpRep" data-id="' + c.id + '" type="button"><i class="fa-solid fa-reply"></i> ' + (c.reply ? "উত্তর বদলান" : "উত্তর দিন") + '</button>' +
        (c.status !== "done" ? '<button class="bt bt-green bt-sm" data-act="cmSt" data-id="' + c.id + '" data-s="done" type="button"><i class="fa-solid fa-check"></i> সমাধান হয়েছে</button>' : '<button class="bt bt-ghost bt-sm" data-act="cmSt" data-id="' + c.id + '" data-s="review" type="button"><i class="fa-solid fa-rotate-left"></i> আবার খুলুন</button>') +
        ib("dCmp", c.id, "fa-regular fa-trash-can", "মুছুন", "red")
        : (c.status === "open" && !c.reply ? '<button class="bt bt-ghost bt-sm" data-act="dCmp" data-id="' + c.id + '" type="button"><i class="fa-regular fa-trash-can"></i> প্রত্যাহার</button>' : '')) + '</div></article>';
  }).join("") + '</div>' : '<div class="pn"><div class="empty"><i class="fa-regular fa-face-smile" style="font-size:30px;display:block;margin-bottom:8px;opacity:.5"></i>' + (adm ? "এই তালিকায় কোনো অভিযোগ নেই" : "আপনার কোনো অভিযোগ নেই — কিছু জানাতে চাইলে “নতুন অভিযোগ” চাপুন") + '</div></div>';
  return h;
};
ACT.fCmp = function(){
  var m = S.me; if(!m){ toast("আপনার সদস্য প্রোফাইল পাওয়া যায়নি।"); return; }
  openM('<form data-form="cmp">' + mHead("fa-solid fa-bullhorn", "নতুন অভিযোগ", esc(m.name) + " · " + esc(m.memberId || "") + " — আপনার নাম ও আইডি অভিযোগে উল্লেখ থাকবে") + '<div class="frm">' +
    fsel("cat", "অভিযোগের বিষয় *", opts(CM_CAT)) + fx("subject", "শিরোনাম", "", "text", 'maxlength="100" placeholder="সংক্ষেপে লিখুন"') +
    fta("text", "বিস্তারিত অভিযোগ *", "", 'maxlength="3000" required="required" placeholder="কী হয়েছে, কবে হয়েছে — বিস্তারিত লিখুন"') +
    '<div class="f full"><label>ছবি / প্রমাণ (ঐচ্ছিক)</label><input accept="image/*" id="cmImgF" type="file"/></div>' +
    '</div>' + mFoot("অভিযোগ জমা দিন", "bt-blue") + '</form>', "lg");
};
FORM.cmp = function(f){
  var v = vals(f), m = S.me; if(!m) return;
  var txt = String(v.text || "").trim(); if(txt.length < 5){ toast("অভিযোগ বিস্তারিত লিখুন।"); return; }
  var d = {memberRef: m.id, memberId: m.memberId || "", memberName: m.name || "", memberEmail: lc(m.email), uid: S.user.uid, cat: String(v.cat || "").slice(0, 40), subject: String(v.subject || "").trim().slice(0, 100), text: txt.slice(0, 3000), status: "open", createdAt: TS()};
  var fi = $("cmImgF"), file = fi && fi.files && fi.files[0];
  return (file ? chShrink(file).then(function(u){ d.img = u; }) : Promise.resolve()).then(function(){ return col("complaints").add(d); })
    .then(function(){ closeM(); S.cmf = "all"; toast("অভিযোগ জমা হয়েছে — কোষাধ্যক্ষ নোটিফিকেশন পাবেন।"); render(true); });
};
ACT.fCmpRep = function(D){
  var c = findIn(S.cmp || [], D.id); if(!c) return;
  openM('<form data-form="cmpRep" data-id="' + c.id + '">' + mHead("fa-solid fa-reply", "অভিযোগের উত্তর", esc(c.memberName) + " · " + esc(c.memberId || "")) + '<div class="frm"><div class="f full"><div class="pay-i"><b>' + esc(c.cat || "") + (c.subject ? " — " + esc(c.subject) : "") + '</b><div>' + esc(c.text || "").replace(/\n/g, "<br/>") + '</div></div></div>' +
    fta("reply", "আপনার উত্তর *", c.reply || "", 'maxlength="2000" required="required"') +
    fsel("status", "অবস্থা", Object.keys(CM_ST).map(function(k){ return '<option value="' + k + '"' + ((c.status === "open" ? "review" : c.status) === k ? ' selected="selected"' : '') + '>' + CM_ST[k][0] + '</option>'; }).join(""), "", true) +
    '</div>' + mFoot("উত্তর পাঠান", "bt-blue") + '</form>');
};
FORM.cmpRep = function(f){
  var v = vals(f), r = String(v.reply || "").trim(); if(!r){ toast("উত্তর লিখুন।"); return; }
  return col("complaints").doc(f.getAttribute("data-id")).update({reply: r.slice(0, 2000), status: CM_ST[v.status] ? v.status : "review", repliedAt: TS(), byName: myName()}).then(function(){ closeM(); toast("উত্তর পাঠানো হয়েছে।"); });
};
ACT.cmSt = function(D){ col("complaints").doc(D.id).update({status: D.s, decidedAt: TS(), byName: myName()}).then(function(){ toast(D.s === "done" ? "সমাধান হিসেবে চিহ্নিত হয়েছে।" : "আবার খোলা হয়েছে।"); }).catch(ERR); };
ACT.dCmp = function(D){ if(!confirm(S.role === "admin" ? "এই অভিযোগটি স্থায়ীভাবে মুছে ফেলবেন?" : "অভিযোগটি প্রত্যাহার করবেন?")) return; col("complaints").doc(D.id).delete().then(function(){ toast("মুছে ফেলা হয়েছে।"); }).catch(ERR); };
ACT.cmImg = function(D){ var c = findIn(S.cmp || [], D.id); if(!c || !chImgOk(c.img)) return; var o = document.createElement("div"); o.className = "ch-lb"; o.innerHTML = '<img src="' + c.img + '" alt=""/><button class="ch-lbx" type="button"><i class="fa-solid fa-xmark"></i></button>'; o.addEventListener("click", function(e){ if(e.target.tagName !== "IMG") o.remove(); }); document.body.appendChild(o); };

/* =================== ৫–৬) মোবাইল টপআপ ও দান-সদকা — সদস্যের সঞ্চয় থেকে, এডমিনের অনুমোদনে =================== */
var SV_OPS = ["গ্রামীণফোন", "রবি", "বাংলালিংক", "এয়ারটেল", "টেলিটক"];
var SV_DT = {gift: "ডোনেশন — প্রকল্প পরিচালনার জন্য", sadaqah: "সদকা"};
DT.gift = "ডোনেশন (পরিচালনা)"; DT.sadaqah = "সদকা";
function svPending(){ return (S.svc || []).filter(function(x){ return x.status === "pending"; }); }
function svChip(x){ return x.status === "done" ? '<span class="st green">সম্পন্ন</span>' : x.status === "no" ? '<span class="st red">বাতিল</span>' : '<span class="st orange">অপেক্ষমাণ</span>'; }
function svIsG(m){ var em = lc(m && m.email); return (S.role === "admin" ? S.loans : (S.gLoans || [])).some(function(l){ return lc(l.guarantorEmail) === em && (l.status === "running" || l.status === "pending"); }); }
/* how much a member may still use from savings: balance − other pending requests − amount that must stay (borrower / guarantor) */
function svAvail(m, skipId){
  if(!m) return {bal: 0, avail: 0, keep: 0, pend: 0};
  var C = memberCalc(m.id), pend = sum((S.svc || []).filter(function(x){ return x.memberRef === m.id && x.status === "pending" && x.id !== skipId; })) + ftPendOut(m.id, skipId);
  /* while karz is outstanding, savings equal to the due stay held (they back the loan) — plus the minimum keep for borrowers / guarantors */
  var keep = Math.max((C.running.length || svIsG(m)) ? +SET("svcKeep") || 0 : 0, savHold(m, C));
  return {bal: C.bal, pend: pend, keep: keep, avail: Math.max(0, C.bal - pend - keep)};
}
function svMonthUsed(mref){ var ym = curYM(); return sum((S.svc || []).filter(function(x){ return x.memberRef === mref && x.kind === "topup" && x.status !== "no" && x.createdAt && x.createdAt.seconds && (function(d){ return d.getFullYear() + "-" + pad(d.getMonth() + 1); })(new Date(x.createdAt.seconds * 1000)) === ym; })); }
VIEWS.svc = function(){ return S.role === "admin" ? svAdmin() : svMember(); };
function svMember(){
  var m = S.me, k = S.param === "donate" ? "donate" : "topup", A = svAvail(m), L = (S.svc || []).slice().sort(byCreated);
  var on = SET(k === "topup" ? "topupOn" : "donateOn") === "on";
  var h = qerrNote("svc") + '<div class="vh"><div class="tabs2"><button class="' + (k === "topup" ? "on" : "") + '" data-v="svc" data-p="topup" type="button"><i class="fa-solid fa-mobile-retro"></i> মোবাইল টপআপ</button><button class="' + (k === "donate" ? "on" : "") + '" data-v="svc" data-p="donate" type="button"><i class="fa-solid fa-hand-holding-heart"></i> দান ও সদকা</button></div></div>';
  h += '<div class="sv-hero ' + k + '"><div class="sv-hi"><i class="fa-solid ' + (k === "topup" ? "fa-mobile-retro" : "fa-hand-holding-heart") + '"></i></div><div class="sv-ht"><b>' + (k === "topup" ? "মোবাইল টপআপ — সঞ্চয় থেকে" : "দান ও সদকা — সঞ্চয় থেকে") + '</b><small>' +
    (k === "topup" ? "নম্বর ও টাকার পরিমাণ দিন — কোষাধ্যক্ষ রিচার্জ করে দেবেন এবং টাকাটা আপনার সঞ্চয় থেকে কেটে নেওয়া হবে।" : "করযে হাসানাহ প্রকল্প পরিচালনার জন্য ডোনেশন বা সদকা দিন — অনুমোদনের পর আপনার সঞ্চয় থেকে কেটে “অনুদান তহবিল”-এ জমা হবে।") + '</small></div>' +
    '<div class="sv-bal"><small>ব্যবহারযোগ্য সঞ্চয়</small><b>' + tk(A.avail) + '</b><em>মোট সঞ্চয় ' + tk(A.bal) + (A.keep ? ' · ন্যূনতম রাখতে হবে ' + tk(A.keep) : '') + (A.pend ? ' · অপেক্ষমাণ ' + tk(A.pend) : '') + '</em></div>' +
    (on ? '<button class="bt ' + (k === "topup" ? "bt-blue" : "bt-green") + '" data-act="' + (k === "topup" ? "fTopup" : "fDonate") + '" type="button"><i class="fa-solid ' + (k === "topup" ? "fa-bolt" : "fa-heart") + '"></i> ' + (k === "topup" ? "টপআপের অনুরোধ" : "দান করুন") + '</button>' : '<div class="wr"><i class="fa-solid fa-circle-pause"></i> এই সেবাটি এখন বন্ধ আছে।</div>') + '</div>';
  if(k === "donate") h += '<div class="sv-ayah"><span dir="rtl" lang="ar">مَّثَلُ ٱلَّذِينَ يُنفِقُونَ أَمۡوَٰلَهُمۡ فِي سَبِيلِ ٱللَّهِ كَمَثَلِ حَبَّةٍ أَنۢبَتَتۡ سَبۡعَ سَنَابِلَ</span><small>“যারা আল্লাহর রাস্তায় সম্পদ ব্যয় করে, তাদের উদাহরণ একটি বীজের মতো, যা থেকে সাতটি শীষ জন্মায়…” — সূরা বাকারাহ ২:২৬১</small></div>';
  var my = L.filter(function(x){ return x.kind === k; });
  h += panel(k === "topup" ? "আমার টপআপের অনুরোধ" : "আমার দান ও সদকা", "fa-solid fa-clock-rotate-left", my.length ? '<div class="sv-l">' + my.map(svRow).join("") + '</div>' : '<div class="empty">এখনো কোনো অনুরোধ নেই</div>');
  return h;
}
function svRow(x){
  var adm = S.role === "admin", top = x.kind === "topup";
  return '<div class="sv-r"><span class="sv-ri ' + x.kind + '"><i class="fa-solid ' + (top ? "fa-mobile-retro" : "fa-hand-holding-heart") + '"></i></span><div class="sv-rb"><div class="sv-rt"><b>' + tk(x.amount) + '</b> ' + svChip(x) + '</div>' +
    '<small>' + (adm ? '<b>' + esc(x.memberName) + '</b> ' + esc(x.memberId || "") + ' · ' : '') + (top ? esc(x.phone) + ' · ' + esc(x.op || "") + ' · ' + (x.ptype === "postpaid" ? "পোস্টপেইড" : "প্রিপেইড") : esc(SV_DT[x.dtype] || "")) + ' · ' + cmTime(x) + '</small>' +
    (x.note ? '<small class="mu">' + esc(x.note) + '</small>' : '') + (x.status === "no" && x.reason ? '<small class="r">বাতিলের কারণ: ' + esc(x.reason) + '</small>' : '') + (x.status === "done" && x.byName ? '<small class="g">সম্পন্ন করেছেন: ' + esc(x.byName) + (x.trx ? ' · ' + esc(x.trx) : '') + '</small>' : '') + '</div>' +
    (!adm && x.status === "pending" ? ib("svCancel", x.id, "fa-solid fa-xmark", "প্রত্যাহার", "red") : '') +
    (adm && x.status === "done" && x.wdRef ? ib("rWd", x.wdRef, "fa-regular fa-file-lines", "উত্তোলন রসিদ") : '') + (adm && x.status === "done" && x.depRef ? ib("rDep", x.depRef, "fa-solid fa-receipt", "দানের রসিদ") : '') + '</div>';
}
ACT.fTopup = function(){
  var m = S.me; if(!m){ toast("আপনার সদস্য প্রোফাইল পাওয়া যায়নি।"); return; }
  if(SET("topupOn") !== "on"){ toast("টপআপ সেবা এখন বন্ধ আছে।"); return; }
  var A = svAvail(m), mx = Math.min(+SET("topMax") || 500, Math.max(0, (+SET("topMonth") || 1000) - svMonthUsed(m.id)), A.avail);
  if(mx < 10){ toast(A.avail < 10 ? "আপনার ব্যবহারযোগ্য সঞ্চয় পর্যাপ্ত নয়।" : "এই মাসের টপআপ সীমা শেষ হয়েছে।"); return; }
  openM('<form data-form="svTop">' + mHead("fa-solid fa-mobile-retro", "মোবাইল টপআপের অনুরোধ", "সর্বোচ্চ " + tk(mx) + " · টাকা আপনার সঞ্চয় থেকে কাটা হবে") + '<div class="frm">' +
    fx("phone", "মোবাইল নম্বর *", m.phone || "", "tel", 'maxlength="14" required="required" placeholder="01XXXXXXXXX" inputmode="tel"') + fsel("op", "অপারেটর *", opts(SV_OPS)) +
    fsel("ptype", "সংযোগের ধরন", '<option value="prepaid">প্রিপেইড</option><option value="postpaid">পোস্টপেইড</option>') +
    fx("amount", "টাকার পরিমাণ (৳) *", Math.min(100, mx), "number", 'min="10" max="' + mx + '" required="required"') +
    '<div class="f full"><div class="sv-q">' + [20, 50, 100, 200, 300, 500].filter(function(a){ return a <= mx; }).map(function(a){ return '<button data-act="svAmt" data-a="' + a + '" type="button">৳' + bnd(a) + '</button>'; }).join("") + '</div></div>' +
    fx("note", "মন্তব্য (ঐচ্ছিক)", "", "text", 'maxlength="120" placeholder="যেমন: ইন্টারনেট প্যাক / মিনিট"', true) +
    '<div class="f full"><div class="pay-i"><b><i class="fa-solid fa-circle-info"></i> কীভাবে কাজ করে</b><div>অনুরোধ পাঠালে কোষাধ্যক্ষের কাছে নোটিফিকেশন যাবে। তিনি রিচার্জ করে দিলে টাকাটা আপনার সঞ্চয় থেকে “উত্তোলন” হিসেবে কাটা হবে এবং আপনি রসিদ পাবেন।</div></div></div>' +
    '</div>' + mFoot("অনুরোধ পাঠান", "bt-blue") + '</form>');
};
ACT.svAmt = function(D){ var f = $("appModalBox").querySelector("form"); if(f && f.elements.amount) f.elements.amount.value = D.a; };
ACT.fDonate = function(){
  var m = S.me; if(!m){ toast("আপনার সদস্য প্রোফাইল পাওয়া যায়নি।"); return; }
  if(SET("donateOn") !== "on"){ toast("দান ও সদকা সেবা এখন বন্ধ আছে।"); return; }
  var A = svAvail(m); if(A.avail < 10){ toast("আপনার ব্যবহারযোগ্য সঞ্চয় পর্যাপ্ত নয়।"); return; }
  openM('<form data-form="svDon">' + mHead("fa-solid fa-hand-holding-heart", "দান ও সদকা", "ব্যবহারযোগ্য সঞ্চয় " + tk(A.avail) + " — অনুমোদনের পর সঞ্চয় থেকে কাটা হবে") + '<div class="frm">' +
    '<div class="f full"><label>দানের ধরন *</label><div class="sv-dt">' + Object.keys(SV_DT).map(function(k, i){ return '<label><input name="dtype" type="radio" value="' + k + '"' + (i ? '' : ' checked="checked"') + '/><span><i class="fa-solid ' + (k === "gift" ? "fa-building-columns" : "fa-heart") + '"></i><b>' + (k === "gift" ? "ডোনেশন" : "সদকা") + '</b><small>' + (k === "gift" ? "করযে হাসানাহ প্রকল্প পরিচালনার খরচের জন্য" : "আল্লাহর সন্তুষ্টির জন্য — সংস্থার কল্যাণমূলক কাজে") + '</small></span></label>'; }).join("") + '</div></div>' +
    fx("amount", "টাকার পরিমাণ (৳) *", "", "number", 'min="10" max="' + A.avail + '" required="required"') + fx("note", "নিয়ত / মন্তব্য (ঐচ্ছিক)", "", "text", 'maxlength="120" placeholder="যেমন: মরহুম পিতার নামে"') +
    '<div class="f full"><div class="pay-i"><b><i class="fa-solid fa-circle-info"></i> জেনে রাখুন</b><div>যাকাতের টাকা এখানে দেবেন না — যাকাত শুধু নির্দিষ্ট আটটি খাতে দিতে হয় (৯:৬০)। দানের টাকা আপনার সঞ্চয় থেকে কেটে আলাদা “অনুদান তহবিল”-এ জমা হবে এবং আপনি রসিদ পাবেন।</div></div></div>' +
    '</div>' + mFoot("দান নিশ্চিত করুন", "bt-green") + '</form>');
};
function svBase(m){ return {memberRef: m.id, memberId: m.memberId || "", memberName: m.name || "", memberEmail: lc(m.email), uid: S.user.uid, status: "pending", createdAt: TS()}; }
FORM.svTop = function(f){
  var v = vals(f), m = S.me; if(!m) return;
  var ph = String(v.phone || "").replace(/[০-৯]/g, function(c){ return "০১২৩৪৫৬৭৮৯".indexOf(c); }).replace(/[^0-9]/g, "").replace(/^880/, "0"), amt = Math.round(nIn(v.amount));
  var A = svAvail(m), mx = Math.min(+SET("topMax") || 500, Math.max(0, (+SET("topMonth") || 1000) - svMonthUsed(m.id)), A.avail);
  if(!/^01[3-9][0-9]{8}$/.test(ph)){ toast("সঠিক ১১ সংখ্যার মোবাইল নম্বর দিন।"); return; }
  if(amt < 10 || amt > mx){ toast("পরিমাণ ৳১০ থেকে " + tk(mx) + "-এর মধ্যে হতে হবে।"); return; }
  var d = svBase(m); d.kind = "topup"; d.amount = amt; d.phone = ph; d.op = SV_OPS.indexOf(v.op) >= 0 ? v.op : SV_OPS[0]; d.ptype = v.ptype === "postpaid" ? "postpaid" : "prepaid"; d.note = String(v.note || "").slice(0, 120);
  return col("svcReq").add(d).then(function(){ closeM(); successM("অনুরোধ পাঠানো হয়েছে", "কোষাধ্যক্ষ রিচার্জ করে দিলে নোটিফিকেশন পাবেন · " + esc(ph) + " · " + tk(amt)); });
};
FORM.svDon = function(f){
  var v = vals(f), m = S.me; if(!m) return;
  var amt = Math.round(nIn(v.amount)), A = svAvail(m);
  if(amt < 10 || amt > A.avail){ toast("পরিমাণ ৳১০ থেকে " + tk(A.avail) + "-এর মধ্যে হতে হবে।"); return; }
  var d = svBase(m); d.kind = "donate"; d.amount = amt; d.dtype = SV_DT[v.dtype] ? v.dtype : "gift"; d.note = String(v.note || "").slice(0, 120);
  return col("svcReq").add(d).then(function(){ closeM(); successM("জাযাকাল্লাহু খাইরান!", "আপনার " + (d.dtype === "gift" ? "ডোনেশন" : "সদকা") + " (" + tk(amt) + ") কোষাধ্যক্ষের অনুমোদনের পর সঞ্চয় থেকে কাটা হবে এবং রসিদ পাবেন।"); });
};
ACT.svCancel = function(D){ if(!confirm("এই অনুরোধটি প্রত্যাহার করবেন?")) return; col("svcReq").doc(D.id).delete().then(function(){ toast("প্রত্যাহার করা হয়েছে।"); }).catch(ERR); };
function svAdmin(){
  var all = (S.svc || []).slice().sort(byCreated), f = S.svf || "pending", list = all.filter(function(x){ return f === "all" || x.status === f; });
  var don = all.filter(function(x){ return x.kind === "donate" && x.status === "done"; }), top = all.filter(function(x){ return x.kind === "topup" && x.status === "done"; });
  var h = qerrNote("svc") + '<div class="sv-ks"><div><small>অপেক্ষমাণ অনুরোধ</small><b>' + num(svPending().length) + 'টি</b></div><div><small>মোট টপআপ (সম্পন্ন)</small><b>' + tk(sum(top)) + '</b></div><div><small>মোট দান ও সদকা</small><b class="g">' + tk(sum(don)) + '</b></div>' +
    '<div class="sv-st"><span>টপআপ: <b class="' + (SET("topupOn") === "on" ? "g" : "r") + '">' + (SET("topupOn") === "on" ? "চালু" : "বন্ধ") + '</b></span><span>দান: <b class="' + (SET("donateOn") === "on" ? "g" : "r") + '">' + (SET("donateOn") === "on" ? "চালু" : "বন্ধ") + '</b></span>' + svcSetBtn() + '</div></div>';
  h += '<div class="vh"><div class="tabs2">' + tabBtn("svf", "pending", "অপেক্ষমাণ", svPending().length) + tabBtn("svf", "done", "সম্পন্ন", all.filter(function(x){ return x.status === "done"; }).length) + tabBtn("svf", "no", "বাতিল", all.filter(function(x){ return x.status === "no"; }).length) + tabBtn("svf", "all", "সব", all.length) + '</div></div>';
  h += panel("টপআপ ও দানের অনুরোধ", "fa-solid fa-inbox", list.length ? '<div class="sv-al">' + list.map(function(x){
    var m = memById(x.memberRef), A = svAvail(m, x.id), top = x.kind === "topup", low = x.status === "pending" && A.avail < x.amount;
    return '<div class="sv-a ' + x.kind + '"><div class="sv-ah"><span class="sv-ri ' + x.kind + '"><i class="fa-solid ' + (top ? "fa-mobile-retro" : "fa-hand-holding-heart") + '"></i></span><div><b>' + (top ? "মোবাইল টপআপ" : esc(SV_DT[x.dtype] || "দান")) + '</b><small>' + nm(x) + ' · ' + esc(x.memberId || "") + ' · ' + cmTime(x) + '</small></div>' + svChip(x) + '</div>' +
      '<div class="sv-ag"><span>টাকা <b>' + tk(x.amount) + '</b></span>' + (top ? '<span>নম্বর <b class="sv-ph">' + esc(x.phone) + '</b> <button class="sv-cp" data-act="cpy" data-t="' + esc(x.phone) + '" title="কপি" type="button"><i class="fa-regular fa-copy"></i></button></span><span>অপারেটর <b>' + esc(x.op || "") + ' · ' + (x.ptype === "postpaid" ? "পোস্টপেইড" : "প্রিপেইড") + '</b></span>' : '') +
      '<span>সঞ্চয় <b>' + tk(A.bal) + '</b></span><span>ব্যবহারযোগ্য <b class="' + (low ? "r" : "g") + '">' + tk(A.avail) + '</b></span></div>' +
      (x.note ? '<div class="mu">' + esc(x.note) + '</div>' : '') + (low ? '<div class="r"><i class="fa-solid fa-triangle-exclamation"></i> সদস্যের ব্যবহারযোগ্য সঞ্চয় অনুরোধের চেয়ে কম।</div>' : '') +
      (x.status === "no" && x.reason ? '<div class="r">বাতিলের কারণ: ' + esc(x.reason) + '</div>' : '') + (x.status === "done" ? '<div class="g">সম্পন্ন: ' + esc(x.byName || "") + (x.trx ? ' · ' + esc(x.trx) : '') + ' ' + (x.wdRef ? '<a class="nm" data-act="rWd" data-id="' + x.wdRef + '">উত্তোলন রসিদ</a>' : '') + (x.depRef ? ' · <a class="nm" data-act="rDep" data-id="' + x.depRef + '">দানের রসিদ</a>' : '') + '</div>' : '') +
      (x.status === "pending" ? '<div class="pr-btn"><button class="bt bt-green bt-sm" data-act="svOk" data-id="' + x.id + '" type="button"><i class="fa-solid fa-check"></i> ' + (top ? "রিচার্জ করেছি — সম্পন্ন" : "অনুমোদন দিন") + '</button><button class="bt bt-outr bt-sm" data-act="svNo" data-id="' + x.id + '" type="button"><i class="fa-solid fa-xmark"></i> বাতিল</button></div>' : '') + '</div>';
  }).join("") + '</div>' : '<div class="empty">এই তালিকায় কিছু নেই</div>');
  h += '<div class="zk-note"><b><i class="fa-solid fa-circle-info"></i> হিসাবে যা হয়</b><ul><li><b>টপআপ:</b> সদস্যের সঞ্চয় থেকে “উত্তোলন (মোবাইল টপআপ)” রসিদ হয়, তহবিলের নগদ কমে — কারণ রিচার্জের টাকা তহবিল থেকে দেওয়া হয়েছে।</li><li><b>দান ও সদকা:</b> সঞ্চয় থেকে উত্তোলন এবং একই টাকা “পরিচালনা তহবিল”-এ অনুদান হিসেবে জমা হয় — তহবিলের মোট নগদ বদলায় না, শুধু সঞ্চয় থেকে পরিচালনা তহবিলে যায়।</li><li>লক করা মাসে কোনো এন্ট্রি হবে না — আজকের তারিখে হিসাব হয়।</li></ul></div>';
  return h;
}
ACT.svNo = function(D){ var r = prompt("বাতিলের কারণ লিখুন (সদস্য দেখতে পাবেন):"); if(!r) return; col("svcReq").doc(D.id).update({status: "no", reason: r.slice(0, 200), decidedAt: TS(), byName: myName()}).then(function(){ toast("বাতিল করা হয়েছে।"); }).catch(ERR); };
ACT.svOk = function(D){
  var x = findIn(S.svc || [], D.id); if(!x) return; var m = memById(x.memberRef); if(!m){ toast("সদস্যটি পাওয়া যায়নি।"); return; }
  var A = svAvail(m, x.id), top = x.kind === "topup";
  openM('<form data-form="svDone" data-id="' + x.id + '">' + mHead(top ? "fa-solid fa-mobile-retro" : "fa-solid fa-hand-holding-heart", top ? "টপআপ সম্পন্ন করুন" : "দান অনুমোদন", esc(x.memberName) + " · " + esc(x.memberId || "") + " · " + tk(x.amount)) + '<div class="frm">' +
    (top ? '<div class="f full"><div class="sv-big"><small>' + esc(x.op || "") + ' · ' + (x.ptype === "postpaid" ? "পোস্টপেইড" : "প্রিপেইড") + '</small><b>' + esc(x.phone) + '</b><button class="bt bt-ghost bt-sm" data-act="cpy" data-t="' + esc(x.phone) + '" type="button"><i class="fa-regular fa-copy"></i> নম্বর কপি</button><em>' + tk(x.amount) + '</em></div></div>' +
      fsel("method", "কীভাবে রিচার্জ করেছেন", opts(["বিকাশ", "নগদ (Nagad)", "রকেট", "মোবাইল রিচার্জ দোকান", "অন্যান্য"])) + fx("trx", "TrxID / রেফারেন্স (ঐচ্ছিক)", "", "text", 'maxlength="40"') :
      '<div class="f full"><div class="pay-i"><b>' + esc(SV_DT[x.dtype] || "দান") + ' — ' + tk(x.amount) + '</b><div>সদস্যের সঞ্চয় থেকে ' + tk(x.amount) + ' উত্তোলন হয়ে “পরিচালনা তহবিল”-এ ' + esc(DT[x.dtype] || "অনুদান") + ' হিসেবে জমা হবে। দুটি রসিদ তৈরি হবে।' + (x.note ? '<br/>নিয়ত: ' + esc(x.note) : '') + '</div></div></div>') +
    '<div class="f full"><div class="sv-chk"><span>সঞ্চয় স্থিতি <b>' + tk(A.bal) + '</b></span><span>কাটার পর <b>' + tk(A.bal - x.amount) + '</b></span>' + (A.avail < x.amount ? '<span class="r"><i class="fa-solid fa-triangle-exclamation"></i> ব্যবহারযোগ্য সঞ্চয় ' + tk(A.avail) + '</span>' : '') + '</div></div>' +
    '</div>' + mFoot(top ? "সম্পন্ন — সঞ্চয় থেকে কাটুন" : "অনুমোদন — সঞ্চয় থেকে কাটুন", "bt-green") + '</form>');
};
FORM.svDone = function(f){
  var v = vals(f), id = f.getAttribute("data-id"), x = findIn(S.svc || [], id); if(!x) return;
  var m = memById(x.memberRef); if(!m){ toast("সদস্যটি পাওয়া যায়নি।"); return; }
  var C = memberCalc(m.id), amt = +x.amount || 0, top = x.kind === "topup", td = today();
  if(lockedYM(td)){ toast(lockMsg(td)); return; }
  if(amt > C.bal){ toast("সদস্যের সঞ্চয় (" + tk(C.bal) + ") অনুরোধের চেয়ে কম — সম্পন্ন করা যাবে না।"); return; }
  if(amt > C.bal - savHold(m, C)){ toast("সদস্যের করয বকেয়া থাকায় সঞ্চয়ের " + tk(savHold(m, C)) + " আটকে আছে — ব্যবহারযোগ্য " + tk(Math.max(0, C.bal - savHold(m, C))) + "। সম্পন্ন করা যাবে না।"); return; }
  if(top && amt > totals().bal){ toast("তহবিলে পর্যাপ্ত নগদ নেই।"); return; }
  var wref = col("withdrawals").doc(), dref = top ? null : col("deposits").doc(), trx = String(v.trx || "").trim().slice(0, 40);
  var base = {memberRef: m.id, memberId: m.memberId, memberName: m.name, memberEmail: lc(m.email), date: td, createdAt: TS(), by: S.user.uid, byName: myName(), svc: id};
  if(S.txBusy) return; S.txBusy = true;
  return db.runTransaction(function(tx){
    return Promise.all([tx.get(metaRef()), tx.get(col("svcReq").doc(id))]).then(function(rr){
      var c = rr[0]; if(!rr[1].exists || rr[1].data().status !== "pending") throw new Error("এই অনুরোধটি আগেই নিষ্পত্তি হয়ে গেছে।");
      var cnt = c.exists ? c.data() : {}, w = (cnt.wd || 0) + 1, dp = (cnt.dep || 0) + 1, u = {wd: w}; if(!top) u.dep = dp;
      tx.set(metaRef(), u, {merge: true});
      var W = Object.assign({}, base, {amount: amt, reason: top ? "মোবাইল টপআপ" : (x.dtype === "sadaqah" ? "সদকা" : "ডোনেশন (পরিচালনা)"), method: top ? (v.method || "বিকাশ") : "পরিচালনা তহবিলে স্থানান্তর",
        note: top ? (x.phone + " · " + (x.op || "") + (trx ? " · " + trx : "")) : (x.note || ""), balAfter: C.bal - amt, receiptNo: rno("WD", w)});
      if(!top) W.mailed = "skip";   /* the donation receipt e-mail is enough — no separate withdrawal e-mail */
      tx.set(wref, W);
      if(!top) tx.set(dref, Object.assign({}, base, {type: x.dtype === "sadaqah" ? "sadaqah" : "gift", month: "", amount: amt, method: "সঞ্চয় থেকে", note: (x.dtype === "sadaqah" ? "সদকা" : "ডোনেশন") + " — সঞ্চয় থেকে (" + rno("WD", w) + ")" + (x.note ? " · " + x.note : ""), receiptNo: rno("DEP", dp)}));
      var up = {status: "done", decidedAt: TS(), byName: myName(), wdRef: wref.id}; if(trx) up.trx = trx; if(dref) up.depRef = dref.id;
      tx.update(col("svcReq").doc(id), up);
    });
  }).then(function(){ S.txBusy = false; successM(top ? "টপআপ সম্পন্ন হয়েছে" : "দান গ্রহণ সম্পন্ন হয়েছে", esc(m.name) + " · " + tk(amt) + " সঞ্চয় থেকে কাটা হয়েছে", top ? "rWd" : "rDep", top ? wref.id : dref.id); }, function(e){ S.txBusy = false; throw e; });
};

/* ---------- feature search (all users; members get it as a sheet from the app header) ---------- */
function featList(){
  var seen = {}, L = [];
  function add(x){ var k = (x.v || x.a) + "|" + (x.p || ""); if(seen[k] || !x.t) return; seen[k] = 1; L.push(x); }
  try{ mainItems().concat(moreItems()).forEach(function(x){ if(!x.u) add(x); }); }catch(_){}
  (S.role === "admin" ? MENU_ADMIN : MENU_MEMBER).forEach(function(it){ (it.items || [it]).forEach(function(x){ if(x.v) add({t: x.t, i: x.i, v: x.v}); }); });
  if(window.KH_APP) add({t: "সেটিংস", i: "fa-solid fa-gear", v: "appset"});
  return L;
}
function featHits(q){
  return featList().filter(function(x){ return lc(x.t + " " + ((VT[x.v] || [])[1] || "")).indexOf(q) >= 0; }).map(function(x){
    var at = x.v ? 'data-v="' + x.v + '"' + (x.p ? ' data-p="' + x.p + '"' : '') : 'data-act="' + x.a + '"' + (x.id ? ' data-id="' + esc(x.id) + '"' : '');
    return '<a ' + at + '><span class="gi" style="color:' + (x.c || "#2563EB") + '"><i class="' + x.i + '"></i></span><span><b>' + x.t + '</b><small>' + esc((VT[x.v] || [])[1] || "সেবা") + '</small></span></a>';
  });
}
function fSearchOpen(){
  openM('<div class="fs-w"><div class="fs-in"><i class="fa-solid fa-magnifying-glass"></i><input autocomplete="off" id="fq" placeholder="সেবা খুঁজুন — যেমন: যাকাত, টপআপ, রসিদ…" type="search"/></div><div class="fs-r gres on" id="fres"></div></div>');
  fsearch(); setTimeout(function(){ var i = $("fq"); if(i) i.focus(); }, 80);
}
function fsearch(){
  var i = $("fq"), box = $("fres"); if(!i || !box) return;
  var q = lc(i.value), out = q ? featHits(q) : featList().map(function(x){ return x; }).slice(0, 0).concat(featHits(""));
  if(q && S.role !== "admin"){
    var qn = q.replace(/[০-৯]/g, function(c){ return BND.indexOf(c); });
    allDeps().concat(S.wds || []).forEach(function(x){ if(lc(x.receiptNo).indexOf(qn) >= 0 && out.length < 14) out.push('<a data-act="' + (x.reason !== undefined && x.balAfter !== undefined ? "rWd" : "rDep") + '" data-id="' + x.id + '"><span class="gi"><i class="fa-regular fa-file-lines"></i></span><span><b>' + esc(x.receiptNo) + '</b><small>' + tk(x.amount) + ' · ' + dLabel(x.date) + '</small></span></a>'); });
  }
  box.innerHTML = out.length ? out.join("") : '<div class="gn">কিছু পাওয়া যায়নি</div>';
}

/* =================== ফান্ড ট্রান্সফার — সদস্য থেকে সদস্যকে করযে হাসানাহ (সঞ্চয় থেকে, এডমিনের অনুমোদনে, ফেরতের হিসাবসহ) =================== */
DEF.ftOn = "on";
DT.xfer = "ফান্ড ট্রান্সফার (প্রাপ্ত করয)"; DT.xferback = "করয ফেরত (প্রাপ্ত)";
function ftStart(){
  var em = lc(S.user.email);
  if(S.role === "admin") qlisten("ft", col("ftReq"));
  else { qlisten("ftOut", col("ftReq").where("fromEmail", "==", em)); qlisten("ftIn", col("ftReq").where("toEmail", "==", em)); }
}
function ftAll(){ if(S.role === "admin") return (S.ft || []).slice(); var o = {}, L = []; (S.ftOut || []).concat(S.ftIn || []).forEach(function(x){ if(!o[x.id]){ o[x.id] = 1; L.push(x); } }); return L; }
function ftPending(){ return ftAll().filter(function(x){ return x.status === "pending"; }); }
function ftLeft(l){ return Math.max(0, (+l.amount || 0) - (+l.returned || 0)); }
function ftChip(x){ if(x.status === "pending") return '<span class="st orange">অনুমোদনের অপেক্ষায়</span>'; if(x.status === "no") return '<span class="st red">বাতিল</span>';
  if(x.kind === "return") return '<span class="st green">ফেরত সম্পন্ন</span>'; return ftLeft(x) ? '<span class="st blue">চলমান · বাকি ' + tk(ftLeft(x)) + '</span>' : '<span class="st green">সম্পূর্ণ ফেরত</span>'; }
/* outgoing pending transfers also reserve savings (used by svAvail) */
function ftPendOut(mref, skipId){ return sum(ftAll().filter(function(x){ return x.fromRef === mref && x.status === "pending" && x.id !== skipId; })); }
VIEWS.ft = function(){ return S.role === "admin" ? ftAdmin() : ftMember(); };
function ftMember(){
  var m = S.me, A = svAvail(m), all = ftAll().sort(byCreated), me = m && m.id;
  var gave = all.filter(function(x){ return x.kind === "lend" && x.fromRef === me; }), got = all.filter(function(x){ return x.kind === "lend" && x.fromRef !== me && x.status === "done"; });
  var rets = all.filter(function(x){ return x.kind === "return"; });
  var owe = sum(got, ftLeft), due = sum(gave.filter(function(x){ return x.status === "done"; }), ftLeft);
  var h = qerrNote("ftOut") + '<div class="sv-hero ft"><div class="sv-hi"><i class="fa-solid fa-people-arrows"></i></div><div class="sv-ht"><b>ফান্ড ট্রান্সফার — সদস্যকে করযে হাসানাহ</b><small>আপনার সঞ্চয় থেকে অন্য সদস্যকে সুদমুক্ত করয দিন। কোষাধ্যক্ষ অনুমোদন দিলে টাকা তাঁর সঞ্চয়ে জমা হবে এবং ফেরতের হিসাব এখানে থাকবে।</small></div>' +
    '<div class="sv-bal"><small>ব্যবহারযোগ্য সঞ্চয়</small><b>' + tk(A.avail) + '</b><em>মোট সঞ্চয় ' + tk(A.bal) + (A.keep ? ' · ন্যূনতম রাখতে হবে ' + tk(A.keep) : '') + (A.pend ? ' · অপেক্ষমাণ ' + tk(A.pend) : '') + '</em></div>' +
    (SET("ftOn") === "on" ? '<button class="bt bt-blue" data-act="fFt" type="button"><i class="fa-solid fa-paper-plane"></i> নতুন ফান্ড ট্রান্সফার</button>' : '<div class="wr"><i class="fa-solid fa-circle-pause"></i> ফান্ড ট্রান্সফার এখন বন্ধ আছে।</div>') + '</div>';
  h += '<div class="ft-ks"><div><small>আমি দিয়েছি — পাওনা বাকি</small><b class="g">' + tk(due) + '</b></div><div><small>আমি নিয়েছি — ফেরত দিতে হবে</small><b class="r">' + tk(owe) + '</b></div></div>';
  if(got.length) h += panel("যাঁদের কাছ থেকে করয নিয়েছি", "fa-solid fa-hand-holding-dollar", '<div class="sv-l">' + got.map(function(x){
    var pend = rets.some(function(r){ return r.lendRef === x.id && r.status === "pending"; });
    return ftRow(x, "in") + (ftLeft(x) && !pend ? '<div class="ft-rb"><button class="bt bt-green bt-sm" data-act="fFtRet" data-id="' + x.id + '" type="button"><i class="fa-solid fa-rotate-left"></i> সঞ্চয় থেকে ফেরত দিন</button></div>' : pend ? '<div class="ft-rb"><span class="st orange">ফেরতের অনুরোধ অনুমোদনের অপেক্ষায়</span></div>' : '');
  }).join("") + '</div>');
  h += panel("আমি যাঁদের করয দিয়েছি", "fa-solid fa-paper-plane", gave.length ? '<div class="sv-l">' + gave.map(function(x){ return ftRow(x, "out"); }).join("") + '</div>' : '<div class="empty">এখনো কোনো ট্রান্সফার নেই</div>');
  if(rets.length) h += panel("ফেরতের লেনদেন", "fa-solid fa-rotate-left", '<div class="sv-l">' + rets.map(function(x){ return ftRow(x, x.fromRef === me ? "out" : "in"); }).join("") + '</div>');
  return h;
}
function ftRow(x, dir){
  var ret = x.kind === "return", who = dir === "out" ? (x.toName || "") + ' (' + (x.toId || "") + ')' : (x.fromName || "") + ' (' + (x.fromId || "") + ')';
  return '<div class="sv-r"><span class="sv-ri ' + (dir === "out" ? "topup" : "donate") + '"><i class="fa-solid ' + (ret ? "fa-rotate-left" : dir === "out" ? "fa-arrow-up-right-from-square" : "fa-arrow-down") + '"></i></span><div class="sv-rb"><div class="sv-rt"><b>' + tk(x.amount) + '</b> ' + ftChip(x) + '</div>' +
    '<small>' + (ret ? (dir === "out" ? "ফেরত পাঠানো হয়েছে: " : "ফেরত পেয়েছি: ") : (dir === "out" ? "করয দিয়েছি: " : "করয নিয়েছি: ")) + '<b>' + esc(who) + '</b> · ' + cmTime(x) + '</small>' +
    (!ret && x.status === "done" && +x.returned ? '<small class="g">ফেরত হয়েছে ' + tk(x.returned) + ' / ' + tk(x.amount) + '</small>' : '') +
    (x.dueDate ? '<small class="mu">ফেরতের সম্ভাব্য তারিখ: ' + dLabel(x.dueDate) + '</small>' : '') + (x.note ? '<small class="mu">' + esc(x.note) + '</small>' : '') +
    (x.status === "no" && x.reason ? '<small class="r">বাতিলের কারণ: ' + esc(x.reason) + '</small>' : '') + '</div>' +
    (x.status === "pending" && x.fromRef === (S.me && S.me.id) ? ib("ftCancel", x.id, "fa-solid fa-xmark", "প্রত্যাহার", "red") : '') + '</div>';
}
ACT.fFt = function(){
  var m = S.me; if(!m){ toast("আপনার সদস্য প্রোফাইল পাওয়া যায়নি।"); return; }
  if(SET("ftOn") !== "on"){ toast("ফান্ড ট্রান্সফার এখন বন্ধ আছে।"); return; }
  var A = svAvail(m); if(A.avail < 1){ toast("আপনার ব্যবহারযোগ্য সঞ্চয় নেই।"); return; }
  openM('<form data-form="ftLend">' + mHead("fa-solid fa-people-arrows", "ফান্ড ট্রান্সফার — করযে হাসানাহ", "সর্বোচ্চ " + tk(A.avail) + " — আপনার জমার বেশি দেওয়া যাবে না") + '<div class="frm">' +
    '<div class="f full"><b class="sv-h"><i class="fa-solid fa-user"></i> যাঁকে দেবেন (তিনটি তথ্যই মিলিয়ে দেখা হবে)</b></div>' +
    fx("toId", "সদস্য আইডি *", "", "text", 'maxlength="20" required="required" placeholder="যেমন: ' + esc(SET("prefix")) + '012"') + fx("toName", "সদস্যের নাম *", "", "text", 'maxlength="60" required="required"') +
    fx("toPhone", "মোবাইল নম্বর *", "", "tel", 'maxlength="14" required="required" placeholder="01XXXXXXXXX" inputmode="tel"') +
    fx("amount", "টাকার পরিমাণ (৳) *", "", "number", 'min="1" max="' + A.avail + '" required="required"') + fx("dueDate", "ফেরতের সম্ভাব্য তারিখ (ঐচ্ছিক)", "", "date") +
    fx("note", "উদ্দেশ্য / মন্তব্য (ঐচ্ছিক)", "", "text", 'maxlength="120" placeholder="যেমন: চিকিৎসার জন্য"', true) +
    '<div class="f full"><div class="pay-i"><b><i class="fa-solid fa-circle-info"></i> কীভাবে কাজ করে</b><div>কোষাধ্যক্ষ আইডি, নাম ও মোবাইল নম্বর মিলিয়ে অনুমোদন দিলে টাকাটা আপনার সঞ্চয় থেকে কেটে তাঁর সঞ্চয়ে জমা হবে। দুজনই রসিদ পাবেন। তিনি পরে নিজের সঞ্চয় থেকে ফেরত দিতে পারবেন, আর ফেরতের হিসাব এখানে দেখা যাবে।</div></div></div>' +
    '</div>' + mFoot("অনুমোদনের জন্য পাঠান", "bt-blue") + '</form>');
};
function ftPhone(v){ return String(v || "").replace(/[০-৯]/g, function(c){ return "০১২৩৪৫৬৭৮৯".indexOf(c); }).replace(/[^0-9]/g, "").replace(/^880/, "0"); }
function ftBase(m){ return {fromRef: m.id, fromId: m.memberId || "", fromName: m.name || "", fromEmail: lc(m.email), uid: S.user.uid, status: "pending", createdAt: TS()}; }
FORM.ftLend = function(f){
  var v = vals(f), m = S.me; if(!m) return;
  var A = svAvail(m), amt = Math.round(nIn(v.amount)), ph = ftPhone(v.toPhone), tid = String(v.toId || "").trim().toUpperCase();
  if(!tid || !String(v.toName || "").trim()){ toast("সদস্যের আইডি ও নাম লিখুন।"); return; }
  if(lc(tid) === lc(m.memberId)){ toast("নিজেকে ট্রান্সফার করা যাবে না।"); return; }
  if(!/^01[3-9][0-9]{8}$/.test(ph)){ toast("সঠিক ১১ সংখ্যার মোবাইল নম্বর দিন।"); return; }
  if(amt < 1){ toast("টাকার পরিমাণ লিখুন।"); return; }
  if(amt > A.avail){ toast("আপনার ব্যবহারযোগ্য সঞ্চয় " + tk(A.avail) + " — এর বেশি দেওয়া যাবে না।"); return; }
  var d = ftBase(m); d.kind = "lend"; d.amount = amt; d.toId = tid.slice(0, 20); d.toName = String(v.toName).trim().slice(0, 60); d.toPhone = ph; d.note = String(v.note || "").slice(0, 120); d.dueDate = /^\d{4}-\d{2}-\d{2}$/.test(v.dueDate || "") ? v.dueDate : "";
  return col("ftReq").add(d).then(function(){ closeM(); successM("অনুমোদনের জন্য পাঠানো হয়েছে", esc(d.toName) + " (" + esc(d.toId) + ") · " + tk(amt) + " — কোষাধ্যক্ষ অনুমোদন দিলে নোটিফিকেশন পাবেন।"); });
};
ACT.fFtRet = function(D){
  var l = findIn(ftAll(), D.id), m = S.me; if(!l || !m) return;
  var A = svAvail(m), mx = Math.min(ftLeft(l), A.avail);
  if(mx < 1){ toast(A.avail < 1 ? "আপনার ব্যবহারযোগ্য সঞ্চয় নেই।" : "এই করয সম্পূর্ণ ফেরত হয়েছে।"); return; }
  openM('<form data-form="ftRet" data-id="' + l.id + '">' + mHead("fa-solid fa-rotate-left", "করয ফেরত দিন", esc(l.fromName) + " (" + esc(l.fromId) + ") · বাকি " + tk(ftLeft(l))) + '<div class="frm">' +
    fx("amount", "ফেরতের পরিমাণ (৳) *", mx, "number", 'min="1" max="' + mx + '" required="required"') + fx("note", "মন্তব্য (ঐচ্ছিক)", "", "text", 'maxlength="120"') +
    '<div class="f full"><div class="pay-i"><b><i class="fa-solid fa-circle-info"></i> জেনে রাখুন</b><div>কোষাধ্যক্ষ অনুমোদন দিলে টাকাটা আপনার সঞ্চয় থেকে কেটে ' + esc(l.fromName) + '-এর সঞ্চয়ে জমা হবে। আপনার ব্যবহারযোগ্য সঞ্চয়: ' + tk(A.avail) + '।</div></div></div>' +
    '</div>' + mFoot("ফেরতের অনুরোধ পাঠান", "bt-green") + '</form>');
};
FORM.ftRet = function(f){
  var v = vals(f), m = S.me, l = findIn(ftAll(), f.getAttribute("data-id")); if(!m || !l) return;
  var amt = Math.round(nIn(v.amount)), A = svAvail(m);
  if(amt < 1 || amt > ftLeft(l)){ toast("পরিমাণ ৳১ থেকে " + tk(ftLeft(l)) + "-এর মধ্যে হতে হবে।"); return; }
  if(amt > A.avail){ toast("আপনার ব্যবহারযোগ্য সঞ্চয় " + tk(A.avail) + " — এর বেশি ফেরত পাঠানো যাবে না।"); return; }
  var d = ftBase(m); d.kind = "return"; d.amount = amt; d.lendRef = l.id; d.toId = l.fromId || ""; d.toName = l.fromName || ""; d.toPhone = ""; d.note = String(v.note || "").slice(0, 120); d.dueDate = "";
  return col("ftReq").add(d).then(function(){ closeM(); toast("ফেরতের অনুরোধ পাঠানো হয়েছে — কোষাধ্যক্ষ অনুমোদন দিলে টাকা কাটা হবে।"); });
};
ACT.ftCancel = function(D){ if(!confirm("এই অনুরোধটি প্রত্যাহার করবেন?")) return; col("ftReq").doc(D.id).delete().then(function(){ toast("প্রত্যাহার করা হয়েছে।"); }).catch(ERR); };
/* ---- admin ---- */
function ftMatch(x){
  if(x.kind === "return"){ var l = findIn(S.ft || [], x.lendRef); return {m: l ? memById(l.fromRef) : null, warn: l ? [] : ["মূল করযের রেকর্ড পাওয়া যায়নি"]}; }
  var m = null; S.members.forEach(function(y){ if(lc(y.memberId) === lc(x.toId)) m = y; });
  var w = [];
  if(!m) w.push("এই আইডির কোনো সদস্য পাওয়া যায়নি");
  else {
    var nm1 = lc(m.name).replace(/[^a-zঀ-৿]/g, ""), nm2 = lc(x.toName).replace(/[^a-zঀ-৿]/g, "");
    if(!nm2 || (nm1.indexOf(nm2) < 0 && nm2.indexOf(nm1) < 0)) w.push("নাম মেলেনি — রেকর্ডে: " + m.name);
    if(ftPhone(m.phone).slice(-10) !== String(x.toPhone || "").slice(-10)) w.push("মোবাইল নম্বর মেলেনি — রেকর্ডে: " + (m.phone || "নেই"));
    if(m.status !== "active") w.push("সদস্যটি সক্রিয় নন");
    if(m.id === x.fromRef) w.push("নিজেকেই ট্রান্সফার");
  }
  return {m: m, warn: w};
}
function ftAdmin(){
  var all = ftAll().sort(byCreated), f = S.ftf || "pending", list = all.filter(function(x){ return f === "all" ? true : f === "open" ? (x.kind === "lend" && x.status === "done" && ftLeft(x) > 0) : x.status === f; });
  var open = all.filter(function(x){ return x.kind === "lend" && x.status === "done" && ftLeft(x) > 0; });
  var h = qerrNote("ft") + '<div class="sv-ks"><div><small>অনুমোদনের অপেক্ষায়</small><b>' + num(ftPending().length) + 'টি</b></div><div><small>চলমান সদস্য-করয</small><b>' + num(open.length) + 'টি</b></div><div><small>ফেরত বাকি (মোট)</small><b class="r">' + tk(sum(open, ftLeft)) + '</b></div>' +
    '<div class="sv-st"><span>ফান্ড ট্রান্সফার: <b class="' + (SET("ftOn") === "on" ? "g" : "r") + '">' + (SET("ftOn") === "on" ? "চালু" : "বন্ধ") + '</b></span>' + svcSetBtn() + '</div></div>';
  h += '<div class="vh"><div class="tabs2">' + tabBtn("ftf", "pending", "অপেক্ষমাণ", ftPending().length) + tabBtn("ftf", "open", "চলমান করয", open.length) + tabBtn("ftf", "done", "সম্পন্ন", all.filter(function(x){ return x.status === "done"; }).length) + tabBtn("ftf", "no", "বাতিল") + tabBtn("ftf", "all", "সব", all.length) + '</div></div>';
  h += panel("সদস্য থেকে সদস্যে করযে হাসানাহ", "fa-solid fa-people-arrows", list.length ? '<div class="sv-al">' + list.map(function(x){
    var ret = x.kind === "return", fm = memById(x.fromRef), A = svAvail(fm, x.id), M = x.status === "pending" ? ftMatch(x) : {warn: []}, low = x.status === "pending" && A.avail < x.amount;
    return '<div class="sv-a ' + (ret ? "donate" : "topup") + '"><div class="sv-ah"><span class="sv-ri ' + (ret ? "donate" : "topup") + '"><i class="fa-solid ' + (ret ? "fa-rotate-left" : "fa-people-arrows") + '"></i></span><div><b>' + (ret ? "করয ফেরত" : "ফান্ড ট্রান্সফার (করয)") + ' — ' + tk(x.amount) + '</b><small>' + cmTime(x) + '</small></div>' + ftChip(x) + '</div>' +
      '<div class="ft-ab"><div><small>দাতা (যাঁর সঞ্চয় থেকে কাটা হবে)</small><b>' + esc(x.fromName) + '</b><em>' + esc(x.fromId) + ' · সঞ্চয় ' + tk(A.bal) + ' · ব্যবহারযোগ্য <span class="' + (low ? "r" : "g") + '">' + tk(A.avail) + '</span></em></div><i class="fa-solid fa-arrow-right"></i>' +
        '<div><small>গ্রহীতা (যাঁর সঞ্চয়ে জমা হবে)</small><b>' + esc(x.toName) + '</b><em>' + esc(x.toId) + (x.toPhone ? ' · ' + esc(x.toPhone) : '') + '</em></div></div>' +
      (M.warn.length ? '<div class="ft-w">' + M.warn.map(function(w){ return '<div><i class="fa-solid fa-triangle-exclamation"></i> ' + esc(w) + '</div>'; }).join("") + '</div>' : (x.status === "pending" ? '<div class="g"><i class="fa-solid fa-circle-check"></i> আইডি, নাম ও মোবাইল নম্বর মিলেছে</div>' : '')) +
      (low ? '<div class="r"><i class="fa-solid fa-triangle-exclamation"></i> দাতার ব্যবহারযোগ্য সঞ্চয় অনুরোধের চেয়ে কম।</div>' : '') +
      (!ret && x.status === "done" ? '<div class="mu">ফেরত হয়েছে ' + tk(x.returned || 0) + ' / ' + tk(x.amount) + (x.dueDate ? ' · সম্ভাব্য ফেরত: ' + dLabel(x.dueDate) : '') + '</div>' : '') +
      (x.note ? '<div class="mu">' + esc(x.note) + '</div>' : '') + (x.status === "no" && x.reason ? '<div class="r">বাতিলের কারণ: ' + esc(x.reason) + '</div>' : '') +
      (x.status === "done" ? '<div class="mu">অনুমোদন: ' + esc(x.byName || "") + (x.wdRef ? ' · <a class="nm" data-act="rWd" data-id="' + x.wdRef + '">উত্তোলন রসিদ</a>' : '') + (x.depRef ? ' · <a class="nm" data-act="rDep" data-id="' + x.depRef + '">জমা রসিদ</a>' : '') + '</div>' : '') +
      (x.status === "pending" ? '<div class="pr-btn"><button class="bt bt-green bt-sm" data-act="ftOk" data-id="' + x.id + '" type="button"' + (M.m && !low && !M.warn.length ? '' : ' disabled="disabled" title="তথ্য না মিললে অনুমোদন দেওয়া যাবে না — বাতিল করে সদস্যকে সঠিক তথ্য দিয়ে আবার পাঠাতে বলুন"') + '><i class="fa-solid fa-check"></i> অনুমোদন দিন</button><button class="bt bt-outr bt-sm" data-act="ftNo" data-id="' + x.id + '" type="button"><i class="fa-solid fa-xmark"></i> বাতিল</button></div>' : '') + '</div>';
  }).join("") + '</div>' : '<div class="empty">এই তালিকায় কিছু নেই</div>');
  h += '<div class="zk-note"><b><i class="fa-solid fa-circle-info"></i> হিসাবে যা হয়</b><ul><li>অনুমোদন দিলে দাতার সঞ্চয় থেকে “উত্তোলন” আর গ্রহীতার সঞ্চয়ে “জমা” রসিদ তৈরি হয় — তহবিলের মোট নগদ বদলায় না।</li><li>দাতা তাঁর ব্যবহারযোগ্য সঞ্চয়ের বেশি দিতে পারবেন না। গ্রহীতা ফেরত দিলে একইভাবে উল্টো দিকে রসিদ হয় এবং মূল করযের “বাকি” কমে যায়।</li><li>আইডি, নাম ও মোবাইল নম্বর না মিললে অনুমোদন দেওয়া যাবে না।</li></ul></div>';
  return h;
}
ACT.ftNo = function(D){ var r = prompt("বাতিলের কারণ লিখুন (সদস্য দেখতে পাবেন):"); if(!r) return; col("ftReq").doc(D.id).update({status: "no", reason: r.slice(0, 200), decidedAt: TS(), byName: myName()}).then(function(){ toast("বাতিল করা হয়েছে।"); }).catch(ERR); };
ACT.ftOk = function(D){
  var x = findIn(S.ft || [], D.id); if(!x || x.status !== "pending") return;
  var M = ftMatch(x), fm = memById(x.fromRef), tm = M.m, ret = x.kind === "return", l = ret ? findIn(S.ft || [], x.lendRef) : null;
  if(!fm || !tm){ toast("সদস্য খুঁজে পাওয়া যায়নি — অনুমোদন দেওয়া যাবে না।"); return; }
  if(M.warn.length){ toast("তথ্য মেলেনি: " + M.warn.join(" · ")); return; }
  var C = memberCalc(fm.id), amt = +x.amount || 0, td = today();
  if(lockedYM(td)){ toast(lockMsg(td)); return; }
  if(amt > C.bal){ toast("দাতার সঞ্চয় (" + tk(C.bal) + ") অনুরোধের চেয়ে কম।"); return; }
  if(amt > C.bal - savHold(fm, C)){ toast("দাতার করয বকেয়া থাকায় সঞ্চয়ের " + tk(savHold(fm, C)) + " আটকে আছে — ব্যবহারযোগ্য " + tk(Math.max(0, C.bal - savHold(fm, C))) + "।"); return; }
  if(ret && (!l || amt > ftLeft(l))){ toast("ফেরতের পরিমাণ বাকি করযের চেয়ে বেশি।"); return; }
  if(!confirm(fm.name + "-এর সঞ্চয় থেকে " + tk(amt) + " কেটে " + tm.name + "-এর সঞ্চয়ে জমা করবেন?")) return;
  var wref = col("withdrawals").doc(), dref = col("deposits").doc(), TC = memberCalc(tm.id);
  var base = {date: td, createdAt: TS(), by: S.user.uid, byName: myName(), ft: x.id};
  audBegin("ftOk");
  if(S.txBusy) return; S.txBusy = true;
  return db.runTransaction(function(tx){
    return Promise.all([tx.get(metaRef()), tx.get(col("ftReq").doc(x.id)), ret ? tx.get(col("ftReq").doc(l.id)) : null]).then(function(rr){
      var c = rr[0]; if(!rr[1].exists || rr[1].data().status !== "pending") throw new Error("এই অনুরোধটি আগেই নিষ্পত্তি হয়ে গেছে।");
      var lNow = ret ? (rr[2].exists ? rr[2].data() : null) : null;
      if(ret && (!lNow || amt > Math.max(0, (+lNow.amount || 0) - (+lNow.returned || 0)))) throw new Error("ফেরতের পরিমাণ বাকি করযের চেয়ে বেশি।");
      var cnt = c.exists ? c.data() : {}, w = (cnt.wd || 0) + 1, dp = (cnt.dep || 0) + 1;
      tx.set(metaRef(), {wd: w, dep: dp}, {merge: true});
      tx.set(wref, Object.assign({}, base, {memberRef: fm.id, memberId: fm.memberId, memberName: fm.name, memberEmail: lc(fm.email), amount: amt,
        reason: ret ? "করয ফেরত — " + tm.name + " (" + tm.memberId + ")" : "সদস্যকে করযে হাসানাহ — " + tm.name + " (" + tm.memberId + ")", method: "ফান্ড ট্রান্সফার", note: x.note || "", balAfter: C.bal - amt, receiptNo: rno("WD", w)}));
      tx.set(dref, Object.assign({}, base, {memberRef: tm.id, memberId: tm.memberId, memberName: tm.name, memberEmail: lc(tm.email), type: ret ? "xferback" : "xfer", month: "", amount: amt, method: "ফান্ড ট্রান্সফার",
        note: (ret ? "করয ফেরত — " : "করযে হাসানাহ — ") + fm.name + " (" + fm.memberId + ")-এর সঞ্চয় থেকে · " + rno("WD", w) + (x.note ? " · " + x.note : ""), receiptNo: rno("DEP", dp)}));
      var up = {status: "done", decidedAt: TS(), byName: myName(), wdRef: wref.id, depRef: dref.id, toRef: tm.id, toEmail: lc(tm.email), toId: tm.memberId || "", toName: tm.name || ""};
      if(!ret) up.returned = 0;
      tx.update(col("ftReq").doc(x.id), up);
      if(ret) tx.update(col("ftReq").doc(l.id), {returned: (+lNow.returned || 0) + amt, lastReturnAt: TS()});
    });
  }).then(function(){ S.txBusy = false; successM(ret ? "ফেরত সম্পন্ন হয়েছে" : "ফান্ড ট্রান্সফার সম্পন্ন হয়েছে", esc(fm.name) + " → " + esc(tm.name) + " · " + tk(amt) + "<br/>" + esc(tm.name) + "-এর নতুন সঞ্চয়: " + tk(TC.bal + amt), "rDep", dref.id); }, function(e){ S.txBusy = false; ERR(e); });
};

function gsearch(){
  var raw = $("gq").value, q = lc(raw), box = $("gres");
  if(!q){ box.classList.remove("on"); box.innerHTML = ""; return; }
  var qn = q.replace(/[০-৯]/g, function(c){ return BND.indexOf(c); }).replace(/[,৳\s]/g, ""), isNum = /^\d+$/.test(qn), out = [];
  S.members.forEach(function(m){ if(lc([m.name, m.memberId, m.phone, m.email].join(" ")).indexOf(q) >= 0 || (isNum && String(m.phone || "").replace(/\D/g, "").indexOf(qn) >= 0)) out.push('<a data-v="member" data-p="' + m.id + '">' + avatar(m, 32) + '<span><b>' + esc(m.name) + '</b><small>' + esc(m.memberId) + ' · ' + esc(m.phone || "") + '</small></span>' + st(m.status) + '</a>'); });
  function rc(arr, act, label, icon){ arr.forEach(function(x){ var no = lc(x.receiptNo || x.voucherNo || ""); if((no && no.indexOf(q) >= 0) || (isNum && String(x.amount) === qn)) out.push('<a data-act="' + act + '" data-id="' + x.id + '"><span class="gi"><i class="' + icon + '"></i></span><span><b>' + esc(x.receiptNo || x.voucherNo || label) + '</b><small>' + label + ' · ' + esc(x.memberName || x.category || "") + ' · ' + dLabel(x.date) + '</small></span><b class="am">' + tk(x.amount) + '</b></a>'); }); }
  rc(allDeps(), "rDep", "জমা রসিদ", "fa-solid fa-arrow-down"); rc(S.wds, "rWd", "উত্তোলন রসিদ", "fa-solid fa-arrow-up"); rc(S.repays, "rRep", "কিস্তি রসিদ", "fa-regular fa-money-bill-1"); rc(S.loans.filter(isOut), "rLoan", "করয", "fa-regular fa-heart"); rc(S.expenses, "rExp", "খরচ ভাউচার", "fa-solid fa-receipt");
  out = featHits(q).slice(0, 4).concat(out);
  box.innerHTML = out.length ? out.slice(0, 12).join("") : '<div class="gn">কিছু পাওয়া যায়নি</div>';
  box.classList.add("on");
}

var ERRN = {members:"সদস্য", deposits:"জমা", wds:"উত্তোলন", loans:"করয", repays:"কিস্তি", expenses:"খরচ", invests:"বিনিয়োগ", messages:"বার্তা", users:"ইউজার", transfers:"টাকা হস্তান্তর", chat:"ইনবক্স", vfy:"রসিদ যাচাই"};
function errBanner(){
  /* the QR-verify copies are optional (older rules simply don't allow them) — never alarm the admin about them */
  var k = Object.keys(S.errs).filter(function(x){ return x !== "vfy"; }); if(!k.length) return "";
  if(S.role !== "admin" && !S.me && auth.currentUser && !auth.currentUser.emailVerified) return "";   /* the e-mail check screen explains it */
  var perm = k.some(function(x){ return S.errs[x] === "permission-denied"; });
  return '<div class="errb"><i class="fa-solid fa-triangle-exclamation"></i><div><b>Firebase থেকে ' + k.map(function(x){ return ERRN[x] || x; }).join(", ") + ' তথ্য লোড করা যায়নি (' + esc(S.errs[k[0]]) + ')</b><p>' + (perm ? 'Firestore → Rules-এ সর্বশেষ <b>firestore.rules</b> ফাইলের লেখা Publish করুন এবং users-এ আপনার role = admin আছে কিনা দেখুন। তারপর “আবার সংযোগ করুন” চাপুন।' : 'ইন্টারনেট সংযোগ দেখে “আবার সংযোগ করুন” চাপুন।') + '</p></div><button class="bt bt-blue bt-sm" data-act="refresh" type="button"><i class="fa-solid fa-rotate"></i> আবার সংযোগ করুন</button></div>';
}

/* =================== RENDER / ROUTER =================== */
var rT;
setInterval(function(){
  if(!S.started || !S.user || $("app").classList.contains("hide")) return;
  var need = S.role === "admin" ? ["members", "deposits", "loans", "repays"] : ["me", "deposits", "loans"];
  if(!need.some(function(k){ return !S.ready[k]; })){ S.slowN = 0; var sb = $("slowB"); if(sb) sb.remove(); return; }
  var t = Date.now() - (S.slowT0 || Date.now());
  if(t > 12000 && !S.slowN){ S.slowN = 1; reconnect(false); return; }
  if(t > 12000 && !$("slowB")){ var b = document.createElement("div"); b.id = "slowB"; b.className = "slowb"; b.innerHTML = '<i class="fa-solid fa-wifi"></i><span>ডেটা আসতে দেরি হচ্ছে — ইন্টারনেট সংযোগ দেখুন।</span><button onclick="location.reload()" type="button">আবার লোড করুন</button>'; document.body.appendChild(b); }
}, 3000);
function schedule(){ clearTimeout(rT); rT = setTimeout(function(){ render(false); syncPublic(); }, 70); }
function khHook(){ try{ if(window.khNative && S.user){ var me = S.me, D = me && S.role !== "admin" ? memDue(me) : null;
  window.khNative.onState({role: S.role, view: S.view, name: myName(), unread: chUnread(), monthly: D && D.active ? {date: D.nd, amt: D.amt, over: D.over.length} : null,
    loans: D ? D.loans.filter(function(x){ return x.nd; }).map(function(x){ return {date: x.nd, amt: x.I && x.I.inst || 0, no: x.l.loanNo || x.l.id}; }) : []}); } }catch(_){} }
function render(force){ setTimeout(khHook, 0); try{ document.body.setAttribute("data-view", S.view || ""); }catch(_){}
  if(!S.started || $("app").classList.contains("hide")) return;
  if(S.role !== "admin" && ADMIN_ONLY[S.view]) S.view = "dashboard";
  var nav = $("sb").querySelector(".sb-nav"), sc = nav ? nav.scrollTop : 0;
  $("sb").innerHTML = sidebarHTML();
  nav = $("sb").querySelector(".sb-nav"); if(nav) nav.scrollTop = sc; appI18n($("sb")); try{ mTab(); }catch(_){}
  if(force){ $("tbar").innerHTML = topbarHTML(); $("annT").textContent = SET("orgBn") + " — সঞ্চয় · সহায়তা · কল্যাণ"; appI18n(document.querySelector("#app .ann")); appI18n($("tbar")); }
  if(force || !S.dirty){
    var ae = document.activeElement, fid = (ae && ae.id && $("view").contains(ae)) ? ae.id : null, pos = null;
    try{ pos = fid ? ae.selectionStart : null; }catch(_){}
    var need = S.role === "admin" ? ["members", "deposits", "loans", "repays"] : ["me", "deposits", "loans"], loading = need.some(function(k){ return !S.ready[k]; }) && !S.errs.members;
    var html; try{ html = loading && ["dashboard","members","member","profile","deposits","loans","repay","reports"].indexOf(S.view) >= 0 ? skelPage() : errBanner() + (VIEWS[S.view] || VIEWS.dashboard)(); }catch(err){ console.error(err); html = '<div class="pn pend"><h2>দুঃখিত, পেজটি দেখাতে সমস্যা হয়েছে</h2><p>' + esc(err.message) + '</p></div>'; }
    var evWait = S.role !== "admin" && !S.me && auth.currentUser && !auth.currentUser.emailVerified;   /* only the e-mail check screen until verified */
    if(S.view === "dashboard" && !loading && !evWait) html = mHome() + (window.KH_APP ? bannerSlider() : '') + (window.KH_APP ? appDash(html) : html);
    $("view").innerHTML = html; appI18n($("view"));
    var cb = $("chatBox"); if(cb) cb.scrollTop = cb.scrollHeight;
    if(!loading){ remPopup(); var un = chUnread(); if(S.chUn0 != null && un > S.chUn0 && S.view !== "inbox") toast(S.role === "admin" ? "📩 সদস্যের কাছ থেকে নতুন বার্তা এসেছে — ইনবক্স দেখুন।" : "📩 কোষাধ্যক্ষের কাছ থেকে নতুন বার্তা এসেছে।"); S.chUn0 = un; }
    if(fid && $(fid)){ var el = $(fid); el.focus(); try{ if(pos !== null) el.setSelectionRange(pos, pos); }catch(_){} }
    if(S.view === "apply"){ CALC.loan($("view").querySelector("form[data-calc=loan]")); appI18n($("view")); }
    if(S.view === "zakat"){ CALC.zakat($("view").querySelector("form[data-calc=zakat]")); }
  }
}
function go(v, p){
  S.view = v; S.param = p || null; S.dirty = false; document.body.classList.remove("srch-on");
  if(v !== "inbox"){ S.chOpenM = false; S.chEmo = false; }
  try{ ss("kh-v", JSON.stringify({v: v, p: p || null})); }catch(_){}
  if(v === "loans" && p) S.lf = p;
  if(v === "member" || v === "profile"){ S.py = null; S.pfy = null; S.pft = "statement"; }
  $("app").classList.remove("sbo");
  pageFx();
  render(true); window.scrollTo(0, 0);
  var vw = $("view"); vw.classList.add("anim", "d-intro"); clearTimeout(S.introT); S.introT = setTimeout(function(){ vw.classList.remove("d-intro"); }, 3200); countUp(vw); clearTimeout(S.animT); S.animT = setTimeout(function(){ vw.classList.remove("anim"); }, 900);
}
/* short page-change loader: top progress bar + a quick logo spinner (~0.4s), never blocks clicks */
function pageFx(){
  try{ if(matchMedia("(prefers-reduced-motion: reduce)").matches) return; }catch(_){}
  var app = $("app"); if(!app || app.classList.contains("hide")) return;
  var el = $("pgL");
  if(!el){
    var lg = okImg(SET("logo")) ? '<img alt="" src="' + esc(SET("logo")) + '"/>' : '<b>KH</b>';
    el = document.createElement("div"); el.id = "pgL"; el.className = "pgl";
    el.innerHTML = '<i class="pgl-bar"></i><div class="pgl-c"><span class="pgl-r"></span><span class="pgl-m">' + lg + '</span></div>';
    app.appendChild(el);
  }
  el.classList.remove("on"); void el.offsetWidth; el.classList.add("on");
  clearTimeout(S.pgT); S.pgT = setTimeout(function(){ el.classList.remove("on"); }, 460);
}
function bootDone(){ try{ document.documentElement.classList.remove("kh-boot"); }catch(_){} }
function loginBtnReset(){ S.loggingIn = false; var b = document.querySelector("#loginForm [type=submit]"); if(!b) return; if(b.dataset.html){ b.innerHTML = b.dataset.html; delete b.dataset.html; } b.disabled = false; }
function enterApp(v, p){
  if(!S.started) startApp(); loginBtnReset();
  document.body.classList.add("in-app"); document.body.classList.toggle("role-admin", S.role === "admin"); document.body.classList.toggle("dark", S.dark);
  $("app").classList.remove("hide"); closeAuth(); ss("kh-in", "1");
  go(v || S.view || "dashboard", p); bootDone();
}
function leaveApp(){ document.body.classList.remove("in-app", "dark", "role-admin"); $("app").classList.add("hide"); ss("kh-in", null); window.scrollTo(0, 0); if(window.KH_APP && !S.user) showModal("login"); }

/* =================== FIRESTORE LISTENERS =================== */
function listen(key, q){
  S.unsub.push(q.onSnapshot(function(snap){ var a = []; snap.forEach(function(d){ if(!idOk(d.id)) return; var o = d.data(); o.id = d.id; a.push(o); }); if(key === "deposits"){ S.opsDeps = a.filter(function(d){ return isOpsT(d.type); }); a = a.filter(function(d){ return !isOpsT(d.type); }); } S[key] = a; S.ready[key] = 1; schedule(); },
    function(e){ console.warn(key, e); S.errs[key] = (e && e.code) || "error"; S.ready[key] = 1; schedule(); }));
}
function startApp(){
  if(S.started) return; S.started = true;
  $("app").innerHTML = '<div class="ann"><button class="ann-b" data-v="notices" type="button"><i class="fa-regular fa-bell"></i> নোটিশ / আপডেট</button><span id="annT"></span></div><div class="shell"><aside class="sb" id="sb"></aside><div class="sb-ov" data-act="sbclose"></div><div class="mn2"><header class="tb" id="tbar"></header><main class="view" id="view"></main></div></div>';
  S.unsub.push(col("users").doc(S.user.uid).onSnapshot(function(d){ if(sessCheck(d) || devWatch(d)) return; if(d.exists){ var op = S.profile && S.profile.photo; S.profile = d.data(); if(S.started && op !== S.profile.photo) render(true); } var r = d.exists && d.data().role === "admin" ? "admin" : "member"; if(S.started && r !== S.role){ toast("আপনার ভূমিকা পরিবর্তন হয়েছে — ড্যাশবোর্ড হালনাগাদ হচ্ছে।"); setTimeout(function(){ reconnect(false); }, 50); } }, function(){}));
  setTimeout(devRegister, 2500); svcStart();
  setTimeout(function(){ Promise.all([relCheck(), window.KH_APP ? appInfoP().catch(function(){}) : null]).then(function(){ if(window.KH_APP) appUpdateCheck(); else if(S.view === "dashboard" && !S.dirty) render(true); }); }, 3000);
  S.unsub.push(col("public").where("kind", "==", "banner").onSnapshot(function(q){ var a = []; q.forEach(function(d){ var o = d.data(); o.id = d.id; a.push(o); }); a.sort(function(x, y){ return (+x.order || 0) - (+y.order || 0); }); S.banners = a; if(S.view === "dashboard" || S.view === "banners") schedule(); }, function(){}));
  S.unsub.push(col("public").doc("app").onSnapshot(function(d){ var ou = (S.appVer || {}).url + "|" + (S.appVer || {}).name; S.appVer = d.exists ? d.data() : {}; if(!window.KH_APP && S.view === "dashboard" && ou !== S.appVer.url + "|" + S.appVer.name) render(true); setTimeout(appUpdateCheck, 1500); }, function(){}));
  if(S.role === "admin"){
    listen("members", col("members")); listen("deposits", col("deposits")); listen("wds", col("withdrawals")); listen("loans", col("loans")); listen("repays", col("repayments"));
    listen("expenses", col("expenses")); listen("invests", col("investments")); listen("messages", col("messages")); listen("users", col("users")); listen("transfers", col("transfers")); listen("chat", col("chat")); listen("mupd", col("memberUpdates")); listen("bankAccs", col("bankAccounts")); listen("bankTx", col("bankTx"));
    listen("payReq", col("payReq")); listen("meetings", col("meetings")); listen("polls", col("polls")); listen("votes", col("votes")); listen("devices", col("devices")); listen("vfy", col("verify"));
    S.unsub.push(col("settings").doc("locks").onSnapshot(function(d){ S.locks = d.exists ? d.data() : {}; schedule(); }, function(){})); reconnectAudit();
  } else {
    var em = lc(S.user.email);
    S.unsub.push(col("members").where("email", "==", em).onSnapshot(function(snap){ S.ready.me = 1; S.me = null; snap.forEach(function(d){ var o = d.data(); o.id = d.id; S.me = o; }); S.members = S.me ? [S.me] : []; schedule(); }, function(e){ console.warn(e); S.ready.me = 1; schedule(); }));
    listen("deposits", col("deposits").where("memberEmail", "==", em)); listen("chat", col("chat").where("memberEmail", "==", em)); listen("mupd", col("memberUpdates").where("memberEmail", "==", em)); listen("wds", col("withdrawals").where("memberEmail", "==", em)); listen("loans", col("loans").where("memberEmail", "==", em)); listen("repays", col("repayments").where("memberEmail", "==", em));
    listen("payReq", col("payReq").where("memberEmail", "==", em)); listen("gLoans", col("loans").where("guarantorEmail", "==", em)); listen("meetings", col("meetings")); listen("polls", col("polls")); listen("votes", col("votes").where("uid", "==", S.user.uid)); listen("devices", col("devices").where("uid", "==", S.user.uid));
    S.unsub.push(col("public").doc("stats").onSnapshot(function(d){ S.stats = d.exists ? d.data() : {}; schedule(); }, function(){}));
  }
}
function stopApp(){
  S.unsub.forEach(function(f){ try{ f(); }catch(_){} }); S.unsub = [];
  ["members","deposits","wds","loans","repays","expenses","invests","messages","users","audit","transfers","chat","mupd","bankAccs","bankTx","payReq","gLoans","meetings","polls","votes","devices","pled","cmp","svc","ft","ftOut","ftIn"].forEach(function(k){ S[k] = []; }); S.qerr = {}; S.accList = null; S.accReady = 0; S.accBusy = 0; S.locks = null; S.updShown = false; S.chUn0 = null; S.remShown = false; S.chatM = null; S.auUnsub = null; AUD.mem = {}; hideUndo();
  S.me = null; S.profile = null; S.role = null; S.started = false; S.ready = {}; S.lastPub = null; S.view = "dashboard";
  leaveApp(); closeM();
  if($("app")) $("app").innerHTML = "";
}
var pubT;
/* QR receipt check: a small public copy of each receipt (no e-mail, no balance) — kept in step by the admin's app */
function vfWant(){
  var W = {};
  function put(k, d, extra){ var o = {k: k, no: String(d.receiptNo || ""), name: String(d.memberName || ""), mid: String(d.memberId || ""), amount: +d.amount || 0, date: String(d.date || "")}; for(var e in extra) o[e] = extra[e]; W[k + "_" + d.id] = o; }
  allDeps().forEach(function(d){ if(d.receiptNo) put("d", d, {month: String(d.month || "")}); });
  S.repays.forEach(function(d){ if(d.receiptNo) put("r", d, {}); });
  S.wds.forEach(function(d){ if(d.receiptNo) put("w", d, {}); });
  S.loans.forEach(function(d){ if(d.receiptNo && isOut(d)) put("l", d, {status: String(d.status || ""), date: String(d.disbursedOn || d.date || "")}); });
  return W;
}
var VF_KEYS = ["k", "no", "name", "mid", "amount", "date", "month", "status"];
function vfSame(a, b){ return VF_KEYS.every(function(k){ return String(a[k] == null ? "" : a[k]) === String(b[k] == null ? "" : b[k]); }); }
function vfSync(){
  if(S.vfBusy || S.errs.vfy || !["deposits","wds","loans","repays","vfy"].every(function(k){ return S.ready[k]; })) return;
  var W = vfWant(), have = {}, ops = [];
  (S.vfy || []).forEach(function(x){ have[x.id] = x; });
  Object.keys(W).forEach(function(id){ if(!have[id] || !vfSame(have[id], W[id])) ops.push([id, W[id]]); });
  Object.keys(have).forEach(function(id){ if(!W[id]) ops.push([id, null]); });
  if(!ops.length) return;
  S.vfBusy = true;
  var chunks = []; for(var i = 0; i < ops.length; i += 400) chunks.push(ops.slice(i, i + 400));
  chunks.reduce(function(p, ch){ return p.then(function(){ var b = db.batch(); ch.forEach(function(o){ var r = col("verify").doc(o[0]); if(o[1]) b.set(r, o[1]); else b.delete(r); }); return b.commit(); }); }, Promise.resolve())
    .catch(function(e){ console.warn("verify sync", e); S.vfFail = (S.vfFail || 0) + 1; })
    .then(function(){ setTimeout(function(){ S.vfBusy = false; if((S.vfFail || 0) < 3) vfSync(); }, 3000); });   /* catch anything that changed meanwhile */
}
function syncPublic(){
  try{ accSync(); }catch(_){}
  if(S.role !== "admin" || !READY) return;
  try{ vfSync(); }catch(e){ console.warn(e); }
  if(!["members","deposits","wds","loans","repays","expenses","invests"].every(function(k){ return S.ready[k]; })) return;
  clearTimeout(pubT);
  pubT = setTimeout(function(){
    var T = totals(), s = {members: T.active, savings: T.dep - T.xfer, disbursed: T.disb, active: T.running, due: Math.max(0, T.due), borrowers: T.borrowers}, j = JSON.stringify(s);
    if(j === S.lastPub) return; S.lastPub = j; s.updatedAt = TS();
    col("public").doc("stats").set(s).catch(function(e){ console.warn(e); });
  }, 1500);
}

Object.keys(CALC).forEach(function(k){ var f0 = CALC[k]; CALC[k] = function(f, t){ var r = f0(f, t); try{ appI18n(f); }catch(_){} return r; }; });
/* =================== GLOBAL EVENTS (app) =================== */
document.addEventListener("keydown", function(e){ if((e.key === "Enter" || e.key === " ") && e.target && e.target.classList && e.target.classList.contains("kc-go")){ e.preventDefault(); e.target.click(); } });
function inApp(el){ return el && (el.closest("#app") || el.closest("#appModal")); }
document.addEventListener("click", function(e){
  var t = e.target; if(!t || !t.closest) return;
  if(t.id === "appModal"){ closeM(); return; }
  var res = $("gres"); if(res && !t.closest(".srch")) res.classList.remove("on");
  var um = $("ucm"); if(um && !t.closest(".ucw")) um.classList.remove("on");
  var v = t.closest("[data-v]");
  if(v && inApp(v)){ e.preventDefault(); closeM(); go(v.getAttribute("data-v"), v.getAttribute("data-p")); return; }
  var a = t.closest("[data-act]");
  if(a && inApp(a)){ var an = a.getAttribute("data-act"), fn = ACT[an]; if(fn){ e.preventDefault(); if(AUD_LBL[an]) audBegin(an); try{ fn(a.dataset, a); }catch(err){ ERR(err); } } }
});
document.addEventListener("submit", function(e){
  var f = e.target; if(!f.getAttribute || !f.getAttribute("data-form")) return;
  e.preventDefault();
  var fn = FORM[f.getAttribute("data-form")]; if(!fn) return;
  if(lockFormBlock(f)) return;
  audBegin("f:" + f.getAttribute("data-form"));
  if(f.__khBusy) return; f.__khBusy = true;                 /* blocks a second save while the first is still running (duplicate entries) */
  var btn = f.querySelector("[type=submit]"); if(btn) btn.disabled = true;
  Promise.resolve().then(function(){ return prMark(f, fn(f)); }).catch(ERR).then(function(){ f.__khBusy = false; if(btn) btn.disabled = false; });
});
document.addEventListener("input", function(e){
  var t = e.target; if(!inApp(t)) return;
  if(t.id === "gq"){ gsearch(); return; }
  if(t.id === "fq"){ fsearch(); return; }
  if(t.getAttribute("data-bind") && t.getAttribute("data-live")){ S[t.getAttribute("data-bind")] = t.value; render(); return; }
  var f = t.form; if(f && f.getAttribute("data-form")){ if($("view").contains(f)) S.dirty = true; var c = f.getAttribute("data-calc"); if(c && CALC[c]){ CALC[c](f, t); appI18n(f); } }
});
document.addEventListener("change", function(e){
  var t = e.target; if(!inApp(t)) return;
  if(t.name === "photoFile"){ pickPhoto(t); return; }
  if(t.name === "ucPhotoFile"){ compressImg(t.files && t.files[0], function(data){ col("users").doc(S.user.uid).update({photo: data}).then(function(){ if(S.profile) S.profile.photo = data; render(true); toast("প্রোফাইল ছবি আপলোড হয়েছে।"); }).catch(ERR); }); t.value = ""; return; }
  if(t.name === "files" && $("dropTxt")){ $("dropTxt").textContent = t.files.length ? bnd(t.files.length) + "টি ছবি নির্বাচিত" : "এখানে চাপ দিয়ে ছবি বেছে নিন"; return; }
  if(t.name === "bdPhotoFile" || t.name === "pfPhotoFile") audBegin("photo");
  if(t.name === "bdPhotoFile"){ var bid = t.getAttribute("data-id"); compressImg(t.files && t.files[0], function(data){ col("board").doc(bid).update({photo: data}).then(function(){ toast("পর্ষদ সদস্যের ছবি আপলোড হয়েছে।"); }).catch(ERR); }); t.value = ""; return; }
  if(t.name === "pfPhotoFile"){ var id = t.getAttribute("data-id"); compressImg(t.files && t.files[0], function(data){ col("members").doc(id).update({photo: data}).then(function(){ toast("ছবি আপলোড হয়েছে।"); }).catch(ERR); }); t.value = ""; return; }
  if(t.getAttribute("data-bind") && !t.getAttribute("data-live")){ S[t.getAttribute("data-bind")] = t.value; render(true); return; }
  var f = t.form; if(f){ var c = f.getAttribute("data-calc"); if(c && CALC[c]){ CALC[c](f, t); appI18n(f); } }
});
document.addEventListener("keydown", function(e){ if(e.key === "Escape"){ closeM(); if($("app")) $("app").classList.remove("sbo"); } });

/* =================== PUBLIC WEBSITE =================== */
function showModal(which){ if(which === "register") which = "login"; $("authModal").classList.add("on"); $("loginForm").classList.toggle("hide", which !== "login");  if($("resetForm")){ $("resetForm").classList.toggle("hide", which !== "reset"); if(which === "reset"){ $("rsOk").classList.add("hide"); $("rsEmail").value = $("liEmail").value.trim(); } } setTimeout(function(){ var i = $(which === "login" ? "liEmail" : "rsEmail"); if(i) i.focus(); }, 60); }
function closeAuth(force){ if(window.KH_APP && !S.user && !force) return; $("authModal").classList.remove("on"); }
document.addEventListener("click", function(e){
  var el = e.target.closest && e.target.closest("[data-open],[data-go],[data-close]");
  if(!el || inApp(el)) return;
  if(el.hasAttribute("data-close")){ closeAuth(); return; }
  if(el.hasAttribute("data-go")){ $("mainNav").classList.remove("open"); return; }
  var o = el.getAttribute("data-open");
  if(o === "apply"){ if(S.user){ enterApp("apply"); } else { S.after = "apply"; showModal("login"); toast("ঋণ আবেদনের জন্য আগে লগইন করুন।"); } return; }
  if(o === "login" && S.user){ enterApp(); return; }
  showModal(o);
});
$("authModal").addEventListener("click", function(e){ if(e.target === this) closeAuth(); });
$("burger").onclick = function(){ var n = $("mainNav"), ml = $("mnLogin"); if(ml && $("loginTxt")) ml.querySelector("span").textContent = $("loginTxt").textContent; n.classList.toggle("open"); };
(function(){ var n = $("mainNav"); if(!n || $("mnLogin")) return; var a = document.createElement("a"); a.id = "mnLogin"; a.className = "mn-login"; a.href = "#"; a.innerHTML = '<i class="fa-solid fa-user-lock"></i><span>' + ($("loginTxt") ? $("loginTxt").textContent : "সদস্য লগইন") + '</span>'; a.onclick = function(e){ e.preventDefault(); n.classList.remove("open"); $("btnLogin").click(); }; n.appendChild(a); })();
$("btnLogin").onclick = function(){ if(S.user) enterApp(); else showModal("login"); };
$("btnApplyTop").onclick = function(){ if(S.user) enterApp("apply"); else { S.after = "apply"; showModal("login"); toast("ঋণ আবেদনের জন্য আগে লগইন করুন।"); } };
if($("yr")) $("yr").textContent = T(bnd(new Date().getFullYear()), String(new Date().getFullYear()));

function calcPub(){ var a = Math.max(0, +$("cAmt").value || 0), m = +$("cMon").value || 1; $("cInst").textContent = "৳ " + bnN(Math.ceil(a / m)); $("cTot").textContent = "৳ " + bnN(a); }
$("cAmt").oninput = calcPub; $("cMon").onchange = calcPub; calcPub();

function animate(el, to, isTk){ el.textContent = isTk ? "৳ " + bnN(to) : bnN(to); return; var dur = 1200, t0 = null; function step(t){ if(!t0) t0 = t; var p = Math.min(1, (t - t0) / dur), v = Math.round(to * p); el.textContent = isTk ? "৳ " + bnN(v) : bnN(v); if(p < 1) requestAnimationFrame(step); } requestAnimationFrame(step); }
function setStats(s){ S.pubStats = s; var els = document.querySelectorAll("[data-stat]"); for(var i = 0; i < els.length; i++){ var k = els[i].getAttribute("data-stat"); animate(els[i], +(s[k] || 0), els[i].hasAttribute("data-tk")); } }

var EN = {"নতুন": "New", "সদস্য নিবন্ধন চলছে — শিক্ষকদের জন্য সম্পূর্ণ সুদমুক্ত ঋণ সুবিধা": "Membership registration is open — completely interest-free loans for teachers", "এখনই নিবন্ধন করুন": "Register now", "করযে হাসানাহ": "Karz Hasanah", "হোম": "Home", "ঋণ সেবা": "Loans", "কিস্তি হিসাব": "Calculator", "নোটিশ": "Notices", "গ্যালারি": "Gallery", "আমাদের সম্পর্কে": "About Us", "যোগাযোগ": "Contact", "ঋণ আবেদন": "Apply for Loan", "সদস্য লগইন": "Member Login", "সর্বশেষ": "Latest", "ড্যাশবোর্ড": "Dashboard", "টিচার্স ওয়েলফেয়ার করযে হাসানাহ-তে আপনাকে স্বাগতম — শিক্ষকদের জন্য সুদমুক্ত ঋণ ও সঞ্চয় সেবা।": "Welcome to Teachers Welfare Karz Hasanah — interest-free loans and savings for teachers.", "শরিয়াহসম্মত · সুদমুক্ত · স্বচ্ছ": "SHARIAH-COMPLIANT · INTEREST-FREE · TRANSPARENT", "শিক্ষকদের জন্য": "For Teachers", "সুদমুক্ত": "Interest-free", "আর্থিক": "Financial", "সহায়তা ও সঞ্চয়": "Support & Savings", "টিচার্স ওয়েলফেয়ার করযে হাসানাহ — সদস্যদের সঞ্চয় থেকেই প্রয়োজনের সময় সদস্যদের পাশে দাঁড়ানো। কোনো সুদ নেই, কোনো লুকানো চার্জ নেই।": "Teachers Welfare Karz Hasanah — members' own savings standing by members in times of need. No interest, no hidden charges.", "ঋণ আবেদন করুন": "Apply for a Loan", "সদস্য হোন": "Become a Member", "০% সুদ": "0% Interest", "মূল টাকাই ফেরত": "Repay only the principal", "শরিয়াহসম্মত": "Shariah-compliant", "হালাল লেনদেন": "Halal transactions", "দ্রুত অনুমোদন": "Quick Approval", "অনলাইন আবেদন": "Apply online", "স্বচ্ছ হিসাব": "Transparent Accounts", "সবার জন্য উন্মুক্ত": "Open to all members", "সদস্য": "Member", "শিক্ষক সদস্য": "Teacher Member", "সুদের হার": "Interest rate", "সঞ্চয় বৃদ্ধি": "Savings growth", "নিরাপদ": "Secure", "স্বচ্ছ": "Transparent", "মাসিক কিস্তি": "Monthly installment", "সমান কিস্তি": "Equal installments", "লেনদেন": "Transactions", "ঋণ অনুমোদিত": "Loan approved", "পোর্টালেই জানুন": "See it on the portal", "আমাদের মূলনীতি": "OUR PRINCIPLES", "শরিয়াহ নির্দেশিত": "Shariah guided", "সম্পূর্ণ সুদমুক্ত": "Fully interest-free", "পারস্পরিক কল্যাণ": "Mutual welfare", "তথ্যের গোপনীয়তা": "Data privacy", "শিক্ষক পরিচালিত": "Run by teachers", "আমাদের সেবা": "OUR SERVICES", "প্রয়োজন অনুযায়ী": "Need-based", "ঋণ": "Loans", "কিস্তি হিসাব করুন": "Calculate installment", "চিকিৎসা ঋণ": "Medical Loan", "অসুস্থতা, অপারেশন ও জরুরি চিকিৎসা ব্যয়ে": "For illness, surgery and emergency treatment", "শিক্ষা ঋণ": "Education Loan", "সন্তানের ভর্তি, বই ও পরীক্ষার ফি মেটাতে": "For children's admission, books and exam fees", "গৃহ মেরামত": "Home Repair", "বাড়ি মেরামত ও প্রয়োজনীয় সংস্কার কাজে": "For house repair and essential renovation", "বিবাহ ঋণ": "Marriage Loan", "সুন্নাহসম্মত বিবাহের ব্যয়ে সহায়তা": "Support for Sunnah-compliant wedding costs", "ক্ষুদ্র ব্যবসা": "Small Business", "পরিবারের আয় বাড়াতে হালাল উদ্যোগে": "For halal ventures to raise family income", "জরুরি সহায়তা": "Emergency Aid", "দুর্ঘটনা ও হঠাৎ আর্থিক সংকটে দ্রুত": "Quick help in accidents and sudden crises", "বাস্তব হিসাব": "REAL NUMBERS", "পূর্ণ স্বচ্ছতা,": "Full transparency,", "প্রতিটি টাকার হিসাব": "every taka accounted for", "সদস্যদের সঞ্চয় ও বিতরণ করা প্রতিটি ঋণের হিসাব কমিটি নিয়মিত হালনাগাদ করে।": "The committee regularly updates the accounts of members' savings and every loan disbursed.", "নোটিশ দেখুন": "View notices", "সক্রিয় সদস্য": "Active members", "মোট সঞ্চয়": "Total savings", "মোট ঋণ বিতরণ": "Total loans disbursed", "চলমান ঋণ": "Running loans", "হাদিসের আলো": "LIGHT OF HADITH", "“যে ব্যক্তি কোনো মুমিনের দুনিয়ার একটি কষ্ট দূর করে দেয়, আল্লাহ কিয়ামতের দিন তার একটি কষ্ট দূর করে দেবেন।”": "“Whoever relieves a believer of one of the hardships of this world, Allah will relieve him of one of the hardships of the Day of Resurrection.”", "সহিহ মুসলিম": "Sahih Muslim", "হাদিস নং ২৬৯৯": "Hadith no. 2699", "সহজ প্রক্রিয়া": "SIMPLE PROCESS", "৪টি ধাপে করযে হাসানাহ ঋণ": "Karz Hasanah loan in 4 steps", "নিবন্ধন থেকে ঋণ গ্রহণ — পুরো প্রক্রিয়া অনলাইনে, স্বচ্ছভাবে।": "From registration to receiving the loan — the whole process online and transparent.", "সদস্য নিবন্ধন": "Member Registration", "অনলাইনে নিবন্ধন করুন। কমিটি যাচাই করে সদস্যপদ সক্রিয় করবে।": "Register online. The committee verifies and activates your membership.", "লগইন করে ঋণের ধরন, পরিমাণ ও কিস্তির মেয়াদ দিয়ে আবেদন করুন।": "Log in and apply with the loan type, amount and installment period.", "যাচাই ও অনুমোদন": "Review & Approval", "কমিটির সিদ্ধান্ত — অনুমোদন বা কারণসহ প্রত্যাখ্যান — পোর্টালেই দেখবেন।": "See the committee's decision — approval, or rejection with reason — right on the portal.", "গ্রহণ ও পরিশোধ": "Receive & Repay", "অর্থ গ্রহণ করুন এবং সমান মাসিক কিস্তিতে বিনা সুদে পরিশোধ করুন।": "Receive the money and repay in equal monthly installments with no interest.", "পরিকল্পনা করুন": "PLAN AHEAD", "কিস্তি হিসাব ও যোগ্যতা": "Installments & Eligibility", "কিস্তি ক্যালকুলেটর": "Installment Calculator", "ঋণের পরিমাণ (টাকা)": "Loan amount (Taka)", "পরিশোধের মেয়াদ (মাস)": "Repayment period (months)", "৩ মাস": "3 months", "৬ মাস": "6 months", "১০ মাস": "10 months", "১২ মাস": "12 months", "১৮ মাস": "18 months", "২৪ মাস": "24 months", "সুদ / মুনাফা": "Interest / profit", "মোট পরিশোধ": "Total repayment", "ঋণ পাওয়ার শর্তাবলি": "Loan Eligibility", "সংগঠনের সক্রিয় ও নিয়মিত সঞ্চয়কারী সদস্য হতে হবে": "Must be an active member who saves regularly", "ন্যূনতম নির্দিষ্ট মাস নিয়মিত মাসিক সঞ্চয় জমা থাকতে হবে": "Must have regular monthly savings for the minimum required months", "পূর্বের কোনো ঋণ বকেয়া থাকা যাবে না": "No outstanding previous loan", "একজন সদস্যকে জামিনদার হিসেবে থাকতে হবে": "One member must stand as guarantor", "ঋণ কেবল হালাল ও প্রকৃত প্রয়োজনে ব্যবহার করতে হবে": "The loan must be used only for halal and genuine needs", "নির্ধারিত তারিখে মাসিক কিস্তি পরিশোধে অঙ্গীকারবদ্ধ থাকতে হবে": "Must commit to paying monthly installments on schedule", "আবেদন করুন": "Apply now", "নোটিশ বোর্ড": "NOTICE BOARD", "সর্বশেষ ঘোষণা": "Latest Announcements", "এখনো কোনো নোটিশ নেই।": "No notices yet.", "হোমে ফিরুন": "Back to home", "ফটো গ্যালারি": "PHOTO GALLERY", "আমাদের": "Our", "প্রকল্প ও কার্যক্রম": "Projects & Activities", "সংগঠনের সকল প্রকল্প, সভা ও কার্যক্রমের ছবি এক জায়গায়।": "Photos of all our projects, meetings and activities in one place.", "এখনো কোনো ছবি যুক্ত হয়নি।": "No photos added yet.", "সব ছবি দেখুন": "View all photos", "শিক্ষকদের দ্বারা,": "By teachers,", "লক্ষ্য ও উদ্দেশ্য": "Mission & Purpose", "টিচার্স ওয়েলফেয়ার করযে হাসানাহ একটি অলাভজনক, সুদমুক্ত পারস্পরিক সহায়তা তহবিল। সদস্য শিক্ষকদের মাসিক সঞ্চয় একত্র করে প্রয়োজনের সময় সদস্যদেরই করযে হাসানাহ (উত্তম ঋণ) প্রদান করা হয় — কোনো সুদ, মুনাফা বা লুকানো চার্জ ছাড়া।": "Teachers Welfare Karz Hasanah is a non-profit, interest-free mutual support fund. The monthly savings of member teachers are pooled, and in times of need Karz Hasanah (a benevolent loan) is given to the members themselves — with no interest, profit or hidden charges.", "আমাদের নীতি": "Our Principles", "সম্পূর্ণ সুদমুক্ত ও শরিয়াহসম্মত লেনদেন": "Fully interest-free, Shariah-compliant transactions", "প্রতিটি টাকার স্বচ্ছ হিসাব, সদস্যদের জন্য উন্মুক্ত": "Transparent accounts for every taka, open to members", "সদস্যদের তথ্যের গোপনীয়তা রক্ষা": "Protecting members' privacy", "নেতৃত্ব": "LEADERSHIP", "পরিচালনা কমিটি": "Managing Committee", "নাম লিখুন": "Name", "সভাপতি": "President", "সাধারণ সম্পাদক": "General Secretary", "মো. সাইফুল ইসলাম": "Md. Saiful Islam", "কোষাধ্যক্ষ": "Treasurer", "জিজ্ঞাসা": "FAQ", "সাধারণ প্রশ্নোত্তর": "Frequently Asked Questions", "করযে হাসানাহ ঋণে কি কোনো সুদ বা সার্ভিস চার্জ আছে?": "Is there any interest or service charge on a Karz Hasanah loan?", "না। যত টাকা ঋণ নেবেন, ঠিক তত টাকাই কিস্তিতে ফেরত দেবেন। কোনো সুদ, মুনাফা বা অতিরিক্ত চার্জ নেই।": "No. You repay exactly the amount you borrow, in installments. There is no interest, profit or extra charge.", "কে সদস্য হতে পারবেন?": "Who can become a member?", "সংশ্লিষ্ট প্রতিষ্ঠানের শিক্ষক-শিক্ষিকারা নিবন্ধন করে কমিটির অনুমোদন সাপেক্ষে সদস্য হতে পারবেন।": "Teachers of the participating institutions can register and become members subject to committee approval.", "ঋণ অনুমোদনে কত সময় লাগে?": "How long does loan approval take?", "সাধারণত কমিটির পরবর্তী সভায় সিদ্ধান্ত হয়। জরুরি চিকিৎসা ঋণ অগ্রাধিকার পায়। অবস্থা পোর্টালে সরাসরি দেখা যাবে।": "Usually decided at the next committee meeting. Emergency medical loans get priority. You can track the status on the portal.", "কিস্তি দিতে দেরি হলে কি জরিমানা হবে?": "Is there a penalty for late installments?", "সুদ বা আর্থিক জরিমানা নেওয়া হয় না। তবে নিয়মিত কিস্তি না দিলে ভবিষ্যৎ ঋণ পাওয়ার যোগ্যতা স্থগিত হতে পারে।": "No interest or financial penalty is charged. However, irregular payment may suspend eligibility for future loans.", "আমার সঞ্চয়ের হিসাব কীভাবে দেখব?": "How can I see my savings account?", "সদস্য লগইন করে ড্যাশবোর্ডে আপনার সঞ্চয় স্থিতি, ঋণের অবস্থা ও রসিদ দেখতে পারবেন।": "Log in as a member to see your savings balance, loan status and receipts on the dashboard.", "আমাদের সাথে যোগাযোগ করুন": "Get in touch", "ঠিকানা": "Address", "এখানে আপনার ঠিকানা লিখুন": "Your address here", "মোবাইল": "Mobile", "ইমেইল": "Email", "অফিস সময়": "Office hours", "শনি – বৃহস্পতি, সকাল ৯টা – বিকাল ৪টা": "Sat – Thu, 9 AM – 4 PM", "বার্তা পাঠান": "Send a message", "আপনার নাম": "Your name", "মোবাইল নম্বর": "Mobile number", "বার্তা": "Message", "আজই সদস্য হোন": "Become a member today", "ইমেইল দিয়ে নিবন্ধন শুরু করুন — অনুমোদনের পর সঞ্চয়, ঋণ ও নোটিশ সবই পাবেন অনলাইনে।": "Start registering with your email — after approval, get your savings, loans and notices all online.", "নিবন্ধন শুরু": "Get started", "শিক্ষকদের পারস্পরিক কল্যাণে সুদমুক্ত, স্বচ্ছ ও শরিয়াহসম্মত আর্থিক সহায়তা।": "Interest-free, transparent and Shariah-compliant financial support for the mutual welfare of teachers.", "সংগঠন": "Organization", "প্রশ্নোত্তর": "FAQ", "লগইন": "Log in", "নিবন্ধন": "Register", "টিচার্স ওয়েলফেয়ার করযে হাসানাহ · সর্বস্বত্ব সংরক্ষিত": "Teachers Welfare Karz Hasanah · All rights reserved", "পাসওয়ার্ড": "Password", "পাসওয়ার্ড ভুলে গেছেন?": "Forgot password?", "নতুন নিবন্ধন": "New registration", "পূর্ণ নাম": "Full name", "প্রতিষ্ঠান / স্কুল": "Institution / School", "পাসওয়ার্ড (কমপক্ষে ৬ অক্ষর)": "Password (at least 6 characters)", "নিবন্ধন করুন": "Register", "আগে থেকেই সদস্য?": "Already a member?", "লগইন করুন": "Log in", "আপনার ইমেইল লিখুন": "Enter your email", "পাসওয়ার্ড রিসেট": "Reset Password", "আপনার নিবন্ধিত ইমেইল দিন। পাসওয়ার্ড পরিবর্তনের একটি লিংক ইমেইলে পাঠানো হবে।": "Enter your registered email. We will send you a link to set a new password.", "রিসেট লিংক পাঠান": "Send reset link", "লিংক পাঠানো হয়েছে! ইমেইলের Inbox বা Spam ফোল্ডার দেখুন।": "Link sent! Check your email Inbox or Spam folder.", "← লগইনে ফিরে যান": "← Back to login", "চিকিৎসা ঋণ ": "Medical Loan", "ঋণ সেবা ": "Loans", "বিবাহ ঋণ ": "Marriage Loan", "শিক্ষা ঋণ ": "Education Loan", "পরিচালনা কমিটি ": "Managing Committee", "নোটিশ বোর্ড ": "Notice board", "কিস্তি হিসাব ": "Calculator", "ঋণ আবেদন ": "Apply for loan", "আমাদের সম্পর্কে ": "About us"};
EN["নীতিমালা"] = "Policies"; EN["Google দিয়ে লগইন"] = "Sign in with Google"; EN["অথবা"] = "or"; (function(o){ for(var k in o) EN[k] = o[k]; })({"সুদমুক্ত": "Interest-free", "শিক্ষকদের জন্য সম্পূর্ণ সুদমুক্ত করযে হাসানাহ সুবিধা": "Completely interest-free Karz Hasanah for teachers", "সদস্য লগইন": "Member Login", "সদস্য হতে যোগাযোগ": "Contact to join", "সদস্যপদ থেকে ঋণ গ্রহণ — পুরো প্রক্রিয়া স্বচ্ছভাবে।": "From membership to receiving a loan — a fully transparent process.", "সদস্যপদ গ্রহণ": "Become a member", "কমিটির কাছে সদস্য ফরম জমা দিন। যাচাইয়ের পর কমিটি আপনার লগইন অ্যাকাউন্ট খুলে দেবে।": "Submit the membership form to the committee. After verification, the committee will open your login account.", "সদস্য হতে চান?": "Want to become a member?", "অনলাইনে নতুন নিবন্ধন করা যায় না। কমিটির সাথে যোগাযোগ করুন — অনুমোদনের পর আপনার লগইন অ্যাকাউন্ট খুলে দেওয়া হবে।": "Online registration is not available. Please contact the committee — your login account will be opened after approval.", "যোগাযোগ করুন": "Contact us", "লগইন অ্যাকাউন্ট নেই? কমিটি / কোষাধ্যক্ষের সাথে যোগাযোগ করুন।": "No login account? Please contact the committee / treasurer.", "সংশ্লিষ্ট প্রতিষ্ঠানের শিক্ষক-শিক্ষিকারা কমিটির কাছে সদস্য ফরম জমা দিয়ে অনুমোদন সাপেক্ষে সদস্য হতে পারবেন। লগইন অ্যাকাউন্ট কমিটিই খুলে দেয়।": "Teachers of the participating institutions can become members by submitting the membership form to the committee, subject to approval. The committee opens the login account."}); EN["নীতিমালা ও শর্তাবলি"] = "Terms & Policies";
var ORIG = (typeof WeakMap !== "undefined") ? new WeakMap() : null;
function i18n(root){
  if(!ORIG) return;
  var roots = root ? [root] : [document.querySelector(".topbar"), $("hdr"), document.querySelector(".ticker"), $("publicView"), document.querySelector("footer.ft"), $("authModal")];
  roots.forEach(function(r){
    if(!r) return;
    var w = document.createTreeWalker(r, NodeFilter.SHOW_TEXT, null), n;
    while((n = w.nextNode())){
      var pn = n.parentNode && n.parentNode.nodeName; if(pn === "SCRIPT" || pn === "STYLE") continue;
      if(!ORIG.has(n)){ if(!/[\u0980-\u09FF]/.test(n.nodeValue)) continue; ORIG.set(n, n.nodeValue); }
      var o = ORIG.get(n);
      if(isEN()){ var k = o.replace(/\s+/g, " ").trim(), tr = EN[k], lead = (o.match(/^\s*/) || [""])[0], trail = (o.match(/\s*$/) || [""])[0]; n.nodeValue = tr !== undefined ? lead + tr + trail : enD(o); }
      else n.nodeValue = o;
    }
    Array.prototype.forEach.call(r.querySelectorAll("[placeholder],[title],[aria-label]"), function(el){
      ["placeholder","title","aria-label"].forEach(function(a){
        var v = el.getAttribute(a), key = "__i18n_" + a; if(v == null) return;
        if(el[key] === undefined){ if(!/[\u0980-\u09FF]/.test(v)) return; el[key] = v; }
        el.setAttribute(a, isEN() ? (EN[el[key]] !== undefined ? EN[el[key]] : enD(el[key])) : el[key]);
      });
    });
  });
}
function setLang(l){
  LANG = l; ls("kh-lang", l);
  document.documentElement.lang = l === "en" ? "en" : "bn"; document.body.classList.toggle("en", l === "en");
  var b = $("lngBtn"); if(b){ b.classList.toggle("en", l === "en"); }
  try{ if(auth) auth.languageCode = l === "en" ? "en" : "bn"; }catch(_){}
  renderPublicNotices(); renderPublicGallery(); renderPublicBoard(); setStats(S.pubStats || {}); calcPub(); if(S.termsPage) renderTerms(); if(S.privPage) renderPrivacy();
  if($("loginTxt")) $("loginTxt").textContent = S.user ? T("ড্যাশবোর্ড", "Dashboard") : T("সদস্য লগইন", "Member Login");
  if($("yr")) $("yr").textContent = T(bnd(new Date().getFullYear()), String(new Date().getFullYear()));
  fillContact(); i18n(); waFloat(); if(S.started && !$("app").classList.contains("hide")) render(true);
}
if($("lngBtn")) $("lngBtn").onclick = function(){ setLang(isEN() ? "bn" : "en"); };
var navLinks = document.querySelectorAll("#mainNav a"), spyIds = ["home","services","calculator","notices","gallery","about","contact"];
window.addEventListener("scroll", function(){
  if($("publicView").classList.contains("hide") || document.body.classList.contains("in-app")) return;
  $("hdr") && $("hdr").classList.toggle("sc", window.scrollY > 8);
  if(document.body.classList.contains("pg-privacy")){ for(var q3 = 0; q3 < navLinks.length; q3++) navLinks[q3].classList.remove("on"); return; }
  if(document.body.classList.contains("pg-terms")){ for(var q2 = 0; q2 < navLinks.length; q2++) navLinks[q2].classList.toggle("on", navLinks[q2].getAttribute("href") === "#terms"); return; }
  if(document.body.classList.contains("pg-gal")){ for(var q = 0; q < navLinks.length; q++) navLinks[q].classList.toggle("on", navLinks[q].getAttribute("href") === "#gallery"); return; }
  var curId = "home";
  for(var i = 0; i < spyIds.length; i++){ var el = $(spyIds[i]); if(el && el.getBoundingClientRect().top < 140) curId = spyIds[i]; }
  for(var j = 0; j < navLinks.length; j++) navLinks[j].classList.toggle("on", navLinks[j].getAttribute("href") === "#" + curId);
}, {passive: true});

function renderPublicNotices(){
  var html = "", tick = [];
  S.notices.slice(0, 6).forEach(function(n){ tick.push(n.title); html += '<article class="nc"><div class="nc-img"><i class="fa-solid fa-bullhorn"></i></div><div class="nc-b"><span class="pill">' + T("নোটিশ", "Notice") + '</span><h4>' + esc(n.title) + '</h4><p>' + esc(n.body) + '</p>' + noticeAtt(n, true) + '<small><i class="fa-regular fa-calendar"></i> ' + pubDate(tsDate(n.createdAt)) + (hijriT(tsDate(n.createdAt)) ? ' · ' + hijriT(tsDate(n.createdAt)) : '') + '</small></div></article>'; });
  $("noticeList").innerHTML = html || '<div class="empty">' + T("এখনো কোনো নোটিশ নেই।", "No notices yet.") + '</div>'; reveal($("noticeList"));
  if(tick.length) $("tickerText").textContent = tick.join("   ◆   ");
}
/* ---------- public terms & policies page ---------- */
var MAX_MONTHLY = 100000;
var POL_G = {
  dep: ["জমা ও করয", "Deposits & Karz"],
  rep: ["পরিশোধ ও জরিমানা", "Repayment & Penalty"],
  nom: ["নমিনি", "Nominees"],
  mem: ["সদস্য ও চুক্তি", "Membership & Agreement"],
  gov: ["স্বচ্ছতা ও তদারকি", "Transparency & Oversight"]
};
var POL_INTRO = ["এই প্রকল্প শুধুমাত্র আল্লাহ তা‘আলার সন্তুষ্টি অর্জনের উদ্দেশ্যে পরিচালিত হবে। এখানে দায়িত্বপ্রাপ্ত কোনো ব্যক্তি আর্থিকভাবে বেতনভুক্ত হবেন না।",
  "This project shall be operated solely for the purpose of attaining the pleasure of Allah Almighty. No individual assigned to this project shall receive any financial salary or remuneration."];
var POLICY = [
  {g: "dep", ic: "fa-coins",
    bn: {t: "মাসিক জমা ও ঋণের সীমা", p: ["একজন গ্রাহক মাসিক সর্বনিম্ন ১০০ টাকা এবং সর্বোচ্চ ১,০০,০০০ (এক লক্ষ) টাকা জমা করতে পারবেন। গ্রাহক তার মোট ব্যালেন্সের সর্বোচ্চ চার গুণ পর্যন্ত করযে হাসানাহ গ্রহণ করতে পারবেন (শর্তসাপেক্ষে)।"], n: [["info", "বিশেষ নির্দেশনা:", "হিসাবরক্ষককে নিশ্চিত করতে হবে যে, যাদের নমিনি হিসেবে দেওয়া হবে তাদের নামে অন্য কোনো করয চলমান নেই।"]]},
    en: {t: "Monthly Deposit & Loan Limit", p: ["A member may deposit a minimum of BDT 100 and a maximum of BDT 1,00,000 (one lakh) per month. A member may receive Karz Hasanah up to a maximum of four times their total balance (subject to conditions)."], n: [["info", "Special Instruction:", "The accountant must ensure that the nominees provided are not currently involved in any other active Karz Hasanah account."]]}},
  {g: "rep", ic: "fa-triangle-exclamation", steps: 1,
    bn: {t: "কিস্তি পরিশোধে ব্যর্থতা সংক্রান্ত নীতি", p: ["কোনো গ্রাহক নির্ধারিত সময়ে টাকা পরিশোধে ব্যর্থ হলে—"], li: [["৩০ দিন পর", "প্রথম নমিনির একাউন্ট থেকে টাকা সমন্বয় করা হবে।"], ["দ্বিতীয় মাসে", "তখনও পরিশোধ না হলে দ্বিতীয় নমিনির একাউন্ট থেকে সমন্বয় করা হবে।"], ["তৃতীয় মাসে", "তখনও ব্যর্থ হলে তৃতীয় নমিনির একাউন্ট থেকে সমন্বয় করা হবে।"], ["চতুর্থ মাসে", "গ্রাহকের নিজের একাউন্ট থেকে সমন্বয় করা হবে।"]], n: [["warn", "সতর্কতা:", "নমিনি অবশ্যই বিশ্বস্ত ব্যক্তি হতে হবে।"]]},
    en: {t: "Policy Regarding Failure to Repay Installments", p: ["If a member fails to repay within the specified time:"], li: [["After 30 days", "The amount will be adjusted from the first nominee’s account."], ["Second month", "If still unpaid, the amount will be adjusted from the second nominee’s account."], ["Third month", "If still unpaid, the amount will be adjusted from the third nominee’s account."], ["Fourth month", "The amount will be adjusted from the member’s own account."]], n: [["warn", "Warning:", "Nominees must be trustworthy individuals."]]}},
  {g: "dep", ic: "fa-calendar-check",
    bn: {t: "মাসিক জমা ও বিলম্ব জরিমানা", p: ["প্রতি মাসের ৩০ তারিখ পর্যন্ত মাসিক অর্থ জমা নেওয়া হবে। ৩০ তারিখ রাত ১২টার পর (১ তারিখ শুরু হলে) বিলম্ব হিসেবে ধরা হবে।"], n: [["warn", "বিলম্ব জরিমানা:", "সর্বোচ্চ ৫০ টাকা।"]]},
    en: {t: "Monthly Deposit Deadline & Late Penalty", p: ["Monthly deposits must be submitted by the 30th of every month. After 12:00 AM following the 30th (beginning of the 1st), it shall be considered delayed."], n: [["warn", "Late penalty:", "Maximum BDT 50."]]}},
  {g: "rep", ic: "fa-circle-minus",
    bn: {t: "নেগেটিভ মার্ক নীতি", p: ["নির্ধারিত সময়ে কিস্তি প্রদান করতে ব্যর্থ হলে গ্রাহকের একাউন্টে নেগেটিভ ইমপ্যাক্ট (নেগেটিভ মার্ক) যুক্ত হবে।", "এর ফলে গ্রাহককে প্রতিষ্ঠানের নিয়ম অনুযায়ী নির্দিষ্ট সময় অপেক্ষা করতে হবে, যা শাস্তিমূলক ব্যবস্থা হিসেবে গণ্য হবে। এ সংক্রান্ত দায়ভার সম্পূর্ণভাবে গ্রাহকের।"]},
    en: {t: "Negative Mark Policy", p: ["Failure to repay installments on time will result in a negative impact (negative mark) on the member’s account.", "As a consequence, the member may be required to wait for a specified period according to the institution’s policy, which shall be considered a disciplinary measure. The member shall bear full responsibility in this regard."]}},
  {g: "nom", ic: "fa-user-shield",
    bn: {t: "নমিনি সংক্রান্ত শর্ত", p: ["গ্রাহক করযে হাসানাহ গ্রহণের সময় যে নমিনি নির্ধারণ করবেন—উক্ত নমিনি গ্রাহকের ঋণের মেয়াদ চলাকালীন সময়ে নিজে করযে হাসানাহ গ্রহণ করতে পারবেন না।"]},
    en: {t: "Nominee Restriction Policy", p: ["The nominee designated by a member at the time of receiving Karz Hasanah shall not be eligible to receive Karz Hasanah during the active loan period of that member."]}},
  {g: "gov", ic: "fa-magnifying-glass-chart",
    bn: {t: "অডিট ও কোষাধ্যক্ষের দায়বদ্ধতা", p: ["প্রতি ৬ মাস অন্তর অডিটের মাধ্যমে প্রকল্পের হিসাব যাচাই করা হবে।", "কোষাধ্যক্ষের দায়িত্বে কোনো আর্থিক অসঙ্গতি প্রমাণিত হলে সংশ্লিষ্ট কোষাধ্যক্ষ নিজ তহবিল থেকে জরিমানা প্রদান করতে বাধ্য থাকবেন।", "এবং প্রতি ৬ মাস অন্তর সংক্ষিপ্ত আর্থিক রিপোর্ট সদস্যদের সামনে প্রকাশ করা হবে।"]},
    en: {t: "Audit & Treasurer Accountability", p: ["The project accounts shall be audited once every 6 months.", "If any financial irregularity is proven against the treasurer, the concerned treasurer shall be obligated to compensate the penalty from their personal funds.", "Additionally, a brief financial report shall be presented to members every 6 months."]}},
  {g: "mem", ic: "fa-file-signature",
    bn: {t: "লিখিত চুক্তি বাধ্যতামূলক", p: ["প্রতিটি গ্রাহকের সাথে করযে হাসানাহ গ্রহণের আগে একটি লিখিত চুক্তিপত্র সম্পাদন করতে হবে, যেখানে স্পষ্টভাবে উল্লেখ থাকবে—"], li: ["ঋণের পরিমাণ", "কিস্তির সময়সূচি", "নমিনির সম্মতি", "অন্যান্য প্রাসঙ্গিক শর্তাবলি"]},
    en: {t: "Written Agreement is Mandatory", p: ["Before receiving Karz Hasanah, every member must sign a written agreement clearly mentioning:"], li: ["Loan amount", "Installment schedule", "Nominee consent", "Other relevant conditions"]}},
  {g: "nom", ic: "fa-signature",
    bn: {t: "নমিনির লিখিত সম্মতি", p: ["শুধু নাম দিলেই হবে না—প্রত্যেক নমিনির কাছ থেকে স্বাক্ষরিত সম্মতিপত্র নিতে হবে, যাতে ভবিষ্যতে কোনো বিরোধ না হয়।"]},
    en: {t: "Written Consent of Nominees", p: ["Providing only the nominee’s name shall not be sufficient. A signed consent form must be collected from each nominee to avoid future disputes."]}},
  {g: "rep", ic: "fa-forward-fast",
    bn: {t: "অগ্রিম পরিশোধের সুবিধা", p: ["কোনো গ্রাহক চাইলে নির্ধারিত সময়ের আগেই সম্পূর্ণ বা আংশিক টাকা পরিশোধ করতে পারবেন।"], n: [["ok", "", "এতে কোনো জরিমানা বা অতিরিক্ত চার্জ নেওয়া হবে না।"]]},
    en: {t: "Early Repayment Facility", p: ["A member may repay the loan fully or partially before the scheduled time."], n: [["ok", "", "No penalty or additional charge will be taken for this."]]}},
  {g: "mem", ic: "fa-hand-holding-heart",
    bn: {t: "মৃত্যুবরণ / দুর্ঘটনা সংক্রান্ত নীতি", p: ["গ্রাহক মৃত্যুবরণ করলে বা স্থায়ীভাবে অক্ষম হলে—পরিচালনা কমিটি বিষয়টি মানবিকভাবে পর্যালোচনা করবে।", "প্রয়োজন মনে করলে আংশিক বা পূর্ণ মওকুফের সিদ্ধান্ত নিতে পারবে (বোর্ড অনুমোদন সাপেক্ষে)। এতে প্রকল্পের মানবিক দিক শক্তিশালী হবে।"]},
    en: {t: "Policy Regarding Death or Permanent Disability", p: ["If a member passes away or becomes permanently disabled, the management committee shall review the matter compassionately.", "If deemed necessary, partial or full waiver may be approved (subject to board approval). This strengthens the humanitarian aspect of the project."]}},
  {g: "gov", ic: "fa-comments",
    bn: {t: "অভিযোগ ও আপিল ব্যবস্থা", p: ["প্রতিষ্ঠানের স্বচ্ছতা ও গ্রহণযোগ্যতা বৃদ্ধির লক্ষ্যে গ্রাহকদের জন্য একটি সহজ অভিযোগ / আপিল প্রক্রিয়া চালু থাকবে।"]},
    en: {t: "Complaint & Appeal System", p: ["To enhance institutional transparency and acceptance, a simple complaint and appeal process shall remain available for members."]}},
  {g: "dep", ic: "fa-layer-group",
    bn: {t: "সর্বোচ্চ চলমান ঋণ সীমা", p: ["একজন গ্রাহকের এক সময়ে একটির বেশি সক্রিয় করযে হাসানাহ চালু থাকবে না।", "পূর্বের ঋণ নির্দিষ্ট পর্যায় পর্যন্ত পরিশোধ না হলে নতুন ঋণ দেওয়া হবে না।"]},
    en: {t: "Maximum Active Loan Limit", p: ["A member shall not have more than one active Karz Hasanah at the same time.", "No new loan shall be issued until the previous loan reaches a specified repayment stage."]}},
  {g: "rep", ic: "fa-hourglass-half", opt: 1,
    bn: {t: "গ্রেস পিরিয়ড", p: ["প্রতি কিস্তিতে ২–৩ দিনের একটি গ্রেস পিরিয়ড রাখা যেতে পারে (জরিমানা ছাড়া)।"], n: [["info", "জরুরি অবস্থায়:", "অনিচ্ছাকৃত দেরি হলে গ্রাহক তার কারণ কর্তৃপক্ষকে অবহিত করবেন।"]]},
    en: {t: "Grace Period", p: ["A grace period of 2–3 days may be allowed for each installment without penalty."], n: [["info", "In emergencies:", "If an unintentional delay occurs, the member must inform the authority."]]}},
  {g: "gov", ic: "fa-mosque",
    bn: {t: "শরিয়াহ কমপ্লায়েন্স তদারকি", p: ["প্রকল্পের শরিয়াহসম্মততা বজায় রাখতে একজন পরামর্শক আলেম / শরিয়াহ উপদেষ্টা রাখতে হবে।"]},
    en: {t: "Shariah Compliance Supervision", p: ["To maintain Shariah compliance, a qualified Islamic scholar / Shariah advisor shall be appointed for the project."]}},
  {g: "mem", ic: "fa-id-card",
    bn: {t: "সদস্য যাচাইকরণ (KYC)", p: ["প্রতিটি গ্রাহকের জাতীয় পরিচয়পত্র / জন্মসনদ, মোবাইল নম্বর ও ঠিকানা যাচাই করে রেকর্ড রাখতে হবে।"]},
    en: {t: "Member Verification (KYC)", p: ["Each member’s National ID / Birth Certificate, mobile number and address must be verified and recorded."]}},
  {g: "mem", ic: "fa-bullseye",
    bn: {t: "ব্যবহার উদ্দেশ্য যাচাই", p: ["করযে হাসানাহ শুধুমাত্র হালাল ও প্রয়োজনীয় কাজে ব্যবহার করা যাবে। প্রয়োজনে কমিটি ব্যবহারের উদ্দেশ্য যাচাই করতে পারবে।"]},
    en: {t: "Verification of Usage Purpose", p: ["Karz Hasanah may only be used for halal and necessary purposes. The committee may verify the intended usage if required."]}},
  {g: "mem", ic: "fa-map-location-dot", opt: 2,
    bn: {t: "মাঠ পর্যবেক্ষণ", p: ["বড় অংকের ক্ষেত্রে কমিটির প্রতিনিধি প্রয়োজনে গ্রাহকের অবস্থা সরেজমিনে যাচাই করতে পারবেন।"]},
    en: {t: "Field Verification", p: ["For large amounts, committee representatives may conduct field verification of the member’s condition when necessary."]}},
  {g: "rep", ic: "fa-bell",
    bn: {t: "কিস্তি রিমাইন্ডার ব্যবস্থা", p: ["প্রতি মাসে কিস্তির আগে গ্রাহককে SMS / ইমেইল / মেসেঞ্জারে রিমাইন্ডার দেওয়া হবে।"]},
    en: {t: "Installment Reminder System", p: ["Members shall receive installment reminders every month through SMS, email or Messenger before the due date."]}},
  {g: "gov", ic: "fa-hand-holding-dollar",
    bn: {t: "জরিমানা তহবিলের ব্যবহার", p: ["বিলম্ব জরিমানা থেকে প্রাপ্ত টাকা—"], li: ["কখনো লাভ হিসেবে গণ্য হবে না;", "বরং আলাদা খাতে রেখে গরিবদের সহায়তা / সদকা খাতে ব্যয় করা হবে (শরিয়াহ বিবেচনায়)।"]},
    en: {t: "Use of Penalty Fund", p: ["Money received from late penalties:"], li: ["Shall never be considered profit;", "Instead, it shall be kept in a separate fund and spent on charity / sadaqah or assistance for the poor (considering Shariah guidelines)."]}},
  {g: "mem", ic: "fa-user-slash",
    bn: {t: "সদস্যপদ স্থগিত নীতি", p: ["যে গ্রাহক বারবার নিয়ম ভঙ্গ করবেন, কমিটি তার সদস্যপদ সাময়িক স্থগিত বা বাতিল করতে পারবে।"]},
    en: {t: "Membership Suspension Policy", p: ["If a member repeatedly violates the rules, the committee may temporarily suspend or permanently cancel their membership."]}},
  {g: "gov", ic: "fa-user-lock",
    bn: {t: "তথ্য গোপনীয়তা নীতি", p: ["গ্রাহকের ব্যক্তিগত ও আর্থিক তথ্য গোপন রাখা বাধ্যতামূলক। কেবল অনুমোদিত দায়িত্বশীলরাই তা দেখতে পারবেন।"]},
    en: {t: "Confidentiality Policy", p: ["Members’ personal and financial information must remain confidential. Only authorized responsible persons shall have access to such information."]}},
  {g: "gov", ic: "fa-database",
    bn: {t: "ডিজিটাল হিসাব সংরক্ষণ", p: ["সব লেনদেন সম্ভব হলে এক্সেল / সফটওয়্যারে রসিদ নম্বর ও তারিখসহ সংরক্ষণ করতে হবে।"]},
    en: {t: "Digital Record Preservation", p: ["All transactions should preferably be preserved digitally through Excel / software, including receipt number and date."]}},
  {g: "dep", ic: "fa-list-ol",
    bn: {t: "ফান্ড সংকট নীতি", p: ["তহবিলে পর্যাপ্ত অর্থ না থাকলে আবেদনগুলো সিরিয়াল অনুযায়ী অপেক্ষমাণ তালিকায় রাখা হবে।"]},
    en: {t: "Fund Shortage Policy", p: ["If sufficient funds are unavailable, applications shall be placed on a waiting list according to serial priority."]}},
  {g: "gov", ic: "fa-pen-to-square",
    bn: {t: "নিয়ম পরিবর্তন ধারা", p: ["প্রয়োজনে পরিচালনা কমিটি শরিয়াহ ও বাস্তবতার আলোকে নীতিমালা সংশোধন / পরিবর্তন করতে পারবে, তবে সদস্যদের অবশ্যই অবহিত করতে হবে।"]},
    en: {t: "Amendment Clause", p: ["If necessary, the management committee may revise or modify the policies in accordance with Shariah and practical considerations, provided that members are duly informed."]}}
];
/* short Bangla lines for the dashboard / loan application */
function policyShort(){ return POLICY.map(function(x){ var b = x.bn, li = (b.li || []).map(function(l){ return typeof l === "string" ? l : l[0] + " " + l[1]; }); return b.t + " — " + b.p.join(" ") + (li.length ? " " + li.join("; ") : "") + (b.n || []).map(function(n){ return " " + (n[1] ? n[1] + " " : "") + n[2]; }).join(""); }); }

S.termsPage = false; S.tf = "all"; S.tq = "";
function nn(i){ var s = (i < 10 ? "0" : "") + i; return isEN() ? s : bnd(s); }
function renderTerms(){
  var w = $("termsWrap"); if(!w) return;
  var L = isEN() ? "en" : "bn", logo = DEF.logo || "";
  var hl = [["fa-coins", T("৳১০০ – ৳১ লক্ষ", "৳100 – ৳1 lakh"), T("মাসিক জমার সীমা", "Monthly deposit range")],
    ["fa-layer-group", T("৪ গুণ", "4×"), T("ব্যালেন্সের সর্বোচ্চ করয", "Max Karz of total balance")],
    ["fa-calendar-check", T("৩০ তারিখ", "30th"), T("মাসিক জমার শেষ সময়", "Monthly deposit deadline")],
    ["fa-scale-balanced", T("৳৫০", "৳50"), T("সর্বোচ্চ বিলম্ব জরিমানা", "Maximum late penalty")]];
  var chips = [["all", T("সব ধারা", "All clauses")]].concat(Object.keys(POL_G).map(function(k){ return [k, POL_G[k][L === "en" ? 1 : 0]]; }));
  var h = '<div class="tc-hero">' +
    '<div class="tc-hl-l"><a class="tc-back" href="#home"><i class="fa-solid fa-arrow-left"></i> ' + T("হোমে ফিরুন", "Back to home") + '</a>' +
    '<span class="tc-eb"><i class="fa-solid fa-scroll"></i> ' + T("নীতিমালা ও শর্তাবলি", "Terms & Policies") + '</span>' +
    '<h1>' + T('করযে হাসানাহ প্রকল্পের <em>নীতিমালা</em>', 'Karz Hasanah Project <em>Policy Guidelines</em>') + '</h1>' +
    '<p class="tc-sub">' + T(esc(SET("orgBn")) + ' — সকল সদস্য ও গ্রাহকের জন্য প্রযোজ্য নিয়ম, শর্ত ও দায়বদ্ধতা।', esc(SET("orgName")) + ' — rules, conditions and responsibilities that apply to every member.') + '</p>' +
    '<div class="tc-meta"><span><i class="fa-solid fa-list-check"></i> ' + T("২৪টি ধারা", "24 clauses") + '</span><span><i class="fa-solid fa-ban"></i> ' + T("সম্পূর্ণ সুদমুক্ত", "Completely interest-free") + '</span><span><i class="fa-solid fa-mosque"></i> ' + T("শরিয়াহসম্মত", "Shariah compliant") + '</span></div>' +
    '<div class="tc-act"><button class="tc-btn" data-tc="print" type="button"><i class="fa-solid fa-print"></i> ' + T("প্রিন্ট / PDF", "Print / PDF") + '</button><button class="tc-btn gh" data-open="login" type="button"><i class="fa-solid fa-right-to-bracket"></i> ' + T("সদস্য লগইন", "Member Login") + '</button></div></div>' +
    (logo ? '<div class="tc-seal"><img alt="logo" src="' + esc(logo) + '"/></div>' : '') + '</div>' +
    '<div class="tc-niyah"><i class="fa-solid fa-quote-left"></i><div><b>' + T("আমাদের নিয়ত", "Our intention") + '</b><p>' + POL_INTRO[L === "en" ? 1 : 0] + '</p></div></div>' +
    '<div class="tc-hl">' + hl.map(function(x){ return '<div><i class="fa-solid ' + x[0] + '"></i><span><b>' + x[1] + '</b><small>' + x[2] + '</small></span></div>'; }).join("") + '</div>' +
    '<div class="tc-body"><aside class="tc-toc"><div class="tc-toc-h"><i class="fa-solid fa-book-open"></i> ' + T("সূচিপত্র", "Contents") + '</div>' +
    '<label class="tc-q"><i class="fa-solid fa-magnifying-glass"></i><input autocomplete="off" id="tcQ" placeholder="' + T("ধারা খুঁজুন…", "Search clauses…") + '" type="search" value="' + esc(S.tq) + '"/></label>' +
    '<div class="tc-chips">' + chips.map(function(c){ return '<button class="tc-chip' + (S.tf === c[0] ? ' on' : '') + '" data-tf="' + c[0] + '" type="button">' + c[1] + '</button>'; }).join("") + '</div>' +
    '<ol>' + POLICY.map(function(x, i){ return '<li data-ti="' + (i + 1) + '"><button data-tj="' + (i + 1) + '" type="button"><span>' + nn(i + 1) + '</span>' + x[L].t + '</button></li>'; }).join("") + '</ol></aside>' +
    '<div class="tc-list">' + POLICY.map(function(x, i){
      var c = x[L], body = c.p.map(function(p){ return '<p>' + p + '</p>'; }).join("");
      if(c.li && x.steps) body += '<ol class="tc-steps">' + c.li.map(function(l, k){ return '<li><b><em>' + (isEN() ? k + 1 : bnd(k + 1)) + '</em>' + l[0] + '</b>' + l[1] + '</li>'; }).join("") + '</ol>';
      else if(c.li) body += '<ul class="tc-li">' + c.li.map(function(l){ return '<li>' + l + '</li>'; }).join("") + '</ul>';
      (c.n || []).forEach(function(n){ body += '<div class="tc-note ' + n[0] + '"><i class="fa-solid ' + (n[0] === "warn" ? "fa-triangle-exclamation" : n[0] === "ok" ? "fa-circle-check" : "fa-circle-info") + '"></i><div>' + (n[1] ? '<b>' + n[1] + '</b> ' : '') + n[2] + '</div></div>'; });
      var tag = '<span class="tc-tag">' + POL_G[x.g][L === "en" ? 1 : 0] + '</span>' + (x.opt ? '<span class="tc-tag op">' + (x.opt === 1 ? T("ঐচ্ছিক, তবে উত্তম", "Optional but recommended") : T("ঐচ্ছিক, তবে কার্যকর", "Optional but effective")) + '</span>' : '');
      return '<article class="tc-c" data-g="' + x.g + '" id="tc-' + (i + 1) + '"><div class="tc-n">' + nn(i + 1) + '</div><div class="tc-cb"><div class="tc-ch"><h3><i class="fa-solid ' + x.ic + '"></i>' + c.t + '</h3>' + tag + '</div>' + body + '</div></article>';
    }).join("") + '<div class="empty hide" id="tcNone">' + T("এই খোঁজে কোনো ধারা পাওয়া যায়নি।", "No clause matches this search.") + '</div></div></div>' +
    '<div class="tc-end"><div><b><i class="fa-solid fa-circle-info"></i> ' + T("নীতিমালা হালনাগাদ", "Policy updates") + '</b><p>' + T("ধারা ২৪ অনুযায়ী পরিচালনা কমিটি শরিয়াহ ও বাস্তবতার আলোকে নীতিমালা সংশোধন করতে পারবে; যেকোনো পরিবর্তন সদস্যদের জানিয়ে দেওয়া হবে। কোনো প্রশ্ন থাকলে আমাদের সাথে যোগাযোগ করুন।", "Under clause 24 the management committee may amend these policies in light of Shariah and practical needs; members will be informed of every change. Please contact us if you have any questions.") + '</p></div>' +
    '<a class="tc-btn" href="#contact"><i class="fa-solid fa-headset"></i> ' + T("যোগাযোগ করুন", "Contact us") + '</a></div>';
  w.innerHTML = h; applyTF(); reveal(w);
}
function applyTF(){
  var q = (S.tq || "").toLowerCase().trim(), shown = 0;
  POLICY.forEach(function(x, i){
    var el = $("tc-" + (i + 1)); if(!el) return;
    var ok = (S.tf === "all" || x.g === S.tf) && (!q || el.textContent.toLowerCase().indexOf(q) >= 0);
    el.classList.toggle("hide", !ok); if(ok) shown++;
    var li = document.querySelector('.tc-toc li[data-ti="' + (i + 1) + '"]'); if(li) li.classList.toggle("hide", !ok);
  });
  var e = $("tcNone"); if(e) e.classList.toggle("hide", shown > 0);
}
function openTermsPage(){ if(S.galPage) closeGalPage(); if(S.privPage) closePrivacyPage(); S.termsPage = true; document.body.classList.add("pg-terms"); $("mainNav").classList.remove("open"); renderTerms(); window.scrollTo(0, 0); try{ history.replaceState(null, "", "#terms"); }catch(_){} }
function closeTermsPage(){ if(!S.termsPage) return; S.termsPage = false; document.body.classList.remove("pg-terms"); try{ history.replaceState(null, "", location.pathname); }catch(_){} }

/* ---------- public privacy policy page (#privacy) ---------- */
var PRIV_DATE = ["৩০ অক্টোবর ২০২৬", "30 October 2026"];
var PRIV = [
 {ic: "fa-circle-info", bn: {t: "পরিচিতি ও প্রযোজ্যতা", p: ["এই গোপনীয়তা নীতি ব্যাখ্যা করে টিচার্স ওয়েলফেয়ার করযে হাসানাহ (ফরিদপুর)-এর ওয়েবসাইট ও সদস্য পোর্টাল কোন তথ্য সংগ্রহ করে, কেন করে, কীভাবে রাখে এবং কারা দেখতে পায়।", "ওয়েবসাইট ব্যবহার করলে, যোগাযোগ ফর্ম বা করয আবেদন জমা দিলে কিংবা সদস্য হিসেবে লগইন করলে আপনি এই নীতি মেনে নিচ্ছেন বলে ধরা হবে।"]},
  en: {t: "Introduction & scope", p: ["This Privacy Policy explains what information the Teachers Welfare Karz Hasanah (Faridpur) website and member portal collects, why, how it is kept and who can see it.", "By using the website, sending the contact form or a Karz application, or logging in as a member, you accept this policy."]}},
 {ic: "fa-database", bn: {t: "আমরা কোন তথ্য সংগ্রহ করি", p: ["শুধু সংগঠন পরিচালনার জন্য প্রয়োজনীয় তথ্যই সংগ্রহ করা হয়:"], li: ["<b>সাধারণ দর্শক:</b> যোগাযোগ ফর্মে দেওয়া নাম, মোবাইল নম্বর ও বার্তা।", "<b>সদস্য:</b> নাম, পিতার নাম, মোবাইল, ইমেইল, ঠিকানা, প্রতিষ্ঠান ও পদবি, NID নম্বর, ছবি এবং নমিনির নাম ও সম্পর্ক।", "<b>আর্থিক রেকর্ড:</b> মাসিক জমা, করয, কিস্তি, উত্তোলন ও রসিদের হিসাব।", "<b>লগইন:</b> ইমেইল ও পাসওয়ার্ড, অথবা Google অ্যাকাউন্টে লগইন করলে আপনার নাম, ইমেইল ও প্রোফাইল ছবি। পাসওয়ার্ড আমরা দেখতে পাই না; এটি Google Firebase Authentication-এ সুরক্ষিতভাবে থাকে।", "<b>নিরাপত্তা লগ:</b> এডমিনের করা পরিবর্তনের অডিট লগ (কে, কখন, কী বদলেছেন)।", "<b>মোবাইল অ্যাপ:</b> নোটিফিকেশন পাঠানোর জন্য ডিভাইসের পুশ টোকেন (Firebase Cloud Messaging) এবং লগইন করা ডিভাইসের সাধারণ তথ্য (ফোনের মডেল, অ্যান্ড্রয়েড সংস্করণ, অ্যাপের সংস্করণ, সর্বশেষ ব্যবহারের সময়)। অ্যাপ আপনার অবস্থান, কন্টাক্ট, ক্যামেরা বা ফাইল নিজে থেকে পড়ে না; আঙুলের ছাপ ফোনেই যাচাই হয়, আমাদের কাছে আসে না।", "<b>আপনার পাঠানো তথ্য:</b> বার্তা ও ছবি, টাকা পাঠানোর তথ্য ও স্ক্রিনশট, অভিযোগ, মোবাইল টপআপের নম্বর, দান ও ফান্ড ট্রান্সফারের অনুরোধ, সভার ভোট।", "<b>ব্যক্তিগত আয়-ব্যয়:</b> আপনি নিজে যা লেখেন — এটি শুধু আপনি দেখতে পারেন; এডমিনও দেখতে পারেন না এবং সংগঠনের ব্যাকআপেও এটি যায় না।"]},
  en: {t: "Information we collect", p: ["Only the information needed to run the organisation is collected:"], li: ["<b>Visitors:</b> the name, mobile number and message you enter in the contact form.", "<b>Members:</b> name, father's name, mobile, email, address, institution and designation, NID number, photo, and nominee name and relationship.", "<b>Financial records:</b> monthly deposits, Karz, instalments, withdrawals and receipts.", "<b>Login:</b> email and password, or your name, email and profile photo if you sign in with Google. We cannot see your password; it is held securely by Google Firebase Authentication.", "<b>Security log:</b> an audit log of changes made by administrators (who, when, what).", "<b>Mobile app:</b> the device push token (Firebase Cloud Messaging) used to send notifications, and basic details of logged-in devices (phone model, Android version, app version, last use). The app does not read your location, contacts, camera or files on its own; fingerprints are checked on the phone and never reach us.", "<b>What you send:</b> messages and photos, payment details and screenshots, complaints, mobile top-up numbers, donation and fund-transfer requests, and meeting votes.", "<b>Personal income & expense notes:</b> whatever you write yourself — only you can see it; administrators cannot, and it is not included in the organisation's backups."]}},
 {ic: "fa-bullseye", bn: {t: "তথ্য কীভাবে ব্যবহার করা হয়", p: ["আপনার তথ্য শুধু নিচের কাজে ব্যবহৃত হয়:"], li: ["সদস্যপদ, জমা, করয ও কিস্তির হিসাব রাখা এবং রসিদ, স্টেটমেন্ট ও আইডি কার্ড তৈরি করা।", "কিস্তি ও মাসিক জমার রিমাইন্ডার এবং সদস্য–এডমিন বার্তা পাঠানো।", "যোগাযোগ ফর্মের বার্তার উত্তর দেওয়া।", "হিসাবের স্বচ্ছতা, নিরাপত্তা এবং ভুল বা অপব্যবহার প্রতিরোধ করা।"], n: [["ok", "", "আপনার তথ্য বিক্রি করা হয় না এবং বিজ্ঞাপনের জন্য কাউকে দেওয়া হয় না।"]]},
  en: {t: "How information is used", p: ["Your information is used only to:"], li: ["Maintain membership, deposit, Karz and instalment accounts, and produce receipts, statements and ID cards.", "Send instalment and monthly-deposit reminders and member–admin messages.", "Reply to contact-form messages.", "Keep accounts transparent and secure, and prevent errors or misuse."], n: [["ok", "", "Your information is never sold and never shared for advertising."]]}},
 {ic: "fa-user-lock", bn: {t: "কারা তথ্য দেখতে পায়", p: [], li: ["<b>প্রতিটি সদস্য</b> শুধু নিজের প্রোফাইল ও নিজের হিসাব দেখতে পান — অন্য সদস্যের তথ্য নয়।", "<b>এডমিন ও কোষাধ্যক্ষগণ</b> সংগঠন পরিচালনার জন্য সব সদস্যের তথ্য ও হিসাব দেখতে পান। প্রতিটি পরিবর্তন অডিট লগে থাকে।", "<b>সাধারণ দর্শক</b> শুধু প্রকাশিত নোটিশ, পরিচালনা পর্ষদ, ফটো গ্যালারি ও সামগ্রিক পরিসংখ্যান (যেমন মোট সদস্য সংখ্যা) দেখতে পান; কোনো সদস্যের ব্যক্তিগত বা আর্থিক তথ্য নয়।"]},
  en: {t: "Who can see your information", p: [], li: ["<b>Each member</b> can see only their own profile and their own accounts — never another member's data.", "<b>Administrators and treasurers</b> can see all member data and accounts to run the organisation. Every change is kept in the audit log.", "<b>Public visitors</b> see only published notices, the governing board, the photo gallery and overall statistics (such as the total number of members) — no member's personal or financial details."]}},
 {ic: "fa-cloud", bn: {t: "তথ্য কোথায় থাকে ও তৃতীয় পক্ষের সেবা", p: ["ওয়েবসাইটটি নিচের সেবাগুলোর উপর নির্ভর করে। এগুলো পরিচালনা করে সংশ্লিষ্ট প্রতিষ্ঠান এবং তাদের নিজস্ব গোপনীয়তা নীতি প্রযোজ্য:"], li: ["<b>Google Firebase</b> (Authentication ও Cloud Firestore) — সদস্য ও হিসাবের তথ্য এখানে সংরক্ষিত থাকে।", "<b>Blogger (Google)</b> — ওয়েবসাইট হোস্টিং।", "<b>Google Apps Script ও Google Drive/Gmail</b> — সংগঠনের নিজস্ব Google অ্যাকাউন্টে নিয়মিত ব্যাকআপ ফাইল রাখা ও ইমেইল করা এবং যোগাযোগ ফর্মের বার্তা সংগঠনের ইমেইলে পাঠানো।", "<b>Google Fonts, Font Awesome (cdnjs) ও Firebase SDK</b> — ফন্ট, আইকন ও ওয়েবসাইটের কাজের স্ক্রিপ্ট লোড করতে; এ সময় আপনার ব্রাউজারের আইপি ঠিকানা ওই সেবাগুলো পেতে পারে।", "<b>html2canvas ও jsPDF</b> (cdnjs) — রসিদ বা স্টেটমেন্ট PNG/PDF করার সময় লোড হয়; আপনার তথ্য এই লাইব্রেরিতে পাঠানো হয় না, সবই আপনার ব্রাউজারেই তৈরি হয়।"]},
  en: {t: "Where data is stored & third-party services", p: ["The website depends on the following services, which are run by their own providers and governed by their own privacy policies:"], li: ["<b>Google Firebase</b> (Authentication and Cloud Firestore) — member and accounts data is stored here.", "<b>Blogger (Google)</b> — website hosting.", "<b>Google Apps Script with Google Drive/Gmail</b> — regular backup files are kept and emailed in the organisation's own Google account, and contact-form messages are forwarded to the organisation's email.", "<b>Google Fonts, Font Awesome (cdnjs) and the Firebase SDK</b> — loaded for fonts, icons and the site's working scripts; your browser's IP address may be visible to these services when they load.", "<b>html2canvas and jsPDF</b> (cdnjs) — loaded when a receipt or statement is made as PNG/PDF; your data is not sent to these libraries, everything is generated in your own browser."]}},
 {ic: "fa-cookie-bite", bn: {t: "কুকি ও ব্রাউজারের স্টোরেজ", p: ["এই ওয়েবসাইটে নিজস্ব কোনো বিজ্ঞাপন বা ট্র্যাকিং/অ্যানালিটিক্স কুকি নেই। কাজের জন্য আপনার ব্রাউজারে শুধু এই ছোট তথ্যগুলো রাখা হয়:"], li: ["লগইন সেশন (Firebase Authentication)।", "ভাষা (বাংলা/English) ও ডার্ক মোডের পছন্দ।", "সর্বশেষ কখন ওয়েবসাইট ব্যবহার করা হয়েছে (৭ দিন ব্যবহার না হলে নিরাপত্তার জন্য স্বয়ংক্রিয় লগআউটের জন্য)।", "রিমাইন্ডার পপআপ আজ দেখানো হয়েছে কিনা।"], n: [["info", "", "Blogger বা Google নিজেদের প্রয়োজনে কুকি ব্যবহার করতে পারে। ব্রাউজার সেটিংস থেকে আপনি কুকি ও সাইট ডেটা মুছে ফেলতে পারেন; তখন আপনাকে আবার লগইন করতে হবে।"]]},
  en: {t: "Cookies & browser storage", p: ["This website has no advertising or tracking/analytics cookies of its own. Only these small items are kept in your browser so the site can work:"], li: ["Your login session (Firebase Authentication).", "Your language (বাংলা/English) and dark-mode choice.", "When the site was last used (for the automatic logout after 7 days of inactivity).", "Whether today's reminder pop-up has already been shown."], n: [["info", "", "Blogger or Google may use cookies for their own purposes. You can clear cookies and site data in your browser settings; you will then need to log in again."]]}},
 {ic: "fa-shield-halved", bn: {t: "তথ্যের নিরাপত্তা", p: ["আপনার তথ্য সুরক্ষিত রাখতে আমরা এসব ব্যবস্থা নিয়েছি:"], li: ["HTTPS সংযোগ এবং Google Firebase-এর নিরাপত্তা নিয়ম (Security Rules) — প্রতিটি সদস্য শুধু নিজের তথ্য পড়তে পারেন, শুধু এডমিন লিখতে পারেন।", "সদস্যদের নিজে নিবন্ধনের সুযোগ নেই; লগইন অ্যাকাউন্ট এডমিন খুলে দেন।", "৭ দিন ব্যবহার না হলে স্বয়ংক্রিয় লগআউট।", "এডমিনের সব পরিবর্তনের অডিট লগ, যা কেউ বদলাতে বা মুছতে পারে না।", "নিয়মিত ব্যাকআপ, যাতে হিসাব নষ্ট না হয়।"], n: [["warn", "সতর্কতা:", "ইন্টারনেটে কোনো ব্যবস্থাই শতভাগ নিরাপদ নয়। আপনার পাসওয়ার্ড গোপন রাখুন এবং অন্যের সাথে শেয়ার করবেন না।"]]},
  en: {t: "Data security", p: ["To keep your information safe we have put these measures in place:"], li: ["HTTPS connections and Google Firebase Security Rules — each member can read only their own data and only administrators can write.", "Members cannot self-register; login accounts are created by an administrator.", "Automatic logout after 7 days of inactivity.", "An audit log of every administrator change, which nobody can edit or delete.", "Regular backups so that accounts are never lost."], n: [["warn", "Please note:", "No system on the internet is 100% secure. Keep your password secret and never share it."]]}},
 {ic: "fa-box-archive", bn: {t: "তথ্য কতদিন রাখা হয়", p: ["সদস্যপদ থাকা পর্যন্ত এবং হিসাবের স্বচ্ছতা ও সংগঠনের আর্থিক রেকর্ড ঠিক রাখার জন্য প্রয়োজনীয় সময় পর্যন্ত তথ্য সংরক্ষণ করা হয়। ব্যাকআপ ফাইল সংগঠনের নিজস্ব Google অ্যাকাউন্টে থাকে। যোগাযোগ ফর্মের বার্তা প্রয়োজন শেষে মুছে ফেলা হয়।"]},
  en: {t: "How long data is kept", p: ["Information is kept while membership continues and for as long as needed to keep the organisation's accounts accurate and transparent. Backup files stay in the organisation's own Google account. Contact-form messages are deleted once no longer needed."]}},
 {ic: "fa-user-pen", bn: {t: "আপনার অধিকার", p: ["আপনি যা করতে পারেন:"], li: ["লগইন করে নিজের প্রোফাইল ও হিসাব যেকোনো সময় দেখা।", "আপনার তথ্য ভুল হলে সংশোধনের অনুরোধ করা।", "সদস্যপদ ছাড়লে আপনার ব্যক্তিগত তথ্য (নাম, ছবি, NID, ঠিকানা ইত্যাদি) মুছে ফেলার অনুরোধ করা।"], n: [["info", "মনে রাখবেন:", "সংগঠনের আর্থিক হিসাব ঠিক রাখতে জমা, করয ও কিস্তির লেনদেনের রেকর্ড (সদস্য নম্বর ও পরিমাণসহ) সংরক্ষণ করতে হতে পারে। যোগাযোগ করে অনুরোধ জানান; আমরা যুক্তিসঙ্গত সময়ের মধ্যে সাড়া দেব।"]]},
  en: {t: "Your rights", p: ["You may:"], li: ["Log in to see your own profile and accounts at any time.", "Ask for your information to be corrected if it is wrong.", "Ask for your personal details (name, photo, NID, address etc.) to be deleted when you leave the membership."], n: [["info", "Please remember:", "To keep the organisation's accounts correct, records of deposits, Karz and instalment transactions (with the member number and amounts) may have to be retained. Contact us with your request and we will respond within a reasonable time."]]}},
 {ic: "fa-child", bn: {t: "শিশুদের তথ্য", p: ["এই ওয়েবসাইট ও সদস্যপদ প্রাপ্তবয়স্ক শিক্ষকদের জন্য। আমরা জেনেশুনে ১৮ বছরের কম বয়সীদের ব্যক্তিগত তথ্য সংগ্রহ করি না।"]},
  en: {t: "Children's information", p: ["This website and membership are for adult teachers. We do not knowingly collect personal information from anyone under 18."]}},
 {ic: "fa-rotate", bn: {t: "নীতি পরিবর্তন", p: ["প্রয়োজনে এই নীতি হালনাগাদ করা হতে পারে। পরিবর্তন হলে এই পেজেই নতুন তারিখসহ প্রকাশ করা হবে। ওয়েবসাইট ব্যবহার চালিয়ে গেলে হালনাগাদ নীতি মেনে নিয়েছেন বলে ধরা হবে।"]},
  en: {t: "Changes to this policy", p: ["This policy may be updated when needed. Any change will be published on this page with a new date. Continuing to use the website means you accept the updated policy."]}}
];
S.privPage = false;
function renderPrivacy(){
  var w = $("privacyWrap"); if(!w) return;
  var L = isEN() ? "en" : "bn", logo = DEF.logo || "";
  var h = '<div class="tc-hero">' +
    '<div class="tc-hl-l"><a class="tc-back" href="#home"><i class="fa-solid fa-arrow-left"></i> ' + T("হোমে ফিরুন", "Back to home") + '</a>' +
    '<span class="tc-eb"><i class="fa-solid fa-user-shield"></i> ' + T("গোপনীয়তা নীতি", "Privacy Policy") + '</span>' +
    '<h1>' + T('আপনার তথ্যের <em>গোপনীয়তা</em> ও নিরাপত্তা', 'Your <em>Privacy</em> & Data Protection') + '</h1>' +
    '<p class="tc-sub">' + T(esc(SET("orgBn")) + ' কোন তথ্য সংগ্রহ করে, কীভাবে ব্যবহার ও সুরক্ষা করে — সহজ ভাষায়।', esc(SET("orgName")) + ' — what information we collect, how we use and protect it, in plain language.') + '</p>' +
    '<div class="tc-meta"><span><i class="fa-solid fa-calendar-check"></i> ' + T("সর্বশেষ হালনাগাদ: ", "Last updated: ") + PRIV_DATE[L === "en" ? 1 : 0] + '</span><span><i class="fa-solid fa-ban"></i> ' + T("তথ্য বিক্রি করা হয় না", "Data is never sold") + '</span><span><i class="fa-solid fa-rectangle-ad"></i> ' + T("কোনো বিজ্ঞাপন নেই", "No advertising") + '</span></div>' +
    '<div class="tc-act"><button class="tc-btn" data-pv="print" type="button"><i class="fa-solid fa-print"></i> ' + T("প্রিন্ট / PDF", "Print / PDF") + '</button><button class="tc-btn gh" data-open="login" type="button"><i class="fa-solid fa-right-to-bracket"></i> ' + T("সদস্য লগইন", "Member Login") + '</button></div></div>' +
    (logo ? '<div class="tc-seal"><img alt="logo" src="' + esc(logo) + '"/></div>' : '') + '</div>' +
    '<div class="tc-body"><aside class="tc-toc"><div class="tc-toc-h"><i class="fa-solid fa-book-open"></i> ' + T("সূচিপত্র", "Contents") + '</div>' +
    '<ol>' + PRIV.map(function(x, i){ return '<li><button data-pj="' + (i + 1) + '" type="button"><span>' + nn(i + 1) + '</span>' + x[L].t + '</button></li>'; }).join("") + '</ol></aside>' +
    '<div class="tc-list">' + PRIV.map(function(x, i){
      var c = x[L], body = (c.p || []).map(function(p){ return '<p>' + p + '</p>'; }).join("");
      if(c.li) body += '<ul class="tc-li">' + c.li.map(function(l){ return '<li>' + l + '</li>'; }).join("") + '</ul>';
      (c.n || []).forEach(function(n){ body += '<div class="tc-note ' + n[0] + '"><i class="fa-solid ' + (n[0] === "warn" ? "fa-triangle-exclamation" : n[0] === "ok" ? "fa-circle-check" : "fa-circle-info") + '"></i><div>' + (n[1] ? '<b>' + n[1] + '</b> ' : '') + n[2] + '</div></div>'; });
      return '<article class="tc-c" id="pv-' + (i + 1) + '"><div class="tc-n">' + nn(i + 1) + '</div><div class="tc-cb"><div class="tc-ch"><h3><i class="fa-solid ' + x.ic + '"></i>' + c.t + '</h3></div>' + body + '</div></article>';
    }).join("") + '</div></div>' +
    '<div class="tc-end"><div><b><i class="fa-solid fa-envelope"></i> ' + T("গোপনীয়তা বিষয়ে যোগাযোগ", "Privacy contact") + '</b><p>' + T("এই নীতি নিয়ে প্রশ্ন বা আপনার তথ্য সংশোধন/মুছে ফেলার অনুরোধ থাকলে যোগাযোগ করুন: ", "For questions about this policy, or to ask for your data to be corrected or deleted, contact: ") + esc(SET("email") || "") + (SET("phone") ? " · " + esc(SET("phone")) : "") + '</p></div>' +
    '<a class="tc-btn" href="#contact"><i class="fa-solid fa-headset"></i> ' + T("যোগাযোগ করুন", "Contact us") + '</a></div>';
  w.innerHTML = h; reveal(w);
}
function openPrivacyPage(){ if(S.galPage) closeGalPage(); if(S.termsPage) closeTermsPage(); S.privPage = true; document.body.classList.add("pg-privacy"); $("mainNav").classList.remove("open"); renderPrivacy(); window.scrollTo(0, 0); try{ history.replaceState(null, "", "#privacy"); }catch(_){} }
function closePrivacyPage(){ if(!S.privPage) return; S.privPage = false; document.body.classList.remove("pg-privacy"); try{ history.replaceState(null, "", location.pathname); }catch(_){} }
document.addEventListener("click", function(e){
  var t = e.target; if(!t.closest || inApp(t)) return;
  var j = t.closest("[data-pj]"); if(j){ var c = $("pv-" + j.getAttribute("data-pj")); if(c){ c.scrollIntoView({behavior: "smooth", block: "start"}); c.classList.remove("flash"); void c.offsetWidth; c.classList.add("flash"); } return; }
  if(t.closest("[data-pv='print']")){ Array.prototype.forEach.call(document.querySelectorAll("#privacy .rv"), function(x){ x.classList.add("in"); }); setTimeout(function(){ window.print(); }, 60); }
});
document.addEventListener("click", function(e){
  var t = e.target; if(!t.closest || inApp(t)) return;
  var f = t.closest("[data-tf]"); if(f){ S.tf = f.getAttribute("data-tf"); Array.prototype.forEach.call(document.querySelectorAll(".tc-chip"), function(c){ c.classList.toggle("on", c === f); }); applyTF(); return; }
  var j = t.closest("[data-tj]"); if(j){ var c = $("tc-" + j.getAttribute("data-tj")); if(c){ c.scrollIntoView({behavior: "smooth", block: "start"}); c.classList.remove("flash"); void c.offsetWidth; c.classList.add("flash"); } return; }
  if(t.closest("[data-tc='print']")){ S.tf = "all"; S.tq = ""; renderTerms(); Array.prototype.forEach.call(document.querySelectorAll("#terms .rv"), function(x){ x.classList.add("in"); }); setTimeout(function(){ window.print(); }, 60); }
});
document.addEventListener("input", function(e){ if(e.target && e.target.id === "tcQ"){ S.tq = e.target.value; applyTF(); } });
/* ---------- public gallery ---------- */
S.pubA = "all"; S.galPage = false;
function renderPublicGallery(){
  var grid = $("galGrid"); if(!grid) return;
  var A = albums(), f = S.pubA, all = galSorted().filter(function(g){ return f === "all" || (g.album || "সাধারণ") === f; });
  var list = S.galPage ? all : all.slice(0, 8);
  $("galFilter").innerHTML = S.gallery.length ? ['<button class="gchip ' + (f === "all" ? 'on' : '') + '" data-ga="all" type="button">' + T("সব প্রকল্প", "All projects") + '</button>'].concat(Object.keys(A).map(function(k){ return '<button class="gchip ' + (f === k ? 'on' : '') + '" data-ga="' + esc(k) + '" type="button">' + esc(k) + '</button>'; })).join("") : "";
  grid.innerHTML = list.length ? list.map(function(g){ return '<figure class="gl-i" data-gid="' + g.id + '"><img alt="' + esc(g.title || g.album || "") + '" loading="lazy" src="' + esc(okImg(g.thumb) ? g.thumb : "") + '"/><figcaption><b>' + esc(g.title || g.album || "") + '</b><small>' + esc(g.album || "") + (g.date ? ' · ' + pubDate(g.date) : '') + '</small></figcaption><span class="gl-z"><i class="fa-solid fa-magnifying-glass-plus"></i></span></figure>'; }).join("") : '<div class="empty">' + T("এখনো কোনো ছবি যুক্ত হয়নি।", "No photos added yet.") + '</div>';
  var more = $("galMore"); if(more){ more.classList.toggle("hide", S.galPage || all.length <= 8); }
  var back = $("galBack"); if(back) back.classList.toggle("hide", !S.galPage);
  reveal(grid);
}
function openGalPage(){ if(S.privPage) closePrivacyPage(); S.galPage = true; document.body.classList.add("pg-gal"); $("mainNav").classList.remove("open"); renderPublicGallery(); window.scrollTo(0, 0); try{ history.replaceState(null, "", "#gallery"); }catch(_){} }
function closeGalPage(){ if(!S.galPage) return; S.galPage = false; document.body.classList.remove("pg-gal"); renderPublicGallery(); try{ history.replaceState(null, "", location.pathname); }catch(_){} }
document.addEventListener("click", function(e){
  var t = e.target; if(!t.closest || inApp(t)) return;
  var ga = t.closest("[data-ga]"); if(ga){ S.pubA = ga.getAttribute("data-ga"); renderPublicGallery(); return; }
  var gi = t.closest("[data-gid]"); if(gi){ openLB(gi.getAttribute("data-gid"), S.pubA); return; }
  var a = t.closest("a[href^='#'],[data-page]"); if(!a) return;
  var pg = a.getAttribute("data-page");
  if(pg === "gallery"){ e.preventDefault(); if(S.termsPage) closeTermsPage(); openGalPage(); }
  else if(pg === "privacy"){ e.preventDefault(); openPrivacyPage(); }
  else if(pg === "terms"){ e.preventDefault(); openTermsPage(); }
  else if(a.getAttribute("href")){ if(S.galPage) closeGalPage(); if(S.termsPage) closeTermsPage(); if(S.privPage) closePrivacyPage(); }
});
/* lightbox (public + dashboard) */
var LB = null;
function openLB(id, album){
  var list = galSorted().filter(function(g){ return !album || album === "all" || (g.album || "সাধারণ") === album; }), i = 0;
  list.forEach(function(g, k){ if(g.id === id) i = k; });
  if(!LB){
    LB = document.createElement("div"); LB.className = "lb"; LB.id = "lb";
    LB.innerHTML = '<button class="lb-x" type="button" aria-label="বন্ধ">×</button><button class="lb-b lb-p" type="button" aria-label="আগের">‹</button><figure><img alt="" id="lbImg"/><figcaption id="lbCap"></figcaption></figure><button class="lb-b lb-n" type="button" aria-label="পরের">›</button>';
    document.body.appendChild(LB);
    LB.addEventListener("click", function(e){ if(e.target === LB || e.target.classList.contains("lb-x")) closeLB(); else if(e.target.classList.contains("lb-p")) stepLB(-1); else if(e.target.classList.contains("lb-n")) stepLB(1); });
    document.addEventListener("keydown", function(e){ if(!LB.classList.contains("on")) return; if(e.key === "Escape") closeLB(); if(e.key === "ArrowLeft") stepLB(-1); if(e.key === "ArrowRight") stepLB(1); });
  }
  LB.list = list; LB.i = i; showLB(); LB.classList.add("on"); document.documentElement.style.overflow = "hidden";
}
function closeLB(){ LB.classList.remove("on"); document.documentElement.style.overflow = ""; }
function stepLB(d){ if(!LB.list.length) return; LB.i = (LB.i + d + LB.list.length) % LB.list.length; showLB(); }
function showLB(){
  var g = LB.list[LB.i]; if(!g) return; var img = $("lbImg");
  img.classList.add("ld"); img.src = okImg(g.thumb) ? g.thumb : "";
  $("lbCap").innerHTML = '<b>' + esc(g.title || g.album || "") + '</b><small>' + esc(g.album || "") + (g.date ? ' · ' + dLabel(g.date) : '') + ' · ' + bnd(LB.i + 1) + ' / ' + bnd(LB.list.length) + '</small>';
  function setFull(src){ if(LB.list[LB.i] === g && okImg(src)){ img.src = src; } img.classList.remove("ld"); }
  if(S.galFull[g.id]) setFull(S.galFull[g.id]);
  else if(db) db.collection("galleryFull").doc(g.id).get().then(function(d){ var src = d.exists ? d.data().img : ""; S.galFull[g.id] = src; setFull(src); }).catch(function(){ img.classList.remove("ld"); });
  else img.classList.remove("ld");
}
/* scroll reveal (very light) */
var RV = ("IntersectionObserver" in window) ? new IntersectionObserver(function(en){ en.forEach(function(x){ if(x.isIntersecting){ x.target.classList.add("in"); RV.unobserve(x.target); } }); }, {rootMargin: "0px 0px -8% 0px", threshold: .08}) : null;
function reveal(root){
  var sel = ".sh, .svc-c, .step, .card, .nc, .mem, .faq details, .band-s>div, .band-g>div:first-child, .nl, .gl-i, .q-g, .tr-items span, .tc-c, .tc-hl>div, .tc-niyah";
  var els = (root || document).querySelectorAll(sel);
  Array.prototype.forEach.call(els, function(el, k){
    if(el.classList.contains("rv") || el.closest("#app")) return;
    el.classList.add("rv"); el.style.transitionDelay = ((k % 6) * 60) + "ms";
    if(RV) RV.observe(el); else el.classList.add("in");
  });
}
reveal(document.getElementById("publicView"));
/* =================== ILLUSTRATION + INTERACTION FX (public site) =================== */
var FX = {fine: false, calm: false};
try{ FX.fine = !!(window.matchMedia && matchMedia("(pointer:fine)").matches); }catch(_){}
FX.calm = true;   /* decorative mouse/click/touch effects are switched off for everyone */
function fxStar(cx, cy, r, cls){ var s = r * 0.7071, p1 = [[cx - s, cy - s], [cx + s, cy - s], [cx + s, cy + s], [cx - s, cy + s]], p2 = [[cx, cy - r], [cx + r, cy], [cx, cy + r], [cx - r, cy]];
  var f = function(p){ return "M" + p.map(function(x){ return x[0].toFixed(1) + " " + x[1].toFixed(1); }).join(" L") + " Z"; };
  return '<g class="' + cls + '"><path d="' + f(p1) + '"/><path d="' + f(p2) + '"/><circle cx="' + cx + '" cy="' + cy + '" r="' + (r * 0.42).toFixed(1) + '"/></g>'; }
function fxCoin(cls, d){ return '<span class="fxc ' + cls + '" data-d="' + d + '"><svg viewBox="0 0 60 60" aria-hidden="true"><defs><radialGradient id="cg' + cls + '" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#fff3c4"/><stop offset=".45" stop-color="#ffcf6a"/><stop offset="1" stop-color="#d9921e"/></radialGradient></defs><circle cx="30" cy="30" r="28" fill="url(#cg' + cls + ')"/><circle cx="30" cy="30" r="21" fill="none" stroke="#b97814" stroke-opacity=".45" stroke-width="2" stroke-dasharray="3 3"/><text x="30" y="40" text-anchor="middle" font-size="28" font-weight="800" fill="#8a5408" font-family="KH,sans-serif">৳</text></svg></span>'; }
function fxSpark(cls){ return '<span class="fxs ' + cls + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 0 L14.2 9.8 L24 12 L14.2 14.2 L12 24 L9.8 14.2 L0 12 L9.8 9.8 Z"/></svg></span>'; }
function fxInit(){
  /* hero illustration layer */
  var hero = document.querySelector(".hero");
  if(hero && !hero.querySelector(".fx-art")){
    var art = document.createElement("div"); art.className = "fx-art"; art.setAttribute("aria-hidden", "true");
    art.innerHTML = '<svg class="fx-geo" viewBox="0 0 1200 640" preserveAspectRatio="xMidYMid slice">' + fxStar(110, 520, 150, "g1") + fxStar(640, 70, 46, "g2") + fxStar(1130, 560, 70, "g3") +
      '<path class="fx-wave" d="M0 610 C 200 560, 380 660, 600 600 S 1000 560, 1200 610"/><path class="fx-wave w2" d="M0 625 C 220 585, 400 670, 620 615 S 1020 580, 1200 628"/></svg>' +
      fxSpark("s1") + fxSpark("s2") + fxSpark("s3") + fxSpark("s4") + fxSpark("s5");
    hero.insertBefore(art, hero.firstChild);
    var hv = hero.querySelector(".hv");
    if(hv && !hv.querySelector(".fxc")){
      hv.insertAdjacentHTML("beforeend", fxCoin("c1", 34) + fxCoin("c2", 22) + fxCoin("c3", 46) + fxCoin("c4", 16) +
        '<div class="fx-orbit" data-d="8"><span></span></div><div class="fx-orbit o2" data-d="12"><span></span></div>');
      Array.prototype.forEach.call(hv.querySelectorAll(".fc"), function(el, i){ el.setAttribute("data-d", [18, 26, 14, 30][i] || 20); });
      var mc = hv.querySelector(".mcard"); if(mc) mc.setAttribute("data-d", "10");
      var bl = hv.querySelector(".blob"); if(bl) bl.setAttribute("data-d", "-8");
      var rg = hv.querySelector(".ring"); if(rg) rg.setAttribute("data-d", "-14");
    }
  }
  /* band: flowing light lines */
  var band = document.querySelector(".band");
  if(band && !band.querySelector(".fx-band")){
    band.insertAdjacentHTML("afterbegin", '<svg aria-hidden="true" class="fx-band" viewBox="0 0 1200 300" preserveAspectRatio="none"><path d="M0 220 C 240 160, 420 280, 640 210 S 1000 150, 1200 210"/><path class="b2" d="M0 250 C 260 200, 460 300, 700 240 S 1040 190, 1200 245"/><path class="b3" d="M0 90 C 300 40, 520 140, 760 80 S 1060 40, 1200 70"/></svg>');
    for(var i = 0; i < 14; i++){ var d = document.createElement("i"); d.className = "fx-dot"; d.style.left = (Math.random() * 100).toFixed(1) + "%"; d.style.animationDelay = (-Math.random() * 12).toFixed(1) + "s"; d.style.animationDuration = (9 + Math.random() * 8).toFixed(1) + "s"; d.style.opacity = (.25 + Math.random() * .5).toFixed(2); band.appendChild(d); }
  }
  /* quote: crescent + lantern line art */
  var q = document.querySelector(".quote .q-g");
  if(q && !q.querySelector(".fx-moon")){
    q.insertAdjacentHTML("beforeend", '<svg aria-hidden="true" class="fx-moon" viewBox="0 0 160 160"><path class="d1" d="M104 22 A62 62 0 1 0 138 120 A50 50 0 1 1 104 22 Z"/><path class="d2" d="M128 34 l3.5 9 9.5 .5 -7.4 6 2.6 9.2 -8.2 -5.3 -8 5.3 2.5 -9.2 -7.4 -6 9.5 -.5 Z"/><path class="d3" d="M40 6 v16 M32 22 h16 l4 10 -4 30 h-16 l-4 -30 Z M30 62 h20 M40 62 v8"/></svg>');
    q.classList.add("fx-q");
  }
  /* steps: connecting line */
  var st = document.querySelector(".steps"); if(st) st.classList.add("fx-steps");
  /* section eyebrows get a drawing underline */
  Array.prototype.forEach.call(document.querySelectorAll("#publicView .eyebrow"), function(e){ e.classList.add("fx-eb"); });
  /* observe for draw-in */
  var els = document.querySelectorAll(".fx-steps, .fx-q, .fx-eb, .band");
  if("IntersectionObserver" in window){
    var io = new IntersectionObserver(function(en){ en.forEach(function(x){ if(x.isIntersecting){ x.target.classList.add("fx-in"); io.unobserve(x.target); } }); }, {threshold: .25});
    Array.prototype.forEach.call(els, function(e){ io.observe(e); });
  } else Array.prototype.forEach.call(els, function(e){ e.classList.add("fx-in"); });
  setTimeout(function(){ if(hero) hero.classList.add("fx-on"); }, 60);
}
fxInit();

/* hero parallax — every layer moves at its own depth */
(function(){
  var hero = document.querySelector(".hero"); if(!hero || FX.calm || !FX.fine) return;
  var tx = 0, ty = 0, x = 0, y = 0, run = false;
  function loop(){ x += (tx - x) * .08; y += (ty - y) * .08;
    Array.prototype.forEach.call(hero.querySelectorAll("[data-d]"), function(el){ var d = +el.getAttribute("data-d") || 0; el.style.setProperty("--px", (x * d).toFixed(2) + "px"); el.style.setProperty("--py", (y * d).toFixed(2) + "px"); });
    var mc = hero.querySelector(".mcard"); if(mc){ mc.style.setProperty("--ry", (x * 12).toFixed(2) + "deg"); mc.style.setProperty("--rx", (-y * 10).toFixed(2) + "deg"); }
    var art = hero.querySelector(".fx-geo"); if(art) art.style.transform = "translate3d(" + (x * -10).toFixed(1) + "px," + (y * -8).toFixed(1) + "px,0)";
    if(Math.abs(tx - x) + Math.abs(ty - y) > .002) requestAnimationFrame(loop); else run = false; }
  hero.addEventListener("mousemove", function(e){ var r = hero.getBoundingClientRect(); tx = (e.clientX - r.left) / r.width - .5; ty = (e.clientY - r.top) / r.height - .5; if(!run){ run = true; requestAnimationFrame(loop); } }, {passive: true});
  hero.addEventListener("mouseleave", function(){ tx = 0; ty = 0; if(!run){ run = true; requestAnimationFrame(loop); } });
})();

/* 3D tilt on cards + magnetic buttons (public site only) */
(function(){
  if(FX.calm || !FX.fine) return;
  var TILT = ".svc-c, .step, .nc, .mem, .gl-i, .tc-hl>div, .band-s>div, .card";
  var cur = null;
  document.addEventListener("mousemove", function(e){
    var t = e.target.closest && e.target.closest(TILT);
    if(cur && cur !== t){ cur.style.transform = ""; cur.classList.remove("fx-tilt"); cur = null; }
    if(!t || t.closest("#app") || t.closest("#appModal")) return;
    var r = t.getBoundingClientRect(), px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5;
    cur = t; t.classList.add("fx-tilt");
    t.style.transform = "perspective(800px) rotateX(" + (-py * 7).toFixed(2) + "deg) rotateY(" + (px * 9).toFixed(2) + "deg) translateY(-4px)";
    t.style.setProperty("--mx", ((px + .5) * 100).toFixed(1) + "%"); t.style.setProperty("--my", ((py + .5) * 100).toFixed(1) + "%");
  }, {passive: true});
  var MAG = "#publicView .btn-lg, #publicView .btn-p, #hdr .btn-pill, .waf";
  document.addEventListener("mousemove", function(e){
    var b = e.target.closest && e.target.closest(MAG);
    Array.prototype.forEach.call(document.querySelectorAll(".fx-mag"), function(x){ if(x !== b){ x.style.translate = ""; x.classList.remove("fx-mag"); } });
    if(!b) return; var r = b.getBoundingClientRect();
    b.classList.add("fx-mag"); b.style.translate = (((e.clientX - r.left) / r.width - .5) * 10).toFixed(1) + "px " + (((e.clientY - r.top) / r.height - .5) * 8).toFixed(1) + "px";
  }, {passive: true});
})();

/* cursor: precise dot + soft glow + sparkle trail + click burst (native cursor stays) */
(function(){
  if(FX.calm || !FX.fine) return;
  var dot = document.createElement("div"); dot.className = "cx-dot"; document.body.appendChild(dot);
  var glow = document.createElement("div"); glow.className = "cx-glow"; document.body.appendChild(glow);
  var cv = document.createElement("canvas"); cv.className = "cx-cv"; document.body.appendChild(cv);
  var ctx = cv.getContext("2d"), P = [], W = 0, H = 0, dpr = Math.min(2, window.devicePixelRatio || 1);
  function size(){ W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + "px"; cv.style.height = H + "px"; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  size(); window.addEventListener("resize", size);
  var mx = -100, my = -100, gx = -100, gy = -100, lastEmit = 0, running = false, hov = false;
  var COLS = ["#7b62ee", "#a48cff", "#f5b52e", "#ffd27a", "#5b3fd6"];
  function inApp(){ return document.body.classList.contains("in-app"); }
  function emit(x, y, n, burst){
    for(var i = 0; i < n; i++){ var a = Math.random() * Math.PI * 2, sp = burst ? 1.6 + Math.random() * 3.2 : .3 + Math.random() * .8;
      P.push({x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - (burst ? .6 : .2), r: burst ? 2 + Math.random() * 3 : 1.2 + Math.random() * 2.2, life: 1, d: burst ? .022 : .03 + Math.random() * .02, c: COLS[(Math.random() * COLS.length) | 0], s: Math.random() < .45}); }
    if(P.length > 140) P.splice(0, P.length - 140);
    kick();
  }
  function star(x, y, r){ ctx.beginPath(); for(var i = 0; i < 8; i++){ var a = i * Math.PI / 4, rr = i % 2 ? r * .42 : r; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } ctx.closePath(); ctx.fill(); }
  function frame(){
    gx += (mx - gx) * .14; gy += (my - gy) * .14;
    dot.style.transform = "translate3d(" + (mx - 4) + "px," + (my - 4) + "px,0)";
    glow.style.transform = "translate3d(" + (gx - 30) + "px," + (gy - 30) + "px,0)";
    ctx.clearRect(0, 0, W, H);
    for(var i = P.length - 1; i >= 0; i--){ var p = P[i]; p.x += p.vx; p.y += p.vy; p.vy += .035; p.vx *= .985; p.life -= p.d;
      if(p.life <= 0){ P.splice(i, 1); continue; }
      ctx.globalAlpha = Math.max(0, p.life); ctx.fillStyle = p.c;
      if(p.s) star(p.x, p.y, p.r * 1.6 * p.life + .6); else { ctx.beginPath(); ctx.arc(p.x, p.y, p.r * p.life + .4, 0, 6.283); ctx.fill(); } }
    ctx.globalAlpha = 1;
    if(P.length || Math.abs(mx - gx) + Math.abs(my - gy) > .4) requestAnimationFrame(frame); else running = false;
  }
  function kick(){ if(!running){ running = true; requestAnimationFrame(frame); } }
  window.addEventListener("mousemove", function(e){
    mx = e.clientX; my = e.clientY; dot.classList.add("on"); glow.classList.add("on");
    var n = performance.now();
    if(!inApp() && !hov && n - lastEmit > 28){ lastEmit = n; emit(mx, my, 1, false); }
    kick();
  }, {passive: true});
  document.addEventListener("mouseleave", function(){ dot.classList.remove("on"); glow.classList.remove("on"); });
  document.addEventListener("mouseover", function(e){
    var t = e.target;
    var h = t.closest && t.closest("a,button,[data-act],[data-v],[data-open],[data-gid],[data-ga],[data-tj],[data-tf],select,label,summary,.gl-i,.gli");
    var typing = t.closest && t.closest("input,textarea,[contenteditable]");
    hov = !!h; glow.classList.toggle("hv", hov); dot.classList.toggle("hv", hov); dot.classList.toggle("ty", !!typing); glow.classList.toggle("ty", !!typing);
    glow.classList.toggle("dk", !!(t.closest && t.closest(".band,.mcard,.tc-hero,.tc-end,footer.ft,.dash-hd,.sb")));
  }, {passive: true});
  window.addEventListener("mousedown", function(e){
    dot.classList.add("dn"); glow.classList.add("dn");
    if(!inApp()) emit(e.clientX, e.clientY, 16, true);
    var rp = document.createElement("span"); rp.className = "cx-rip"; rp.style.left = e.clientX + "px"; rp.style.top = e.clientY + "px"; document.body.appendChild(rp); setTimeout(function(){ rp.remove(); }, 650);
  });
  window.addEventListener("mouseup", function(){ dot.classList.remove("dn"); glow.classList.remove("dn"); });
})();
/* touch: small sparkle ripple where the finger taps (public site) */
(function(){
  if(FX.calm || FX.fine) return;
  document.addEventListener("touchstart", function(e){ if(document.body.classList.contains("in-app")) return; var t = e.touches && e.touches[0]; if(!t) return; var rp = document.createElement("span"); rp.className = "cx-rip tc"; rp.style.left = t.clientX + "px"; rp.style.top = t.clientY + "px"; document.body.appendChild(rp); setTimeout(function(){ rp.remove(); }, 650); }, {passive: true});
})();


function renderPublicBoard(){
  var box = $("teamList"); if(!box || !S.board.length) return;
  box.innerHTML = S.board.slice().sort(function(a, b){ return (+a.order || 0) - (+b.order || 0); }).map(function(b){ return '<div class="mem"><div class="av">' + (okImg(b.photo) ? '<img alt="" src="' + esc(b.photo) + '" style="width:100%;height:100%;object-fit:cover;border-radius:50%"/>' : '<i class="fa-solid fa-user-tie"></i>') + '</div><b>' + esc(b.name) + '</b><small>' + esc(b.role) + '</small></div>'; }).join("");
}

if(location.hash === "#terms") openTermsPage();
if(location.hash === "#privacy") openPrivacyPage();
if(isEN()) setTimeout(function(){ setLang("en"); }, 0);
if(!READY){ console.warn("Firebase config missing — শুধু ওয়েবসাইট দেখানো হচ্ছে।"); $("loginForm").onsubmit = function(e){ e.preventDefault(); toast("Firebase কনফিগ এখনো বসানো হয়নি।"); }; $("contactForm").onsubmit = $("loginForm").onsubmit; return; }

firebase.initializeApp(firebaseConfig);
/* website header: "অ্যাপ ডাউনলোড" (official release APK) — not shown inside the app itself */
(function(){
  if(window.KH_APP) return;
  try{
    var act = document.querySelector(".hd-act"), login = document.getElementById("btnLogin");
    if(act && login && !document.getElementById("btnAppDl")){
      var a = document.createElement("a");
      a.id = "btnAppDl"; a.className = "btn app-dl"; a.href = REL_LATEST; a.rel = "noopener"; a.setAttribute("download", "");
      a.title = T("করযে হাসানাহ অ্যাপ ডাউনলোড (Android)", "Download the Karz Hasanah app (Android)");
      a.innerHTML = '<i class="fa-brands fa-android"></i><span>অ্যাপ ডাউনলোড</span>';
      act.insertBefore(a, login);
    }
    var nav = document.getElementById("mainNav");
    if(nav && !document.getElementById("navAppDl")){
      var n = document.createElement("a");
      n.id = "navAppDl"; n.className = "nav-app"; n.href = REL_LATEST; n.rel = "noopener"; n.setAttribute("download", "");
      n.innerHTML = '<i class="fa-brands fa-android"></i> অ্যাপ ডাউনলোড';
      nav.appendChild(n);
    }
  }catch(_){}
})();
auth = firebase.auth(); db = firebase.firestore(); try{ if(db.settings) db.settings({experimentalAutoDetectLongPolling: true, merge: true}); }catch(_){}
if(window.KH_APP){ try{ document.documentElement.classList.add("kh-app"); }catch(_){} }
if(window.KH_APP){ try{ db.enablePersistence({synchronizeTabs: false}).catch(function(e){ console.warn("offline cache", e && e.code); }); }catch(_){} }
audInstall();
TS = firebase.firestore.FieldValue.serverTimestamp; FDEL = firebase.firestore.FieldValue.delete;

/* shared (public + app) listeners */
db.collection("public").doc("stats").onSnapshot(function(d){ setStats(d.exists ? d.data() : {}); }, function(){});
db.collection("notices").orderBy("createdAt", "desc").limit(50).onSnapshot(function(q){ var a = []; q.forEach(function(d){ var o = d.data(); o.id = d.id; a.push(o); }); S.notices = a; renderPublicNotices(); schedule(); }, function(){});
db.collection("gallery").onSnapshot(function(q){ var a = []; q.forEach(function(d){ var o = d.data(); o.id = d.id; a.push(o); }); S.gallery = a; renderPublicGallery(); schedule(); }, function(){});
if(location.hash === "#gallery") openGalPage();
db.collection("board").onSnapshot(function(q){ var a = []; q.forEach(function(d){ var o = d.data(); o.id = d.id; a.push(o); }); S.board = a; renderPublicBoard(); schedule(); }, function(){});
db.collection("settings").doc("app").onSnapshot(function(d){ S.settings = d.exists ? d.data() : {}; schedule(); waFloat(); fillContact(); }, function(){});
setTimeout(verifyBoot, 400);

$("contactForm").onsubmit = function(e){
  e.preventDefault();
  db.collection("messages").add({name: $("ctName").value.trim(), phone: $("ctPhone").value.trim(), msg: $("ctMsg").value.trim(), createdAt: TS()})
    .then(function(){ toast(T("আপনার বার্তা পাঠানো হয়েছে — কোষাধ্যক্ষের ইমেইলে পৌঁছে যাবে। জাযাকাল্লাহ খাইরান।", "Your message has been sent to the treasurer's email. Thank you.")); e.target.reset(); }).catch(ERR);
};
$("loginForm").onsubmit = function(e){
  e.preventDefault(); var b = this.querySelector("[type=submit]"); if(b.disabled || S.loggingIn) return; S.loggingIn = true; b.disabled = true; S.autoEnter = true; ls("kh-act", String(Date.now()));
  if(!b.dataset.html) b.dataset.html = b.innerHTML;
  b.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> ' + T("যাচাই করা হচ্ছে…", "Verifying…");
  auth.signInWithEmailAndPassword($("liEmail").value.trim(), $("liPass").value).then(function(){
    e.target.reset(); b.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> ' + T("ড্যাশবোর্ড খোলা হচ্ছে…", "Opening dashboard…");
    setTimeout(loginBtnReset, 20000);
  }, function(err){ S.autoEnter = false; loginBtnReset(); ERR(err); });
};
/* Google login — only for existing members / admins (no new sign-ups) */
if($("gLogin")) $("gLogin").onclick = function(){
  var b = this; b.disabled = true; S.gChecking = true; S.autoEnter = true; ls("kh-act", String(Date.now()));
  var pr = new firebase.auth.GoogleAuthProvider(); pr.setCustomParameters({prompt: "select_account"});
  try{ auth.languageCode = isEN() ? "en" : "bn"; }catch(_){}
  var cred = null;
  auth.signInWithPopup(pr).then(function(c){
    cred = c; var u = c.user, em = lc(u.email || "");
    return db.collection("users").doc(u.uid).get().then(function(d){ return d.exists && d.data().role === "admin"; }).catch(function(){ return false; }).then(function(isAdm){
      if(isAdm) return true;
      return db.collection("members").where("email", "==", em).limit(1).get().then(function(q){ return q.size > 0; }).catch(function(){ return false; });
    });
  }).then(function(ok){
    var u = cred.user; S.gChecking = false;
    if(ok){ $("loginForm").reset(); toast(T("সফলভাবে লগইন হয়েছে।", "Logged in successfully.")); onAuth(u); return; }
    S.autoEnter = false;
    var isNew = cred.additionalUserInfo && cred.additionalUserInfo.isNewUser;
    return (isNew ? u.delete().catch(function(){ return auth.signOut(); }) : auth.signOut()).then(function(){
      toast(T("এই Google অ্যাকাউন্ট (" + (u.email || "") + ") কোনো সদস্যের সাথে যুক্ত নয়। কোষাধ্যক্ষের সাথে যোগাযোগ করুন।", "This Google account (" + (u.email || "") + ") is not linked to any member. Please contact the treasurer."));
    });
  }).catch(function(err){ S.gChecking = false; S.autoEnter = false; if(auth.currentUser && cred && !auth.currentUser.isAnonymous){ onAuth(auth.currentUser); } ERR(err); })
    .then(function(){ b.disabled = false; });
};
$("forgot").onclick = function(){ showModal("reset"); setTimeout(function(){ $("rsEmail").focus(); }, 60); };
$("resetForm").onsubmit = function(e){
  e.preventDefault(); var em = $("rsEmail").value.trim(), b = this.querySelector("[type=submit]"); if(!em) return; b.disabled = true;
  try{ auth.languageCode = isEN() ? "en" : "bn"; }catch(_){}
  auth.sendPasswordResetEmail(em).then(function(){ $("rsOk").classList.remove("hide"); toast(T("পাসওয়ার্ড রিসেট লিংক ইমেইলে পাঠানো হয়েছে।", "Password reset link sent to your email.")); })
    .catch(function(err){ if(err && err.code === "auth/user-not-found"){ toast(T("এই ইমেইলে কোনো অ্যাকাউন্ট নেই।", "No account found with this email.")); } else ERR(err); })
    .then(function(){ b.disabled = false; });
};

function onAuth(u){
  if(!u){ S.user = null; $("loginTxt").textContent = T("সদস্য লগইন", "Member Login"); stopApp(); bootDone(); if(window.KH_APP){ leaveApp(); } return; }
  if(S.user && S.user.uid === u.uid && S.started) return;
  S.user = u; $("loginTxt").textContent = T("ড্যাশবোর্ড", "Dashboard");
  S.freshLogin = !!S.autoEnter; var fresh = S.freshLogin;
  var open = S.autoEnter || ss("kh-in") === "1" || !!window.KH_APP || !!window.KH_DESK; S.autoEnter = false; if(window.KH_APP) closeAuth(true);
  /* Fast login: the password is already verified by Firebase at this point. The role is read from the
     server as before; on a fresh login the device-limit check runs right after the dashboard opens
     (a fresh login is always the newest device, so it is never the one that gets signed out). */
  var ck = "kh-role-" + u.uid, cr = ls(ck);
  var prof = getProfile(u.uid).then(function(r){ S.profile = r.data; S.slowT0 = Date.now();
    if(r.ok && !r.data && u.email){ var np = {email: lc(u.email), name: u.displayName || "", role: "member", createdAt: TS()}; return db.collection("users").doc(u.uid).set(np).then(function(){ S.profile = np; }, function(){}); }
  }).then(function(){ var role = S.profile && S.profile.role === "admin" ? "admin" : "member"; if(S.profile) ls(ck, role); return role; });
  function gateLater(){ return devGate(u, true).then(function(ok){ if(!ok && S.user === u) devOut(); }); }
  if(fresh && (cr === "admin" || cr === "member")){
    S.role = cr; run();
    prof.then(function(role){ if(S.user !== u) return; if(role !== S.role){ location.reload(); return; } return gateLater(); });
    return;
  }
  prof.then(function(role){
    S.role = role;
    if(fresh){ run(); return gateLater(); }
    return devGate(u, fresh).then(function(ok){ if(!ok){ devOut(); return; } run(); });
  });
  function run(){
    startApp();
    if(open){ var v = S.after, p = null; S.after = null;
      if(!v){ try{ var last = JSON.parse(ss("kh-v") || "null"); if(last && last.v){ v = last.v; p = last.p; } }catch(_){} }
      enterApp(v || "dashboard", p); } else bootDone();
  }
}
auth.onAuthStateChanged(function(u){ if(u && S.gChecking) return; onAuth(u); });
})();
;window.KH_LOADED = 1;

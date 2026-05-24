const firebaseConfig = {
  apiKey: "AIzaSyBlRlWgPHzCoKHsDpp04_-ii7nrxhLkhOc",
  authDomain: "kamiwines.firebaseapp.com",
  projectId: "kamiwines",
  storageBucket: "kamiwines.firebasestorage.app",
  messagingSenderId: "916804554075",
  appId: "1:916804554075:web:ac988f8493e9417f2ade7e"
};

firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();

// Offline perzistence (IndexedDB): po prvním načtení drží data v prohlížeči;
// při F5 se zobrazí z cache a ze serveru se dotahují jen změny → výrazně méně čtení.
// Musí být voláno před prvním čtením (config.js se načítá jako první).
db.enablePersistence({ synchronizeTabs: true }).catch(function (err) {
  // failed-precondition = víc tabů bez podpory; unimplemented = prohlížeč neumí (private mode)
  console.warn('Firestore persistence nedostupná:', err && err.code);
});

const APP_VERSION = '3.0';
const ADMIN_EMAIL = 'kamil.jurik@easyportal365.com';

// Helpers ──────────────────────────────────────────────
function sklonujLahev(n) { return n === 1 ? 'láhev' : (n >= 2 && n <= 4) ? 'láhve' : 'lahví'; }

// Backward-compatible čtení viniční tratě (typo `vinacniTrat` v <=2.1)
function ctiVinicniTrat(v) { return v.vinicniTrat || v.vinacniTrat || ''; }

// Fyzické úložiště — popisky pozic dle typu (vinotéka: police/místo, sklep: box/řada).
function ulozisteLabels(typ) {
  return typ === 'sklep'
    ? { a: 'Box', b: 'Řada' }
    : { a: 'Police', b: 'Místo' };
}
function ulozisteTypNazev(typ) { return typ === 'sklep' ? 'Sklep' : 'Vinotéka'; }

// Sestaví čitelné umístění láhve, např. "Vinotéka obývák · police 3 · místo 5".
function formatUmisteni(v) {
  if (!v || !v.ulozisteId) return '';
  const L = ulozisteLabels(v.ulozisteTyp);
  const parts = [v.ulozisteNazev || ulozisteTypNazev(v.ulozisteTyp)];
  if (v.pozA !== undefined && v.pozA !== null && String(v.pozA).trim() !== '') parts.push(L.a.toLowerCase() + ' ' + v.pozA);
  if (v.pozB !== undefined && v.pozB !== null && String(v.pozB).trim() !== '') parts.push(L.b.toLowerCase() + ' ' + v.pozB);
  return parts.join(' · ');
}

// Hvězdičkové hodnocení s podporou půlhvězdy (desetinné hodnoty, např. 4.5).
// Textová varianta: plné ★ + "½" pro půlku (např. 4.5 → "★★★★½").
function hvezdyText(h) {
  if (!h) return '';
  const full = Math.floor(h);
  return '★'.repeat(full) + ((h - full) >= 0.5 ? '½' : '');
}
// Span varianta pro karty: 5 hvězd s třídami on/half (CSS .star.half = poloviční gold).
function hvezdySpany(h) {
  const val = h || 0;
  const full = Math.floor(val);
  const half = (val - full) >= 0.5;
  return [1, 2, 3, 4, 5].map(i => {
    const cls = i <= full ? ' on' : (i === full + 1 && half ? ' half' : '');
    return `<span class="star${cls}">★</span>`;
  }).join('');
}

// Audit log helper — používá ho admin.html, ale i jiné akce ho mohou volat
async function auditLog(akce, cil) {
  try {
    const u = auth.currentUser;
    if (!u) return;
    await db.collection('auditLog').add({
      adminUid:   u.uid,
      adminEmail: u.email,
      akce:       akce,
      cilUid:     cil?.uid   || null,
      cilEmail:   cil?.email || null,
      cilJmeno:   cil?.jmeno || null,
      casovaZnamka: firebase.firestore.FieldValue.serverTimestamp(),
    });
  } catch (e) { console.warn('audit log failed', e); }
}

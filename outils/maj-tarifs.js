/* ============================================================
   Recopie les prix de tarifs.js partout où ils apparaissent en dur :
   - les cartes de tarifs des pages Iron Gym, Chrifa et Mejdoub ;
   - les données pour Google (JSON-LD : priceRange et offres) ;
   - les phrases « dès … MAD » des descriptions et de l'accroche Chrifa.

   tarifs.js reste la seule source. Après avoir changé un prix :
       node outils/maj-tarifs.js
   Pour seulement vérifier que tout est à jour (aucun fichier modifié) :
       node outils/maj-tarifs.js --verifier
   ============================================================ */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const SITE = path.join(__dirname, '..');
const VERIFIER = process.argv.includes('--verifier');

// ---------- Lecture de tarifs.js ----------
const contexte = {};
vm.runInNewContext(fs.readFileSync(path.join(SITE, 'tarifs.js'), 'utf8') + '\nthis.TARIFS = TARIFS;', contexte);
const TARIFS = contexte.TARIFS;

const parMois = (f) => Math.round(f.prix / f.mois);
const periode = (f) => f.mois === 1 ? 'par mois' : `soit <strong>${parMois(f)} MAD</strong> / mois`;
const prestations = (f, indent) => f.prestations
    .map(p => `${indent}<li><i class="fas fa-check"></i> ${p}</li>`).join('\n');
const min = (cle) => Math.min(...TARIFS[cle].formules.map(f => f.prix));
const max = (cle) => Math.max(...TARIFS[cle].formules.map(f => f.prix));
const minParMois = (cle) => Math.min(...TARIFS[cle].formules.map(parMois));
const prix12 = (cle) => TARIFS[cle].formules.find(f => f.mois === 12).prix;

// ---------- Une maquette de carte par page (chaque salle a son design) ----------
const I = ' '.repeat(16);
const CARTES = {
    'iron-gym': (f) => [
        `${I}<div class="pricing-card${f.populaire ? ' featured' : ''}">`,
        ...(f.populaire ? [`${I}    <div class="pricing-badge">Populaire</div>`] : []),
        `${I}    <h3 class="pricing-name">${f.duree}</h3>`,
        `${I}    <div class="pricing-price">${f.prix} <span class="pricing-currency">MAD</span></div>`,
        `${I}    <div class="pricing-period">${periode(f)}</div>`,
        `${I}    <ul class="pricing-features">`,
        prestations(f, `${I}        `),
        `${I}    </ul>`,
        `${I}    <a href="index.html#contact" class="pricing-cta">Choisir</a>`,
        `${I}</div>`
    ].join('\n'),

    chrifa: (f, i) => [
        `${I}<div class="pricing-card${f.populaire ? ' featured' : ''} reveal"${i ? ` style="--delay: 0.${i}s"` : ''}>`,
        ...(f.populaire ? [`${I}    <div class="pricing-badge">Best Value</div>`] : []),
        `${I}    <h3 class="pricing-name">${f.duree}</h3>`,
        `${I}    <div class="pricing-price"><span class="pricing-currency">MAD</span>${f.prix}</div>`,
        `${I}    <div class="pricing-period">${periode(f)}</div>`,
        `${I}    <ul class="pricing-features">`,
        prestations(f, `${I}        `),
        `${I}    </ul>`,
        `${I}    <a href="index.html#contact" class="pricing-cta">S'inscrire</a>`,
        `${I}</div>`
    ].join('\n'),

    mejdoub: (f) => [
        `${I}<div class="pricing-card${f.populaire ? ' featured' : ''}">`,
        ...(f.populaire ? [`${I}    <div class="pricing-popular">Le + Populaire</div>`] : []),
        `${I}    <div class="pricing-header">`,
        `${I}        <h3 class="pricing-name">${f.duree}</h3>`,
        `${I}        <div class="pricing-price">${f.prix} <span class="pricing-currency">MAD</span></div>`,
        `${I}        <div class="pricing-period">${periode(f)}</div>`,
        `${I}    </div>`,
        `${I}    <ul class="pricing-features">`,
        prestations(f, `${I}        `),
        `${I}    </ul>`,
        `${I}    <a href="index.html#contact" class="pricing-cta">Choisir</a>`,
        `${I}</div>`
    ].join('\n')
};

// Adresse de la salle dans les données Google -> clé de tarifs.js
const SALLES_JSONLD = {
    'https://fitnessgoals.ma/iron-gym#salle': 'iron-gym',
    'https://fitnessgoals.ma/fg-performance-chrifa#salle': 'chrifa',
    'https://fitnessgoals.ma/fg-performance-mejdoub#salle': 'mejdoub'
};

// Phrases avec un prix, page par page : [motif, valeur à mettre]
const minGlobal = Math.min(...Object.keys(TARIFS).map(min));
const PHRASES = {
    'index.html': [[/(Abonnements dès )\d+( MAD)/g, () => minGlobal]],
    'iron-gym.html': [[/(Dès )\d+( MAD\.)/g, () => min('iron-gym')]],
    'fg-performance-chrifa.html': [
        [/(Abonnements dès )\d+( MAD)/g, () => min('chrifa')],
        [/(1 an )\d+( MAD)/g, () => prix12('chrifa')],
        [/(Dès <strong>)\d+( MAD<\/strong> \/ mois)/g, () => minParMois('chrifa')]
    ],
    'fg-performance-mejdoub.html': [[/(Abonnements dès )\d+( MAD)/g, () => min('mejdoub')]]
};
const PAGES_CARTES = { 'iron-gym.html': 'iron-gym', 'fg-performance-chrifa.html': 'chrifa', 'fg-performance-mejdoub.html': 'mejdoub' };

// ---------- Mise à jour d'une page ----------
function majPage(fichier) {
    const chemin = path.join(SITE, fichier);
    const brut = fs.readFileSync(chemin, 'utf8');
    const crlf = brut.includes('\r\n');
    let s = brut.replace(/\r\n/g, '\n');

    // 1. Cartes de tarifs (entre les repères <!-- TARIFS ... --> et <!-- /TARIFS -->)
    const cle = PAGES_CARTES[fichier];
    if (cle) {
        const re = /(<!-- TARIFS :[^\n]*-->\n)[\s\S]*?(\n *<!-- \/TARIFS -->)/;
        if (!re.test(s)) throw new Error(`${fichier} : repères <!-- TARIFS --> introuvables`);
        const cartes = TARIFS[cle].formules.map((f, i) => CARTES[cle](f, i)).join('\n');
        s = s.replace(re, (_, debut, fin) => debut + cartes + fin);
    }

    // 2. Données Google (JSON-LD)
    s = s.replace(/(<script type="application\/ld\+json">\n)([\s\S]*?)(\n *<\/script>)/g, (tout, debut, json, fin) => {
        const indent = json.match(/^ */)[0];
        const donnees = JSON.parse(json);
        let change = false;
        const visiter = (n) => {
            if (Array.isArray(n)) return n.forEach(visiter);
            if (!n || typeof n !== 'object') return;
            const c = SALLES_JSONLD[n['@id']];
            if (c && n.makesOffer) {
                n.priceRange = `${min(c)} - ${max(c)} MAD`;
                n.makesOffer = TARIFS[c].formules.map(f => ({
                    '@type': 'Offer',
                    name: `Abonnement ${f.mois} mois`,
                    price: String(f.prix),
                    priceCurrency: 'MAD'
                }));
                change = true;
            }
            Object.values(n).forEach(visiter);
        };
        visiter(donnees);
        if (!change) return tout;
        const texte = JSON.stringify(donnees, null, 2).split('\n').map(l => indent + l).join('\n');
        return debut + texte + fin;
    });

    // 3. Phrases « dès … MAD »
    for (const [motif, valeur] of PHRASES[fichier] || []) {
        if (!motif.test(s)) throw new Error(`${fichier} : phrase introuvable ${motif}`);
        s = s.replace(motif, (_, a, b) => a + valeur() + b);
    }

    const resultat = crlf ? s.replace(/\n/g, '\r\n') : s;
    if (resultat === brut) return false;
    if (!VERIFIER) fs.writeFileSync(chemin, resultat);
    return true;
}

const modifies = ['index.html', 'iron-gym.html', 'fg-performance-chrifa.html', 'fg-performance-mejdoub.html'].filter(majPage);
if (VERIFIER) {
    if (modifies.length) {
        console.error('Prix pas à jour dans : ' + modifies.join(', ') + '\nLancer : node outils/maj-tarifs.js');
        process.exit(1);
    }
    console.log('Tous les prix correspondent à tarifs.js.');
} else {
    console.log(modifies.length ? 'Mis à jour : ' + modifies.join(', ') : 'Rien à changer : tout correspond déjà à tarifs.js.');
}

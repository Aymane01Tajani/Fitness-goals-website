/* ============================================================
   FITNESS GOALS — MOTEUR D'ANIMATIONS
   ------------------------------------------------------------
   Se charge AVANT script.js. Tout est encapsulé dans une IIFE,
   rien n'est exposé globalement.

   Pour désactiver : retirer le <script> dans index.html.
   ============================================================ */

(() => {
    'use strict';

    const html = document.documentElement;
    const moinsDeMouvement = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Signale au CSS que le JS tourne (sinon le hero resterait masqué)
    html.classList.add('js-anim');


    /* ========== 1. PRÉCHARGEUR : COMPTEUR + RIDEAU ========== */
    const preloader = document.querySelector('.preloader');
    const compteur = document.querySelector('.loader-count');

    function ouvrirRideau() {
        if (!preloader || preloader.classList.contains('done')) return;
        preloader.classList.add('done');
        // On neutralise le calque une fois les volets sortis
        setTimeout(() => preloader.classList.add('hidden'), 950);
        demarrerHero();
    }

    if (preloader) {
        if (moinsDeMouvement) {
            if (compteur) compteur.firstChild.nodeValue = '100';
            setTimeout(ouvrirRideau, 300);
        } else {
            // Le compteur monte à 100, puis le rideau s'ouvre
            const duree = 1400;
            let debut = null;

            const tick = (t) => {
                if (debut === null) debut = t;
                const p = Math.min((t - debut) / duree, 1);
                const eased = 1 - Math.pow(1 - p, 3); // easeOutCubic
                if (compteur) {
                    compteur.firstChild.nodeValue = String(Math.round(eased * 100));
                }
                if (p < 1) {
                    requestAnimationFrame(tick);
                } else {
                    setTimeout(ouvrirRideau, 180);
                }
            };
            requestAnimationFrame(tick);

            // Filet de sécurité : le rideau s'ouvre quoi qu'il arrive
            setTimeout(ouvrirRideau, 4000);
        }
    }


    /* ========== 2. HERO : DÉCOUPAGE DU TITRE EN LETTRES ========== */
    // On parcourt l'arbre pour préserver les balises internes
    // (le <span class="glow">GOALS</span> notamment).
    const heroTitle = document.querySelector('.hero-title');
    const hero = document.querySelector('.hero');
    let compteurLettres = 0;

    function decouper(noeud) {
        const enfants = Array.from(noeud.childNodes);

        enfants.forEach(enfant => {
            if (enfant.nodeType === Node.TEXT_NODE) {
                const texte = enfant.nodeValue;
                // On ignore l'indentation du HTML : seuls les nœuds
                // porteurs de texte sont découpés (les espaces internes
                // de « YOUR BODY » sont conservés, eux).
                if (!texte.trim()) return;

                // Les lettres d'un même mot sont regroupées dans un
                // <span class="mot"> insécable : sans ça, le navigateur peut
                // couper entre deux lettres (« GO / AL » sur mobile).
                const frag = document.createDocumentFragment();
                let mot = null;
                for (const car of texte) {
                    const s = document.createElement('span');
                    s.className = car === ' ' ? 'ltr sp' : 'ltr';
                    s.textContent = car;
                    s.style.setProperty('--l', compteurLettres++);
                    if (car === ' ') {
                        mot = null;
                        frag.appendChild(s);
                    } else {
                        if (!mot) {
                            mot = document.createElement('span');
                            mot.className = 'mot';
                            frag.appendChild(mot);
                        }
                        mot.appendChild(s);
                    }
                }
                noeud.replaceChild(frag, enfant);

            } else if (enfant.nodeType === Node.ELEMENT_NODE) {
                decouper(enfant);
            }
        });
    }

    if (heroTitle && !moinsDeMouvement) {
        decouper(heroTitle);
    }

    function demarrerHero() {
        if (heroTitle) heroTitle.classList.add('revealed');
        if (hero) hero.classList.add('revealed');

        // script.js attend ce signal pour lancer les compteurs de stats :
        // sinon ils défileraient derrière le rideau encore fermé et
        // seraient déjà terminés à l'ouverture.
        window.FG_HERO_READY = true;
        document.dispatchEvent(new Event('fg:hero-ready'));
    }

    // Si aucun préchargeur n'est présent sur la page
    if (!preloader) demarrerHero();


    /* ========== 3. CURSEUR PERSONNALISÉ + AIMANTATION ========== */
    const sourisFine = window.matchMedia('(pointer: fine)').matches;
    const ring = document.getElementById('cursorRing');
    const dot = document.getElementById('cursorDot');
    const SELECTEUR_CLIQUABLE = 'a, button, .hamburger, .section-dot, .moment-item, .galerie-item, input[type="submit"]';
    // Sur une photo, l'anneau devient une pastille « VOIR »
    const SELECTEUR_VOIR = '.galerie-item, .moment-item';
    const SELECTEUR_AIMANT = '.btn, .nav-cta, .tarif-cta, .salle-cta, .form-submit, .pricing-cta';

    let souris = { x: 0, y: 0 };
    let anneau = { x: 0, y: 0 };
    let aimantActuel = null;

    if (sourisFine && ring && dot && !moinsDeMouvement) {
        html.classList.add('cursor-on');

        document.addEventListener('mousemove', (e) => {
            souris.x = e.clientX;
            souris.y = e.clientY;

            // Le point colle au curseur, l'anneau suit avec inertie
            dot.style.transform = `translate(${souris.x}px, ${souris.y}px)`;

            // Survol d'un élément cliquable
            const cible = e.target.closest(SELECTEUR_CLIQUABLE);
            ring.classList.toggle('hot', !!cible);
            dot.classList.toggle('hot', !!cible);
            const surPhoto = !!e.target.closest(SELECTEUR_VOIR);
            ring.classList.toggle('view', surPhoto);
            dot.classList.toggle('view', surPhoto);

            // Aimantation : le bouton se décale vers le curseur
            const aimant = e.target.closest(SELECTEUR_AIMANT);
            if (aimant !== aimantActuel) {
                if (aimantActuel) aimantActuel.style.transform = '';
                aimantActuel = aimant;
            }
            if (aimant) {
                const r = aimant.getBoundingClientRect();
                const dx = (e.clientX - (r.left + r.width / 2)) / r.width;
                const dy = (e.clientY - (r.top + r.height / 2)) / r.height;
                // Le -3px conserve l'effet de soulèvement au survol que
                // style.css appliquait, et que ce transform écraserait.
                aimant.style.transform = `translate(${dx * 14}px, ${dy * 10 - 3}px)`;
            }
        }, { passive: true });

        document.addEventListener('mouseleave', () => {
            ring.style.opacity = '0';
            dot.style.opacity = '0';
            // Sinon un bouton reste figé décalé quand la souris
            // quitte la fenêtre sans repasser sur du vide.
            if (aimantActuel) {
                aimantActuel.style.transform = '';
                aimantActuel = null;
            }
        });

        document.addEventListener('mouseenter', () => {
            ring.style.opacity = '';
            dot.style.opacity = '';
        });

        // Boucle d'inertie de l'anneau
        const suivre = () => {
            anneau.x += (souris.x - anneau.x) * 0.16;
            anneau.y += (souris.y - anneau.y) * 0.16;
            ring.style.transform = `translate(${anneau.x}px, ${anneau.y}px)`;
            requestAnimationFrame(suivre);
        };
        requestAnimationFrame(suivre);
    }


    /* ========== 4. RÉVÉLATIONS AU SCROLL ========== */
    const A_REVELER = [
        '.salle-card', '.activite-card', '.coach-card',
        // .galerie-item a sa propre entrée en rideau (script.js)
        '.pourquoi-feature', '.pourquoi-visual', '.moment-bloc',
        '.contact-item', '.contact-form-wrapper', '.section-header'
    ].join(', ');

    if (!moinsDeMouvement) {
        const observateurReveal = new IntersectionObserver((entrees) => {
            entrees.forEach(entree => {
                if (!entree.isIntersecting) return;
                entree.target.classList.add('shown');
                observateurReveal.unobserve(entree.target);
                // Carrousel (mobile) : les cartes cachées à droite n'entrent
                // jamais dans l'écran avant le glissement. On les affiche avec
                // la première, sinon elles arrivent en fondu pendant le geste.
                const grille = entree.target.parentElement;
                if (grille && grille.scrollWidth > grille.clientWidth + 1) {
                    Array.from(grille.children).forEach(carte => {
                        if (!carte.classList.contains('reveal')) return;
                        carte.classList.add('shown');
                        observateurReveal.unobserve(carte);
                    });
                }
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

        document.querySelectorAll(A_REVELER).forEach(el => {
            el.classList.add('reveal');
            // Décalage en cascade entre voisins d'une même grille
            const voisins = Array.from(el.parentElement?.children || []);
            el.style.setProperty('--r', Math.min(voisins.indexOf(el), 6));
            observateurReveal.observe(el);
        });
    }


    /* ========== 5. BROUILLAGE DES TITRES DE SECTION ========== */
    const CARACTERES = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&/*';

    function brouiller(el) {
        const final = el.textContent;
        const total = final.length;
        const duree = 620;
        let debut = null;
        el.classList.add('scrambling');

        const tick = (t) => {
            if (debut === null) debut = t;
            const p = Math.min((t - debut) / duree, 1);
            const figees = Math.floor(p * total);
            let sortie = '';

            for (let i = 0; i < total; i++) {
                if (final[i] === ' ') { sortie += ' '; continue; }
                sortie += i < figees
                    ? final[i]
                    : CARACTERES[Math.floor(Math.random() * CARACTERES.length)];
            }
            el.textContent = sortie;

            if (p < 1) {
                requestAnimationFrame(tick);
            } else {
                el.textContent = final;
                el.classList.remove('scrambling');
            }
        };
        requestAnimationFrame(tick);
    }

    if (!moinsDeMouvement) {
        const observateurTitre = new IntersectionObserver((entrees) => {
            entrees.forEach(entree => {
                if (!entree.isIntersecting) return;
                brouiller(entree.target);
                observateurTitre.unobserve(entree.target);
            });
        }, { threshold: 0.6 });

        document.querySelectorAll('.section-title .accent')
            .forEach(el => observateurTitre.observe(el));
    }


    /* ========== 6. BARRE DE PROGRESSION + POINTS DE SECTION ========== */
    const barre = document.getElementById('scrollProgress');
    const conteneurPoints = document.getElementById('sectionDots');
    const sectionsAvecId = Array.from(document.querySelectorAll('section[id]'));

    const ETIQUETTES = {
        home: 'Accueil', salles: 'Nos salles', activites: 'Activités',
        coachs: 'Coachs', pourquoi: 'Pourquoi nous', galerie: 'Galerie',
        tarifs: 'Tarifs', localisation: 'Localisation', contact: 'Contact'
    };

    let points = [];
    if (conteneurPoints) {
        sectionsAvecId.forEach(section => {
            const id = section.id;
            const b = document.createElement('button');
            b.type = 'button';
            b.className = 'section-dot';
            b.dataset.label = ETIQUETTES[id] || id;
            b.dataset.cible = id;
            b.setAttribute('aria-label', `Aller à ${b.dataset.label}`);
            b.addEventListener('click', () => {
                window.scrollTo({
                    top: section.offsetTop - 80,
                    behavior: moinsDeMouvement ? 'auto' : 'smooth'
                });
            });
            conteneurPoints.appendChild(b);
            points.push({ bouton: b, section });
        });
    }

    // Une seule boucle rAF pour tout ce qui dépend du scroll
    let scrollEnAttente = false;

    function auScroll() {
        const y = window.scrollY;

        if (barre) {
            const total = document.documentElement.scrollHeight - window.innerHeight;
            const ratio = total > 0 ? Math.min(y / total, 1) : 0;
            barre.style.transform = `scaleX(${ratio})`;
        }

        if (points.length) {
            // Même règle que le menu : ligne à 40 % de la hauteur d'écran
            const ligne = y + window.innerHeight * 0.4;
            let actif = points[0];
            for (const p of points) {
                if (ligne >= p.section.offsetTop) actif = p;
            }
            points.forEach(p => p.bouton.classList.toggle('active', p === actif));
        }

        scrollEnAttente = false;
    }

    window.addEventListener('scroll', () => {
        if (scrollEnAttente) return;
        scrollEnAttente = true;
        requestAnimationFrame(auScroll);
    }, { passive: true });

    auScroll();

})();

// ===== MOBILE MENU =====
const hamburger = document.querySelector('.hamburger');
const navMenu = document.querySelector('.nav-menu');
const navLinks = document.querySelectorAll('.nav-menu > li > .nav-link');
const navDropdown = document.querySelector('.nav-dropdown');
const dropdownToggle = document.querySelector('.nav-dropdown > .nav-link');

hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('active');
    navMenu.classList.toggle('active');
    document.body.style.overflow = navMenu.classList.contains('active') ? 'hidden' : '';
    // Close dropdown when menu closes
    if (!navMenu.classList.contains('active')) {
        navDropdown?.classList.remove('active');
    }
});

// Mobile dropdown toggle (click instead of hover)
if (dropdownToggle && navDropdown) {
    dropdownToggle.addEventListener('click', (e) => {
        if (window.innerWidth <= 1200) {
            e.preventDefault();
            navDropdown.classList.toggle('active');
        }
    });
}

// Close menu when clicking a regular nav link (not dropdown toggle)
navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
        const isDropdownLink = link.closest('.nav-dropdown');
        if (!isDropdownLink || window.innerWidth > 1200) {
            hamburger.classList.remove('active');
            navMenu.classList.remove('active');
            document.body.style.overflow = '';
        }
    });
});

// Close menu when clicking dropdown items
document.querySelectorAll('.dropdown-menu a').forEach(link => {
    link.addEventListener('click', () => {
        hamburger.classList.remove('active');
        navMenu.classList.remove('active');
        navDropdown?.classList.remove('active');
        document.body.style.overflow = '';
    });
});

// Close dropdown when resizing to desktop
window.addEventListener('resize', () => {
    if (window.innerWidth > 1200) {
        navDropdown?.classList.remove('active');
        hamburger.classList.remove('active');
        navMenu.classList.remove('active');
        document.body.style.overflow = '';
    }
});

// ===== SCROLL : NAVBAR + LIEN ACTIF + PARALLAXE =====
// Un seul écouteur, cadencé par requestAnimationFrame. Avant, trois
// écouteurs séparés écrivaient dans le DOM à chaque événement scroll,
// ce qui saccadait sur mobile.
const navbar = document.querySelector('.navbar');
const sections = document.querySelectorAll('section[id]');
const heroContent = document.querySelector('.hero-content');

// On met les liens en cache une fois pour toutes
const sectionLinks = Array.from(sections).map(section => ({
    section,
    link: document.querySelector(`.nav-link[href="#${section.id}"]`)
})).filter(item => item.link);

let scrollQueued = false;

function handleScroll() {
    const scrollY = window.scrollY;

    if (navbar) {
        navbar.classList.toggle('scrolled', scrollY > 50);
    }

    // La section active est celle qui traverse une ligne placée à 40 % de
    // la hauteur de l'écran : le lien change dès que la section occupe
    // l'écran, pas seulement quand son titre touche le haut (sinon
    // « Pourquoi nous », très longue, restait allumée sur la Galerie).
    const ligne = scrollY + window.innerHeight * 0.4;
    sectionLinks.forEach(({ section, link }) => {
        const top = section.offsetTop;
        const actif = ligne >= top && ligne < top + section.offsetHeight;
        link.classList.toggle('active', actif);
    });

    if (heroContent && scrollY < window.innerHeight) {
        heroContent.style.transform = `translateY(${scrollY * 0.3}px)`;
        heroContent.style.opacity = 1 - (scrollY / window.innerHeight);
    }

    scrollQueued = false;
}

window.addEventListener('scroll', () => {
    if (scrollQueued) return;
    scrollQueued = true;
    requestAnimationFrame(handleScroll);
}, { passive: true });

handleScroll();

// ===== HERO PARTICLES =====
const particlesContainer = document.getElementById('particles');

function createParticles() {
    const particleCount = 50;
    
    for (let i = 0; i < particleCount; i++) {
        const particle = document.createElement('div');
        particle.classList.add('particle');
        
        particle.style.left = `${Math.random() * 100}%`;
        particle.style.animationDelay = `${Math.random() * 15}s`;
        particle.style.animationDuration = `${15 + Math.random() * 10}s`;
        
        const colors = ['#00E5FF', '#39FF14', '#1EB4D2'];
        particle.style.background = colors[Math.floor(Math.random() * colors.length)];
        particle.style.boxShadow = `0 0 10px ${particle.style.background}`;
        
        particlesContainer.appendChild(particle);
    }
}

createParticles();

// ===== ANNÉES D'EXPÉRIENCE (section Pourquoi nous) =====
// Années complètes depuis l'ouverture (data-depuis="AAAA-MM") : 9+ en 2026,
// 10+ à partir de septembre 2027, etc. Le chiffre défile quand le cercle
// arrive à l'écran. « 9+ » reste écrit dans la page si le script ne tourne pas.
const experience = document.querySelector('.visual-number[data-depuis]');
if (experience) {
    const [anneeOuverture, moisOuverture] = experience.dataset.depuis.split('-').map(Number);
    const aujourdHui = new Date();
    const ans = aujourdHui.getFullYear() - anneeOuverture
        - (aujourdHui.getMonth() + 1 < moisOuverture ? 1 : 0);

    if (ans > 0) {
        experience.textContent = ans + '+';
        if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            const suiviExperience = new IntersectionObserver((entrees) => {
                if (!entrees[0].isIntersecting) return;
                suiviExperience.disconnect();
                const debut = performance.now();
                const defiler = (t) => {
                    const p = Math.min((t - debut) / 1400, 1);
                    experience.textContent = Math.round(ans * (1 - Math.pow(1 - p, 3))) + '+';
                    if (p < 1) requestAnimationFrame(defiler);
                };
                requestAnimationFrame(defiler);
            }, { threshold: 0.5 });
            suiviExperience.observe(experience);
        }
    }
}

// ===== COUNTER ANIMATION =====
const statNumbers = document.querySelectorAll('.stat-number');

const animateCounter = (element) => {
    const target = parseInt(element.getAttribute('data-target'));
    const duration = 2000;
    const step = target / (duration / 16);
    let current = 0;
    
    const updateCounter = () => {
        current += step;
        if (current < target) {
            element.textContent = Math.floor(current);
            requestAnimationFrame(updateCounter);
        } else {
            element.textContent = target;
        }
    };
    
    updateCounter();
};

// Intersection Observer for counters
const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            animateCounter(entry.target);
            counterObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.5 });

// On attend l'ouverture du rideau (animations.js) pour que le décompte
// soit visible. Si animations.js est absent, on démarre directement.
function observeCounters() {
    statNumbers.forEach(stat => counterObserver.observe(stat));
}

if (window.FG_HERO_READY || !document.querySelector('.preloader')) {
    observeCounters();
} else {
    document.addEventListener('fg:hero-ready', observeCounters, { once: true });
}

// ===== SMOOTH SCROLL =====
// Délégation : fonctionne aussi pour les liens créés dynamiquement
// (cartes de tarifs), et on ne bloque que les vraies ancres.
document.addEventListener('click', (e) => {
    // Un autre script a déjà géré ce clic (ex. « Nos Salles » dans le
    // menu mobile, qui ouvre la liste au lieu de défiler)
    if (e.defaultPrevented) return;
    const anchor = e.target.closest('a');
    if (!anchor) return;

    const href = anchor.getAttribute('href');
    if (!href || !href.startsWith('#') || href === '#') return;

    const target = document.querySelector(href);
    if (!target) return;

    e.preventDefault();
    window.scrollTo({
        top: target.offsetTop - 80,
        behavior: 'smooth'
    });
});

// ===== CONTACT FORM =====
// Les messages sont envoyés par FormSubmit (formsubmit.co) vers cette adresse.
// Au tout premier envoi, FormSubmit envoie un mail d'activation à cette
// adresse : il faut cliquer sur le lien pour que les messages arrivent.
const EMAIL_RECEPTION = 'fitnessgoals.club23@gmail.com';
const contactForm = document.getElementById('contactForm');

contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const selectSalle = document.getElementById('salle');
    const formData = {
        name: document.getElementById('name').value,
        email: document.getElementById('email').value,
        phone: document.getElementById('phone').value,
        // Le nom affiché de la salle, plus lisible dans le mail que la valeur technique
        salle: selectSalle.options[selectSalle.selectedIndex]?.text || '',
        message: document.getElementById('message').value
    };

    const submitBtn = contactForm.querySelector('.form-submit');
    const originalText = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Envoi...';

    let envoye = false;
    try {
        const reponse = await fetch(`https://formsubmit.co/ajax/${EMAIL_RECEPTION}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
            body: JSON.stringify({
                'Nom': formData.name,
                'Email': formData.email,
                'Téléphone': formData.phone,
                'Salle': formData.salle,
                'Message': formData.message,
                // Trace du consentement (case obligatoire du formulaire, loi 09-08)
                'Consentement': 'Oui, case cochée sur le site',
                _subject: `Nouveau message du site — ${formData.name} (${formData.salle})`,
                _replyto: formData.email,
                _template: 'table'
            })
        });
        const resultat = await reponse.json().catch(() => ({}));
        envoye = reponse.ok && String(resultat.success) === 'true';
    } catch (err) {
        envoye = false;
    }

    if (envoye) {
        submitBtn.innerHTML = '<i class="fas fa-check"></i> Envoyé!';
        submitBtn.style.background = 'linear-gradient(135deg, #39FF14, #32CD32)';
        contactForm.reset();
    } else {
        submitBtn.innerHTML = '<i class="fas fa-triangle-exclamation"></i> Échec — réessayez ou écrivez-nous sur WhatsApp';
        submitBtn.style.background = 'linear-gradient(135deg, #FF5252, #D32F2F)';
    }

    setTimeout(() => {
        submitBtn.innerHTML = originalText;
        submitBtn.style.background = '';
        submitBtn.disabled = false;
    }, envoye ? 3000 : 5000);
});

// ===== CURSOR GLOW EFFECT =====
// Seule la carte réellement survolée est mesurée. La version
// précédente parcourait toutes les cartes à chaque mousemove, soit
// une quinzaine de getBoundingClientRect() par pixel de déplacement.
document.addEventListener('mousemove', (e) => {
    const card = e.target.closest('.salle-card, .activite-card, .tarif-card');
    if (!card) return;

    const rect = card.getBoundingClientRect();
    card.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
    card.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
}, { passive: true });

// ===== TILT EFFECT ON CARDS =====
const tiltCards = document.querySelectorAll('.salle-card');

tiltCards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        const rotateX = (y - centerY) / 20;
        const rotateY = (centerX - x) / 20;
        
        card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-10px)`;
    });
    
    card.addEventListener('mouseleave', () => {
        card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) translateY(0)';
    });
});

// ===== SÉLECTEUR DE TARIFS PAR SALLE =====
// Les données viennent de tarifs.js — ce fichier ne fait que l'affichage.
const tarifsSection = document.getElementById('tarifs');
const tarifTabs = document.getElementById('tarifTabs');
const tarifsGrid = document.getElementById('tarifsGrid');
const tarifNote = document.getElementById('tarifNote');
const tarifPageLink = document.getElementById('tarifPageLink');
const tarifDots = document.getElementById('tarifDots');

if (tarifsSection && tarifTabs && tarifsGrid && typeof TARIFS !== 'undefined') {
    const pill = tarifTabs.querySelector('.tarif-tabs-pill');
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const cles = Object.keys(TARIFS);
    const fmt = (n) => n.toLocaleString('fr-FR');

    let salleActive = cles[0];
    let enAttente = true; // on retient l'animation jusqu'à l'entrée dans le viewport

    // --- Construction des onglets ---
    cles.forEach((cle, i) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'tarif-tab' + (i === 0 ? ' active' : '');
        btn.setAttribute('role', 'tab');
        btn.setAttribute('aria-selected', i === 0 ? 'true' : 'false');
        btn.dataset.salle = cle;
        btn.textContent = TARIFS[cle].nom;
        btn.addEventListener('click', () => selectionner(cle));
        tarifTabs.appendChild(btn);
    });

    // On mesure aussi la hauteur/position verticale : si les onglets
    // passent sur deux lignes, le curseur suit quand même.
    function placerPill() {
        const actif = tarifTabs.querySelector('.tarif-tab.active');
        if (!actif || !pill) return;
        pill.style.width = `${actif.offsetWidth}px`;
        pill.style.height = `${actif.offsetHeight}px`;
        pill.style.transform = `translate(${actif.offsetLeft}px, ${actif.offsetTop}px)`;
        pill.classList.add('ready');
    }

    // --- Animation du prix (effet compteur) ---
    function roulerPrix(el, cible, delai) {
        if (reduceMotion) {
            el.textContent = fmt(cible);
            return;
        }
        const duree = 1000;
        let debut = null;
        const tick = (t) => {
            if (debut === null) debut = t;
            const p = Math.min((t - debut) / duree, 1);
            const eased = 1 - Math.pow(2, -10 * p); // easeOutExpo
            el.textContent = fmt(Math.round(cible * eased));
            if (p < 1) {
                requestAnimationFrame(tick);
            } else {
                el.textContent = fmt(cible);
            }
        };
        setTimeout(() => requestAnimationFrame(tick), delai);
    }

    // --- Construction des cartes ---
    function construire(cle) {
        const salle = TARIFS[cle];
        tarifsGrid.innerHTML = '';

        // Référence pour le calcul des économies : la formule la plus courte
        const ref = salle.formules[0];
        const refParMois = ref.prix / ref.mois;

        salle.formules.forEach((f, i) => {
            const parMois = Math.round(f.prix / f.mois);
            const economie = Math.round(refParMois * f.mois - f.prix);

            const card = document.createElement('article');
            card.className = 'tarif-card' + (f.populaire ? ' featured' : '');
            card.style.setProperty('--i', i);

            card.innerHTML = `
                ${f.populaire ? '<div class="tarif-badge">Le + populaire</div>' : ''}
                <div class="tarif-header">
                    <span class="tarif-name">${f.duree}</span>
                    <div class="tarif-price">
                        <span class="price">0</span>
                        <span class="currency">MAD</span>
                    </div>
                    ${f.mois > 1 ? `<div class="tarif-permois">soit <strong>${fmt(parMois)} MAD</strong> / mois</div>` : '<div class="tarif-permois">par mois</div>'}
                    ${economie > 0 ? `<div class="tarif-economie"><i class="fas fa-piggy-bank"></i> Vous économisez ${fmt(economie)} MAD</div>` : ''}
                </div>
                <ul class="tarif-features">
                    ${f.prestations.map(p => `<li><i class="fas fa-check"></i> ${p}</li>`).join('')}
                </ul>
                <a href="#contact" class="tarif-cta${f.populaire ? ' featured' : ''}">Choisir</a>
                ${f.populaire ? '<div class="tarif-glow"></div>' : ''}
            `;

            tarifsGrid.appendChild(card);
        });

        // Contexte de la salle
        tarifsSection.dataset.accent = salle.accent;
        if (tarifNote) tarifNote.textContent = salle.note;

        if (tarifPageLink) {
            if (salle.page) {
                tarifPageLink.href = salle.page;
                tarifPageLink.querySelector('span').textContent = `Voir la page ${salle.nom}`;
                tarifPageLink.style.display = '';
            } else {
                tarifPageLink.href = '#salles';
                tarifPageLink.querySelector('span').textContent = 'Découvrir nos 4 salles';
                tarifPageLink.style.display = '';
            }
        }

        // Mobile (carrousel) : points à jour et ouverture sur la formule
        // « Le + populaire ». Sur ordinateur la grille ne défile pas : rien ne bouge.
        if (tarifDots) brancherCarrousel(tarifDots);
        const vedette = tarifsGrid.querySelector('.tarif-card.featured');
        tarifsGrid.scrollLeft = 0;
        if (vedette && tarifsGrid.scrollWidth > tarifsGrid.clientWidth) {
            const marge = parseFloat(getComputedStyle(tarifsGrid).scrollPaddingLeft) || 0;
            tarifsGrid.scrollLeft = vedette.getBoundingClientRect().left
                - tarifsGrid.getBoundingClientRect().left - marge;
        }
    }

    // --- Lancement des animations d'entrée ---
    function jouerEntree() {
        tarifsGrid.querySelectorAll('.tarif-card').forEach((card, i) => {
            card.classList.add('enter');
            const prix = card.querySelector('.price');
            const cible = TARIFS[salleActive].formules[i].prix;
            roulerPrix(prix, cible, reduceMotion ? 0 : 150 + i * 90);
        });
    }

    // --- Changement de salle ---
    function selectionner(cle) {
        if (cle === salleActive && !enAttente) return;
        salleActive = cle;

        tarifTabs.querySelectorAll('.tarif-tab').forEach(t => {
            const actif = t.dataset.salle === cle;
            t.classList.toggle('active', actif);
            t.setAttribute('aria-selected', actif ? 'true' : 'false');
        });
        placerPill();

        const sortie = reduceMotion ? 0 : 260;
        tarifsGrid.classList.add('leaving', 'switching');

        setTimeout(() => {
            construire(cle);
            tarifsGrid.classList.remove('leaving');
            jouerEntree();
            tarifsGrid.classList.remove('switching');
        }, sortie);
    }

    // Rendu initial : on construit tout de suite, on anime à l'entrée dans l'écran
    construire(salleActive);
    tarifsGrid.classList.add('leaving');
    placerPill();
    window.addEventListener('resize', placerPill);
    window.addEventListener('load', placerPill);
    // Les polices Google arrivent après le premier rendu et changent
    // la largeur des onglets : on repositionne une fois chargées.
    if (document.fonts) document.fonts.ready.then(placerPill);

    const tarifObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                enAttente = false;
                tarifsGrid.classList.remove('leaving');
                jouerEntree();
                tarifObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.15 });

    tarifObserver.observe(tarifsGrid);
}

// ===== ACTIVITÉS =====
// Une carte « Voir en photos » ouvre la galerie sur la bonne zone.
const activitesGrid = document.querySelector('.activites-grid');

if (activitesGrid) {
    activitesGrid.addEventListener('click', (e) => {
        const carte = e.target.closest('[data-galerie]');
        if (!carte) return;
        const onglet = document.querySelector(`#galerieTabs .galerie-tab[data-filtre="${carte.dataset.galerie}"]`);
        if (onglet && !onglet.classList.contains('active')) onglet.click();
    });
}

// ===== CARROUSELS MOBILES (Salles, Activités, Tarifs) =====
// Les points sous chaque carrousel suivent la carte affichée.
// Sur ordinateur les points sont masqués en CSS : ce code ne gêne pas.
// À rappeler quand les cartes changent (tarifs : une grille par salle).
function brancherCarrousel(points) {
    const grille = points.previousElementSibling;
    if (!grille) return;
    points._suivi?.disconnect();
    points.innerHTML = '';
    const cartes = Array.from(grille.children);
    cartes.forEach(() => points.appendChild(document.createElement('span')));
    const marques = Array.from(points.children);
    marques[0]?.classList.add('active');
    points._suivi = new IntersectionObserver((entrees) => {
        entrees.forEach(entree => {
            if (!entree.isIntersecting) return;
            const i = cartes.indexOf(entree.target);
            marques.forEach((m, j) => m.classList.toggle('active', j === i));
        });
    }, { root: grille, threshold: 0.6 });
    cartes.forEach(c => points._suivi.observe(c));
}

document.querySelectorAll('.carrousel-dots').forEach(brancherCarrousel);

// ===== SÉLECTEUR DE LOCALISATION PAR SALLE =====
// Les adresses et cartes viennent de localisations.js — ici, uniquement l'affichage.
const locSection = document.getElementById('localisation');
const locTabs = document.getElementById('locTabs');
const locMap = document.getElementById('locMap');
const locPanel = document.getElementById('locPanel');

if (locSection && locTabs && locMap && locPanel && typeof LOCALISATIONS !== 'undefined') {
    const locPill = locTabs.querySelector('.loc-tabs-pill');
    const locCles = Object.keys(LOCALISATIONS);
    let locActive = locCles[0];

    // --- Onglets ---
    locCles.forEach((cle, i) => {
        const btn = document.createElement('button');
        btn.className = 'loc-tab' + (i === 0 ? ' active' : '');
        btn.type = 'button';
        btn.setAttribute('role', 'tab');
        btn.setAttribute('aria-selected', i === 0 ? 'true' : 'false');
        btn.dataset.salle = cle;
        btn.textContent = LOCALISATIONS[cle].nom;
        btn.addEventListener('click', () => selectionnerLieu(cle));
        locTabs.appendChild(btn);
    });

    function placerLocPill() {
        const actif = locTabs.querySelector('.loc-tab.active');
        if (!actif || !locPill) return;
        locPill.style.width = `${actif.offsetWidth}px`;
        locPill.style.height = `${actif.offsetHeight}px`;
        locPill.style.transform = `translate(${actif.offsetLeft}px, ${actif.offsetTop}px)`;
        locPill.classList.add('ready');
    }

    // --- Construction de la carte + du panneau d'infos ---
    function construireLieu(cle) {
        const s = LOCALISATIONS[cle];
        locSection.dataset.accent = s.accent;

        // La carte n'est chargée que si l'adresse d'intégration est renseignée
        locMap.innerHTML = s.embed
            ? `<iframe src="${s.embed}" title="Carte — ${s.nom}" loading="lazy" allowfullscreen
                       referrerpolicy="strict-origin-when-cross-origin"></iframe>`
            : `<div class="loc-placeholder">
                   <i class="fas fa-map-marked-alt"></i>
                   <p>Carte bientôt disponible</p>
                   <span>${s.nom}</span>
               </div>`;

        // Destination de l'itinéraire : coordonnées si connues, sinon recherche texte
        const dest = (s.lat && s.lng)
            ? `${s.lat},${s.lng}`
            : encodeURIComponent(`${s.adresse} ${s.ville}`);
        const lienItineraire = `https://www.google.com/maps/dir/?api=1&destination=${dest}`;

        locPanel.innerHTML = `
            <h3 class="loc-name">${s.nom}</h3>
            <ul class="loc-details">
                <li><i class="fas fa-map-marker-alt"></i><div><h4>Adresse</h4><p>${s.adresse}<br>${s.ville}</p></div></li>
                <li><i class="fas fa-clock"></i><div><h4>Horaires</h4><p>${s.horaires}</p></div></li>
                <li><i class="fas fa-phone"></i><div><h4>Téléphone</h4><p>${s.telephone}</p></div></li>
            </ul>
            <div class="loc-actions">
                <a href="${lienItineraire}" class="loc-btn primary" target="_blank" rel="noopener">
                    <i class="fas fa-diamond-turn-right"></i><span>Itinéraire</span>
                </a>
                ${s.page
                    ? `<a href="${s.page}" class="loc-btn"><i class="fas fa-arrow-right"></i><span>Voir la salle</span></a>`
                    : `<a href="#contact" class="loc-btn"><i class="fas fa-envelope"></i><span>Nous écrire</span></a>`}
            </div>
        `;
    }

    function selectionnerLieu(cle) {
        if (cle === locActive) return;
        locActive = cle;

        locTabs.querySelectorAll('.loc-tab').forEach(t => {
            const actif = t.dataset.salle === cle;
            t.classList.toggle('active', actif);
            t.setAttribute('aria-selected', actif ? 'true' : 'false');
        });
        placerLocPill();

        const wrapper = locSection.querySelector('.loc-wrapper');
        wrapper.classList.add('switching');
        setTimeout(() => {
            construireLieu(cle);
            wrapper.classList.remove('switching');
        }, 220);
    }

    construireLieu(locActive);
    placerLocPill();
    window.addEventListener('resize', placerLocPill);
    window.addEventListener('load', placerLocPill);
    if (document.fonts) document.fonts.ready.then(placerLocPill);
}
// ===== GALERIE FILTRABLE PAR ZONE =====
// Onglets Tout / Musculation / Combat / Cardio. Au changement d'onglet,
// les photos qui restent glissent vers leur nouvelle place (technique
// FLIP : on mesure avant et après, puis on anime l'écart), celles qui
// arrivent s'ouvrent en rideau comme à l'entrée dans l'écran.
const galerieGrid = document.getElementById('galerieGrid');
const galerieTabs = document.getElementById('galerieTabs');

if (galerieGrid && galerieTabs) {
    const tuiles = Array.from(galerieGrid.querySelectorAll('.galerie-item'));
    const ongletsGalerie = Array.from(galerieTabs.querySelectorAll('.galerie-tab'));
    const galeriePill = galerieTabs.querySelector('.galerie-tabs-pill');
    const calme = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        || !document.documentElement.classList.contains('js-anim');
    const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';
    const DUREE_RIDEAU = 1600; // doit couvrir les transitions de style.css
    let filtreActif = galerieTabs.querySelector('.galerie-tab.active')?.dataset.filtre || 'musculation';
    let enCours = false;
    galerieGrid.dataset.filtre = filtreActif;
    tuiles.forEach(t => t.classList.toggle('is-hidden', t.dataset.zone !== filtreActif));

    function placerGaleriePill() {
        const actif = galerieTabs.querySelector('.galerie-tab.active');
        if (!actif || !galeriePill) return;
        galeriePill.style.width = `${actif.offsetWidth}px`;
        galeriePill.style.height = `${actif.offsetHeight}px`;
        galeriePill.style.transform = `translate(${actif.offsetLeft}px, ${actif.offsetTop}px)`;
        galeriePill.classList.add('ready');
    }

    // Chrome ne télécharge pas une image « lazy » tant qu'elle est masquée
    // par le rideau : on lance donc le chargement nous-mêmes.
    const chargerImages = () => tuiles.forEach(t => {
        const img = t.querySelector('img');
        if (img && img.loading !== 'eager') img.loading = 'eager';
    });

    // Promesse résolue quand la photo est prête (1,5 s maximum)
    const imagePrete = (img) => {
        if (!img || (img.complete && img.naturalWidth)) return Promise.resolve();
        const decodage = img.decode ? img.decode().catch(() => {}) : Promise.resolve();
        return Promise.race([decodage, new Promise(r => setTimeout(r, 1500))]);
    };

    // Ouvre le rideau d'une tuile une fois sa photo prête, puis lui rend
    // le zoom de survol rapide
    function ouvrirTuile(tuile, rang) {
        const img = tuile.querySelector('img');
        if (img) img.loading = 'eager';
        imagePrete(img).then(() => {
            tuile.style.setProperty('--r', rang);
            tuile.classList.add('in-view');
            clearTimeout(tuile._installee);
            tuile._installee = setTimeout(() => tuile.classList.add('settled'), DUREE_RIDEAU + rang * 90);
        });
    }

    // --- Entrée au scroll ---
    let observateurGalerie = null;
    if (calme || !('IntersectionObserver' in window)) {
        tuiles.forEach(t => t.classList.add('in-view', 'settled'));
    } else {
        // Préchargement quand la galerie approche (avant que les rideaux s'ouvrent)
        const observateurApproche = new IntersectionObserver((entrees) => {
            if (!entrees.some(e => e.isIntersecting)) return;
            chargerImages();
            observateurApproche.disconnect();
        }, { rootMargin: '1200px 0px' });
        observateurApproche.observe(galerieGrid);

        observateurGalerie = new IntersectionObserver((entrees) => {
            // Cascade entre les tuiles qui apparaissent ensemble
            entrees.filter(e => e.isIntersecting).forEach((e, i) => {
                ouvrirTuile(e.target, i);
                observateurGalerie.unobserve(e.target);
            });
        }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });
        tuiles.forEach(t => observateurGalerie.observe(t));
    }

    const appartient = (tuile, filtre) => tuile.dataset.zone === filtre;

    function filtrer(filtre) {
        if (filtre === filtreActif || enCours) return;
        filtreActif = filtre;

        ongletsGalerie.forEach(o => {
            const actif = o.dataset.filtre === filtre;
            o.classList.toggle('active', actif);
            o.setAttribute('aria-selected', actif ? 'true' : 'false');
        });
        placerGaleriePill();

        if (calme) {
            galerieGrid.dataset.filtre = filtre;
            tuiles.forEach(t => t.classList.toggle('is-hidden', !appartient(t, filtre)));
            return;
        }

        enCours = true;
        const visiblesAvant = tuiles.filter(t => !t.classList.contains('is-hidden'));
        const sortantes = visiblesAvant.filter(t => !appartient(t, filtre));

        // 1. Les photos qui quittent la grille s'effacent
        const sorties = sortantes.map(t => t.animate(
            [{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(0.94)' }],
            { duration: 220, easing: 'ease-in', fill: 'forwards' }
        ).finished);

        Promise.all(sorties).then(() => {
            // 2. Mesure « avant »
            const avant = new Map(visiblesAvant.map(t => [t, t.getBoundingClientRect()]));
            const hauteurAvant = galerieGrid.offsetHeight;

            // 3. Nouvelle disposition
            galerieGrid.dataset.filtre = filtre;
            const entrantes = [];
            tuiles.forEach(t => {
                const garde = appartient(t, filtre);
                const etaitCachee = t.classList.contains('is-hidden');
                t.getAnimations().forEach(a => a.cancel());
                if (garde && etaitCachee) {
                    // Rideau refermé avant réaffichage, pour qu'il se rouvre
                    t.classList.remove('in-view', 'settled');
                    observateurGalerie?.unobserve(t);
                    entrantes.push(t);
                }
                t.classList.toggle('is-hidden', !garde);
            });
            const hauteurApres = galerieGrid.offsetHeight;

            // 4. Les photos restantes partent de leur ancienne place
            const animations = [];
            tuiles.forEach(t => {
                const r0 = avant.get(t);
                if (!r0 || t.classList.contains('is-hidden')) return;
                t.classList.add('in-view', 'settled');
                const r = t.getBoundingClientRect();
                const sx = r0.width / r.width;
                const sy = r0.height / r.height;
                const dx = r0.left - r.left;
                const dy = r0.top - r.top;
                if (Math.abs(dx) < 1 && Math.abs(dy) < 1 && Math.abs(sx - 1) < 0.01 && Math.abs(sy - 1) < 0.01) return;

                animations.push(t.animate(
                    [{ transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})` }, { transform: 'none' }],
                    { duration: 750, easing: EASE }
                ).finished);
                // Contre-échelle du contenu : la photo n'est pas déformée,
                // c'est le cadre qui se redimensionne autour d'elle
                t.querySelector('.galerie-inner')?.animate(
                    [{ transform: `scale(${1 / sx}, ${1 / sy})` }, { transform: 'none' }],
                    { duration: 750, easing: EASE }
                );
            });

            // 5. Les nouvelles s'ouvrent en rideau, en cascade
            requestAnimationFrame(() => {
                entrantes.forEach((t, i) => ouvrirTuile(t, i + 2));
            });

            // 6. La hauteur de la grille suit en douceur
            if (Math.abs(hauteurAvant - hauteurApres) > 1) {
                galerieGrid.animate(
                    [{ height: `${hauteurAvant}px` }, { height: `${hauteurApres}px` }],
                    { duration: 750, easing: EASE }
                );
            }

            return Promise.all(animations);
        }).catch(() => {}).finally(() => {
            enCours = false;
        });
    }

    ongletsGalerie.forEach(o => o.addEventListener('click', () => filtrer(o.dataset.filtre)));

    // Flèches gauche/droite entre les onglets
    galerieTabs.addEventListener('keydown', (e) => {
        if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
        const i = ongletsGalerie.findIndex(o => o.classList.contains('active'));
        const suivant = ongletsGalerie[(i + (e.key === 'ArrowRight' ? 1 : -1) + ongletsGalerie.length) % ongletsGalerie.length];
        suivant.focus();
        filtrer(suivant.dataset.filtre);
    });

    placerGaleriePill();
    window.addEventListener('resize', placerGaleriePill);
    window.addEventListener('load', placerGaleriePill);
    if (document.fonts) document.fonts.ready.then(placerGaleriePill);
}

// ===== VISIONNEUSE PHOTOS / VIDÉOS (Galerie + section Pourquoi nous) =====
// Chaque .moment-item / .galerie-item contient une <img> ou une <video> :
// un clic l'ouvre en grand ; flèches, clavier ou glissement au doigt font
// défiler les éléments du même bloc (dans la galerie : ceux de l'onglet actif).
const momentItems = document.querySelectorAll('.moment-item, .galerie-item');

if (momentItems.length) {
    const sansAnimation = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const visionneuse = document.createElement('div');
    visionneuse.className = 'visionneuse';
    visionneuse.setAttribute('role', 'dialog');
    visionneuse.setAttribute('aria-modal', 'true');
    visionneuse.setAttribute('aria-label', 'Visionneuse');
    visionneuse.innerHTML = `
        <div class="visionneuse-compteur" aria-live="polite"></div>
        <button type="button" class="visionneuse-close" aria-label="Fermer"><i class="fas fa-xmark"></i></button>
        <button type="button" class="visionneuse-prev" aria-label="Précédent"><i class="fas fa-chevron-left"></i></button>
        <button type="button" class="visionneuse-next" aria-label="Suivant"><i class="fas fa-chevron-right"></i></button>
        <div class="visionneuse-media"></div>
    `;
    document.body.appendChild(visionneuse);
    const zoneMedia = visionneuse.querySelector('.visionneuse-media');
    const compteur = visionneuse.querySelector('.visionneuse-compteur');
    const btnPrev = visionneuse.querySelector('.visionneuse-prev');
    const btnNext = visionneuse.querySelector('.visionneuse-next');

    let groupe = [];
    let position = 0;
    let declencheur = null;

    // Source d'une vidéo sans le « #t=… » qui sert seulement à l'aperçu
    const sourceVideo = (video) =>
        (video.getAttribute('src') || video.querySelector('source')?.getAttribute('src') || '').split('#')[0];

    // Version la plus grande annoncée dans le srcset (la grille charge la petite)
    const sourceHD = (img) => {
        const candidats = (img.getAttribute('srcset') || '').split(',').map(s => s.trim().split(/\s+/)[0]).filter(Boolean);
        return candidats.length ? candidats[candidats.length - 1] : (img.currentSrc || img.src);
    };

    const legendeDe = (item) =>
        item.querySelector('.galerie-titre')?.textContent || item.querySelector('figcaption')?.textContent || '';

    const deuxChiffres = (n) => String(n).padStart(2, '0');

    function precharger(item) {
        const img = item?.querySelector('img');
        if (img) new Image().src = sourceHD(img);
    }

    function afficher(item, sens = 0) {
        const video = item.querySelector('video');
        const legende = legendeDe(item);
        const zone = item.querySelector('.galerie-zone')?.textContent || '';
        let media;

        if (video) {
            media = document.createElement('video');
            media.src = sourceVideo(video);
            media.controls = true;
            media.autoplay = true;
            media.playsInline = true;
        } else {
            const img = item.querySelector('img');
            media = document.createElement('img');
            // La vignette déjà chargée s'affiche tout de suite, la HD la remplace
            media.src = img.currentSrc || img.src;
            media.alt = img.alt;
            const hd = sourceHD(img);
            if (hd && hd !== media.src) {
                const chargeur = new Image();
                chargeur.onload = () => { media.src = hd; };
                chargeur.src = hd;
            }
        }

        const cadre = document.createElement('div');
        cadre.className = 'visionneuse-cadre';
        if (!sansAnimation && sens) cadre.classList.add(sens > 0 ? 'depuis-droite' : 'depuis-gauche');
        cadre.appendChild(media);
        if (legende) {
            const p = document.createElement('p');
            p.textContent = legende;
            cadre.appendChild(p);
        }
        zoneMedia.replaceChildren(cadre);

        const plusieurs = groupe.length > 1;
        btnPrev.hidden = !plusieurs;
        btnNext.hidden = !plusieurs;
        compteur.innerHTML = plusieurs
            ? `<strong>${deuxChiffres(position + 1)}</strong> / ${deuxChiffres(groupe.length)}${zone ? `<span>${zone}</span>` : ''}`
            : '';

        if (plusieurs) {
            precharger(groupe[(position + 1) % groupe.length]);
            precharger(groupe[(position - 1 + groupe.length) % groupe.length]);
        }
    }

    function ouvrir(item) {
        const conteneur = item.closest('.moment-grid, .galerie-grid');
        groupe = conteneur
            ? Array.from(conteneur.querySelectorAll('.moment-item, .galerie-item')).filter(el => !el.classList.contains('is-hidden'))
            : [item];
        // Ordre de lecture à l'écran (ligne puis colonne), qui diffère de
        // l'ordre du HTML quand la grille place les photos par zones
        const rects = new Map(groupe.map(el => [el, el.getBoundingClientRect()]));
        groupe.sort((a, b) =>
            (Math.round(rects.get(a).top) - Math.round(rects.get(b).top)) ||
            (rects.get(a).left - rects.get(b).left));
        position = Math.max(groupe.indexOf(item), 0);
        declencheur = item;
        afficher(item);
        visionneuse.classList.add('open');
        document.body.style.overflow = 'hidden';
        // La souris n'a pas bougé : on retire la pastille « VOIR » restée affichée
        document.querySelectorAll('.cursor-ring, .cursor-dot').forEach(c => c.classList.remove('view', 'hot'));
        visionneuse.querySelector('.visionneuse-close').focus();
    }

    function fermer() {
        visionneuse.classList.remove('open');
        zoneMedia.replaceChildren(); // coupe la vidéo en cours
        document.body.style.overflow = '';
        declencheur?.focus();
    }

    function defiler(sens) {
        position = (position + sens + groupe.length) % groupe.length;
        afficher(groupe[position], sens);
    }

    momentItems.forEach(item => {
        const video = item.querySelector('video');
        item.tabIndex = 0;
        item.setAttribute('role', 'button');
        item.setAttribute('aria-label', `${video ? 'Voir la vidéo' : 'Voir la photo'} : ${legendeDe(item)}`);

        item.addEventListener('click', () => ouvrir(item));
        item.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                ouvrir(item);
            }
        });

        if (video) {
            item.classList.add('is-video');
            // Aperçu muet au survol
            if (!sansAnimation) {
                item.addEventListener('mouseenter', () => video.play().catch(() => {}));
                item.addEventListener('mouseleave', () => video.pause());
            }
        }
    });

    visionneuse.querySelector('.visionneuse-close').addEventListener('click', fermer);
    btnPrev.addEventListener('click', () => defiler(-1));
    btnNext.addEventListener('click', () => defiler(1));
    visionneuse.addEventListener('click', (e) => {
        if (e.target === visionneuse || e.target === zoneMedia) fermer();
    });

    document.addEventListener('keydown', (e) => {
        if (!visionneuse.classList.contains('open')) return;
        if (e.key === 'Escape') fermer();
        else if (e.key === 'ArrowLeft' && groupe.length > 1) defiler(-1);
        else if (e.key === 'ArrowRight' && groupe.length > 1) defiler(1);
    });

    // Glissement au doigt (mobile) : gauche/droite pour défiler, bas pour fermer
    let toucheX = null;
    let toucheY = null;
    visionneuse.addEventListener('touchstart', (e) => {
        if (e.touches.length !== 1 || e.target.closest('video')) return;
        toucheX = e.touches[0].clientX;
        toucheY = e.touches[0].clientY;
    }, { passive: true });

    visionneuse.addEventListener('touchend', (e) => {
        if (toucheX === null) return;
        const dx = e.changedTouches[0].clientX - toucheX;
        const dy = e.changedTouches[0].clientY - toucheY;
        toucheX = toucheY = null;
        if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) && groupe.length > 1) {
            defiler(dx < 0 ? 1 : -1);
        } else if (dy > 90 && Math.abs(dy) > Math.abs(dx)) {
            fermer();
        }
    }, { passive: true });
}

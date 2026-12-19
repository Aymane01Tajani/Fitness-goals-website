/* ============================================================
   Tarifs des pages salles (Iron Gym, Chrifa, Mejdoub) :
   sur téléphone, les formules défilent en carrousel (voir pages.css).
   Ce script ajoute les points sous le carrousel et le place au départ
   sur la formule mise en avant (« Populaire », « Best Value »…).
   Le carrousel lui-même est en CSS : sans ce script, il fonctionne,
   seuls les points manquent.
   ============================================================ */
(function () {
    document.querySelectorAll('.carrousel-dots').forEach(function (points) {
        const grille = points.previousElementSibling;
        if (!grille) return;
        const cartes = Array.from(grille.children);

        // Un point par carte
        cartes.forEach(function () { points.appendChild(document.createElement('span')); });
        const marques = Array.from(points.children);
        function activer(i) {
            marques.forEach(function (m, j) { m.classList.toggle('active', j === i); });
        }

        // Le point suit la carte affichée
        const suivi = new IntersectionObserver(function (entrees) {
            entrees.forEach(function (entree) {
                if (entree.isIntersecting) activer(cartes.indexOf(entree.target));
            });
        }, { root: grille, threshold: 0.6 });
        cartes.forEach(function (c) { suivi.observe(c); });

        // Départ sur la formule mise en avant (uniquement en mode carrousel)
        const vedette = grille.querySelector('.featured');
        activer(0);
        if (vedette && grille.scrollWidth > grille.clientWidth + 1) {
            const marge = parseFloat(getComputedStyle(grille).scrollPaddingLeft) || 0;
            grille.scrollLeft = vedette.getBoundingClientRect().left - grille.getBoundingClientRect().left - marge;
            activer(cartes.indexOf(vedette));
        }
    });
})();

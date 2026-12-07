/* ============================================================
   FITNESS GOALS — GRILLE TARIFAIRE
   ------------------------------------------------------------
   TOUS LES PRIX DU SITE SONT DANS CE SEUL FICHIER.
   Pour changer un tarif : modifiez la valeur "prix", enregistrez,
   puis lancez à la racine du site :
       node outils/maj-tarifs.js
   Ce script recopie les prix là où ils sont écrits en dur (cartes
   des pages Iron Gym / Chrifa / Mejdoub, données Google, phrases
   « dès … MAD »). La page d'accueil lit ce fichier directement.

   prix        = montant total en MAD pour la durée indiquée
   mois        = nombre de mois couverts (sert au calcul /mois)
   populaire   = true  -> carte mise en avant
   ============================================================ */

const TARIFS = {

    /* ---------- PASS GROUPE : accès aux 4 salles ---------- */
    pass: {
        nom: 'Pass 4 Salles',
        accent: 'cyan',
        note: 'Un seul abonnement, accès illimité aux 4 établissements du groupe.',
        formules: [
            {
                duree: '3 Mois', mois: 3, prix: 1100,
                prestations: [
                    'Accès aux 4 salles du groupe',
                    'Zone musculation',
                    'Zone cardio',
                    'Cours collectifs',
                    'Vestiaires'
                ]
            },
            {
                duree: '6 Mois', mois: 6, prix: 1499, populaire: true,
                prestations: [
                    'Accès aux 4 salles du groupe',
                    'Zone musculation',
                    'Zone cardio',
                    'Cours collectifs',
                    'Vestiaires'
                ]
            },
            {
                duree: '12 Mois', mois: 12, prix: 2499,
                prestations: [
                    'Accès aux 4 salles du groupe',
                    'Zone musculation',
                    'Zone cardio',
                    'Cours collectifs',
                    'Vestiaires'
                ]
            }
        ]
    },

    /* ---------- IRON GYM ---------- */
    'iron-gym': {
        nom: 'Iron Gym',
        accent: 'steel',
        page: 'iron-gym.html',
        note: 'Free weights, machines pro, piste et cardio, dans une salle qui motive.',
        formules: [
            {
                duree: '1 Mois', mois: 1, prix: 250,
                prestations: [
                    'Accès zone musculation',
                    'Free weights',
                    'Vestiaires'
                ]
            },
            {
                duree: '3 Mois', mois: 3, prix: 650, populaire: true,
                prestations: [
                    'Tous les accès',
                    'Programme personnalisé',
                    'Suivi mensuel'
                ]
            },
            {
                duree: '6 Mois', mois: 6, prix: 1100,
                prestations: [
                    'Tous les accès',
                    'Programme personnalisé',
                    'Suivi mensuel'
                ]
            },
            {
                duree: '12 Mois', mois: 12, prix: 2000,
                prestations: [
                    'Accès illimité',
                    'Coaching inclus',
                    'Invités gratuits'
                ]
            }
        ]
    },

    /* ---------- FG PERFORMANCE — CHRIFA ---------- */
    chrifa: {
        nom: 'FG Performance Chrifa',
        accent: 'green',
        page: 'fg-performance-chrifa.html',
        note: 'Centre haute performance — accès à la branche Mejdoub inclus.',
        formules: [
            {
                duree: '1 Mois', mois: 1, prix: 250,
                prestations: [
                    'Accès à la branche Mejdoub inclus',
                    'Accès musculation',
                    'Zone cardio',
                    'Free weights',
                    'Vestiaires'
                ]
            },
            {
                duree: '3 Mois', mois: 3, prix: 600,
                prestations: [
                    'Accès à la branche Mejdoub inclus',
                    'Accès musculation',
                    'Zone cardio',
                    'Free weights',
                    'Vestiaires'
                ]
            },
            {
                duree: '6 Mois', mois: 6, prix: 1000, populaire: true,
                prestations: [
                    'Accès à la branche Mejdoub inclus',
                    'Accès musculation',
                    'Zone cardio',
                    'Free weights',
                    'Vestiaires'
                ]
            },
            {
                duree: '12 Mois', mois: 12, prix: 1700,
                prestations: [
                    'Accès à la branche Mejdoub inclus',
                    'Accès musculation',
                    'Zone cardio',
                    'Free weights',
                    'Vestiaires'
                ]
            }
        ]
    },

    /* ---------- FG PERFORMANCE — MEJDOUB ---------- */
    mejdoub: {
        nom: 'FG Performance Mejdoub',
        accent: 'green',
        page: 'fg-performance-mejdoub.html',
        note: 'Centre athlétique — musculation, cardio et free weights.',
        formules: [
            {
                duree: '1 Mois', mois: 1, prix: 200,
                prestations: [
                    'Accès zone musculation',
                    'Zone cardio',
                    'Free weights',
                    'Vestiaires'
                ]
            },
            {
                duree: '3 Mois', mois: 3, prix: 550, populaire: true,
                prestations: [
                    'Tous les accès',
                    'Programme personnalisé',
                    'Suivi mensuel',
                    '2 séances coaching'
                ]
            },
            {
                duree: '6 Mois', mois: 6, prix: 1000,
                prestations: [
                    'Tous les accès',
                    'Programme personnalisé',
                    'Suivi mensuel',
                    '2 séances coaching'
                ]
            },
            {
                duree: '12 Mois', mois: 12, prix: 1700,
                prestations: [
                    'Accès illimité',
                    'Coaching mensuel',
                    'Plan nutrition',
                    'Accès multi-salles'
                ]
            }
        ]
    }
};

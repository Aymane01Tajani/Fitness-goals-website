/* ============================================================
   FITNESS GOALS — LOCALISATIONS DES SALLES
   ------------------------------------------------------------
   TOUTES LES ADRESSES ET CARTES DU SITE SONT DANS CE FICHIER.

   Pour ajouter une salle :
   1. Sur Google Maps, ouvrez la salle > Partager > Intégrer une carte
      > Copier le HTML.
   2. Dans le code copié, prenez UNIQUEMENT l'adresse du src="..."
      et collez-la dans "embed" ci-dessous.
   3. Renseignez "adresse" et "lat"/"lng" pour le bouton Itinéraire :
      sur Google Maps, clic droit SUR LE REPÈRE ROUGE de la salle, puis
      cliquez sur les chiffres en haut du menu (ex. 33.5418636, -7.6046412)
      pour les copier.
      ATTENTION : ne pas prendre les chiffres après « @ » dans l'adresse
      de la page, ni ceux du code d'intégration (!2d / !3d) : c'est le
      centre de la vue, pas la salle (ça décalait l'itinéraire de
      plusieurs kilomètres).
      Penser aussi à mettre à jour "geo" et "hasMap" dans les pages.

   embed = null  ->  la salle affiche "carte bientôt disponible"
   ============================================================ */

const LOCALISATIONS = {

    /* ---------- FITNESS GOALS (marque principale) ---------- */
    'fitness-goals': {
        nom: 'Fitness Goals',
        accent: 'cyan',
        adresse: 'Fitness Goal, Casablanca',
        ville: 'Casablanca, Maroc',
        horaires: 'Lun - Ven : 7h - 22h (ven. fermé 12h - 14h)<br>Sam : 7h - 20h<br>Dim : fermé',
        telephone: '06 79 24 22 30',
        lat: 33.5418636,
        lng: -7.6046412,
        embed: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d53207.08864175344!2d-7.676738978320309!3d33.5418636!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0xda633c78636173f%3A0xefec0db4b22d826f!2sFITNESS%20GOAL!5e0!3m2!1sfr!2sma!4v1787675726318!5m2!1sfr!2sma'
    },

    /* ---------- IRON GYM ---------- */
    'iron-gym': {
        nom: 'Iron Gym',
        accent: 'steel',
        page: 'iron-gym.html',
        adresse: 'Iron Gym, Casablanca',
        ville: 'Casablanca, Maroc',
        horaires: 'Lun - Ven : 7h - 22h (ven. fermé 12h - 14h)<br>Sam : 7h - 20h<br>Dim : fermé',
        telephone: '06 79 24 22 30',
        lat: 33.5967798,
        lng: -7.5866571,
        embed: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d13293.314262846638!2d-7.605111110945907!3d33.5967784302388!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0xda7cd0077592343%3A0xc7634a6519a64eb4!2sIron%20gym!5e0!3m2!1sfr!2sma!4v1787675880805!5m2!1sfr!2sma'
    },

    /* ---------- FG PERFORMANCE — CHRIFA ---------- */
    chrifa: {
        nom: 'FG Performance Chrifa',
        accent: 'green',
        page: 'fg-performance-chrifa.html',
        adresse: 'Fitness Goals, Hay Chrifa',
        ville: 'Casablanca, Maroc',
        horaires: 'Lun - Ven : 7h - 22h (ven. fermé 12h - 14h)<br>Sam : 7h - 20h<br>Dim : 8h - 14h',
        telephone: '06 79 24 22 30',
        lat: 33.5348898,
        lng: -7.6073907,
        embed: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3325.7113450320976!2d-7.607390700000001!3d33.5348898!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0xda633bacc1419dd%3A0xc3a42921ffba8e35!2sFitness%20Goals%20(%20Hay%20Chrifa%20)!5e0!3m2!1sfr!2sma!4v1787676923379!5m2!1sfr!2sma'
    },

    /* ---------- FG PERFORMANCE — MEJDOUB ---------- */
    mejdoub: {
        nom: 'FG Performance Mejdoub',
        accent: 'green',
        page: 'fg-performance-mejdoub.html',
        adresse: 'Fitness Goals Performance, Mejdoub',
        ville: 'Casablanca, Maroc',
        horaires: 'Lun - Ven : 7h - 22h (ven. fermé 12h - 14h)<br>Sam : 7h - 20h<br>Dim : 8h - 14h',
        telephone: '06 79 24 22 30',
        lat: 33.5371293,
        lng: -7.5918109,
        embed: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3325.6250185053414!2d-7.5943858235825195!3d33.537133744752666!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0xda632948d148961%3A0x4931968e9ecc0dba!2sFitness%20goals%20Performance!5e0!3m2!1sfr!2sma!4v1787676336104!5m2!1sfr!2sma'
    }
};

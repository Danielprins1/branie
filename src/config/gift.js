/**
 * BRANIE: de kadobon (pagina /cadeau)
 * ------------------------------------------------------------------
 * Alles voor de kadobon staat hier: de twee koppelingen, de teksten,
 * de SEO en de banner op de homepage.
 *
 * De betaling loopt via Stripe en het versturen en controleren van de bon
 * via Make; de site bouwt zelf geen betaal- of codecontrole.
 *
 * Het adres /cadeau staat gedrukt op de bon (met ?code=BRANIE-XXXX-XXXX in
 * de QR-code). Verander die url dus niet.
 */
export const gift = {
  /** Stripe-betaallink voor het kopen van de bon (opent in hetzelfde tabblad). */
  stripeUrl: 'https://buy.stripe.com/9B614p1Rt8iC4YvdNjbQY08',

  /** Make-webhook die een bon verzilvert (POST, application/x-www-form-urlencoded). */
  redeemUrl: 'https://hook.eu1.make.com/1p5sz9y6dbkgq90pf7gbuauaq1cl4xch',

  /** Antwoordadres bij problemen. */
  email: 'info@braniemagazine.nl',

  price: '€24,95',
  priceNote: 'inclusief btw en verzending',

  /** Afbeelding van de bon, in src/assets/gift/. Vervang het bestand door de echte preview. */
  image: 'cadeaubon.webp',
  imageAlt: 'Voorbeeld van de BRANIE-kadobon: een bon met een unieke code, goed voor één magazine.',

  seo: {
    title: 'BRANIE kadobon: geef Amsterdam kado',
    description:
      'Geef BRANIE kado: het magazine over Amsterdam van 1950 tot nu. Digitale kadobon van € 24,95, direct in je mail. Verzilveren kan hier ook.',
  },

  /**
   * Tijdelijke banner op de homepage. Zet `enabled` op false om hem weg te
   * halen; de pagina /cadeau blijft gewoon bestaan voor het verzilveren.
   */
  banner: {
    enabled: true,
    text: 'Nog een kado nodig? Geef BRANIE.',
  },

  hero: {
    script: 'de BRANIE kadobon',
    title: 'Geef Amsterdam kado',
    /** Voor wie een bon heeft gekregen en bovenaan terechtkomt. */
    receivedLabel: 'Bon gekregen?',
    receivedText: 'Scroll naar beneden om hem te verzilveren',
  },

  buy: {
    heading: 'Geef BRANIE kado',
    text: [
      'Koop de bon en je krijgt hem binnen een paar minuten per mail, als pdf met een unieke code. Print hem uit en geef hem kado.',
      'De ontvanger verzilvert de bon hieronder. Op 14 januari 2027 ligt BRANIE dan op de mat.',
    ],
    /** Waarschuwing bij de koopknop (en op de betaalpagina van Stripe, in custom_text). */
    emailNoteLabel: 'Let op:',
    emailNote: 'de kadobon wordt per e-mail gestuurd naar het e-mailadres dat je bij het afrekenen invult. Controleer dit goed.',
    button: 'Koop de kadobon',
    haveOne: 'Heb je al een bon gekregen?',
    haveOneLink: 'Scroll naar beneden en verzilver hem.',
  },

  /** De pagina na het kopen van een bon (/cadeau/bedankt); Stripe stuurt de koper hierheen. */
  thanks: {
    title: 'Bedankt voor je kadobon',
    heading: 'Bedankt, en goed gekozen!',
    lead: 'Je BRANIE-kadobon is onderweg. Je ontvangt hem binnen een paar minuten per e-mail, als pdf met een unieke code.',
    steps: [
      ['Check je mail', 'De bon komt van info@braniemagazine.nl en gaat naar het e-mailadres dat je bij het afrekenen hebt ingevuld. Niets gezien? Kijk ook in je spam.'],
      ['Print hem uit', 'Print de pdf en geef hem kado: in een envelop, in de schoen of onder de boom.'],
      ['De ontvanger verzilvert hem', 'Via de QR-code op de bon, of op braniemagazine.nl/cadeau. Op 14 januari 2027 ligt BRANIE dan op de mat.'],
    ],
    contactText: 'Vragen over je bestelling?',
    button: 'Terug naar BRANIE',
    more: 'Ook zelf BRANIE in huis? Pre-order het magazine',
  },

  redeem: {
    heading: 'Bon gekregen? Verzilver hem hier',
    text: 'Heb je een BRANIE-kadobon gekregen? Zo verzilver je hem:',
    steps: [
      'Vul de code van je bon in.',
      'Vul je naam, adres en e-mailadres in.',
      'Klaar. Op 14 januari 2027 ligt BRANIE bij je op de mat.',
    ],
    codeHint: 'Je vindt de code op je bon. Hij begint met BRANIE.',
    button: 'Verzilver mijn bon',
    sending: 'Even geduld',
    success: 'Gelukt! Op 14 januari 2027 ligt BRANIE bij je op de mat.',
    errors: {
      al_verzilverd: 'Deze code is al gebruikt.',
      ongeldig: 'Deze code kennen we niet. Check of je hem goed hebt overgenomen.',
      anders: 'Er ging iets mis. Probeer het opnieuw of mail',
    },
  },
};

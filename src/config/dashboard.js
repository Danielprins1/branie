/**
 * Het verkoopdashboard (alleen voor het team).
 * ------------------------------------------------------------------
 * Het staat niet in het menu en niet in de footer. De pagina vraagt om
 * een wachtwoord, want deze repository is openbaar en de naam hieronder
 * staat dus voor iedereen te lezen. De cijfers komen uit Stripe via
 * api/verkoop.js. Zie 'Het verkoopdashboard' in README.md.
 */
export const dashboard = {
  /** Het adres van de pagina: braniemagazine.nl/<slug> */
  slug: 'betalingen-piofwodom-2875',
  title: 'Verkoop per persoon',
};

/**
 * Acties die als markering op de verkooplijn komen (Instagram-post, mail,
 * evenement). Voeg er gewoon een regel bij: datum als JJJJ-MM-DD.
 */
export const actions = [
  // { date: '2026-11-20', label: 'Presale live' },
];

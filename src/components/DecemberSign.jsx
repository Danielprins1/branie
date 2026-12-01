import { december as d } from '../config/site.js';

/** Decemberkorting als gewone tekst boven de pre-orderknop. Aan/uit in src/config/site.js. */
export default function DecemberSign() {
  if (!d.enabled) return null;
  return (
    <p className="dec-text">
      <span className="dec-text__top">{d.top}</span>
      <span className="dec-text__price">
        <strong>{d.price}</strong> <s>{d.was.replace(/^was\s*/i, '')}</s> <span>{d.note}</span>
      </span>
    </p>
  );
}

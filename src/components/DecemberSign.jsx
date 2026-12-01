import { december as d } from '../config/site.js';

/** Straatnaambordje met de decemberkorting. Aan/uit in src/config/site.js. */
export default function DecemberSign() {
  if (!d.enabled) return null;
  return (
    <div className="dec-sign" role="note" aria-label={`${d.top}: ${d.price}, ${d.was}, ${d.note}`}>
      <span className="dec-sign__plate" aria-hidden="true">
        <span className="dec-sign__top">{d.top}</span>
        <span className="dec-sign__price">{d.price}</span>
        <span className="dec-sign__small">
          {d.was} · {d.note}
        </span>
      </span>
    </div>
  );
}

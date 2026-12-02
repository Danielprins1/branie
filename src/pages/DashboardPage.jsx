import { useCallback, useEffect, useState } from 'react';
import { dashboard, actions } from '../config/dashboard.js';
import { brand } from '../config/site.js';
import BrandLogo from '../components/BrandLogo.jsx';

const KEY = 'branie-dashboard';
const REFRESH_MS = 60000;

const DAY = 86400000;
const iso = (d) => d.toISOString().slice(0, 10);
const parse = (text) => new Date(`${text}T12:00:00Z`);
const mondayOf = (text) => {
  const d = parse(text);
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
  return iso(d);
};
const short = (text) => parse(text).toLocaleDateString('nl-NL', { day: 'numeric', month: 'short', timeZone: 'UTC' });

/** Zet de dagcijfers om naar een reeks per dag of per week, inclusief dagen zonder verkoop. */
function buildSeries(daily, mode) {
  const today = new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Amsterdam' });
  const starts = [...daily.map((d) => d.date), ...actions.map((a) => a.date)].sort();
  if (!starts.length) return [];
  const step = mode === 'week' ? 7 : 1;
  const from = mode === 'week' ? mondayOf(starts[0]) : starts[0];
  const key = (text) => (mode === 'week' ? mondayOf(text) : text);
  const sums = new Map();
  daily.forEach((d) => sums.set(key(d.date), (sums.get(key(d.date)) ?? 0) + d.copies));
  const out = [];
  for (let t = parse(from).getTime(); iso(new Date(t)) <= today; t += step * DAY) {
    const date = iso(new Date(t));
    out.push({ date, copies: sums.get(date) ?? 0 });
  }
  return out;
}

function SalesChart({ daily, mode }) {
  const series = buildSeries(daily, mode);
  if (!series.length) return <p className="dash__note">Nog geen verkopen om te laten zien.</p>;
  const step = mode === 'week' ? 7 : 1;
  const maxV = Math.max(1, ...series.map((p) => p.copies));
  const W = 640;
  const H = 220;
  const pad = { l: 28, r: 8, t: 22, b: 24 };
  const bw = (W - pad.l - pad.r) / series.length;
  const y = (v) => pad.t + (H - pad.t - pad.b) * (1 - v / maxV);
  const slot = (text) => {
    const first = parse(series[0].date).getTime();
    return Math.floor((parse(text).getTime() - first) / (step * DAY));
  };
  const marks = actions
    .map((a, i) => ({ ...a, n: i + 1, i: slot(a.date) }))
    .filter((a) => a.i >= 0 && a.i < series.length);
  const every = Math.max(1, Math.ceil(series.length / 7));
  return (
    <>
      <svg className="dash__line" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Verkochte exemplaren per ${mode === 'week' ? 'week' : 'dag'}`}>
        <line x1={pad.l} x2={W - pad.r} y1={y(0)} y2={y(0)} className="dash__axis" />
        <text x={pad.l - 6} y={y(maxV) + 4} textAnchor="end" className="dash__tick">{maxV}</text>
        <text x={pad.l - 6} y={y(0) + 4} textAnchor="end" className="dash__tick">0</text>
        {series.map((p, i) => (
          <g key={p.date}>
            <rect className="dash__col" x={pad.l + i * bw + bw * 0.15} width={bw * 0.7} y={y(p.copies)} height={y(0) - y(p.copies)}>
              <title>{`${short(p.date)}: ${p.copies}`}</title>
            </rect>
            {i % every === 0 && (
              <text x={pad.l + i * bw + bw / 2} y={H - 6} textAnchor="middle" className="dash__tick">{short(p.date)}</text>
            )}
          </g>
        ))}
        {marks.map((m) => (
          <g key={`${m.date}-${m.label}`}>
            <line x1={pad.l + m.i * bw + bw / 2} x2={pad.l + m.i * bw + bw / 2} y1={pad.t - 6} y2={y(0)} className="dash__mark" />
            <circle cx={pad.l + m.i * bw + bw / 2} cy={pad.t - 10} r="8" className="dash__flag" />
            <text x={pad.l + m.i * bw + bw / 2} y={pad.t - 6.5} textAnchor="middle" className="dash__flagnum">{m.n}</text>
          </g>
        ))}
      </svg>
      {marks.length > 0 && (
        <ol className="dash__legend">
          {marks.map((m) => (
            <li key={`${m.date}-${m.label}`}>
              <span className="dash__flag-dot">{m.n}</span>
              {short(m.date)}: {m.label}
            </li>
          ))}
        </ol>
      )}
    </>
  );
}

const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

/**
 * Verkoopdashboard: staafdiagram met per persoon het aantal verkochte
 * exemplaren (via de vouchercode). Wachtwoordbeveiligd; de cijfers komen
 * uit Stripe via /api/verkoop. Zie README.md.
 */
export default function DashboardPage() {
  const [password, setPassword] = useState(() => {
    try {
      return sessionStorage.getItem(KEY) || '';
    } catch {
      return '';
    }
  });
  const [typed, setTyped] = useState('');
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState('day');

  // Niet laten indexeren en een neutrale titel.
  useEffect(() => {
    const prev = document.title;
    document.title = `${dashboard.title} · ${brand.name}`;
    const meta = document.createElement('meta');
    meta.name = 'robots';
    meta.content = 'noindex, nofollow';
    document.head.appendChild(meta);
    window.scrollTo(0, 0);
    return () => {
      document.title = prev;
      meta.remove();
    };
  }, []);

  const load = useCallback(
    async (pw) => {
      if (!pw) return;
      setLoading(true);
      setError('');
      try {
        const response = await fetch('/api/verkoop', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ password: pw }),
        });
        if (response.status === 401) {
          setError('Dat wachtwoord klopt niet.');
          setPassword('');
          try {
            sessionStorage.removeItem(KEY);
          } catch {
            // geen opslag
          }
          return;
        }
        if (response.status === 500) {
          setError('Het dashboard is nog niet gekoppeld aan Stripe. Er ontbreekt een instelling in Vercel (zie README).');
          return;
        }
        if (!response.ok) {
          setError('Stripe geeft de gegevens niet. Controleer of de sleutel in Vercel alle leesrechten heeft (zie README), of probeer het zo nog eens.');
          return;
        }
        setData(await response.json());
        try {
          sessionStorage.setItem(KEY, pw);
        } catch {
          // geen opslag: dan vraagt hij bij een herlaad opnieuw
        }
      } catch {
        setError('Geen verbinding. Probeer het zo nog eens.');
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  // Inloggen met een onthouden wachtwoord, en elke minuut verversen.
  useEffect(() => {
    if (!password) return undefined;
    load(password);
    const timer = setInterval(() => load(password), REFRESH_MS);
    return () => clearInterval(timer);
  }, [password, load]);

  const submit = (event) => {
    event.preventDefault();
    setData(null);
    setPassword(typed);
  };

  const logout = () => {
    try {
      sessionStorage.removeItem(KEY);
    } catch {
      // geen opslag
    }
    setPassword('');
    setTyped('');
    setData(null);
  };

  const max = data ? Math.max(1, data.noCode.copies, ...data.people.map((p) => p.copies)) : 1;
  const percent = data ? Math.min(100, (data.total.copies / data.edition) * 100) : 0;
  const time = data ? new Date(data.updatedAt).toLocaleTimeString('nl-NL', { hour: '2-digit', minute: '2-digit' }) : '';

  return (
    <main className="dash">
      <header className="dash__top">
        <BrandLogo as="span" />
      </header>

      <div className="dash__inner">
        <h1 className="dash__title">{dashboard.title}</h1>

        {!data && (
          <form className="dash__login" onSubmit={submit}>
            <label htmlFor="dash-pw">Wachtwoord</label>
            <div className="dash__login-row">
              <input
                id="dash-pw"
                type="password"
                autoComplete="current-password"
                value={typed}
                onChange={(e) => setTyped(e.target.value)}
                autoFocus
              />
              <button type="submit" className="paper-btn" disabled={loading || !typed}>
                {loading ? 'Even kijken' : 'Open'}
              </button>
            </div>
            {password && loading && !error && <p className="dash__note">Gegevens ophalen uit Stripe.</p>}
            {error && (
              <p className="dash__error" role="alert">
                {error}
              </p>
            )}
          </form>
        )}

        {data && (
          <>
            <section className="dash__progress" aria-label="Voortgang van de oplage">
              <p className="dash__big">
                <strong>{data.total.copies}</strong> van {data.edition} exemplaren verkocht
              </p>
              <div className="dash__track" role="img" aria-label={`${data.total.copies} van ${data.edition} verkocht`}>
                <span style={{ width: `${percent}%` }} />
              </div>
              <ul className="dash__facts">
                <li>
                  <strong>{data.total.orders}</strong> bestellingen
                </li>
                <li>
                  <strong>{Math.max(0, data.edition - data.total.copies)}</strong> nog beschikbaar
                </li>
                {data.total.refunded > 0 && (
                  <li>
                    <strong>{data.total.refunded}</strong> terugbetaald, niet meegeteld
                  </li>
                )}
              </ul>
            </section>

            <section className="dash__chart" aria-label="Verkochte exemplaren in de tijd">
              <div className="dash__head">
                <h2>In de tijd</h2>
                <span className="dash__toggle" role="group" aria-label="Per dag of per week">
                  <button type="button" aria-pressed={mode === 'day'} onClick={() => setMode('day')}>Per dag</button>
                  <button type="button" aria-pressed={mode === 'week'} onClick={() => setMode('week')}>Per week</button>
                </span>
              </div>
              <SalesChart daily={data.daily ?? []} mode={mode} />
            </section>

            <section className="dash__chart" aria-label="Verkochte exemplaren per persoon">
              <h2>Per persoon</h2>
              <ol className="dash__rows">
                {data.people.map((person, index) => (
                  <li className={`dash__row${index === 0 && person.copies > 0 ? ' is-first' : ''}`} key={`${person.code}-${person.name}`}>
                    <span className="dash__name">{person.name}</span>
                    <span className="dash__bar" aria-hidden="true">
                      <span style={{ width: `${(person.copies / max) * 100}%` }} />
                    </span>
                    <span className="dash__val">
                      <strong>{person.copies}</strong>
                      <small>{plural(person.orders, 'bestelling', 'bestellingen')}{person.manual > 0 ? `, waarvan ${person.manual} zonder code` : ''}</small>
                    </span>
                  </li>
                ))}
              </ol>

              <h2 className="dash__sub">Zonder code</h2>
              <ol className="dash__rows">
                <li className="dash__row is-none">
                  <span className="dash__name">Geen code</span>
                  <span className="dash__bar" aria-hidden="true">
                    <span style={{ width: `${(data.noCode.copies / max) * 100}%` }} />
                  </span>
                  <span className="dash__val">
                    <strong>{data.noCode.copies}</strong>
                    <small>{plural(data.noCode.orders, 'bestelling', 'bestellingen')}</small>
                  </span>
                </li>
              </ol>
            </section>

            <footer className="dash__foot">
              <span>
                Bijgewerkt om {time}. Ververst vanzelf elke minuut.
              </span>
              <span className="dash__actions">
                <button type="button" onClick={() => load(password)} disabled={loading}>
                  {loading ? 'Bezig' : 'Nu verversen'}
                </button>
                <button type="button" onClick={logout}>
                  Uitloggen
                </button>
              </span>
            </footer>
            {error && (
              <p className="dash__error" role="alert">
                {error}
              </p>
            )}
          </>
        )}
      </div>
    </main>
  );
}

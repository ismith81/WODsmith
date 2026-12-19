import { useEffect, useState } from 'react';
import { supabase } from './lib/supabase.js';
import { mondayOf } from './lib/weeks.js';
import { weeksOf } from './lib/periods.js';

const dateFormat = new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
const longDay = (day) => dateFormat.format(new Date(`${day}T00:00:00Z`)).replace(',', '');

function localToday() {
  const now = new Date();
  return new Date(now - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

function status(period, today) {
  if (today < period.starts_on) return 'Upcoming';
  if (today > period.ends_on) return 'Done';
  const weeks = weeksOf(period);
  return `Now, week ${weeks.indexOf(mondayOf(today)) + 1} of ${weeks.length}`;
}

async function load(userId) {
  const profile = await supabase.from('profiles').select('role').eq('user_id', userId).maybeSingle();
  if (profile.error) return { kind: 'failed', message: profile.error.message };
  if (!profile.data) return { kind: 'noAccess' };
  const periods = await supabase.from('periods').select('id, name, starts_on, ends_on').order('starts_on');
  if (periods.error) return { kind: 'failed', message: periods.error.message };
  return { kind: 'ready', periods: periods.data };
}

const Icon = ({ children }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {children}
  </svg>
);

export default function App() {
  const [screen, setScreen] = useState(supabase ? { kind: 'loading' } : { kind: 'unconfigured' });
  // undefined until Supabase reports the session, then null when signed out.
  const [userId, setUserId] = useState(undefined);

  useEffect(() => {
    if (!supabase) return;
    const { data } = supabase.auth.onAuthStateChange((_event, session) => setUserId(session?.user.id ?? null));
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (userId === undefined) return;
    if (userId === null) {
      setScreen({ kind: 'signedOut' });
      return;
    }
    let live = true;
    setScreen({ kind: 'loading' });
    load(userId)
      .catch((error) => ({ kind: 'failed', message: error.message }))
      .then((next) => live && setScreen(next));
    return () => {
      live = false;
    };
  }, [userId]);

  async function sendLink(event) {
    event.preventDefault();
    const { error } = await supabase.auth.signInWithOtp({
      email: new FormData(event.currentTarget).get('email'),
      options: { shouldCreateUser: false, emailRedirectTo: window.location.origin + window.location.pathname },
    });
    setScreen(error ? { kind: 'signedOut', error: error.message } : { kind: 'linkSent' });
  }

  async function signOut() {
    const { error } = await supabase.auth.signOut();
    if (error) setScreen({ kind: 'failed', message: error.message });
  }

  const signOutButton = (
    <button className="b g" type="button" onClick={signOut}>
      Sign out
    </button>
  );

  if (screen.kind === 'ready') {
    const today = localToday();
    return (
      <div className="app lt">
        <nav className="rail" aria-label="Main menu">
          <div className="brand">
            <img src="/logo.png" alt="WODsmith" width="40" height="40" style={{ display: 'block' }} />
          </div>
          <a>
            <span>
              <Icon>
                <path d="M8 2v4" />
                <path d="M16 2v4" />
                <rect width="18" height="18" x="3" y="4" rx="2" />
                <path d="M3 10h18" />
              </Icon>
            </span>
            Schedule
          </a>
          <a className="on" aria-current="page">
            <span>
              <Icon>
                <path d="M21 4h-7M10 4H3M21 12h-9M8 12H3M21 20h-5M12 20H3M14 2v4M8 10v4M16 18v4" />
              </Icon>
            </span>
            Setup
          </a>
        </nav>
        <main className="pg" style={{ padding: '16px 24px', display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <h1>Periods</h1>
            <span className="msg" style={{ flex: '1 1 auto' }}>{screen.periods.length}</span>
            {signOutButton}
          </div>
          <table className="t">
            <thead>
              <tr>
                <th scope="col">Period</th>
                <th scope="col">From</th>
                <th scope="col">To</th>
                <th scope="col">Weeks</th>
                <th scope="col">Status</th>
              </tr>
            </thead>
            <tbody>
              {screen.periods.length === 0 && (
                <tr>
                  <td colSpan="5">No periods yet.</td>
                </tr>
              )}
              {screen.periods.map((period) => (
                <tr key={period.id}>
                  <th scope="row">{period.name}</th>
                  <td>{longDay(period.starts_on)}</td>
                  <td>{longDay(period.ends_on)}</td>
                  <td>{weeksOf(period).length}</td>
                  <td>{status(period, today)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </main>
      </div>
    );
  }

  return (
    <div className="app lt">
      <main className="pg" style={{ maxWidth: 400, padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
        <img src="/logo.png" alt="WODsmith" width="40" height="40" style={{ borderRadius: 12 }} />
        <h1>Coach planner</h1>
        {screen.kind === 'unconfigured' && (
          <p className="msg">
            Set <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_PUBLISHABLE_KEY</code> in <code>planner/.env.local</code>, then restart
            the dev server.
          </p>
        )}
        {screen.kind === 'loading' && (
          <p className="msg" role="status">
            Loading…
          </p>
        )}
        {screen.kind === 'signedOut' && (
          <form onSubmit={sendLink} style={{ display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'flex-start' }}>
            <label className="lb" style={{ alignSelf: 'stretch' }}>
              Email
              <input
                className="fld"
                type="email"
                name="email"
                autoComplete="email"
                required
                aria-invalid={screen.error ? true : undefined}
                aria-describedby={screen.error ? 'sign-in-error' : undefined}
              />
            </label>
            {screen.error && (
              <p id="sign-in-error" className="msg" role="alert">
                {screen.error}
              </p>
            )}
            <button className="b p" type="submit">
              Send sign-in link
            </button>
          </form>
        )}
        {screen.kind === 'linkSent' && (
          <p className="msg" role="status">
            Check your mail for the sign-in link.
          </p>
        )}
        {screen.kind === 'noAccess' && (
          <>
            <p className="msg" role="status">
              You are signed in, but this account has no access to the planner yet. Ask the head coach to add you.
            </p>
            <div>{signOutButton}</div>
          </>
        )}
        {screen.kind === 'failed' && (
          <>
            <p className="msg" role="alert">
              Could not load the planner: {screen.message}
            </p>
            <div>{signOutButton}</div>
          </>
        )}
      </main>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { supabase } from './lib/supabase.js';
import Icon from './Icon.jsx';
import Periods from './Periods.jsx';
import Schedule from './Schedule.jsx';

async function load(userId) {
  const profile = await supabase.from('profiles').select('role').eq('user_id', userId).maybeSingle();
  if (profile.error) return { kind: 'failed', message: profile.error.message };
  if (!profile.data) return { kind: 'noAccess' };
  const { role } = profile.data;
  // The filled weeks guard period changes, which only the head coach makes; a coach never reads the plan.
  const none = { data: [] };
  const [periods, planned, published] = await Promise.all([
    supabase.from('periods').select('id, name, starts_on, ends_on').order('starts_on'),
    role === 'head_coach' ? supabase.from('weeks').select('monday') : none,
    // Every published week has version 1, so this lists each week once.
    role === 'head_coach' ? supabase.from('week_versions').select('monday').eq('nr', 1) : none,
  ]);
  const failed = [periods, planned, published].find((result) => result.error);
  if (failed) return { kind: 'failed', message: failed.error.message };
  const filledWeeks = [...new Set([...planned.data, ...published.data].map((week) => week.monday))];
  return { kind: 'ready', role, periods: periods.data, filledWeeks };
}

export default function App() {
  const [screen, setScreen] = useState(supabase ? { kind: 'loading' } : { kind: 'unconfigured' });
  // undefined until Supabase reports the session, then null when signed out.
  const [userId, setUserId] = useState(undefined);
  const [page, setPage] = useState('schedule');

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

  const reload = () =>
    load(userId)
      .catch((error) => ({ kind: 'failed', message: error.message }))
      .then(setScreen);

  // Reloading on every switch keeps the filled weeks that guard the periods up to date.
  function go(next) {
    setPage(next);
    reload();
  }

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
    return (
      <div className="app lt">
        <nav className="rail" aria-label="Main menu">
          <div className="brand">
            <img src="/logo.png" alt="WODsmith" width="40" height="40" style={{ display: 'block' }} />
          </div>
          <button type="button" className={page === 'schedule' ? 'on' : undefined} aria-current={page === 'schedule' ? 'page' : undefined} onClick={() => go('schedule')}>
            <span>
              <Icon>
                <path d="M8 2v4" />
                <path d="M16 2v4" />
                <rect width="18" height="18" x="3" y="4" rx="2" />
                <path d="M3 10h18" />
              </Icon>
            </span>
            Schedule
          </button>
          <button type="button" className={page === 'setup' ? 'on' : undefined} aria-current={page === 'setup' ? 'page' : undefined} onClick={() => go('setup')}>
            <span>
              <Icon>
                <path d="M21 4h-7M10 4H3M21 12h-9M8 12H3M21 20h-5M12 20H3M14 2v4M8 10v4M16 18v4" />
              </Icon>
            </span>
            Setup
          </button>
        </nav>
        {page === 'schedule' ? (
          <Schedule role={screen.role} periods={screen.periods} onSetup={() => go('setup')} signOut={signOutButton} />
        ) : (
          <Periods role={screen.role} periods={screen.periods} filledWeeks={screen.filledWeeks} onChanged={reload} signOut={signOutButton} />
        )}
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

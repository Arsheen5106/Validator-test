import { useState, useEffect, useCallback } from 'react';
import { getCurrentUser, logout, seedAdmin, isAdmin } from './lib/auth.js';
import { getStore } from './lib/storage.js';
import AuthPage    from './pages/AuthPage.jsx';
import SetupJDPage  from './pages/SetupJDPage.jsx';
import EvaluateCVPage from './pages/EvaluateCVPage.jsx';
import ComparePage  from './pages/ComparePage.jsx';
import PipelinePage from './pages/PipelinePage.jsx';
import LinkedInPage from './pages/LinkedInPage.jsx';
import AdminPage    from './pages/AdminPage.jsx';
import SettingsPage from './pages/SettingsPage.jsx';
import GuidePage    from './pages/GuidePage.jsx';
import { Notification } from './components/UI.jsx';
import Icon from './components/Icon.jsx';

seedAdmin(); // no-op if admin already exists

const NAV = [
  { id: 'jd',       label: 'Job Description', icon: 'brief'   },
  { id: 'cv',       label: 'Evaluate CV',      icon: 'user'    },
  { id: 'compare',  label: 'Compare',          icon: 'compare' },
  { id: 'pipeline', label: 'Pipeline',         icon: 'kanban'  },
  { id: 'linkedin', label: 'LinkedIn',         icon: 'li'      },
  { id: 'guide',    label: 'Guide',            icon: 'book'    },
];

export default function App() {
  const [user,       setUser]      = useState(() => getCurrentUser());
  const [tab,        setTab]       = useState('jd');
  const [store,      setStore]     = useState(() => getStore());
  const [notif,      setNotif]     = useState(null);
  // Navigation context — used by CV and Pipeline tabs
  const [cvContext,  setCvContext]  = useState({ jd: null, cand: null });
  const [pipContext, setPipContext] = useState({ jd: null });

  // Listen for custom 'nav' events fired from child pages
  useEffect(() => {
    const handler = (e) => {
      const d = e.detail;
      if (typeof d === 'string') {
        setTab(d);
      } else if (d?.tab) {
        setTab(d.tab);
        if (d.tab === 'cv')       setCvContext({ jd: d.jd || null, cand: d.cand || null });
        if (d.tab === 'pipeline') setPipContext({ jd: d.jd || null });
      }
    };
    document.addEventListener('nav', handler);
    return () => document.removeEventListener('nav', handler);
  }, []);

  const notify = useCallback((msg, type = 'ok') => {
    setNotif({ msg, type });
    setTimeout(() => setNotif(null), 3500);
  }, []);

  // Central navigate — used by all pages via prop
  const navigate = useCallback((tabId, jd = null, cand = null) => {
    setTab(tabId);
    if (tabId === 'cv')       setCvContext({ jd, cand });
    if (tabId === 'pipeline') setPipContext({ jd });
  }, []);

  // Central store updater — keeps React state in sync with localStorage
  const handleStoreChange = useCallback((newStore) => {
    setStore({ ...newStore });
  }, []);

  const handleAuth       = (u) => { setUser(u); setTab('jd'); };
  const handleLogout     = () => { logout(); setUser(null); };
  const handleUserUpdate = (u) => { setUser(u); };

  if (!user) return <AuthPage onAuth={handleAuth} />;

  const jdList = Object.values(store).sort((a, b) => b.savedAt - a.savedAt);

  // Shared page props
  const pageProps = { user, store, onStoreChange: handleStoreChange, onNavigate: navigate, notify };

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
      <Notification notif={notif} />

      {/* ══ SIDEBAR ══════════════════════════════════════════ */}
      <aside style={{ width: 224, background: '#fff', borderRight: '1px solid #eef0f5', display: 'flex', flexDirection: 'column', flexShrink: 0, boxShadow: '4px 0 18px rgba(91,106,245,.06)' }}>

        {/* Logo */}
        <div style={{ padding: '20px 18px 16px', borderBottom: '1px solid #f0f2f7' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 36, height: 36, borderRadius: 11, background: 'linear-gradient(135deg,#5b6af5,#7c5cbf)', display: 'grid', placeItems: 'center', boxShadow: '0 3px 12px rgba(91,106,245,.35)', flexShrink: 0 }}>
              <Icon n="zap" size={17} color="#fff" />
            </div>
            <div>
              <div style={{ fontWeight: 900, fontSize: 16, color: '#1a1f36', letterSpacing: '-.4px' }}>Validator</div>
              <div style={{ fontSize: 9.5, color: '#c5c9fb', letterSpacing: '.8px', textTransform: 'uppercase' }}>AI Recruiting</div>
            </div>
          </div>
        </div>

        {/* Main nav */}
        <nav style={{ padding: '12px 10px', display: 'flex', flexDirection: 'column', gap: 2 }}>
          {NAV.map(item => {
            const active = tab === item.id;
            return (
              <button key={item.id} onClick={() => setTab(item.id)} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '9px 12px', borderRadius: 10, border: 'none', background: active ? '#eef0ff' : 'transparent', color: active ? '#5b6af5' : '#8892b0', cursor: 'pointer', fontSize: 13, fontWeight: active ? 700 : 500, fontFamily: 'inherit', textAlign: 'left', transition: 'all .12s', boxShadow: active ? 'inset 2px 2px 5px rgba(91,106,245,.1)' : 'none' }}>
                <Icon n={item.icon} size={15} color={active ? '#5b6af5' : '#c5c9fb'} />
                {item.label}
              </button>
            );
          })}

          {/* Admin only */}
          {isAdmin(user) && (
            <button onClick={() => setTab('admin')} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '9px 12px', borderRadius: 10, border: 'none', background: tab === 'admin' ? '#f5f3ff' : 'transparent', color: tab === 'admin' ? '#7c3aed' : '#8892b0', cursor: 'pointer', fontSize: 13, fontWeight: tab === 'admin' ? 700 : 500, fontFamily: 'inherit', textAlign: 'left', transition: 'all .12s' }}>
              <Icon n="shield" size={15} color={tab === 'admin' ? '#7c3aed' : '#c5c9fb'} />
              Admin
            </button>
          )}

          <button onClick={() => setTab('settings')} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '9px 12px', borderRadius: 10, border: 'none', background: tab === 'settings' ? '#eef0ff' : 'transparent', color: tab === 'settings' ? '#5b6af5' : '#8892b0', cursor: 'pointer', fontSize: 13, fontWeight: tab === 'settings' ? 700 : 500, fontFamily: 'inherit', textAlign: 'left', transition: 'all .12s' }}>
            <Icon n="settings" size={15} color={tab === 'settings' ? '#5b6af5' : '#c5c9fb'} />
            Settings
          </button>
        </nav>

        {/* Saved JDs */}
        <div style={{ flex: 1, overflowY: 'auto', borderTop: '1px solid #f0f2f7', padding: '10px 10px' }}>
          <div style={{ fontSize: 10, fontWeight: 800, color: '#c5c9fb', letterSpacing: '1px', textTransform: 'uppercase', padding: '4px 8px 8px' }}>
            Saved JDs ({jdList.length})
          </div>
          {jdList.length === 0 && (
            <div style={{ fontSize: 12, color: '#dde3f0', padding: '0 8px' }}>None yet.</div>
          )}
          {jdList.map(j => {
            const cc = Object.keys(j.candidates || {}).length;
            const scores = Object.values(j.candidates || {}).map(c => c.score?.total).filter(v => v != null);
            const best = scores.length ? Math.max(...scores) : null;
            return (
              <button key={j.name} onClick={() => navigate('cv', j.name)}
                style={{ display: 'flex', alignItems: 'flex-start', gap: 8, padding: '7px 8px', borderRadius: 8, width: '100%', border: 'none', background: 'transparent', cursor: 'pointer', fontFamily: 'inherit', textAlign: 'left', marginBottom: 2 }}
                onMouseEnter={e => e.currentTarget.style.background = '#f5f7fd'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                <Icon n="brief" size={12} color="#c5c9fb" />
                <div style={{ overflow: 'hidden', minWidth: 0 }}>
                  <div style={{ fontSize: 12, fontWeight: 600, color: '#4a5278', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{j.name}</div>
                  <div style={{ fontSize: 10.5, color: '#c5c9fb', marginTop: 1 }}>
                    {cc} cand{cc !== 1 ? 's' : ''}{best != null ? ` · top ${best}` : ''}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* User footer */}
        <div style={{ padding: '12px 14px', borderTop: '1px solid #f0f2f7' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ minWidth: 0, overflow: 'hidden' }}>
              <div style={{ fontSize: 12.5, fontWeight: 700, color: '#4a5278', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user.name}</div>
              <div style={{ fontSize: 10.5, color: '#c5c9fb', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user.email}</div>
            </div>
            <button onClick={handleLogout} title="Sign out"
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#c5c9fb', display: 'flex', padding: 4, flexShrink: 0 }}>
              <Icon n="logout" size={16} />
            </button>
          </div>
          {!user.apiKey && (
            <div onClick={() => setTab('settings')}
              style={{ marginTop: 8, background: '#fff7ed', border: '1px solid #fed7aa', borderRadius: 8, padding: '6px 10px', fontSize: 11.5, color: '#ea580c', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6 }}>
              <Icon n="warn" size={13} color="#ea580c" />No API key — click to add
            </div>
          )}
        </div>
      </aside>

      {/* ══ MAIN CONTENT ═════════════════════════════════════ */}
      <main style={{ flex: 1, overflowY: 'auto', background: '#f0f2f7' }}>
        <div
          style={{ maxWidth: tab === 'pipeline' ? 1100 : 900, margin: '0 auto', padding: '28px 32px', animation: 'fadeUp .22s ease both' }}
          key={tab}
        >
          {tab === 'jd'       && <SetupJDPage   {...pageProps} />}
          {tab === 'cv'       && <EvaluateCVPage {...pageProps} key={`cv-${cvContext.jd}-${cvContext.cand}`} preselectedJD={cvContext.jd} preselectedCand={cvContext.cand} />}
          {tab === 'compare'  && <ComparePage   user={user} store={store} onNavigate={navigate} notify={notify} />}
          {tab === 'pipeline' && <PipelinePage  store={store} onStoreChange={handleStoreChange} onNavigate={navigate} notify={notify} preselectedJD={pipContext.jd} />}
          {tab === 'linkedin' && <LinkedInPage  user={user} store={store} notify={notify} />}
          {tab === 'guide'    && <GuidePage />}
          {tab === 'admin'    && isAdmin(user) && <AdminPage {...pageProps} />}
          {tab === 'settings' && <SettingsPage user={user} onUserUpdate={handleUserUpdate} notify={notify} />}
        </div>
      </main>
    </div>
  );
}

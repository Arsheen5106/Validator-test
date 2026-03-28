import { useState } from 'react';
import { Btn, Card, SectionHeader, ScoreChart, StatusBadge, Badge, EmptyState } from '../components/UI.jsx';
import Icon from '../components/Icon.jsx';
import { getUsers, saveUser, deleteUser, getLog, clearLog, exportData } from '../lib/storage.js';

const OP_LABELS = { p1: 'JD Analysis', p2: 'Skill Matrix', p3: 'CV Scoring', p4: 'Decision', p5: 'Enrichment Q&A', p6: 'LinkedIn', compare: 'Comparison' };
const OP_COLORS = { p1: '#5b6af5', p2: '#7c3aed', p3: '#b45309', p4: '#ea580c', p5: '#059669', p6: '#0284c7', compare: '#7c3aed' };

export default function AdminPage({ user, store, onStoreChange, onNavigate, notify }) {
  const [users,       setUsers]       = useState(() => getUsers());
  const [log,         setLog]         = useState(() => getLog());
  const [editingUser, setEditingUser] = useState(null);
  const [newApiKey,   setNewApiKey]   = useState('');
  const [searchQ,     setSearchQ]     = useState('');
  const [activeTab,   setActiveTab]   = useState('overview');

  const jdList   = Object.values(store).sort((a, b) => b.savedAt - a.savedAt);
  const filtJDs  = jdList.filter(j => !searchQ || j.name.toLowerCase().includes(searchQ.toLowerCase()));
  const allCands = jdList.flatMap(j => Object.values(j.candidates || {}));
  const allScored = allCands.filter(c => c.score?.total != null);
  const avgScore  = allScored.length
    ? Math.round(allScored.reduce((a, c) => a + c.score.total, 0) / allScored.length)
    : null;

  const toggleActive = (email) => {
    const updated = { ...users[email], active: !users[email].active };
    saveUser(updated);
    setUsers(prev => ({ ...prev, [email]: updated }));
    notify(`${email} ${updated.active ? 'activated' : 'deactivated'}.`, 'warn');
  };

  const removeUser = (email) => {
    if (!confirm(`Permanently delete user "${email}"?`)) return;
    deleteUser(email);
    setUsers(prev => { const u = { ...prev }; delete u[email]; return u; });
    notify(`${email} removed.`, 'warn');
  };

  const saveUserApiKey = (email) => {
    const updated = { ...users[email], apiKey: newApiKey };
    saveUser(updated);
    setUsers(prev => ({ ...prev, [email]: updated }));
    setEditingUser(null); setNewApiKey('');
    notify('API key updated ✓');
  };

  const statCards = [
    { label: 'Saved JDs',   val: jdList.length,  icon: 'brief', color: '#5b6af5' },
    { label: 'Candidates',  val: allCands.length, icon: 'users', color: '#7c3aed' },
    { label: 'Avg Score',   val: avgScore ? `${avgScore}` : '—', icon: 'star', color: avgScore ? (avgScore >= 75 ? '#16a34a' : '#b45309') : '#8892b0' },
    { label: 'Shortlisted', val: allCands.filter(c => c.status === 'shortlisted').length, icon: 'check', color: '#16a34a' },
    { label: 'On Hold',     val: allCands.filter(c => c.status === 'hold').length,        icon: 'star',  color: '#b45309' },
    { label: 'Rejected',    val: allCands.filter(c => c.status === 'rejected').length,    icon: 'x',     color: '#dc2626' },
    { label: 'Total Users', val: Object.keys(users).length, icon: 'users', color: '#0284c7' },
    { label: 'API Calls',   val: log.length,                icon: 'zap',   color: '#ea580c' },
  ];

  const subTabs = ['overview', 'users', 'jds', 'log'];

  return (
    <div>
      <h2 style={{ fontSize: 22, fontWeight: 900, color: '#1a1f36', marginBottom: 4 }}>Admin Dashboard</h2>
      <p style={{ color: '#8892b0', fontSize: 13, marginBottom: 20 }}>Full platform visibility — manage users, JDs, candidates, and activity.</p>

      {/* Sub-tab bar */}
      <div style={{ display: 'flex', gap: 4, marginBottom: 24, background: '#e8ecf5', borderRadius: 12, padding: 4, boxShadow: 'inset 2px 2px 6px #d0d8ea,inset -2px -2px 5px #fff' }}>
        {subTabs.map(t => (
          <button key={t} onClick={() => setActiveTab(t)}
            style={{ flex: 1, padding: '8px 0', borderRadius: 9, border: 'none', background: activeTab === t ? '#fff' : 'transparent', color: activeTab === t ? '#5b6af5' : '#8892b0', fontWeight: activeTab === t ? 700 : 500, fontSize: 13, cursor: 'pointer', fontFamily: 'inherit', textTransform: 'capitalize', boxShadow: activeTab === t ? '2px 2px 8px #c8d0e0,-1px -1px 5px #fff' : 'none', transition: 'all .2s' }}>
            {t === 'jds' ? 'JDs' : t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      {/* ── OVERVIEW ── */}
      {activeTab === 'overview' && (
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(130px,1fr))', gap: 10, marginBottom: 24 }}>
            {statCards.map(s => (
              <Card key={s.label} style={{ padding: '14px 16px' }}>
                <Icon n={s.icon} size={18} color={s.color} />
                <div style={{ fontSize: 26, fontWeight: 900, color: '#1a1f36', lineHeight: 1, marginTop: 8 }}>{s.val}</div>
                <div style={{ fontSize: 10.5, color: '#8892b0', marginTop: 4, letterSpacing: '.5px', textTransform: 'uppercase' }}>{s.label}</div>
              </Card>
            ))}
          </div>

          {allScored.length > 0 && (
            <Card style={{ marginBottom: 20 }}>
              <SectionHeader title={`All Scored Candidates (${allScored.length}) — Top Scores`} />
              <ScoreChart
                candidates={[...allScored].sort((a, b) => b.score.total - a.score.total).slice(0, 12)}
                onSelect={n => { const jdKey = jdList.find(j => j.candidates?.[n])?.name; if (jdKey) onNavigate('cv', jdKey, n); }}
              />
            </Card>
          )}

          <Btn v="secondary" onClick={exportData}><Icon n="download" size={14} />Export All Data</Btn>
        </div>
      )}

      {/* ── USERS ── */}
      {activeTab === 'users' && (
        <div>
          <SectionHeader title={`Users (${Object.keys(users).length})`} />
          {Object.values(users).length === 0 ? (
            <EmptyState icon="👤" title="No users yet" sub="Users appear here after they register." />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {Object.values(users).map(u => (
                <Card key={u.email} style={{ padding: '14px 18px' }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                        <div style={{ width: 34, height: 34, borderRadius: '50%', background: u.role === 'admin' ? 'linear-gradient(135deg,#7c3aed,#5b6af5)' : 'linear-gradient(135deg,#5b6af5,#0284c7)', display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                          <span style={{ fontSize: 14, fontWeight: 800, color: '#fff' }}>{u.name?.[0]?.toUpperCase() || '?'}</span>
                        </div>
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                            <span style={{ fontWeight: 700, fontSize: 13.5, color: '#1a1f36' }}>{u.name}</span>
                            <Badge color={u.role === 'admin' ? '#7c3aed' : '#5b6af5'} bg={u.role === 'admin' ? '#f5f3ff' : '#eef0ff'}>{u.role}</Badge>
                            {!u.active && <Badge color="#dc2626" bg="#fee2e2">Inactive</Badge>}
                          </div>
                          <div style={{ fontSize: 12, color: '#8892b0' }}>{u.email} · Joined {new Date(u.createdAt).toLocaleDateString()}</div>
                        </div>
                      </div>
                      {u.apiKey
                        ? <div style={{ fontSize: 11.5, color: '#8892b0', fontFamily: "'Space Mono',monospace", marginTop: 4, paddingLeft: 42 }}>API: sk-ant-…{u.apiKey.slice(-6)}</div>
                        : <div style={{ fontSize: 11.5, color: '#ea580c', marginTop: 4, paddingLeft: 42 }}>⚠ No API key set</div>}
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: 7, alignItems: 'flex-end', flexShrink: 0 }}>
                      {editingUser === u.email ? (
                        <div style={{ display: 'flex', gap: 7, alignItems: 'center' }}>
                          <input value={newApiKey} onChange={e => setNewApiKey(e.target.value)} placeholder="New API key..." type="password"
                            style={{ padding: '6px 10px', fontSize: 12, borderRadius: 7, width: 220 }} />
                          <Btn sm onClick={() => saveUserApiKey(u.email)}><Icon n="save" size={12} />Save</Btn>
                          <Btn sm v="ghost" onClick={() => setEditingUser(null)}><Icon n="x" size={12} /></Btn>
                        </div>
                      ) : (
                        <div style={{ display: 'flex', gap: 6 }}>
                          <Btn sm v="ghost" onClick={() => { setEditingUser(u.email); setNewApiKey(u.apiKey || ''); }}>
                            <Icon n="key" size={12} />Set API Key
                          </Btn>
                          <Btn sm v={u.active ? 'danger' : 'success'} onClick={() => toggleActive(u.email)}>
                            {u.active ? 'Deactivate' : 'Activate'}
                          </Btn>
                          {u.role !== 'admin' && (
                            <Btn sm v="danger" onClick={() => removeUser(u.email)}>
                              <Icon n="trash" size={12} />
                            </Btn>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── JDs ── */}
      {activeTab === 'jds' && (
        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
            <SectionHeader title={`Job Descriptions (${jdList.length})`} />
            <input value={searchQ} onChange={e => setSearchQ(e.target.value)} placeholder="Search JDs…"
              style={{ padding: '6px 12px', fontSize: 12, borderRadius: 8, width: 200 }} />
          </div>

          {filtJDs.length === 0 ? (
            <EmptyState icon="📋" title="No JDs found" sub={searchQ ? 'Try a different search term.' : 'No JDs saved yet.'} />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {filtJDs.map(j => {
                const cands  = Object.values(j.candidates || {});
                const scores = cands.map(c => c.score?.total).filter(v => v != null);
                const best   = scores.length ? Math.max(...scores) : null;
                return (
                  <Card key={j.name} style={{ padding: '14px 18px' }}>
                    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: 14, color: '#1a1f36', marginBottom: 3 }}>{j.name}</div>
                        <div style={{ fontSize: 12, color: '#8892b0' }}>
                          {cands.length} candidate{cands.length !== 1 ? 's' : ''} · Saved {new Date(j.savedAt).toLocaleDateString()}
                          {best != null && ` · Best: ${best}/100`}
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: 7 }}>
                        <Btn sm v="teal" onClick={() => onNavigate('cv', j.name)}><Icon n="user" size={12} />Evaluate</Btn>
                        <Btn sm v="ghost" onClick={() => onNavigate('pipeline', j.name)}><Icon n="kanban" size={12} />Pipeline</Btn>
                      </div>
                    </div>
                    {cands.length > 0 && scores.length > 0 && (
                      <div style={{ marginTop: 12, paddingTop: 12, borderTop: '1px solid #f0f2f7' }}>
                        <ScoreChart candidates={cands} onSelect={n => onNavigate('cv', j.name, n)} />
                      </div>
                    )}
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ── LOG ── */}
      {activeTab === 'log' && (
        <div>
          <SectionHeader
            title={`Activity Log (${log.length} entries)`}
            action={log.length > 0 && (
              <Btn sm v="danger" onClick={() => { clearLog(); setLog([]); notify('Log cleared.', 'warn'); }}>
                <Icon n="trash" size={12} />Clear Log
              </Btn>
            )}
          />
          {log.length === 0 ? (
            <EmptyState icon="📊" title="No activity yet" sub="API calls and operations appear here." />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              {log.slice(0, 100).map((l, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '8px 14px', background: '#fafbff', border: '1px solid #eef0ff', borderRadius: 9 }}>
                  <span style={{ fontSize: 10.5, color: '#8892b0', fontFamily: "'Space Mono',monospace", minWidth: 70 }}>{new Date(l.ts).toLocaleTimeString()}</span>
                  <span style={{ fontSize: 12.5, fontWeight: 700, color: OP_COLORS[l.op] || '#8892b0', minWidth: 130 }}>{OP_LABELS[l.op] || l.op}</span>
                  {l.userId && <span style={{ fontSize: 11.5, color: '#c5c9fb', fontFamily: "'Space Mono',monospace" }}>{l.userId}</span>}
                  <span style={{ fontSize: 11, color: '#c5c9fb', marginLeft: 'auto' }}>{new Date(l.ts).toLocaleDateString()}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

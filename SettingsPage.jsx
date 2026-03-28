import { useState } from 'react';
import { Btn, Card, SectionHeader } from '../components/UI.jsx';
import Icon from '../components/Icon.jsx';
import { updateApiKey } from '../lib/auth.js';
import { exportData, importData, KEYS, LS } from '../lib/storage.js';

export default function SettingsPage({ user, onUserUpdate, notify }) {
  const [apiKey,  setApiKey]  = useState(user?.apiKey || '');
  const [keyShow, setKeyShow] = useState(false);

  const saveKey = () => {
    updateApiKey(user.email, apiKey);
    onUserUpdate({ ...user, apiKey });
    notify('API key saved ✓');
  };

  const handleImport = (e) => {
    const file = e.target.files?.[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        importData(ev.target.result);
        notify('Data imported successfully ✓');
      } catch { notify('Invalid backup file — could not parse.', 'err'); }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const clearAll = () => {
    if (!confirm('Delete ALL data including JDs, candidates, notes, and evaluations?\n\nThis cannot be undone.')) return;
    Object.values(KEYS).forEach(k => LS.del(k));
    notify('All data cleared. Reloading…', 'warn');
    setTimeout(() => window.location.reload(), 1200);
  };

  return (
    <div style={{ maxWidth: 580 }}>
      <h2 style={{ fontSize: 22, fontWeight: 900, color: '#1a1f36', marginBottom: 4 }}>Settings</h2>
      <p style={{ color: '#8892b0', fontSize: 13, marginBottom: 24 }}>Manage your API key, account details, and data.</p>

      {/* ── API Key ── */}
      <Card raised style={{ marginBottom: 20 }}>
        <SectionHeader title="Anthropic API Key" />

        {apiKey && (
          <div style={{ background: '#f0fdf4', border: '1.5px solid #bbf7d0', borderRadius: 10, padding: '10px 14px', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 9 }}>
            <Icon n="check" size={14} color="#16a34a" />
            <span style={{ fontSize: 12.5, color: '#15803d', fontFamily: "'Space Mono',monospace" }}>Active: sk-ant-…{apiKey.slice(-8)}</span>
          </div>
        )}

        <div style={{ marginBottom: 16 }}>
          <div style={{ fontSize: 11.5, fontWeight: 700, color: '#8892b0', marginBottom: 6, letterSpacing: '.6px', textTransform: 'uppercase' }}>Your API Key</div>
          <div style={{ position: 'relative' }}>
            <input
              value={apiKey} onChange={e => setApiKey(e.target.value)}
              placeholder="sk-ant-api03-..."
              type={keyShow ? 'text' : 'password'}
              style={{ width: '100%', padding: '10px 44px 10px 14px', fontSize: 13.5, borderRadius: 10 }}
            />
            <button onClick={() => setKeyShow(s => !s)}
              style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#8892b0', display: 'flex', padding: 2 }}>
              <Icon n={keyShow ? 'eyeOff' : 'eye'} size={16} />
            </button>
          </div>
          <div style={{ fontSize: 11.5, color: '#8892b0', marginTop: 5, lineHeight: 1.6 }}>
            Stored only in your browser. Sent directly to Anthropic — never through any third-party server.
          </div>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <Btn onClick={saveKey}><Icon n="save" size={14} />Save Key</Btn>
          {apiKey && (
            <Btn v="danger" onClick={() => { setApiKey(''); updateApiKey(user.email, ''); onUserUpdate({ ...user, apiKey: '' }); notify('API key removed.', 'warn'); }}>
              <Icon n="trash" size={14} />Remove
            </Btn>
          )}
        </div>

        <div style={{ marginTop: 16, padding: '12px 15px', background: '#fafbff', borderRadius: 10, fontSize: 12.5, color: '#8892b0', lineHeight: 1.85, border: '1px solid #f0f2f7' }}>
          <div><strong style={{ color: '#4a5278' }}>Get your key:</strong> <a href="https://console.anthropic.com" target="_blank" rel="noreferrer" style={{ color: '#5b6af5', fontFamily: "'Space Mono',monospace", fontSize: 11.5 }}>console.anthropic.com</a> → API Keys → Create Key</div>
          <div><strong style={{ color: '#4a5278' }}>Model:</strong> claude-sonnet-4 · ~$0.003–0.01 per CV evaluation</div>
          <div><strong style={{ color: '#4a5278' }}>Coming soon:</strong> OpenAI, Google Gemini, and other API providers</div>
        </div>
      </Card>

      {/* ── Account ── */}
      <Card style={{ marginBottom: 20 }}>
        <SectionHeader title="Account Details" />
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px 24px' }}>
          {[
            ['Name',   user?.name],
            ['Email',  user?.email],
            ['Role',   user?.role],
            ['Joined', user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : '—'],
          ].map(([label, val]) => (
            <div key={label}>
              <div style={{ fontSize: 10.5, fontWeight: 700, color: '#8892b0', letterSpacing: '.6px', textTransform: 'uppercase', marginBottom: 3 }}>{label}</div>
              <div style={{ fontSize: 13.5, fontWeight: 500, color: '#1a1f36' }}>{val}</div>
            </div>
          ))}
        </div>
      </Card>

      {/* ── Data Management ── */}
      <Card>
        <SectionHeader title="Data Management" />
        <p style={{ fontSize: 12.5, color: '#8892b0', marginBottom: 16, lineHeight: 1.65 }}>
          All JDs, candidates, evaluations, and notes are stored in your browser's localStorage.
          Export regularly to back up your data. Import a previous backup to restore.
        </p>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <Btn v="secondary" onClick={exportData}>
            <Icon n="download" size={14} />Export Backup
          </Btn>

          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 7, padding: '10px 20px', borderRadius: 10, fontWeight: 600, fontSize: 13.5, cursor: 'pointer', border: '1.5px solid #dde3f0', background: '#fff', color: '#4a5278', boxShadow: '3px 3px 8px #c8d0e0,-2px -2px 6px #fff' }}>
            <Icon n="upload" size={14} />Import Backup
            <input type="file" accept=".json" onChange={handleImport} style={{ display: 'none' }} />
          </label>

          <Btn v="danger" onClick={clearAll}>
            <Icon n="trash" size={14} />Clear All Data
          </Btn>
        </div>
      </Card>
    </div>
  );
}

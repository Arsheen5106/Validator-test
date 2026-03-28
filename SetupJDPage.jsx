import { useState, useEffect } from 'react';
import { Btn, TextArea, Input, Card, SectionHeader, ResultBlock, Spinner } from '../components/UI.jsx';
import Icon from '../components/Icon.jsx';
import { JD_TEMPLATES, PROMPTS } from '../lib/prompts.js';
import { callClaude } from '../lib/api.js';
import { saveJDEntry, logActivity, getDraft, saveDraft } from '../lib/storage.js';

export default function SetupJDPage({ user, store, onStoreChange, onNavigate, notify }) {
  const [jdName,      setJdName]      = useState('');
  const [jdText,      setJdText]      = useState('');
  const [jdAnalysis,  setJdAnalysis]  = useState('');
  const [skillMatrix, setSkillMatrix] = useState('');
  const [loading,     setLoading]     = useState(null); // 'p1' | 'p2' | null
  const [showTemplates, setShowTemplates] = useState(false);
  const [editingJD,   setEditingJD]   = useState(null);
  const [copied,      setCopied]      = useState(null);

  const jdList = Object.values(store).sort((a, b) => b.savedAt - a.savedAt);

  // Auto-save draft
  useEffect(() => {
    const t = setTimeout(() => {
      if (jdText) saveDraft({ jdName, jdText, jdAnalysis, skillMatrix });
    }, 1000);
    return () => clearTimeout(t);
  }, [jdName, jdText, jdAnalysis, skillMatrix]);

  const run = async (id, prompt, setter) => {
    if (!user?.apiKey) { notify('Add your Anthropic API key in Settings first.', 'err'); return null; }
    setLoading(id);
    try {
      const r = await callClaude(user.apiKey, prompt, setter);
      logActivity(id, user.email);
      return r;
    } catch (e) { notify(e.message, 'err'); return null; }
    finally { setLoading(null); }
  };

  const doP1 = () => run('p1', PROMPTS.p1(jdText), setJdAnalysis);
  const doP2 = (a = jdAnalysis) => run('p2', PROMPTS.p2(a), setSkillMatrix);

  const handleSave = async () => {
    if (!jdName.trim()) return notify('Give this JD a name first.', 'err');
    if (!jdText.trim()) return notify('Paste a job description.', 'err');
    let an = jdAnalysis, mx = skillMatrix;
    if (!an) {
      notify('Running JD Analysis first…');
      an = await run('p1', PROMPTS.p1(jdText), setJdAnalysis);
      if (!an) return;
    }
    if (!mx) {
      notify('Building Skill Matrix…');
      mx = await run('p2', PROMPTS.p2(an), setSkillMatrix);
      if (!mx) return;
    }
    const existing = store[jdName.trim()] || {};
    const updated = saveJDEntry(jdName.trim(), {
      jd: jdText, analysis: an, matrix: mx,
      candidates: existing.candidates || {},
    });
    onStoreChange(updated);
    notify(`"${jdName.trim()}" saved ✓`);
    if (!editingJD) { setEditingJD(null); } // stay on page with results visible
  };

  const updateJD = async () => {
    if (!editingJD) return;
    const updated = saveJDEntry(editingJD, {
      jd: jdText, analysis: jdAnalysis, matrix: skillMatrix,
      candidates: store[editingJD]?.candidates || {},
    });
    onStoreChange(updated);
    cancelEdit();
    notify(`"${editingJD}" updated ✓`);
  };

  const startEdit = (name) => {
    const e = store[name]; if (!e) return;
    setEditingJD(name); setJdName(name); setJdText(e.jd);
    setJdAnalysis(e.analysis || ''); setSkillMatrix(e.matrix || '');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancelEdit = () => {
    setEditingJD(null); setJdName(''); setJdText(''); setJdAnalysis(''); setSkillMatrix('');
  };

  const loadTemplate = (t) => {
    setJdName(t.name); setJdText(t.text);
    setJdAnalysis(''); setSkillMatrix('');
    setShowTemplates(false);
    notify('Template loaded — customise and analyse.');
  };

  const restoreDraft = () => {
    const d = getDraft(); if (!d) return;
    setJdName(d.jdName || ''); setJdText(d.jdText || '');
    setJdAnalysis(d.jdAnalysis || ''); setSkillMatrix(d.skillMatrix || '');
    notify('Draft restored.');
  };

  const copyText = (text, id) => {
    navigator.clipboard.writeText(text).then(() => { setCopied(id); setTimeout(() => setCopied(null), 1500); });
  };

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 24 }}>
        <div>
          <h2 style={{ fontSize: 22, fontWeight: 900, color: '#1a1f36', marginBottom: 4 }}>
            {editingJD ? `Editing: ${editingJD}` : 'Job Description Setup'}
          </h2>
          <p style={{ color: '#8892b0', fontSize: 13, lineHeight: 1.6 }}>
            {editingJD
              ? 'Update the JD text, re-run analysis if needed, then save.'
              : 'Name, analyse, and save a JD. Reuse it to evaluate unlimited candidates.'}
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
          {getDraft() && !editingJD && (
            <Btn v="ghost" sm onClick={restoreDraft}><Icon n="refresh" size={12} />Restore Draft</Btn>
          )}
          <Btn v="ghost" sm onClick={() => setShowTemplates(t => !t)}>
            <Icon n="file" size={12} />{showTemplates ? 'Hide' : 'Templates'}
          </Btn>
          {editingJD && <Btn v="ghost" sm onClick={cancelEdit}><Icon n="x" size={12} />Cancel</Btn>}
        </div>
      </div>

      {/* Templates */}
      {showTemplates && (
        <Card style={{ marginBottom: 20 }}>
          <SectionHeader title="Quick-Start Templates" />
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(168px,1fr))', gap: 8 }}>
            {JD_TEMPLATES.map(t => (
              <button key={t.name} onClick={() => loadTemplate(t)}
                style={{ display: 'flex', alignItems: 'center', gap: 9, padding: '10px 14px', borderRadius: 10, border: '1.5px solid #c5c9fb', background: '#eef0ff', color: '#5b6af5', cursor: 'pointer', fontSize: 12.5, fontFamily: 'inherit', fontWeight: 600, textAlign: 'left', transition: 'background .15s' }}
                onMouseEnter={e => e.currentTarget.style.background = '#e0e3ff'}
                onMouseLeave={e => e.currentTarget.style.background = '#eef0ff'}>
                <span style={{ fontSize: 18 }}>{t.icon}</span>{t.name}
              </button>
            ))}
          </div>
        </Card>
      )}

      {/* JD form */}
      <Card raised style={{ marginBottom: 20 }}>
        <Input value={jdName} onChange={setJdName}
          placeholder="e.g. Senior Product Manager — Fintech Q1 2025"
          label="JD Name (used to identify and re-use this role)" />
        <TextArea value={jdText} onChange={setJdText}
          placeholder="Paste the full job description here. The more complete, the better the analysis."
          rows={10} label="Job Description Text"
          hint="Tip: Only .docx uploads accepted for file upload (PDF loses formatting). Paste text directly for best results." />

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <Btn onClick={doP1} disabled={!!loading || !jdText.trim()}>
            {loading === 'p1' ? <><Spinner />Analysing…</> : <><Icon n="zap" size={14} />1. Analyse JD</>}
          </Btn>
          <Btn v="secondary" onClick={() => doP2()} disabled={!!loading || !jdAnalysis}>
            {loading === 'p2' ? <><Spinner />Building…</> : <><Icon n="grid" size={14} />2. Build Skill Matrix</>}
          </Btn>
          {editingJD
            ? <Btn v="indigo" onClick={updateJD} disabled={!!loading}><Icon n="save" size={14} />Update JD</Btn>
            : <Btn v="secondary" onClick={handleSave} disabled={!!loading}><Icon n="save" size={14} />Save JD + Auto-Analyse</Btn>}
        </div>
      </Card>

      {/* Results */}
      <ResultBlock label="Step 1 — JD Analysis & Intent Extraction" content={jdAnalysis} id="p1" busy={loading === 'p1'} onCopy={copyText} copied={copied} />
      <ResultBlock label="Step 2 — Weighted Skill & Competency Matrix" content={skillMatrix} id="p2" busy={loading === 'p2'} onCopy={copyText} copied={copied} />

      {/* Saved JDs list */}
      {jdList.length > 0 && (
        <div style={{ marginTop: 36 }}>
          <SectionHeader title={`Saved Job Descriptions (${jdList.length})`} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {jdList.map(j => {
              const cc = Object.keys(j.candidates || {}).length;
              const scores = Object.values(j.candidates || {}).map(c => c.score?.total).filter(v => v != null);
              const best = scores.length ? Math.max(...scores) : null;
              return (
                <Card key={j.name} style={{ padding: '14px 18px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 13.5, color: '#1a1f36' }}>{j.name}</div>
                      <div style={{ fontSize: 12, color: '#8892b0', marginTop: 2 }}>
                        {cc} candidate{cc !== 1 ? 's' : ''} · Saved {new Date(j.savedAt).toLocaleDateString()}
                        {best != null && ` · Best score: ${best}/100`}
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 7 }}>
                      <Btn sm v="teal" onClick={() => onNavigate('cv', j.name)}>
                        <Icon n="user" size={12} />Evaluate CVs
                      </Btn>
                      <Btn sm v="ghost" onClick={() => startEdit(j.name)}>
                        <Icon n="edit" size={12} />Edit
                      </Btn>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

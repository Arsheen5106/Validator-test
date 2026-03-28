import { useState } from 'react';
import { Card } from '../components/UI.jsx';
import Icon from '../components/Icon.jsx';

const STEPS = [
  {
    icon: '🔑',
    title: 'Step 1 — Set Your API Key',
    tab: 'settings',
    color: '#5b6af5',
    bg: '#eef0ff',
    description: 'Go to Settings and paste your Anthropic API key. It is stored only in your browser and sent directly to Anthropic — we never see it.',
    steps: [
      'Visit console.anthropic.com and sign in or create an account',
      'Navigate to API Keys → Create new key',
      'Copy the key (it starts with sk-ant-api03-...)',
      'Paste it in Settings → Anthropic API Key → Save Key',
    ],
    tip: 'Each CV evaluation costs approximately $0.003–0.01 in API credits. A typical hiring process costs less than $1 total.',
  },
  {
    icon: '📋',
    title: 'Step 2 — Set Up a Job Description',
    tab: 'jd',
    color: '#7c3aed',
    bg: '#f5f3ff',
    description: 'The JD is the foundation. Every evaluation is scored against it. A saved JD can be reused for unlimited candidates.',
    steps: [
      'Go to Job Description in the sidebar',
      'Give the JD a name (e.g. "Senior PM — Fintech Q1 2025")',
      'Paste the full job description text — the more complete, the better',
      'Click "1. Analyse JD" — this extracts intent, seniority, and hiring signals',
      'Click "2. Build Skill Matrix" — this creates a 100-point weighted scoring framework',
      'Click "Save JD + Auto-Analyse" to save everything for reuse',
    ],
    tip: 'Not sure where to start? Use a Template (6 available) to pre-fill a complete JD and customise from there.',
    note: 'Only .docx uploads are accepted if uploading a file. PDF text formatting is often lost — paste directly for best results.',
  },
  {
    icon: '👤',
    title: 'Step 3 — Evaluate a Candidate',
    tab: 'cv',
    color: '#0284c7',
    bg: '#f0f9ff',
    description: 'Evaluate CVs one at a time with full scoring, decision snapshot, and enrichment questionnaire.',
    steps: [
      'Go to Evaluate CV in the sidebar',
      'Choose "Use existing saved JD" and select the JD from the list',
      'OR choose "New JD" to set one up first',
      'Enter the candidate name and (optionally) a CV title for reference',
      'Paste the candidate\'s full CV text into the text area',
      'Click "3. Score CV" to run the full evaluation against the JD matrix',
      'Click "4. Decision Snapshot" for a quick Yes/No/Borderline with the killer interview question',
      'Click "5. Enrichment Q&A" to generate a questionnaire for the candidate about gaps',
      'Use "Email Format" to export the questionnaire as a ready-to-send email',
      'Use "Export Report" to download the full evaluation as a .txt file',
    ],
    tip: 'Results are auto-saved as you go. You can return to any candidate later from the Previously Evaluated list.',
  },
  {
    icon: '⚖️',
    title: 'Step 4 — Compare Candidates',
    tab: 'compare',
    color: '#059669',
    bg: '#f0fdf4',
    description: 'After scoring multiple candidates for the same JD, compare them side-by-side and get a panel recommendation.',
    steps: [
      'Go to Compare in the sidebar',
      'Select the JD from the list',
      'Select 2 or more evaluated candidates (those with scores appear)',
      'Click "Generate Comparison Report"',
      'Review the ranking, comparative strengths matrix, critical differentiators, risks, and final recommendation',
    ],
    tip: 'The comparison works best after all candidates have been scored through Step 3. Scores and evaluations are used as input.',
  },
  {
    icon: '📊',
    title: 'Step 5 — Manage Your Pipeline',
    tab: 'pipeline',
    color: '#b45309',
    bg: '#fffbeb',
    description: 'Use the Pipeline view to visually track candidates through your hiring funnel.',
    steps: [
      'Go to Pipeline in the sidebar',
      'Select a JD to view its candidates',
      'Candidates are organised into four columns: New, Shortlisted, On Hold, Rejected',
      'Click the small "→ Status" buttons on each card to move a candidate between columns',
      'Click a card to open the full evaluation',
    ],
    tip: 'Status changes in Pipeline sync instantly to the Evaluate CV view and vice versa.',
  },
  {
    icon: '🔍',
    title: 'Step 6 — Generate LinkedIn Sourcing',
    tab: 'linkedin',
    color: '#0077b5',
    bg: '#eff8ff',
    description: 'Turn any saved JD into LinkedIn Recruiter search parameters and Boolean strings.',
    steps: [
      'Go to LinkedIn in the sidebar',
      'Select a saved JD',
      'Click "Generate Sourcing Parameters"',
      'Copy the Boolean strings directly into LinkedIn Recruiter\'s search field',
      'Use the Narrow string for precision, Broad for discovery, Primary for balance',
    ],
    tip: 'The output includes job title variants, skill keywords, company/industry targets, and seniority filters tailored to your specific role.',
  },
];

const FAQ = [
  {
    q: 'Why is my API key needed?',
    a: 'Validator uses Claude by Anthropic to power all AI analysis. Your key is stored locally in your browser and sent directly to Anthropic — it never passes through our servers. You pay Anthropic directly for usage.',
  },
  {
    q: 'Why .docx only for uploads? What about PDF?',
    a: 'PDF text extraction loses critical formatting — bullet points become run-on text, tables collapse, and column layouts merge. This causes the AI to misread the CV structure. Pasting text directly (Ctrl+A, Ctrl+C from your PDF reader) gives the cleanest result. .docx preserves structure reliably.',
  },
  {
    q: 'Where is my data stored?',
    a: 'Everything — JDs, CVs, candidate evaluations, notes, and scores — is stored in your browser\'s localStorage. Nothing is uploaded to any server. Export backups regularly from Settings → Export Backup.',
  },
  {
    q: 'Can multiple people use the same account?',
    a: 'Each person should register their own account. Admin can manage all accounts from the Admin → Users tab. Each user brings their own API key.',
  },
  {
    q: 'How accurate is the scoring?',
    a: 'Validator uses the same JD analysis and skill matrix as input for every candidate, ensuring consistent relative scoring. The AI infers depth, ownership, and outcomes — not just keyword matching. However, all scores are AI estimates and should be reviewed by a human before making hiring decisions.',
  },
  {
    q: 'Can I reuse a JD for multiple candidates?',
    a: 'Yes — this is the core design. Save a JD once with its analysis and matrix, then evaluate as many candidates as you want against it. All results are grouped under that JD.',
  },
  {
    q: 'What is the Enrichment Questionnaire for?',
    a: 'When a CV has gaps or underrepresented skills, the questionnaire generates targeted questions to give the candidate a chance to clarify their experience. The questions are framed positively — never judgmental. Use "Email Format" to send them directly.',
  },
];

export default function GuidePage() {
  const [openStep, setOpenStep] = useState(0);
  const [openFaq,  setOpenFaq]  = useState(null);

  return (
    <div>
      <h2 style={{ fontSize: 22, fontWeight: 900, color: '#1a1f36', marginBottom: 4 }}>Guide & Tutorial</h2>
      <p style={{ color: '#8892b0', fontSize: 13, marginBottom: 28 }}>
        Everything you need to get set up and start evaluating candidates effectively.
      </p>

      {/* Progress indicator */}
      <div style={{ display: 'flex', gap: 6, marginBottom: 28, flexWrap: 'wrap' }}>
        {STEPS.map((s, i) => (
          <button key={i} onClick={() => setOpenStep(i)}
            style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '7px 13px', borderRadius: 20, border: `1.5px solid ${openStep === i ? s.color : '#dde3f0'}`, background: openStep === i ? s.bg : '#f5f7fd', color: openStep === i ? s.color : '#8892b0', cursor: 'pointer', fontSize: 12.5, fontFamily: 'inherit', fontWeight: openStep === i ? 700 : 500, transition: 'all .15s' }}>
            <span>{s.icon}</span>
            <span style={{ display: 'none' }}>{`Step ${i + 1}`}</span>
            <span>{`Step ${i + 1}`}</span>
          </button>
        ))}
      </div>

      {/* Steps */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 36 }}>
        {STEPS.map((s, i) => {
          const open = openStep === i;
          return (
            <div key={i} style={{ background: '#fff', borderRadius: 14, overflow: 'hidden', boxShadow: open ? '4px 4px 16px #c8d0e8,-3px -3px 10px #fff' : '3px 3px 10px #d0d8e8,-2px -2px 7px #fff', border: `1.5px solid ${open ? s.color + '44' : '#e8ecf5'}`, transition: 'all .2s' }}>
              <button onClick={() => setOpenStep(open ? -1 : i)}
                style={{ width: '100%', padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 14, background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'inherit', textAlign: 'left' }}>
                <div style={{ width: 40, height: 40, borderRadius: 12, background: s.bg, display: 'grid', placeItems: 'center', fontSize: 20, flexShrink: 0 }}>{s.icon}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 800, fontSize: 14, color: '#1a1f36' }}>{s.title}</div>
                  <div style={{ fontSize: 12.5, color: '#8892b0', marginTop: 2 }}>{s.description}</div>
                </div>
                <Icon n={open ? 'chevU' : 'chevD'} size={18} color={open ? s.color : '#c5c9fb'} />
              </button>

              {open && (
                <div style={{ padding: '0 20px 20px 74px', animation: 'fadeIn .2s ease' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 14 }}>
                    {s.steps.map((step, si) => (
                      <div key={si} style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                        <div style={{ width: 22, height: 22, borderRadius: '50%', background: s.bg, border: `2px solid ${s.color}44`, display: 'grid', placeItems: 'center', flexShrink: 0, marginTop: 2 }}>
                          <span style={{ fontSize: 11, fontWeight: 800, color: s.color }}>{si + 1}</span>
                        </div>
                        <div style={{ fontSize: 13, color: '#4a5278', lineHeight: 1.65, paddingTop: 2 }}>{step}</div>
                      </div>
                    ))}
                  </div>
                  {s.tip && (
                    <div style={{ background: s.bg, border: `1px solid ${s.color}33`, borderRadius: 9, padding: '10px 14px', fontSize: 12.5, color: s.color, lineHeight: 1.6 }}>
                      <strong>💡 Tip:</strong> {s.tip}
                    </div>
                  )}
                  {s.note && (
                    <div style={{ background: '#fff7ed', border: '1px solid #fed7aa', borderRadius: 9, padding: '10px 14px', fontSize: 12.5, color: '#ea580c', lineHeight: 1.6, marginTop: 8 }}>
                      <strong>⚠ Note:</strong> {s.note}
                    </div>
                  )}
                  <div style={{ marginTop: 14 }}>
                    <button onClick={() => document.dispatchEvent(new CustomEvent('nav', { detail: s.tab }))}
                      style={{ display: 'inline-flex', alignItems: 'center', gap: 7, padding: '8px 16px', borderRadius: 8, border: `1.5px solid ${s.color}`, background: s.bg, color: s.color, cursor: 'pointer', fontSize: 13, fontFamily: 'inherit', fontWeight: 700 }}>
                      Open {s.title.split('—')[1]?.trim() || 'this module'} →
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* FAQ */}
      <h3 style={{ fontSize: 17, fontWeight: 800, color: '#1a1f36', marginBottom: 16 }}>Frequently Asked Questions</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {FAQ.map((f, i) => {
          const open = openFaq === i;
          return (
            <div key={i} style={{ background: '#fff', borderRadius: 12, overflow: 'hidden', boxShadow: '3px 3px 10px #d0d8e8,-2px -2px 7px #fff', border: '1.5px solid #e8ecf5' }}>
              <button onClick={() => setOpenFaq(open ? null : i)}
                style={{ width: '100%', padding: '14px 18px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'inherit', textAlign: 'left' }}>
                <span style={{ fontWeight: 700, fontSize: 13.5, color: '#1a1f36' }}>{f.q}</span>
                <Icon n={open ? 'chevU' : 'chevD'} size={16} color="#c5c9fb" />
              </button>
              {open && (
                <div style={{ padding: '0 18px 16px', fontSize: 13, color: '#4a5278', lineHeight: 1.75, animation: 'fadeIn .15s ease' }}>
                  {f.a}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Bottom CTA */}
      <div style={{ marginTop: 36, background: 'linear-gradient(135deg,#eef0ff,#f5f3ff)', border: '1.5px solid #c5c9fb', borderRadius: 16, padding: '24px 28px', textAlign: 'center' }}>
        <div style={{ fontSize: 28, marginBottom: 10 }}>🚀</div>
        <h3 style={{ fontSize: 17, fontWeight: 800, color: '#1a1f36', marginBottom: 6 }}>Ready to start?</h3>
        <p style={{ fontSize: 13, color: '#8892b0', marginBottom: 18 }}>Set up your API key, then create your first JD to begin evaluating candidates.</p>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
          <button onClick={() => document.dispatchEvent(new CustomEvent('nav', { detail: 'settings' }))}
            style={{ padding: '10px 20px', borderRadius: 10, border: 'none', background: '#5b6af5', color: '#fff', cursor: 'pointer', fontSize: 13.5, fontFamily: 'inherit', fontWeight: 700, boxShadow: '0 3px 12px rgba(91,106,245,.35)', display: 'inline-flex', alignItems: 'center', gap: 7 }}>
            <Icon n="key" size={14} color="#fff" />Add API Key
          </button>
          <button onClick={() => document.dispatchEvent(new CustomEvent('nav', { detail: 'jd' }))}
            style={{ padding: '10px 20px', borderRadius: 10, border: '1.5px solid #c5c9fb', background: '#fff', color: '#5b6af5', cursor: 'pointer', fontSize: 13.5, fontFamily: 'inherit', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 7 }}>
            <Icon n="brief" size={14} color="#5b6af5" />Set Up First JD
          </button>
        </div>
      </div>
    </div>
  );
}

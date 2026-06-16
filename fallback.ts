'use client';

import { useMemo, useState } from 'react';
import { defaultForm, modeDescriptions, modes, taskOptions, topics } from '@/lib/options';
import { buildAssessmentPrompt } from '@/lib/prompt';
import { fallbackContent } from '@/lib/fallback';
import { AssessmentMode, BuilderForm } from '@/types/builder';

const menu = ['Dashboard', 'AI Builder', 'Voice Simulation', 'Prompt Center', '案例庫', 'QR課程', '分析'];

export default function BuilderPage() {
  const [activeMenu, setActiveMenu] = useState('AI Builder');
  const [tab, setTab] = useState<'form' | 'preview' | 'prompt'>('form');
  const [form, setForm] = useState<BuilderForm>(defaultForm);
  const [content, setContent] = useState('');
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState<string[]>([]);

  const completionRate = useMemo(() => {
    const fields = [form.title, form.topic, form.mode, form.audience, form.duration, form.learnerRole, form.interactiveRole, form.setting];
    return Math.round((fields.filter(Boolean).length / fields.length) * 100);
  }, [form]);

  function update<K extends keyof BuilderForm>(key: K, value: BuilderForm[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function toggleTask(task: string) {
    setForm((prev) => ({
      ...prev,
      taskFocus: prev.taskFocus.includes(task) ? prev.taskFocus.filter((t) => t !== task) : [...prev.taskFocus, task]
    }));
  }

  async function generate() {
    setLoading(true);
    const p = buildAssessmentPrompt(form);
    setPrompt(p);
    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      });
      const data = await res.json();
      setContent(data.content || fallbackContent(form));
      setPrompt(data.prompt || p);
    } catch {
      setContent(fallbackContent(form));
      setPrompt(p);
    }
    setTab('preview');
    setLoading(false);
  }

  function saveLocal() {
    const key = `teachflow-${Date.now()}`;
    localStorage.setItem(key, JSON.stringify({ form, content, prompt }));
    setSaved((prev) => [key, ...prev]);
  }

  function copyText(value: string) {
    navigator.clipboard.writeText(value);
  }

  function download(filename: string, value: string, type = 'text/plain') {
    const blob = new Blob([value], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <main className="min-h-screen bg-soft">
      <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-8 sticky top-0 z-20">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-2xl bg-blush grid place-items-center font-black">T</div>
          <div>
            <div className="font-black leading-5">TeachFlow AI</div>
            <div className="text-xs text-gray-500">Clinical Assessment Builder</div>
          </div>
        </div>
        <div className="flex gap-3 items-center">
          <span className="pill text-sm">CBME × EPA × AI</span>
          <button className="btn-secondary" onClick={saveLocal}>儲存</button>
          <button className="btn-primary" onClick={generate} disabled={loading}>{loading ? '生成中...' : 'AI生成'}</button>
        </div>
      </header>

      <div className="flex">
        <aside className="w-72 min-h-[calc(100vh-64px)] bg-white border-r border-gray-200 p-5">
          <button className="w-full border-2 border-dashed border-blush rounded-2xl py-4 font-bold mb-5">＋ Add new</button>
          <nav className="space-y-2">
            {menu.map((item) => (
              <button key={item} onClick={() => setActiveMenu(item)} className={`w-full text-left px-4 py-3 rounded-xl font-semibold ${activeMenu === item ? 'bg-blush/70' : 'hover:bg-gray-50'}`}>{item}</button>
            ))}
          </nav>
          <div className="mt-8 card p-4">
            <div className="text-sm font-bold mb-2">完成度</div>
            <div className="w-full bg-gray-100 rounded-full h-3"><div className="bg-blush h-3 rounded-full" style={{ width: `${completionRate}%` }} /></div>
            <div className="text-xs text-gray-500 mt-2">{completionRate}% 已完成</div>
          </div>
        </aside>

        <section className="flex-1 p-8">
          <div className="flex justify-between items-end mb-6">
            <div>
              <h1 className="text-3xl font-black">AI Clinical Assessment Builder</h1>
              <p className="text-gray-600 mt-1">依照你原本網頁的 Teacher Builder 模式，改成可產生 OSCE／CbD／Mini-CEX／DOPS／EPA 教案。</p>
            </div>
            <div className="flex gap-2">
              {(['form', 'preview', 'prompt'] as const).map((item) => (
                <button key={item} className={`px-4 py-2 rounded-xl font-bold ${tab === item ? 'bg-ink text-white' : 'bg-white border'}`} onClick={() => setTab(item)}>
                  {item === 'form' ? 'Builder' : item === 'preview' ? 'Preview' : 'Prompt'}
                </button>
              ))}
            </div>
          </div>

          {tab === 'form' && (
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
              <section className="xl:col-span-2 card p-6 space-y-5">
                <Block title="Step 1｜教案基本資料">
                  <Grid>
                    <Field label="教案名稱"><input className="input" value={form.title} onChange={(e) => update('title', e.target.value)} /></Field>
                    <Field label="教學主題"><select className="input" value={form.topic} onChange={(e) => update('topic', e.target.value)}>{topics.map((t) => <option key={t}>{t}</option>)}</select></Field>
                    <Field label="評核模式"><select className="input" value={form.mode} onChange={(e) => update('mode', e.target.value as AssessmentMode)}>{modes.map((m) => <option key={m} value={m}>{m}｜{modeDescriptions[m]}</option>)}</select></Field>
                    <Field label="適用對象"><select className="input" value={form.audience} onChange={(e) => update('audience', e.target.value as BuilderForm['audience'])}>{['UGY', 'PGY', 'R1', 'R2', '新進人員', '跨專業團隊'].map((x) => <option key={x}>{x}</option>)}</select></Field>
                    <Field label="時間"><select className="input" value={form.duration} onChange={(e) => update('duration', e.target.value as BuilderForm['duration'])}>{['5分鐘', '8-10分鐘', '10-15分鐘', '15-20分鐘'].map((x) => <option key={x}>{x}</option>)}</select></Field>
                    <Field label="難度"><select className="input" value={form.difficulty} onChange={(e) => update('difficulty', e.target.value as BuilderForm['difficulty'])}>{['基礎', '中等', '進階', '高階'].map((x) => <option key={x}>{x}</option>)}</select></Field>
                  </Grid>
                </Block>

                <Block title="Step 2｜情境與角色設定">
                  <Grid>
                    <Field label="學員角色"><input className="input" value={form.learnerRole} onChange={(e) => update('learnerRole', e.target.value)} /></Field>
                    <Field label="互動角色"><select className="input" value={form.interactiveRole} onChange={(e) => update('interactiveRole', e.target.value)}>{['病人', '病人家屬', '主要照顧者', '護理師', '醫師', '治療師', '教師'].map((x) => <option key={x}>{x}</option>)}</select></Field>
                  </Grid>
                  <Field label="情境描述"><textarea className="input min-h-[90px]" value={form.setting} onChange={(e) => update('setting', e.target.value)} /></Field>
                  <Field label="互動角色Persona"><textarea className="input min-h-[90px]" value={form.persona} onChange={(e) => update('persona', e.target.value)} /></Field>
                </Block>

                <Block title="Step 3｜任務與評核設定">
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-2 mb-4">
                    {taskOptions.map((task) => (
                      <button type="button" key={task} onClick={() => toggleTask(task)} className={`rounded-xl border px-3 py-2 text-sm font-bold ${form.taskFocus.includes(task) ? 'bg-blush border-blush' : 'bg-white'}`}>{task}</button>
                    ))}
                  </div>
                  <Grid>
                    <Field label="評核項目數量"><input className="input" type="number" min={5} max={40} value={form.evaluationCount} onChange={(e) => update('evaluationCount', Number(e.target.value))} /></Field>
                    <Field label="模式說明"><input className="input" readOnly value={modeDescriptions[form.mode]} /></Field>
                  </Grid>
                  <Field label="額外要求"><textarea className="input min-h-[90px]" value={form.extraRequirements} onChange={(e) => update('extraRequirements', e.target.value)} /></Field>
                </Block>

                <div className="flex gap-3 justify-end">
                  <button className="btn-secondary" onClick={() => { const p = buildAssessmentPrompt(form); setPrompt(p); setTab('prompt'); }}>只產生Prompt</button>
                  <button className="btn-primary" onClick={generate} disabled={loading}>{loading ? '生成中...' : '一鍵生成完整教案'}</button>
                </div>
              </section>

              <aside className="space-y-6">
                <section className="card p-6">
                  <h2 className="font-black text-lg mb-3">輸出內容</h2>
                  <ul className="space-y-2 text-sm text-gray-700">
                    {['Station資訊', 'Candidate Instructions', 'Examiner Instructions', 'Scenario', 'Case Background', 'History', 'Assessment', 'Persona', 'Knowledge Base', 'Dialogue Rules', 'Example Conversation', 'Evaluation Checklist', 'Global Rating', 'AI Feedback', 'ILP建議'].map((x) => <li key={x}>✅ {x}</li>)}
                  </ul>
                </section>
                <section className="card p-6">
                  <h2 className="font-black text-lg mb-3">已儲存</h2>
                  {saved.length === 0 ? <p className="text-sm text-gray-500">尚無本機儲存紀錄</p> : saved.map((s) => <div className="text-xs py-1" key={s}>{s}</div>)}
                </section>
              </aside>
            </div>
          )}

          {tab === 'preview' && (
            <section className="card p-6">
              <div className="flex gap-3 justify-end mb-4">
                <button className="btn-secondary" onClick={() => copyText(content)}>複製教案</button>
                <button className="btn-secondary" onClick={() => download('clinical-assessment-lesson.md', content)}>下載Markdown</button>
                <button className="btn-secondary" onClick={() => download('clinical-assessment-data.json', JSON.stringify({ form, content, prompt }, null, 2), 'application/json')}>下載JSON</button>
              </div>
              <textarea className="input min-h-[720px] font-mono text-sm whitespace-pre-wrap" value={content} onChange={(e) => setContent(e.target.value)} placeholder="按下 AI生成 後，完整教案會出現在這裡。" />
            </section>
          )}

          {tab === 'prompt' && (
            <section className="card p-6">
              <div className="flex gap-3 justify-end mb-4">
                <button className="btn-secondary" onClick={() => copyText(prompt)}>複製Prompt</button>
                <button className="btn-secondary" onClick={() => download('assessment-master-prompt.txt', prompt)}>下載Prompt</button>
              </div>
              <textarea className="input min-h-[720px] font-mono text-sm" value={prompt} onChange={(e) => setPrompt(e.target.value)} placeholder="按下只產生Prompt或AI生成後，Prompt會出現在這裡。" />
            </section>
          )}
        </section>
      </div>
    </main>
  );
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return <section className="border-b border-gray-100 pb-5"><h2 className="font-black text-xl mb-4">{title}</h2>{children}</section>;
}

function Grid({ children }: { children: React.ReactNode }) {
  return <div className="grid grid-cols-1 md:grid-cols-2 gap-4">{children}</div>;
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="block mb-4"><div className="text-sm font-bold mb-2">{label}</div>{children}</label>;
}

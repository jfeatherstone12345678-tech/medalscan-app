
import React, { useRef, useState } from 'react'
import { ScanLine, UploadCloud, ImageIcon, Info, Loader2, Database, ExternalLink, Shield } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:8000'

export default function App() {
  const [file, setFile] = useState(null)
  const [imgUrl, setImgUrl] = useState(null)
  const [analysis, setAnalysis] = useState(null)
  const [candidates, setCandidates] = useState([])
  const [loading, setLoading] = useState(false)
  const fileInputRef = useRef(null)

  const reset = () => {
    setFile(null); setImgUrl(null); setAnalysis(null); setCandidates([])
  }

  async function analyze() {
    if (!file) return
    setLoading(true)
    try {
      const fd = new FormData()
      fd.append('image', file)
      const r = await fetch(`${API_BASE}/analyze`, { method: 'POST', body: fd })
      const data = await r.json()
      setAnalysis(data)

      const m = await fetch(`${API_BASE}/match`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ medalType: data.medalType, ocr: data.ocr })
      })
      const match = await m.json()
      setCandidates(match.candidates || [])
    } catch (e) {
      console.error(e)
      alert('Error contacting API. Is the backend running on port 8000?')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 text-slate-900">
      <header className="sticky top-0 z-10 bg-white/70 backdrop-blur border-b">
        <div className="mx-auto max-w-5xl px-4 py-3 flex items-center gap-3">
          <Shield className="h-6 w-6" />
          <h1 className="text-xl font-semibold tracking-tight">MedalScan</h1>
          <span className="ml-2 text-xs text-slate-500">Demo MVP</span>
        </div>
      </header>

      <main className="mx-auto max-w-5xl p-4 grid md:grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl border shadow-sm p-4">
          <h2 className="font-semibold mb-1">Scan a military medal</h2>
          <p className="text-sm text-slate-600 mb-3">Upload a photo. We’ll identify the medal and search demo records.</p>

          <div onClick={()=>fileInputRef.current?.click()}
               className="border-2 border-dashed rounded-2xl p-6 text-center bg-slate-50 hover:bg-slate-100 cursor-pointer">
            {imgUrl ? (
              <img src={imgUrl} alt="preview" className="mx-auto max-h-64 rounded-xl object-contain" />
            ) : (
              <div className="flex flex-col items-center gap-2 text-slate-500">
                <UploadCloud className="h-10 w-10" />
                <div className="text-sm">Drag & drop or click to upload</div>
                <div className="text-xs">JPG/PNG up to ~10MB</div>
              </div>
            )}
            <input ref={fileInputRef} type="file" accept="image/*" className="hidden"
                   onChange={(e)=>{ const f = e.target.files?.[0]; if (f) { setFile(f); setImgUrl(URL.createObjectURL(f)); } }} />
          </div>

          <div className="flex gap-2 mt-3">
            <button onClick={analyze} disabled={!file || loading}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 text-white disabled:opacity-50">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ScanLine className="h-4 w-4" />}
              {loading ? 'Analyzing...' : 'Analyze photo'}
            </button>
            <button onClick={reset} disabled={loading}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border">
              <ImageIcon className="h-4 w-4" /> Reset
            </button>
          </div>

          {analysis && (
            <AnimatePresence>
              <motion.div initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} exit={{opacity:0,y:8}}
                          className="mt-4 p-3 rounded-xl border bg-white">
                <div className="flex items-center gap-2 text-slate-800">
                  <Info className="h-4 w-4" />
                  <strong>Preliminary identification</strong>
                </div>
                <div className="text-sm mt-2">
                  {analysis.medalType ? (
                    <div>
                      Medal type: <b>{analysis.medalType}</b>
                      <span className="ml-2 text-xs text-slate-500">conf ~{Math.round(analysis.confidence*100)}%</span>
                    </div>
                  ) : <span>Couldn’t confidently identify the medal.</span>}
                  {analysis.ocr && <div className="text-xs text-slate-600 mt-1">OCR (raw): <em>{analysis.ocr}</em></div>}
                </div>
              </motion.div>
            </AnimatePresence>
          )}
        </div>

        <div className="space-y-4">
          <div className="bg-white rounded-2xl border shadow-sm p-4">
            <h3 className="font-semibold mb-2">Matches</h3>
            {candidates.length === 0 ? (
              <div className="text-sm text-slate-600">No exact matches yet. Try clearer photos or filenames containing the name for the demo.</div>
            ) : (
              <div className="space-y-3">
                {candidates.map((c)=> (
                  <div key={c.record.id} className="p-3 rounded-xl border hover:shadow transition">
                    <div className="text-base font-medium">{c.record.recipient}</div>
                    <div className="text-sm text-slate-600">{c.record.medal} · {c.record.conflict} · {c.record.country}</div>
                    {c.record.unit && <div className="text-sm mt-1"><span className="font-medium">Unit:</span> {c.record.unit}</div>}
                    {c.record.serviceNumber && <div className="text-sm"><span className="font-medium">Service #:</span> {c.record.serviceNumber}</div>}
                    {c.record.dateAwarded && <div className="text-sm"><span className="font-medium">Date Awarded:</span> {c.record.dateAwarded}</div>}
                    {c.record.citation && <div className="text-sm mt-2 p-2 rounded-lg bg-slate-50 border"><span className="font-medium">Citation:</span> <span className="block mt-1">{c.record.citation}</span></div>}
                    {c.record.sources && (
                      <div className="text-xs text-slate-500 flex items-center gap-2 mt-2">
                        <Database className="h-3 w-3" /> Sources:
                        {c.record.sources.map((s,i)=>(
                          <a key={i} href={s.url} target="_blank" rel="noreferrer" className="underline inline-flex items-center gap-1">
                            {s.name}<ExternalLink className="h-3 w-3" />
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white rounded-2xl border shadow-sm p-4">
            <h3 className="font-semibold mb-1">Config</h3>
            <p className="text-sm text-slate-600 mb-2">Set <code>VITE_API_BASE</code> in a <code>.env</code> file to point at your backend. Defaults to <code>http://localhost:8000</code>.</p>
            <pre className="text-xs bg-slate-100 p-2 rounded">VITE_API_BASE=http://localhost:8000</pre>
          </div>
        </div>
      </main>

      <footer className="mx-auto max-w-5xl p-4 text-xs text-slate-500">
        © {new Date().getFullYear()} MedalScan — Demo UI. No affiliation with any government archive.
      </footer>
    </div>
  )
}

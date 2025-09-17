import React, { useState, useRef, useEffect } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faPlay,
  faUpload,
  faMicrophone,
  faDownload,
  faCog,
  faRobot,
  faWaveSquare,
  faMusic,
  faSpinner,
  faShare,
  faLeaf,
  faTheaterMasks,
  faWater,
  faGem
} from "@fortawesome/free-solid-svg-icons";

const Inference = () => {
  // Direct Gradio server URL (RVC WebUI), proxied via Vite to avoid CORS: vite.config.js proxies /rvc -> http://0.0.0.0:7865
  const GRADIO_URL = (import.meta.env.VITE_RVC_URL && String(import.meta.env.VITE_RVC_URL)) || '/rvc';

  const [isProcessing, setIsProcessing] = useState(false);
  const [processingProgress, setProcessingProgress] = useState(0);

  // Model/indices loaded from remote via our client backend
  const [models, setModels] = useState([]);
  const [indices, setIndices] = useState([]);
  const [selectedModel, setSelectedModel] = useState("");
  const [selectedIndex, setSelectedIndex] = useState("");
  const [selectedTone, setSelectedTone] = useState("");

  // Tone options for voice conversion
  const toneOptions = [
    "calm",
    "aggressive", 
    "assertive",
    "friendly",
    "professional",
    "casual",
    "energetic",
    "soothing",
    "confident",
    "playful",
    "serious",
    "warm"
  ];

  // Parameters matching server.py
  const [speakerId, setSpeakerId] = useState(0);
  const [transpose, setTranspose] = useState(0);
  const [pitchAlgo, setPitchAlgo] = useState("pm");
  const [searchRatio, setSearchRatio] = useState(0.0);
  const [medianFilter, setMedianFilter] = useState(0);
  const [resampleRate, setResampleRate] = useState(0);
  const [volumeScale, setVolumeScale] = useState(0.0);
  const [protectVoiceless, setProtectVoiceless] = useState(0.0);
  const [protect1, setProtect1] = useState(0.0);
  const [protect2, setProtect2] = useState(0.0);
  const [featureIndexPath, setFeatureIndexPath] = useState("");

  // Files
  const [audioFile, setAudioFile] = useState(null);
  const [audioFileName, setAudioFileName] = useState("");
  const [f0File, setF0File] = useState(null);

  // Outputs
  const [outputInfo, setOutputInfo] = useState("");
  const [downloadUrl, setDownloadUrl] = useState(""); // local saved path under /gen_audio/...
  const [uploadedPreviewUrl, setUploadedPreviewUrl] = useState("");
  const [inferredPreviewUrl, setInferredPreviewUrl] = useState(""); // fallback blob URL before saving

  const fileInputRef = useRef(null);
  const f0InputRef = useRef(null);

  const handleFileUpload = () => {
    fileInputRef.current?.click();
  };

  const handleF0Upload = () => {
    f0InputRef.current?.click();
  };

  // Progress simulation for UX while awaiting backend
  useEffect(() => {
    let interval;
    if (isProcessing) {
      interval = setInterval(() => {
        setProcessingProgress((prev) => (prev >= 94 ? 94 : prev + 3));
      }, 400);
    } else {
      setProcessingProgress(0);
    }
    return () => clearInterval(interval);
  }, [isProcessing]);

  // --- Direct Gradio calls ---
  const [apiMap, setApiMap] = useState(null); // { '/infer_refresh': fn_index, ... }
  const [queueEnabled, setQueueEnabled] = useState(false);

  const randomHash = () => Math.random().toString(36).slice(2) + Date.now().toString(36);

  const ensureConfig = async () => {
    if (apiMap) return apiMap;
    const res = await fetch(`${GRADIO_URL}/config`);
    if (!res.ok) throw new Error(`config ${res.status}`);
    const cfg = await res.json();
    const map = {};
    (cfg?.dependencies || []).forEach((d, i) => {
      // Some gradio uses names with or without leading '/'
      const n = d?.api_name;
      if (n && typeof n === 'string') {
        const key = n.startsWith('/') ? n : `/${n}`;
        map[key] = i;
      }
    });
    setApiMap(map);
    setQueueEnabled(!!cfg?.enable_queue);
    return map;
  };

  const predictNamed = async (apiName, data) => {
    const clean = apiName.replace(/^\//,'');
    const body = { data, session_hash: randomHash() };
    const res = await fetch(`${GRADIO_URL}/api/predict/${clean}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    if (!res.ok) throw new Error(`named ${clean} ${res.status}`);
    return res.json();
  };

  const predictGeneric = async (fnIndex, data) => {
    const body = { data, fn_index: fnIndex, session_hash: randomHash() };
    const res = await fetch(`${GRADIO_URL}/api/predict/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    if (!res.ok) throw new Error(`predict ${res.status}`);
    return res.json();
  };

  const predict = async (apiName, data) => {
    const map = await ensureConfig();
    try {
      return await predictNamed(apiName, data);
    } catch (e) {
      const key = apiName.startsWith('/') ? apiName : `/${apiName}`;
      if (map && map[key] !== undefined) {
        return await predictGeneric(map[key], data);
      }
      throw e;
    }
  };

  const uploadOne = async (file) => {
    const fd = new FormData();
    fd.append('files', file, file.name);
    const res = await fetch(`${GRADIO_URL}/upload`, { method: 'POST', body: fd });
    if (!res.ok) throw new Error(`upload ${res.status}`);
    const j = await res.json();
    let token = null;
    if (Array.isArray(j)) {
      const first = j[0];
      if (typeof first === 'string') token = first;
      else if (first && typeof first.name === 'string') return { ...first, is_file: true };
    } else if (j && Array.isArray(j.files)) {
      const first = j.files[0];
      if (typeof first === 'string') token = first;
      else if (first && typeof first.name === 'string') return { ...first, is_file: true };
    } else if (typeof j === 'string') {
      token = j;
    }
    if (!token) throw new Error('upload: unexpected response');
    return { is_file: true, name: token, orig_name: file.name, data: null };
  };


  const extractAudioUrlFromPredict = (out) => {
    const seen = new Set();
    const findAudioUrl = (node) => {
      if (!node || seen.has(node)) return '';
      seen.add(node);
      if (typeof node === 'string') {
        if (/\/file=/.test(node) || /(\.wav|\.mp3|\.flac)(\?|$)/i.test(node)) return node;
        return '';
      }
      if (Array.isArray(node)) {
        for (const it of node) {
          const r = findAudioUrl(it);
          if (r) return r;
        }
        return '';
      }
      if (typeof node === 'object') {
        if (node.is_file && typeof node.name === 'string') return node.name;
        // Some gradio versions put path under url or value
        if (typeof node.url === 'string') return node.url;
        if (typeof node.value === 'string') {
          const r = findAudioUrl(node.value);
          if (r) return r;
        }
        for (const k of Object.keys(node)) {
          const r = findAudioUrl(node[k]);
          if (r) return r;
        }
      }
      return '';
    };
    const data = out && out.data !== undefined ? out.data : out;
    return findAudioUrl(data);
  };

  // Ensure any server-side path/token becomes a fetchable URL via our /rvc proxy
  const toPreviewUrl = (urlOrPath) => {
    if (!urlOrPath) return '';
    if (/^https?:\/\//i.test(urlOrPath)) return urlOrPath;
    let p = String(urlOrPath);
    // Strip accidental duplicate base
    if (p.startsWith('/rvc/')) p = p.replace(/^\/rvc/, '');
    // If it's a raw filesystem path from Gradio, use /file= route
    if (p.startsWith('/file=')) {
      return `${GRADIO_URL}${p.startsWith('/') ? '' : '/'}${p}`;
    }
    if (p.startsWith('/tmp/') || p.startsWith('/content/')) {
      return `${GRADIO_URL}/file=${p}`;
    }
    // Otherwise treat as a Gradio-relative path
    return `${GRADIO_URL}${p.startsWith('/') ? '' : '/'}${p}`;
  };

  // Prefer streaming directly from the local filesystem path via dev server when possible
  const toLocalServePreview = (urlOrPath) => {
    try {
      let p = String(urlOrPath || '');
      if (!p) return '';
      if (/^https?:\/\//i.test(p)) {
        const u = new URL(p);
        p = u.pathname;
      }
      if (p.startsWith('/rvc/')) p = p.replace(/^\/rvc/, '');
      if (p.startsWith('/file=')) p = p.replace(/^\/file=/, '');
      if (p.startsWith('/tmp/') || p.startsWith('/content/')) {
        return `/api/serve-tmp-file?path=${encodeURIComponent(p)}`;
      }
    } catch {}
    return String(urlOrPath || '');
  };

  const openOutputDirectory = async (urlOrPath) => {
    try {
      await fetch('/api/open-dir', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: urlOrPath })
      });
    } catch {}
  };

  // Try to turn an upload token into a server-side absolute path for Textbox inputs
  const deriveServerPathFromUpload = (fileObj) => {
    if (!fileObj) return '';
    // Prefer explicit path if present
    const cand = (fileObj.path || fileObj.name || fileObj.url || '');
    if (typeof cand !== 'string') return '';
    if (cand.startsWith('/file=')) {
      // Common gradio format: /file=/tmp/gradio/<hash>/<name>
      const p = cand.replace(/^\/file=/, '');
      return p;
    }
    return cand; // could already be /tmp/gradio/...
  };

  // Parse helpers mirroring server.py
  const parseRefresh = (payload) => {
    const modelsSet = new Set();
    const indicesSet = new Set();
    const seq = Array.isArray(payload?.data) ? payload.data : [];
    const scan = (entry) => {
      if (!entry) return;
      if (typeof entry === 'string') {
        entry.split(',').map(p=>p.trim()).filter(Boolean).forEach((part)=>{
          if (part.includes('.pth')) modelsSet.add(part);
          if (part.includes('.index') || part.includes('assets/indices') || part.startsWith('logs/')) indicesSet.add(part);
        });
      } else if (Array.isArray(entry)) {
        entry.forEach(scan);
      } else if (typeof entry === 'object') {
        const choices = entry.choices;
        if (Array.isArray(choices)) {
          choices.forEach((c)=>{
            if (Array.isArray(c)) {
              const val = Array.isArray(c[0]) ? (c[0][0]) : c[0];
              if (typeof val === 'string') {
                if (val.includes('.pth')) modelsSet.add(val);
                if (val.includes('.index') || val.includes('assets/indices') || val.startsWith('logs/')) indicesSet.add(val);
              }
            }
          });
        }
      }
    };
    seq.forEach(scan);
    return { models: Array.from(modelsSet), indices: Array.from(indicesSet) };
  };

  const refreshModels = async () => {
    try {
      const out = await predict('/infer_refresh', []);
      const parsed = parseRefresh(out);
      setModels(parsed.models);
      setIndices(parsed.indices);
      setSelectedModel(parsed.models[0] || '');
      setSelectedIndex(parsed.indices[0] || '');
      setOutputInfo(`Loaded ${parsed.models.length} model(s), ${parsed.indices.length} index file(s).`);
    } catch (e) {
      setOutputInfo(`Refresh error: ${e}`);
    }
  };

  const loadModel = async () => {
    if (!selectedModel) { setOutputInfo('No model selected'); return; }
    try {
      setIsProcessing(true);
      const out = await predict('/infer_change_voice', [selectedModel, protect1, protect2]);
      const data = Array.isArray(out?.data) ? out.data : [];
      // Parse like server.py
      let spk = null, idx = null;
      data.forEach((item)=>{
        if (typeof item === 'number' && spk === null) spk = Math.floor(item);
        if (typeof item === 'string' && (item.includes('.index') || item.includes('assets/indices') || item.startsWith('logs/'))) idx = item;
      });
      if (spk !== null) setSpeakerId(spk);
      if (idx) setSelectedIndex(idx);
      setOutputInfo(`Load response: ${JSON.stringify(data)}`);
    } catch (e) {
      setOutputInfo(`Load error: ${e}`);
    } finally {
      setIsProcessing(false);
    }
  };

  const runInference = async () => {
    if (!selectedModel) { setOutputInfo('No model selected'); return; }
    if (!audioFile) { setOutputInfo('No audio file chosen'); return; }
    try {
      setIsProcessing(true);
  setDownloadUrl('');
  setOutputInfo('');
  setInferredPreviewUrl('');

      // First, call change voice to set model on remote
  try { await predict('/infer_change_voice', [selectedModel, protectVoiceless, protectVoiceless]); } catch {}

      // Try single-file convert first to obtain audio URL
      // Preferred: upload to RVC /upload and pass returned server-side paths to /infer_convert
  const upAudio = await uploadOne(audioFile);
      let upF0 = null;
      if (f0File) upF0 = await uploadOne(f0File);
      else upF0 = await uploadOne(new File([new Blob(["0,0\n"])], 'f0.csv', { type: 'text/csv' }));
  const audioPathForTextbox = deriveServerPathFromUpload(upAudio);

      // Build two variants: path (Textbox expects string) and file-object (less common)
      const singlePathVariant = [
        Number(speakerId),
  String(audioPathForTextbox || ''),  // Textbox expects server-side path like /tmp/gradio/.../audio.wav
        Number(transpose),
        upF0,                               // File input expects file object (from /upload)
        String(pitchAlgo),
        null,
        String((featureIndexPath || selectedIndex || "")),
        Number(searchRatio),
        Number(medianFilter),
        Number(resampleRate),
        Number(volumeScale),
        Number(protectVoiceless),
      ];

      let out = null;
      let gotAudioUrl = '';
      try {
  // Try path variant (Textbox path + File f0)
  // Optional debug could be added here if needed.
  out = await predict('/infer_convert', singlePathVariant);
  gotAudioUrl = extractAudioUrlFromPredict(out);
  // If no URL, we'll fall back to batch below.
      } catch (e) {
  setOutputInfo(`Inference error: ${e}`);
        // Then continue to batch fallback
      }

  if (gotAudioUrl) {
        const absoluteUrl = toPreviewUrl(gotAudioUrl);
        const localPreview = toLocalServePreview(absoluteUrl);
  // show quick preview from remote (no local save)
        setInferredPreviewUrl(localPreview || absoluteUrl);
  setDownloadUrl('');
  // Optionally open the directory containing the output (best-effort; local dev only)
  openOutputDirectory(absoluteUrl);
      } else {
        // Fallback: batch convert (no direct audio URL)
        const batchData = [
          Number(speakerId),
          "",                         // no folder path (uploads used)
          "/tmp/rvc_client_outputs",  // output dir on remote
          [upAudio],                   // uploaded file list (File object)
          Number(transpose),
          String(pitchAlgo),
          null,                        // feature index path textbox
          String((featureIndexPath || selectedIndex || "")), // dropdown index choice or override path
          Number(searchRatio),
          Number(medianFilter),
          Number(resampleRate),
          Number(volumeScale),
          Number(protectVoiceless),
          "wav",
        ];
        out = await predict('/infer_convert_batch', batchData);
        // Try to extract audio URL even from batch response
        const maybeAudio = extractAudioUrlFromPredict(out);
        if (maybeAudio) {
          const absoluteUrl = toPreviewUrl(maybeAudio);
          const localPreview = toLocalServePreview(absoluteUrl);
          setInferredPreviewUrl(localPreview || absoluteUrl);
          setDownloadUrl('');
          openOutputDirectory(absoluteUrl);
        }
        const d = Array.isArray(out?.data) ? out.data : [];
        const info = d?.[0] ?? '';
        if (info) setOutputInfo(typeof info === 'string' ? info : JSON.stringify(d));
      }
    } catch (e) {
      setOutputInfo(`Inference error: ${e}`);
    } finally {
      setIsProcessing(false);
      setProcessingProgress(100);
      setTimeout(() => setProcessingProgress(0), 1500);
    }
  };

  return (
    <div className="grid grid-cols-12 gap-6 h-full">
      
      {/* Left Column - Model Selection & Input */}
      <div className="col-span-12 lg:col-span-4 space-y-6">
        
        {/* Model Selection */}
        <div className="bg-gray-800/50 backdrop-blur-xl rounded-2xl p-6 border border-gray-700/50">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-purple-500/20 rounded-lg">
              <FontAwesomeIcon icon={faRobot} className="text-lg text-purple-400" />
            </div>
            <h3 className="text-lg font-semibold text-white">Model Selection</h3>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-300">Select Voice Model (.pth)</label>
              <div className="flex gap-2">
                <select
                  value={selectedModel}
                  onChange={(e) => setSelectedModel(e.target.value)}
                  className="flex-1 px-3 py-2 bg-gray-700/50 border border-gray-600/50 rounded-lg text-white focus:outline-none focus:border-purple-400 focus:ring-1 focus:ring-purple-400/20 transition-all"
                >
                  <option value="">Choose a model...</option>
                  {models.map((m) => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
                <button onClick={refreshModels} className="px-3 py-2 bg-gray-700/50 border border-gray-600/50 rounded-lg text-white hover:border-purple-400 transition-all">Refresh</button>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-300">Index (auto-detected)</label>
              <select
                value={selectedIndex}
                onChange={(e) => setSelectedIndex(e.target.value)}
                className="w-full px-3 py-2 bg-gray-700/50 border border-gray-600/50 rounded-lg text-white focus:outline-none focus:border-purple-400 focus:ring-1 focus:ring-purple-400/20 transition-all"
              >
                <option value="">None</option>
                {indices.map((i) => (
                  <option key={i} value={i}>{i}</option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-300">Tone Selection</label>
              <select
                value={selectedTone}
                onChange={(e) => setSelectedTone(e.target.value)}
                className="w-full px-3 py-2 bg-gray-700/50 border border-gray-600/50 rounded-lg text-white focus:outline-none focus:border-purple-400 focus:ring-1 focus:ring-purple-400/20 transition-all"
              >
                <option value="">Choose a tone...</option>
                {toneOptions.map((tone) => (
                  <option key={tone} value={tone}>
                    {tone.charAt(0).toUpperCase() + tone.slice(1)}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-300">Protect (slider 1)</label>
                <input type="range" min="0" max="0.5" step="0.01" value={protect1} onChange={(e)=>setProtect1(parseFloat(e.target.value))} className="w-full" />
                <div className="text-xs text-gray-400">{protect1.toFixed(2)}</div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-300">Protect (slider 2)</label>
                <input type="range" min="0" max="0.5" step="0.01" value={protect2} onChange={(e)=>setProtect2(parseFloat(e.target.value))} className="w-full" />
                <div className="text-xs text-gray-400">{protect2.toFixed(2)}</div>
              </div>
            </div>
            <button onClick={loadModel} className="w-full px-3 py-2 bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 rounded-lg border border-purple-500/50 transition-all">Load model (change voice)</button>

            {/* Info box */}
            {outputInfo && (
              <div className="bg-gray-700/30 rounded-lg p-3 text-xs text-gray-300 whitespace-pre-wrap">{outputInfo}</div>
            )}
          </div>
        </div>

        {/* Audio Input */}
        <div className="bg-gray-800/50 backdrop-blur-xl rounded-2xl p-6 border border-gray-700/50">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-cyan-500/20 rounded-lg">
              <FontAwesomeIcon icon={faMicrophone} className="text-lg text-cyan-400" />
            </div>
            <h3 className="text-lg font-semibold text-white">Audio Input</h3>
          </div>

          <div className="space-y-4">
            {/* Upload Area */}
            <div
              onClick={handleFileUpload}
              className="border-2 border-dashed border-gray-600/50 rounded-lg p-6 text-center hover:border-gray-500/50 transition-all cursor-pointer bg-gray-700/20"
            >
              <FontAwesomeIcon icon={faUpload} className="text-2xl text-gray-400 mb-3" />
              <p className="text-gray-300 mb-2">Drop audio file here</p>
              <p className="text-sm text-gray-400">WAV, MP3, FLAC supported</p>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="audio/*"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) {
                  setAudioFile(f);
                  setAudioFileName(f.name);
                  try { if (uploadedPreviewUrl) URL.revokeObjectURL(uploadedPreviewUrl); } catch {}
                  const url = URL.createObjectURL(f);
                  setUploadedPreviewUrl(url);
                }
              }}
            />

            {/* OR Divider */}
            <div className="flex items-center gap-3">
              <div className="flex-1 h-px bg-gray-600/50"></div>
              <span className="text-sm text-gray-400">OR</span>
              <div className="flex-1 h-px bg-gray-600/50"></div>
            </div>

            {/* Optional F0 upload */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-300">F0 curve file (optional)</label>
              <div className="flex gap-2">
                <button onClick={handleF0Upload} className="px-3 py-2 bg-gray-700/50 border border-gray-600/50 rounded-lg text-white hover:border-cyan-400 transition-all">Select file</button>
                <span className="text-sm text-gray-400 self-center truncate">{f0File ? f0File.name : "No file chosen"}</span>
              </div>
              <input ref={f0InputRef} type="file" accept="text/*" className="hidden" onChange={(e)=>setF0File(e.target.files?.[0] || null)} />
            </div>

            {/* Audio Preview */}
            {audioFile && (
              <div className="bg-gray-700/30 rounded-lg p-4">
                <div className="flex items-center gap-3 mb-3">
                  <FontAwesomeIcon icon={faMusic} className="text-cyan-400" />
                  <span className="text-white text-sm font-medium">{audioFileName}</span>
                </div>
                <audio className="w-full" src={uploadedPreviewUrl} controls preload="metadata" />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Center Column - Inference Controls */}
      <div className="col-span-12 lg:col-span-4 space-y-6">
        
        {/* Inference Parameters */}
        <div className="bg-gray-800/50 backdrop-blur-xl rounded-2xl p-6 border border-gray-700/50">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-orange-500/20 rounded-lg">
              <FontAwesomeIcon icon={faCog} className="text-lg text-orange-400" />
            </div>
            <h3 className="text-lg font-semibold text-white">Parameters</h3>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-300">Speaker/Singer ID</label>
              <input type="range" min="0" max="2333" step="1" value={speakerId} onChange={(e)=>setSpeakerId(parseInt(e.target.value))} className="w-full" />
              <div className="text-xs text-gray-400">{speakerId}</div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-300">Transpose (semitones)</label>
              <input type="range" min="-12" max="12" step="1" value={transpose} onChange={(e)=>setTranspose(parseInt(e.target.value))} className="w-full" />
              <div className="flex justify-between text-xs text-gray-400"><span>-12</span><span>{transpose}</span><span>+12</span></div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-300">Pitch extraction algorithm</label>
              <div className="flex gap-3">
                {['pm','harvest','crepe','rmvpe'].map(opt => (
                  <label key={opt} className={`px-3 py-1 rounded-lg border ${pitchAlgo===opt?'border-orange-400 text-orange-300 bg-orange-500/10':'border-gray-600/50 text-gray-300 bg-gray-700/30'}`}>
                    <input type="radio" name="pitch_algo" value={opt} checked={pitchAlgo===opt} onChange={()=>setPitchAlgo(opt)} className="mr-2" />{opt}
                  </label>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-300">Search feature ratio (accent strength)</label>
              <input type="range" min="0" max="1" step="0.01" value={searchRatio} onChange={(e)=>setSearchRatio(parseFloat(e.target.value))} className="w-full" />
              <div className="text-xs text-gray-400">{searchRatio.toFixed(2)}</div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-300">Median filter radius</label>
              <input type="range" min="0" max="7" step="1" value={medianFilter} onChange={(e)=>setMedianFilter(parseInt(e.target.value))} className="w-full" />
              <div className="text-xs text-gray-400">{medianFilter}</div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-300">Resample output rate (Hz, 0 disables)</label>
                <input type="number" min="0" max="48000" value={resampleRate} onChange={(e)=>setResampleRate(parseInt(e.target.value)||0)} className="w-full px-3 py-2 bg-gray-700/50 border border-gray-600/50 rounded-lg text-white focus:outline-none focus:border-orange-400"/>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-300">Volume envelope scaling</label>
                <input type="number" step="0.01" min="0" max="1" value={volumeScale} onChange={(e)=>setVolumeScale(parseFloat(e.target.value)||0)} className="w-full px-3 py-2 bg-gray-700/50 border border-gray-600/50 rounded-lg text-white focus:outline-none focus:border-orange-400"/>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-300">Protect voiceless consonants</label>
              <input type="range" min="0" max="0.5" step="0.01" value={protectVoiceless} onChange={(e)=>setProtectVoiceless(parseFloat(e.target.value))} className="w-full" />
              <div className="text-xs text-gray-400">{protectVoiceless.toFixed(2)}</div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-300">Feature index file path (override)</label>
              <input type="text" value={featureIndexPath} onChange={(e)=>setFeatureIndexPath(e.target.value)} placeholder="Leave blank to use selected index" className="w-full px-3 py-2 bg-gray-700/50 border border-gray-600/50 rounded-lg text-white focus:outline-none focus:border-orange-400"/>
            </div>
          </div>
        </div>

        {/* Quick Presets */}
        <div className="bg-gray-800/50 backdrop-blur-xl rounded-2xl p-6 border border-gray-700/50">
          <h3 className="text-lg font-semibold text-white mb-4">Quick Presets</h3>
          <div className="grid grid-cols-2 gap-3">
            {[
              { name: 'Natural', icon: faLeaf, color: 'green' },
              { name: 'Dramatic', icon: faTheaterMasks, color: 'red' },
              { name: 'Smooth', icon: faWater, color: 'blue' },
              { name: 'Crisp', icon: faGem, color: 'cyan' },
            ].map((preset, index) => (
              <button
                key={index}
                className={`flex items-center gap-2 px-3 py-2 bg-${preset.color}-500/20 hover:bg-${preset.color}-500/30 text-${preset.color}-300 rounded-lg transition-all border border-${preset.color}-500/50`}
              >
                <FontAwesomeIcon icon={preset.icon} />
                <span className="text-sm font-medium">{preset.name}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Right Column - Processing & Output */}
      <div className="col-span-12 lg:col-span-4 space-y-6">
        
        {/* Processing Status */}
        <div className="bg-gray-800/50 backdrop-blur-xl rounded-2xl p-6 border border-gray-700/50">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-green-500/20 rounded-lg">
              <FontAwesomeIcon icon={faWaveSquare} className="text-lg text-green-400" />
            </div>
            <h3 className="text-lg font-semibold text-white">Processing</h3>
          </div>

          <div className="space-y-4">
            {/* Generate Button */}
            <button
              onClick={runInference}
              disabled={!selectedModel || !audioFile}
              className={`w-full flex items-center justify-center gap-3 px-4 py-3 rounded-lg font-medium transition-all ${
                !selectedModel || !audioFile
                  ? 'bg-gray-600/30 text-gray-400 cursor-not-allowed'
                  : isProcessing
                  ? 'bg-orange-500/20 hover:bg-orange-500/30 text-orange-300 border border-orange-500/50'
                  : 'bg-green-500/20 hover:bg-green-500/30 text-green-300 border border-green-500/50'
              }`}
            >
              <FontAwesomeIcon icon={isProcessing ? faSpinner : faPlay} className={isProcessing ? 'animate-spin' : ''} />
              {isProcessing ? 'Processing...' : 'Generate Voice'}
            </button>

            {/* Progress Indicator */}
            {isProcessing && (
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-300">Processing Audio</span>
                  <span className="text-gray-300">{Math.round(processingProgress)}%</span>
                </div>
                <div className="w-full bg-gray-700/50 rounded-full h-2">
                  <div 
                    className="h-full bg-gradient-to-r from-green-500 to-cyan-500 rounded-full transition-all duration-500"
                    style={{ width: `${processingProgress}%` }}
                  />
                </div>
              </div>
            )}

            {/* Processing Steps */}
            {isProcessing && (
              <div className="space-y-2">
                {[
                  { step: 'Loading model', completed: processingProgress > 20 },
                  { step: 'Preprocessing audio', completed: processingProgress > 40 },
                  { step: 'Voice conversion', completed: processingProgress > 70 },
                  { step: 'Post-processing', completed: processingProgress > 90 },
                ].map((item, index) => (
                  <div key={index} className="flex items-center gap-3">
                    <div className={`w-2 h-2 rounded-full ${item.completed ? 'bg-green-400' : 'bg-gray-600'}`} />
                    <span className={`text-sm ${item.completed ? 'text-green-300' : 'text-gray-400'}`}>
                      {item.step}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Output */}
        <div className="bg-gray-800/50 backdrop-blur-xl rounded-2xl p-6 border border-gray-700/50">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-blue-500/20 rounded-lg">
              <FontAwesomeIcon icon={faDownload} className="text-lg text-blue-400" />
            </div>
            <h3 className="text-lg font-semibold text-white">Output</h3>
          </div>

          {downloadUrl || inferredPreviewUrl || outputInfo ? (
            <div className="space-y-4">
              <div className="bg-gray-700/30 rounded-lg p-4">
                <div className="flex items-center gap-3 mb-3">
                  <FontAwesomeIcon icon={faMusic} className="text-blue-400" />
                  {downloadUrl ? (
                    <a className="text-white text-sm font-medium truncate" href={downloadUrl} target="_blank" rel="noreferrer">{downloadUrl}</a>
                  ) : (
                    <span className="text-white text-sm font-medium truncate">{inferredPreviewUrl ? 'Remote preview' : 'No audio URL returned'}</span>
                  )}
                </div>
                {(downloadUrl || inferredPreviewUrl) && (
                  <audio
                    key={downloadUrl || inferredPreviewUrl}
                    className="w-full"
                    src={downloadUrl || inferredPreviewUrl}
                    controls
                    preload="metadata"
                  />
                )}
                {outputInfo && (
                  <div className="mt-3 text-xs text-gray-300 whitespace-pre-wrap">{outputInfo}</div>
                )}
              </div>

              <div className="flex gap-3">
                {downloadUrl && (
                  <a href={downloadUrl} download className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-blue-500/20 hover:bg-blue-500/30 text-blue-300 rounded-lg transition-all border border-blue-500/50">
                    <FontAwesomeIcon icon={faDownload} />
                    Download
                  </a>
                )}
                <button className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-green-500/20 hover:bg-green-500/30 text-green-300 rounded-lg transition-all border border-green-500/50">
                  <FontAwesomeIcon icon={faShare} />
                  Share
                </button>
              </div>
            </div>
          ) : (
            <div className="text-center py-8">
              <FontAwesomeIcon icon={faWaveSquare} className="text-4xl text-gray-500 mb-3" />
              <p className="text-gray-400">No output generated yet</p>
              <p className="text-sm text-gray-500">Upload audio and select a model to start</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Inference;

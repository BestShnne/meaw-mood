/* =========================================================
   GROUNDING ACTIVITY  (Section 2 — Activity)
   A sensory-grounding mini-game in two sets, in the same
   hand-drawn paper aesthetic as the rest of Mood Cat.

   ชุดที่ 1 — 3 ด่านประสาทสัมผัส (10 วินาที / ด่าน)
     1) เลือกของที่ "สีเหมือนกัน"  (เห็น)
     2) เลือกของตามเสียง ใกล้/ไกล   (ฟัง)
     3) เลือกของที่ "นุ่มที่สุด"     (สัมผัส)
   ชุดที่ 2 — แตะเมื่อได้ยินเสียงแมว (ฟัง/สมาธิ)

   Self-contained: depends only on React (global), the cat
   face PNGs in assets/, and the shared CSS classes. Exports
   GroundingScreen onto window so the main App can mount it.
   ========================================================= */
const { useState, useEffect, useRef, useMemo, useCallback } = React;

/* ---------------------------------------------------------
   Tiny Web-Audio synth — office-equipment + cat sounds.
   All sounds are generated, no audio files needed. The first
   real "เริ่ม / แตะ" gesture resumes the context.
   --------------------------------------------------------- */
let _gActx = null;
function gActx(){
  if(!_gActx){
    try{ _gActx = new (window.AudioContext || window.webkitAudioContext)(); }
    catch(e){ return null; }
  }
  if(_gActx && _gActx.state === "suspended"){ _gActx.resume(); }
  return _gActx;
}
let _gNoise = null;
function gNoise(ctx){
  if(_gNoise) return _gNoise;
  const len = Math.floor(ctx.sampleRate * 1);
  const b = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = b.getChannelData(0);
  for(let i=0;i<len;i++) d[i] = Math.random()*2 - 1;
  _gNoise = b; return b;
}

function playPhone(gain=1){
  const ctx = gActx(); if(!ctx) return; const t0 = ctx.currentTime;
  [440,480].forEach(freq=>{
    const o = ctx.createOscillator(); o.type="sine"; o.frequency.value=freq;
    const g = ctx.createGain(); g.gain.setValueAtTime(0,t0);
    for(let k=0;k<2;k++){
      const s = t0 + k*0.5;
      g.gain.setValueAtTime(0,s);
      g.gain.linearRampToValueAtTime(0.22*gain, s+0.02);
      g.gain.setValueAtTime(0.22*gain, s+0.36);
      g.gain.linearRampToValueAtTime(0, s+0.4);
    }
    o.connect(g); g.connect(ctx.destination);
    o.start(t0); o.stop(t0+1.0);
  });
}
function playKeyboard(gain=1){
  const ctx = gActx(); if(!ctx) return; const t0 = ctx.currentTime;
  for(let i=0;i<7;i++){
    const t = t0 + i*0.085 + Math.random()*0.025;
    const src = ctx.createBufferSource(); src.buffer = gNoise(ctx);
    const f = ctx.createBiquadFilter(); f.type="highpass"; f.frequency.value=2200;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001,t);
    g.gain.exponentialRampToValueAtTime(0.42*gain, t+0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t+0.05);
    src.connect(f); f.connect(g); g.connect(ctx.destination);
    src.start(t); src.stop(t+0.06);
  }
}
function playPrinter(gain=1){
  const ctx = gActx(); if(!ctx) return; const t = ctx.currentTime;
  const o = ctx.createOscillator(); o.type="sawtooth"; o.frequency.value=118;
  const lfo = ctx.createOscillator(); lfo.type="square"; lfo.frequency.value=12;
  const lg = ctx.createGain(); lg.gain.value=42; lfo.connect(lg); lg.connect(o.frequency);
  const f = ctx.createBiquadFilter(); f.type="lowpass"; f.frequency.value=760;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001,t);
  g.gain.linearRampToValueAtTime(0.16*gain, t+0.06);
  g.gain.setValueAtTime(0.16*gain, t+0.62);
  g.gain.exponentialRampToValueAtTime(0.0001, t+0.8);
  o.connect(f); f.connect(g); g.connect(ctx.destination);
  o.start(t); o.stop(t+0.85); lfo.start(t); lfo.stop(t+0.85);
}
function playClock(gain=1){
  const ctx = gActx(); if(!ctx) return; const t0 = ctx.currentTime;
  [0,0.5].forEach(dt=>{
    const t = t0 + dt;
    const src = ctx.createBufferSource(); src.buffer = gNoise(ctx);
    const f = ctx.createBiquadFilter(); f.type="bandpass"; f.frequency.value=3200; f.Q.value=2.5;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001,t);
    g.gain.exponentialRampToValueAtTime(0.5*gain, t+0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, t+0.04);
    src.connect(f); f.connect(g); g.connect(ctx.destination);
    src.start(t); src.stop(t+0.05);
  });
}
function playMeow(gain=1){
  const ctx = gActx(); if(!ctx) return; const t = ctx.currentTime;
  const o = ctx.createOscillator(); o.type="sawtooth";
  const f = ctx.createBiquadFilter(); f.type="bandpass"; f.Q.value=5; f.frequency.value=1100;
  const g = ctx.createGain();
  o.frequency.setValueAtTime(500,t);
  o.frequency.exponentialRampToValueAtTime(800, t+0.15);
  o.frequency.exponentialRampToValueAtTime(640, t+0.34);
  o.frequency.exponentialRampToValueAtTime(440, t+0.6);
  f.frequency.setValueAtTime(900,t);
  f.frequency.linearRampToValueAtTime(1600, t+0.2);
  f.frequency.linearRampToValueAtTime(820, t+0.6);
  g.gain.setValueAtTime(0.0001,t);
  g.gain.exponentialRampToValueAtTime(0.5*gain, t+0.07);
  g.gain.setValueAtTime(0.45*gain, t+0.4);
  g.gain.exponentialRampToValueAtTime(0.0001, t+0.62);
  o.connect(f); f.connect(g); g.connect(ctx.destination);
  o.start(t); o.stop(t+0.65);
}
const GR_SOUNDS = { phone:playPhone, keyboard:playKeyboard, printer:playPrinter, clock:playClock, meow:playMeow };
const GR_SND_LABEL = { phone:"โทรศัพท์", keyboard:"คีย์บอร์ด", printer:"เครื่องพิมพ์", clock:"นาฬิกา", meow:"เสียงแมว" };

/* ---------------------------------------------------------
   Shared bits
   --------------------------------------------------------- */
function GTopBar({ onBack }){
  return (
    <div className="topbar">
      <button className="backbtn" onClick={onBack} aria-label="ย้อนกลับ">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 18l-6-6 6-6"/></svg>
      </button>
      <div className="section-chip sc-2"><span className="dot"/>Activity</div>
    </div>
  );
}
function GDone({ title, sub, onNext }){
  return (
    <React.Fragment>
      <div className="center-col">
        <div className="checkbig">
          <svg viewBox="0 0 24 24" fill="none" stroke="var(--s2)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M5 13l4 4L19 7"/></svg>
        </div>
        <h1 style={{margin:"8px 0 0"}}>{title}</h1>
        <div className="sub" style={{maxWidth:300,textAlign:"center"}}>{sub}</div>
      </div>
      <div className="btnbar">
        <button className="btn s2" onClick={onNext}>เช็คความรู้สึก →</button>
      </div>
    </React.Fragment>
  );
}

/* =========================================================
   SET 1 — three sensory steps, 10s each
   ========================================================= */
const GR_STEP_SEC = 10;

// Step 1 — color match: 5 purple items (different objects, same colour) hidden among others
const GR_COLORS = {
  purple:{ fill:"#D9C4EC", name:"ม่วง" },
  blue:  { fill:"#BDD3EA", name:"ฟ้า" },
  green: { fill:"#CDE3C2", name:"เขียว" },
  orange:{ fill:"#F3D2B0", name:"ส้ม" },
  pink:  { fill:"#FAD4DA", name:"ชมพู" },
  yellow:{ fill:"#FBEFC8", name:"เหลือง" },
};
const GR_S1 = [
  { e:"📎", c:"purple", x:17, y:26, r:-7 },
  { e:"✏️", c:"purple", x:60, y:18, r:8 },
  { e:"📌", c:"purple", x:83, y:50, r:-9 },
  { e:"📐", c:"purple", x:33, y:60, r:6 },
  { e:"✂️", c:"purple", x:72, y:80, r:-5 },
  { e:"🖊️", c:"blue",   x:44, y:38, r:9 },
  { e:"📕", c:"green",  x:85, y:24, r:-7 },
  { e:"📒", c:"orange", x:15, y:52, r:6 },
  { e:"🗂️", c:"pink",   x:55, y:60, r:-8 },
  { e:"🔖", c:"yellow", x:28, y:84, r:7 },
  { e:"📁", c:"blue",   x:90, y:78, r:-6 },
  { e:"🖍️", c:"green",  x:14, y:82, r:5 },
];
const GR_S1_TARGET = "purple";
const GR_S1_COUNT  = GR_S1.filter(o=>o.c===GR_S1_TARGET).length;

// Step 2 — sound proximity: each object at a near/far distance (=size + volume)
const GR_DIST_VOL = { near:1.0, mid:0.5, far:0.22 };
const GR_S2 = [
  { e:"☎️", snd:"phone",    dist:"near", x:27, y:64, size:92 },
  { e:"⌨️", snd:"keyboard", dist:"mid",  x:63, y:52, size:70 },
  { e:"⏰", snd:"clock",    dist:"mid",  x:42, y:30, size:64 },
  { e:"🖨️", snd:"printer",  dist:"far",  x:82, y:28, size:50 },
];

// Step 3 — softness: pick the softest. higher soft = softer.
const GR_S3 = [
  { e:"🧸", soft:5, x:30, y:30, r:-6 },  // softest — the answer
  { e:"🧻", soft:4, x:70, y:24, r:6 },
  { e:"🧽", soft:3, x:80, y:62, r:-8 },
  { e:"✂️", soft:1, x:24, y:62, r:7 },
  { e:"📕", soft:1, x:53, y:46, r:-5 },
  { e:"☕", soft:1, x:50, y:82, r:5 },
  { e:"⌨️", soft:1, x:85, y:84, r:-6 },
  { e:"🔑", soft:0, x:16, y:84, r:8 },
];
const GR_S3_ANSWER = GR_S3.reduce((bi,o,i,a)=> o.soft>a[bi].soft?i:bi, 0);

// Step 1 (new) — look around the real room for objects of a given colour
const GR_FIND_COLORS = [
  {key:"green", name:"เขียว",  fill:"#CDE3C2"},
  {key:"white", name:"ขาว",    fill:"#FFFFFF"},
  {key:"red",   name:"แดง",    fill:"#F2B5B5"},
  {key:"blue",  name:"น้ำเงิน", fill:"#BDD3EA"},
  {key:"yellow",name:"เหลือง",  fill:"#FBEFC8"},
  {key:"orange",name:"ส้ม",     fill:"#F3D2B0"},
  {key:"brown", name:"น้ำตาล",  fill:"#D8B48C"},
  {key:"black", name:"ดำ",      fill:"#3A3A3A"},
];

const GR_STEPS = [
  { kind:"find",  no:1, title:"มองหาสิ่งของรอบตัว", hint:"มองไปรอบๆ แล้วพิมพ์สิ่งที่เห็น 5 อย่าง", sense:"👀 มองรอบตัว" },
  { kind:"sound", no:2, title:"เลือกของจากเสียงที่ได้ยิน", hint:"เสียงดัง = อยู่ใกล้ · เสียงเบา = อยู่ไกล", sense:"👂 ฟังเสียง" },
  { kind:"soft",  no:3, title:"เลือกของที่นุ่มที่สุด", hint:"ชิ้นไหนน่าจะนุ่มที่สุดบนโต๊ะ?", sense:"✋ สัมผัส" },
];

function GroundingSet1({ active, go }){
  const [stepIdx, setStepIdx] = useState(0);
  // the "find" step has no intro — typing starts right away
  const initialModeFor = (i)=> GR_STEPS[i].kind==="find" ? "play" : "intro";
  const [mode, setMode]       = useState(initialModeFor(0)); // intro | play | reveal | done
  const [picks, setPicks]     = useState([]);
  const [target, setTarget]   = useState(null);    // sound-step target index
  const [shakeIdx, setShakeIdx] = useState(null);
  const [t, setT]             = useState(GR_STEP_SEC);
  const rafRef = useRef(0), startRef = useRef(0), sndRef = useRef(0);
  const [findColor, setFindColor]   = useState(GR_FIND_COLORS[0]);
  const [findInputs, setFindInputs] = useState(["","","","",""]);

  const step = GR_STEPS[stepIdx];

  // re-roll the colour prompt + clear inputs each time the set is (re)entered
  useEffect(()=>{
    if(active){
      setFindColor(GR_FIND_COLORS[Math.floor(Math.random()*GR_FIND_COLORS.length)]);
      setFindInputs(["","","","",""]);
    }
  },[active]);

  const stopSound = useCallback(()=>{ if(sndRef.current){ clearInterval(sndRef.current); sndRef.current=0; } },[]);
  const cleanup = useCallback(()=>{ cancelAnimationFrame(rafRef.current); stopSound(); },[stopSound]);

  // reset whenever the set goes inactive
  useEffect(()=>{
    if(!active){ cleanup(); setStepIdx(0); setMode(initialModeFor(0)); setPicks([]); setTarget(null); }
    return cleanup;
  },[active, cleanup]);

  const endStep = useCallback(()=>{
    cancelAnimationFrame(rafRef.current); stopSound();
    setMode("reveal");
  },[stopSound]);

  // countdown during play (the find step has no timer)
  useEffect(()=>{
    if(mode!=="play" || GR_STEPS[stepIdx].kind==="find"){ cancelAnimationFrame(rafRef.current); return; }
    startRef.current = performance.now();
    const loop=()=>{
      const left = Math.max(0, GR_STEP_SEC - (performance.now()-startRef.current)/1000);
      setT(left);
      if(left<=0){ endStep(); return; }
      rafRef.current = requestAnimationFrame(loop);
    };
    rafRef.current = requestAnimationFrame(loop);
    return ()=>cancelAnimationFrame(rafRef.current);
  },[mode, stepIdx, endStep]);

  // repeating sound for the sound step
  useEffect(()=>{
    stopSound();
    if(mode==="play" && step.kind==="sound" && target!=null){
      const o = GR_S2[target];
      const fire = ()=> GR_SOUNDS[o.snd](GR_DIST_VOL[o.dist]);
      const lead = setTimeout(()=>{ fire(); sndRef.current = setInterval(fire, 1800); }, 250);
      return ()=>{ clearTimeout(lead); stopSound(); };
    }
  },[mode, stepIdx, target, step.kind, stopSound]);

  // auto-complete the colour step once all 5 are found
  useEffect(()=>{
    if(mode==="play" && step.kind==="color"){
      const found = picks.filter(j=>GR_S1[j].c===GR_S1_TARGET).length;
      if(found>=GR_S1_COUNT){ const id=setTimeout(endStep,300); return ()=>clearTimeout(id); }
    }
  },[picks, mode, step.kind, endStep]);

  const start = ()=>{
    gActx(); // unlock audio on this gesture
    setPicks([]); setShakeIdx(null);
    if(step.kind==="sound"){ setTarget(Math.floor(Math.random()*GR_S2.length)); }
    setT(GR_STEP_SEC); setMode("play");
  };

  const advance = ()=>{
    if(stepIdx>=GR_STEPS.length-1){ setMode("done"); }
    else { const ni = stepIdx+1; setStepIdx(ni); setMode(initialModeFor(ni)); setPicks([]); setTarget(null); }
  };

  const onPick = (i)=>{
    if(mode!=="play") return;
    if(step.kind==="color"){
      if(GR_S1[i].c!==GR_S1_TARGET){ setShakeIdx(i); setTimeout(()=>setShakeIdx(s=>s===i?null:s),420); return; }
      setPicks(p=> p.includes(i)?p:[...p,i]);
    } else {
      setPicks([i]); endStep();
    }
  };

  if(mode==="done"){
    return <GDone title="ดึงสติกลับมาได้แล้ว!" sub="คุณกลับมาอยู่กับปัจจุบันผ่านการมอง การฟัง และการสัมผัส 🌿" onNext={()=>go("3.1")}/>;
  }

  const data = step.kind==="color" ? GR_S1 : step.kind==="soft" ? GR_S3 : GR_S2;
  const foundCount = picks.filter(j=>GR_S1[j].c===GR_S1_TARGET).length;
  const findFilled = findInputs.filter(s=>s.trim()).length;

  // per-object class given current mode
  const objClass = (o, i)=>{
    let cls = step.kind==="sound" ? "gr-obj bare" : "gr-obj card";
    if(mode==="reveal"){
      const correct = step.kind==="color" ? o.c===GR_S1_TARGET
                     : step.kind==="soft"  ? i===GR_S3_ANSWER
                     : i===target;
      cls += correct ? " ok" : " faded";
      if(step.kind!=="color" && picks.includes(i) && !correct) cls += " picked";
    } else {
      if(picks.includes(i)) cls += " picked";
      if(shakeIdx===i) cls += " shake";
    }
    return cls;
  };

  return (
    <React.Fragment>
      <div className="gr-stage">
        <div className="gr-pips">
          {GR_STEPS.map((_,i)=>(<span key={i} className={"p "+(i<stepIdx?"on":i===stepIdx?"cur":"")}/>))}
        </div>

        <div className="gr-prompt">
          <div className="stepno">{step.no}</div>
          <div className="ptxt">
            <strong>{step.title}</strong>
            <small>{step.sense} · {step.hint}</small>
          </div>
        </div>

        {step.kind==="find" ? (
          <div className="gr-found" style={{minHeight:13,color: findFilled>=5 ? "var(--s2)" : "var(--ink-mute)"}}>
            {findFilled>=5 ? "ครบ 5 อย่างแล้ว! กด เสร็จแล้ว ได้เลย ✓" : `พิมพ์ได้เลย ไม่มีจับเวลา · ${findFilled}/5`}
          </div>
        ) : mode==="play" ? (
          <div className="gr-timerbar"><div className="fill" style={{width:(t/GR_STEP_SEC*100)+"%", background: t<3.5?"var(--accent)":"var(--blue)"}}/></div>
        ) : mode==="reveal" ? (
          <div className="gr-found" style={{minHeight:13,display:"flex",alignItems:"center"}}>
            {step.kind==="sound" ? (picks[0]===target ? "ถูกต้อง! นั่นคือเสียง"+GR_SND_LABEL[GR_S2[target].snd] : "เสียงนั้นคือ "+GR_SND_LABEL[GR_S2[target].snd])
             : (picks[0]===GR_S3_ANSWER ? "ใช่เลย ตุ๊กตาคือชิ้นที่นุ่มที่สุด" : "ชิ้นที่นุ่มที่สุดคือ ตุ๊กตา 🧸")}
          </div>
        ) : (
          <div className="gr-found" style={{minHeight:13,color:"var(--ink-mute)"}}>มีเวลา {GR_STEP_SEC} วินาที</div>
        )}

        {step.kind==="find" ? (
          <div className="gr-find">
            <div className="gr-find-prompt">
              <span className="gr-find-swatch" style={{background:findColor.fill}}/>
              <span>มองหาสิ่งของสี<strong>{findColor.name}</strong> รอบๆ ตัวคุณ</span>
            </div>
            <div className="gr-find-inputs">
              {findInputs.map((v,i)=>(
                <div className="gr-find-row" key={i}>
                  <span className="gr-find-num">{i+1}</span>
                  <input
                    className="gr-find-input"
                    value={v}
                    placeholder={"สิ่งของสี"+findColor.name+"…"}
                    onChange={e=>setFindInputs(arr=>{ const n=arr.slice(); n[i]=e.target.value; return n; })}
                  />
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="gr-desk">
            {data.map((o,i)=>(
              <button
                key={i}
                className={objClass(o,i)}
                disabled={mode!=="play"}
                style={{
                  left:o.x+"%", top:o.y+"%", "--rot":(o.r||0)+"deg",
                  background: step.kind==="soft" ? "#fff" : "transparent",
                  ...(step.kind==="sound" ? {fontSize:o.size+"px"} : {})
                }}
                onClick={()=>onPick(i)}
              >
                <span className="em">{o.e}</span>
              </button>
            ))}
            {mode==="play" && step.kind==="sound" && target!=null && (
              <span className="gr-soundwave" style={{left:GR_S2[target].x+"%", top:GR_S2[target].y+"%"}}/>
            )}
          </div>
        )}

        {mode==="play" && step.kind==="sound" && target!=null && (
          <button className="gr-replay" onClick={()=>GR_SOUNDS[GR_S2[target].snd](GR_DIST_VOL[GR_S2[target].dist])}>🔊 ฟังเสียงอีกครั้ง</button>
        )}
      </div>

      <div className="btnbar" style={{marginTop:16}}>
        {mode==="intro" && <button className="btn s2" onClick={start}>เริ่มด่าน {step.no} →</button>}
        {mode==="play" && (
          step.kind==="find"
            ? <button className="btn s2" disabled={findFilled<5} onClick={advance}>เสร็จแล้ว →</button>
            : <button className="btn ghost" disabled style={{opacity:.7}}>กำลังฟัง... แตะเลือกของ</button>
        )}
        {mode==="reveal" && (
          <button className="btn s2" onClick={advance}>{stepIdx>=GR_STEPS.length-1 ? "ทำเสร็จแล้ว →" : "ด่านถัดไป →"}</button>
        )}
      </div>
    </React.Fragment>
  );
}

/* =========================================================
   SET 2 — tap when you hear the cat
   10 sounds play in sequence; a few are meows. Tap the centre
   cat only when you hear a meow. Other office sounds: don't tap.
   ========================================================= */
const GRC_TOTAL = 10;
const GRC_GAP_MS = 1650;     // time between sounds
const GRC_WINDOW_MS = 1300;  // how long a meow stays "tappable"
const GRC_OFFICE = ["phone","keyboard","printer","clock"];

function makeCatSequence(){
  // 3–4 meows placed at non-adjacent random slots
  const meowCount = 3 + Math.floor(Math.random()*2);
  const slots = [];
  const order = Array.from({length:GRC_TOTAL},(_,i)=>i).sort(()=>Math.random()-0.5);
  for(const s of order){
    if(slots.length>=meowCount) break;
    if(slots.some(x=>Math.abs(x-s)<=1)) continue; // no back-to-back meows
    slots.push(s);
  }
  const seq=[];
  for(let i=0;i<GRC_TOTAL;i++){
    seq.push(slots.includes(i) ? "meow" : GRC_OFFICE[Math.floor(Math.random()*GRC_OFFICE.length)]);
  }
  return seq;
}

function GroundingSet2({ active, go }){
  const [status, setStatus] = useState("idle"); // idle | running | done
  const [seq, setSeq]       = useState([]);
  const [idx, setIdx]       = useState(-1);
  const [live, setLive]     = useState(false);   // a meow window is open
  const [marks, setMarks]   = useState([]);      // per-slot result: hit/miss/false/ok
  const [hits, setHits]     = useState(0);
  const [misses, setMisses] = useState(0);
  const [fls, setFls]       = useState(0);
  const [float, setFloat]   = useState(null);    // floating ✓ / ✗

  const timers = useRef([]);
  const liveRef = useRef(false);
  const tappedRef = useRef(false);

  const clearTimers = useCallback(()=>{ timers.current.forEach(clearTimeout); timers.current=[]; },[]);

  useEffect(()=>{
    if(!active){ clearTimers(); setStatus("idle"); setIdx(-1); setLive(false); liveRef.current=false; }
    return clearTimers;
  },[active, clearTimers]);

  const showFloat = (kind)=>{ setFloat({kind, id:Date.now()}); };

  const run = ()=>{
    gActx();
    const s = makeCatSequence();
    setSeq(s); setMarks(new Array(GRC_TOTAL).fill(null));
    setHits(0); setMisses(0); setFls(0); setIdx(-1); setStatus("running"); setFloat(null);
    clearTimers();
    s.forEach((snd, i)=>{
      timers.current.push(setTimeout(()=>{
        setIdx(i);
        GR_SOUNDS[snd](snd==="meow"?0.9:0.6);
        if(snd==="meow"){
          liveRef.current = true; tappedRef.current=false; setLive(true);
          timers.current.push(setTimeout(()=>{
            if(liveRef.current && !tappedRef.current){
              // missed meow
              liveRef.current=false; setLive(false);
              setMarks(m=>{ const n=m.slice(); n[i]="miss"; return n; });
              setMisses(x=>x+1); showFloat("miss");
            }
          }, GRC_WINDOW_MS));
        }
      }, 600 + i*GRC_GAP_MS));
    });
    // finish
    timers.current.push(setTimeout(()=>{ setStatus("done"); setLive(false); liveRef.current=false; setIdx(GRC_TOTAL); },
      600 + GRC_TOTAL*GRC_GAP_MS + 400));
  };

  const onCatTap = ()=>{
    if(status!=="running") return;
    if(liveRef.current && !tappedRef.current){
      tappedRef.current=true; liveRef.current=false; setLive(false);
      setMarks(m=>{ const n=m.slice(); n[idx]="hit"; return n; });
      setHits(x=>x+1); GR_SOUNDS.meow(0.5); showFloat("hit");
    } else {
      // tapped with no meow → false alarm
      setFls(x=>x+1); showFloat("false");
      setMarks(m=>{ const n=m.slice(); if(idx>=0 && n[idx]==null) n[idx]="false"; return n; });
    }
  };

  const meowTotal = seq.filter(s=>s==="meow").length;

  return (
    <React.Fragment>
      <div className="grc-stage">
        {status==="done" ? (
          <div className="center-col" style={{gap:12}}>
            <div className="checkbig" style={{background:"var(--postit)"}}>
              <span style={{fontSize:52}}>🐾</span>
            </div>
            <h1 style={{margin:"4px 0 0"}}>ฟังครบ {GRC_TOTAL} เสียงแล้ว!</h1>
            <div className="grc-score">
              <span className="s-hit">✓ จับเสียงแมวได้ {hits}/{meowTotal}</span>
              {fls>0 && <span className="s-miss">กดพลาด {fls} ครั้ง</span>}
            </div>
            <div className="sub" style={{maxWidth:300,textAlign:"center"}}>
              การตั้งใจฟังทีละเสียง ช่วยพาความสนใจกลับมาอยู่กับปัจจุบัน 🌿
            </div>
          </div>
        ) : (
          <React.Fragment>
            <div className="grc-hint">
              {status==="idle"
                ? "ตั้งใจฟังเสียงทีละเสียง — เมื่อได้ยิน เสียงแมว 🐱 ให้แตะที่หน้าแมว เสียงอื่นไม่ต้องแตะ"
                : "ได้ยินเสียงแมวเมื่อไหร่ ให้แตะที่หน้าแมว!"}
            </div>
            <button className={"grc-cat "+(live?"live":"")} onClick={onCatTap} aria-label="แตะเมื่อได้ยินเสียงแมว">
              <span className="ring"/>
              <img src="assets/face-happy.png" alt="" draggable="false"/>
              {float && (
                <span key={float.id} className="grc-float">
                  {float.kind==="hit"?"✓":float.kind==="miss"?"🐱":"✕"}
                </span>
              )}
            </button>
            <div className="grc-dots">
              {Array.from({length:GRC_TOTAL}).map((_,i)=>{
                let cls="d";
                if(marks[i]==="hit") cls+=" hit";
                else if(marks[i]==="miss") cls+=" miss";
                else if(marks[i]==="false") cls+=" miss";
                else if(seq[i]==="meow" && i<idx) cls+=" meow";
                if(i===idx && status==="running") cls+=" cur";
                return <span key={i} className={cls}/>;
              })}
            </div>
            {status==="running" && (
              <div className="grc-score">
                <span className="s-hit">✓ {hits}</span>
                {fls>0 && <span className="s-miss">✕ {fls}</span>}
              </div>
            )}
          </React.Fragment>
        )}
      </div>

      <div className="btnbar">
        {status==="idle" && <button className="btn s2" onClick={run}>เริ่มฟัง →</button>}
        {status==="running" && <button className="btn ghost" disabled style={{opacity:.7}}>กำลังเล่นเสียง...</button>}
        {status==="done" && (
          <React.Fragment>
            <button className="btn ghost" onClick={run}>เล่นอีกครั้ง ↺</button>
            <button className="btn s2" onClick={()=>go("3.1")}>เช็คความรู้สึก →</button>
          </React.Fragment>
        )}
      </div>
    </React.Fragment>
  );
}

/* =========================================================
   Wrapper — tabs to pick a set (mirrors the Breathing screen)
   ========================================================= */
function GroundingScreen({ active, go, back }){
  const [set, setSet] = useState(1);
  const TABS = [
    { n:1, t:"ชุดที่ 1", s:"3 ด่านประสาทสัมผัส" },
    { n:2, t:"ชุดที่ 2", s:"แตะเมื่อได้ยินเสียงแมว" },
  ];
  return (
    <div className={"screen scroll "+(active?"active":"")} data-screen-label="06 Grounding">
      <GTopBar onBack={back}/>
      <h1>ดึงสติกลับมาที่ปัจจุบัน</h1>
      <div className="sub">ใช้ประสาทสัมผัสพาตัวเองกลับมาอยู่ตรงนี้ · เลือกชุดที่อยากเล่น</div>
      <div className="breath-tabs" role="tablist" style={{marginLeft:"auto",marginRight:"auto"}}>
        {TABS.map(tb=>(
          <button key={tb.n} role="tab" aria-selected={set===tb.n} className={"breath-tab "+(set===tb.n?"sel":"")} onClick={()=>setSet(tb.n)}>
            <strong>{tb.t}</strong><small>{tb.s}</small>
          </button>
        ))}
      </div>
      {set===1 && <GroundingSet1 active={active && set===1} go={go}/>}
      {set===2 && <GroundingSet2 active={active && set===2} go={go}/>}
    </div>
  );
}

/* =========================================================
   PUZZLE — colour-match game (moved here from Grounding Set 1)
   A self-contained screen for the "เบื่อ" activity list.
   ========================================================= */
/* =========================================================
   PUZZLE — colour-match with real object images.
   The catalog doubles as a stock pool: each round randomly
   picks a target colour + a fresh mix of tiles, so repeated
   plays rotate through different objects.
   ========================================================= */
const PZ_COLORS = {
  blue:  { fill:"#BDD3EA", name:"น้ำเงิน" },
  pink:  { fill:"#FAD4DA", name:"ชมพู" },
  red:   { fill:"#F2B5B5", name:"แดง" },
  green: { fill:"#CDE3C2", name:"เขียว" },
  yellow:{ fill:"#FBEFC8", name:"เหลือง" },
  orange:{ fill:"#F3D2B0", name:"ส้ม" },
};
// object types × colours — built from the full sticker set (some types only
// come in a couple of colours, that's fine, the round picker just works with
// whatever's available for the chosen target colour).
const PZ_TYPE_COLORS = {
  book:      ["blue","green","orange","pink","red","yellow"],
  clip:      ["blue","green","orange","pink","red","yellow"],
  crayon:    ["blue","green","orange","pink","red","yellow"],
  file:      ["blue","green","orange","pink","red","yellow"],
  letter:    ["blue","green","orange","pink","red","yellow"],
  necktie:   ["blue","green","orange","pink","red","yellow"],
  note:      ["blue","green","orange","pink","red","yellow"],
  pen:       ["blue","green","orange","pink","red","yellow"],
  ruler:     ["blue","green","orange","pink","red","yellow"],
  scissors:  ["blue","green","orange","pink","red","yellow"],
  mug:       ["blue","green","orange","pink","red","yellow"],
  hairclip:  ["blue","green","orange","pink","red","yellow"],
  headphone: ["blue","green","orange","pink","red","yellow"],
};
const PZ_CATALOG = Object.entries(PZ_TYPE_COLORS).flatMap(([type, colors])=>
  colors.map(c => ({ img:`assets/pz2-${type}-${c}.png`, c, type }))
);
// slot coordinates on the desk (percent) — a round uses a shuffled subset
const PZ_POS = [
  {x:15,y:22},{x:40,y:16},{x:64,y:19},{x:86,y:28},
  {x:24,y:43},{x:50,y:40},{x:77,y:47},
  {x:14,y:66},{x:38,y:65},{x:62,y:64},{x:87,y:70},
  {x:30,y:85},{x:57,y:84},
];
const PZ_TARGETABLE = ["blue","pink","red","green","yellow","orange"];
function pzShuffle(a){ const n=a.slice(); for(let i=n.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [n[i],n[j]]=[n[j],n[i]]; } return n; }
function makePuzzleRound(){
  // pick a target colour that has at least 5 objects available (so "need 5" rounds are always possible)
  const viable  = PZ_TARGETABLE.filter(c => PZ_CATALOG.filter(o=>o.c===c).length >= 5);
  const target  = (viable.length ? viable : PZ_TARGETABLE)[Math.floor(Math.random()*(viable.length ? viable.length : PZ_TARGETABLE.length))];
  const pool    = PZ_CATALOG.filter(o=>o.c===target);
  const need    = Math.min(pool.length, 3 + Math.floor(Math.random()*3)); // 3, 4, or 5
  const correct = pzShuffle(pool).slice(0, need);
  const total   = Math.min(PZ_POS.length, need + 5);
  const distract= Math.max(0, total - correct.length);
  const others  = pzShuffle(PZ_CATALOG.filter(o=>o.c!==target)).slice(0, distract);
  const items   = pzShuffle([...correct, ...others]);
  const pos     = pzShuffle(PZ_POS).slice(0, items.length);
  return {
    target,
    count: correct.length,
    items: items.map((o,i)=>({ ...o, x:pos[i].x, y:pos[i].y, r:(Math.random()*16-8) })),
  };
}

function PuzzleScreen({ active, go, back }){
  const [mode, setMode]       = useState("intro"); // intro | play | reveal
  const [round, setRound]     = useState(()=>makePuzzleRound());
  const [picks, setPicks]     = useState([]);
  const [shakeIdx, setShakeIdx] = useState(null);
  const [t, setT]             = useState(GR_STEP_SEC);
  const rafRef = useRef(0), startRef = useRef(0);

  const items = round.items, target = round.target, count = round.count;
  const colorName = PZ_COLORS[target].name;

  useEffect(()=>{
    if(!active){ cancelAnimationFrame(rafRef.current); setMode("intro"); setPicks([]); setShakeIdx(null); }
    return ()=>cancelAnimationFrame(rafRef.current);
  },[active]);

  const endGame = useCallback(()=>{ cancelAnimationFrame(rafRef.current); setMode("reveal"); },[]);

  useEffect(()=>{
    if(mode!=="play"){ cancelAnimationFrame(rafRef.current); return; }
    startRef.current = performance.now();
    const tick=()=>{
      const left = Math.max(0, GR_STEP_SEC - (performance.now()-startRef.current)/1000);
      setT(left);
      if(left<=0){ endGame(); }
    };
    // setInterval keeps counting even when rAF is throttled (背景/ไม่ active tab);
    // performance.now() anchoring keeps the remaining time accurate regardless of drift.
    const id = setInterval(tick, 100);
    tick();
    return ()=>clearInterval(id);
  },[mode, endGame]);

  const found = picks.filter(j=>items[j] && items[j].c===target).length;
  useEffect(()=>{
    if(mode==="play" && found>=count){ const id=setTimeout(endGame,300); return ()=>clearTimeout(id); }
  },[found, mode, endGame, count]);

  const start = ()=>{ setRound(makePuzzleRound()); setPicks([]); setShakeIdx(null); setT(GR_STEP_SEC); setMode("play"); };
  const onPick = (i)=>{
    if(mode!=="play") return;
    if(items[i].c!==target){ setShakeIdx(i); setTimeout(()=>setShakeIdx(s=>s===i?null:s),420); return; }
    setPicks(p=> p.includes(i)?p:[...p,i]);
  };
  const objClass = (o,i)=>{
    let cls = "gr-obj card pz";
    if(mode==="reveal"){ cls += o.c===target ? " ok" : " faded"; }
    else { if(picks.includes(i)) cls += " picked"; if(shakeIdx===i) cls += " shake"; }
    return cls;
  };

  return (
    <div className={"screen scroll "+(active?"active":"")} data-screen-label="06 Puzzle">
      <GTopBar onBack={back}/>
      <h1>Puzzle · จับคู่สี</h1>
      <div className="sub">เล่นเกมเล็กๆ พักสมอง · หาของที่เป็นสี{colorName}ให้ครบ</div>
      <div className="gr-stage">
        <div className="gr-prompt">
          <div className="stepno" style={{fontSize:22}}>🧩</div>
          <div className="ptxt">
            <strong>เลือกของที่สีเหมือนกัน</strong>
            <small>👀 มองหา · แตะของทุกชิ้นที่เป็นสี{colorName}</small>
          </div>
        </div>

        {mode==="play" ? (
          <div className="gr-timerwrap">
            <div className="gr-timerbar"><div className="fill" style={{width:(t/GR_STEP_SEC*100)+"%", background: t<3.5?"var(--accent)":"var(--blue)"}}/></div>
            <span className="gr-timenum" style={{color: t<3.5?"var(--accent)":"var(--ink-soft)"}}>{Math.ceil(t)} วิ</span>
          </div>
        ) : mode==="reveal" ? (
          <div className="gr-found" style={{minHeight:13,display:"flex",alignItems:"center"}}>{`พบของสี${colorName} ${found}/${count} ชิ้น`}</div>
        ) : (
          <div className="gr-found" style={{minHeight:13,color:"var(--ink-mute)"}}>มีเวลา {GR_STEP_SEC} วินาที</div>
        )}

        <div className="gr-desk">
          {items.map((o,i)=>(
            <button
              key={i}
              className={objClass(o,i)}
              disabled={mode!=="play"}
              style={{ left:o.x+"%", top:o.y+"%", "--rot":(o.r||0)+"deg", background:PZ_COLORS[o.c].fill }}
              onClick={()=>onPick(i)}
            >
              <span className="em"><img className="pz-img" src={o.img} alt="" draggable="false"/></span>
            </button>
          ))}
        </div>
      </div>

      <div className="btnbar" style={{marginTop:16}}>
        {mode==="intro" && <button className="btn s2" onClick={start}>เริ่มเล่น →</button>}
        {mode==="play" && <button className="btn ghost" onClick={endGame}>เสร็จแล้ว · พบ {found}/{count}</button>}
        {mode==="reveal" && (
          <React.Fragment>
            <button className="btn ghost" onClick={start}>เล่นอีกครั้ง ↺</button>
            <button className="btn s2" onClick={()=>go("3.1")}>เช็คความรู้สึก →</button>
          </React.Fragment>
        )}
      </div>
    </div>
  );
}

Object.assign(window, { GroundingScreen, PuzzleScreen });

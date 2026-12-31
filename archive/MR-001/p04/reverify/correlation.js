import {url, save} from "./progress.js";

const cues = [
  [0, "REVERB / P04", "解析環境を初期化"],
  [1, "TIME MODULE : CONNECTED", "時間情報を接続"],
  [2, "AUDIO MODULE : CONNECTED", "音声情報を接続"],
  [3, "EMOTION MODULE : CONNECTED", "感情情報を接続"],
  [4, "INTEGRATION PROCESS : STARTED", "統合処理を開始"],
  [5, "T03 / TIME", "時間情報グラフ"],
  [6.5, "S03 / AUDIO", "音声成分の模式波形"],
  [8, "E04 / EMOTION", "感情評価グラフ"],
  [9.5, "CROSS REFERENCE", "照合開始"],
  [11, "INTEGRATION PROCESS", "三評価系を統合"],
  [12, "CORRELATION ANALYSIS", "三つの解析項目を接続"],
  [14, "CORRELATION ANALYSIS : COMPLETE", "関連性解析完了"],
  [17, "ADDITIONAL CORRELATION DETECTED", "追加関連項目を検出"],
  [19, "INDIVIDUAL RECORD : NOT FOUND\nREFERENCE BASIS : INSUFFICIENT\nSOURCE IDENTIFICATION : UNRESOLVED", "個別記録なし・参照根拠不足・発生源未特定"],
  [20, "POSITION UNRESOLVED", "追加関連項目の時間位置は未特定"],
  [22, "VOICE-LIKE COMPONENT", "人声様成分"],
  [24, "COMMUNICATION FAILURE", "伝達の不成立"],
  [26, "T03 / S03 / E04", "差分 0.65　／　F3　／　伝達の不成立 88・21"],
  [27, "REFERENCE BASIS : INSUFFICIENT", "参照根拠不足"],
  [28, "VERIFICATION RESULT : RECORDED", "検証結果を記録"],
  [29, "CORRELATION RECORD : RETAINED", "関連性の記録を保持"],
  [30, "SOURCE IDENTIFICATION : UNRESOLVED", "発生源未特定"],
  [32, "VERIFICATION COMPLETE", "検証完了"]
];

const positions = [[300,78],[113,342],[487,342]];
const center = [300,254];
function scene() {
  const ticks = Array.from({length:72},(_,i)=>
    `<path transform="rotate(${i*5} 300 254)" d="M300 62v${i%6?5:13}"/>`).join("");
  const wave = Array.from({length:85},(_,i)=>
    `${i-42},${Math.sin(i*1.24)*Math.cos(i*.14)*13}`).join(" ");
  const charts = [
    '<path d="M-41 13L-25 10L-9 2L8 -8L24 -7L41 -14" fill="none"/><path d="M-41 14L41 -10" stroke-dasharray="4 3"/>',
    `<polyline fill="none" points="${wave}"/>`,
    '<path d="M-35 9v-8m14 8v-18m14 18v-22m14 22v-20m14 20v-18m14 18v-7" stroke-width="7"/>'
  ];
  return `<svg viewBox="0 0 600 470" aria-hidden="true">
    <defs><radialGradient id="glow"><stop stop-color="#77d9ff" stop-opacity=".6"/>
      <stop offset="1" stop-color="#34a6d7" stop-opacity="0"/></radialGradient></defs>
    <g stroke="#255375" fill="none"><circle cx="300" cy="254" r="124"/>
      <circle cx="300" cy="254" r="181"/><g id="ticks">${ticks}
        <circle cx="300" cy="254" r="194" stroke="#4797be" stroke-width="2" stroke-dasharray="32 70"/>
      </g></g>
    <g id="scan" fill="none" stroke="#6fc6ed"><circle cx="300" cy="254" r="105" stroke-dasharray="3 8"/>
      <path d="M300 210v88m-44-44h88"/></g>
    <path id="triangle" d="M300 78L113 342H487Z" fill="none" stroke="#7ed5ff" stroke-dasharray="4 6"/>
    ${positions.map(([x,y],i)=>`<g>
      <path class="thread" stroke="#95dcff" d="M${x} ${y}L300 254" pathLength="1" stroke-dasharray="1"/>
      <circle class="dot" r="5" fill="#fff"/>
      <g class="node" transform="translate(${x} ${y})">
        <rect x="-83" y="-47" width="166" height="94" rx="8" fill="#081c31" stroke="#67bce8"/>
        <text y="-15">${["T03","S03","E04"][i]}</text>
        <g class="charts" stroke="#89dfff" stroke-width="2" transform="translate(0 15)">${charts[i]}</g>
        <text class="reading" y="28">${["0.65","F3","88 / 21"][i]}</text>
      </g>
    </g>`).join("")}
    <g id="core"><circle cx="300" cy="254" r="106" fill="url(#glow)"/>
      <path d="M300 216l33 19v38l-33 19-33-19v-38Z" fill="#12283e" stroke="#b7eaff" stroke-width="2"/>
      <text x="300" y="262">?</text></g>
  </svg>`;
}

export function correlation(view) {
  view.innerHTML = `<div class="mono">P04　/　CORRELATION ANALYSIS</div><h1>関連性解析</h1>
    <div class="panel cinema">
      <div id="brief"><h2>三評価系の照合準備が整いました</h2>
        <p>解析記録の再生時間は約35秒です。音声成分の波形は模式図です。音声をオフにしても検証結果を確認できます。</p>
        <button class="primary" id="start">関連性解析を開始</button></div>
      <div id="screen" hidden><div class="visual">${scene()}</div>
        <div id="caption"><strong class="mono"></strong><p></p></div>
        <progress max="35" value="0" aria-label="関連性解析の進捗"></progress></div>
      <div class="controls">
        <label><input type="checkbox" id="sound" checked>再生音</label>
        <label><input type="checkbox" id="motion">動きを軽減</label>
        <button id="skip">解析結果を表示する</button></div>
      <p role="status"></p>
    </div>`;
  const one = selector => view.querySelector(selector);
  const all = selector => [...view.querySelectorAll(selector)];
  const motion = one("#motion"), sound = one("#sound"), start = one("#start");
  motion.checked = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const nodes = all(".node"), paths = all(".thread"), dots = all(".dot");
  const charts = all(".charts"), readings = all(".reading");
  const clip = x => Math.min(1,Math.max(0,x));
  let context, gain, frame, stopped = false, last = -1;
  // Schedule PCM playback and video cues against the same origin.
  async function schedule() {
    context = new AudioContext();
    await context.resume();
    const clips = await Promise.all([1,2,3,4,5].map(async n => {
      const response = await fetch(url("audio/CO-A01-0"+n+".wav"));
      if (!response.ok) throw Error();
      return context.decodeAudioData(await response.arrayBuffer());
    }));
    if (stopped) return;
    gain = context.createGain();
    gain.gain.value = sound.checked ? 1 : 0;
    gain.connect(context.destination);
    const zero = context.currentTime + .08;
    clips.forEach((clip,i)=>{
      const source = context.createBufferSource();
      source.buffer = clip;
      source.connect(gain);
      source.start(zero + [1,2,3,4,31][i]);
    });
    return () => Math.max(0,context.currentTime-zero);
  }
  sound.onchange = () => gain?.gain.setTargetAtTime(sound.checked?1:0,context.currentTime,.015);
  function stop() {
    stopped = true;
    cancelAnimationFrame(frame);
    if (context && context.state !== "closed") context.close();
  }
  window.addEventListener("pagehide",stop);
  function finish() {
    stop();
    if (save("played",true)) location.assign(url("report/"));
  }
  function draw(t) {
    const idx = cues.reduce((k,[sec],i)=>t>=sec?i:k,0);
    if (last!==idx) {
      one("#caption strong").textContent = cues[idx][1];
      one("#caption p").textContent = cues[idx][2];
      last=idx;
    }
    const still = motion.checked;
    const clock = t>=15 && t<17 ? 15 : t;
    one("progress").value = still?cues[idx][0]:clock;
    one("#ticks").setAttribute("transform",`rotate(${still?0:clock*4} 300 254)`);
    one("#screen").style.opacity = still?1:clip((35-t)/2);
    one("#triangle").style.opacity = Number(t>=12);
    const sweep = clip((t-9.5)/1.5);
    one("#scan").style.opacity = (t>=9.5 && t<15) ? .8 : 0;
    one("#scan circle").setAttribute("r",still ? 95 : 36+88*sweep);
    one("#core").style.opacity = still ? Number(t>=18):clip((t-18)*2);
    positions.forEach(([x,y],i)=>{
      nodes[i].style.opacity = t>=i+1?1:.18;
      const reveal = t-[5,6.5,8][i];
      charts[i].style.opacity = Number(reveal>=0 && t<26);
      const scale = still ? 1 : clip(reveal*2);
      charts[i].setAttribute("transform",`translate(0 15) scale(${scale} 1)`);
      const active = (i===0 && t>=20 && t<22) || (i===1 && t>=22 && t<24) ||
        (i===2 && t>=24 && t<26) || t>=26;
      nodes[i].firstElementChild.setAttribute("fill",active ? "#14486a" : "#081c31");
      readings[i].style.opacity = Number(t>=26);
      const k = still?Number(t>=12):clip((t-11));
      paths[i].style.strokeDashoffset = 1-k;
      dots[i].style.opacity = Number(!still && t>=11 && t<12);
      dots[i].setAttribute("cx",x+(center[0]-x)*k);
      dots[i].setAttribute("cy",y+(center[1]-y)*k);
    });
  }
  one("#skip").onclick = finish;
  start.onclick = async () => {
    start.disabled = true;
    start.textContent = "準備中…";
    let now;
    if (sound.checked) {
      try { now = await schedule(); }
      catch {
        if (stopped) return;
        if (context && context.state !== "closed") context.close();
        one('[role="status"]').textContent = "音声を読み込めませんでした。無音で再生を続けます。";
      }
    }
    if (stopped) return;
    if (!now) {
      sound.checked = false;
      sound.disabled = true;
      const zero = performance.now();
      now = () => (performance.now()-zero)/1000;
    }
    one("#brief").hidden = true;
    one("#screen").hidden = false;
    one(".cinema").scrollIntoView({block:"center"});
    one("#skip").focus({preventScroll:true});
    function tick() {
      const t = now();
      if (t>=35) return finish();
      draw(t);
      frame = requestAnimationFrame(tick);
    }
    tick();
  };
}

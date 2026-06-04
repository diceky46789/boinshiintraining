const CSV_URL = "training_items.csv";
let items = [], deck = [], index = 0, mode = "all", currentTarget = "A";
let touchStartX = 0, touchStartY = 0;
const state = JSON.parse(localStorage.getItem("soundContrastState") || '{"correct":0,"total":0,"review":[]}');
const $ = id => document.getElementById(id);

function save(){ localStorage.setItem("soundContrastState", JSON.stringify(state)); updateStats(); }
function parseCSV(text){
  const rows=[]; let row=[], cell="", q=false;
  for(let i=0;i<text.length;i++){
    const c=text[i], n=text[i+1];
    if(c === '"' && q && n === '"'){ cell+='"'; i++; }
    else if(c === '"'){ q=!q; }
    else if(c === "," && !q){ row.push(cell); cell=""; }
    else if((c === "\n" || c === "\r") && !q){ if(cell || row.length){ row.push(cell); rows.push(row); row=[]; cell=""; } if(c === "\r" && n === "\n") i++; }
    else cell += c;
  }
  if(cell || row.length){ row.push(cell); rows.push(row); }
  const header = rows.shift().map(x=>x.trim());
  return rows.filter(r=>r.length>1).map(r=>Object.fromEntries(header.map((h,i)=>[h,r[i]||""])));
}
function shuffle(a){ return [...a].sort(()=>Math.random()-0.5); }
function buildDeck(){
  if(mode === "review") deck = items.filter((_,i)=>state.review.includes(i));
  else deck = items.filter(x=>mode==="all" || x.mode===mode);
  if($("orderSelect").value === "shuffle") deck = shuffle(deck);
  index = 0;
  render(true);
}
function render(shouldPlay=false){
  if(!deck.length){
    $("focusTitle").textContent = "問題がありません";
    $("hint").textContent = "CSVまたは復習リストを確認してください。";
    $("answerA").textContent = "A";
    $("answerB").textContent = "B";
    return;
  }
  const item = deck[index];
  currentTarget = Math.random() < 0.5 ? "A" : "B";
  $("modeBadge").textContent = item.mode === "vowel" ? "母音" : "子音";
  $("counter").textContent = `${index+1} / ${deck.length}`;
  $("focusTitle").textContent = item.focus;
  $("answerA").textContent = "A: " + item.choiceA;
  $("answerB").textContent = "B: " + item.choiceB;
  $("explainText").textContent = item.ex || "";
  $("result").textContent = "";
  $("result").className = "result";
  if(shouldPlay && $("autoPlaySelect").value === "on") setTimeout(playTarget, 450);
}
function speak(text){
  if(!("speechSynthesis" in window)){ alert("このブラウザは音声読み上げに対応していません。"); return; }
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance((text||"").trim());
  const voices = speechSynthesis.getVoices();
  const selected = $("voiceSelect").value;
  const v = voices.find(x=>x.name===selected) || voices.find(x=>x.lang==="en-US") || voices.find(x=>x.lang.startsWith("en"));
  if(v) u.voice = v;
  u.lang = v?.lang || "en-US";
  u.rate = Number($("rateRange").value);
  speechSynthesis.speak(u);
}
function play(label){
  const item = deck[index]; if(!item) return;
  speak(label === "A" ? item.choiceA : item.choiceB);
}
function playTarget(){ play(currentTarget); }
function answer(label){
  if(!deck.length) return;
  const ok = label === currentTarget;
  state.total++;
  if(ok) state.correct++;
  $("result").textContent = ok ? "正解" : `不正解：正解は ${currentTarget}`;
  $("result").className = "result " + (ok ? "ok" : "ng");
  save();
  setTimeout(()=>next(true), 900);
}
function next(autoplay=true){ if(!deck.length) return; index=(index+1)%deck.length; render(autoplay); }
function prev(){ if(!deck.length) return; index=(index-1+deck.length)%deck.length; render(true); }
function updateStats(){
  $("scoreText").textContent = `${state.correct} / ${state.total}`;
  $("accuracyText").textContent = state.total ? Math.round(state.correct/state.total*100)+"%" : "0%";
  $("reviewText").textContent = state.review.length;
}
function populateVoices(){
  if(!("speechSynthesis" in window)) return;
  const voices = speechSynthesis.getVoices().filter(v=>v.lang.startsWith("en"));
  $("voiceSelect").innerHTML = voices.map(v=>`<option>${v.name}</option>`).join("");
}
function itemOriginalIndex(item){ return items.indexOf(item); }

document.querySelectorAll(".tab").forEach(btn=>btn.onclick=()=>{
  document.querySelectorAll(".tab").forEach(x=>x.classList.remove("active"));
  btn.classList.add("active");
  mode = btn.dataset.mode;
  buildDeck();
});
$("orderSelect").onchange = buildDeck;
$("autoPlaySelect").onchange = ()=>render(true);
$("rateRange").oninput = e=>$("rateText").textContent=e.target.value;
$("playTarget").onclick = playTarget;
$("playA").onclick = ()=>play("A");
$("playB").onclick = ()=>play("B");
$("answerA").onclick = ()=>answer("A");
$("answerB").onclick = ()=>answer("B");
$("nextBtn").onclick = ()=>next(true);
$("prevBtn").onclick = prev;
$("markBtn").onclick = ()=>{
  const item=deck[index], oi=itemOriginalIndex(item);
  if(oi >= 0 && !state.review.includes(oi)) state.review.push(oi);
  save();
  $("result").textContent="復習に追加しました";
  $("result").className="result ok";
};
$("resetBtn").onclick = ()=>{ state.correct=0; state.total=0; state.review=[]; save(); };

const card = $("card");
card.addEventListener("touchstart", e=>{ touchStartX=e.changedTouches[0].screenX; touchStartY=e.changedTouches[0].screenY; }, {passive:true});
card.addEventListener("touchend", e=>{
  const dx=e.changedTouches[0].screenX-touchStartX;
  const dy=e.changedTouches[0].screenY-touchStartY;
  if(Math.abs(dx)>60 && Math.abs(dx)>Math.abs(dy)*1.5) next(true);
}, {passive:true});
card.addEventListener("mousedown", e=>{ touchStartX=e.screenX; touchStartY=e.screenY; });
card.addEventListener("mouseup", e=>{ const dx=e.screenX-touchStartX, dy=e.screenY-touchStartY; if(Math.abs(dx)>80 && Math.abs(dx)>Math.abs(dy)*1.5) next(true); });

if("speechSynthesis" in window){ speechSynthesis.onvoiceschanged=populateVoices; populateVoices(); }
fetch(CSV_URL).then(r=>r.text()).then(t=>{ items=parseCSV(t); buildDeck(); updateStats(); });
if("serviceWorker" in navigator){ navigator.serviceWorker.register("service-worker.js"); }


const DAYS={marti:"Marți pentru miercuri",miercuri:"Miercuri pentru joi",joi:"Joi",vineri:"Vineri"};
const defaultPrizes={marti:[{text:"Poți alege un coleg din echipă care să joace la ștafeta de două ori, în locul altui copil.",type:"positive"},{text:"Un coleg din echipă poate sări peste o etapă la alegere din ștafeta de miercuri.",type:"positive"},{text:"Câștigi 5 secunde la un joc la alegere de miercuri.",type:"positive"}],miercuri:[{text:"Echipa ta va fi servită prima la masă toată ziua.",type:"positive"},{text:"Primești o pauză dulce extra.",type:"positive"},{text:"Mâine, un copil din echipă poate să nu participe la un joc la alegere.",type:"positive"}],joi:[{text:"Trebuie să donezi punctajul licitat unei alte echipe.",type:"negative"},{text:"Câștigi un minut la orientare.",type:"positive"},{text:"Poți primi răspunsul unei întrebări la orientare.",type:"positive"}],vineri:[{text:"Primești înapoi punctele licitate + 3 puncte.",type:"positive"},{text:"Primești înapoi punctele licitate + 2 puncte.",type:"positive"},{text:"Primești înapoi punctele licitate + 1 punct.",type:"positive"},{text:"Câștigi jumătate din cea mai mare sumă licitată astăzi.",type:"positive"}]};
let state=JSON.parse(localStorage.getItem("cutia-final-state-v2")||"null")||{prizes:defaultPrizes,teams:[
{id:1,name:"Echipa Roșie",score:50,initial:50,hideScore:true},
{id:2,name:"Echipa Albastră",score:50,initial:50,hideScore:true},
{id:3,name:"Echipa Verde",score:50,initial:50,hideScore:true},
{id:4,name:"Echipa Galbenă",score:50,initial:50,hideScore:true}
],logs:[],used:{},activeDay:"marti",mode:"random",manualIndex:0,settings:{sound:true,confetti:true}};
state.teams.forEach(t=>{if(typeof t.score!=="number")t.score=50;if(typeof t.initial!=="number")t.initial=t.score;if(typeof t.hideScore!=="boolean")t.hideScore=true;if(typeof t.emoji!=="string")t.emoji="";if(typeof t.color!=="string")t.color=""});
let bid=0,opened=false,editingPrize=null;
const $=s=>document.querySelector(s);
let currentAdmin=JSON.parse(sessionStorage.getItem("cutia-current-admin")||"null");
function getAdmins(){return JSON.parse(localStorage.getItem("cutia-admins")||"[]")}
function saveAdmins(admins){localStorage.setItem("cutia-admins",JSON.stringify(admins))}
async function hashPassword(value){const bytes=new TextEncoder().encode(value);const digest=await crypto.subtle.digest("SHA-256",bytes);return [...new Uint8Array(digest)].map(b=>b.toString(16).padStart(2,"0")).join("")}
function showAuth(mode="login"){$("#authModal").classList.remove("hidden");switchAuth(mode);$("#authMessage").textContent=""}
function hideAuth(){$("#authModal").classList.add("hidden");$("#authMessage").textContent=""}
function switchAuth(mode){const login=mode==="login";$("#loginForm").classList.toggle("hidden",!login);$("#registerForm").classList.toggle("hidden",login);$("#loginTab").classList.toggle("active",login);$("#registerTab").classList.toggle("active",!login)}
function updateAdminUI(){const logged=!!currentAdmin;$("#accountWrap").classList.toggle("hidden",!logged);$("#accountName").textContent=logged?currentAdmin.name:"";$("#organizerBtn").textContent=logged?"☰ Organizator":"🔒 Organizator"}
$("#organizerBtn").addEventListener("click",()=>{if(currentAdmin)showPage("prizes");else showAuth("login")});
$("#loginTab").addEventListener("click",()=>switchAuth("login"));$("#registerTab").addEventListener("click",()=>switchAuth("register"));$("#cancelAuthBtn").addEventListener("click",hideAuth);$("#cancelRegisterBtn").addEventListener("click",hideAuth);
$("#accountChip").addEventListener("click",e=>{e.stopPropagation();$("#accountMenu").classList.toggle("hidden")});document.addEventListener("click",e=>{if(!$("#accountWrap").contains(e.target))$("#accountMenu").classList.add("hidden")});
$("#logoutBtn").addEventListener("click",()=>{currentAdmin=null;sessionStorage.removeItem("cutia-current-admin");$("#accountMenu").classList.add("hidden");updateAdminUI();showPage("game")});
$("#loginBtn").addEventListener("click",async()=>{const username=$("#loginUsername").value.trim().toLowerCase(),password=$("#loginPassword").value;const admins=getAdmins(),hash=await hashPassword(password);const found=admins.find(a=>a.username===username&&a.passwordHash===hash);if(!found){$("#authMessage").textContent="Numele de utilizator sau parola sunt incorecte.";return}currentAdmin={username:found.username,name:found.name};sessionStorage.setItem("cutia-current-admin",JSON.stringify(currentAdmin));hideAuth();updateAdminUI();showPage("prizes")});
$("#createAccountBtn").addEventListener("click",async()=>{const name=$("#registerName").value.trim(),username=$("#registerUsername").value.trim().toLowerCase(),password=$("#registerPassword").value,confirmPassword=$("#registerConfirm").value;if(!name||!username||!password){$("#authMessage").textContent="Completează toate câmpurile.";return}if(password.length<6){$("#authMessage").textContent="Parola trebuie să aibă cel puțin 6 caractere.";return}if(password!==confirmPassword){$("#authMessage").textContent="Parolele nu coincid.";return}const admins=getAdmins();if(admins.some(a=>a.username===username)){$("#authMessage").textContent="Acest nume de utilizator există deja.";return}admins.push({name,username,passwordHash:await hashPassword(password),createdAt:new Date().toISOString()});saveAdmins(admins);currentAdmin={name,username};sessionStorage.setItem("cutia-current-admin",JSON.stringify(currentAdmin));hideAuth();updateAdminUI();showPage("prizes")});
function save(){localStorage.setItem("cutia-final-state-v2",JSON.stringify(state));if(typeof window.onGameStateSaved==="function")window.onGameStateSaved(state)}
function populateDays(select){select.innerHTML="";Object.entries(DAYS).forEach(([k,v])=>{const o=document.createElement("option");o.value=k;o.textContent=v;select.appendChild(o)})}
["#activeDay","#resetDay","#prizeDay"].forEach(id=>populateDays($(id)));
const pageInfo={game:["Licitație","Introduceți punctajul, selectați echipa și deschideți cutia."],prizes:["Premii","Administrați toate premiile."],days:["Zile","Vedeți premiile rămase și rezultatele."],teams:["Echipe","Administrați echipele participante."],history:["Istoric","Punctajele licitate sunt păstrate aici."],settings:["Setări","Controlați jocul și resetările."]};
function showPage(page){document.querySelectorAll("section[id$='Page']").forEach(x=>x.classList.add("hidden"));$("#"+page+"Page").classList.remove("hidden");document.querySelectorAll(".nav button").forEach(x=>x.classList.toggle("active",x.dataset.page===page));$("#pageTitle").textContent=pageInfo[page][0];$("#pageSubtitle").textContent=pageInfo[page][1];renderAll()}
document.querySelectorAll(".nav button").forEach(b=>b.addEventListener("click",()=>{if(!["game","chat"].includes(b.dataset.page)&&!currentAdmin)return showAuth("login");showPage(b.dataset.page)}));
function renderAll(){renderTeams();renderAuctionTeams();renderPrizes();renderDays();renderHistory();renderSettings()}
function teamVisual(name="",team=null){
 const n=name.toLowerCase();
 const rules=[
  {words:["roș","rosu","roş","red"],emoji:"🔴",main:"#ef3b4f",second:"#ff9d2f",rgb:"239,59,79"},
  {words:["albastr","blue"],emoji:"🔵",main:"#2589ff",second:"#39d8ff",rgb:"37,137,255"},
  {words:["verde","green"],emoji:"🟢",main:"#2ecb68",second:"#b6ef38",rgb:"46,203,104"},
  {words:["galben","yellow","aur"],emoji:"🟡",main:"#ffd12f",second:"#ff8f2d",rgb:"255,209,47"},
  {words:["mov","violet","purple"],emoji:"🟣",main:"#8b43ef",second:"#ff5ca8",rgb:"139,67,239"},
  {words:["portocal","orange"],emoji:"🟠",main:"#ff6b2c",second:"#ffcf38",rgb:"255,107,44"},
  {words:["roz","pink"],emoji:"💗",main:"#ff5ca8",second:"#ff9bc9",rgb:"255,92,168"},
  {words:["negru","black"],emoji:"⚫",main:"#34364d",second:"#777a96",rgb:"52,54,77"},
  {words:["alb","white"],emoji:"⚪",main:"#f1f2ff",second:"#b9c2ff",rgb:"241,242,255"}
 ];
 const detected=rules.find(r=>r.words.some(w=>n.includes(w)))||{emoji:"🏅",main:"#7b2be2",second:"#ff447b",rgb:"123,43,226"};
 if(!team)return detected;
 const color=team.color||detected.main;
 const rgb=hexToRgb(color)||detected.rgb;
 return {...detected,emoji:team.emoji||detected.emoji,main:color,second:lightenHex(color,32),rgb}
}
function hexToRgb(hex){const m=/^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex||"");return m?`${parseInt(m[1],16)},${parseInt(m[2],16)},${parseInt(m[3],16)}`:null}
function lightenHex(hex,amount){const m=/^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex||"");if(!m)return "#ff447b";const vals=m.slice(1).map(v=>Math.min(255,parseInt(v,16)+amount));return "#"+vals.map(v=>v.toString(16).padStart(2,"0")).join("")}
function applyTeamVisual(team){
 const v=teamVisual(team?.name||"",team);
 document.body.style.setProperty("--team-rgb",v.rgb);
 const stage=document.querySelector(".box-stage");
 if(stage){stage.style.setProperty("--team-main",v.main);stage.style.setProperty("--team-second",v.second);stage.style.setProperty("--team-rgb",v.rgb)}
}
function renderAuctionTeams(){
 const s=$("#auctionTeam"),old=s.value;
 s.innerHTML='<option value="">Selectați echipa</option>';
 state.teams.forEach(t=>{
  const o=document.createElement("option");o.value=t.id;
  const v=teamVisual(t.name,t);
  o.textContent=t.hideScore?`${v.emoji} ${t.name}`:`${v.emoji} ${t.name} — ${t.score} puncte`;
  s.appendChild(o)
 });
 if(old&&state.teams.some(t=>String(t.id)===old))s.value=old;
 applyTeamVisual(selectedTeam())
}
function selectedTeam(){return state.teams.find(t=>String(t.id)===$("#auctionTeam").value)}
function readBid(){const n=Math.floor(Number($("#auctionBid").value));return Number.isFinite(n)&&n>0?n:0}
document.querySelectorAll("[data-delta]").forEach(b=>b.addEventListener("click",()=>{const v=Math.max(0,readBid()+Number(b.dataset.delta));$("#auctionBid").value=v||"";bid=v}));
$("#auctionBid").addEventListener("input",()=>bid=readBid());$("#auctionTeam").addEventListener("change",()=>applyTeamVisual(selectedTeam()));
$("#finalizeBtn").addEventListener("click",()=>{
 bid=readBid();const team=selectedTeam();
 if(bid<=0)return alert("Introduceți punctajul licitat.");
 if(!team)return alert("Selectați echipa care a câștigat licitația.");
 if(!team.hideScore&&bid>team.score)return alert(`Această echipă are doar ${team.score} puncte disponibile.`);
 applyTeamVisual(team);
 $("#auctionPhase").classList.add("hidden");$("#countdownPhase").classList.remove("hidden");
 let n=3;$("#countdown").textContent=n;playNotes([392,440,494]);
 const timer=setInterval(()=>{n--;if(n>0){$("#countdown").textContent=n;beep(600)}else{clearInterval(timer);$("#countdownPhase").classList.add("hidden");$("#boxPhase").classList.remove("hidden");playNotes([523,659,784])}},800)
});
function choosePrize(){const arr=state.prizes[state.activeDay]||[];if(!arr.length)return null;if(state.mode==="manual"){const i=Math.min(state.manualIndex,arr.length-1);return{index:i,prize:arr[i]}}const used=state.used[state.activeDay]||[];let avail=arr.map((_,i)=>i).filter(i=>!used.includes(i));if(!avail.length){state.used[state.activeDay]=[];avail=arr.map((_,i)=>i)}const i=avail[Math.floor(Math.random()*avail.length)];return{index:i,prize:arr[i]}}
$("#boxWrap").addEventListener("click",()=>{
 if(opened)return;const r=choosePrize();if(!r)return alert("Nu există premii pentru această zi.");
 opened=true;const team=selectedTeam();applyTeamVisual(team);
 $("#boxWrap").classList.add("power-up");playBuildUp();
 setTimeout(()=>{
  $("#boxWrap").classList.remove("power-up");$("#boxWrap").classList.add("open");
  $("#prizeEmoji").textContent=r.prize.type==="negative"?"⚠️":teamVisual(team.name,team).emoji;
  state.used[state.activeDay]=[...new Set([...(state.used[state.activeDay]||[]),r.index])];
  if(!team.hideScore)team.score=Math.max(0,team.score-bid);
  state.logs.unshift({id:Date.now(),day:state.activeDay,teamId:team.id,team:team.name,bid,scoreApplied:!team.hideScore,prizeIndex:r.index,prize:r.prize.text,type:r.prize.type,date:new Date().toLocaleString("ro-RO")});
  save();
  if(r.prize.type==="negative")playDramaticSting();else playChampionFanfare();
  if(state.settings.confetti)megaCelebration(r.prize.type!=="negative");
  const scoreLine=team.hideScore?"":` • Puncte rămase: ${team.score}`;
  setTimeout(()=>{$("#message").innerHTML=`${r.prize.type==="negative"?"⚠️ PROVOCARE":"🏆 MOMENT DE CAMPION!"}<br>${teamVisual(team.name,team).emoji} ${team.name}: ${r.prize.text}<br><small>Punctaj licitat: ${bid}${scoreLine}</small>`},650)
 },1100)
});
$("#newRoundBtn").addEventListener("click",()=>{bid=0;opened=false;$("#auctionBid").value="";$("#auctionTeam").value="";$("#boxWrap").classList.remove("open","power-up");$("#message").textContent="Apasă pe cutie pentru a descoperi surpriza!";$("#boxPhase").classList.add("hidden");$("#countdownPhase").classList.add("hidden");$("#auctionPhase").classList.remove("hidden");renderAll()});
function renderPrizes(){const list=$("#prizeList");list.innerHTML="";Object.entries(state.prizes).forEach(([day,arr])=>arr.forEach((p,i)=>{const card=document.createElement("div");card.className="prize-card";card.innerHTML=`<div class="tag ${p.type==="negative"?"neg":""}">${p.type==="negative"?"PROVOCARE":"AVANTAJ"}</div><div class="prize-text">${p.text}</div><div class="day-tag">${DAYS[day]}</div><button class="icon-btn edit">✎</button><button class="icon-btn delete">🗑</button>`;card.querySelector(".edit").onclick=()=>openPrizeModal(day,i);card.querySelector(".delete").onclick=()=>{if(confirm("Ștergi acest premiu?")){state.prizes[day].splice(i,1);state.used[day]=[];save();renderAll()}};list.appendChild(card)}))}
$("#addPrizeBtn").onclick=()=>openPrizeModal(state.activeDay,null);
function openPrizeModal(day,index){editingPrize=index===null?null:{day,index};$("#prizeModalTitle").textContent=index===null?"Adaugă premiu":"Editează premiu";$("#prizeDay").value=day;const p=index===null?{text:"",type:"positive"}:state.prizes[day][index];$("#prizeText").value=p.text;$("#prizeType").value=p.type;$("#prizeModal").classList.remove("hidden")}
$("#cancelPrizeBtn").onclick=()=>$("#prizeModal").classList.add("hidden");
$("#savePrizeBtn").onclick=()=>{const text=$("#prizeText").value.trim(),day=$("#prizeDay").value,type=$("#prizeType").value;if(!text)return alert("Scrie premiul.");if(editingPrize){state.prizes[editingPrize.day].splice(editingPrize.index,1);state.prizes[day].push({text,type})}else state.prizes[day].push({text,type});state.used[day]=[];save();$("#prizeModal").classList.add("hidden");renderAll()};
function hiddenBidsForTeam(teamId){return state.logs.filter(l=>l.teamId===teamId&&!l.scoreApplied).reduce((sum,l)=>sum+Number(l.bid||0),0)}
const TEAM_EMOJIS=["🏅","🏆","⭐","🌟","🔥","⚡","🚀","🦁","🐯","🐺","🦊","🐻","🐼","🐨","🦄","🐉","🦅","🦈","🐬","🐙","🦋","🐝","🐞","🌈","☀️","🌙","❄️","🌊","🍀","🌸","🌺","🌻","🍉","🍓","🍒","🍋","🍊","🥝","🍭","🍩","🎯","🎲","🎮","🎸","🥁","🎺","⚽","🏀","🏐","🎾","🥇","👑","💎","❤️","💙","💚","💛","💜","🧡","🖤","🤍","🩷","🤎","🔴","🔵","🟢","🟡","🟣","🟠"];
let editingTeamId=null;
function renderEmojiGrid(selected=""){
 const grid=$("#emojiGrid");grid.innerHTML="";
 TEAM_EMOJIS.forEach(e=>{const b=document.createElement("button");b.type="button";b.className="emoji-option"+(e===selected?" selected":"");b.textContent=e;b.onclick=()=>{$("#teamEditEmoji").value=e;renderEmojiGrid(e)};grid.appendChild(b)})
}
function openTeamModal(team=null){
 editingTeamId=team?.id||null;
 $("#teamModalTitle").textContent=team?"Editează echipa":"Adaugă echipă";
 $("#teamEditName").value=team?.name||"";
 const visual=teamVisual(team?.name||"",team);
 $("#teamEditEmoji").value=team?.emoji||visual.emoji;
 $("#teamEditColor").value=team?.color||visual.main;
 $("#teamEditHidden").checked=team?team.hideScore:true;
 $("#teamEditScore").value=team?.score??50;
 const past=team?hiddenBidsForTeam(team.id):0;
 $("#pastBidInfo").innerHTML=past?`Există <strong>${past} puncte</strong> licitate anterior în modul ascuns. Alege cum trebuie interpretat noul punctaj.`:"Nu există puncte licitate anterior în modul ascuns.";
 document.querySelector('input[name="scoreMeaning"][value="current"]').checked=true;
 $("#scoreSetup").classList.toggle("hidden",$("#teamEditHidden").checked);
 renderEmojiGrid($("#teamEditEmoji").value);
 $("#teamModal").classList.remove("hidden")
}
function closeTeamModal(){$("#teamModal").classList.add("hidden");editingTeamId=null}
$("#teamEditHidden").onchange=e=>$("#scoreSetup").classList.toggle("hidden",e.target.checked);
$("#teamEditEmoji").oninput=e=>renderEmojiGrid(e.target.value);
$("#cancelTeamBtn").onclick=closeTeamModal;
$("#saveTeamBtn").onclick=()=>{
 const name=$("#teamEditName").value.trim();if(!name)return alert("Scrie numele echipei.");
 const hideScore=$("#teamEditHidden").checked;
 let team=state.teams.find(t=>t.id===editingTeamId);
 const isNew=!team;if(isNew)team={id:Date.now(),name,score:50,initial:50,hideScore:true,emoji:"",color:""};
 const wasHidden=team.hideScore;
 team.name=name;team.emoji=$("#teamEditEmoji").value.trim();team.color=$("#teamEditColor").value;team.hideScore=hideScore;
 if(!hideScore){
  const entered=Math.max(0,Math.floor(Number($("#teamEditScore").value)||0));
  const past=hiddenBidsForTeam(team.id);
  const meaning=document.querySelector('input[name="scoreMeaning"]:checked')?.value||"current";
  if(wasHidden&&past>0){
   if(meaning==="before"){team.initial=entered;team.score=Math.max(0,entered-past)}
   else{team.score=entered;team.initial=entered+past}
   state.logs.filter(l=>l.teamId===team.id&&!l.scoreApplied).forEach(l=>l.scoreApplied=true)
  }else{team.score=entered;team.initial=Math.max(entered,team.initial||entered)}
 }
 if(isNew)state.teams.push(team);
 save();closeTeamModal();renderAll()
};
function renderTeams(){
 const list=$("#teamList");list.innerHTML="";
 state.teams.forEach(t=>{
  const visual=teamVisual(t.name,t),row=document.createElement("div");row.className="card team-row";
  row.innerHTML=`<button class="team-emoji edit-team" title="Editează emoji, culoarea și punctajul"><span class="team-color-dot" style="background:${visual.main}"></span>${visual.emoji}</button>
  <input class="name" value="${t.name}">
  <div class="score-slot">${t.hideScore?'<div class="score-placeholder">Punctaj ascuns / nefolosit</div>':`<div class="score-editor"><input class="score score-input" type="number" min="0" value="${t.score}"><button class="icon-btn edit-team" title="Configurare punctaj">✎</button></div>`}</div>
  <label class="hidden-toggle"><input class="hide-score" type="checkbox" ${t.hideScore?"checked":""}> Punctaj ascuns</label>
  <button class="icon-btn delete">🗑</button>`;
  row.querySelector(".name").onchange=e=>{t.name=e.target.value.trim()||t.name;save();renderAll()};
  row.querySelectorAll(".edit-team").forEach(b=>b.onclick=()=>openTeamModal(t));
  const score=row.querySelector(".score");if(score)score.onchange=e=>{t.score=Math.max(0,Math.floor(Number(e.target.value)||0));save();renderAll()};
  row.querySelector(".hide-score").onchange=e=>{if(e.target.checked){t.hideScore=true;save();renderAll()}else openTeamModal(t)};
  row.querySelector(".delete").onclick=()=>{if(confirm("Ștergi echipa?")){state.teams=state.teams.filter(x=>x.id!==t.id);state.logs=state.logs.filter(x=>x.teamId!==t.id);save();renderAll()}};
  list.appendChild(row)
 })
}
$("#addTeamBtn").onclick=()=>openTeamModal();
function renderHistory(){const list=$("#historyList");list.innerHTML="";if(!state.logs.length){list.innerHTML='<div class="card muted">Nu există licitații în istoric.</div>';return}state.logs.forEach(l=>{const row=document.createElement("div");row.className="card history-row";row.innerHTML=`<strong>${l.team}</strong><div>${l.prize}<br><span class="small muted">${l.date}</span></div><span>${DAYS[l.day]}</span><strong>${l.bid} pct.<br><span class="small muted">${l.scoreApplied?"scăzut":"doar înregistrat"}</span></strong><button class="icon-btn edit" title="Editează punctajul licitat">✎</button><button class="icon-btn delete" title="Șterge licitația">🗑</button>`;row.querySelector(".edit").onclick=()=>editLogBid(l.id);row.querySelector(".delete").onclick=()=>deleteLog(l.id);list.appendChild(row)})}
function editLogBid(id){
 const l=state.logs.find(x=>x.id===id);if(!l)return;
 const value=prompt(`Corectează punctajul licitat de ${l.team}:`,String(l.bid));if(value===null)return;
 const newBid=Math.floor(Number(value));if(!Number.isFinite(newBid)||newBid<=0){alert("Punctajul trebuie să fie un număr întreg mai mare decât 0.");return}
 const team=state.teams.find(t=>t.id===l.teamId);
 if(l.scoreApplied&&team){
  const restored=team.score+l.bid;
  if(newBid>restored){alert(`Punctajul maxim posibil este ${restored}.`);return}
  team.score=restored-newBid
 }
 l.bid=newBid;save();renderAll()
}
function deleteLog(id){const l=state.logs.find(x=>x.id===id);if(!l||!confirm("Ștergi această licitație din istoric?"))return;const team=state.teams.find(t=>t.id===l.teamId);if(l.scoreApplied&&team)team.score+=l.bid;state.logs=state.logs.filter(x=>x.id!==id);const still=state.logs.some(x=>x.day===l.day&&x.prizeIndex===l.prizeIndex);if(!still)state.used[l.day]=(state.used[l.day]||[]).filter(i=>i!==l.prizeIndex);save();renderAll()}
function renderDays(){const wrap=$("#daysList");wrap.innerHTML="";Object.keys(DAYS).forEach(day=>{const arr=state.prizes[day]||[],used=state.used[day]||[],logs=state.logs.filter(l=>l.day===day);const card=document.createElement("div");card.className="card";const prizes=arr.map((p,i)=>`<div style="padding:8px 0;border-bottom:1px solid rgba(255,255,255,.06)"><strong>${used.includes(i)?"ALES":"RĂMAS"}</strong> — ${p.text}</div>`).join("");const results=logs.length?logs.map(l=>`<div style="margin-top:9px"><strong>${l.team}</strong> — ${l.bid} puncte — ${l.prize}</div>`).join(""):'<div class="muted">Nicio licitație în această zi.</div>';card.innerHTML=`<div class="actions"><h3>${DAYS[day]}</h3><button class="btn yellow reset-day">Reset zi</button></div><div class="small muted">Premii: ${arr.length} • Rămase: ${Math.max(0,arr.length-used.length)} • Alese: ${used.length}</div><div style="margin-top:12px">${prizes}</div><h4>Rezultate</h4>${results}`;card.querySelector(".reset-day").onclick=()=>resetDay(day);wrap.appendChild(card)})}
function renderSettings(){$("#activeDay").value=state.activeDay;$("#prizeMode").value=state.mode;$("#soundToggle").checked=state.settings.sound;$("#confettiToggle").checked=state.settings.confetti;const mp=$("#manualPrize");mp.innerHTML="";(state.prizes[state.activeDay]||[]).forEach((p,i)=>{const o=document.createElement("option");o.value=i;o.textContent=`${i+1}. ${p.text}`;mp.appendChild(o)});mp.value=state.manualIndex||0;$("#resetDay").value=state.activeDay}
$("#activeDay").onchange=e=>{state.activeDay=e.target.value;save();renderAll()};$("#prizeMode").onchange=e=>{state.mode=e.target.value;save()};$("#manualPrize").onchange=e=>{state.manualIndex=Number(e.target.value);save()};$("#soundToggle").onchange=e=>{state.settings.sound=e.target.checked;save()};$("#confettiToggle").onchange=e=>{state.settings.confetti=e.target.checked;save()};
function resetDay(day){if(!confirm(`Resetezi complet ziua „${DAYS[day]}”? Licitațiile zilei vor fi șterse.`))return;state.logs.filter(l=>l.day===day&&l.scoreApplied).forEach(l=>{const t=state.teams.find(x=>x.id===l.teamId);if(t)t.score+=l.bid});state.logs=state.logs.filter(l=>l.day!==day);state.used[day]=[];save();renderAll()}
$("#resetDayBtn").onclick=()=>resetDay($("#resetDay").value);$("#resetAllBtn").onclick=()=>{if(!confirm("Resetezi TOT jocul?"))return;state.logs=[];state.used={};save();renderAll()};
$("#fullscreenBtn").onclick=async()=>{const entering=!document.body.classList.contains("projector-mode");document.body.classList.toggle("projector-mode",entering);if(entering){showPage("game");try{await document.documentElement.requestFullscreen()}catch{}}else{try{if(document.fullscreenElement)await document.exitFullscreen()}catch{}}};
document.addEventListener("fullscreenchange",()=>{if(!document.fullscreenElement)document.body.classList.remove("projector-mode")});
function ctx(){return new (window.AudioContext||window.webkitAudioContext)()}
function note(c,f,start,dur,type="triangle",vol=.11){const o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(.001,c.currentTime+start);g.gain.linearRampToValueAtTime(vol,c.currentTime+start+.025);g.gain.exponentialRampToValueAtTime(.001,c.currentTime+start+dur);o.connect(g);g.connect(c.destination);o.start(c.currentTime+start);o.stop(c.currentTime+start+dur)}
function beep(f=500){if(!state.settings.sound)return;const c=ctx();note(c,f,0,.25,"square",.07)}
function playNotes(notes){if(!state.settings.sound)return;const c=ctx();notes.forEach((f,i)=>note(c,f,i*.16,.45))}
function playBuildUp(){if(!state.settings.sound)return;const c=ctx();[262,294,330,392,440,523].forEach((f,i)=>note(c,f,i*.13,.28,i%2?"square":"triangle",.07+i*.006))}
function playChampionFanfare(){
 if(!state.settings.sound)return;const c=ctx();
 const brass=[523,659,784,1047,784,1047,1175,1319,1568];
 brass.forEach((f,i)=>note(c,f,i*.14,.62,i<5?"sawtooth":"triangle",.13));
 [262,392,523].forEach(f=>note(c,f,0,2.2,"sine",.07));
 [330,494,659].forEach(f=>note(c,f,.72,1.65,"triangle",.075));
 [392,523,659,784].forEach(f=>note(c,f,1.48,1.35,"sawtooth",.08));
 setTimeout(()=>{const c2=ctx();[1047,1319,1568,2093].forEach((f,i)=>note(c2,f,i*.10,.7,"triangle",.12))},1550)
}
function playDramaticSting(){if(!state.settings.sound)return;const c=ctx();[392,370,330,294,262].forEach((f,i)=>note(c,f,i*.16,.5,"sawtooth",.09))}
function makeConfettiBurst(count,originX,good){const colors=good?["#ffd334","#ff5aa7","#43d65b","#3bd8ff","#fff","#8b43ef"]:["#ff4d5a","#ff9b2f","#fff"];for(let i=0;i<count;i++){const e=document.createElement("div");e.className="confetti";e.style.left=(originX+(Math.random()-.5)*22)+"vw";e.style.background=colors[Math.floor(Math.random()*colors.length)];e.style.width=(7+Math.random()*10)+"px";e.style.height=(10+Math.random()*18)+"px";e.style.animationDuration=(2.3+Math.random()*1.8)+"s";e.style.animationDelay=Math.random()*.35+"s";document.body.appendChild(e);setTimeout(()=>e.remove(),4800)}}
function fireworks(good){const colors=good?["#ffd334","#ff5aa7","#43d65b","#3bd8ff","#fff"]:["#ff4d5a","#ff9b2f"];for(let b=0;b<(good?8:3);b++){const x=15+Math.random()*70,y=15+Math.random()*45;for(let i=0;i<24;i++){const p=document.createElement("div"),a=(Math.PI*2*i)/24,d=45+Math.random()*95;p.className="firework";p.style.left=x+"vw";p.style.top=y+"vh";p.style.background=colors[Math.floor(Math.random()*colors.length)];p.style.setProperty("--dx",Math.cos(a)*d+"px");p.style.setProperty("--dy",Math.sin(a)*d+"px");p.style.animationDelay=(b*.15)+"s";document.body.appendChild(p);setTimeout(()=>p.remove(),2200)}}}
function megaCelebration(good){makeConfettiBurst(good?180:70,25,good);makeConfettiBurst(good?180:70,75,good);setTimeout(()=>makeConfettiBurst(good?140:50,50,good),450);fireworks(good)}
updateAdminUI();renderAll();showPage("game");

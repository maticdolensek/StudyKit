"use strict";
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem("sk-"+k))??d}catch{return d}};
const save=(k,v)=>{try{localStorage.setItem("sk-"+k,JSON.stringify(v))}catch{}};
const el=(tag,props={},...kids)=>{const e=Object.assign(document.createElement(tag),props);e.append(...kids);return e};
const today=()=>{const d=new Date();return new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10)};
const daysTo=s=>Math.round((Date.parse(s)-Date.parse(today()))/864e5);
const when=n=>n===0?"today":n>0?`in ${n} day${n>1?"s":""}`:`${-n} day${n<-1?"s":""} ago`;
const num=(v,min,max,name)=>{const n=Number(v);if(String(v).trim()===""||!Number.isFinite(n)||n<min||n>max)throw Error(`${name} must be a number from ${min} to ${max}.`);return n};
const need=(v,name)=>{v=v.trim();if(!v)throw Error(`Enter ${name}.`);return v};
const DAYS=["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"];
let tasks=load("tasks",[]), exams=load("exams",[]), classes=load("classes",[]);
document.documentElement.classList.add("js");

/* Navigation and theme */
function route(){
  const hash=location.hash.slice(1); if(hash==="main")return;
  const id=$$(".view").some(v=>v.id===hash)?hash:"home";
  $$(".view").forEach(v=>v.classList.toggle("on",v.id===id));
  $$("nav a").forEach(a=>a.hash==="#"+id?a.setAttribute("aria-current","page"):a.removeAttribute("aria-current"));
  $("#nav").classList.remove("open"); $("#menu").setAttribute("aria-expanded",false);
  document.title=id==="home"?"StudyKit: free grade, GPA and study planning tools":$("#h-"+id).textContent+" | StudyKit";
  if(hash){scrollTo(0,0);$("#h-"+id).focus({preventScroll:true})}
}
addEventListener("hashchange",route);
$("#menu").onclick=e=>e.target.setAttribute("aria-expanded",$("#nav").classList.toggle("open"));
const themeLabel=()=>$("#theme").textContent=document.documentElement.dataset.theme==="dark"?"Light mode":"Dark mode";
$("#theme").onclick=()=>{const t=document.documentElement.dataset.theme==="dark"?"light":"dark";document.documentElement.dataset.theme=t;save("theme",t);themeLabel()};

/* Calculators */
const LETTERS={us:{"A+":4,A:4,"A-":3.7,"B+":3.3,B:3,"B-":2.7,"C+":2.3,C:2,"C-":1.7,"D+":1.3,D:1,"D-":.7,F:0},five:{A:5,B:4,C:3,D:2,F:0}};
LETTERS.plus={...LETTERS.us,"A+":4.3};
const pctPoints=p=>[[93,4],[90,3.7],[87,3.3],[83,3],[80,2.7],[77,2.3],[73,2],[70,1.7],[67,1.3],[63,1],[60,.7]].find(([m])=>p>=m)?.[1]??0;
function gradeField(){
  const s=$("#scale").value, label=s==="pct"?"Percentage":s==="ten"?"Grade points (0–10)":"Grade";
  const input=LETTERS[s]?el("select",{className:"v"},...Object.keys(LETTERS[s]).map(k=>el("option",{textContent:k}))):el("input",{className:"v",type:"number",step:"any",inputMode:"decimal"});
  return el("label",{className:"gf"},label,input);
}
function addRow(kind){
  const box=$(`#${kind}Rows`), field=(t,c,type,value="")=>el("label",{},t,el("input",{className:c,type,value,step:"any"}));
  const row=el("div",{className:"row"},field(kind==="g"?"Name (optional)":"Course (optional)","n","text"),
    kind==="g"?field("Grade (0–100)","v","number"):gradeField(),
    field(kind==="g"?"Weight":"Credits","w","number","1"),
    el("button",{type:"button",className:"alt",textContent:"Remove",onclick:()=>{if(box.children.length>1)row.remove()}}));
  box.append(row);
}
function weighted(kind,value){
  let total=0,weight=0;
  $$(`#${kind}Rows .row`).forEach((r,i)=>{
    const w=num(r.querySelector(".w").value,.01,1000,`Row ${i+1} ${kind==="g"?"weight":"credits"}`);
    total+=value(r.querySelector(".v").value,i)*w; weight+=w;
  });
  return total/weight;
}
$$("[data-add]").forEach(b=>b.onclick=()=>addRow(b.dataset.add));
$("#scale").onchange=()=>{$$("#pRows .gf").forEach(f=>f.replaceWith(gradeField()));$("#gpa output").textContent=""};

/* Form actions */
const actions={
  grades:()=>`Average: ${weighted("g",(v,i)=>num(v,0,100,`Row ${i+1} grade`)).toFixed(2)}%`,
  exam(){const max=num($("#eMax").value,.01,1e6,"Maximum points"),got=num($("#eGot").value,0,max,"Points earned");return `Score: ${(got/max*100).toFixed(2)}%`},
  gpa(){const s=$("#scale").value,top={us:4,plus:4.3,pct:4,five:5,ten:10}[s];
    const g=weighted("p",(v,i)=>LETTERS[s]?LETTERS[s][v]:s==="pct"?pctPoints(num(v,0,100,`Row ${i+1} percentage`)):num(v,0,10,`Row ${i+1} grade points`));
    return `GPA: ${g.toFixed(2)} out of ${top.toFixed(1)}`},
  planner(f){tasks.push({sub:need($("#sub").value,"a subject"),task:need($("#task").value,"a task"),due:need($("#due").value,"a valid deadline"),done:false});save("tasks",tasks);f.reset();render()},
  countdown(f){const name=need($("#xName").value,"an exam name"),date=need($("#xDate").value,"a valid date");
    if(daysTo(date)<0)throw Error("Choose today or a future date.");exams.push({name,date});save("exams",exams);f.reset();render()},
  timetable(f){const c={day:+$("#day").value,from:need($("#from").value,"a start time"),to:need($("#to").value,"an end time"),name:need($("#cls").value,"a class name"),room:$("#room").value.trim()};
    if(c.to<=c.from)throw Error("End time must be after start time.");
    const clash=classes.find(x=>x.day===c.day&&c.from<x.to&&c.to>x.from);if(clash)throw Error(`This overlaps with ${clash.name}.`);
    classes.push(c);save("classes",classes);const d=c.day;f.reset();$("#day").value=d;render()},
  timer(){const s=num($("#study").value,1,180,"Study minutes"),b=num($("#brk").value,1,60,"Break minutes");cfg={s,b};save("timer",cfg);setPhase(false);return "Saved."}
};
$$("form").forEach(f=>f.onsubmit=e=>{
  e.preventDefault();const err=f.querySelector(".err"),out=f.querySelector("output");err.textContent=out.textContent="";
  try{out.textContent=actions[f.dataset.form](f)??""}catch(x){err.textContent=x.message}
});

/* Lists and dashboard */
const remove=(list,key,item,label)=>el("button",{className:"alt",textContent:"Delete",ariaLabel:"Delete "+label,onclick:()=>{list.splice(list.indexOf(item),1);save(key,list);render()}});
function fill(sel,items,empty){$(sel).replaceChildren(...(items.length?items:[el("li",{textContent:empty})]))}
function render(){
  tasks.sort((a,b)=>a.done-b.done||a.due.localeCompare(b.due));exams.sort((a,b)=>a.date.localeCompare(b.date));classes.sort((a,b)=>a.from.localeCompare(b.from));
  fill("#tasks",tasks.map(t=>el("li",{className:t.done?"done":""},
    el("input",{type:"checkbox",checked:t.done,ariaLabel:"Done: "+t.task,onchange:e=>{t.done=e.target.checked;save("tasks",tasks);render()}}),
    el("span",{},`${t.sub}: ${t.task}`,el("br"),el("small",{textContent:`Due ${t.due} (${when(daysTo(t.due))})`})),remove(tasks,"tasks",t,t.task))),"No tasks yet. Add your first one above.");
  fill("#exams",exams.map(x=>el("li",{},el("span",{},el("strong",{textContent:x.name}),el("br"),`${x.date}: ${when(daysTo(x.date))}`),remove(exams,"exams",x,x.name))),"No exams yet. Add a date above.");
  $("#week").replaceChildren(...DAYS.map((d,i)=>{const list=classes.filter(c=>c.day===i);
    return el("div",{className:"day"},el("h3",{textContent:d}),...(list.length?list.map(c=>el("div",{},el("span",{textContent:`${c.from}–${c.to} ${c.name}${c.room?" ("+c.room+")":""}`}),remove(classes,"classes",c,c.name))):[el("small",{textContent:"No classes"})]))}));
  const next=exams.find(x=>daysTo(x.date)>=0),log=load("log",{}),n=(new Date().getDay()+6)%7;
  $("#stats").replaceChildren(...[["Open tasks",tasks.filter(t=>!t.done).length],["Next exam",next?when(daysTo(next.date)):"None set"],["Classes today",classes.filter(c=>c.day===n).length],["Minutes studied today",log.date===today()?log.min:0]].map(([k,v])=>el("div",{},el("dt",{textContent:k}),el("dd",{textContent:v}))));
}

/* Timer: uses an end time so it stays accurate in background tabs */
let cfg=load("timer",{s:25,b:5}),isBreak=false,left=0,end=0,tick=null,audio;
const length=()=>(isBreak?cfg.b:cfg.s)*60000;
function draw(){const s=Math.ceil(left/1000);$("#clock").textContent=`${String(Math.floor(s/60)).padStart(2,"0")}:${String(s%60).padStart(2,"0")}`;$("#phase").textContent=isBreak?"Break":"Study";$("#bar").value=1-left/length()}
function stop(){clearInterval(tick);tick=null;$("#start").textContent="Start"}
function setPhase(b){stop();isBreak=b;left=length();$("#tmsg").textContent="";draw()}
function beep(){if(!audio)return;const o=audio.createOscillator();o.connect(audio.destination);o.frequency.value=880;o.start();o.stop(audio.currentTime+.6)}
function update(){
  left=Math.max(0,end-Date.now());draw();if(left)return;
  if(!isBreak){const l=load("log",{});save("log",{date:today(),min:(l.date===today()?l.min:0)+cfg.s});render()}
  beep();setPhase(!isBreak);$("#tmsg").textContent=isBreak?"Study session complete. Press Start for your break.":"Break over. Press Start to study.";
}
$("#start").onclick=()=>{
  if(tick){update();if(tick)stop();return}
  try{audio??=new AudioContext()}catch{} audio?.resume();
  end=Date.now()+left;tick=setInterval(update,250);$("#start").textContent="Pause";$("#tmsg").textContent="";
};
$("#reset").onclick=()=>setPhase(isBreak);
$("#skip").onclick=()=>setPhase(!isBreak);

$("#wipe").onclick=e=>{const b=e.target;if(!b.dataset.sure){b.dataset.sure=1;b.textContent="Press again to delete everything";return}
  try{Object.keys(localStorage).filter(k=>k.startsWith("sk-")).forEach(k=>localStorage.removeItem(k))}catch{}location.reload()};

$("#day").append(...DAYS.map((d,i)=>el("option",{value:i,textContent:d})));
$("#study").value=cfg.s;$("#brk").value=cfg.b;
addRow("g");addRow("g");addRow("p");addRow("p");
setPhase(false);themeLabel();render();route();
document.addEventListener("visibilitychange",()=>{if(!document.hidden)render()});
if("serviceWorker" in navigator)addEventListener("load",()=>navigator.serviceWorker.register("service-worker.js").catch(()=>{}));

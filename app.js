import { CreateMLCEngine } from "https://esm.run/@mlc-ai/web-llm";

const MODELS = [
  {id:"Qwen2.5-0.5B-Instruct-q4f16_1-MLC",name:"Qwen 2.5 0.5B · 가벼움"},
  {id:"Llama-3.2-1B-Instruct-q4f16_1-MLC",name:"Llama 3.2 1B"},
  {id:"Qwen2.5-1.5B-Instruct-q4f16_1-MLC",name:"Qwen 2.5 1.5B · 고성능"}
];
const $=id=>document.getElementById(id);
const STORE="aihub_selected_model_v1";
let engine=null,loadedId="",busy=false;
let history=[{role:"system",content:"You are a helpful assistant. Answer in the user's language."}];
const modelName=id=>MODELS.find(m=>m.id===id)?.name||id;
function fillSelect(id){$(id).innerHTML=MODELS.map(m=>'<option value="'+m.id+'">'+m.name+'</option>').join("");}
["model","modelA","modelB","multiA","multiB"].forEach(fillSelect);
const saved=localStorage.getItem(STORE);
$("model").value=MODELS.some(m=>m.id===saved)?saved:MODELS[0].id;
$("modelA").value=MODELS[0].id;$("modelB").value=MODELS[1].id;
$("multiA").value=MODELS[0].id;$("multiB").value=MODELS[1].id;
$("model").addEventListener("change",()=>{localStorage.setItem(STORE,$("model").value);});
function status(s){$("status").textContent=s;}
function addBubble(role,text){const el=document.createElement("div");el.className="bubble "+role;el.textContent=text;$("chatlog").appendChild(el);$("chatlog").scrollTop=$("chatlog").scrollHeight;return el;}
async function getEngine(id){
  if(!("gpu" in navigator))throw new Error("이 브라우저는 WebGPU를 지원하지 않습니다. Android에서는 최신 Chrome을 사용해 보세요.");
  if(engine&&loadedId===id)return engine;
  if(engine){try{await engine.unload();}catch(e){}engine=null;loadedId="";}
  status("모델 다운로드 및 초기화 중 · 처음에는 시간이 걸릴 수 있습니다.");
  engine=await CreateMLCEngine(id,{initProgressCallback:p=>status(p?.text||"모델 준비 중...")});
  loadedId=id;status(modelName(id)+" 준비 완료");return engine;
}
async function ask(prompt,id,messages){
  if(busy)throw new Error("다른 응답을 기다리는 중입니다.");
  busy=true;
  try{
    const e=await getEngine(id);status(modelName(id)+" 답변 생성 중...");
    const result=await e.chat.completions.create({messages:messages||[{role:"user",content:prompt}],temperature:.7,max_tokens:1200});
    const answer=result.choices?.[0]?.message?.content||"응답이 비어 있습니다.";
    status("완료 · "+modelName(id));return answer;
  }finally{busy=false;}
}
$("load").onclick=async()=>{if(busy)return;try{await ask("안녕하세요. 짧게 인사해 주세요.",$("model").value);}catch(e){status("오류: "+e.message);}};
$("send").onclick=sendChat;
$("prompt").addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();sendChat();}});
async function sendChat(){
  const input=$("prompt"),text=input.value.trim();if(!text||busy)return;
  input.value="";if($("chatlog").children.length===1&&$("chatlog").firstElementChild.classList.contains("muted"))$("chatlog").innerHTML="";
  addBubble("user",text);history.push({role:"user",content:text});
  const waiting=addBubble("assistant","생각 중...");
  try{const answer=await ask("",$("model").value,history);waiting.textContent=answer;history.push({role:"assistant",content:answer});}
  catch(e){waiting.textContent="오류: "+e.message;history.pop();status("오류");}
}
$("clear").onclick=()=>{history=[{role:"system",content:"You are a helpful assistant. Answer in the user's language."}];$("chatlog").innerHTML='<div class="muted">대화를 시작해 보세요.</div>';};
async function runCompare(id,p,target){$(target).textContent="모델 준비 중...";try{const a=await ask(p,id);$(target).textContent=a;return a;}catch(e){$(target).textContent="오류: "+e.message;throw e;}}
$("arenaRun").onclick=async()=>{
 const p=$("arenaPrompt").value.trim();if(!p||busy)return;
 $("answerA").textContent="대기 중...";$("answerB").textContent="대기 중...";$("nameA").textContent="모델 비공개";$("nameB").textContent="모델 비공개";
 try{await runCompare($("modelA").value,p,"answerA");await runCompare($("modelB").value,p,"answerB");status("비교 완료 · 모델을 공개하려면 버튼을 누르세요.");}catch(e){}
};
$("reveal").onclick=()=>{$("nameA").textContent=modelName($("modelA").value);$("nameB").textContent=modelName($("modelB").value);};
$("multiRun").onclick=async()=>{
 const p=$("multiPrompt").value.trim();if(!p||busy)return;
 $("multiNameA").textContent=modelName($("multiA").value);$("multiNameB").textContent=modelName($("multiB").value);
 try{await runCompare($("multiA").value,p,"multiAnswerA");await runCompare($("multiB").value,p,"multiAnswerB");}catch(e){}
};
document.querySelectorAll("[data-tab]").forEach(b=>b.addEventListener("click",()=>{
 document.querySelectorAll("[data-tab]").forEach(x=>x.classList.toggle("active",x===b));
 ["chat","arena","multi"].forEach(id=>$(id).classList.toggle("hidden",id!==b.dataset.tab));
}));

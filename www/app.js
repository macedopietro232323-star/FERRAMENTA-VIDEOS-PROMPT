const $=i=>document.getElementById(i);
const PERS=`PERSONAGEM: homem brasileiro de 45 a 55 anos, maduro, atraente e confiante. Formato vertical 9:16, realista, alta qualidade.`;
const RULES1=`Você analisa um vídeo de referência de TikTok (você recebe quadros do vídeo e o áudio, ou o vídeo inteiro). Seja curto e objetivo.
Responda SOMENTE JSON com as chaves: transcricao (o que se ouve, resumido se for longo), roteiro (gancho, conflito, virada, pedido final, em poucas linhas), visual (cenário, luz, roupa, enquadramento, em poucas linhas). Tudo em português, cada valor em texto simples.`;
const rules2=(nf,na)=>{const ks=["foto_principal"];for(let i=1;i<=nf;i++)ks.push("foto_alt"+i);ks.push("animacao");for(let i=1;i<=na;i++)ks.push("anim_alt"+i);ks.push("fala");
 return `Você cria prompts para vídeos de TikTok com um homem brasileiro gerado por IA.
${PERS}
Você recebe a análise em texto de um vídeo de referência (o que ele fala, roteiro e visual). Adapte a ideia, nunca copie a cena nem a identidade.
Seja CONCISO: cada prompt de foto com até 90 palavras; cada animação com até 80 palavras, incluindo a fala (fala com até 35 palavras).
foto_principal: prompt COMPLETO e INDEPENDENTE (o gerador de imagem não tem memória): descreva o homem (cabelo, barba, pele, roupa), o cenário e a luz, baseados no visual descrito.
`+(nf?`foto_alt1 a foto_alt${nf}: cada uma também COMPLETA e INDEPENDENTE, repetindo a descrição do homem, do cenário e da luz; mude só pose, expressão, ângulo da câmera e posição das mãos.
`:"")+`animacao (Google Flow, usando a foto principal): ele fala olhando direto para a câmera, voz calma, grave e natural, português do Brasil, gestos sutis, câmera quase parada, sem cortes, sem música. Inclua a fala: simples, curta (público de 40 a 70 anos), tom caloroso com exclusividade e cobrança carinhosa, pedindo seguir + curtir + comentar, terminando com pedido de comentário simples ("oi", "eu quero", "tô aqui").
`+(na?`anim_alt1 a anim_alt${na}: mesma foto principal e mesmo estilo; mude a fala (texto diferente em cada uma) e os gestos sutis.
`:"")+`PROIBIDO: mencionar WhatsApp ou botão verde; prometer dinheiro, passagem, moradia ou relacionamento real; sugerir que o personagem é uma pessoa real disponível para a espectadora.
Responda SOMENTE JSON com as chaves: ${ks.join(", ")} (fala = só o texto falado da animação principal). Tudo em português, cada valor em texto simples.`};
const LRULES=`Você escreve legendas de alta conversão para TikTok. Público: mulheres de 40 a 70 anos.
Linguagem extremamente simples e direta, frases curtas. Estrutura: cobrança/atenção + pedido claro de seguir + curtir + comentar. Crie sensação de exclusividade ou cobrança emocional leve. Nunca mencione WhatsApp. Não prometa dinheiro, passagem, moradia nem relacionamento real. Termine incentivando um comentário fácil ("oi", "eu quero", "tô aqui"). Pode usar poucos emojis.
Responda SOMENTE JSON com as chaves: principal, extra1, extra2 (textos simples). As duas extras devem ter abordagens diferentes da principal.`;
const nv=o=>{const n={},add=(k,t)=>{if(k in o)n[k]=t};
 add("transcricao","O que ele fala");add("roteiro","Roteiro");add("visual","Visual");add("foto_principal","Foto principal");
 for(let i=1;i<=9;i++)add("foto_alt"+i,"Foto alternativa "+i);
 add("animacao","Animação (Google Flow)");
 for(let i=1;i<=9;i++)add("anim_alt"+i,"Animação alternativa "+i);
 add("legenda","Legenda pronta (sorteio)");
 for(let i=1;i<=9;i++)add("legenda"+i,"Legenda "+i+" (sorteio)");
 return n};
const NL={principal:"Legenda principal",extra1:"Legenda extra 1",extra2:"Legenda extra 2"};
const MAXMB=14,LITEMAX=60,PRO="gemini-flash-latest",LITE="gemini-flash-lite-latest",DEF=LITE;
const ls=(k,v)=>{try{return v===undefined?localStorage.getItem(k):localStorage.setItem(k,v)}catch(e){return null}};
const jget=k=>{try{return JSON.parse(ls(k))}catch(e){return null}};
let fala=ls("fala")||"",pvUrl=null;
const wait=ms=>new Promise(s=>setTimeout(s,ms));
function toast(t){const e=$("toast");e.textContent=t;e.className="on";clearTimeout(toast.t);toast.t=setTimeout(()=>e.className="",1800)}
function say(el,t,err,live){el.textContent=t;el.className="msg"+(err?" err":"");el.dataset.m=live?t:""}
function copy(t,b){const d=()=>{if(b){const o=b.textContent;b.textContent="Copiado";setTimeout(()=>b.textContent=o,1500)}else toast("Copiado")};
 const fb=()=>{const a=document.createElement("textarea");a.value=t;document.body.appendChild(a);a.select();document.execCommand("copy");a.remove();d()};
 if(navigator.clipboard)navigator.clipboard.writeText(t).then(d,fb);else fb()}
const txt=v=>typeof v==="string"?v:JSON.stringify(v,null,1);
const BAD=/whats\w*|bot[aã]o verde|casament|casar\b|esposo|esposa|marido|namorad|alian[cç]a|ficar juntos|\bpix\b|dinheiro|passagem|moradia/i;
const chk=o=>{const m=Object.keys(o).filter(k=>!["transcricao","roteiro","visual"].includes(k)).map(k=>txt(o[k]||"")).join("\n").match(BAD);return m?m[0]:""};
function show(o,N,out,sk){out.innerHTML="";
 const bar=document.createElement("div");bar.className="bar";
 const all=document.createElement("button");all.className="cp";all.textContent="Copiar tudo";
 all.onclick=()=>copy(Object.keys(N).filter(k=>o[k]).map(k=>N[k]+"\n"+txt(o[k])).join("\n\n"),all);
 const clr=document.createElement("button");clr.className="cp";clr.textContent="Limpar";
 clr.onclick=()=>{out.innerHTML="";ls(sk,"")};
 bar.append(all,clr);out.appendChild(bar);
 for(const k in N){if(!o[k])continue;const v=txt(o[k]);
  const c=document.createElement("div");c.className="card";
  const h=document.createElement("div");h.className="hd";h.innerHTML="<span></span>";h.firstChild.textContent=N[k];
  const b=document.createElement("button");b.className="cp";b.textContent="Copiar";b.onclick=()=>copy(v,b);h.appendChild(b);
  const p=document.createElement("pre");p.textContent=v;c.append(h,p);out.appendChild(c)}
 ls(sk,JSON.stringify(o))}
/* configurações */
$("key").value=ls("key")||"";$("mod").value=ls("mod")||DEF;
const sheet=$("sheet"),openS=v=>sheet.classList.toggle("open",v);
$("cfg").onclick=()=>openS(true);$("cl").onclick=()=>openS(false);
sheet.onclick=e=>{if(e.target===sheet)openS(false)};
$("eye").onclick=()=>{const k=$("key"),s=k.type=="password";k.type=s?"text":"password";$("eye").textContent=s?"Ocultar":"Mostrar"};
const KEYRE=/^AIza[\w-]{30,}$/;
$("paste").onclick=async()=>{try{const t=(await navigator.clipboard.readText()||"").trim().replace(/["'\s]/g,"");if(t){$("key").value=t;toast("Colado")}else toast("Nada copiado ainda")}catch(e){toast("Cole manualmente no campo")}};
document.addEventListener("visibilitychange",async()=>{if(document.hidden||!sheet.classList.contains("open")||$("key").value)return;
 try{const t=(await navigator.clipboard.readText()||"").trim();if(KEYRE.test(t)){$("key").value=t;toast("Chave colada. Toque em Salvar")}}catch(e){}});
$("sv").onclick=()=>{ls("key",$("key").value.trim().replace(/["'\s]/g,""));ls("mod",$("mod").value.trim()||DEF);openS(false);toast("Configurações salvas")};
if(!ls("key"))openS(true);
/* abas */
function tab(n){for(const i of [1,2,3,4,5]){$("p"+i).hidden=n!=i;$("t"+i).className=n==i?"on":""}ls("tab",n);
 if(n==2&&!$("ltema").value.trim()&&fala)$("ltema").value=fala;if(n==4)renderList("gal");if(n==5)renderList("dra");
 $("t"+n).scrollIntoView({inline:"center",block:"nearest"});window.scrollTo(0,0)}
[1,2,3,4,5].forEach(i=>$("t"+i).onclick=()=>tab(i));
/* detalhes e rascunhos */
const setDet=()=>{$("dbox").hidden=!$("det").checked;ls("det",$("det").checked?"1":"0")};
$("det").checked=ls("det")=="1";$("tema").value=ls("tema")||"";$("ltema").value=ls("ltema")||"";setDet();
$("det").onchange=setDet;$("tema").oninput=()=>ls("tema",$("tema").value);$("ltema").oninput=()=>ls("ltema",$("ltema").value);
/* opções extras (opcional): variantes de foto, de animação e legendas do sorteio */
const exb=document.createElement("div");
const opts=(n,d)=>Array.from({length:n+1},(_,i)=>'<option value="'+i+'">'+i+'</option>').join("");
exb.innerHTML='<label class="sw"><span>Opções extras</span><input id="ex" type="checkbox"><i></i></label><div id="exbox" hidden><label class="l">Fotos variantes</label><select id="nfa">'+opts(3)+'</select><label class="l">Animações variantes</label><select id="nan">'+opts(3)+'</select><label class="l">Legendas (sorteio)</label><select id="nlg">'+opts(5)+'</select></div>';
$("dbox").after(exb);
$("ex").checked=ls("ex")=="1";$("nfa").value=ls("nfa")||"2";$("nan").value=ls("nan")||"0";$("nlg").value=ls("nlg")||"3";
const setEx=()=>{$("exbox").hidden=!$("ex").checked;ls("ex",$("ex").checked?"1":"0")};setEx();
$("ex").onchange=setEx;["nfa","nan","nlg"].forEach(i=>$(i).onchange=()=>ls(i,$(i).value));
const extras=()=>{const e=$("ex").checked;return {nf:e?+$("nfa").value||0:0,na:e?+$("nan").value||0:0,nl:e?+$("nlg").value||0:0}};
/* escolha do vídeo */
let curFile=null;
function showPreview(f){const pv=$("pv"),m=$("meta");
 if(pvUrl)URL.revokeObjectURL(pvUrl);pvUrl=null;curFile=f||null;$("gsave").hidden=!f;
 if(!f){pv.hidden=m.hidden=true;return}
 pvUrl=URL.createObjectURL(f);pv.src=pvUrl;pv.hidden=false;
 const mb=f.size/1048576;m.hidden=false;m.textContent=f.name+" · "+mb.toFixed(1)+" MB";
 if(mb>LITEMAX)say($("st"),"Esse vídeo passa de "+LITEMAX+" MB. Exporte em 720p ou corte um trecho menor.",1);
 else if(mb>MAXMB)say($("st"),"Vídeo grande: vou tentar o modo leve (quadros + áudio). Vídeos curtos são mais rápidos.");
 else say($("st"),"")}
$("vid").onchange=()=>showPreview($("vid").files[0]);
/* chamada ao Gemini com tentativas (opt.lite = modelo leve primeiro; opt.low = vídeo/imagem em baixa resolução) */
async function gem(parts,sys,el,tmo,opt){
 opt=opt||{};
 const key=ls("key"),mod=ls("mod")||DEF;
 if(!key){openS(true);throw new Error("Cole sua chave em ⚙ Configurações.")}
 if(navigator.onLine===false)throw new Error("Sem internet. Conecte e tente de novo.");
 const ms=opt.lite?[LITE,LITE,mod===LITE?PRO:mod]:[mod,mod,mod===LITE?PRO:LITE];let st=0,em="",lean=true;
 for(let i=0;i<3;i++){
  if(i)say(el,"O Google está ocupado. Tentando de novo...",0,1);
  const gc={responseMimeType:"application/json"};
  if(lean){gc.thinkingConfig={thinkingBudget:0};if(opt.low)gc.mediaResolution="MEDIA_RESOLUTION_LOW"}
  let r;const ac=new AbortController(),to=setTimeout(()=>ac.abort(),tmo);
  try{r=await fetch("https://generativelanguage.googleapis.com/v1beta/models/"+encodeURIComponent(ms[i])+":generateContent",{method:"POST",signal:ac.signal,headers:{"Content-Type":"application/json","x-goog-api-key":key},body:JSON.stringify({systemInstruction:{parts:[{text:sys}]},contents:[{parts}],generationConfig:gc})})}
  catch(e){clearTimeout(to);st=-1;if(i<2)await wait(2000);continue}
  clearTimeout(to);
  if(r.ok){let j=null;try{j=await r.json()}catch(e){}
   const p=j&&j.candidates&&j.candidates[0]&&j.candidates[0].content&&j.candidates[0].content.parts;
   if(!p){st=-3;break}
   try{let t=p.map(x=>x.text||"").join("");t=t.slice(t.indexOf("{"),t.lastIndexOf("}")+1);return JSON.parse(t)}catch(e){st=-2;continue}}
  st=r.status;try{em=(await r.json()).error.message||""}catch(e){em=""}
  if(st==400&&lean){lean=false;i--;continue}
  if(![429,500,503].includes(st))break;
  await wait(2500*(i+1))}
 throw new Error(st==-1?"Sem resposta do Google. Verifique a internet e tente de novo.":st==-2?"A resposta veio incompleta. Toque de novo para tentar.":st==-3?"O Google não gerou resposta para esse conteúdo. Tente outro vídeo.":st==429?"Limite gratuito atingido. Espere um pouco e tente de novo.":(st==503||st==500)?"O Google está sobrecarregado agora. Tente de novo em 1 minuto.":st==404?"Modelo não encontrado. Troque o modelo em ⚙ Configurações.":(/api key/i.test(em)||st==403)?"Chave inválida ou sem permissão. Confira em ⚙ Configurações.":"Erro "+st+(em?" ("+em.slice(0,90)+")":""))}
/* execução com cronômetro (uma geração por vez, tela acesa) */
async function run(btn,el,label,fn){
 if(btn.disabled)return;if(run.b)return toast("Aguarde terminar a outra geração");
 run.b=1;btn.disabled=true;btn.textContent="Gerando...";
 let wl=null;try{if(navigator.wakeLock)wl=await navigator.wakeLock.request("screen")}catch(e){}
 const t0=Date.now(),iv=setInterval(()=>{if(el.dataset.m)el.textContent=el.dataset.m+" ("+Math.round((Date.now()-t0)/1000)+"s)"},1000);
 try{await fn()}catch(e){say(el,e.message||"Não consegui gerar. Tente de novo.",1)}
 clearInterval(iv);try{if(wl)wl.release()}catch(e){}run.b=0;btn.disabled=false;btn.textContent=label}
const b64=f=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result.split(",")[1]);r.onerror=()=>no(new Error("Não consegui ler o vídeo."));r.readAsDataURL(f)});
/* modo leve: 6 quadros pequenos + áudio mono 16 kHz (até 60 s). Se algo falhar, devolve null e o app manda o vídeo inteiro */
function frames(f){return new Promise((ok,no)=>{const u=URL.createObjectURL(f),v=document.createElement("video"),out=[],N=6;let k=0,fin=false;
 const end=(r,e)=>{if(fin)return;fin=true;URL.revokeObjectURL(u);e?no(e):ok(r)};
 v.muted=true;v.playsInline=true;v.preload="auto";v.src=u;
 v.onerror=()=>end(0,new Error("video"));
 const nxt=()=>{if(k>=N)return end(out);v.currentTime=Math.max(0,Math.min(v.duration-.05,v.duration*(k+.5)/N))};
 v.onloadedmetadata=()=>{if(!isFinite(v.duration)||!v.videoWidth)return end(0,new Error("dados"));nxt()};
 v.onseeked=()=>{try{const w=320,h=Math.round(w*v.videoHeight/v.videoWidth),c=document.createElement("canvas");c.width=w;c.height=h;c.getContext("2d").drawImage(v,0,0,w,h);
  out.push({t:Math.round(v.currentTime),d:c.toDataURL("image/jpeg",.6).split(",")[1]});k++;nxt()}catch(e){end(0,e)}}})}
function wav16(p){const n=p.length,b=new DataView(new ArrayBuffer(44+n*2)),w=(o,s)=>{for(let i=0;i<s.length;i++)b.setUint8(o+i,s.charCodeAt(i))};
 w(0,"RIFF");b.setUint32(4,36+n*2,true);w(8,"WAVEfmt ");b.setUint32(16,16,true);b.setUint16(20,1,true);b.setUint16(22,1,true);b.setUint32(24,16000,true);b.setUint32(28,32000,true);b.setUint16(32,2,true);b.setUint16(34,16,true);w(36,"data");b.setUint32(40,n*2,true);
 for(let i=0;i<n;i++){const x=Math.max(-1,Math.min(1,p[i]));b.setInt16(44+i*2,x<0?x*32768:x*32767,true)}
 const u=new Uint8Array(b.buffer);let s="";for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode.apply(null,u.subarray(i,i+8192));return btoa(s)}
async function audioWav(f){const OC=window.OfflineAudioContext||window.webkitOfflineAudioContext,AX=window.AudioContext||window.webkitAudioContext;
 if(!OC||!AX)return null;
 const buf=await f.arrayBuffer(),cx=new AX();let ab;
 try{ab=await cx.decodeAudioData(buf)}finally{try{cx.close()}catch(e){}}
 if(!ab||!ab.length)return null;
 const SR=16000,n=Math.ceil(Math.min(60,ab.duration)*SR),oc=new OC(1,n,SR),s=oc.createBufferSource();
 s.buffer=ab;s.connect(oc.destination);s.start();
 const r=await oc.startRendering();return wav16(r.getChannelData(0))}
async function prepLite(f){
 if(window.__prepLite)return window.__prepLite(f);
 if(!(window.AudioContext||window.webkitAudioContext))return null;
 try{const rs=await Promise.race([Promise.all([frames(f),audioWav(f)]),wait(20000).then(()=>{throw new Error("tempo")})]);
  const fr=rs[0],au=rs[1];if(!fr.length||!au)return null;
  const p=[];fr.forEach((x,i)=>{p.push({text:"Quadro "+(i+1)+" de "+fr.length+" (cerca de "+x.t+" s):"});p.push({inline_data:{mime_type:"image/jpeg",data:x.d}})});
  p.push({text:"Áudio do vídeo (até os primeiros 60 s):"});p.push({inline_data:{mime_type:"audio/wav",data:au}});
  return p}catch(e){return null}}
/* análise (editável) e etapa 2 */
const ana=document.createElement("div");ana.className="card";ana.hidden=true;
ana.innerHTML='<div class="hd"><span>Análise do vídeo (pode editar)</span></div><label class="l">O que ele fala</label><textarea id="aT" style="min-height:60px"></textarea><label class="l">Roteiro</label><textarea id="aR" style="min-height:60px"></textarea><label class="l">Visual</label><textarea id="aV" style="min-height:60px"></textarea><button class="btn sec" id="ago">Refazer prompts (sem reenviar o vídeo)</button>';
$("out").before(ana);
const readAna=()=>({transcricao:$("aT").value,roteiro:$("aR").value,visual:$("aV").value});
const saveAna=()=>ls("ana",JSON.stringify(readAna()));
const fillAna=a=>{$("aT").value=a.transcricao||"";$("aR").value=a.roteiro||"";$("aV").value=a.visual||"";ana.hidden=false};
["aT","aR","aV"].forEach(i=>$(i).oninput=saveAna);
async function stage2(el,pre){
 const a=readAna();
 if(!(a.transcricao.trim()||a.roteiro.trim()||a.visual.trim()))throw new Error("A análise está vazia. Gere a partir de um vídeo.");
 const d=$("det").checked&&$("tema").value.trim(),t0=Date.now(),X=extras();
 say(el,"Etapa 2/2: criando os prompts...",0,1);
 const o=await gem([{text:"ANÁLISE DO VÍDEO DE REFERÊNCIA\nO que ele fala: "+a.transcricao+"\nRoteiro: "+a.roteiro+"\nVisual: "+a.visual+(d?"\nDetalhes: "+d:"")+"\n\nGere os prompts."}],rules2(X.nf,X.na),el,60000);
 fala=txt(o.fala||"");ls("fala",fala);
 const r={foto_principal:o.foto_principal};
 for(let i=1;i<=X.nf;i++)r["foto_alt"+i]=o["foto_alt"+i];
 r.animacao=o.animacao;
 for(let i=1;i<=X.na;i++)r["anim_alt"+i]=o["anim_alt"+i];
 for(let i=1;i<=X.nl;i++){r["legenda"+i]=pick(sc%NS);sc++}
 if(X.nl){ls("sc",sc);sinfo()}
 show(r,nv(r),$("out"),"res1");
 const tm=pre!=null?" (análise "+pre+"s + prompts "+Math.round((Date.now()-t0)/1000)+"s)":" ("+Math.round((Date.now()-t0)/1000)+"s)",bad=chk(r);
 if(bad)say(el,"Atenção: apareceu \""+bad+"\" nos prompts. Edite ou refaça antes de usar."+tm,1);
 else say(el,"Pronto"+tm+". Marque o vídeo como conteúdo de IA ao postar.");
 $("out").scrollIntoView({behavior:"smooth"})}
$("ago").onclick=()=>run($("ago"),$("st"),"Refazer prompts (sem reenviar o vídeo)",()=>stage2($("st")));
$("go").onclick=()=>{const f=curFile,el=$("st");
 if(!f)return say(el,"Escolha um vídeo.",1);
 if(f.size>LITEMAX*1048576)return say(el,"Vídeo grande demais (máx. "+LITEMAX+" MB). Exporte em 720p ou corte um trecho.",1);
 run($("go"),el,"Gerar de novo",async()=>{
  const t0=Date.now();
  say(el,"Etapa 1/2: preparando o vídeo...",0,1);
  let parts=await prepLite(f);
  if(!parts){
   if(f.size>MAXMB*1048576)throw new Error("Não consegui usar o modo leve e o vídeo passa de "+MAXMB+" MB. Exporte em 720p ou corte um trecho.");
   say(el,"Etapa 1/2: enviando o vídeo...",0,1);
   const data=await b64(f);parts=[{inline_data:{mime_type:f.type||"video/mp4",data}}]}
  parts.push({text:"Analise este vídeo de referência."});
  say(el,"Etapa 1/2: analisando o vídeo...",0,1);
  const a=await gem(parts,RULES1,el,90000,{lite:1,low:1});
  const an={transcricao:txt(a.transcricao||""),roteiro:txt(a.roteiro||""),visual:txt(a.visual||"")};
  ls("ana",JSON.stringify(an));fillAna(an);
  await stage2(el,Math.round((Date.now()-t0)/1000))})};
$("lgo").onclick=()=>{const t=$("ltema").value.trim(),el=$("lst");
 if(!t)return say(el,"Escreva ou cole sobre o que é o vídeo.",1);
 run($("lgo"),el,"Gerar outras",async()=>{
  say(el,"Criando as legendas...",0,1);
  const o=await gem([{text:"Assunto/fala do vídeo: "+t}],LRULES,el,45000,{lite:1});
  show(o,NL,$("lout"),"res2");const bad=chk(o);if(bad)say(el,"Atenção: apareceu \""+bad+"\" na legenda. Prefira outra ou edite.",1);else say(el,"Pronto. Toque em Copiar na que preferir.");$("lout").scrollIntoView({behavior:"smooth"})})};
/* legendas por sorteio (sem IA) */
const DEFS={
abertura:{n:"Abertura",d:["A vida ensina que o tempo é o bem mais caro, e você escolheu gastar um pouco comigo.","Quem já viveu bastante sabe que uma boa conversa vale mais que muita coisa.","Com o tempo a gente aprende que o que importa mesmo cabe num abraço e num café.","A vida na roça me ensinou a dar valor ao que é simples.","Tem dia que a gente só precisa de alguém que escute com calma.","O tempo passa depressa, e quem para pra ouvir o outro já ganhou o dia.","A gente aprende cedo que respeito e gentileza não saem de moda.","Se você chegou até aqui, é porque ainda sabe valorizar o que é de verdade.","Eu aprendi que a palavra certa na hora certa muda um dia inteiro.","A paciência é uma das coisas mais bonitas que a vida ensina.","Nem tudo que é bom faz barulho, às vezes vem num vídeo de poucos minutos.","Quem tem experiência de vida sabe: o que é feito com carinho dura mais."]},
acolhimento:{n:"Acolhimento",d:["O que eu quero mesmo é que você se sinta lembrado e bem-vindo.","Aqui você é sempre bem-vindo, pode chegar sem cerimônia.","Fico feliz de ter você por aqui, de coração.","Pode ficar à vontade, aqui quem chega com respeito é bem recebido.","Quero que você saia daqui com o coração mais leve.","Cada pessoa que passa por aqui faz diferença pra mim.","Obrigado por reservar um pedacinho do seu dia pra mim.","É bom saber que tem gente do outro lado, ouvindo com atenção.","Você merece um momento de calma, e aqui eu te ofereço isso.","Seja quem for, de onde for, aqui tem lugar pra você."]},
reflexao:{n:"Reflexão",d:["Nos dias ruins, o que segura a gente é o respeito e o jeito de rir junto.","O que sustenta qualquer amizade é a sinceridade e a boa vontade.","Cuidar das pequenas coisas é o que faz a vida ficar boa de verdade.","Quem sabe ouvir e quem sabe agradecer nunca fica sozinho de verdade.","Nada vale mais que uma boa risada em dia difícil.","A gentileza é a moeda que todo mundo entende.","O segredo de uma vida boa é gostar das coisas simples.","Os anos ensinam que o carinho de verdade não precisa de enfeite.","Quem planta respeito colhe amizade, esse é o ditado da roça.","Em toda estrada, é a companhia boa que faz o caminho ficar leve.","Gratidão pelo pouco é o que enche a vida de muito.","Até o dia mais pesado fica melhor com uma palavra amiga."]},
chamada:{n:"Chamada (seguir e marcar)",d:["Marca aquela pessoa que gosta de uma boa conversa e segue o perfil pra gente continuar por aqui.","Manda esse vídeo pra quem merece ouvir isso e segue o perfil.","Marca alguém especial que precisa dessa mensagem e segue o perfil.","Compartilha com aquela amiga de longa data e segue o perfil pra não perder os próximos.","Segue o perfil e deixa o seu like, isso me ajuda demais.","Segue aqui, curte o vídeo e marca quem gosta de conversa boa.","Toca em seguir, deixa o like e vem fazer parte desse cantinho.","Se esse vídeo falou com você, segue o perfil e curte pra eu saber.","Segue o perfil pra receber as próximas mensagens e curte esse vídeo com carinho.","Marca quem você gosta de ouvir e segue o perfil pra gente continuar essa conversa."]},
comentario:{n:"Pedido de comentário (use {p})",d:['Comenta aqui embaixo: "{p}".','Escreve nos comentários só "{p}".','Me responde rapidinho: "{p}".','Se você chegou até aqui, comenta "{p}".','Deixa um "{p}" nos comentários pra eu ver você.','Quer continuar vendo? Escreve "{p}".','Digita "{p}" aqui embaixo e pronto.','Me conta se você está aí: "{p}".','Um "{p}" seu já me deixa feliz.','É só escrever "{p}" nos comentários.','Responde aqui com "{p}" pra eu saber.','Agora comenta "{p}" e me mostra que está aqui.']},
palavras:{n:"Palavras do comentário",d:["oi","eu quero","tô aqui","sim","presente"]},
despedida:{n:"Despedida",d:["Um forte abraço, de coração.","Até o próximo vídeo, e fica bem.","Um abraço apertado pra você.","Cuida bem de você, tá?","Que o seu dia seja leve.","Fica na paz e volta sempre.","Um carinho de quem te recebe de braços abertos.","Até já, com muito respeito e carinho."]},
hashtags:{n:"Hashtags",d:["#fazendeiro","#vidasimples","#amor","#vidanaroça","#roça","#homemdaroça","#campo","#coroa"]}};
const ORD=["abertura","acolhimento","reflexao","chamada","comentario","palavras","despedida"];
const getL=k=>{const c=jget("blk_"+k);return Array.isArray(c)&&c.length?c:DEFS[k].d};
const gcd=(x,y)=>y?gcd(y,x%y):x;
let LS=[],RAD=[],NS=1,sa=+ls("sa"),sb=+ls("sb"),sc=+ls("sc")||0;
function sinit(){sa=Math.round(NS*.6180339887);while(gcd(sa,NS)!==1)sa++;sb=Math.floor(Math.random()*NS);sc=0;ls("sa",sa);ls("sb",sb);ls("sc",sc);ls("hdeck","")}
function recalc(){LS=ORD.map(getL);RAD=LS.map(l=>l.length);NS=RAD.reduce((x,y)=>x*y,1);const g=RAD.join(",")+"|"+getL("hashtags").length;if(ls("ssig")!==g||!sa){sinit();ls("ssig",g)}}
function digits(c){let n=(sa*(c%NS)+sb)%NS;const d=RAD.map(r=>{const v=n%r;n=Math.floor(n/r);return v});
 const M=[7,11,13,17,19,23];for(let i=1;i<d.length;i++){let t=0;for(let j=0;j<i;j++)t+=M[j]*d[j];d[i]=(d[i]+t)%RAD[i]}return d}
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function tags(){const pool=getL("hashtags");if(pool.length<=4)return pool.slice();
 let deck=(jget("hdeck")||[]).filter(t=>pool.includes(t));const out=[];
 while(out.length<4){if(!deck.length)deck=shuffle(pool.filter(t=>!out.includes(t)));out.push(deck.pop())}
 ls("hdeck",JSON.stringify(deck));return out}
function pick(c){const d=digits(c),t=LS.map((l,i)=>l[d[i]]);
 return [t[0]+" "+t[1]+" "+t[2],t[3]+" "+t[4].replace("{p}",t[5]),t[6],tags().join(" ")].join("\n\n")}
const sinfo=()=>{$("sinfo").textContent="Combinações de texto: "+NS.toLocaleString("pt-BR")+" · já sorteadas: "+sc.toLocaleString("pt-BR")+". Nenhuma se repete. Hashtags: "+getL("hashtags").length+" na lista, 4 por legenda."};
let qty=+ls("qty")||3;
const segSync=()=>document.querySelectorAll("#qty button").forEach(b=>b.className=+b.dataset.n==qty?"on":"");
document.querySelectorAll("#qty button").forEach(b=>b.onclick=()=>{qty=+b.dataset.n;ls("qty",qty);segSync()});
const sNames=o=>Object.fromEntries(Object.keys(o).map((k,i)=>[k,"Legenda "+(i+1)]));
$("sgo").onclick=()=>{const o={};for(let i=0;i<qty;i++){o["l"+i]=pick(sc%NS);sc++}ls("sc",sc);sinfo();show(o,sNames(o),$("sout"),"res3");$("sout").scrollIntoView({behavior:"smooth"})};
$("sreset").onclick=()=>{sinit();sinfo();$("sout").innerHTML="";ls("res3","");toast("Histórico zerado")};
/* editor de textos nas configurações */
const bsel=$("bsel");for(const k in DEFS){const o=document.createElement("option");o.value=k;o.textContent=DEFS[k].n;bsel.appendChild(o)}
const bcnt=()=>{const n=$("btxt").value.split("\n").filter(x=>x.trim()).length;$("bcount").textContent=n+" itens na lista"};
const bload=()=>{$("btxt").value=getL(bsel.value).join("\n");bcnt()};
bsel.onchange=bload;$("btxt").oninput=bcnt;
$("bsave").onclick=()=>{let a=$("btxt").value.split("\n").map(x=>x.trim()).filter(Boolean);
 if(bsel.value=="hashtags")a=a.map(x=>"#"+x.replace(/^#+/,"").replace(/\s+/g,""));
 a=[...new Set(a)];if(!a.length)return toast("A lista não pode ficar vazia");
 ls("blk_"+bsel.value,JSON.stringify(a));recalc();sinfo();bload();toast("Lista salva")};
$("bdef").onclick=()=>{ls("blk_"+bsel.value,"");recalc();sinfo();bload();toast("Padrão restaurado")};
document.querySelectorAll("#stabs button").forEach(b=>b.onclick=()=>{const x=b.dataset.t=="x";$("sg").hidden=x;$("sx").hidden=!x;
 document.querySelectorAll("#stabs button").forEach(y=>y.className=y===b?"on":"");if(x)bload()});
recalc();sinfo();segSync();
/* backup e restauração (textos do app; não inclui a chave do Gemini nem os vídeos) */
const bkh=document.createElement("div");
bkh.innerHTML='<label class="l">Backup</label><div class="hint">Salva listas, notas, checklists e resultados. Não inclui a chave do Gemini nem os vídeos.</div><div class="bar"><button class="cp" id="bk1">Exportar</button><button class="cp" id="bk2">Importar arquivo</button><button class="cp" id="bk3">Colar backup</button></div><input id="bkf" type="file" accept=".json,application/json,text/plain" hidden>';
$("sg").appendChild(bkh);
function bkData(){const d={};try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k!=="key")d[k]=localStorage.getItem(k)}}catch(e){}
 return JSON.stringify({app:"ptk",v:1,t:Date.now(),data:d})}
function bkApply(s){let j;try{j=JSON.parse(s)}catch(e){return toast("Backup inválido")}
 if(!j||j.app!=="ptk"||!j.data||typeof j.data!=="object")return toast("Esse não é um backup do app");
 if(!confirm("Isso substitui as listas, notas e resultados atuais (a chave do Gemini e os vídeos não mudam). Continuar?"))return;
 let n=0;for(const k in j.data){if(k==="key"||typeof j.data[k]!=="string")continue;ls(k,j.data[k]);n++}
 toast(n+" itens restaurados");setTimeout(()=>location.reload(),900)}
$("bk1").onclick=async()=>{const s=bkData();
 try{if(await nativeShareBlob(new Blob([s],{type:"application/json"}),"backup-ptk.json"))return}catch(e){if(/cancel/i.test(String(e&&e.message||e)))return}
 copy(s,null);toast("Backup copiado. Cole num bloco de notas e guarde")};
$("bk2").onclick=()=>$("bkf").click();
$("bkf").onchange=async()=>{const f=$("bkf").files[0];$("bkf").value="";if(!f)return;let s="";try{s=await f.text()}catch(e){return toast("Não consegui ler o arquivo")}bkApply(s)};
$("bk3").onclick=async()=>{try{bkApply(await navigator.clipboard.readText())}catch(e){toast("Não consegui colar. Copie o backup antes")}};
/* galeria e rascunhos (guardados no aparelho) */
const THUMB_MS=+(window.__thumbMs||6000);
let _db;
const idb=()=>_db||(_db=new Promise((ok,no)=>{if(!window.indexedDB)return no(new Error("sem IndexedDB"));const r=indexedDB.open("ptk",1);r.onupgradeneeded=()=>{const d=r.result;d.createObjectStore("gal",{keyPath:"id"});d.createObjectStore("dra",{keyPath:"id"})};r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)}));
const tx=(st,mode,fn)=>idb().then(d=>new Promise((ok,no)=>{const t=d.transaction(st,mode),r=fn(t.objectStore(st));t.oncomplete=()=>ok(r&&r.result);t.onerror=t.onabort=()=>no(t.error)}));
const dbAll=st=>tx(st,"readonly",s=>s.getAll()),dbPut=(st,v)=>tx(st,"readwrite",s=>s.put(v)),dbDel=(st,id)=>tx(st,"readwrite",s=>s.delete(id));
try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}
const nm=r=>ls("nm_"+r.id)||r.name,mbs=b=>(b/1048576).toFixed(1)+" MB",dur=s=>s?Math.floor(s/60)+":"+String(Math.round(s%60)).padStart(2,"0"):"";
const CK=["Marquei como conteúdo de IA","Legenda colada","Hashtags colocadas","Postado"];
function thumb(f){return new Promise(ok=>{const u=URL.createObjectURL(f),v=document.createElement("video");let done=false,to;
 const fin=x=>{if(done)return;done=true;clearTimeout(to);URL.revokeObjectURL(u);ok(x)};
 v.muted=true;v.playsInline=true;v.preload="metadata";v.src=u;to=setTimeout(()=>fin({thumb:"",dur:0}),THUMB_MS);
 v.onerror=()=>fin({thumb:"",dur:0});
 v.onloadedmetadata=()=>{v.currentTime=Math.min(1,(v.duration||1)*.2)};
 v.onseeked=()=>{try{const w=180,h=Math.round(w*v.videoHeight/v.videoWidth)||320,c=document.createElement("canvas");c.width=w;c.height=h;c.getContext("2d").drawImage(v,0,0,w,h);fin({thumb:c.toDataURL("image/jpeg",.6),dur:v.duration||0})}catch(e){fin({thumb:"",dur:v.duration||0})}}})}
async function addFiles(files,st){let n=0,dup=0;
 try{for(const f of files){if(!/^video\//.test(f.type)&&!/\.(mp4|mov|webm|mkv|3gp|m4v)$/i.test(f.name))continue;
  const all=await dbAll(st);if(all.some(r=>r.name===f.name&&r.size===f.size)){dup++;continue}
  toast("Salvando "+f.name+"...");const m=await thumb(f);
  await dbPut(st,{id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),name:f.name,type:f.type||"video/mp4",size:f.size,blob:f,thumb:m.thumb,dur:m.dur,t:Date.now()});n++}}
 catch(e){toast("Não consegui salvar (sem espaço?)");return}
 toast(n?n+" vídeo(s) salvo(s)":dup?"Esse vídeo já está salvo":"Nenhum vídeo válido");
 if((st=="gal"&&!$("p4").hidden)||(st=="dra"&&!$("p5").hidden))renderList(st)}
let vUrl=null;
function view(r){const v=$("vv");vUrl=URL.createObjectURL(r.blob);v.src=vUrl;$("viewer").classList.add("open");try{v.play()}catch(e){}}
function closeV(){const v=$("vv");try{v.pause()}catch(e){}v.removeAttribute("src");$("viewer").classList.remove("open");if(vUrl)URL.revokeObjectURL(vUrl);vUrl=null}
$("viewer").onclick=e=>{if(e.target.id!="vv")closeV()};$("vx").onclick=closeV;
function useVideo(r){showPreview(new File([r.blob],nm(r),{type:r.type}));$("gsave").hidden=true;tab(1);toast("Vídeo carregado em Prompts")}
const toB64=b=>new Promise((ok,no)=>{const x=new FileReader();x.onload=()=>ok(String(x.result).split(",")[1]);x.onerror=()=>no(x.error);x.readAsDataURL(b)});
/* compartilhar: grava o arquivo em partes de 3 MB (usa pouca memória) e abre o menu do Android */
async function nativeShareBlob(blob,name){const cap=window.Capacitor;if(!(cap&&cap.nativePromise))return false;
 const path="ptk_"+Date.now()+"_"+name.replace(/[^\w.-]+/g,"_"),C=3*1048576;let w,first=true;
 for(let o=0;first||o<blob.size;o+=C){const data=await toB64(blob.slice(o,o+C));
  if(first){w=await cap.nativePromise("Filesystem","writeFile",{path,data,directory:"CACHE"});first=false}
  else await cap.nativePromise("Filesystem","appendFile",{path,data,directory:"CACHE"})}
 await cap.nativePromise("Share","share",{title:name,files:[w.uri]});return true}
async function shareVideo(r){
 if(r.size>100*1048576)return toast("Vídeo grande demais para compartilhar (máx. 100 MB)");
 try{toast("Preparando o vídeo...");if(await nativeShareBlob(r.blob,nm(r)))return}catch(e){if(/cancel/i.test(String(e&&e.message||e)))return}
 const a=document.createElement("a");a.href=URL.createObjectURL(r.blob);a.download=nm(r);document.body.appendChild(a);a.click();a.remove();toast("Tentando baixar o vídeo...")}
async function renderList(st){const box=st=="gal"?$("ggrid"):$("dgrid"),info=st=="gal"?$("ginfo"):$("dinfo");
 let L;try{L=(await dbAll(st)).sort((a,b)=>b.t-a.t)}catch(e){info.textContent="Armazenamento indisponível neste aparelho.";return}
 info.textContent=L.length?L.length+" vídeo(s) · "+mbs(L.reduce((x,r)=>x+r.size,0)):(st=="gal"?"Nenhuma referência salva ainda.":"Nenhum rascunho ainda.");
 box.innerHTML="";
 for(const r of L){const c=document.createElement("div");c.className="vc";
  const th=document.createElement("div");th.className="th";if(r.thumb)th.style.backgroundImage="url("+r.thumb+")";else th.textContent="🎬";th.onclick=()=>view(r);
  const inn=document.createElement("div");inn.className="in";
  const n=document.createElement("div");n.className="nm";n.textContent=nm(r);
  const ck=st=="dra"?(jget("ck_"+r.id)||[]):[],nck=ck.filter(Boolean).length;
  const sub=document.createElement("div");sub.className="sub";sub.textContent=[mbs(r.size),dur(r.dur),st=="dra"?"✔ "+nck+"/"+CK.length:""].filter(Boolean).join(" · ");
  const acts=document.createElement("div");acts.className="acts";
  const B=(t,f,cls)=>{const b=document.createElement("button");b.className="cp"+(cls?" "+cls:"");b.textContent=t;b.onclick=f;acts.appendChild(b)};
  if(st=="gal")B("Usar",()=>useVideo(r),"pri");else{B("Ver",()=>view(r),"pri");B("Compartilhar",()=>shareVideo(r))}
  B("Renomear",()=>{const v=prompt("Novo nome",nm(r));if(v&&v.trim()){ls("nm_"+r.id,v.trim());renderList(st)}});
  B("Excluir",async()=>{if(!confirm("Excluir este vídeo?"))return;await dbDel(st,r.id);ls("nm_"+r.id,"");ls("dn_"+r.id,"");ls("ck_"+r.id,"");renderList(st)});
  inn.append(n,sub,acts);
  if(st=="dra"){const ta=document.createElement("textarea");ta.className="note";ta.placeholder="Legenda, hashtags ou anotações";ta.value=ls("dn_"+r.id)||"";
   let to;ta.oninput=()=>{clearTimeout(to);to=setTimeout(()=>ls("dn_"+r.id,ta.value),300)};ta.onblur=()=>ls("dn_"+r.id,ta.value);
   B("Copiar nota",()=>ta.value.trim()?copy(ta.value,null):toast("A nota está vazia"));inn.appendChild(ta);
   const cw=document.createElement("div");
   CK.forEach((t,i)=>{const l=document.createElement("label");l.style.cssText="display:flex;gap:8px;align-items:center;margin:6px 0;font-size:14px";
    const cb=document.createElement("input");cb.type="checkbox";cb.style.cssText="width:auto";cb.checked=!!ck[i];
    cb.onchange=()=>{const cur=jget("ck_"+r.id)||[],a=CK.map((_,j)=>j==i?cb.checked:!!cur[j]);ls("ck_"+r.id,JSON.stringify(a));renderList(st)};
    l.append(cb,document.createTextNode(t));cw.appendChild(l)});
   inn.appendChild(cw)}
  c.append(th,inn);box.appendChild(c)}}
$("gadd").onchange=()=>{const f=[...$("gadd").files];$("gadd").value="";addFiles(f,"gal")};
$("dadd").onchange=()=>{const f=[...$("dadd").files];$("dadd").value="";addFiles(f,"dra")};
$("gpick").onclick=()=>tab(4);
$("gsave").onclick=async()=>{if(curFile){await addFiles([curFile],"gal");$("gsave").hidden=true}};
/* restaura o último resultado */
const r1=jget("res1"),r2=jget("res2"),r3=jget("res3"),an0=jget("ana");
if(an0)fillAna(an0);
if(r1)show(r1,nv(r1),$("out"),"res1");if(r2)show(r2,NL,$("lout"),"res2");if(r3)show(r3,sNames(r3),$("sout"),"res3");
if(ls("tab")>1)tab(+ls("tab"));

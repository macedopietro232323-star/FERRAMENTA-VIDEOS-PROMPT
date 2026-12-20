const $=i=>document.getElementById(i);
const PERS=`PERSONAGEM: homem brasileiro de 45 a 55 anos, maduro, atraente e confiante. Formato vertical 9:16, realista, alta qualidade.`;
const RULES1=`Você analisa um vídeo de referência de TikTok (você recebe quadros do vídeo e o áudio, ou o vídeo inteiro). Seja curto e objetivo.
Responda SOMENTE JSON com as chaves: transcricao (o que se ouve, resumido se for longo), roteiro (gancho, conflito, virada, pedido final, em poucas linhas), visual (cenário, luz, roupa, enquadramento, em poucas linhas). Tudo em português, cada valor em texto simples.`;
const RULES2=`Você cria prompts para vídeos de TikTok com um homem brasileiro gerado por IA.
${PERS}
Você recebe a análise em texto de um vídeo de referência (o que ele fala, roteiro e visual). Adapte a ideia, nunca copie a cena nem a identidade.
FOTOS: 1 principal + 2 alternativas. Cada prompt é COMPLETO e INDEPENDENTE (o gerador de imagem não tem memória): repita em todos a descrição do homem (cabelo, barba, pele, roupa) e do cenário e luz. Nas alternativas mude só pose, expressão, ângulo da câmera e posição das mãos. Cenário e luz baseados no visual descrito.
ANIMAÇÃO (Google Flow, usando a foto principal): ele fala olhando direto para a câmera, voz calma, grave e natural, português do Brasil, gestos sutis, câmera quase parada, sem cortes, sem música. Inclua a fala: simples, curta (público de 40 a 70 anos), tom caloroso com exclusividade e cobrança carinhosa, pedindo seguir + curtir + comentar, terminando com pedido de comentário simples ("oi", "eu quero", "tô aqui").
PROIBIDO: mencionar WhatsApp ou botão verde; prometer dinheiro, passagem, moradia ou relacionamento real; sugerir que o personagem é uma pessoa real disponível para a espectadora.
Responda SOMENTE JSON com as chaves: foto_principal, foto_alt1, foto_alt2, animacao, fala (só o texto falado). Tudo em português, cada valor em texto simples.`;
const LRULES=`Você escreve legendas de alta conversão para TikTok. Público: mulheres de 40 a 70 anos.
Linguagem extremamente simples e direta, frases curtas. Estrutura: cobrança/atenção + pedido claro de seguir + curtir + comentar. Crie sensação de exclusividade ou cobrança emocional leve. Nunca mencione WhatsApp. Não prometa dinheiro, passagem, moradia nem relacionamento real. Termine incentivando um comentário fácil ("oi", "eu quero", "tô aqui"). Pode usar poucos emojis.
Responda SOMENTE JSON com as chaves: principal, extra1, extra2 (textos simples). As duas extras devem ter abordagens diferentes da principal.`;
const NV={transcricao:"O que ele fala",roteiro:"Roteiro",visual:"Visual",foto_principal:"Foto principal",foto_alt1:"Foto alternativa 1",foto_alt2:"Foto alternativa 2",animacao:"Animação (Google Flow)",legenda:"Legenda pronta (sorteio)"};
const NL={principal:"Legenda principal",extra1:"Legenda extra 1",extra2:"Legenda extra 2"};
const MAXMB=14,LITEMAX=60,DEF="gemini-flash-latest",LITE="gemini-flash-lite-latest";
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
function show(o,N,out,sk){out.innerHTML="";
 const bar=document.createElement("div");bar.className="bar";
 const all=document.createElement("button");all.className="cp";all.textContent="Copiar tudo";
 all.onclick=()=>copy(Object.keys(N).filter(k=>o[k]).map(k=>N[k]+"\n"+txt(o[k])).join("\n\n"),all);
 const clr=document.createElement("button");clr.className="cp";clr.textContent="Limpar";
 clr.onclick=()=>{out.innerHTML="";ls(sk,"")};
 bar.append(all,clr);out.appendChild(bar);
 for(const k in N){if(!o[k])continue;const v=txt(o[k]);
  const c=document.createElement(

const reply=(statusCode,value)=>({statusCode,headers:{'Content-Type':'application/json','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'},body:JSON.stringify(value)});
let start=0,count=0;
const languages={english:'en',tamil:'ta',hindi:'hi',telugu:'te',bengali:'bn',malayalam:'ml',kannada:'kn',marathi:'mr',gujarati:'gu',urdu:'ur',punjabi:'pa',nepali:'ne',french:'fr',spanish:'es'};
export function normalizeLanguage(value){const s=String(value||'').toLowerCase();return languages[s]||(/^[a-z]{2,3}(?:-[a-z]{2,8})?$/.test(s)?s:'und');}
export async function handler(event){
 if(event.httpMethod!=='POST')return reply(405,{error:'POST required'});
 if(!event.body||event.body.length>1400000||event.isBase64Encoded)return reply(413,{error:'Audio too large'});
 if(!Object.entries(event.headers||{}).some(([k,v])=>k.toLowerCase()==='content-type'&&/^application\/json(?:;|$)/i.test(v)))return reply(415,{error:'JSON required'});
 let p;try{p=JSON.parse(event.body)}catch{return reply(400,{error:'Invalid JSON'})}
 const extensions={'audio/webm':'webm','audio/mp4':'mp4','audio/ogg':'ogg'};
 if(!p||!Object.hasOwn(extensions,p.mime)||typeof p.audio!=='string'||!p.audio.length||p.audio.length%4||!/^[A-Za-z0-9+/]+={0,2}$/.test(p.audio))return reply(400,{error:'Invalid audio'});
 const bytes=Buffer.from(p.audio,'base64');
 if(bytes.length>1000000||bytes.toString('base64')!==p.audio)return reply(400,{error:'Invalid audio encoding'});
 const valid=p.mime==='audio/webm'?bytes.subarray(0,4).equals(Buffer.from([26,69,223,163])):p.mime==='audio/ogg'?bytes.toString('ascii',0,4)==='OggS':bytes.toString('ascii',4,8)==='ftyp';
 if(!valid)return reply(400,{error:'Invalid audio container'});
 if(!process.env.GROQ_API_KEY||process.env.GOVLINK_AI_ENABLED!=='1'||process.env.VOICE_PROVIDER!=='groq')return reply(503,{error:'Voice AI unavailable'});
 const model=process.env.GROQ_STT_MODEL||'whisper-large-v3-turbo';if(!['whisper-large-v3-turbo','whisper-large-v3'].includes(model))return reply(503,{error:'Invalid speech model'});
 if(Date.now()-start>3600000){start=Date.now();count=0}if(count>=20)return reply(429,{error:'Voice quota reached'});count++;
 const started=Date.now();
 try{const form=new FormData();form.append('file',new Blob([bytes],{type:p.mime}),`speech.${extensions[p.mime]}`);form.append('model',model);form.append('response_format','verbose_json');form.append('temperature','0');
 const r=await fetch('https://api.groq.com/openai/v1/audio/transcriptions',{method:'POST',headers:{Authorization:`Bearer ${process.env.GROQ_API_KEY}`},body:form,signal:AbortSignal.timeout(12000)});
 if(!r.ok){console.error('[Voice provider]',r.status,Date.now()-started);return reply(r.status===429?429:502,{error:r.status===429?'Speech provider quota reached':'Speech provider unavailable'});}
 const v=await r.json();if(typeof v.text!=='string'||!v.text.trim())return reply(422,{error:'No speech detected'});
 return reply(200,{text:v.text.trim().slice(0,400),language:normalizeLanguage(v.language),latencyMs:Date.now()-started});
 }catch(e){console.error('[Voice failure]',e.name,Date.now()-started);return reply(e.name==='TimeoutError'?504:502,{error:e.name==='TimeoutError'?'Speech recognition timed out. Try a shorter recording.':'Audio transcription failed'});}
}

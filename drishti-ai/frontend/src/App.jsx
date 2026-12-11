import {useEffect,useRef,useState} from 'react'
const cap=window.Capacitor
const NATIVE=!!(cap&&cap.isNativePlatform&&cap.isNativePlatform())
const TTS=NATIVE?cap.registerPlugin('TextToSpeech'):null
const SRP=NATIVE?cap.registerPlugin('SpeechRecognition'):null
const BASE=(window.SERVER_URL||'').replace(/\/$/,'')
if(BASE){const _f=window.fetch.bind(window);window.fetch=(u,o={})=>_f(u,{...o,headers:{'ngrok-skip-browser-warning':'1',...(o.headers||{})}})}
const HI={person:'व्यक्ति',chair:'कुर्सी',couch:'सोफा',bed:'बिस्तर','dining table':'मेज़',bottle:'बोतल',cup:'कप',bench:'बेंच',car:'गाड़ी',bus:'बस',truck:'ट्रक',motorcycle:'मोटरसाइकिल',bicycle:'साइकिल',dog:'कुत्ता',cat:'बिल्ली',backpack:'बैग',handbag:'बैग',suitcase:'सूटकेस','cell phone':'फोन',laptop:'लैपटॉप',tv:'टीवी','traffic light':'ट्रैफिक लाइट','stop sign':'स्टॉप साइन',toilet:'शौचालय',sink:'सिंक','potted plant':'पौधा',book:'किताब',clock:'घड़ी',knife:'चाकू',scissors:'कैंची'}
const S={
en:{tag:'Your phone camera and voice, telling you what is around you.',points:['👁️ Tells what is in front of you','📖 Reads printed text aloud','💵 Recognises Indian currency notes','🔊 Speaks Hindi and English'],start:'Start',safety:'This is only a helper and can make mistakes. Keep using your white cane or guide.',
objects:'Objects',objectsD:'What is in front of me',read:'Read text',readD:'Signs, labels, papers',currency:'Currency',currencyD:'Which note is this',scene:'Describe',sceneD:'Short summary around me',
guide:'Live Guide',guideD:'Keeps telling what is around',guideOn:'ON - tap to stop',mic:'Voice command',micOn:'Listening - tap to stop',repeat:'Repeat',silence:'Silence',result:'Result',idle:'Tap a big button to begin.',
home:'Home',history:'History',account:'Account',serverOk:'Server connected',serverBad:'Not connected to server. Check internet.',checking:'Checking server...',retry:'Retry',modelOk:'Currency model ready',modelNo:'Currency model not trained yet',
dark:'It is too dark. Turn on a light.',blur:'The picture is blurry. Hold the phone steady.',none:'I do not see anything I recognise.',left:'on your left',right:'on your right',ahead:'ahead',very:'very close',close:'close',wait:'Looking',err:'Something went wrong. Try again.',offline:'I cannot reach the server. Please check your internet.',notext:'No readable text found. Move closer and hold steady.',nomodel:'The currency model is not installed yet.',nonote:'Could not recognise a note. Hold it flat in good light.',
note:(v,c)=>`This looks like a ${v} rupee note, ${c} percent sure. Please double check.`,gon:'Live guide on. Say stop to end.',goff:'Live guide off.',
help:'You can say: objects, read, currency, describe, guide, stop, repeat, Hindi or English.',micMsg:'Listening for your voice.',nomic:'Voice commands are not supported here. Use the buttons.',camErr:'I need camera permission to work.',and:' and ',see:'I can see ',scn:'Around you: ',
intro:'TechEye is ready. There are four big buttons: objects, read text, currency and describe. Below them are live guide and voice command. Say help any time.',
name:'Name',phone:'Mobile number',email:'Email (optional)',city:'City (optional)',utype:'I am',ut1:'Visually impaired user',ut2:'Family / helper',ut3:'Teacher / other',consent:'I agree that my details and results are saved. Camera photos are never saved.',regTitle:'Create your account',regSub:'Register once. Then the dashboard opens.',haveAcc:'Already registered? Login',noAcc:'New here? Register',regSpeak:'Please register first. Fill your name, mobile number and password, tick the agree box, then press create account.',needAll:'Please fill name, 10 digit mobile number, password of 6 or more letters, and tick agree.',password:'Password (6+ letters)',register:'Create account',login:'Login',logout:'Logout',saveH:'Save my results in History',noH:'Nothing saved yet. Use a feature and it will appear here.',loginHint:'Your saved details and results.',fail:'Failed. Check details.',hello:'Hello '},
hi:{tag:'आपके फोन का कैमरा और आवाज़, आसपास की जानकारी देने के लिए।',points:['👁️ सामने की चीज़ें बताता है','📖 लिखा हुआ पढ़कर सुनाता है','💵 भारतीय नोट पहचानता है','🔊 हिंदी और अंग्रेज़ी में बोलता है'],start:'शुरू करें',safety:'यह सिर्फ़ मददगार है और गलती कर सकता है। सफ़ेद छड़ी या साथी का सहारा जारी रखें।',
objects:'चीज़ें देखो',objectsD:'सामने क्या है',read:'पढ़ो',readD:'बोर्ड, लेबल, कागज़',currency:'नोट पहचानो',currencyD:'यह कौन सा नोट है',scene:'आसपास बताओ',sceneD:'आसपास का छोटा वर्णन',
guide:'लाइव गाइड',guideD:'लगातार आसपास बताता रहे',guideOn:'चालू - बंद करने के लिए दबाएँ',mic:'बोलकर चलाओ',micOn:'सुन रहा हूँ - रोकने के लिए दबाएँ',repeat:'दोबारा सुनो',silence:'चुप',result:'नतीजा',idle:'शुरू करने के लिए कोई बड़ा बटन दबाइए।',
home:'होम',history:'इतिहास',account:'खाता',serverOk:'सर्वर जुड़ा है',serverBad:'सर्वर से नहीं जुड़ पा रहे। इंटरनेट देखें।',checking:'सर्वर जाँच रहे हैं...',retry:'फिर कोशिश',modelOk:'नोट मॉडल तैयार है',modelNo:'नोट मॉडल अभी ट्रेन नहीं हुआ',
dark:'बहुत अंधेरा है। रोशनी जलाइए।',blur:'तस्वीर धुंधली है। फोन स्थिर रखिए।',none:'मुझे कुछ पहचानने लायक नहीं दिखा।',left:'बाईं तरफ',right:'दाईं तरफ',ahead:'सामने',very:'बहुत पास',close:'पास',wait:'देख रहा हूँ',err:'कुछ गड़बड़ हुई। फिर कोशिश कीजिए।',offline:'सर्वर नहीं मिल रहा। कृपया इंटरनेट जाँचिए।',notext:'पढ़ने लायक लिखावट नहीं मिली। पास लाइए और स्थिर रखिए।',nomodel:'नोट वाला मॉडल अभी इंस्टॉल नहीं है।',nonote:'नोट पहचान नहीं पाया। उसे सीधा और रोशनी में पकड़िए।',
note:(v,c)=>`यह ${v} रुपये का नोट लगता है, ${c} प्रतिशत भरोसा। कृपया दोबारा जाँच लें।`,gon:'लाइव गाइड चालू। बंद करने के लिए रुको कहिए।',goff:'लाइव गाइड बंद।',
help:'आप बोल सकते हैं: वस्तु, पढ़ो, नोट, वर्णन, गाइड, रुको, दोहराओ, हिंदी या इंग्लिश।',micMsg:'आपकी आवाज़ सुन रहा हूँ।',nomic:'यहाँ आवाज़ कमांड नहीं चलते। बटन इस्तेमाल करें।',camErr:'कैमरे की अनुमति चाहिए।',and:' और ',see:'मुझे दिख रहा है ',scn:'आसपास: ',
intro:'TechEye तैयार है। चार बड़े बटन हैं: चीज़ें, पढ़ो, नोट और आसपास बताओ। उनके नीचे लाइव गाइड और बोलकर चलाने का बटन है। कभी भी मदद बोलिए।',
name:'नाम',phone:'मोबाइल नंबर',email:'ईमेल (ज़रूरी नहीं)',city:'शहर (ज़रूरी नहीं)',utype:'मैं हूँ',ut1:'दृष्टिबाधित उपयोगकर्ता',ut2:'परिवार / सहायक',ut3:'शिक्षक / अन्य',consent:'मैं सहमत हूँ कि मेरी जानकारी और नतीजे सेव हों। कैमरा की फोटो कभी सेव नहीं होती।',regTitle:'अपना खाता बनाइए',regSub:'एक बार रजिस्टर करें, फिर डैशबोर्ड खुलेगा।',haveAcc:'पहले से खाता है? लॉगिन करें',noAcc:'नए हैं? रजिस्टर करें',regSpeak:'पहले रजिस्टर कीजिए। अपना नाम, मोबाइल नंबर और पासवर्ड भरिए, सहमति पर टिक कीजिए, फिर खाता बनाएँ दबाइए।',needAll:'कृपया नाम, 10 अंकों का मोबाइल नंबर, 6 या ज़्यादा अक्षर का पासवर्ड भरें और सहमति पर टिक करें।',password:'पासवर्ड (6+ अक्षर)',register:'खाता बनाएँ',login:'लॉगिन',logout:'लॉगआउट',saveH:'मेरे नतीजे इतिहास में सेव करो',noH:'अभी कुछ सेव नहीं है। कोई फ़ीचर इस्तेमाल करें, यहाँ दिखेगा।',loginHint:'आपकी सेव की हुई जानकारी।',fail:'नहीं हो पाया। जानकारी जाँचें।',hello:'नमस्ते '}}
const beep=(f=660,d=90)=>{try{const a=new(window.AudioContext||window.webkitAudioContext)(),o=a.createOscillator();o.frequency.value=f;o.connect(a.destination);o.start();setTimeout(()=>{o.stop();a.close()},d)}catch(e){}}
const FEATS=[['objects','👁️','from-amber-400 to-orange-500'],['read','📖','from-sky-400 to-blue-600'],['currency','💵','from-emerald-400 to-green-600'],['scene','🧭','from-fuchsia-400 to-purple-600']]

export default function App(){
 const [lang,setLang]=useState(localStorage.lang||'hi'),[started,setStarted]=useState(false),[tab,setTab]=useState('home')
 const [msg,setMsg]=useState(''),[guide,setGuide]=useState(false),[mic,setMic]=useState(false),[busy,setBusy]=useState(false)
 const [srv,setSrv]=useState(null),[user,setUser]=useState(JSON.parse(localStorage.user||'null')),[hist,setHist]=useState([]),[f,setF]=useState({name:'',phone:'',email:'',city:'',user_type:'blind',password:'',ok:false}),[mode,setMode]=useState('register')
 const t=S[lang],v=useRef(),R=useRef({}),sp=useRef({n:0,on:false,last:'',seen:'',lock:false,micOn:false,rec:null})
 R.current={lang,guide,user}
 const s=sp.current,T=()=>S[R.current.lang]
 const say=(txt,urgent=true)=>{s.last=txt;setMsg(txt);const L=R.current.lang==='hi'?'hi-IN':'en-IN'
  if(NATIVE){s.n++;s.on=true;(urgent?TTS.stop().catch(()=>{}):Promise.resolve()).then(()=>TTS.speak({text:txt,lang:L,rate:1,queryMode:urgent?'flush':'add'})).catch(()=>{}).finally(()=>{if(--s.n<=0){s.n=0;s.on=false}});return}
  if(!window.speechSynthesis)return;if(urgent)speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(txt);u.lang=L;u.onstart=()=>{s.on=true};u.onend=u.onerror=()=>{s.on=false};speechSynthesis.speak(u)}
 const hush=()=>{NATIVE?TTS.stop().catch(()=>{}):window.speechSynthesis&&speechSynthesis.cancel();s.on=false}
 const ping=()=>fetch(BASE+'/api/health').then(r=>r.json()).then(setSrv).catch(()=>setSrv(false))
 useEffect(()=>{ping();const i=setInterval(ping,20000);return()=>clearInterval(i)},[])
 useEffect(()=>{if('serviceWorker' in navigator&&!NATIVE&&location.protocol.startsWith('http'))navigator.serviceWorker.register('./sw.js').catch(()=>{})},[])
 useEffect(()=>{if(!started||!user)return;navigator.mediaDevices.getUserMedia({video:{facingMode:'environment',width:640},audio:false}).then(m=>{v.current.srcObject=m;say(T().intro)}).catch(()=>say(T().camErr))},[started,!!user])
 const frame=()=>{const e=v.current,c=document.createElement('canvas');c.width=640;c.height=Math.round(e.videoHeight/e.videoWidth*640)||480;c.getContext('2d').drawImage(e,0,0,c.width,c.height);return new Promise(r=>c.toBlob(r,'image/jpeg',.7))}
 const api=async p=>{const fd=new FormData();fd.append('image',await frame(),'f.jpg');const r=await fetch(BASE+'/api/'+p,{method:'POST',body:fd});if(!r.ok)throw 0;return r.json()}
 const lab=o=>R.current.lang==='hi'?(HI[o.label]||o.label):o.label
 const describe=objs=>{const L=T(),g={};[...objs].sort((a,b)=>(b.near==='very')-(a.near==='very')).forEach(o=>{const k=o.label+o.dir+o.near;(g[k]=g[k]||{o,n:0}).n++})
  return Object.values(g).slice(0,5).map(({o,n})=>{const nr=o.near==='far'?'':' '+L[o.near];return R.current.lang==='hi'?`${n>1?n+' ':''}${lab(o)} ${L[o.dir]}${nr}`:`${n>1?n+' '+lab(o)+'s':'a '+lab(o)} ${L[o.dir]}${nr}`})}
 const bad=d=>{const L=T();if(d.dark){say(L.dark);return true}if(d.blurry){say(L.blur);return true}return false}
 const save=(feat,sum)=>{const u=R.current.user;if(u){const fd=new FormData();fd.append('feature',feat);fd.append('summary',sum);fetch(BASE+'/api/history',{method:'POST',body:fd,headers:{Authorization:u.token}}).catch(()=>{})}}
 const act=async(feat,silent)=>{if(s.lock)return;if(!v.current||!v.current.videoWidth)return silent?0:say(T().camErr);s.lock=true;setBusy(true);const L=T()
  try{if(!silent){beep();say(L.wait)}
   if(feat==='objects'||feat==='scene'||feat==='guide'){const d=await api('detect');const p=describe(d.objects)
    if(feat==='guide'){const key=p.join('|');if(d.objects.some(o=>o.near==='very'))beep(990,200);if(p.length&&key!==s.seen){s.seen=key;say(p.join(L.and),false)}return}
    if(bad(d))return;const x=p.length?(feat==='scene'?L.scn:L.see)+p.join(', '):L.none;say(x);save(feat,x)}
   else if(feat==='read'){const d=await api('ocr');if(bad(d))return;const x=d.text||L.notext;say(x);save(feat,x)}
   else if(feat==='currency'){const d=await api('currency');if(!d.model)return say(L.nomodel);if(d.dark&&bad(d))return;const n=d.notes[0];const x=n?L.note(n.label,Math.round(n.conf*100)):L.nonote;say(x);save(feat,x)}
  }catch(e){if(!silent)say(srv===false?L.offline:L.err);ping()}finally{s.lock=false;setBusy(false)}}
 useEffect(()=>{const i=setInterval(()=>{if(R.current.guide&&!s.on)act('guide',true)},1600);return()=>clearInterval(i)},[])
 const toggleGuide=on=>{const n=on===undefined?!R.current.guide:on;R.current.guide=n;setGuide(n);s.seen='';say(n?T().gon:T().goff)}
 const CMD=[[/stop|रुको|बंद|रुक|चुप/,()=>{toggleGuide(false);hush()}],[/guide|गाइड/,()=>toggleGuide(true)],[/read|text|पढ़|पढ|लिख/,()=>act('read')],[/currency|note|money|नोट|पैसे|रुपय/,()=>act('currency')],[/describe|scene|वर्णन|बताओ|बता/,()=>act('scene')],[/object|detect|वस्तु|चीज़|चीज|क्या है/,()=>act('objects')],[/repeat|again|दोहर|फिर से/,()=>say(s.last)],[/help|मदद|सहायता/,()=>say(T().help)],[/hindi|हिंदी|हिन्दी/,()=>chLang('hi')],[/english|इंग्लिश|अंग्रेज/,()=>chLang('en')]]
 const run=x=>{for(const[r,fn]of CMD)if(r.test(x)){fn();return}}
 const chLang=l=>{R.current.lang=l;setLang(l);localStorage.lang=l;if(s.rec)s.rec.lang=l==='hi'?'hi-IN':'en-IN';say(l==='hi'?'हिंदी चुनी गई।':'English selected.')}
 const toggleMic=async()=>{if(s.micOn){s.micOn=false;setMic(false);if(NATIVE)SRP.stop().catch(()=>{});else if(s.rec){s.rec.onend=null;s.rec.stop();s.rec=null}return}
  if(NATIVE){try{await SRP.requestPermissions()}catch(e){}s.micOn=true;setMic(true);say(T().micMsg)
   while(s.micOn){if(s.on){await new Promise(r=>setTimeout(r,400));continue}
    try{const r=await SRP.start({language:R.current.lang==='hi'?'hi-IN':'en-IN',maxResults:1,partialResults:false,popup:false});run(((r.matches||[])[0]||'').toLowerCase())}catch(e){await new Promise(r=>setTimeout(r,600))}}return}
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR)return say(T().nomic)
  const rc=new SR();rc.continuous=true;rc.lang=R.current.lang==='hi'?'hi-IN':'en-IN';rc.onresult=e=>{if(s.on)return;run(e.results[e.results.length-1][0].transcript.toLowerCase())};rc.onend=()=>{try{rc.start()}catch(e){}};rc.start();s.rec=rc;s.micOn=true;setMic(true);say(T().micMsg)}
 const auth=async p=>{const L=T();if(p==='register'&&(!f.name.trim()||!/^\d{10,13}$/.test(f.phone.trim())||f.password.length<6||!f.ok))return say(L.needAll)
  if(p==='login'&&(!f.phone.trim()||!f.password))return say(L.needAll)
  const fd=new FormData();if(p==='register'){['name','phone','email','city','user_type','password'].forEach(k=>fd.append(k,f[k]))}else{fd.append('phone',f.phone.trim());fd.append('password',f.password)}
  const r=await fetch(BASE+'/api/'+p,{method:'POST',body:fd}).catch(()=>null);if(!r)return say(L.offline)
  if(!r.ok){const e=await r.json().catch(()=>({}));return say(typeof e.detail==='string'?e.detail:L.fail)}
  const d=await r.json();localStorage.user=JSON.stringify(d);R.current.user=d;setUser(d);setTab('home')}
 const logout=()=>{R.current.guide=false;setGuide(false);hush();localStorage.removeItem('user');R.current.user=null;setUser(null);setF({name:'',phone:'',email:'',city:'',user_type:'blind',password:'',ok:false});setMode('login')}
 useEffect(()=>{if(user)fetch(BASE+'/api/me',{headers:{Authorization:user.token}}).then(r=>{if(r.status===401)logout()}).catch(()=>{})},[])
 useEffect(()=>{if(started&&!user)say(T().regSpeak)},[started,!!user,mode])
 const setSave=async on=>{const fd=new FormData();fd.append('language',lang);fd.append('save_history',on);await fetch(BASE+'/api/settings',{method:'POST',body:fd,headers:{Authorization:user.token}});const u={...user,save_history:on};setUser(u);localStorage.user=JSON.stringify(u)}
 useEffect(()=>{if(tab==='history'&&user)fetch(BASE+'/api/history',{headers:{Authorization:user.token}}).then(r=>r.json()).then(setHist).catch(()=>{})},[tab])
 const Pill=({ok,children})=><span className={'inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm font-semibold '+(ok?'bg-emerald-500/20 text-emerald-300':ok===false?'bg-red-500/20 text-red-300':'bg-slate-700 text-slate-300')}><span className={'h-2 w-2 rounded-full '+(ok?'bg-emerald-400':ok===false?'bg-red-400':'bg-slate-400')}/>{children}</span>

 if(!started)return(<div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center p-6 text-center gap-5">
  <div className="text-6xl">👁️</div><h1 className="text-4xl font-extrabold text-yellow-400">TechEye</h1>
  <p className="text-lg text-slate-300 max-w-sm">{t.tag}</p>
  <ul className="text-left text-slate-100 space-y-2 max-w-sm text-lg">{t.points.map(p=><li key={p}>{p}</li>)}</ul>
  <button onClick={()=>setStarted(true)} className="w-full max-w-sm rounded-2xl bg-yellow-400 text-black text-2xl font-extrabold py-5 active:scale-95">{t.start}</button>
  <button onClick={()=>chLang(lang==='hi'?'en':'hi')} className="text-yellow-300 underline text-lg">{lang==='hi'?'English':'हिंदी'}</button>
  <p className="text-xs text-slate-400 max-w-sm">{t.safety}</p></div>)

 if(!user){const reg=mode==='register',inp='w-full rounded-xl bg-slate-900 border border-slate-600 p-3 text-lg',up=k=>e=>setF({...f,[k]:e.target.value});return(<div className="min-h-screen bg-slate-950 text-white p-5 max-w-md mx-auto space-y-3">
  <div className="flex justify-between items-center"><h1 className="text-2xl font-extrabold text-yellow-400">TechEye</h1><button onClick={()=>chLang(lang==='hi'?'en':'hi')} className="rounded-full border-2 border-yellow-400 px-4 py-1 font-bold text-yellow-300">{lang==='hi'?'English':'हिंदी'}</button></div>
  <h2 className="text-3xl font-bold">{reg?t.regTitle:t.login}</h2>{reg&&<p className="text-slate-300">{t.regSub}</p>}
  {reg&&<input className={inp} placeholder={t.name} aria-label={t.name} value={f.name} onChange={up('name')}/>}
  <input className={inp} type="tel" inputMode="numeric" placeholder={t.phone} aria-label={t.phone} value={f.phone} onChange={up('phone')}/>
  {reg&&<><input className={inp} type="email" placeholder={t.email} aria-label={t.email} value={f.email} onChange={up('email')}/><input className={inp} placeholder={t.city} aria-label={t.city} value={f.city} onChange={up('city')}/>
   <label className="block text-slate-300">{t.utype}<select className={inp} value={f.user_type} onChange={up('user_type')}><option value="blind">{t.ut1}</option><option value="helper">{t.ut2}</option><option value="other">{t.ut3}</option></select></label></>}
  <input className={inp} type="password" placeholder={t.password} aria-label={t.password} value={f.password} onChange={up('password')}/>
  {reg&&<label className="flex gap-3 items-start text-sm text-slate-300"><input type="checkbox" className="h-6 w-6 mt-1" checked={f.ok} onChange={e=>setF({...f,ok:e.target.checked})}/>{t.consent}</label>}
  <button onClick={()=>auth(mode)} className="w-full rounded-2xl bg-yellow-400 text-black text-xl font-extrabold py-4 active:scale-95">{reg?t.register:t.login}</button>
  <button onClick={()=>setMode(reg?'login':'register')} className="w-full text-yellow-300 underline text-lg py-2">{reg?t.haveAcc:t.noAcc}</button>
  <div role="status" aria-live="polite" className="text-yellow-200 min-h-[2rem]">{msg}</div></div>)}
 return(<div className="min-h-screen bg-slate-950 text-white pb-24">
  <header className="flex items-center justify-between px-4 py-3 border-b border-slate-800"><h1 className="text-2xl font-extrabold text-yellow-400">TechEye</h1>
   <button onClick={()=>chLang(lang==='hi'?'en':'hi')} className="rounded-full border-2 border-yellow-400 px-4 py-1 font-bold text-yellow-300">{lang==='hi'?'English':'हिंदी'}</button></header>
  <main className="max-w-xl mx-auto p-4 space-y-4">
  <div className={tab==='home'?'':'hidden'}>
   <div className="flex flex-wrap gap-2 mb-3"><Pill ok={srv===null?undefined:!!srv}>{srv===null?t.checking:srv?t.serverOk:t.serverBad}</Pill>
    {srv&&<Pill ok={!!srv.currency}>{srv.currency?t.modelOk:t.modelNo}</Pill>}{srv===false&&<button onClick={ping} className="rounded-full bg-slate-700 px-3 py-1 text-sm font-semibold">{t.retry}</button>}</div>
   <video ref={v} autoPlay playsInline muted className="w-full h-48 object-cover rounded-2xl bg-slate-800 border border-slate-700"/>
   <div role="status" aria-live="polite" className="mt-3 rounded-2xl bg-slate-900 border-2 border-yellow-400/60 p-4">
    <div className="text-xs uppercase tracking-wide text-slate-400">{t.result}{busy&&' · ...'}</div>
    <div className="text-xl font-semibold mt-1 min-h-[3.5rem]">{msg||t.idle}</div>
    <div className="flex gap-2 mt-3"><button onClick={()=>say(s.last||t.idle)} className="flex-1 rounded-xl bg-slate-800 py-3 font-bold">🔊 {t.repeat}</button><button onClick={hush} className="flex-1 rounded-xl bg-slate-800 py-3 font-bold">🔇 {t.silence}</button></div></div>
   <div className="grid grid-cols-2 gap-3 mt-3">{FEATS.map(([k,ic,g])=><button key={k} onClick={()=>act(k)} className={'rounded-3xl bg-gradient-to-br '+g+' p-4 text-left text-black shadow-lg active:scale-95 min-h-[8.5rem]'}>
    <div className="text-4xl">{ic}</div><div className="text-xl font-extrabold mt-1">{t[k]}</div><div className="text-sm font-medium opacity-80">{t[k+'D']}</div></button>)}</div>
   <button onClick={()=>toggleGuide()} className={'w-full mt-3 rounded-3xl p-4 text-left border-2 '+(guide?'bg-yellow-400 text-black border-yellow-300':'bg-slate-900 border-slate-600')}>
    <div className="text-xl font-extrabold">📡 {t.guide}</div><div className="text-sm opacity-80">{guide?t.guideOn:t.guideD}</div></button>
   <button onClick={toggleMic} className={'w-full mt-3 rounded-3xl p-4 text-left border-2 '+(mic?'bg-yellow-400 text-black border-yellow-300':'bg-slate-900 border-slate-600')}>
    <div className="text-xl font-extrabold">🎤 {t.mic}</div><div className="text-sm opacity-80">{mic?t.micOn:t.help}</div></button>
   <p className="text-xs text-slate-500 mt-3">{t.safety}</p></div>
  {tab==='history'&&<div><h2 className="text-2xl font-bold mb-3">{t.history}</h2>{user&&user.save_history&&hist.length?<ul className="space-y-2">{hist.map((h,i)=><li key={i} className="rounded-xl bg-slate-900 p-3"><div className="text-xs text-yellow-300">{h.feature} · {new Date(h.ts).toLocaleString()}</div><div>{h.summary}</div></li>)}</ul>:<p className="text-slate-400">{t.noH}</p>}</div>}
  {tab==='account'&&user&&<div className="space-y-3"><h2 className="text-2xl font-bold">{t.account}</h2><p className="text-slate-400 text-sm">{t.loginHint}</p>
   <div className="rounded-2xl bg-slate-900 p-4 text-lg"><div className="font-bold">{user.name}</div><div className="text-slate-300">📱 {user.phone}</div></div>
   <label className="flex items-center gap-3 text-lg"><input type="checkbox" className="h-6 w-6" checked={!!user.save_history} onChange={e=>setSave(e.target.checked)}/>{t.saveH}</label>
   <button onClick={logout} className="rounded-xl bg-slate-800 px-5 py-3 font-bold">{t.logout}</button></div>}
  </main>
  <nav className="fixed bottom-0 inset-x-0 grid grid-cols-3 bg-slate-900 border-t border-slate-700 pb-[env(safe-area-inset-bottom)]">
   {[['home','🏠'],['history','🕘'],['account','👤']].map(([k,ic])=><button key={k} onClick={()=>setTab(k)} className={'py-3 text-sm font-bold '+(tab===k?'text-yellow-400':'text-slate-400')}><div className="text-2xl">{ic}</div>{t[k]}</button>)}</nav></div>)}

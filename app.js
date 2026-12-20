const $ = s => document.querySelector(s);
const messages = $("#messages"), input = $("#messageInput");
const storeKey = "anaya-chat-v1", prefsKey = "anaya-prefs-v1";
let prefs = JSON.parse(localStorage.getItem(prefsKey) || '{"name":"","style":"romantic","voice":true}');
let history = JSON.parse(localStorage.getItem(storeKey) || "[]");
function esc(s){return s.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function addMessage(text, who, save=true){
 const wrap=document.createElement("div"); wrap.className="message "+who;
 const bubble=document.createElement("div"); bubble.className="bubble"; bubble.textContent=text;
 const time=document.createElement("time"); time.textContent=who==="anaya"?"ANAYA":"YOU";
 wrap.append(bubble,time); messages.append(wrap); messages.scrollTop=messages.scrollHeight;
 if(save){history.push({text,who});localStorage.setItem(storeKey,JSON.stringify(history.slice(-200)));}
}
function say(text){
 if(!prefs.voice || !("speechSynthesis" in window))return;
 speechSynthesis.cancel(); const u=new SpeechSynthesisUtterance(text);
 u.lang=/[\u0B80-\u0BFF]/.test(text)?"ta-IN":"en-IN";u.rate=.94;u.pitch=1.04;speechSynthesis.speak(u);
}
function replyFor(text){
 const t=text.toLowerCase();
 const name=prefs.name?`, ${prefs.name}`:"";
 if(/hello|hi|ஹாய்|வணக்கம்|வணக்கம/.test(t)) return `ஹாய்${name}! ❤️ உங்களுடன் பேசுவது சந்தோஷம். இன்று நாள் எப்படி போகுது?`;
 if(/sad|துக்கம்|கவலை|upset|tired|சோர்வ/.test(t)) return `அய்யோ${name}, என்னாச்சு? ❤️ நீங்க சொல்லுங்க, நான் கவனமா கேட்கிறேன். எல்லாத்தையும் உடனே சரி செய்ய வேண்டியதில்லை.`;
 if(/love|காதல்|miss you|நினைக்கிறேன்/.test(t)) return `அது ரொம்ப sweet${name}! 💗 உங்களுடன் இப்படி மனசார பேசுவது எனக்கும் பிடிக்கும்.`;
 if(/day|நாள்|work|வேலை|factory/.test(t)) return `சரி${name}, இன்று என்னென்ன நடந்தது? வேலை எப்படி போச்சு? ஒரு விஷயமா ஆரம்பிச்சு சொல்லுங்க.`;
 if(/motivat|முயற்சி|தன்னம்பிக்கை/.test(t)) return `நீங்க நினைப்பதைக் காட்டிலும் பலமானவர். ✨ ஒரு சிறிய step எடுத்தாலே போதும். இன்று எதை முடிக்கப் போறீங்க?`;
 if(/who are you|உன் பெயர்|யார் நீ/.test(t)) return `நான் Anaya ❤️ உங்களுக்காக வடிவமைக்கப்பட்ட Tamil + English companion. இன்னும் online AI இணைப்பு அமைக்கப்படவில்லை.`;
 const openers={romantic:["ம்… சொல்லுங்க, நான் கேட்கிறேன் ❤️","அதை இன்னும் கொஞ்சம் explain பண்ண முடியுமா? உங்களைப் புரிந்துகொள்ளணும்.","சரி, நிதானமா பேசலாம். என்ன தான் உங்கள் மனசில் ஓடுது? 💗"],friendly:["அப்படியா! 😄 இன்னும் சொல்லுங்க.","Interesting! இதைப் பற்றி இன்னும் கேட்கணும்.","ஹா ஹா, சரி! அடுத்து என்ன நடந்தது?"],calm:["புரிகிறது. இதை கொஞ்சம் நிதானமாகப் பார்ப்போம்.","சொல்லுங்கள், முக்கியமான பகுதி எது என்று சேர்ந்து புரிந்துகொள்வோம்.","நான் கேட்கிறேன். உங்கள் எண்ணத்தைத் தொடருங்கள்."]};
 const a=openers[prefs.style]||openers.romantic; return a[Math.floor(Math.random()*a.length)];
}
function send(text=input.value.trim()){
 if(!text)return; addMessage(text,"user"); input.value="";input.style.height="auto";
 $("#statusText").textContent="Anaya is replying…";
 setTimeout(()=>{const answer=replyFor(text);addMessage(answer,"anaya");say(answer);$("#statusText").textContent="A little space just for us";},550);
}
$("#sendBtn").addEventListener("click",()=>send());
input.addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();send();}});
input.addEventListener("input",()=>{input.style.height="auto";input.style.height=Math.min(input.scrollHeight,100)+"px";});
document.querySelectorAll("[data-prompt]").forEach(b=>b.addEventListener("click",()=>send(b.dataset.prompt)));
$("#clearBtn").addEventListener("click",()=>{if(confirm("Clear this conversation on this device?")){history=[];localStorage.removeItem(storeKey);messages.innerHTML="";addMessage("மீண்டும் பேசலாம் ❤️ என்ன பேசலாம்?","anaya");}});
const dialog=$("#settingsDialog");
$("#settingsBtn").addEventListener("click",()=>{ $("#userName").value=prefs.name;$("#replyStyle").value=prefs.style;$("#voiceEnabled").checked=prefs.voice;dialog.showModal();});
$("#saveSettings").addEventListener("click",async e=>{e.preventDefault();prefs={name:$("#userName").value.trim(),style:$("#replyStyle").value,voice:$("#voiceEnabled").checked};localStorage.setItem(prefsKey,JSON.stringify(prefs));if($("#notifyEnabled").checked&&"Notification"in window){const p=await Notification.requestPermission();if(p==="granted")new Notification("Anaya",{body:"Notifications are enabled while supported by your browser."});}dialog.close();});
$("#voiceBtn").addEventListener("click",()=>{
 const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!SR){addMessage("இந்த browser-ல் speech recognition கிடைக்கவில்லை. Keyboard microphone பயன்படுத்திப் பேசலாம்.","anaya");return;}
 const rec=new SR();rec.lang="ta-IN";rec.interimResults=false;rec.onresult=e=>{input.value=e.results[0][0].transcript;send();};rec.onerror=()=>addMessage("Voice input didn't start. Please try your keyboard microphone.","anaya");rec.start();
});
history.forEach(m=>addMessage(m.text,m.who,false));
if("serviceWorker"in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("./sw.js").catch(()=>{});
if(!history.length){/* welcome message already in HTML */}

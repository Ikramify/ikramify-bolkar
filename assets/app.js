/* IkramiFy BolKar — shared data layer + Roman Urdu intent engine */
(function (global) {
"use strict";
var KEY = "bolkar_v1";
function todayStr(d){d=d||new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");}
function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,7);}
function seed(){
  var t=todayStr();
  return {
    customers:[
      {id:"c1",name:"Ahmed",phone:"0300-1234567",balance:1500,txns:[{type:"udhaar",amount:2000,date:t,note:"Grocery"},{type:"payment",amount:500,date:t,note:"Cash"}]},
      {id:"c2",name:"Bilal",phone:"0321-7654321",balance:800,txns:[{type:"udhaar",amount:800,date:t,note:"Mobile load + grocery"}]},
      {id:"c3",name:"Fatima",phone:"0333-5558899",balance:0,txns:[{type:"udhaar",amount:1200,date:t,note:"Monthly rashan"},{type:"payment",amount:1200,date:t,note:"Paid full"}]}
    ],
    orders:[
      {id:"o1",item:"Chicken Biryani",qty:2,price:350,customer:"Ahmed",status:"Delivered",date:t},
      {id:"o2",item:"Daal Chawal",qty:3,price:200,customer:"Bilal",status:"Preparing",date:t},
      {id:"o3",item:"Chicken Karahi",qty:1,price:1200,customer:"Fatima",status:"New",date:t}
    ],
    reminders:[
      {id:"r1",text:"Dawai leni hai",time:"09:00",date:t,done:false},
      {id:"r2",text:"Supplier ko payment karni hai",time:"17:00",date:t,done:false}
    ],
    chat:[]
  };
}
function load(){
  try{var raw=global.localStorage&&global.localStorage.getItem(KEY);
    if(raw){var d=JSON.parse(raw);if(d&&d.customers)return d;}}catch(e){}
  var s=seed();save(s);return s;
}
function save(d){try{global.localStorage&&global.localStorage.setItem(KEY,JSON.stringify(d));}catch(e){}}
function reset(){var s=seed();save(s);return s;}
function money(n){return "Rs. "+Number(n||0).toLocaleString("en-PK");}

/* ---------- Number parsing: digits + Roman Urdu words ---------- */
var WORDS={ek:1,do:2,teen:3,char:4,chaar:4,paanch:5,panch:5,chhe:6,chay:6,saat:7,aath:8,nau:9,das:10,
gyarah:11,barah:12,terah:13,chaudah:14,pandrah:15,solah:16,satrah:17,atharah:18,unees:19,bees:20,
tees:30,chalees:40,pachaas:50,pachas:50,saath:60,sattar:70,assi:80,nabbay:90,nawway:90};
function parseNumber(text){
  if(!text)return null;
  var t=(" "+String(text).toLowerCase().replace(/,/g,"")+" ");
  var digit=t.match(/\d+(?:\.\d+)?/);
  if(digit)return parseFloat(digit[0]);
  var tokens=t.trim().split(/\s+/),total=0,current=0,found=false;
  for(var i=0;i<tokens.length;i++){
    var w=tokens[i];
    if(WORDS[w]!==undefined){current+=WORDS[w];found=true;}
    else if(w==="sau"||w==="so"){current=(current||1)*100;found=true;}
    else if(w==="hazaar"||w==="hazar"){total+=(current||1)*1000;current=0;found=true;}
    else if(w==="lakh"){total+=(current||1)*100000;current=0;found=true;}
    else if(found&&current>0){/* keep scanning for multipliers */}
  }
  return found?total+current:null;
}

/* ---------- Bijli bill estimate (slab approximation, labelled estimate) ---------- */
function estimateBill(units){
  units=Math.max(0,Number(units)||0);
  var slabs=[[100,16],[100,22],[100,28],[Infinity,35]],left=units,cost=0;
  for(var i=0;i<slabs.length&&left>0;i++){var take=Math.min(left,slabs[i][0]);cost+=take*slabs[i][1];left-=take;}
  var fixed=units>0?200:0,tax=Math.round(cost*0.17);
  return {units:units,energy:cost,fixed:fixed,tax:tax,total:cost+fixed+tax};
}

/* ---------- Helpers ---------- */
function findCustomer(data,name){
  if(!name)return null;var n=name.toLowerCase();
  for(var i=0;i<data.customers.length;i++)
    if(data.customers[i].name.toLowerCase()===n)return data.customers[i];
  return null;
}
function getOrCreateCustomer(data,name){
  var c=findCustomer(data,name);
  if(!c){c={id:uid(),name:name,phone:"",balance:0,txns:[]};data.customers.push(c);}
  return c;
}
function cap(s){return s?s.charAt(0).toUpperCase()+s.slice(1):s;}
var MENU={"biryani":350,"chicken biryani":350,"daal chawal":200,"dal chawal":200,"karahi":1200,"chicken karahi":1200,
"burger":300,"pizza":900,"chai":80,"roti":30,"naan":40,"samosa":60,"pakora":150,"haleem":250,"nihari":450};
function salesToday(data){
  var t=todayStr(),sum=0,count=0;
  data.orders.forEach(function(o){if(o.date===t&&o.status!=="Cancelled"){sum+=o.qty*o.price;count++;}});
  return {total:sum,count:count};
}

/* ---------- Intent engine ---------- */
function applyCommand(rawText,data){
  var text=String(rawText||"").trim();
  var t=text.toLowerCase();
  var amount=parseNumber(t);
  function done(intent,reply,extra){var r={intent:intent,reply:reply};if(extra)for(var k in extra)r[k]=extra[k];return r;}

  if(/^(salam|assalam|hello|hi|hey)\b/.test(t)||t.indexOf("assalam o alaikum")>-1)
    return done("greeting","Wa alaikum assalam! Main BolKar hoon. Bolo, kya kaam hai? Udhaar likhna hai, order, bill ya reminder?");
  if(t.indexOf("kya kar sakte")>-1||t.indexOf("help")>-1||t.indexOf("madad")>-1)
    return done("help","Main ye kar sakta hoon: udhaar likhna, payment likhna, balance batana, aaj ki sale, order likhna, bijli bill estimate, aur reminder lagana. Misal: 'Ahmed ka 500 udhaar likho'.");
  if(t.indexOf("shukriya")>-1||t.indexOf("thank")>-1)
    return done("thanks","Khush aamdeed! Aur koi kaam ho to bas bol dein.");

  /* Balance query */
  var mBal=t.match(/^([a-z]+)\s+(?:ka|ki)\s+balance/)||t.match(/balance\s+(?:of\s+)?([a-z]+)/);
  if(t.indexOf("balance")>-1&&mBal){
    var bc=findCustomer(data,cap(mBal[1]));
    if(!bc)return done("balance",cap(mBal[1])+" naam ka customer khata mein nahi mila.");
    return done("balance",bc.name+" ka balance "+money(bc.balance)+" hai."+(bc.balance>0?" Udhaar baqi hai.":" Koi udhaar baqi nahi."),{customer:bc.name,balance:bc.balance});
  }
  /* Payment */
  var mPay=t.match(/^([a-z]+)\s+ne\s+/)||t.match(/^([a-z]+)\s+(?:payment|paisay|paise)/);
  if((t.indexOf("diye")>-1||t.indexOf("diya")>-1||t.indexOf("payment")>-1||t.indexOf("jama")>-1)&&amount&&mPay){
    var pc=getOrCreateCustomer(data,cap(mPay[1]));
    pc.balance=Math.max(0,pc.balance-amount);
    pc.txns.push({type:"payment",amount:amount,date:todayStr(),note:"Voice payment"});
    return done("payment","Theek hai, "+pc.name+" ki "+money(amount)+" payment likh di. Ab balance "+money(pc.balance)+" hai.",{customer:pc.name,amount:amount,balance:pc.balance});
  }
  /* Udhaar add */
  var mUdh=t.match(/^([a-z]+)\s+(?:ka|ki|ko)\s+/);
  if(t.indexOf("udhaar")>-1||t.indexOf("udhar")>-1){
    if(!amount)return done("udhaar","Kitna udhaar likhna hai? Misal: 'Ahmed ka 500 udhaar likho'.");
    var name=mUdh?cap(mUdh[1]):"Customer";
    var uc=getOrCreateCustomer(data,name);
    uc.balance+=amount;
    uc.txns.push({type:"udhaar",amount:amount,date:todayStr(),note:"Voice udhaar"});
    return done("udhaar","Ho gaya! "+uc.name+" ka "+money(amount)+" udhaar khata mein likh diya. Total balance "+money(uc.balance)+" hai.",{customer:uc.name,amount:amount,balance:uc.balance});
  }
  /* Sales */
  if(t.indexOf("sale")>-1||t.indexOf("bikri")>-1){
    var s=salesToday(data);
    return done("sales","Aaj ki sale "+money(s.total)+" hui hai, kul "+s.count+" order hue.",{total:s.total,count:s.count});
  }
  /* Bill */
  if(t.indexOf("bill")>-1||t.indexOf("bijli")>-1||t.indexOf("unit")>-1){
    if(!amount)return done("bill","Kitne unit ka bill estimate chahiye? Misal: '250 unit bijli bill kitna'.");
    var b=estimateBill(amount);
    return done("bill",b.units+" unit ka bill takreeban "+money(b.total)+" aayega. Ye estimate hai, asal bill slab aur tax par depend karta hai.",{units:b.units,total:b.total});
  }
  /* Reminder */
  if(t.indexOf("yaad dilao")>-1||t.indexOf("reminder")>-1||t.indexOf("yaad karana")>-1){
    var tm=t.match(/(\d{1,2})(?::(\d{2}))?\s*baje/);
    var hour=tm?parseInt(tm[1],10):9, min=tm&&tm[2]?tm[2]:"00";
    if(t.indexOf("sham")>-1||t.indexOf("raat")>-1){if(hour<12)hour+=12;}
    var time=String(hour).padStart(2,"0")+":"+min;
    var what=text.replace(/kal|aaj|yaad dilao|reminder|baje|\d{1,2}(:\d{2})?/gi,"").replace(/\s+/g," ").trim();
    if(!what)what="Kaam yaad karna hai";
    what=cap(what);
    var date=new Date();if(t.indexOf("kal")>-1)date.setDate(date.getDate()+1);
    data.reminders.push({id:uid(),text:what,time:time,date:todayStr(date),done:false});
    return done("reminder","Reminder laga diya: '"+what+"' "+(t.indexOf("kal")>-1?"kal":"aaj")+" "+time+" baje.",{text:what,time:time});
  }
  /* Order */
  if(t.indexOf("order")>-1){
    var qty=1,item="Item";
    var mOrd=t.match(/order\s+(?:likho\s+)?(.+)$/)||t.match(/(.+?)\s+ka order/);
    var rest=mOrd?mOrd[1].trim():"";
    var qn=parseNumber(rest);
    if(qn&&qn<=50){qty=qn;rest=rest.replace(/^\d+\s*/,"").replace(/^(ek|do|teen|char|paanch)\s+/,"");}
    if(rest)item=cap(rest);
    var price=MENU[rest]||MENU[item.toLowerCase()]||0;
    var order={id:uid(),item:item,qty:qty,price:price,customer:"Walk-in",status:"New",date:todayStr()};
    data.orders.push(order);
    return done("order","Order likh diya: "+qty+" x "+item+(price?" = "+money(qty*price):"")+". Status: New.",{order:order});
  }
  return done("unknown","Samajh nahi aaya. Aise bolo: 'Ahmed ka 500 udhaar likho', 'aaj ki sale kitni hui', ya '250 unit bill kitna'.");
}

/* ---------- Browser UI helpers ---------- */
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
function toast(msg){
  if(typeof document==="undefined")return;
  var el=document.querySelector(".toast");
  if(!el){el=document.createElement("div");el.className="toast";document.body.appendChild(el);}
  el.textContent=msg;el.classList.add("show");
  setTimeout(function(){el.classList.remove("show");},2600);
}
function speak(text){
  try{
    if(!global.speechSynthesis)return false;
    global.speechSynthesis.cancel();
    var u=new SpeechSynthesisUtterance(text);
    u.lang="ur-PK";u.rate=0.96;
    var voices=global.speechSynthesis.getVoices();
    var v=voices.filter(function(x){return /ur|hi/i.test(x.lang);})[0];
    if(v)u.voice=v;
    global.speechSynthesis.speak(u);return true;
  }catch(e){return false;}
}
function initChrome(){
  if(typeof document==="undefined")return;
  var page=document.body.getAttribute("data-page")||"";
  document.querySelectorAll("nav.links a,.bottom-nav a").forEach(function(a){
    if(a.getAttribute("data-nav")===page)a.classList.add("active");
  });
  var burger=document.querySelector(".burger"),links=document.querySelector("nav.links");
  if(burger&&links)burger.addEventListener("click",function(){links.classList.toggle("open");});
  document.querySelectorAll("[data-reset]").forEach(function(b){
    b.addEventListener("click",function(){reset();toast("Demo data reset ho gaya");setTimeout(function(){location.reload();},700);});
  });
}
if(typeof document!=="undefined")document.addEventListener("DOMContentLoaded",initChrome);

var api={KEY:KEY,seed:seed,load:load,save:save,reset:reset,money:money,parseNumber:parseNumber,
estimateBill:estimateBill,applyCommand:applyCommand,salesToday:salesToday,findCustomer:findCustomer,
esc:esc,toast:toast,speak:speak,todayStr:todayStr,uid:uid};
global.BolKar=api;
if(typeof module!=="undefined"&&module.exports)module.exports=api;
})(typeof window!=="undefined"?window:globalThis);

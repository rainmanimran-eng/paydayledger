/* Payday Ledger — app logic.
   Data lives in one JSON file on the phone (written by the Android side, see Store.java).
   Every visible word comes from the string files in /i18n via t("key"). */
(function(){
"use strict";

/* ---------- native bridge ---------- */
const N=window.Android||null;
function nat(name){const a=Array.prototype.slice.call(arguments,1);try{if(N&&typeof N[name]==="function")return N[name].apply(N,a)}catch(e){console.error(name,e)}return undefined}
function natJson(name){const r=nat.apply(null,arguments);try{return r?JSON.parse(r):null}catch(e){return null}}
/* Pro is switched on/off in ProConfig.java (PRO_ENABLED). While off, no Pro or payment UI exists at all. */
const PRO_ENABLED=nat("proEnabled")===true;
function isPro(){return PRO_ENABLED&&nat("isPro")===true}

/* ---------- constants ---------- */
const ICON={
  groceries:"M3 9h18l-2 11H5zM8 9l4-5 4 5M9 13v4M15 13v4",
  dining:"M5 3v7a2 2 0 0 0 4 0V3M7 10v11M17 3c-2 1-3 3-3 6s1 4 3 4v8",
  housing:"M11 9a4 4 0 1 0 8 0a4 4 0 1 0-8 0M12.2 11.8L4 20M7 17l2 2M5 19l1.5 1.5",
  bills:"M13 2L4 14h7l-1 8 9-12h-7z",
  laundry:"M5 2h14a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1zM4 7h16M8 4.5h.01M8 14a4 4 0 1 0 8 0a4 4 0 1 0-8 0",
  transport:"M5 4h14a1 1 0 0 1 1 1v12H4V5a1 1 0 0 1 1-1zM4 11h16M7 17v3M17 17v3M7.5 14h.01M16.5 14h.01",
  mobile:"M7 2h10a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1zM11 18h2",
  senthome:"M22 2L11 13M22 2l-7 20-4-9-9-4z",
  family:"M9 11a3.5 3.5 0 1 0 0-7a3.5 3.5 0 1 0 0 7zM2 20c0-3.3 3.1-6 7-6s7 2.7 7 6M17 11a3 3 0 1 0 0-6M19 14c1.8.8 3 2.9 3 6",
  charity:"M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z",
  health:"M9 3h6v6h6v6h-6v6H9v-6H3V9h6z",
  personal:"M6 9a3 3 0 1 0 0-6a3 3 0 1 0 0 6zM6 21a3 3 0 1 0 0-6a3 3 0 1 0 0 6zM8.1 7.9L20 20M8.1 16.1L20 4",
  clothes:"M8 3L3 6l2 5 3-1v11h8V10l3 1 2-5-5-3a4 4 0 0 1-8 0z",
  shopping:"M5 8h14l-1 13H6zM9 8V6a3 3 0 0 1 6 0v2",
  education:"M4 4h6a2 2 0 0 1 2 2v14a2 2 0 0 0-2-2H4zM20 4h-6a2 2 0 0 0-2 2v14a2 2 0 0 1 2-2h6z",
  gifts:"M3 8h18v4H3zM5 12v9h14v-9M12 8v13M12 8c-1-3-5-4-5-1s5 1 5 1zM12 8c1-3 5-4 5-1s-5 1-5 1z",
  entertainment:"M3 7h18v3a2 2 0 0 0 0 4v3H3v-3a2 2 0 0 0 0-4zM14 7v2M14 11v2M14 15v2",
  subs:"M3 5h18v12H3zM8 21h8M12 17v4M10 8.5l4 2.5-4 2.5z",
  travel:"M17.8 19.2L16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z",
  loan:"M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6M9 16h3",
  documents:"M3 5h18v14H3zM7 10a2 2 0 1 0 4 0a2 2 0 1 0-4 0M6 16c.5-1.5 2-2 3-2s2.5.5 3 2M14 9h4M14 13h4",
  other:"M5 12h.01M12 12h.01M19 12h.01",
  salary:"M3 6h18v12H3zM9 12a3 3 0 1 0 6 0a3 3 0 1 0-6 0M6 9h.01M18 15h.01",
  freelance:"M5 5h14v10H5zM2 19h20",
  bonus:"M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z",
  business:"M4 10v10h16V10M3 10l2-6h14l2 6zM10 20v-5h4v5",
  rental:"M3 11l9-7 9 7M5 10v10h14V10M10 20v-5h4v5",
  gift:"M3 8h18v4H3zM5 12v9h14v-9M12 8v13M12 8c-1-3-5-4-5-1s5 1 5 1zM12 8c1-3 5-4 5-1s-5 1-5 1z",
  "other-in":"M12 5v14M5 12h14",
  emergency:"M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6zM12 8v4M12 16h.01",
  general:"M4 7c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zM4 7v5c0 1.7 3.6 3 8 3s8-1.3 8-3V7M4 12v5c0 1.7 3.6 3 8 3s8-1.3 8-3v-5",
  goal:"M5 21V4M5 4h11l-2 4 2 4H5",
  stocks:"M3 17l6-6 4 4 8-8M15 7h6v6",
  funds:"M12 3v9h9A9 9 0 1 1 12 3zM15 3.5A9 9 0 0 1 20.5 9H15z",
  gold:"M3 20l2-6h6l2 6zM11 20l2-6h6l2 6zM7 14l2-6h6l2 6z",
  retirement:"M12 3v2M4.2 7l1.7 1M19.8 7l-1.7 1M3 16h18M7 16a5 5 0 0 1 10 0M5 20h14",
  crypto:"M12 2l9 5v10l-9 5-9-5V7z",
  "other-inv":"M12 5v14M5 12h14",
  g_house:"M3 11l9-7 9 7M5 10v10h14V10M9 20v-5h6v5",
  g_plot:"M3 20h18M5 20l3-6h8l3 6M12 14V4l5 2-5 2",
  g_flat:"M5 3h14v18H5zM9 7h.01M15 7h.01M9 11h.01M15 11h.01M9 15h.01M15 15h.01M10 21v-3h4v3",
  g_education:"M2 9l10-5 10 5-10 5zM6 11v5c0 1.5 3 3 6 3s6-1.5 6-3v-5M22 9v6",
  g_wedding:"M4 14a5 5 0 1 0 10 0a5 5 0 1 0-10 0M10 14a5 5 0 1 0 10 0a5 5 0 1 0-10 0M12 3l2 2-2 2-2-2z",
  g_hajj:"M4 7l8-4 8 4v10l-8 4-8-4zM4 7l8 4 8-4M12 11v10M4 10.5l8 4 8-4",
  g_medical:"M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10zM12 9v5M9.5 11.5h5",
  g_loan:"M6 3h12v18l-3-2-3 2-3-2-3 2zM9 12l2 2 4-4",
  g_vehicle:"M3 17v-4l2-5h14l2 5v4h-2M9 17h6M5 17H3M5 17a2 2 0 1 0 4 0a2 2 0 1 0-4 0M15 17a2 2 0 1 0 4 0a2 2 0 1 0-4 0",
  coffee:"M4 8h13v5a6 6 0 0 1-6 6H10a6 6 0 0 1-6-6zM17 10h1.5a2.5 2.5 0 0 1 0 5H17M8 2v3M12 2v3",
  gym:"M6 7v10M3 9v6M18 7v10M21 9v6M6 12h12",
  game:"M6 8h12a4 4 0 0 1 4 4v1a3 3 0 0 1-5.2 2L15 13H9l-1.8 2A3 3 0 0 1 2 13v-1a4 4 0 0 1 4-4zM7 11v3M5.5 12.5h3M16 11.5h.01M18 13h.01",
  tool:"M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z",
  tag:"M3 3h8l10 10-8 8L3 11zM7.5 7.5h.01",
  music:"M9 18V5l12-2v13M3 18a3 3 0 1 0 6 0a3 3 0 1 0-6 0M15 16a3 3 0 1 0 6 0a3 3 0 1 0-6 0",
  camera:"M4 7h3l2-3h6l2 3h3v13H4zM9 13a3 3 0 1 0 6 0a3 3 0 1 0-6 0",
  plant:"M12 21v-9M12 12c0-4 3-7 8-7 0 5-3 7-8 7zM12 14c0-3-2-5-7-5 0 4 2 5 7 5",
  cake:"M4 21h16M5 21v-8h14v8M5 16c2 1.5 4 1.5 7 0s5-1.5 7 0M12 13V9M12 6v.01",
  umbrella:"M3 12a9 9 0 0 1 18 0zM12 12v7a2 2 0 0 0 4 0M12 3v1",
  back:"M15 18l-6-6 6-6", chev:"M9 6l6 6-6 6", check:"M5 12l5 5 9-10", plus:"M12 5v14M5 12h14", minus:"M5 12h14",
  arrow:"M5 12h14M13 6l6 6-6 6", save:"M12 3v12M7 10l5 5 5-5M5 21h14",
  share:"M18 8a3 3 0 1 0 0-6a3 3 0 1 0 0 6zM6 15a3 3 0 1 0 0-6a3 3 0 1 0 0 6zM18 22a3 3 0 1 0 0-6a3 3 0 1 0 0 6zM8.6 13.5l6.8 4M15.4 6.5l-6.8 4",
  restore:"M12 21V9M7 14l5-5 5 5M5 3h14", lock:"M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4",
  cal:"M3 5h18v16H3zM3 10h18M8 3v4M16 3v4", lang:"M4 5h8M8 3v2M6 5c0 4 3 7 6 8M10 5c0 3-3 7-6 9M13 21l4-9 4 9M14.5 18h5",
  info:"M12 21a9 9 0 1 0 0-18a9 9 0 1 0 0 18zM12 11v6M12 7.5h.01", clock:"M12 21a9 9 0 1 0 0-18a9 9 0 1 0 0 18zM12 7v5l3 2",
  userx:"M12 12a4 4 0 1 0 0-8a4 4 0 1 0 0 8zM4 20c0-3.3 3.6-6 8-6M3 3l18 18",
  cloudx:"M17.5 19H8a5 5 0 1 1 1.2-9.9A6 6 0 0 1 20 11.5a4 4 0 0 1-.4 7.4M3 3l18 18",
  folder:"M3 6h6l2 2h10v11H3z", money:"M3 6h18v12H3zM9 12a3 3 0 1 0 6 0a3 3 0 1 0-6 0", star:"M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z",
  bell:"M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4", out:"M12 3v12M7 8l5-5 5 5M5 21h14"
};
ICON.g_home=ICON.travel;ICON.g_emergency=ICON.emergency;ICON.g_business=ICON.business;ICON.g_other=ICON.star;
/* Colour family of each built-in category (see --tn-* / --ti-* in app.css) */
const TINT={groceries:"orange",dining:"orange",housing:"blue",bills:"blue",laundry:"blue",transport:"teal",mobile:"teal",travel:"teal",senthome:"slate",family:"slate",charity:"slate",health:"rose",personal:"rose",clothes:"purple",shopping:"purple",education:"amber",gifts:"amber",entertainment:"amber",subs:"amber",loan:"gray",documents:"gray",other:"gray",
  salary:"slate",freelance:"blue",bonus:"amber",business:"orange",rental:"blue",gift:"amber","other-in":"gray",emergency:"blue",general:"orange",goal:"orange"};
const TINTS=["orange","blue","teal","slate","rose","purple","amber","gray"];
const CUSTOM_ICONS=["coffee","gym","game","tool","tag","star","music","camera","plant","cake","umbrella","g_vehicle"];
const CATS={
  expense:[["groceries","need"],["dining","want"],["housing","need"],["bills","need"],["laundry","need"],["transport","need"],["mobile","need"],["senthome","need"],["family","need"],["charity","need"],["health","need"],["personal","want"],["clothes","want"],["shopping","want"],["education","need"],["gifts","want"],["entertainment","want"],["subs","want"],["travel","want"],["loan","need"],["documents","need"],["other","want"]],
  income:[["salary"],["freelance"],["bonus"],["business"],["rental"],["gift"],["other-in"]],
  save:[["emergency"],["general"],["goal"]],
  invest:[["stocks"],["funds"],["gold"],["retirement"],["crypto"],["other-inv"]]
};
/* Categories left out of the "what if" tip: rent, bills, money for family and essentials are not easy to cut */
const NO_CUT=["housing","bills","senthome","family","health","education","charity","loan","documents"];
/* Goal types: id and colour family. The icon is ICON["g_"+id]. */
const GOAL_TYPES=[["home","orange"],["house","slate"],["plot","slate"],["flat","slate"],["emergency","blue"],["education","purple"],["wedding","rose"],["hajj","teal"],["business","orange"],["medical","rose"],["loan","blue"],["vehicle","purple"],["other","gray"]];
const MILESTONES=[25,50,75,100];
const DATA_VERSION=3;
const DEFAULTS={currency:"QAR",saveTarget:20,budgets:{},goals:[],recurring:[],custom:{expense:[],income:[]},onboarded:false,palette:"green",payday:{day:0,before:true,on:true,backup:true},split:{},weekly:true};
const LOGO='<svg viewBox="0 0 100 100" aria-hidden="true"><rect width="100" height="100" rx="26" fill="#33414F"/><g transform="translate(0 -8)"><path d="M26 57a24 24 0 0 1 48 0z" fill="#FFB38A"/><rect x="16" y="60" width="68" height="9" rx="4.5" fill="#FFFFFF"/><rect x="27" y="74" width="46" height="7" rx="3.5" fill="#FFFFFF" opacity=".5"/><rect x="38" y="86" width="24" height="6" rx="3" fill="#FFFFFF" opacity=".25"/></g></svg>';
const LS_V1="payday-ledger-qar-v1", LS_V2="payday-ledger-v2", LS_LANG="payday-ledger-lang", LS_WELCOME="payday-ledger-welcomed";

/* ---------- state ---------- */
const S={ym:curYm(),view:"home",from:"home",goalId:null,months:{},settings:clone(DEFAULTS),demo:false,filter:"all",q:"",whatIf:null};
let LANG="en",L=null,EN={};

/* ---------- strings ---------- */
function raw(k){if(L&&L[k]!=null&&L[k]!=="")return L[k];return EN[k]!=null?EN[k]:k}
function t(k,p){
  let key=k;if(p&&p.n===1&&((L&&L[k+"_1"])||(!(L&&L[k])&&EN[k+"_1"])))key=k+"_1";
  return String(raw(key)).replace(/\{(\w+)\}/g,(m,x)=>p&&p[x]!=null?p[x]:m);
}
function savedLang(){return nat("getLang")||lsGet(LS_LANG)||""}
function setLang(code){
  if(!I18N.langs[code])code="en";
  LANG=code;L=I18N.langs[code];nat("setLang",code);lsSet(LS_LANG,code);
  const de=document.documentElement;de.lang=code;de.dir=L._dir||"ltr";
  document.querySelectorAll("[data-i18n]").forEach(el=>el.textContent=t(el.dataset.i18n,{cur:cur()}));
  document.querySelectorAll("[data-i18n-label]").forEach(el=>el.setAttribute("aria-label",t(el.dataset.i18nLabel)));
  document.title=t("app_name");
  /* hand the few Android-side texts (system screen titles) to the native code */
  const ns={};Object.keys(EN).forEach(k=>{if(k.indexOf("native_")===0)ns[k]=t(k)});nat("setStrings",JSON.stringify(ns));
}

/* ---------- helpers ---------- */
function clone(o){return JSON.parse(JSON.stringify(o))}
function lsGet(k){try{return localStorage.getItem(k)}catch(e){return null}}
function lsSet(k,v){try{localStorage.setItem(k,v)}catch(e){}}
function pad(n){return String(n).padStart(2,"0")}
function todayStr(){const d=new Date();return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate())}
function curYm(){return todayStr().slice(0,7)}
function ymOf(d){return d.slice(0,7)}
function shiftYm(ym,k){let[y,m]=ym.split("-").map(Number);m+=k;while(m<1){m+=12;y--}while(m>12){m-=12;y++}return y+"-"+pad(m)}
function monthsBetween(a,b){const[ya,ma]=a.split("-").map(Number),[yb,mb]=b.split("-").map(Number);return (yb-ya)*12+(mb-ma)}
function daysIn(ym){const[y,m]=ym.split("-").map(Number);return new Date(y,m,0).getDate()}
function monthName(ym){return t("month_"+(+ym.slice(5,7)))}
function monthShort(ym){return t("mon_"+(+ym.slice(5,7)))}
function monthYear(ym){return t("fmt_month_year",{month:monthName(ym),year:ym.slice(0,4)})}
function dateLabel(d){const[y,m,dd]=d.split("-").map(Number);return t("fmt_day",{wd:t("wd_"+new Date(y,m-1,dd).getDay()),d:dd,mon:t("mon_"+m)})}
function dateLong(d){const[y,m,dd]=d.split("-").map(Number);return t("fmt_date",{d:dd,mon:t("mon_"+m),year:y})}
function dateTime(ms){const d=new Date(ms);return t("fmt_datetime",{date:dateLong(d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate())),time:pad(d.getHours())+":"+pad(d.getMinutes())})}
function uid(){return Math.random().toString(36).slice(2,9)+Date.now().toString(36).slice(-5)}
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function cur(){return S.settings.currency||"QAR"}
/* Amounts always use English digits, e.g. "QAR 1,250". Wrapped in an isolate so they read correctly in RTL languages too. */
const _nf={};
function nf(key,opts){const k=cur()+key;if(!_nf[k]){try{_nf[k]=new Intl.NumberFormat("en-US",Object.assign({style:"currency",currency:cur(),currencyDisplay:"code"},opts))}catch(e){_nf[k]=new Intl.NumberFormat("en-US",opts)}}return _nf[k]}
function plain(n){const a=Math.abs(n),whole=a>=1000||Number.isInteger(n);return nf(whole?"i":"d",whole?{minimumFractionDigits:0,maximumFractionDigits:0}:{minimumFractionDigits:2,maximumFractionDigits:2}).format(n).replace(/ /g," ")}
function fmt(n){return "⁦"+plain(n)+"⁩"}
function fmtH(n){return fmt(n).replace(/[A-Z]{3}\s?/,'<span class="cc">$&</span>')}
function fmtC(n){return "⁦"+nf("c",{notation:"compact",maximumFractionDigits:1}).format(n).replace(/ /g," ")+"⁩"}
function pct(x){return "⁦"+Math.round(x*100)+"%⁩"}
function parseAmt(v){const n=parseFloat(String(v).replace(/[^0-9.\-]/g,""));return isFinite(n)?Math.round(n*100)/100:NaN}
function r10(x){return Math.ceil(x/10)*10}
function $(id){return document.getElementById(id)}
function lbl(o,f){return o[f+"Key"]?t(o[f+"Key"]):(o[f]||"")}

function defTint(type){return type==="invest"?"purple":type==="save"?"orange":"gray"}
function catList(type){
  const base=CATS[type]||[];const custom=(S.settings.custom&&S.settings.custom[type])||[];
  return base.map(c=>{const tn=TINT[c[0]]||defTint(type);return {id:c[0],name:t("cat_"+c[0]),kind:c[1]||null,icon:ICON[c[0]]?c[0]:"other",tint:tn,color:"var(--ti-"+tn+")"}})
    .concat(custom.map(c=>{const tn=TINTS.indexOf(c.tint)>=0?c.tint:"gray";return {id:c.id,name:c.name,kind:c.kind||"want",custom:true,icon:ICON[c.icon]?c.icon:"tag",tint:tn,color:"var(--ti-"+tn+")"}}));
}
function catInfo(type,id){return catList(type).find(c=>c.id===id)||{id:id,name:t("cat_other"),kind:"want",icon:"other",tint:"gray",color:"var(--ti-gray)"}}
/* line icons (24 px grid, drawn with the text colour) */
function svgI(name,sz,sw){return '<svg class="ic" viewBox="0 0 24 24" width="'+(sz||20)+'" height="'+(sz||20)+'" fill="none" stroke="currentColor" stroke-width="'+(sw||1.8)+'" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+(ICON[name]||ICON.other)+'"/></svg>'}
/* a round coloured badge with an icon: sz "s" (28px), default (36px), "m" (44px), "l" (64px) */
function badge(icon,tint,sz){const px={s:15,m:22,l:30}[sz]||19;return '<span class="ib'+(sz?" ib-"+sz:"")+'" style="background:var(--tn-'+tint+');color:var(--ti-'+tint+')">'+svgI(icon,px)+'</span>'}
function catBadge(c,sz){return badge(c.icon,c.tint,sz)}
function typeLabel(type){return t("type_"+type)}

/* ---------- data ---------- */
function entries(ym){return S.months[ym]||[]}
function allEntries(){let a=[];for(const k in S.months)a=a.concat(S.months[k]);return a}
function summ(ym){
  const s={income:0,expense:0,save:0,invest:0,byCat:{},need:0,want:0,byDay:new Array(daysIn(ym)).fill(0),count:0,sentGoal:0,sentFamily:0};
  for(const e of entries(ym)){
    s[e.type]+=e.amount;s.count++;
    if(e.type==="expense"){
      s.byCat[e.cat]=(s.byCat[e.cat]||0)+e.amount;
      s[catInfo("expense",e.cat).kind==="need"?"need":"want"]+=e.amount;
      const d=+e.date.slice(8)-1;if(d>=0&&d<s.byDay.length)s.byDay[d]+=e.amount;
      if(e.cat==="senthome"){if(e.goalId)s.sentGoal+=e.amount;else s.sentFamily+=e.amount}
    }
  }
  s.saved=s.save+s.invest;s.left=s.income-s.expense-s.saved;s.rate=s.income?s.saved/s.income:0;
  return s;
}
function countsToGoal(e,g){return e.goalId===g.id&&(e.type==="save"||e.type==="invest"||(e.type==="expense"&&e.cat==="senthome"))}
function goalSaved(g){let tt=+g.start||0;for(const e of allEntries())if(countsToGoal(e,g))tt+=e.amount;return tt}
function goalMonth(g,ym){let tt=0;for(const e of entries(ym))if(countsToGoal(e,g))tt+=e.amount;return tt}
function goalPct(g){return g.target?goalSaved(g)/g.target:0}
function goals(){return S.settings.goals||[]}
function activeGoals(){return goals().filter(g=>g.status==="active")}
function mainGoal(){return activeGoals()[0]||null}
/* Everyone can have as many active goals as they like (owner decision, Nov 2026). */
function maxActive(){return 9999}
/* Average monthly contribution over the last 3 months (or fewer, if the goal is newer) */
function goalPace(g){
  const c=curYm(),start=ymOf(g.created||todayStr());let sum=0,n=0;
  for(let k=2;k>=0;k--){const ym=shiftYm(c,-k);if(ym<start&&k>0)continue;sum+=goalMonth(g,ym);n++}
  return n?sum/n:0;
}
function monthsToGo(rem,pace){if(rem<=0)return 0;if(!(pace>0))return null;return Math.ceil(rem/pace)}
function duration(n){
  const y=Math.floor(n/12),m=n%12;
  if(n<=0)return t("dur_now");
  if(!y)return t("dur_months",{n:m});
  if(!m)return t("dur_years",{n:y});
  return t("dur_join",{a:t("dur_years",{n:y}),b:t("dur_months",{n:m})});
}

/* ---------- storage & migration ---------- */
function migrate(d){
  d=d||{};const v=d.v||1;
  d.months=d.months||{};d.settings=Object.assign(clone(DEFAULTS),d.settings||{});
  if(v<2){
    /* v1 → v2: goals become "going home" goals. Nothing is removed. Extra goals beyond the free limit are paused, not deleted. */
    let active=0;
    d.settings.goals=(d.settings.goals||[]).map(g=>{
      const ng=Object.assign({type:"other",date:"",hasPhoto:false,created:firstGoalDate(d.months,g.id)||todayStr(),celebrated:[]},g);
      if(!ng.status){ng.status=active<1?"active":"paused";if(ng.status==="active")active++}
      return ng;
    });
    /* v1 stored some app-made notes in English; turn them into language-neutral markers so they show in the chosen language */
    for(const k in d.months)(d.months[k]||[]).forEach(e=>{
      if(e.note==="Pay yourself first"){e.note="";e.psf=true}
      else if(e.note==="Salary"&&e.cat==="salary")e.note="";
    });
  }
  d.settings.custom=d.settings.custom||{expense:[],income:[]};d.settings.custom.expense=d.settings.custom.expense||[];d.settings.custom.income=d.settings.custom.income||[];
  d.v=DATA_VERSION;
  return d;
}
function firstGoalDate(months,id){let f=null;for(const k in months)for(const e of months[k])if(e.goalId===id&&(!f||e.date<f))f=e.date;return f}
function markPassedMilestones(g){const p=goalPct(g)*100;g.celebrated=MILESTONES.filter(m=>p>=m)}
function canWrite(){if(S.demo){toast(t("demo_locked"));return false}return true}
function save(){
  if(S.demo)return true;
  const json=JSON.stringify({v:DATA_VERSION,months:S.months,settings:S.settings});
  if(N&&N.saveData){const r=nat("saveData",json);if(r!=="ok"){toast(t("err_save"));return false}return true}
  lsSet(LS_V2,json);return true;
}
function upsertEntry(e,oldYm){
  const ym=ymOf(e.date);
  if(oldYm)S.months[oldYm]=entries(oldYm).filter(x=>x.id!==e.id);
  const arr=entries(ym).filter(x=>x.id!==e.id);arr.push(e);arr.sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:0);
  S.months[ym]=arr;save();
}
function deleteEntry(id,ym){S.months[ym]=entries(ym).filter(x=>x.id!==id);save()}

function init(){
  EN=I18N.langs.en||{};
  const chosen=savedLang();setLang(chosen||"en");
  let d=null,fromV1=false;
  const rawData=N&&N.loadData?nat("loadData"):lsGet(LS_V2);
  try{d=rawData?JSON.parse(rawData):null}catch(e){d=null}
  if(!d){
    /* Version 1 kept data inside the web view. Copy it into the new data file once; the old copy is left untouched. */
    try{const old=JSON.parse(lsGet(LS_V1)||"null");if(old&&((old.settings&&old.settings.onboarded)||Object.keys(old.months||{}).length)){d=old;fromV1=true}}catch(e){}
  }
  if(d&&((d.settings&&d.settings.onboarded)||Object.keys(d.months||{}).length)){
    const before=d.v||1;d=migrate(d);S.months=d.months;S.settings=d.settings;
    if(before<2)S.settings.goals.forEach(g=>{if(!g.celebrated||!g.celebrated.length)markPassedMilestones(g)});
    if(fromV1||before<DATA_VERSION)save();
  }else enterDemo();
  applyPalette();
  render();
  if(!S.demo)syncNative();
  if(S.demo&&!lsGet(LS_WELCOME))welcome();
  else if(!chosen)langSheet();
}
function applyPalette(){const p=isPro()?S.settings.palette:"green";if(p&&p!=="green")document.documentElement.dataset.palette=p;else delete document.documentElement.dataset.palette}

/* ---------- demo (example data, never saved) ---------- */
function enterDemo(){
  S.demo=true;let seed=11;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
  const r=(a,b)=>Math.round(a+rnd()*(b-a));const pick=a=>a[Math.floor(rnd()*a.length)];
  const set=clone(DEFAULTS);set.saveTarget=20;set.onboarded=true;
  set.budgets={groceries:1800,dining:800,transport:600,shopping:1000,entertainment:400};
  const c0=curYm();
  set.goals=[{id:"g1",nameKey:"demo_goal_house",type:"house",target:60000,start:14000,date:shiftYm(c0,30)+"-01",hasPhoto:false,status:"active",created:shiftYm(c0,-3)+"-01",celebrated:[25]}];
  set.recurring=[{id:"r1",nameKey:"demo_rent",amount:4500,cat:"housing",day:1},{id:"r2",nameKey:"demo_internet",amount:300,cat:"bills",day:5},{id:"r3",nameKey:"demo_mobile",amount:150,cat:"bills",day:12},{id:"r4",nameKey:"demo_streaming",amount:45,cat:"subs",day:18},{id:"r5",nameKey:"demo_gym",amount:250,cat:"health",day:3}];
  S.settings=set;S.months={};
  const tday=+todayStr().slice(8);
  for(const k of [3,2,1,0]){
    const ym=shiftYm(c0,-k),last=k===0?tday:daysIn(ym),list=[];
    const add=(day,type,amount,cat,noteKey,extra)=>{if(day<=last)list.push(Object.assign({id:uid(),type,amount,cat,noteKey,date:ym+"-"+pad(day)},extra||{}))};
    add(1,"income",12000,"salary","demo_salary");
    if(k===1)add(14,"income",2000,"freelance","demo_freelance");
    add(2,"save",1600,"goal","",{goalId:"g1",psf:true});
    add(3,"invest",800,"gold","demo_gold");
    for(let d=2;d<=last;d+=r(3,5))add(d,"expense",r(120,420),"groceries",pick(["demo_supermarket","demo_groceries","demo_market"]));
    for(let d=1;d<=last;d+=r(2,4))add(d,"expense",r(15,75),"transport",pick(["demo_metro","demo_taxi","demo_petrol"]));
    for(let i=0;i<5+k%2;i++)add(Math.ceil(rnd()*last)||1,"expense",r(40,220),"dining",pick(["demo_lunch","demo_karak","demo_dinner"]));
    for(let i=0;i<2+(k%3);i++)add(Math.ceil(rnd()*last)||1,"expense",r(90,650),"shopping",pick(["demo_clothes","demo_home","demo_shoes"]));
    add(Math.max(5,Math.ceil(rnd()*last)),"expense",r(60,200),"entertainment","demo_cinema");
    add(Math.max(8,Math.ceil(rnd()*last)),"expense",r(700,1200),"senthome","",k%2?{goalId:"g1"}:{});
    list.sort((a,b)=>a.date<b.date?-1:1);S.months[ym]=list;
  }
}

/* ---------- toast, sheet, overlay ---------- */
let toastT;
function toast(msg){const el=$("toast");el.textContent=msg;el.hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>el.hidden=true,3200)}
function openSheet(html){$("sheet").innerHTML=html;$("scrim").hidden=false;const f=$("sheet").querySelector("[autofocus]");if(f)setTimeout(()=>f.focus(),60)}
function closeSheet(){$("scrim").hidden=true;$("sheet").innerHTML="";goalDraft=null}
function sheetHead(title){return '<div class="sheet-h"><h2>'+title+'</h2><button class="x" data-act="close" aria-label="'+esc(t("close"))+'">×</button></div>'}
function openOverlay(html,cls){const o=$("overlay");o.className="overlay "+(cls||"");o.innerHTML=html;o.hidden=false}
function closeOverlay(){const o=$("overlay");o.hidden=true;o.innerHTML="";o.className="overlay"}

/* Android back button: overlay → sheet → Overview → leave app */
window.__appBack=function(){
  if(!$("overlay").hidden){if($("overlay").dataset.lock==="1")return true;closeOverlay();render();return true}
  if(!$("scrim").hidden){closeSheet();return true}
  if(S.view==="goal"){go("goals");return true}
  if(S.view==="goals"||S.view==="backup"||S.view==="about"){go(S.from||"home");return true}
  if(S.view!=="home"){go("home");return true}
  return false;
};

/* open a page; sub-pages (goals, backup, about) remember where they were opened from */
function go(view,extra){
  const main=["home","activity","stats","plan"];
  if(main.indexOf(view)<0&&main.indexOf(S.view)>=0)S.from=S.view;
  S.view=view;if(extra&&extra.goalId)S.goalId=extra.goalId;
  render();window.scrollTo(0,0);
}
function pageHead(title,backTo){return '<div class="vhead"><button class="back" data-act="back" data-to="'+(backTo||"")+'" aria-label="'+esc(t("back"))+'">'+svgI("back",24,2)+'</button><h1>'+esc(title)+'</h1></div>'}

/* ---------- language picker ---------- */
function langButtons(cls){return I18N.order.map(c=>'<button data-act="lang" data-lang="'+c+'" aria-pressed="'+(c===LANG)+'" lang="'+c+'">'+esc(I18N.langs[c]._name)+(cls?'<small>'+esc(I18N.langs[c]._hint||"")+'</small>':"")+'</button>').join("")}
function langSheet(){openSheet(sheetHead(esc(t("lang_pick_title")))+'<div class="langpick">'+langButtons(true)+'</div>')}
/* Tell the Android side about payday reminders and the weekly copy (they run even when the app is closed) */
function syncNative(){
  const p=S.settings.payday||{};
  nat("setReminders",JSON.stringify({day:p.day||0,before:!!p.before,on:!!p.on}));
  nat("setWeekly",S.settings.weekly!==false);
}

/* ---------- first launch: welcome ---------- */
function welcome(){
  const o=$("overlay");o.dataset.lock="1";
  const pr=[["userx","welcome_p1"],["mobile","welcome_p2"],["cloudx","welcome_p3"]];
  openOverlay('<div class="wl-sun" aria-hidden="true"><i></i><i></i><i></i><b></b><s></s></div>'+
    '<div class="wl-brand"><span class="mark">'+LOGO+'</span><span>'+esc(t("app_name"))+'</span></div>'+
    '<div class="wl-body"><h1>'+esc(t("welcome_h1"))+'<br><em>'+esc(t("welcome_h2"))+'</em></h1><p>'+esc(t("welcome_sub"))+'</p>'+
    '<div class="wl-card">'+pr.map(p=>'<div>'+svgI(p[0],20,2)+'<span>'+esc(t(p[1]))+'</span></div>').join("")+'</div>'+
    '<div class="wl-lang"><span id="wl-ll">'+esc(t("language"))+'</span><div role="group" aria-labelledby="wl-ll">'+I18N.order.map(c=>'<button data-act="wl-lang" data-lang="'+c+'" aria-pressed="'+(c===LANG)+'" lang="'+c+'">'+esc(I18N.langs[c]._name)+'</button>').join("")+'</div></div>'+
    '<div class="wl-go"><button class="wl-start" data-act="wl-start">'+esc(t("welcome_start"))+svgI("arrow",20,2.2)+'</button><button class="wl-restore" data-act="wl-restore">'+svgI("restore",18,2)+'<span>'+esc(t("welcome_restore"))+'</span></button></div></div>',"welcome");
}

/* ---------- photos ---------- */
const photoCache={};
function photoUrl(g){if(!g||!g.hasPhoto)return "";const k=g.id+":"+(g.photoV||0);if(photoCache[k]==null)photoCache[k]=nat("getPhoto",g.id)||"";return photoCache[k]}
function goalType(id){return GOAL_TYPES.find(x=>x[0]===id)||GOAL_TYPES[GOAL_TYPES.length-1]}
/* the goal's photo, or its icon in a coloured circle */
function goalBadge(g,sz){const u=photoUrl(g),gt=goalType(g.type);if(u)return '<span class="ib'+(sz?" ib-"+sz:"")+' photo" style="background-image:url(\''+u+'\')"></span>';return badge("g_"+gt[0],gt[1],sz)}
function thumb(g){return goalBadge(g,"m")}

/* ---------- render ---------- */
function render(){
  $("monthlabel").textContent=monthYear(S.ym);
  const navv={goals:"home",goal:"home",backup:"plan",about:"plan"}[S.view]||S.view;
  document.querySelectorAll("[data-view]").forEach(b=>b.setAttribute("aria-current",b.dataset.view===navv?"page":"false"));
  document.body.dataset.page=S.view;
  document.querySelectorAll('[data-i18n="rail_foot"]').forEach(el=>el.textContent=t("rail_foot",{cur:cur()}));
  const v=$("view");
  let top="";
  if(S.demo)top+='<div class="banner"><span>'+t("demo_banner")+'</span><button class="btn btn-primary btn-sm" data-act="setup">'+esc(t("start_ledger"))+'</button></div>';
  if(S.view==="goal"&&!goals().some(g=>g.id===S.goalId))S.view="goals";
  v.innerHTML=top+({home:vHome,activity:vActivity,stats:vStats,plan:vPlan,goals:vGoals,goal:vGoal,backup:vBackup,about:vAbout}[S.view]||vHome)();
  if(S.view==="activity")renderActList();
  if(S.view==="stats")updateWhatIf();
  if($("overlay").hidden&&$("scrim").hidden)setTimeout(checkMilestones,250);
}

function entryTitle(e){
  if(e.amount<0&&e.goalId)return t("took_out_title");
  if(e.noteKey)return t(e.noteKey);
  if(e.note)return e.note;
  if(e.psf||(e.goalId&&e.type!=="expense")){const g=goals().find(x=>x.id===e.goalId);if(g)return lbl(g,"name")}
  return catInfo(e.type,e.cat).name;
}
function rowHtml(e){
  const c=catInfo(e.type,e.cat);const sign=e.amount<0?"+":e.type==="income"?"+":e.type==="expense"?"−":"";
  let sub=[];const title=entryTitle(e);
  if(title!==c.name)sub.push(c.name);
  if(e.type==="expense"&&e.cat==="senthome"){const g=goals().find(x=>x.id===e.goalId);sub=[g?t("sent_to_goal",{goal:esc(lbl(g,"name"))}):t("sent_family")]}
  else if(e.type!=="expense")sub.push(typeLabel(e.type));
  sub.push(dateLabel(e.date));
  return '<button class="row" data-act="edit" data-id="'+e.id+'" data-ym="'+ymOf(e.date)+'"><span class="row-ic">'+catBadge(c)+'</span><span class="row-main"><span class="row-title">'+esc(title)+'</span><span class="row-sub">'+sub.map(x=>x.indexOf("<")>=0?x:esc(x)).join(" · ")+'</span></span><span class="amt t-'+e.type+'">'+sign+fmt(Math.abs(e.amount))+'</span></button>';
}

/* ---------- goals: shared bits ---------- */
function goalLine(g){
  const sv=goalSaved(g),rem=Math.max(0,g.target-sv);
  if(g.status==="paused")return t("x_of_y",{a:fmt(sv),b:fmt(g.target)})+" · "+esc(t("goal_paused_line"));
  if(rem<=0)return t("x_of_y",{a:fmt(sv),b:fmt(g.target)})+" · "+esc(t("goal_done"));
  const n=monthsToGo(rem,goalPace(g));
  return t("x_of_y",{a:fmt(sv),b:fmt(g.target)})+" · "+(n==null?esc(t("goal_line_nopace")):esc(t("goal_line_paydays",{n:n})));
}
function goalBar(g){const p=g.target?Math.min(1,goalSaved(g)/g.target):0;return '<span class="meter"><i style="width:'+(p*100).toFixed(1)+'%;background:var(--ti-'+goalType(g.type)[1]+')"></i></span>'}
function goalMini(g){
  const p=g.target?Math.min(1,goalSaved(g)/g.target):0;
  return '<button class="gmini'+(g.status==="paused"?" paused":"")+'" data-act="goal-open" data-id="'+g.id+'">'+goalBadge(g,"m")+'<span class="gm"><span class="gmt"><b>'+esc(lbl(g,"name"))+'</b><span class="muted num">'+pct(p)+'</span></span>'+goalBar(g)+'<span class="small muted num">'+goalLine(g)+'</span></span></button>';
}
/* days from today to the next payday (0 = today), or null when no payday is set */
function daysToPayday(){
  const d=(S.settings.payday||{}).day;if(!d)return null;
  const now=new Date(),y=now.getFullYear(),m=now.getMonth(),dim=(yy,mm)=>new Date(yy,mm+1,0).getDate();
  const today=new Date(y,m,now.getDate());let pd=new Date(y,m,Math.min(d,dim(y,m)));
  if(pd<today)pd=new Date(y,m+1,Math.min(d,dim(y,m+1)));
  return Math.round((pd-today)/864e5);
}

function vHome(){
  const ym=S.ym,s=summ(ym),isCur=ym===curYm(),future=ym>curYm();
  const target=S.settings.saveTarget||0,targetAmt=s.income*target/100,still=Math.max(0,targetAmt-s.saved);
  const free=s.left-(isCur?still:0);
  const dleft=isCur?daysIn(ym)-(+todayStr().slice(8))+1:0;
  const dpd=isCur?daysToPayday():null;
  let h='';
  const chip=dpd==null?"":'<span class="pdchip">'+svgI("cal",16,2)+'<span>'+esc(dpd===0?t("payday_today"):t("payday_in",{n:dpd}))+'</span></span>';
  if(s.income===0&&!S.demo){
    h+='<section class="hero"><div class="hero-top"><span class="label">'+esc(monthName(ym))+'</span>'+chip+'</div><div class="big num">'+fmt(0)+'</div><div class="sub">'+esc(future?t("hero_future"):t("hero_start"))+'</div><button class="btn" data-act="add" data-type="income" data-cat="salary">'+esc(t("add_salary"))+'</button></section>';
  }else{
    h+='<section class="hero"><div class="hero-top"><span class="label">'+esc(isCur?t("hero_left_now"):t("hero_left_past",{month:monthName(ym)}))+'</span>'+chip+'</div><div class="big num">'+fmt(isCur?free:s.left)+'</div>';
    if(isCur){
      const days=dpd!=null&&dpd>0?dpd:dleft;
      h+='<div class="sub">'+(free>0?(dpd!=null&&dpd>0?t("hero_per_day_pd",{amt:"<b>"+fmt(Math.floor(free/days))+"</b>",n:days}):t("hero_per_day",{amt:"<b>"+fmt(Math.floor(free/days))+"</b>",n:days})):esc(t("hero_used_up")))+(still>0?" · "+t("hero_keeps",{amt:fmt(still),pct:target}):"")+'</div>';
      const spendable=s.income-Math.max(s.saved,targetAmt),used=spendable>0?Math.min(1,s.expense/spendable):1;
      h+='<div class="hbar" aria-hidden="true"><i style="width:'+(used*100).toFixed(1)+'%"></i></div><div class="hkey"><span>'+t("hero_used",{pct:pct(used)})+'</span><span>'+esc(t("days_in",{n:+todayStr().slice(8)}))+'</span></div>';
    }else{
      h+='<div class="sub">'+(s.left>=0?t("hero_kept",{pct:pct(s.income?(s.left+s.saved)/s.income:0)}):t("hero_overspent",{amt:fmt(-s.left)}))+'</div>';
    }
    h+='</section>';
  }
  const nInc=entries(ym).filter(e=>e.type==="income").length,nExp=entries(ym).filter(e=>e.type==="expense").length;
  h+='<div class="tiles"><div class="tile"><div class="label">'+esc(t("income"))+'</div><div class="v num">'+fmtH(s.income)+'</div><div class="d">'+esc(t("n_sources",{n:nInc}))+'</div></div><div class="tile"><div class="label">'+esc(t("saved_first"))+'</div><div class="v num t-save">'+fmtH(s.saved)+'</div><div class="d">'+t("pct_of_income",{pct:pct(s.rate)})+'</div></div><div class="tile"><div class="label">'+esc(t("spent"))+'</div><div class="v num">'+fmtH(s.expense)+'</div><div class="d">'+esc(t("n_entries",{n:nExp}))+'</div></div></div>';

  const ag=activeGoals();
  if(ag.length){
    const more=ag.length-1;
    h+='<section class="card goalsbox"><div class="card-h"><h2>'+esc(t("goals_title"))+'</h2><button class="link" data-act="go" data-to="goals">'+esc(more>0?t("goals_see_more",{n:more}):t("see_all"))+'</button></div>'+goalMini(ag[0])+'</section>';
  }else if(!S.demo)h+='<section class="card"><div class="card-h"><h2>'+esc(t("goal_none_title"))+'</h2></div><p class="small muted" style="margin:0 0 12px">'+esc(t("goal_none_text"))+'</p><button class="btn btn-primary" data-act="goal-new">'+esc(t("goal_create"))+'</button></section>';

  const pend=(S.settings.recurring||[]).filter(r=>!entries(ym).some(e=>e.recurId===r.id));
  if(pend.length&&!future){
    const tot=pend.reduce((a,r)=>a+r.amount,0);
    h+='<section class="card"><div class="card-h"><h2>'+esc(t("bills_pending"))+'</h2><button class="btn btn-sm btn-primary" data-act="addallbills">'+t("add_all",{amt:fmt(tot)})+'</button></div><div class="rows">'+pend.map(r=>{const c=catInfo("expense",r.cat);return '<div class="row" style="cursor:default"><span class="row-ic">'+catBadge(c)+'</span><span class="row-main"><span class="row-title">'+esc(lbl(r,"name"))+'</span><span class="row-sub">'+esc(t("due_on_day",{n:r.day}))+' · '+esc(c.name)+'</span></span><span class="amt">'+fmt(r.amount)+'</span><button class="btn btn-sm" data-act="addbill" data-id="'+r.id+'">'+esc(t("add"))+'</button></div>'}).join("")+'</div></section>';
  }

  const recent=entries(ym).slice().sort((a,b)=>a.date<b.date?1:a.date>b.date?-1:0).slice(0,6);
  h+='<section class="card"><div class="card-h"><h2>'+esc(t("recent"))+'</h2><button class="link" data-act="go" data-to="activity">'+esc(t("see_all"))+'</button></div>'+(recent.length?'<div class="rows">'+recent.map(rowHtml).join("")+'</div>':'<div class="empty"><h3>'+esc(t("nothing_logged",{month:monthName(ym)}))+'</h3>'+esc(t("tap_plus"))+'</div>')+'</section>';

  h+='<section class="card"><div class="card-h"><h2>'+esc(t("budgets"))+'</h2><button class="link" data-act="go" data-to="plan">'+esc(t("edit"))+'</button></div>'+budgetRows(s,4)+'</section>';
  return h;
}

function budgetRows(s,limit){
  const b=S.settings.budgets||{};const ids=Object.keys(b).filter(k=>b[k]>0);
  if(!ids.length)return '<p class="muted small">'+esc(t("budgets_empty"))+'</p>';
  let rows=ids.map(id=>({id,lim:b[id],sp:s.byCat[id]||0})).sort((x,y)=>y.sp/y.lim-x.sp/x.lim);
  if(limit)rows=rows.slice(0,limit);
  return rows.map(r=>{const c=catInfo("expense",r.id),p=r.sp/r.lim;const st=p>1?["over",t("over_by",{amt:fmt(r.sp-r.lim)})]:p>.85?["near",t("amt_left",{amt:fmt(r.lim-r.sp)})]:["ok",t("amt_left",{amt:fmt(r.lim-r.sp)})];
    return '<div class="mrow"><div class="top"><span class="badge-cat"><i style="background:'+c.color+'"></i><span><b>'+esc(c.name)+'</b></span></span><span class="pill '+st[0]+'">'+st[1]+'</span></div><div class="meter"><i style="width:'+Math.min(100,p*100).toFixed(1)+'%;background:'+(p>1?"var(--danger)":p>.85?"var(--warn)":c.color)+'"></i></div><div class="small muted num">'+t("x_of_y",{a:fmt(r.sp),b:fmt(r.lim)})+'</div></div>'}).join("");
}

/* activity */
function vActivity(){
  const f=[["all","filter_all"],["expense","filter_expense"],["income","filter_income"],["saved","filter_saved"]];
  return '<section class="card"><div class="searchbar"><input class="input" id="q" type="search" placeholder="'+esc(t("search_ph"))+'" value="'+esc(S.q)+'" aria-label="'+esc(t("search_ph"))+'"><div class="chips">'+f.map(x=>'<button class="chip" data-act="filter" data-f="'+x[0]+'" aria-pressed="'+(S.filter===x[0])+'">'+esc(t(x[1]))+'</button>').join("")+'</div></div><div id="act-list"></div></section>';
}
function renderActList(){
  const box=$("act-list");if(!box)return;
  const q=S.q.trim().toLowerCase();
  let es=entries(S.ym).filter(e=>S.filter==="all"||(S.filter==="saved"?(e.type==="save"||e.type==="invest"):e.type===S.filter));
  if(q)es=es.filter(e=>entryTitle(e).toLowerCase().includes(q)||catInfo(e.type,e.cat).name.toLowerCase().includes(q));
  es.sort((a,b)=>a.date<b.date?1:a.date>b.date?-1:0);
  if(!es.length){box.innerHTML='<div class="empty"><h3>'+esc(t("no_match"))+'</h3>'+esc(t("no_match_hint"))+'</div>';return}
  const groups={};es.forEach(e=>(groups[e.date]=groups[e.date]||[]).push(e));
  const total=es.reduce((a,e)=>a+(e.type==="income"?e.amount:-e.amount),0);
  box.innerHTML='<div class="dayhead" style="padding-top:14px"><span>'+esc(t("n_entries",{n:es.length}))+'</span><span class="num">'+t("net_amt",{amt:fmt(total)})+'</span></div>'+Object.keys(groups).map(d=>{const sp=groups[d].filter(e=>e.type==="expense").reduce((a,e)=>a+e.amount,0);return '<div class="daygroup"><div class="dayhead"><span>'+esc(dateLabel(d))+'</span><span class="num">'+(sp?t("spent_amt",{amt:fmt(sp)}):"")+'</span></div><div class="rows">'+groups[d].map(rowHtml).join("")+'</div></div>'}).join("");
}

/* stats */
function niceMax(v){if(v<=0)return 10;const p=Math.pow(10,Math.floor(Math.log10(v)));for(const m of [1,1.5,2,2.5,3,4,5,6,8,10])if(m*p>=v)return m*p;return 10*p}
function donut(parts,total){
  const R=62,C=2*Math.PI*R;let off=0;
  let s='<svg viewBox="0 0 170 170" role="img" aria-label="'+esc(t("where_money_went"))+'"><circle cx="85" cy="85" r="'+R+'" fill="none" stroke="var(--surface-2)" stroke-width="22"/>';
  for(const p of parts){const len=total?p.v/total*C:0;if(len>0)s+='<circle cx="85" cy="85" r="'+R+'" fill="none" stroke="'+p.color+'" stroke-width="22" stroke-dasharray="'+Math.max(.5,len-2).toFixed(2)+' '+C.toFixed(2)+'" stroke-dashoffset="'+(-off).toFixed(2)+'" transform="rotate(-90 85 85)"/>';off+=len}
  return s+'</svg>';
}
function dailyChart(s,ym){
  const W=640,H=190,L0=62,B=26,T=12,R=8,n=s.byDay.length,max=niceMax(Math.max(...s.byDay,1));
  const cw=(W-L0-R)/n,y=v=>T+(H-T-B)*(1-v/max);
  const isCur=ym===curYm(),td=+todayStr().slice(8),daysSoFar=isCur?td:n;
  const avg=s.byDay.slice(0,daysSoFar).reduce((a,b)=>a+b,0)/Math.max(1,daysSoFar);
  let g='<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+esc(t("spending_by_day"))+'">';
  for(const tt of [0,.5,1]){const yy=y(max*tt);g+='<line x1="'+L0+'" x2="'+(W-R)+'" y1="'+yy+'" y2="'+yy+'" stroke="var(--line)" stroke-width="1"/><text x="'+(L0-8)+'" y="'+(yy+4)+'" text-anchor="end" font-size="11" fill="var(--ink-3)">'+esc(fmtC(max*tt))+'</text>'}
  s.byDay.forEach((v,i)=>{const x=L0+i*cw+cw*.18,bw=cw*.64,yy=y(v);if(v>0)g+='<rect x="'+x.toFixed(1)+'" y="'+yy.toFixed(1)+'" width="'+bw.toFixed(1)+'" height="'+(H-B-yy).toFixed(1)+'" rx="2" fill="var(--expense)" opacity="'+(isCur&&i+1===td?1:.72)+'"></rect>'});
  [1,5,10,15,20,25,n].forEach(d=>{g+='<text x="'+(L0+(d-.5)*cw).toFixed(1)+'" y="'+(H-8)+'" text-anchor="middle" font-size="11" fill="var(--ink-3)">'+d+'</text>'});
  if(avg>0){const ya=y(avg);g+='<line x1="'+L0+'" x2="'+(W-R)+'" y1="'+ya+'" y2="'+ya+'" stroke="var(--ink-2)" stroke-dasharray="4 4" stroke-width="1.2"/><text x="'+(W-R)+'" y="'+(ya-5)+'" text-anchor="end" font-size="11" font-weight="600" fill="var(--ink-2)">'+esc(t("avg_per_day",{amt:plain(avg)}))+'</text>'}
  return g+'</svg>';
}
function trendChart(){
  const yms=[];for(let k=5;k>=0;k--)yms.push(shiftYm(S.ym,-k));
  const data=yms.map(ym=>{const s=summ(ym);return{ym,i:s.income,e:s.expense,s:s.saved}});
  const W=640,H=210,L0=62,B=28,T=12,R=8,max=niceMax(Math.max(1,...data.map(d=>Math.max(d.i,d.e,d.s))));
  const gw=(W-L0-R)/6,y=v=>T+(H-T-B)*(1-v/max);
  let g='<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+esc(t("last_six"))+'">';
  for(const tt of [0,.5,1]){const yy=y(max*tt);g+='<line x1="'+L0+'" x2="'+(W-R)+'" y1="'+yy+'" y2="'+yy+'" stroke="var(--line)"/><text x="'+(L0-8)+'" y="'+(yy+4)+'" text-anchor="end" font-size="11" fill="var(--ink-3)">'+esc(fmtC(max*tt))+'</text>'}
  data.forEach((d,i)=>{const x0=L0+i*gw+gw*.16,bw=gw*.68/3;
    [["i","var(--income)"],["e","var(--expense)"],["s","var(--save)"]].forEach((k,j)=>{const v=d[k[0]],yy=y(v);if(v>0)g+='<rect x="'+(x0+j*bw).toFixed(1)+'" y="'+yy.toFixed(1)+'" width="'+(bw-2).toFixed(1)+'" height="'+(H-B-yy).toFixed(1)+'" rx="2" fill="'+k[1]+'"></rect>'});
    g+='<text x="'+(L0+(i+.5)*gw).toFixed(1)+'" y="'+(H-9)+'" text-anchor="middle" font-size="11.5" font-weight="'+(d.ym===S.ym?700:400)+'" fill="var(--'+(d.ym===S.ym?"ink":"ink-3")+')">'+esc(monthShort(d.ym))+'</text>'});
  return g+'</svg>';
}
function whatIfCard(s){
  const g=mainGoal();
  if(!g)return '<section class="card"><div class="card-h"><h2>'+esc(t("whatif_title"))+'</h2></div><p class="small muted" style="margin:0 0 12px">'+esc(t("whatif_nogoal"))+'</p><button class="btn btn-sm btn-primary" data-act="goal-new">'+esc(t("goal_create"))+'</button></section>';
  const rem=Math.max(0,g.target-goalSaved(g));
  if(rem<=0)return "";
  const pace=goalPace(g),base=monthsToGo(rem,pace);
  const cats=Object.keys(s.byCat).filter(id=>NO_CUT.indexOf(id)<0).sort((a,b)=>s.byCat[b]-s.byCat[a]);
  let tip="";
  if(cats[0]){
    const spend=s.byCat[cats[0]],cut=Math.max(10,r10(spend*.2)),withCut=monthsToGo(rem,pace+cut);
    const p={amt:"<b>"+fmt(spend)+"</b>",cat:"<b>"+esc(catInfo("expense",cats[0]).name)+"</b>",cut:"<b>"+fmt(cut)+"</b>"};
    if(base!=null&&withCut!=null&&base-withCut>0)tip=t("whatif_text",Object.assign(p,{n:base-withCut}));
    else if(withCut!=null)tip=t("whatif_text_nopace",Object.assign(p,{time:"<b>"+duration(withCut)+"</b>"}));
    if(S.whatIf==null)S.whatIf=Math.round(cut/50)*50||50;
  }
  const max=Math.max(500,Math.round((s.income||summ(shiftYm(S.ym,-1)).income||2000)*.5/50)*50);
  if(S.whatIf==null)S.whatIf=100;
  if(S.whatIf>max)S.whatIf=max;
  return '<section class="card whatif"><div class="card-h" style="margin:0"><h2>'+esc(t("whatif_title"))+'</h2><span class="small muted">'+esc(lbl(g,"name"))+'</span></div>'+(tip?'<p style="margin:0">'+tip+'</p>':"")+'<div class="field"><label for="wi">'+esc(t("whatif_slider"))+'</label><div class="big num" id="wi-amt"></div><input type="range" id="wi" min="0" max="'+max+'" step="50" value="'+S.whatIf+'"></div><div id="wi-out" class="note"></div></section>';
}
function updateWhatIf(){
  const out=$("wi-out"),g=mainGoal();if(!out||!g)return;
  const extra=S.whatIf||0,rem=Math.max(0,g.target-goalSaved(g)),pace=goalPace(g);
  $("wi-amt").innerHTML=t("whatif_extra",{amt:fmt(extra)});
  const base=monthsToGo(rem,pace),n=monthsToGo(rem,pace+extra);
  if(n==null){out.innerHTML=esc(t("whatif_move"));return}
  let txt=t("whatif_result",{date:"<b>"+monthYear(shiftYm(curYm(),n))+"</b>",time:duration(n)});
  if(base!=null&&base-n>0&&extra>0)txt+=" "+t("whatif_sooner",{n:base-n});
  out.innerHTML=txt;
}
function sentHomeCard(s){
  const total=s.sentGoal+s.sentFamily;
  return '<section class="card"><div class="card-h"><h2>'+esc(t("sent_home_title"))+'</h2><b class="num">'+fmt(total)+'</b></div>'+(total?'<div class="statline"><span>'+esc(t("sent_toward_goal"))+'</span><span class="num">'+fmt(s.sentGoal)+'</span></div><div class="statline"><span>'+esc(t("sent_family"))+'</span><span class="num">'+fmt(s.sentFamily)+'</span></div>':'<p class="small muted" style="margin:0">'+esc(t("sent_home_none"))+'</p>')+'</section>';
}
function vStats(){
  const ym=S.ym,s=summ(ym),p=summ(shiftYm(ym,-1));
  if(!s.count)return '<section class="card"><div class="empty"><h3>'+esc(t("stats_empty",{month:monthYear(ym)}))+'</h3>'+esc(t("stats_empty_hint"))+'</div></section>'+whatIfCard(s);
  const target=S.settings.saveTarget||0;
  let h='<div class="kpis"><div class="tile"><div class="label">'+esc(t("income"))+'</div><div class="v num t-income">'+fmtH(s.income)+'</div><div class="d">'+deltaTxt(s.income,p.income,false)+'</div></div><div class="tile"><div class="label">'+esc(t("spent"))+'</div><div class="v num t-expense">'+fmtH(s.expense)+'</div><div class="d">'+deltaTxt(s.expense,p.expense,true)+'</div></div><div class="tile"><div class="label">'+esc(t("saved_invested"))+'</div><div class="v num t-save">'+fmtH(s.saved)+'</div><div class="d">'+t("saved_split",{a:fmt(s.save),b:fmt(s.invest)})+'</div></div><div class="tile"><div class="label">'+esc(t("left_over"))+'</div><div class="v num">'+fmtH(s.left)+'</div><div class="d">'+t("pct_of_income",{pct:pct(s.income?s.left/s.income:0)})+'</div></div></div>';
  h+=whatIfCard(s);
  h+='<section class="card"><div class="card-h"><h2>'+esc(t("month_in_brief",{month:monthName(ym)}))+'</h2></div><ul class="insights">'+insights(s,p,ym).map(x=>'<li><span>'+x+'</span></li>').join("")+'</ul></section>';
  h+=sentHomeCard(s);
  const R=34,C=2*Math.PI*R,rp=Math.min(1,s.rate/Math.max(.01,target/100||1));
  h+='<section class="card"><div class="card-h"><h2>'+esc(t("savings_rate"))+'</h2><span class="pill '+(s.rate*100>=target?"ok":"near")+'">'+t("target_pct",{pct:target})+'</span></div><div class="ring"><svg viewBox="0 0 84 84" aria-hidden="true"><circle cx="42" cy="42" r="'+R+'" fill="none" stroke="var(--surface-2)" stroke-width="9"/><circle cx="42" cy="42" r="'+R+'" fill="none" stroke="var(--save)" stroke-width="9" stroke-linecap="round" stroke-dasharray="'+(rp*C).toFixed(2)+' '+C.toFixed(2)+'" transform="rotate(-90 42 42)"/><text x="42" y="47" text-anchor="middle" font-size="16" font-weight="700" fill="var(--ink)">'+Math.round(s.rate*100)+'%</text></svg><div><div style="font-size:15px">'+t("rate_line",{a:"<b>"+fmt(s.saved)+"</b>",b:fmt(s.income)})+'</div><div class="small muted" style="margin-top:4px">'+(s.rate*100>=target?esc(t("rate_hit")):t("rate_more",{amt:fmt(Math.max(0,s.income*target/100-s.saved)),pct:target}))+'</div></div></div></section>';
  const cats=Object.keys(s.byCat).map(id=>({id,v:s.byCat[id],c:catInfo("expense",id)})).sort((a,b)=>b.v-a.v);
  h+='<section class="card"><div class="card-h"><h2>'+esc(t("where_money_went"))+'</h2></div><div class="donutwrap"><div class="donutbox">'+donut(cats.map(x=>({v:x.v,color:x.c.color})),s.expense)+'<div class="c"><span class="label">'+esc(t("spent"))+'</span><b class="num">'+esc(fmtC(s.expense))+'</b></div></div><div class="legend">'+cats.map(x=>'<div class="lg"><i style="background:'+x.c.color+'"></i><span class="n">'+esc(x.c.name)+'</span><span class="num">'+fmt(x.v)+'</span><span class="p num">'+pct(x.v/s.expense)+'</span></div>').join("")+'</div></div></section>';
  const nw=s.need+s.want||1;
  h+='<section class="card"><div class="card-h"><h2>'+esc(t("needs_wants"))+'</h2><span class="small muted">'+esc(t("needs_wants_guide"))+'</span></div><div class="split"><i style="width:'+(s.need/nw*100).toFixed(1)+'%;background:var(--c4)"></i><i style="width:'+(s.want/nw*100).toFixed(1)+'%;background:var(--c7)"></i></div><div class="flowkey" style="margin-top:10px;opacity:1"><span><i style="background:var(--c4)"></i>'+t("needs_line",{amt:fmt(s.need),pct:pct(s.income?s.need/s.income:0)})+'</span><span><i style="background:var(--c7)"></i>'+t("wants_line",{amt:fmt(s.want),pct:pct(s.income?s.want/s.income:0)})+'</span><span><i style="background:var(--save)"></i>'+t("key_saved",{pct:pct(s.rate)})+'</span></div></section>';
  h+='<section class="card"><div class="card-h"><h2>'+esc(t("spending_by_day"))+'</h2></div><div class="chart">'+dailyChart(s,ym)+'</div></section>';
  const ids=Array.from(new Set(Object.keys(s.byCat).concat(Object.keys(p.byCat))));
  const cmp=ids.map(id=>({id,a:s.byCat[id]||0,b:p.byCat[id]||0})).sort((x,y)=>Math.abs(y.a-y.b)-Math.abs(x.a-x.b)).slice(0,7);
  const top=entries(ym).filter(e=>e.type==="expense").sort((a,b)=>b.amount-a.amount).slice(0,5);
  h+='<div class="grid2"><section class="card"><div class="card-h"><h2>'+esc(t("versus_month",{month:monthName(shiftYm(ym,-1))}))+'</h2></div>'+(p.count?'<div class="cmp"><div class="h">'+esc(t("col_category"))+'</div><div class="h" style="text-align:end">'+esc(t("col_this_month"))+'</div><div class="h" style="text-align:end">'+esc(t("col_change"))+'</div>'+cmp.map(r=>{const d=r.a-r.b;return '<div class="badge-cat"><i style="background:'+catInfo("expense",r.id).color+'"></i><span>'+esc(catInfo("expense",r.id).name)+'</span></div><div class="num" style="text-align:end">'+fmt(r.a)+'</div><div class="num '+(d>0?"delta-up":d<0?"delta-down":"muted")+'" style="text-align:end">'+(d>0?"+":d<0?"−":"")+fmt(Math.abs(d))+'</div>'}).join("")+'</div>':'<p class="muted small">'+esc(t("no_last_month"))+'</p>')+'</section><section class="card"><div class="card-h"><h2>'+esc(t("biggest_expenses"))+'</h2></div><div class="rows">'+top.map(rowHtml).join("")+'</div></section></div>';
  h+='<section class="card"><div class="card-h"><h2>'+esc(t("last_six"))+'</h2><div class="flowkey" style="opacity:1"><span><i style="background:var(--income)"></i>'+esc(t("income"))+'</span><span><i style="background:var(--expense)"></i>'+esc(t("spent"))+'</span><span><i style="background:var(--save)"></i>'+esc(t("saved"))+'</span></div></div><div class="chart">'+trendChart()+'</div></section>';
  return h;
}
function deltaTxt(a,b,lowerBetter){if(!b)return esc(t("no_data_last"));const d=(a-b)/b;const up=d>0;const cls=Math.abs(d)<.005?"":(up===lowerBetter?"delta-up":"delta-down");return '<span class="'+cls+'">'+(up?"▲ ":"▼ ")+"⁦"+Math.abs(Math.round(d*100))+'%⁩</span> '+esc(t("vs_last_month"))}
function insights(s,p,ym){
  const out=[];const cats=Object.keys(s.byCat).sort((a,b)=>s.byCat[b]-s.byCat[a]);
  if(cats[0])out.push(t("ins_top",{cat:"<b>"+esc(catInfo("expense",cats[0]).name)+"</b>",amt:fmt(s.byCat[cats[0]]),pct:pct(s.byCat[cats[0]]/s.expense)}));
  if(p.expense){const d=(s.expense-p.expense)/p.expense,n="⁦"+Math.abs(Math.round(d*100))+"%⁩";out.push(t(d>=0?(ym===curYm()?"ins_more_sofar":"ins_more"):(ym===curYm()?"ins_less_sofar":"ins_less"),{pct:"<b>"+n+"</b>",month:monthName(shiftYm(ym,-1))}))}
  const tg=S.settings.saveTarget||0;if(s.income)out.push(s.rate*100>=tg?t("ins_saved_ok",{pct:"<b>"+pct(s.rate)+"</b>",target:tg}):t("ins_saved_low",{pct:"<b>"+pct(s.rate)+"</b>",target:tg}));
  const b=S.settings.budgets||{};const over=Object.keys(b).filter(k=>b[k]>0&&(s.byCat[k]||0)>b[k]);
  if(over.length)out.push(t("ins_over",{cats:over.map(k=>"<b>"+esc(catInfo("expense",k).name)+"</b>").join(", ")}));
  else if(Object.keys(b).some(k=>b[k]>0))out.push(esc(t("ins_within")));
  const mx=Math.max(...s.byDay);if(mx>0){const d=s.byDay.indexOf(mx)+1;out.push(t("ins_big_day",{day:"<b>"+esc(dateLabel(ym+"-"+pad(d)))+"</b>",amt:fmt(mx)}))}
  if(s.need+s.want&&s.income)out.push(t(s.want/s.income>.3?"ins_wants_high":"ins_wants",{pct:pct(s.want/s.income)}));
  return out;
}

/* ---------- settings (the 4th tab; its view id is still "plan") ---------- */
function appVersion(){return nat("appVersion")||"3.0"}
function srow(icon,tint,label,hint,value,act,extra){
  return '<button class="srow" data-act="'+act+'"'+(extra||"")+'>'+badge(icon,tint)+'<span class="sr-main"><b>'+esc(label)+'</b>'+(hint?'<span>'+hint+'</span>':"")+'</span>'+(value?'<span class="sr-val">'+esc(value)+'</span>':"")+'<span class="sr-chev">'+svgI("chev",18,2)+'</span></button>';
}
function sinfo(icon,tint,label,hint,value){return '<div class="srow">'+badge(icon,tint)+'<span class="sr-main"><b>'+esc(label)+'</b>'+(hint?'<span>'+hint+'</span>':"")+'</span>'+(value?'<span class="sr-val">'+esc(value)+'</span>':"")+'</div>'}
function backupStatus(){return natJson("backupStatus")||{}}
function vPlan(){
  const st=S.settings,p=st.payday||{},bs=backupStatus(),ag=activeGoals().length;
  let h='<h1 class="ptitle">'+esc(t("settings"))+'</h1>';
  h+='<section class="sgroup"><h2>'+esc(t("sg_money"))+'</h2><div class="slist">'+
    srow("goal","orange",t("goals_title"),esc(ag?t("goals_active_n",{n:ag}):t("goal_none_short")),"","go",' data-to="goals"')+
    srow("cal","slate",t("payday_title"),esc(p.day?t("payday_hint_on"):t("payday_hint_off")),p.day?t("payday_day_short",{n:p.day}):t("not_set"),"payday-open")+
    sinfo("money","slate",t("currency"),esc(t("currency_hint")),cur())+'</div></section>';
  h+='<section class="sgroup"><h2>'+esc(t("sg_backup"))+'</h2><div class="slist">'+
    srow("out","blue",t("backup_title"),esc(bs.last?t("last_backup",{when:dateTime(bs.last)}):t("last_backup_never")),"","go",' data-to="backup"')+
    srow("lock","blue",t("pw_title"),esc(bs.hasPassword?t("pw_on_hint"):t("pw_off_hint")),bs.hasPassword?t("on"):t("off"),"pw-open")+'</div></section>';
  h+='<section class="sgroup"><h2>'+esc(t("sg_app"))+'</h2><div class="slist">'+
    srow("lang","amber",t("language"),esc(I18N.order.map(c=>I18N.langs[c]._name).join(", ")),I18N.langs[LANG]._name,"lang-open")+
    srow("info","gray",t("about_title"),esc(t("about_hint")),"","go",' data-to="about"')+'</div></section>';
  h+='<h2 class="ptitle2">'+esc(t("sg_plan"))+'</h2>';
  h+='<section class="card"><div class="card-h"><h2>'+esc(t("pay_first_title"))+'</h2><span class="pill ok" id="tgt-pill">'+t("pct_of_income",{pct:"⁦"+st.saveTarget+"%⁩"})+'</span></div><p class="small muted" style="margin:0 0 10px">'+esc(t("pay_first_text"))+'</p><input type="range" id="f-target" min="0" max="60" step="1" value="'+st.saveTarget+'" aria-label="'+esc(t("pay_first_title"))+'"'+(S.demo?" disabled":"")+'></section>';
  const s=summ(S.ym);
  h+='<section class="card"><div class="card-h"><h2>'+esc(t("monthly_budgets",{cur:cur()}))+'</h2><span class="small muted">'+esc(t("budget_blank"))+'</span></div>'+catList("expense").map(c=>'<div class="setrow"><span class="badge-cat">'+catBadge(c,"s")+'<span>'+esc(c.name)+' <span class="small muted">· '+esc(t(c.kind==="need"?"kind_need":"kind_want"))+' · '+t("spent_amt",{amt:fmt(s.byCat[c.id]||0)})+'</span></span></span><input class="input num" data-budget="'+esc(c.id)+'" inputmode="decimal" placeholder="'+esc(t("no_limit"))+'" value="'+(st.budgets[c.id]||"")+'"'+(S.demo?" disabled":"")+' aria-label="'+esc(c.name)+'"></div>').join("")+'</section>';
  h+='<section class="card"><div class="card-h"><h2>'+esc(t("fixed_bills"))+'</h2><button class="btn btn-sm" data-act="bill-new">'+esc(t("bill_new"))+'</button></div>'+((st.recurring||[]).length?'<div class="rows">'+st.recurring.map(r=>{const c=catInfo("expense",r.cat);return '<button class="row" data-act="bill-edit" data-id="'+r.id+'"><span class="row-ic">'+catBadge(c)+'</span><span class="row-main"><span class="row-title">'+esc(lbl(r,"name"))+'</span><span class="row-sub">'+esc(t("day_n",{n:r.day}))+' · '+esc(c.name)+'</span></span><span class="amt">'+fmt(r.amount)+'</span></button>'}).join("")+'</div><p class="small muted" style="margin:10px 0 0">'+t("bills_total",{amt:fmt(st.recurring.reduce((a,r)=>a+r.amount,0))})+'</p>':'<p class="muted small">'+esc(t("bills_empty"))+'</p>')+'</section>';
  const customs=[].concat((st.custom.income||[]).map(c=>({c:catInfo("income",c.id),t:"income"})),(st.custom.expense||[]).map(c=>({c:catInfo("expense",c.id),t:"expense"})));
  h+='<section class="card"><div class="card-h"><h2>'+esc(t("your_categories"))+'</h2><button class="btn btn-sm" data-act="cat-new">'+esc(t("cat_new"))+'</button></div><p class="small muted" style="margin:0 0 8px">'+esc(t("cats_text"))+'</p><div class="chips">'+customs.map(x=>'<span class="chip">'+catBadge(x.c,"s")+esc(x.c.name)+' <span class="small muted">'+esc(x.t==="income"?t("type_income"):t(x.c.kind==="need"?"kind_need":"kind_want"))+'</span></span>').join("")+(customs.length?"":'<span class="small muted">'+esc(t("none_yet"))+'</span>')+'</div></section>';
  h+='<section class="card"><div class="setrow"><span>'+esc(t("export_csv_text"))+'</span><button class="btn btn-sm" data-act="export">'+esc(t("export_csv"))+'</button></div>'+proSettingsRows()+'</section>';
  h+='<p class="sfoot">'+esc(t("settings_foot",{v:appVersion()}))+'</p>';
  return h;
}
function toggle(act,on,label,hint){return '<div class="tgrow"><span class="tg-main"><b>'+esc(label)+'</b>'+(hint?'<span>'+esc(hint)+'</span>':"")+'</span><button class="tg" role="switch" aria-checked="'+(on?"true":"false")+'" data-act="'+act+'" aria-label="'+esc(label)+'"'+(S.demo?" disabled":"")+'><i></i></button></div>'}

/* ---------- backup & restore page ---------- */
function vBackup(){
  const bs=backupStatus(),p=S.settings.payday||{};
  let h=pageHead(t("backup_title"));
  h+='<section class="bk-status">'+badge(bs.last?"check":"clock",bs.last?"slate":"amber","m")+'<div><b>'+esc(bs.last?t("bk_ok"):t("bk_none"))+'</b><span>'+esc(bs.last?t("last_backup_where",{when:dateTime(bs.last),where:t("bk_where_"+(bs.kind||"file"))}):t("bk_none_hint"))+'</span></div></section>';
  if(!N)h+='<div class="note">'+esc(t("phone_only"))+'</div>';
  h+='<section class="card"><div class="bk-acts"><button class="bk-act" data-act="bk-save">'+badge("save","slate")+'<span><b>'+esc(t("file_save"))+'</b><span>'+esc(t("file_save_hint"))+'</span></span></button><button class="bk-act" data-act="bk-share">'+badge("share","slate")+'<span><b>'+esc(t("file_share"))+'</b><span>'+esc(t("file_share_hint"))+'</span></span></button></div><p class="small muted" style="margin:10px 0 0">'+esc(t("backup_auto_note"))+'</p></section>';
  h+='<section class="card"><div class="card-h"><h2>'+esc(t("restore_title"))+'</h2></div><button class="bk-act" data-act="bk-restore">'+badge("restore","amber")+'<span><b>'+esc(t("file_import"))+'</b><span>'+esc(t("file_import_hint"))+'</span></span></button>';
  const copies=natJson("listLocalCopies")||[];
  if(copies.length)h+='<div class="bk-copies"><b>'+esc(t("copies_title"))+'</b><span class="small muted">'+esc(t("copies_text"))+'</span>'+copies.slice(0,5).map(c=>'<div class="setrow"><span class="small">'+esc(t(c.kind==="weekly"?"copy_weekly":"copy_before",{when:dateTime(c.time)}))+'</span><button class="btn btn-sm" data-act="copy-restore" data-name="'+esc(c.name)+'">'+esc(t("copies_put_back"))+'</button></div>').join("")+'</div>';
  h+='</section>';
  h+='<section class="card"><div class="card-h"><h2>'+esc(t("settings"))+'</h2></div>'+
    toggle("tg-pw",!!bs.hasPassword,t("pw_toggle"),t("pw_toggle_hint"))+
    toggle("tg-paybk",p.backup!==false,t("bk_payday"),t("bk_payday_hint"))+
    toggle("tg-weekly",S.settings.weekly!==false,t("bk_weekly"),t("bk_weekly_hint"))+'</section>';
  h+='<p class="sfoot">'+esc(t("bk_foot"))+'</p>';
  return h;
}

/* ---------- about & privacy ---------- */
function vAbout(){
  const pr=[["userx","about_p1"],["phone","about_p2"],["folder","about_p3"],["lock","about_p4"]];
  let h=pageHead(t("about_title"));
  h+='<section class="about-hero"><span class="mark mark-l">'+LOGO+'</span><h2>'+esc(t("app_name"))+'</h2><span class="small muted">'+esc(t("about_version",{v:appVersion()}))+'</span></section>';
  h+='<section class="card"><div class="card-h"><h2>'+esc(t("about_promise_title"))+'</h2></div><div class="promises">'+pr.map(x=>'<div>'+badge(x[0]==="phone"?"mobile":x[0],"slate","s")+'<span><b>'+esc(t(x[1]+"_t"))+'</b><span>'+esc(t(x[1]+"_b"))+'</span></span></div>').join("")+'</div></section>';
  if(N)h+='<section class="card"><button class="srow" data-act="rate">'+badge("star","amber")+'<span class="sr-main"><b>'+esc(t("about_rate"))+'</b></span><span class="sr-chev">'+svgI("chev",18,2)+'</span></button></section>';
  h+='<p class="sfoot">'+esc(t("about_made_for"))+'</p>';
  return h;
}

/* ---------- savings goals page ---------- */
function splitTotal(){const sp=S.settings.split||{};return activeGoals().reduce((a,g)=>a+(+sp[g.id]||0),0)}
function vGoals(){
  const ag=activeGoals(),pz=goals().filter(g=>g.status==="paused"),dn=goals().filter(g=>g.status==="done");
  const total=goals().reduce((a,g)=>a+goalSaved(g),0),st=splitTotal();
  let h=pageHead(t("goals_title"));
  if(goals().length){
    h+='<section class="gsum"><span>'+esc(t("goals_saved_all"))+'</span><b class="num">'+fmt(total)+'</b><div class="gsum-row"><span>'+(ag.length?(st>0?t("goals_split_line",{amt:fmt(st),n:ag.length}):esc(t("goals_split_none"))):esc(t("goals_none_active")))+'</span>'+(ag.length&&!S.demo?'<button class="btn btn-sm" data-act="split-open">'+esc(t("split_change"))+'</button>':"")+'</div></section>';
  }else h+='<section class="card"><div class="empty"><h3>'+esc(t("goal_none_title"))+'</h3>'+esc(t("goal_none_text"))+'</div></section>';
  if(ag.length)h+='<div class="glist">'+ag.map(goalMini).join("")+'</div>';
  if(pz.length)h+='<h2 class="ptitle2">'+esc(t("goals_paused"))+'</h2><div class="glist">'+pz.map(goalMini).join("")+'</div>';
  if(dn.length)h+='<h2 class="ptitle2">'+esc(t("goals_done"))+'</h2><div class="glist">'+dn.map(goalMini).join("")+'</div>';
  h+='<button class="btn btn-block btn-outline" data-act="goal-new">'+svgI("plus",20,2.2)+esc(t("goal_add"))+'</button>';
  return h;
}
function goalEntries(g){return allEntries().filter(e=>countsToGoal(e,g)).sort((a,b)=>a.date<b.date?1:a.date>b.date?-1:0)}
function vGoal(){
  const g=goals().find(x=>x.id===S.goalId);if(!g)return vGoals();
  const sv=goalSaved(g),rem=Math.max(0,g.target-sv),p=g.target?Math.min(1,sv/g.target):0,gt=goalType(g.type);
  const pace=goalPace(g),n=monthsToGo(rem,pace),u=photoUrl(g);
  let h='<div class="vhead"><button class="back" data-act="back" aria-label="'+esc(t("back"))+'">'+svgI("back",24,2)+'</button><span style="flex:1"></span>'+(S.demo?"":'<button class="btn btn-sm" data-act="goal-edit" data-id="'+g.id+'">'+esc(t("edit"))+'</button>')+'</div>';
  h+=u?'<div class="gphoto" style="background-image:url(\''+u+'\')"></div>':"";
  h+='<section class="ghead">'+(u?"":badge("g_"+gt[0],gt[1],"l"))+'<h1>'+esc(lbl(g,"name"))+'</h1><div class="big num">'+fmt(sv)+'</div><span class="muted small">'+t("goal_saved_of_short",{target:fmt(g.target)})+(g.date?" · "+esc(t("goal_target_date",{date:monthYear(ymOf(g.date))})):"")+'</span>'+(g.status==="paused"?'<span class="pill">'+esc(t("goal_paused"))+'</span>':g.status==="done"?'<span class="pill ok">'+esc(t("goal_done"))+'</span>':"")+'</section>';
  h+='<div class="gprog"><span class="meter big"><i style="width:'+(p*100).toFixed(1)+'%;background:var(--ti-'+gt[1]+')"></i></span><div class="mstones">'+MILESTONES.map(m=>'<span'+(p*100>=m?' class="hit"':"")+'>'+m+'%</span>').join("")+'</div></div>';
  h+='<div class="tiles t2"><div class="tile"><div class="label">'+esc(t("goal_each_payday"))+'</div><div class="v num">'+fmtH(pace)+'</div><div class="d">'+esc(t("goal_avg_3"))+'</div></div><div class="tile"><div class="label">'+esc(t("goal_at_pace"))+'</div><div class="v">'+(rem<=0?esc(t("goal_done")):n==null?"—":esc(monthYear(shiftYm(curYm(),n))))+'</div><div class="d">'+(rem>0&&n!=null?esc(duration(n)):"")+'</div></div></div>';
  if(g.date&&rem>0&&g.status==="active"){
    const ml=Math.max(1,monthsBetween(curYm(),ymOf(g.date))+1),need=r10(rem/ml);
    if(pace<need)h+='<div class="note peach">'+svgI("clock",20,2)+'<div><span>'+t("goal_behind",{amt:"<b>"+fmt(need-pace)+"</b>",date:esc(monthYear(ymOf(g.date)))})+'</span><div class="btnrow-links">'+(activeGoals().length?'<button class="link" data-act="split-open">'+esc(t("split_change"))+'</button>':"")+'<button class="link" data-act="goal-edit" data-id="'+g.id+'">'+esc(t("goal_move_date"))+'</button></div></div></div>';
    else h+='<div class="note">'+svgI("check",20,2)+'<span>'+esc(t("goal_on_track",{date:monthYear(ymOf(g.date))}))+'</span></div>';
  }
  const hist=goalEntries(g).slice(0,8);
  h+='<section class="card"><div class="card-h"><h2>'+esc(t("goal_history"))+'</h2></div>'+(hist.length?'<div class="rows">'+hist.map(e=>{const neg=e.amount<0,ex=e.type==="expense";const what=neg?t("took_out_title"):ex?t("cat_senthome"):e.psf?t("payday_saving"):entryTitle(e);return '<button class="row" data-act="edit" data-id="'+e.id+'" data-ym="'+ymOf(e.date)+'"><span class="row-main"><span class="row-title">'+esc(what)+'</span><span class="row-sub">'+esc(dateLong(e.date))+(e.note?" · "+esc(e.note):"")+'</span></span><span class="amt '+(neg?"t-expense":"t-save")+'">'+(neg?"−":"+")+fmt(Math.abs(e.amount))+'</span></button>'}).join("")+'</div>':'<p class="small muted" style="margin:0">'+esc(t("goal_history_none"))+'</p>')+'</section>';
  if(!S.demo){
    if(g.status==="paused")h+='<button class="btn btn-primary btn-block" data-act="goal-activate" data-id="'+g.id+'">'+esc(t("goal_resume"))+'</button>';
    h+='<div class="btnrow"><button class="btn btn-outline" data-act="takeout-open" data-id="'+g.id+'">'+esc(t("take_out"))+'</button><button class="btn btn-primary" data-act="add-money" data-id="'+g.id+'">'+esc(t("add_money"))+'</button></div>';
  }
  return h;
}

/* ---------- backup sheets: password, unlock, payday prompt ---------- */
function pwSheet(){
  const bs=backupStatus();
  openSheet(sheetHead(esc(t("pw_title")))+'<div class="sheet-hero">'+badge("lock","slate","m")+'<h3>'+esc(t("pw_heading"))+'</h3><p class="small muted">'+esc(t("pw_text"))+'</p></div>'+
    '<div class="field"><label for="pw1">'+esc(t("pw_label"))+'</label><input class="input" id="pw1" type="password" autocomplete="new-password" autofocus></div>'+
    '<div class="field"><label for="pw2">'+esc(t("pw_again"))+'</label><input class="input" id="pw2" type="password" autocomplete="new-password"></div>'+
    '<label class="checkrow"><input type="checkbox" id="pw-show"> '+esc(t("pw_show"))+'</label>'+
    '<div class="note warn">'+esc(t("pw_warn"))+'</div>'+
    '<button class="btn btn-primary btn-block" data-act="pw-save">'+esc(t("pw_save"))+'</button>'+
    (bs.hasPassword?'<button class="btn btn-block btn-danger" data-act="pw-clear">'+esc(t("pw_remove"))+'</button>':""));
}
function unlockSheet(bad){
  openSheet(sheetHead(esc(t("pw_unlock_title")))+'<p class="small muted" style="margin:0">'+esc(t("pw_unlock_text"))+'</p>'+(bad?'<div class="note warn">'+esc(t("err_badpassword"))+'</div>':"")+
    '<div class="field"><label for="pwu">'+esc(t("pw_label"))+'</label><input class="input" id="pwu" type="password" autofocus></div><button class="btn btn-primary btn-block" data-act="unlock-go">'+esc(t("pw_unlock_btn"))+'</button>');
}
function backupPrompt(){
  openSheet(sheetHead(esc(t("bkp_title")))+'<div class="sheet-hero">'+badge("save","slate","m")+'<p style="margin:0">'+esc(t("bkp_text"))+'</p></div>'+
    '<button class="btn btn-primary btn-block" data-act="bk-save">'+svgI("save",20,2)+esc(t("file_save"))+'</button><button class="btn btn-block" data-act="bk-share">'+svgI("share",20,2)+esc(t("file_share"))+'</button><button class="btn btn-block btn-ghost" data-act="close">'+esc(t("not_now"))+'</button><p class="small muted" style="margin:0;text-align:center">'+esc(t("bkp_off_hint"))+'</p>');
}

/* ---------- payday & reminders ---------- */
let pdDraft=null;
function paydaySheet(){
  if(!canWrite())return;
  pdDraft=pdDraft||clone(S.settings.payday||DEFAULTS.payday);drawPaydaySheet();
}
function drawPaydaySheet(){
  const p=pdDraft;let days="";
  for(let n=1;n<=31;n++)days+='<button data-act="pd-day" data-n="'+n+'" aria-pressed="'+(p.day===n)+'">'+n+'</button>';
  openSheet(sheetHead(esc(t("payday_title")))+'<div class="field"><span class="flabel">'+esc(t("payday_my"))+'</span><b class="pd-now">'+esc(p.day?t("payday_every",{n:p.day}):t("not_set"))+'</b><div class="daygrid">'+days+'</div><span class="small muted">'+esc(t("payday_short_months"))+'</span>'+(p.day?'<button class="link" data-act="pd-day" data-n="0">'+esc(t("payday_clear"))+'</button>':"")+'</div>'+
    '<div class="field"><span class="flabel">'+esc(t("payday_remind"))+'</span>'+toggle("pd-before",p.before,t("rem_before"),t("rem_before_hint"))+toggle("pd-on",p.on,t("rem_on"),t("rem_on_hint"))+toggle("pd-backup",p.backup,t("bk_payday"),t("bk_payday_hint"))+'</div>'+
    '<button class="btn btn-primary btn-block" data-act="pd-save">'+esc(t("save_changes"))+'</button>');
}
/* ---------- Pro (only when PRO_ENABLED is true) ---------- */
function proSettingsRows(){
  if(!PRO_ENABLED)return "";
  const pro=isPro();let h='';
  h+='<div class="setrow"><span>'+esc(t("pdf_report_text"))+'</span><button class="btn btn-sm" data-act="pdf">'+esc(t("pdf_report"))+'</button></div>';
  h+='<div class="setrow" style="flex-direction:column;align-items:stretch"><span>'+esc(t("themes"))+'</span><div class="chips">'+["green","sea","sand","berry"].map(p=>'<button class="chip" data-act="palette" data-p="'+p+'" aria-pressed="'+((pro?S.settings.palette||"green":"green")===p)+'">'+esc(t("theme_"+p))+'</button>').join("")+'</div></div>';
  h+='<div class="setrow"><span><b>'+esc(t("pro_name"))+'</b><br><span class="small muted">'+esc(pro?t("pro_active"):t("pro_short"))+'</span></span>'+(pro?"":'<button class="btn btn-sm btn-primary" data-act="pro-open">'+esc(t("pro_see"))+'</button>')+'</div>';
  return h;
}
function proSheet(){
  if(!PRO_ENABLED)return;
  const pro=isPro(),price=nat("proPrice")||"";
  openSheet(sheetHead(esc(t("pro_name")))+'<p style="margin:0">'+esc(t("pro_intro"))+'</p><ul class="benefits"><li>'+esc(t("pro_b_pdf"))+'</li><li>'+esc(t("pro_b_themes"))+'</li><li>'+esc(t("pro_b_ads"))+'</li></ul><p class="small muted" style="margin:0">'+esc(t("pro_free_forever"))+'</p>'+(pro?'<div class="note">'+esc(t("pro_active"))+'</div>':'<button class="btn btn-primary btn-block" data-act="pro-buy" id="pro-buy">'+esc(price?t("pro_buy_price",{price:price}):t("pro_buy"))+'</button>')+'<button class="btn btn-block" data-act="pro-restore">'+esc(t("pro_restore"))+'</button><p class="small muted" style="margin:0">'+esc(t("pro_once"))+'</p>');
}
/* Called when a free user taps a Pro feature. While PRO_ENABLED is false this is never reached. */
function proFeature(kind){
  if(!PRO_ENABLED)return;
  openSheet(sheetHead(esc(t("pro_feature_title")))+'<p style="margin:0">'+esc(t("pro_feature_"+kind))+'</p><button class="btn btn-primary btn-block" data-act="pro-open">'+esc(t("pro_see"))+'</button><button class="btn btn-block" data-act="close">'+esc(t("not_now"))+'</button>');
}
function pdfReport(){
  if(!isPro()){proFeature("pdf");return}
  const ym=S.ym,s=summ(ym);
  const cats=Object.keys(s.byCat).sort((a,b)=>s.byCat[b]-s.byCat[a]);
  const row=(a,b)=>'<tr><td>'+a+'</td><td style="text-align:end">'+b+'</td></tr>';
  let h='<!doctype html><html lang="'+LANG+'" dir="'+(L._dir||"ltr")+'"><head><meta charset="utf-8"><style>body{font-family:sans-serif;color:#13201B;margin:28px}h1{color:#1D5C47;margin:0 0 4px}h2{margin:22px 0 6px;font-size:16px}table{width:100%;border-collapse:collapse}td{padding:6px 0;border-bottom:1px solid #ddd;font-size:13px}.m{color:#666;font-size:12px}</style></head><body>';
  h+='<h1>'+esc(t("app_name"))+'</h1><div class="m">'+esc(t("pdf_title",{month:monthYear(ym)}))+'</div>';
  h+='<h2>'+esc(t("pdf_summary"))+'</h2><table>'+row(esc(t("income")),fmt(s.income))+row(esc(t("spent")),fmt(s.expense))+row(esc(t("saved_invested")),fmt(s.saved))+row(esc(t("left_over")),fmt(s.left))+row(esc(t("sent_home_title")),fmt(s.sentGoal+s.sentFamily))+'</table>';
  h+='<h2>'+esc(t("where_money_went"))+'</h2><table>'+cats.map(c=>row(esc(catInfo("expense",c).name),fmt(s.byCat[c]))).join("")+'</table>';
  if(goals().length)h+='<h2>'+esc(t("goals_title"))+'</h2><table>'+goals().map(g=>row(esc(lbl(g,"name")),t("x_of_y",{a:fmt(goalSaved(g)),b:fmt(g.target)})+" · "+pct(goalPct(g)))).join("")+'</table>';
  h+='</body></html>';
  nat("printReport",h,"payday-ledger-"+ym);
}

/* ---------- celebrations ---------- */
function checkMilestones(){
  if(S.demo||!$("overlay").hidden||!$("scrim").hidden)return;
  for(const g of activeGoals()){
    const p=goalPct(g)*100;g.celebrated=g.celebrated||[];
    const hit=MILESTONES.filter(m=>p>=m&&g.celebrated.indexOf(m)<0);
    if(!hit.length)continue;
    const m=hit[hit.length-1];
    MILESTONES.forEach(x=>{if(x<=m&&g.celebrated.indexOf(x)<0)g.celebrated.push(x)});
    if(m===100)g.status="done";
    save();celebrate(g,m);return;
  }
}
function celebrate(g,m){
  const colors=["#F1D08A","#F4A58E","#FFFFFF","#6CC4A0","#7FB6E6"];let conf='<div class="confetti" aria-hidden="true">';
  for(let i=0;i<40;i++)conf+='<i style="inset-inline-start:'+(Math.random()*100).toFixed(1)+'%;background:'+colors[i%5]+';animation-duration:'+(2.2+Math.random()*2).toFixed(2)+'s;animation-delay:'+(Math.random()*.8).toFixed(2)+'s"></i>';
  conf+='</div>';
  $("overlay").dataset.lock="";
  openOverlay(conf+'<div class="cel-ic">'+goalBadge(g,"l")+'</div><div class="big num">'+"⁦"+m+'%⁩</div><h2>'+esc(t("cel_title_"+m))+'</h2><p>'+t("cel_text_"+m,{goal:"<b>"+esc(lbl(g,"name"))+"</b>",saved:fmt(goalSaved(g))})+'</p><button class="btn" data-act="cel-close">'+esc(t(m===100?"cel_btn_done":"cel_btn"))+'</button>'+(m===100?'<button class="btn" data-act="cel-new" style="background:transparent;color:inherit;border:1px solid currentColor">'+esc(t("goal_create"))+'</button>':""),"celebrate");
}

/* ---------- entry sheet ---------- */
let draft=null;
function amountField(id,value,cls){return '<div class="amount-wrap"><span class="cur">'+esc(cur())+'</span><input class="amount-in num '+(cls||"")+'" id="'+id+'" inputmode="decimal" placeholder="0" value="'+esc(value||"")+'" autofocus autocomplete="off"></div>'}
function openEntry(opts){
  if(S.demo){openSetup();return}
  const ex=opts.id?entries(opts.ym).find(e=>e.id===opts.id):null;
  if(ex&&ex.amount<0&&ex.goalId){takeOutSheet(ex.goalId,ex);return}
  let date=todayStr();if(ymOf(date)!==S.ym)date=S.ym+"-01";
  draft=ex?clone(ex):{id:uid(),type:opts.type||"expense",amount:"",cat:opts.cat||"",note:"",date};
  if(!ex&&opts.goalId)draft.goalId=opts.goalId;
  draft.toGoal=!!(ex&&ex.goalId&&ex.cat==="senthome");
  draft._old=ex?opts.ym:null;
  drawEntrySheet();
}
function drawEntrySheet(){
  const d=draft,cats=catList(d.type);if(!cats.some(c=>c.id===d.cat))d.cat=cats[0].id;
  const gs=activeGoals();
  let h=sheetHead(esc(t(d._old?"edit_entry":"new_entry")));
  h+='<div class="seg" role="group">'+["expense","income","save","invest"].map(x=>'<button data-act="etype" data-type="'+x+'" aria-pressed="'+(d.type===x)+'">'+esc(typeLabel(x))+'</button>').join("")+'</div>';
  h+='<div class="field"><label for="f-amount">'+esc(t("amount_in",{cur:cur()}))+'</label>'+amountField("f-amount",d.amount,"t-"+d.type)+'</div>';
  h+='<div class="field"><span class="flabel">'+esc(t(d.type==="income"?"source":"category"))+'</span><div class="catgrid">'+cats.map(c=>'<button class="ct" data-act="ecat" data-cat="'+esc(c.id)+'" aria-pressed="'+(d.cat===c.id)+'">'+catBadge(c)+'<span>'+esc(c.name)+'</span></button>').join("")+(d.type==="expense"||d.type==="income"?'<button class="ct ct-new" data-act="cat-new-entry">'+badge("plus","gray")+'<span>'+esc(t("something_else"))+'</span></button>':"")+'</div></div>';
  h+='<div id="sent-box">'+sentBox()+'</div>';
  if((d.type==="save"||d.type==="invest")&&goals().length)h+='<div class="field"><label for="f-goal">'+esc(t("count_toward_goal"))+'</label><select class="input" id="f-goal"><option value="">'+esc(t("no_goal"))+'</option>'+goals().filter(g=>g.status!=="done"||g.id===d.goalId).map(g=>'<option value="'+g.id+'"'+(d.goalId===g.id?" selected":"")+'>'+esc(lbl(g,"name"))+'</option>').join("")+'</select></div>';
  h+='<div class="row2"><div class="field"><label for="f-note">'+esc(t("note"))+'</label><input class="input" id="f-note" placeholder="'+esc(t("optional"))+'" value="'+esc(d.note||"")+'" maxlength="80"></div><div class="field"><label for="f-date">'+esc(t("date"))+'</label><input class="input" id="f-date" type="date" value="'+d.date+'"></div></div>';
  h+='<button class="btn btn-primary btn-block" data-act="esave">'+esc(d._old?t("save_changes"):t("add_type_"+d.type))+'</button>';
  if(d._old)h+='<button class="btn btn-block btn-danger" data-act="edel">'+esc(t("delete_entry"))+'</button>';
  const wasOpen=!$("scrim").hidden;
  openSheet(h);if(wasOpen){const a=$("f-amount");a&&a.focus()}
  void gs;
}
/* Taking money out of a goal is saved as a negative saving for that goal: the goal goes down and the money is back in "left to spend". */
let toDraft=null;
function takeOutSheet(gid,ex){
  const g=goals().find(x=>x.id===gid);if(!g||!canWrite())return;
  toDraft={gid:gid,ex:ex||null};
  openSheet(sheetHead(esc(t("take_out_title",{goal:lbl(g,"name")})))+'<p class="small muted" style="margin:0">'+t("take_out_text",{amt:fmt(goalSaved(g))})+'</p><div class="field"><label for="to-amt">'+esc(t("amount_in",{cur:cur()}))+'</label>'+amountField("to-amt",ex?Math.abs(ex.amount):"","t-expense")+'</div><div class="field"><label for="to-note">'+esc(t("take_out_why"))+'</label><input class="input" id="to-note" placeholder="'+esc(t("optional"))+'" value="'+esc(ex?ex.note||"":"")+'" maxlength="80"></div><button class="btn btn-primary btn-block" data-act="takeout-save">'+esc(t("take_out"))+'</button>'+(ex?'<button class="btn btn-block btn-danger" data-act="takeout-del">'+esc(t("delete_entry"))+'</button>':""));
}
function saveTakeOut(){
  const d=toDraft;if(!d)return;const g=goals().find(x=>x.id===d.gid);const amt=parseAmt($("to-amt").value);
  if(!(amt>0)){toast(t("err_amount"));return}
  const old=d.ex,date=old?old.date:(ymOf(todayStr())===S.ym?todayStr():S.ym+"-01");
  const e={id:old?old.id:uid(),type:"save",amount:-amt,cat:"goal",goalId:d.gid,note:$("to-note").value.trim(),date:date};
  upsertEntry(e,old?ymOf(old.date):null);
  if(g&&g.status==="done"&&goalSaved(g)<g.target)g.status="active";
  save();toDraft=null;closeSheet();render();toast(t("took_out_toast",{amt:plain(amt)}));
}

/* "Sent home": ask whether it counts toward the goal (Yes = goal progress, No = family support) */
function sentBox(){
  const d=draft,gs=activeGoals();
  if(!(d.type==="expense"&&d.cat==="senthome")||!gs.length)return "";
  let h='<div class="field"><span class="flabel">'+esc(t("sent_ask"))+'</span><div class="seg"><button data-act="sent-yes" aria-pressed="'+(!!d.toGoal)+'">'+esc(t("sent_yes"))+'</button><button data-act="sent-no" aria-pressed="'+(!d.toGoal)+'">'+esc(t("sent_no"))+'</button></div>';
  if(d.toGoal&&gs.length>1)h+='<select class="input" id="f-sgoal">'+gs.map(g=>'<option value="'+g.id+'"'+(d.goalId===g.id?" selected":"")+'>'+esc(lbl(g,"name"))+'</option>').join("")+'</select>';
  return h+'</div>';
}
function readDraftFields(){const a=$("f-amount");if(a)draft.amount=a.value;const n=$("f-note");if(n)draft.note=n.value;const dt=$("f-date");if(dt)draft.date=dt.value;const g=$("f-goal");if(g)draft.goalId=g.value||undefined;const sg=$("f-sgoal");if(sg)draft.goalId=sg.value}
function saveDraft(){
  readDraftFields();const amt=parseAmt(draft.amount);
  if(!(amt>0)){toast(t("err_amount"));$("f-amount").focus();return}
  if(!/^\d{4}-\d{2}-\d{2}$/.test(draft.date)){toast(t("err_date"));return}
  const e={id:draft.id,type:draft.type,amount:amt,cat:draft.cat,note:(draft.note||"").trim(),date:draft.date};
  if(draft.noteKey&&!e.note)e.noteKey=draft.noteKey;
  if(draft.psf)e.psf=true;
  if(draft.goalId&&(e.type==="save"||e.type==="invest"))e.goalId=draft.goalId;
  if(e.type==="expense"&&e.cat==="senthome"&&draft.toGoal){const g=goals().find(x=>x.id===draft.goalId)||mainGoal();if(g)e.goalId=g.id}
  if(draft.recurId)e.recurId=draft.recurId;
  const isNew=!draft._old;upsertEntry(e,draft._old);closeSheet();
  toast(isNew?t("added_type_"+e.type):t("changes_saved"));render();
  if(isNew&&e.type==="income"&&e.cat==="salary")payday(e);
}

/* ---------- payday: save before you spend ---------- */
function suggestFor(g,sal){
  const rem=Math.max(0,g.target-goalSaved(g));if(!rem)return 0;
  let x;
  if(g.date){const ml=Math.max(1,monthsBetween(ymOf(sal.date),ymOf(g.date))+1);x=r10(rem/ml)}
  else x=Math.round(sal.amount*(S.settings.saveTarget||0)/100/10)*10;
  return Math.max(0,Math.min(x,rem,sal.amount));
}
function payday(sal){
  const gs=activeGoals().filter(g=>goalSaved(g)<g.target);
  if(!gs.length){
    if(!(S.settings.saveTarget>0)){afterPayday();return}
    const amt=Math.round(sal.amount*S.settings.saveTarget/100);
    openSheet(sheetHead(esc(t("pay_first_title")))+'<p style="margin:0">'+t("psf_text",{pct:"<b>"+S.settings.saveTarget+"%</b>",amt:"<b>"+fmt(amt)+"</b>"})+'</p><button class="btn btn-primary btn-block" data-act="psf" data-amt="'+amt+'" data-date="'+sal.date+'">'+t("psf_btn",{amt:fmt(amt)})+'</button><button class="btn btn-block" data-act="payday-skip">'+esc(t("not_now"))+'</button>');
    return;
  }
  splitSheet(sal);
}
/* After payday: offer a quick backup (can be switched off in Settings) */
function afterPayday(){if((S.settings.payday||{}).backup!==false&&N)setTimeout(backupPrompt,300)}

/* Share one payday's saving between the active goals. With sal = the salary entry (payday), or null (just change the plan). */
let spDraft=null;
function splitSheet(sal){
  if(!canWrite())return;
  const gs=activeGoals().filter(g=>goalSaved(g)<g.target);if(!gs.length){toast(t("goals_none_active"));return}
  const sp=S.settings.split||{},base=sal?sal.amount:(summ(curYm()).income||summ(shiftYm(curYm(),-1)).income);
  let total=Math.round((base||0)*(S.settings.saveTarget||0)/100/10)*10;
  const am={};let known=gs.every(g=>sp[g.id]>0);
  gs.forEach(g=>{am[g.id]=known?+sp[g.id]:(sal?suggestFor(g,sal):0)});
  let sum=gs.reduce((a,g)=>a+am[g.id],0);
  if(!known&&total>0&&sum!==total){const each=Math.floor(total/gs.length/50)*50;gs.forEach(g=>am[g.id]=each);am[gs[0].id]+=total-each*gs.length}
  if(!(total>0))total=gs.reduce((a,g)=>a+am[g.id],0);
  spDraft={sal:sal,total:total,ids:gs.map(g=>g.id),am:am};
  drawSplit();
}
function drawSplit(){
  const d=spDraft,gs=d.ids.map(id=>goals().find(g=>g.id===id));
  let h=sheetHead(esc(t("split_title")));
  h+='<p class="small muted" style="margin:0">'+(d.sal?t("split_text",{amt:"<b>"+fmt(d.total)+"</b>"}):esc(t("split_text_plan")))+'</p>';
  h+='<div class="splist">'+gs.map(g=>'<div class="sprow">'+goalBadge(g)+'<span class="sp-main"><b>'+esc(lbl(g,"name"))+'</b><span class="small muted num">'+t("amt_to_go",{amt:fmt(Math.max(0,g.target-goalSaved(g)))})+'</span></span><span class="stepper"><button data-act="sp-minus" data-id="'+g.id+'" aria-label="'+esc(t("less_for",{goal:lbl(g,"name")}))+'">'+svgI("minus",18,2.2)+'</button><input class="input num" id="sp-'+g.id+'" inputmode="decimal" value="'+(d.am[g.id]||0)+'" aria-label="'+esc(lbl(g,"name"))+'"><button data-act="sp-plus" data-id="'+g.id+'" aria-label="'+esc(t("more_for",{goal:lbl(g,"name")}))+'">'+svgI("plus",18,2.2)+'</button></span></div>').join("")+'</div>';
  if(gs.length>1&&d.total>0)h+='<button class="link" data-act="sp-even">'+esc(t("split_even"))+'</button>';
  h+='<div id="sp-status"></div>';
  h+='<button class="btn btn-primary btn-block" data-act="split-save">'+esc(t(d.sal?"payday_btn":"split_save"))+'</button><button class="btn btn-block" data-act="'+(d.sal?"payday-skip":"close")+'">'+esc(t("not_now"))+'</button>';
  openSheet(h);updateSplit();
}
function readSplit(){const d=spDraft;if(!d)return;d.ids.forEach(id=>{const el=$("sp-"+id);if(el){const v=parseAmt(el.value);d.am[id]=v>0?v:0}})}
function updateSplit(){
  const d=spDraft,box=$("sp-status");if(!d||!box)return;readSplit();
  const used=d.ids.reduce((a,id)=>a+d.am[id],0);
  if(!(d.total>0)){box.innerHTML='<div class="spbar"><div class="small num"><b>'+t("split_total",{amt:fmt(used)})+'</b></div></div>';return}
  const left=d.total-used,p=Math.min(1,used/d.total);
  box.innerHTML='<div class="spbar"><div class="small num" style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap"><b>'+t("split_used",{a:fmt(used),b:fmt(d.total)})+'</b><span class="'+(left===0?"t-ok":"t-warn")+'">'+(left===0?esc(t("split_all")):left>0?t("split_left",{amt:fmt(left)}):t("split_over",{amt:fmt(-left)}))+'</span></div><span class="meter"><i style="width:'+(p*100).toFixed(1)+'%;background:'+(left===0?"var(--accent)":"var(--save)")+'"></i></span></div>';
}
function saveSplit(){
  const d=spDraft;if(!d)return;readSplit();
  S.settings.split=Object.assign({},S.settings.split||{});d.ids.forEach(id=>S.settings.split[id]=d.am[id]);
  let total=0;
  if(d.sal)d.ids.forEach(id=>{const v=d.am[id];if(v>0){upsertEntry({id:uid(),type:"save",amount:v,cat:"goal",goalId:id,note:"",psf:true,date:d.sal.date},null);total+=v}});
  save();const wasPayday=!!d.sal;spDraft=null;closeSheet();render();
  toast(wasPayday&&total?t("moved_to_goal",{amt:plain(total)}):t("split_saved"));
  if(wasPayday)afterPayday();
}

/* ---------- setup ---------- */
function openSetup(){
  openSheet(sheetHead(esc(t("start_ledger")))+'<p class="small muted" style="margin:0">'+esc(t("setup_text",{cur:cur()}))+'</p><div class="field"><label for="s-sal">'+esc(t("setup_salary"))+'</label>'+amountField("s-sal","","t-income")+'</div><div class="field"><label for="s-date">'+esc(t("paid_on"))+'</label><input class="input" id="s-date" type="date" value="'+todayStr()+'"></div><div class="field"><label for="s-tgt">'+t("setup_share",{pct:'<b id="s-tgt-v">20%</b>'})+'</label><input type="range" id="s-tgt" min="0" max="60" value="20"></div><button class="btn btn-primary btn-block" data-act="setup-go">'+esc(t("start_ledger"))+'</button>');
}
function finishSetup(){
  const sal=parseAmt($("s-sal").value);const date=$("s-date").value||todayStr();
  S.demo=false;S.months={};
  S.settings=Object.assign(clone(DEFAULTS),{saveTarget:+$("s-tgt").value,onboarded:true});
  save();
  S.ym=ymOf(date);closeSheet();
  toast(t("ledger_ready"));
  if(sal>0){const e={id:uid(),type:"income",amount:sal,cat:"salary",note:"",date};upsertEntry(e,null);render();goalSheet(null,{afterSalary:e})}
  else{render();goalSheet(null)}
}

/* ---------- goal sheet ---------- */
let goalDraft=null;
function goalSheet(id,opts){
  if(!canWrite())return;
  const g=id?goals().find(x=>x.id===id):null;
  goalDraft=g?clone(g):{id:uid(),name:"",type:"",target:"",start:"",date:"",hasPhoto:false,status:"active",celebrated:[],_new:true};
  goalDraft._after=opts&&opts.afterSalary||null;
  if(g)drawGoalSheet();else drawGoalPick();
}
function drawGoalPick(){
  const g=goalDraft;
  openSheet(sheetHead(esc(t("goal_pick_title")))+'<p class="small muted" style="margin:0">'+esc(t("goal_pick_text"))+'</p><div class="gtypes">'+GOAL_TYPES.map(x=>'<button data-act="gpick" data-type="'+x[0]+'" aria-pressed="'+(g.type===x[0])+'">'+badge("g_"+x[0],x[1])+'<span>'+esc(t("goaltype_"+x[0]))+'</span></button>').join("")+'</div>'+(g._after?'<button class="btn btn-block" data-act="goal-skip">'+esc(t("not_now"))+'</button>':""));
}
const SPANS=[12,24,36,60,120];
function spanDate(n){return shiftYm(curYm(),n)+"-01"}
function drawGoalSheet(){
  const g=goalDraft,u=photoUrl(g),gt=goalType(g.type);
  let h=sheetHead(esc(t(g._new?"goal_new_title":"goal_edit_title")));
  h+='<div class="gtype-row">'+goalBadge(g,"m")+'<b>'+esc(t("goaltype_"+gt[0]))+'</b><button class="link" data-act="gchange">'+esc(t("change"))+'</button></div>';
  h+='<div class="field"><label for="g-name">'+esc(t("goal_name"))+'</label><input class="input" id="g-name" value="'+esc(lbl(g,"name"))+'" placeholder="'+esc(t("goal_name_ph"))+'" maxlength="40"></div>';
  h+='<div class="row2"><div class="field"><label for="g-target">'+esc(t("goal_target",{cur:cur()}))+'</label><input class="input num" id="g-target" inputmode="decimal" value="'+esc(g.target)+'"></div><div class="field"><label for="g-start">'+esc(t("goal_start",{cur:cur()}))+'</label><input class="input num" id="g-start" inputmode="decimal" value="'+esc(g.start)+'" placeholder="0"></div></div>';
  h+='<div class="field"><span class="flabel">'+esc(t("goal_when"))+'</span><div class="spans">'+SPANS.map(n=>'<button data-act="gspan" data-n="'+n+'" aria-pressed="'+(g.date===spanDate(n))+'">'+esc(t("span_years",{n:n/12}))+'</button>').join("")+'</div><label class="small muted" for="g-date">'+esc(t("goal_or_date"))+'</label><input class="input" id="g-date" type="date" value="'+esc(g.date||"")+'"></div>';
  h+='<div id="g-result"></div>';
  h+='<div class="field"><span class="flabel">'+esc(t("goal_photo"))+'</span><div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap">'+goalBadge(g,"m")+'<button class="btn btn-sm" data-act="photo-pick">'+esc(t(u?"photo_change":"photo_add"))+'</button>'+(u?'<button class="btn btn-sm btn-danger" data-act="photo-remove">'+esc(t("photo_remove"))+'</button>':"")+'</div><span class="small muted">'+esc(t("photo_hint"))+'</span></div>';
  h+='<button class="btn btn-primary btn-block" data-act="goal-save">'+esc(t("goal_save"))+'</button>';
  if(!g._new){
    if(g.status==="active")h+='<button class="btn btn-block" data-act="goal-pause">'+esc(t("goal_pause"))+'</button>';
    else if(g.status==="paused")h+='<button class="btn btn-block" data-act="goal-activate" data-id="'+g.id+'">'+esc(t("goal_resume"))+'</button>';
    h+='<button class="btn btn-block btn-danger" data-act="goal-del">'+esc(t("goal_delete"))+'</button>';
  }else if(goalDraft._after)h+='<button class="btn btn-block" data-act="goal-skip">'+esc(t("not_now"))+'</button>';
  openSheet(h);updateGoalResult();
}
function readGoalFields(){const g=goalDraft;if(!g)return;const n=$("g-name");if(n){g.name=n.value;if(g.nameKey&&n.value!==t(g.nameKey))delete g.nameKey}const tg=$("g-target");if(tg)g.target=tg.value;const st=$("g-start");if(st)g.start=st.value;const dt=$("g-date");if(dt)g.date=dt.value}
/* live "put aside each payday" box */
function updateGoalResult(){
  const box=$("g-result");if(!box||!goalDraft)return;readGoalFields();
  const g=goalDraft,target=parseAmt(g.target),start=parseAmt(g.start)||0;
  document.querySelectorAll('[data-act="gspan"]').forEach(b=>b.setAttribute("aria-pressed",g.date===spanDate(+b.dataset.n)));
  if(!(target>0)||!g.date){box.innerHTML="";return}
  const old=goals().find(x=>x.id===g.id),have=old?goalSaved(old)-(+old.start||0)+start:start;
  const rem=Math.max(0,target-have),ml=Math.max(1,monthsBetween(curYm(),ymOf(g.date))+1),per=Math.ceil(rem/ml/10)*10;
  const sal=summ(curYm()).income||summ(shiftYm(curYm(),-1)).income,share=sal?per/sal:0;
  box.innerHTML='<div class="gresult"><span>'+esc(t("goal_put_aside"))+'</span><b class="num">'+fmt(per)+'</b><span class="small">'+esc(t("goal_ready_by",{date:monthYear(ymOf(g.date))}))+(sal?" · "+t("goal_share_salary",{pct:pct(share)}):"")+'</span>'+(share>.4?'<span class="small warn-t">'+esc(t("goal_heavy"))+'</span>':"")+'</div>';
}
function saveGoal(){
  readGoalFields();const g=goalDraft;
  const name=(g.name||"").trim(),target=parseAmt(g.target),start=parseAmt(g.start)||0;
  if(!name&&!g.nameKey){toast(t("err_goal_name"));return}
  if(!(target>0)){toast(t("err_goal_target"));return}
  const after=g._after,isNew=g._new;
  const out={id:g.id,name:name,type:g.type||"other",target:target,start:start,date:g.date||"",hasPhoto:!!g.hasPhoto,photoV:g.photoV||0,status:g.status||"active",created:g.created||todayStr(),celebrated:g.celebrated||[]};
  if(g.nameKey&&!name)out.nameKey=g.nameKey;
  if(isNew){S.settings.goals.push(out);markPassedMilestones(out)}
  else{const i=S.settings.goals.findIndex(x=>x.id===g.id);S.settings.goals[i]=out;if(out.status==="done"&&goalSaved(out)<out.target)out.status="active"}
  save();closeSheet();render();toast(t("goal_saved"));
  if(after)payday(after);
}

/* ---------- other sheets ---------- */
function billSheet(id){
  if(!canWrite())return;const r=id?S.settings.recurring.find(x=>x.id===id):{name:"",amount:"",cat:"bills",day:1};
  openSheet(sheetHead(esc(t(id?"bill_edit":"bill_new_title")))+'<div class="field"><label for="r-name">'+esc(t("name"))+'</label><input class="input" id="r-name" value="'+esc(lbl(r,"name"))+'" placeholder="'+esc(t("bill_name_ph"))+'" autofocus maxlength="40"></div><div class="row2"><div class="field"><label for="r-amt">'+esc(t("amount_in",{cur:cur()}))+'</label><input class="input num" id="r-amt" inputmode="decimal" value="'+esc(r.amount)+'"></div><div class="field"><label for="r-day">'+esc(t("day_of_month"))+'</label><input class="input num" id="r-day" type="number" min="1" max="31" value="'+r.day+'"></div></div><div class="field"><label for="r-cat">'+esc(t("category"))+'</label><select class="input" id="r-cat">'+catList("expense").map(c=>'<option value="'+esc(c.id)+'"'+(c.id===r.cat?" selected":"")+'>'+esc(c.name)+'</option>').join("")+'</select></div><button class="btn btn-primary btn-block" data-act="bill-save" data-id="'+esc(id||"")+'">'+esc(t("bill_save"))+'</button>'+(id?'<button class="btn btn-block btn-danger" data-act="bill-del" data-id="'+esc(id)+'">'+esc(t("bill_delete"))+'</button>':""));
}
let catDraft=null;
function catSheet(fromEntry){
  if(!canWrite())return;
  if(fromEntry)readDraftFields();
  catDraft={name:"",icon:"tag",tint:"purple",kind:fromEntry&&draft&&draft.type==="income"?"income":"expense-need",fromEntry:!!fromEntry};
  drawCatSheet();
}
function drawCatSheet(){
  const c=catDraft,nm=$("c-name");if(nm)c.name=nm.value;
  openSheet(sheetHead(esc(t("cat_new_title")))+'<div class="cat-prev">'+badge(c.icon,c.tint,"l")+'</div>'+
    '<div class="field"><label for="c-name">'+esc(t("name"))+'</label><input class="input" id="c-name" placeholder="'+esc(t("cat_name_ph"))+'" value="'+esc(c.name)+'" maxlength="30"></div>'+
    '<div class="field"><label for="c-type">'+esc(t("cat_type"))+'</label><select class="input" id="c-type"><option value="expense-need"'+(c.kind==="expense-need"?" selected":"")+'>'+esc(t("cat_type_need"))+'</option><option value="expense-want"'+(c.kind==="expense-want"?" selected":"")+'>'+esc(t("cat_type_want"))+'</option><option value="income"'+(c.kind==="income"?" selected":"")+'>'+esc(t("cat_type_income"))+'</option></select></div>'+
    '<div class="field"><span class="flabel">'+esc(t("cat_icon"))+'</span><div class="icgrid">'+CUSTOM_ICONS.map(ic=>'<button data-act="cicon" data-ic="'+ic+'" aria-pressed="'+(c.icon===ic)+'" aria-label="'+esc(t("icon_n",{n:CUSTOM_ICONS.indexOf(ic)+1}))+'">'+svgI(ic,22)+'</button>').join("")+'</div></div>'+
    '<div class="field"><span class="flabel">'+esc(t("cat_colour"))+'</span><div class="swatches">'+TINTS.map(tn=>'<button data-act="ctint" data-tint="'+tn+'" aria-pressed="'+(c.tint===tn)+'" aria-label="'+esc(t("colour_"+tn))+'" style="background:var(--tn-'+tn+')"><i style="background:var(--ti-'+tn+')"></i></button>').join("")+'</div></div>'+
    '<p class="small muted" style="margin:0">'+esc(t("cat_new_hint"))+'</p><button class="btn btn-primary btn-block" data-act="cat-save">'+esc(t("cat_add"))+'</button>');
}
function saveCat(){
  const c=catDraft,name=$("c-name").value.trim();if(!name){toast(t("err_cat"));return}
  const ty=$("c-type").value,nc={id:"x-"+uid(),name:name,icon:c.icon,tint:c.tint};
  if(ty==="income")S.settings.custom.income.push(nc);else{nc.kind=ty.split("-")[1];S.settings.custom.expense.push(nc)}
  save();toast(t("cat_added"));
  if(c.fromEntry&&draft){draft.type=ty==="income"?"income":"expense";draft.cat=nc.id;catDraft=null;drawEntrySheet();return}
  catDraft=null;closeSheet();render();
}
function addBill(r,ym){
  const day=Math.min(r.day,daysIn(ym));
  const e={id:uid(),type:"expense",amount:r.amount,cat:r.cat,note:r.name||"",date:ym+"-"+pad(day),recurId:r.id};
  if(r.nameKey&&!r.name)e.noteKey=r.nameKey;
  S.months[ym]=entries(ym).concat([e]).sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:0);
}
function exportCsv(){
  const rows=[[t("csv_date"),t("csv_type"),t("csv_category"),t("csv_amount",{cur:cur()}),t("csv_note"),t("csv_goal")]];
  const gn={};goals().forEach(g=>gn[g.id]=lbl(g,"name"));
  allEntries().sort((a,b)=>a.date<b.date?-1:1).forEach(e=>rows.push([e.date,typeLabel(e.type),catInfo(e.type,e.cat).name,e.amount.toFixed(2),e.noteKey?t(e.noteKey):(e.note||""),gn[e.goalId]||""]));
  const csv="﻿"+rows.map(r=>r.map(v=>{v=String(v);return /[",\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v}).join(",")).join("\n");
  if(N&&N.shareCsv){nat("shareCsv","payday-ledger-"+todayStr()+".csv",csv);return}
  openSheet(sheetHead(esc(t("csv_title")))+'<p class="small muted" style="margin:0">'+esc(t("csv_copy_text"))+'</p><textarea class="input num" id="csvbox" rows="10" readonly style="font-size:12px;resize:vertical">'+esc(csv)+'</textarea><button class="btn btn-primary btn-block" data-act="copycsv">'+esc(t("copy"))+'</button>');
}
function confirmSheet(title,text,act,btn,data){
  openSheet(sheetHead(esc(title))+'<div class="note warn">'+text+'</div><button class="btn btn-primary btn-block" data-act="'+act+'"'+(data||"")+'>'+esc(btn)+'</button><button class="btn btn-block" data-act="close">'+esc(t("cancel"))+'</button>');
}
function summaryText(sm){return sm?t("restore_summary",{n:sm.entries||0,g:sm.goals||0,date:sm.savedAt?dateTime(sm.savedAt):"?"}):""}

/* ---------- events from Android ---------- */
function fileErr(code){return t("err_"+(code||"unknown"))}
window.__native=function(type,payload){
  let d={};try{d=payload?JSON.parse(payload):{}}catch(e){}
  if(type==="photo"){
    if(!d.ok){if(d.error&&d.error!=="cancelled")toast(t("err_photo"));return}
    const v=Date.now();
    if(goalDraft&&goalDraft.id===d.goalId){goalDraft.hasPhoto=!d.removed;goalDraft.photoV=v;readGoalFields();drawGoalSheet()}
    const g=goals().find(x=>x.id===d.goalId);if(g){g.hasPhoto=!d.removed;g.photoV=v;save();if($("scrim").hidden)render()}
  }else if(type==="file"){
    const s=d.state;
    if(s==="exported"){closeSheet();toast(t("file_saved"))}
    else if(s==="shared"){closeSheet()}
    else if(s==="needPassword")unlockSheet(false);
    else if(s==="badPassword")unlockSheet(true);
    else if(s==="importRead")confirmSheet(t("import_title"),esc(t("import_warn"))+"<br><br>"+esc(summaryText(d.summary)),"import-apply",t("import_btn"));
    else if(s==="restored"){toast(t("restore_done"));lsSet(LS_WELCOME,"1");setTimeout(()=>location.reload(),600);return}
    else if(s==="error"&&d.code!=="cancelled")toast(fileErr(d.code));
    if((S.view==="backup"||S.view==="plan")&&$("scrim").hidden&&$("overlay").hidden)render();
  }else if(type==="pro"){
    const s=d.state;
    if(s==="price"){const b=$("pro-buy");if(b&&d.price)b.textContent=t("pro_buy_price",{price:d.price})}
    else if(s==="purchased"){closeSheet();applyPalette();render();toast(t("pro_thanks"))}
    else if(s==="restored"){closeSheet();applyPalette();render();toast(t("pro_restored"))}
    else if(s==="notfound")toast(t("pro_not_found"));
    else if(s==="pending")toast(t("pro_pending"));
    else if(s==="error")toast(t("pro_error"));
    else if(s==="refresh"){applyPalette();if($("scrim").hidden)render()}
  }else if(type==="open"){
    /* opened from a payday notification */
    if(d.to==="salary"&&!S.demo&&$("overlay").hidden){S.view="home";S.ym=curYm();render();openEntry({type:"income",cat:"salary"})}
  }else if(type==="resume"){if($("scrim").hidden&&$("overlay").hidden)render()}
};

/* ---------- click handling ---------- */
document.addEventListener("click",ev=>{
  const vb=ev.target.closest("[data-view]");
  if(vb){S.view=vb.dataset.view;render();window.scrollTo(0,0);return}
  const b=ev.target.closest("[data-act]");if(!b)return;
  const a=b.dataset.act;
  switch(a){
    case "close":closeSheet();break;
    case "prev":S.ym=shiftYm(S.ym,-1);S.whatIf=null;render();break;
    case "next":S.ym=shiftYm(S.ym,1);S.whatIf=null;render();break;
    case "go":go(b.dataset.to);break;
    case "back":window.__appBack();break;
    case "lang":setLang(b.dataset.lang);closeSheet();render();toast(t("lang_changed"));break;
    case "lang-open":langSheet();break;
    case "wl-lang":setLang(b.dataset.lang);welcome();break;
    case "wl-start":lsSet(LS_WELCOME,"1");$("overlay").dataset.lock="";closeOverlay();render();openSetup();break;
    case "wl-restore":if(!N){toast(t("phone_only"));break}nat("importBackup");break;
    case "setup":openSetup();break;
    case "setup-go":finishSetup();break;
    case "add":openEntry({type:b.dataset.type,cat:b.dataset.cat});break;
    case "add-money":openEntry({type:"save",cat:"goal",goalId:b.dataset.id});break;
    case "takeout-open":takeOutSheet(b.dataset.id);break;
    case "takeout-save":saveTakeOut();break;
    case "takeout-del":if(b.dataset.sure){const ex=toDraft&&toDraft.ex;if(ex){deleteEntry(ex.id,ymOf(ex.date))}toDraft=null;closeSheet();render();toast(t("entry_deleted"))}else{b.dataset.sure="1";b.textContent=t("tap_again_delete")}break;
    case "edit":if(S.demo){toast(t("demo_locked"));break}openEntry({id:b.dataset.id,ym:b.dataset.ym});break;
    case "etype":readDraftFields();draft.type=b.dataset.type;draft.cat="";drawEntrySheet();break;
    case "ecat":readDraftFields();draft.cat=b.dataset.cat;$("sheet").querySelectorAll('[data-act="ecat"]').forEach(x=>x.setAttribute("aria-pressed",x.dataset.cat===draft.cat));$("sent-box").innerHTML=sentBox();break;
    case "sent-yes":readDraftFields();draft.toGoal=true;if(!draft.goalId&&mainGoal())draft.goalId=mainGoal().id;$("sent-box").innerHTML=sentBox();break;
    case "sent-no":readDraftFields();draft.toGoal=false;$("sent-box").innerHTML=sentBox();break;
    case "esave":saveDraft();break;
    case "edel":if(b.dataset.sure){deleteEntry(draft.id,draft._old);closeSheet();render();toast(t("entry_deleted"))}else{b.dataset.sure="1";b.textContent=t("tap_again_delete")}break;
    case "psf":{const e={id:uid(),type:"save",amount:+b.dataset.amt,cat:"general",note:"",psf:true,date:b.dataset.date};upsertEntry(e,null);closeSheet();render();toast(t("moved_to_savings",{amt:plain(e.amount)}));afterPayday();break}
    case "payday-skip":spDraft=null;closeSheet();afterPayday();break;
    case "split-open":splitSheet(null);break;
    case "split-save":saveSplit();break;
    case "sp-minus":case "sp-plus":{readSplit();const id=b.dataset.id,v=spDraft.am[id]||0;spDraft.am[id]=a==="sp-plus"?Math.round(v/50)*50+50:Math.max(0,Math.round(v/50)*50-50);const el=$("sp-"+id);if(el)el.value=spDraft.am[id];updateSplit();break}
    case "sp-even":{const d=spDraft,n=d.ids.length,each=Math.floor(d.total/n/50)*50;d.ids.forEach(id=>d.am[id]=each);d.am[d.ids[0]]+=d.total-each*n;d.ids.forEach(id=>{const el=$("sp-"+id);if(el)el.value=d.am[id]});updateSplit();break}
    case "filter":S.filter=b.dataset.f;document.querySelectorAll('[data-act="filter"]').forEach(x=>x.setAttribute("aria-pressed",x.dataset.f===S.filter));renderActList();break;
    case "addbill":{if(!canWrite())break;const r=S.settings.recurring.find(x=>x.id===b.dataset.id);if(r){addBill(r,S.ym);save();render();toast(t("bill_logged",{name:lbl(r,"name")}))}break}
    case "addallbills":{if(!canWrite())break;const pend=S.settings.recurring.filter(r=>!entries(S.ym).some(e=>e.recurId===r.id));pend.forEach(r=>addBill(r,S.ym));save();render();toast(t("bills_logged",{n:pend.length}));break}
    case "goal-new":goalSheet(null);break;
    case "goal-open":go("goal",{goalId:b.dataset.id});break;
    case "gpick":{const ty=b.dataset.type;const prevAuto=!goalDraft.name||goalDraft.name===(goalDraft.type?t("goaltype_"+goalDraft.type):"");goalDraft.type=ty;if(prevAuto&&ty!=="other")goalDraft.name=t("goaltype_"+ty);else if(prevAuto)goalDraft.name="";drawGoalSheet();break}
    case "gchange":readGoalFields();drawGoalPick();break;
    case "gspan":readGoalFields();goalDraft.date=spanDate(+b.dataset.n);$("g-date").value=goalDraft.date;updateGoalResult();break;
    case "goal-edit":if(S.demo){toast(t("demo_locked"));break}goalSheet(b.dataset.id);break;
    case "goal-save":saveGoal();break;
    case "goal-skip":{const after=goalDraft&&goalDraft._after;closeSheet();if(after)payday(after);break}
    case "goal-pause":{const g=goals().find(x=>x.id===goalDraft.id);if(g){g.status="paused";save()}closeSheet();render();toast(t("goal_paused_toast"));break}
    case "goal-activate":{if(!canWrite())break;const g=goals().find(x=>x.id===b.dataset.id);if(!g)break;g.status=goalSaved(g)>=g.target?"done":"active";toast(t(g.status==="done"?"goal_reached":"goal_resumed"));save();closeSheet();render();break}
    case "goal-del":if(b.dataset.sure){const id=goalDraft.id;S.settings.goals=S.settings.goals.filter(x=>x.id!==id);if(S.settings.split)delete S.settings.split[id];nat("deletePhoto",id);save();closeSheet();if(S.view==="goal")S.view="goals";render();toast(t("goal_deleted"))}else{b.dataset.sure="1";b.textContent=t("tap_again_delete")}break;
    case "photo-pick":readGoalFields();if(!N){toast(t("phone_only"));break}nat("pickPhoto",goalDraft.id);break;
    case "photo-remove":readGoalFields();nat("deletePhoto",goalDraft.id);goalDraft.hasPhoto=false;goalDraft.photoV=Date.now();drawGoalSheet();break;
    case "cel-close":closeOverlay();render();break;
    case "cel-new":closeOverlay();render();goalSheet(null);break;
    case "bill-new":billSheet(null);break;
    case "bill-edit":billSheet(b.dataset.id);break;
    case "bill-save":{const name=$("r-name").value.trim(),amt=parseAmt($("r-amt").value),day=Math.min(31,Math.max(1,parseInt($("r-day").value,10)||1)),cat=$("r-cat").value;if(!name||!(amt>0)){toast(t("err_bill"));break}
      const id=b.dataset.id;if(id){const r=S.settings.recurring.find(x=>x.id===id);Object.assign(r,{name,amount:amt,day,cat});if(r.nameKey&&name!==t(r.nameKey))delete r.nameKey}else S.settings.recurring.push({id:uid(),name,amount:amt,day,cat});save();closeSheet();render();toast(t("bill_saved"));break}
    case "bill-del":if(b.dataset.sure){S.settings.recurring=S.settings.recurring.filter(x=>x.id!==b.dataset.id);save();closeSheet();render();toast(t("bill_deleted"))}else{b.dataset.sure="1";b.textContent=t("tap_again_delete")}break;
    case "cat-new":catSheet(false);break;
    case "cat-new-entry":catSheet(true);break;
    case "cicon":catDraft.icon=b.dataset.ic;catDraft.kind=$("c-type").value;drawCatSheet();break;
    case "ctint":catDraft.tint=b.dataset.tint;catDraft.kind=$("c-type").value;drawCatSheet();break;
    case "cat-save":saveCat();break;
    case "export":exportCsv();break;
    case "copycsv":{const el=$("csvbox");try{navigator.clipboard.writeText(el.value).then(()=>toast(t("copied")),()=>el.select())}catch(e){el.select()}break}
    case "bk-save":if(!canWrite())break;if(!N){toast(t("phone_only"));break}nat("exportBackup");break;
    case "bk-share":if(!canWrite())break;if(!N){toast(t("phone_only"));break}nat("shareBackup");break;
    case "bk-restore":if(!N){toast(t("phone_only"));break}nat("importBackup");break;
    case "import-apply":closeSheet();nat("applyImport");break;
    case "unlock-go":{const pw=$("pwu").value;if(!pw){toast(t("err_pw_empty"));break}closeSheet();nat("unlockImport",pw);break}
    case "copy-restore":confirmSheet(t("restore_confirm_title"),esc(t("restore_warn")),"copy-apply",t("restore_btn"),' data-name="'+esc(b.dataset.name)+'"');break;
    case "copy-apply":closeSheet();nat("restoreLocalCopy",b.dataset.name);break;
    case "pw-open":case "tg-pw":if(!canWrite())break;if(!N){toast(t("phone_only"));break}if(a==="tg-pw"&&backupStatus().hasPassword){confirmSheet(t("pw_remove_title"),esc(t("pw_remove_text")),"pw-clear-go",t("pw_remove"));break}pwSheet();break;
    case "pw-save":{const p1=$("pw1").value,p2=$("pw2").value;if(p1.length<4){toast(t("err_pw_short"));break}if(p1!==p2){toast(t("err_pw_match"));break}if(nat("setBackupPassword",p1)!=="ok"){toast(t("err_unknown"));break}closeSheet();render();toast(t("pw_saved"));break}
    case "pw-clear":confirmSheet(t("pw_remove_title"),esc(t("pw_remove_text")),"pw-clear-go",t("pw_remove"));break;
    case "pw-clear-go":nat("clearBackupPassword");closeSheet();render();toast(t("pw_removed"));break;
    case "tg-paybk":{if(!canWrite())break;const p=S.settings.payday=Object.assign(clone(DEFAULTS.payday),S.settings.payday||{});p.backup=p.backup===false;save();render();break}
    case "tg-weekly":if(!canWrite())break;S.settings.weekly=S.settings.weekly===false;save();syncNative();render();break;
    case "payday-open":pdDraft=null;paydaySheet();break;
    case "pd-day":pdDraft.day=+b.dataset.n;drawPaydaySheet();break;
    case "pd-before":case "pd-on":case "pd-backup":{const k=a.slice(3);pdDraft[k]=!pdDraft[k];b.setAttribute("aria-checked",pdDraft[k]?"true":"false");break}
    case "pd-save":S.settings.payday=pdDraft;pdDraft=null;save();syncNative();closeSheet();render();toast(t("changes_saved"));break;
    case "rate":nat("openStore");break;
    case "pdf":pdfReport();break;
    case "palette":if(!isPro()){proFeature("themes");break}S.settings.palette=b.dataset.p;save();applyPalette();render();break;
    case "pro-open":proSheet();break;
    case "pro-buy":nat("proBuy");break;
    case "pro-restore":toast(t("pro_checking"));nat("proRestore");break;
  }
});
$("scrim").addEventListener("click",ev=>{if(ev.target===$("scrim"))closeSheet()});
document.addEventListener("keydown",ev=>{
  if(ev.key==="Escape"&&!$("scrim").hidden)closeSheet();
  if(ev.key==="Enter"&&!$("scrim").hidden&&ev.target.tagName==="INPUT"){const p=$("sheet").querySelector(".btn-primary");if(p){ev.preventDefault();p.click()}}
});
document.addEventListener("input",ev=>{
  const x=ev.target;
  if(x.id==="q"){S.q=x.value;renderActList()}
  if(x.id==="f-target"){$("tgt-pill").innerHTML=t("pct_of_income",{pct:"⁦"+x.value+"%⁩"})}
  if(x.id==="s-tgt"){$("s-tgt-v").textContent=x.value+"%"}
  if(x.id==="wi"){S.whatIf=+x.value;updateWhatIf()}
  if(x.id==="g-target"||x.id==="g-start"||x.id==="g-date")updateGoalResult();
  if(x.id&&x.id.indexOf("sp-")===0)updateSplit();
});
document.addEventListener("change",ev=>{
  const x=ev.target;
  if(x.id==="pw-show"){["pw1","pw2"].forEach(id=>{const el=$(id);if(el)el.type=x.checked?"text":"password"});return}
  if(S.demo)return;
  if(x.id==="f-target"){S.settings.saveTarget=+x.value;save();render()}
  else if(x.dataset&&x.dataset.budget){const v=parseAmt(x.value);if(v>0)S.settings.budgets[x.dataset.budget]=v;else delete S.settings.budgets[x.dataset.budget];save()}
});
/* test hook (used by automated checks only) */
window.__pl={S:S,t:t,save:save,migrate:migrate,goalPace:goalPace,monthsToGo:monthsToGo,checkMilestones:checkMilestones};
init();
})();

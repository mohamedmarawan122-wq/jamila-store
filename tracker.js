/* Order source tracker. No personal data is logged: only order id, site, source, item, total. */
(function(){
var TOPIC='trk18f4c04f621a0444',SITE=(window.OT_SITE||location.pathname.split('/')[1]||location.hostname);
var LS=window.localStorage,KEY='ot_src_v1';
function g(k){try{return LS.getItem(k)}catch(e){return null}}
function s(k,v){try{LS.setItem(k,v)}catch(e){}}
function detect(){
  var q=new URLSearchParams(location.search),us=(q.get('utm_source')||'').toLowerCase(),um=(q.get('utm_medium')||'').toLowerCase(),uc=q.get('utm_campaign')||'';
  var ref='';try{ref=document.referrer?new URL(document.referrer).hostname.replace(/^www\./,''):''}catch(e){}
  var src='',med='',cmp=uc;
  if(q.get('gclid')||q.get('gbraid')||q.get('wbraid')){src='google';med=um||'cpc'}
  else if(q.get('fbclid')){src='meta';med=um||'paid_social'}
  else if(us){src=/^(google|adwords|googleads|g)$/.test(us)?'google':/^(facebook|fb|instagram|ig|meta)$/.test(us)?'meta':/tiktok/.test(us)?'tiktok':us;med=um||'campaign'}
  else if(ref&&ref.indexOf(location.hostname)<0){
    if(/(^|\.)google\./.test(ref)){src='google';med='organic'}
    else if(/facebook|instagram|fb\.|l\.instagram/.test(ref)){src='meta';med='social'}
    else if(/tiktok/.test(ref)){src='tiktok';med='social'}
    else if(/(^|\.)(t\.co|twitter|x\.com)$/.test(ref)){src='x';med='social'}
    else{src=ref;med='referral'}
  }
  if(!src)return null;
  return {s:src,m:med,c:cmp,l:location.pathname+location.search.slice(0,120),r:ref,t:Date.now()};
}
var cur=null;try{cur=JSON.parse(g(KEY)||'null')}catch(e){}
var d=detect();
if(d&&(!cur||d.m!=='organic'&&d.m!=='social'&&d.m!=='referral'||cur.m==='direct'||Date.now()-cur.t>2592e6)){cur=d;s(KEY,JSON.stringify(cur))}
else if(d&&!cur){cur=d;s(KEY,JSON.stringify(cur))}
if(!cur){cur={s:'direct',m:'none',c:'',l:location.pathname,r:'',t:Date.now()}}
var NAMES={google:'جوجل',meta:'ميتا',tiktok:'تيك توك',direct:'مباشر',whatsapp:'واتساب'};
function id(){return 'O'+Date.now().toString(36).toUpperCase().slice(-5)+Math.random().toString(36).slice(2,4).toUpperCase()}
function log(o){
  o=o||{};var oid=id();
  var rec={id:oid,site:SITE,src:cur.s,med:cur.m,cmp:cur.c,item:String(o.item||'').slice(0,140),total:+o.total||0,land:cur.l,ref:cur.r,test:o.test?1:0,t:Date.now()};
  try{fetch('https://ntfy.sh/'+TOPIC,{method:'POST',body:JSON.stringify(rec),keepalive:true,headers:{'Title':'order'}}).catch(function(){})}catch(e){}
  return oid;
}
function tag(oid){return '['+oid+' | '+(NAMES[cur.s]||cur.s)+(cur.c?' | '+cur.c:'')+']'}
window.OrderTrack={log:log,tag:tag,source:function(){return cur},topic:TOPIC};
})();

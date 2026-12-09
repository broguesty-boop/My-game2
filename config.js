// Public Supabase configuration. Never put secret or service_role keys here.
window.QARJY_CONFIG = { supabaseUrl: "https://dxzxxrtbakomvtapyujv.supabase.co", publicKey: "sb_publishable_eXeG201XKE8KGLzYNZPwaA_4ATor1mO" , collectPersonalData: false };
/* School edition: keep the original cloud settings for authorised administrators.
   Student profiles and certificates stay on the device until the school approves cloud collection. */
window.QG_fetch = async function(url, options = {}, timeout = 10000) {
  const controller = typeof AbortController === "function" ? new AbortController() : null;
  let timer;
  try {
    const task = (async () => {
      const response = await fetch(url, {...options, ...(controller ? {signal:controller.signal} : {})});
      const data = response.status === 204 || response.status === 205 || response.status === 304 ? null : await response.arrayBuffer();
      return new Response(data,{status:response.status,statusText:response.statusText,headers:response.headers});
    })();
    const limit = new Promise((_,reject) => {timer=setTimeout(()=>{if(controller)controller.abort();reject(new Error("Request timeout"))},timeout)});
    return await Promise.race([task,limit]);
  } finally {clearTimeout(timer)}
};

/* Shared profile for a local game opened directly, including a new tab. */
window.QG_localProfile = function(create = false) {
  if (window.QARJY_CONFIG.collectPersonalData === true) return null;
  const key = "qarjy-participants-v2:demo";
  try {
    const parsed = JSON.parse(localStorage.getItem(key) || "null");
    const players = Array.isArray(parsed?.players) ? parsed.players.filter(p=>p&&typeof p.id==="string"&&typeof p.first==="string"&&typeof p.last==="string") : [];
    const current = players.find(p=>p.id===parsed?.active&&p.confirmed);
    if (current) return current;
    if (!create) return null;
    const id = globalThis.crypto.randomUUID ? crypto.randomUUID() : (() => {
      const a=crypto.getRandomValues(new Uint8Array(16));a[6]=(a[6]&15)|64;a[8]=(a[8]&63)|128;
      const h=Array.from(a,x=>x.toString(16).padStart(2,"0")).join("");
      return h.slice(0,8)+"-"+h.slice(8,12)+"-"+h.slice(12,16)+"-"+h.slice(16,20)+"-"+h.slice(20);
    })();
    const p={id,first:id.slice(0,6).toUpperCase(),last:document.documentElement.lang==="kk"?"Ойыншы":"Игрок",confirmed:true,guest:true};
    localStorage.setItem(key,JSON.stringify({players:players.concat(p),active:id}));
    return p;
  } catch { return null; }
};

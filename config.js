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

const icon='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" rx="96" fill="#203f53"/><path stroke="#fff" stroke-width="39" stroke-linecap="round" stroke-linejoin="round" fill="none" d="M92 162l73 189 91-164 91 164 73-189"/><path stroke="#9bd1be" stroke-width="23" stroke-linecap="round" d="M207 112h98"/></svg>';
export function mobile(path){
 if(path==='/icon.svg')return new Response(icon,{headers:{'Content-Type':'image/svg+xml'}});
 if(path==='/manifest.webmanifest')return Response.json({id:'/app',name:'WUSAQuote',short_name:'WUSAQuote',start_url:'/app',scope:'/',display:'standalone',background_color:'#f5f6f7',theme_color:'#203f53',icons:[{src:'/icon.svg',type:'image/svg+xml',sizes:'any'}]},{headers:{'Content-Type':'application/manifest+json'}});
 if(path==='/sw.js')return new Response(`self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
 if(e.request.method==='GET'&&e.request.mode==='navigate')e.respondWith(fetch(e.request).catch(()=>new Response('<!doctype html><meta name="viewport" content="width=device-width"><main style="font:18px system-ui;margin:10%;color:#203f53"><h1>WUSAQuote</h1><p>You are offline. Reconnect to load your private records.</p><a href="/app">Try again</a></main>',{headers:{'Content-Type':'text/html'}})))
});`,{headers:{'Content-Type':'text/javascript','Cache-Control':'no-cache'}});
}
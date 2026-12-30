import {createApp} from '../src/server.js';
const server=createApp({origin:'https://biottoslaedeli.ch'});
const request=server.listeners('request')[0];
server.removeListener('request',request);
server.on('request',(req,res)=>{
 if(req.headers.host!=='127.0.0.1:'+server.address().port){res.writeHead(404);res.end();return;}
 res.setHeader('X-Robots-Tag','noindex, nofollow');
 if(req.url.startsWith('/api/cart/checkout')||req.url.startsWith('/essigakademie/buchen')){
  res.writeHead(403,{'Content-Type':'application/json'});
  res.end(JSON.stringify({error:'In der privaten Vorschau ist der Checkout ausgeschaltet.'}));return;
 }
 request(req,res);
});
server.listen(Number(process.env.PREVIEW_PORT||0),'127.0.0.1',()=>console.log('http://127.0.0.1:'+server.address().port));
setTimeout(()=>server.close(),12*3600000).unref();

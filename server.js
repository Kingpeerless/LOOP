const fs=require('fs'),path=require('path'),http=require('http');
const dir=path.join(__dirname,'public'),port=8791;
http.createServer((req,res)=>{
 const name=req.url.split('?')[0].slice(1)||'index.html';
 if(!/^[a-z0-9.-]+\.(html|js|css|json)$/.test(name)||!fs.existsSync(path.join(dir,name))){res.writeHead(404);return res.end()}
 res.setHeader('X-Frame-Options','DENY');
 res.setHeader('Cache-Control','no-store');
 res.setHeader('Content-Type',({html:'text/html',css:'text/css',js:'application/javascript',json:'application/json'})[name.split('.').pop()]+'; charset=utf-8');
 fs.createReadStream(path.join(dir,name)).pipe(res)
}).listen(port,'127.0.0.1',()=>console.log('LOOP • http://127.0.0.1:'+port))

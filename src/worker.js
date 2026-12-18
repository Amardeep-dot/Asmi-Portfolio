const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff'}});
const adminAuth=(req,env)=>{const id=req.headers.get('oai-authenticated-user-id');const email=(req.headers.get('oai-authenticated-user-email')||'').trim().toLowerCase();return {signedIn:!!id&&!!email,authorized:!!id&&!!email&&typeof env.ADMIN_EMAIL==='string'&&email===env.ADMIN_EMAIL.trim().toLowerCase()}};
const allowedURL=(value)=>{if(typeof value!=='string')return '';if(/^\/media\/[a-z0-9.-]+$/i.test(value))return value;try{const u=new URL(value);return ['https:','http:'].includes(u.protocol)?u.href:''}catch{return ''}};
const max=(v,n)=>typeof v==='string'?v.trim().slice(0,n):'';
function cleanContent(x){if(!x||!Array.isArray(x.projects)||x.projects.length>60)throw Error('Portfolio must contain at most 60 projects.');
 const projects=x.projects.map(p=>{
 if(!p||typeof p!=='object'||!max(p.title,100)||!max(p.category,100)||!max(p.description,500))throw Error('Each project needs a title, category and description.');
 const images=Array.isArray(p.images)?p.images.slice(0,3).map(v=>{if(v&&!allowedURL(v))throw Error('Invalid project image URL.');return allowedURL(v)}):[];
 if(p.link&&!allowedURL(p.link))throw Error('Invalid live project URL.');
 return {id:max(p.id,80)||crypto.randomUUID(),title:max(p.title,100),category:max(p.category,100),description:max(p.description,500),challenge:max(p.challenge,3000),approach:max(p.approach,3000),outcome:max(p.outcome,3000),role:max(p.role,300),link:allowedURL(p.link),theme:['bloom','forma','orbit','generic'].includes(p.theme)?p.theme:'generic',demo:p.demo===true,images};
 });
 if(new Set(projects.map(p=>p.id)).size!==projects.length)throw Error('Duplicate project identifiers.');
 const contact={email:max(x.contact?.email,320)};if(contact.email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.email))throw Error('Invalid contact email.');
 for(const key of ['linkedin','instagram','twitter','whatsapp','resume']){const v=max(x.contact?.[key],2048);if(v&&!allowedURL(v))throw Error('Invalid '+key+' URL.');contact[key]=allowedURL(v)}
 return {projects,contact};
}
const bytesOf=(v)=>Uint8Array.from(atob(v),c=>c.charCodeAt(0));
export default {async fetch(req,env){
 const path=new URL(req.url).pathname,method=req.method;
 if(path==='/api/admin'&&method==='GET')return json(adminAuth(req,env));
 if(path==='/api/content'&&method==='GET'){
  if(!env.DB)return json({error:'Portfolio storage is not configured.'},503);
  try{const row=await env.DB.prepare('SELECT content FROM portfolio_content WHERE id = 1').first();return json({content:row?JSON.parse(row.content):null})}catch(e){console.error('read error',e);return json({error:'Portfolio storage unavailable.'},503)}
 }
 if(path==='/api/content'&&method==='PUT'){
  if(!adminAuth(req,env).authorized)return json({error:'Only the authorized portfolio admin may make changes.'},403);
  if(req.headers.get('origin')&&req.headers.get('origin')!==new URL(req.url).origin)return json({error:'Invalid origin.'},403);
  if(!env.DB)return json({error:'Portfolio storage is not configured.'},503);
  try{const raw=await req.text();if(raw.length>1000000)return json({error:'Portfolio content is too large.'},413);const content=cleanContent(JSON.parse(raw));await env.DB.prepare('INSERT INTO portfolio_content (id, content, updated_at) VALUES (1, ?, ?) ON CONFLICT(id) DO UPDATE SET content = excluded.content, updated_at = excluded.updated_at').bind(JSON.stringify(content),new Date().toISOString()).run();return json({content})}catch(e){return json({error:e.message||'Unable to save content.'},400)}
 }
 if(path==='/api/upload'&&method==='POST'){
  if(!adminAuth(req,env).authorized)return json({error:'Admin access is required.'},403);
  if(req.headers.get('origin')&&req.headers.get('origin')!==new URL(req.url).origin)return json({error:'Invalid origin.'},403);
  if(!env.BUCKET)return json({error:'Image uploads are unavailable. Use an image URL.'},503);
  try{if(Number(req.headers.get('content-length')||0)>6500000)return json({error:'Image must be under 5 MB.'},413);const f=(await req.formData()).get('image');if(!f||typeof f.arrayBuffer!=='function')return json({error:'Choose an image.'},400);if(f.size>5*1024*1024)return json({error:'Image must be under 5 MB.'},413);const data=await f.arrayBuffer(),b=new Uint8Array(data);
   let mime,ext;if(b[0]===0xff&&b[1]===0xd8&&b[2]===0xff){mime='image/jpeg';ext='jpg'}else if(b[0]===0x89&&b[1]===0x50&&b[2]===0x4e&&b[3]===0x47){mime='image/png';ext='png'}else if(String.fromCharCode(...b.slice(0,4))==='RIFF'&&String.fromCharCode(...b.slice(8,12))==='WEBP'){mime='image/webp';ext='webp'}else return json({error:'Use JPG, PNG or WebP.'},400);
   const key=crypto.randomUUID()+'.'+ext;await env.BUCKET.put(key,data,{httpMetadata:{contentType:mime}});return json({url:'/media/'+key});
  }catch(e){console.error(e);return json({error:'Upload failed.'},500)}
 }
 if(/^\/media\/[a-z0-9.-]+$/i.test(path)&&method==='GET'){
  if(!env.BUCKET)return new Response('Not found',{status:404});
  const object=await env.BUCKET.get(path.slice(7));if(!object)return new Response('Not found',{status:404});
  return new Response(object.body,{headers:{'content-type':object.httpMetadata?.contentType||'application/octet-stream','cache-control':'public, max-age=86400','x-content-type-options':'nosniff'}})
 }
 if(method==='GET'||method==='HEAD'){
  const asset=ASSETS[path];if(asset){return new Response(method==='HEAD'?null:asset.base64?bytesOf(asset.base64):asset.body,{headers:{'content-type':asset.mime,'cache-control':asset.mime.startsWith('image/')?'public, max-age=86400':'no-cache','x-content-type-options':'nosniff','referrer-policy':'strict-origin-when-cross-origin'}})}
 }
 return new Response('Not found',{status:404});
}};

/**
 * Edge-equivalent SEO acceptance. Default: actual local Wrangler asset router.
 * --live: canonical deployment. No browser JS; compare every canonical sitemap
 * route, manuscript PDF checksum, crawler headers, and true missing-file status.
 */
import assert from 'node:assert/strict'
import { spawn, spawnSync } from 'node:child_process'
import { createServer } from 'node:net'
import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { setTimeout as delay } from 'node:timers/promises'
import { join, resolve } from 'node:path'
import { PAPER_DEFINITIONS } from '../src/manuscript-runtime/data/papers/index.ts'
import { entries } from '../src/data.ts'
import { publishedQuotes, publishedCollections } from '../src/quotes/data.ts'

const root = resolve(import.meta.dir,'..')
const canonical = 'https://journal.thedabcorner.site'
const live = process.argv.includes('--live')
const reservePort = () => new Promise((resolve,reject)=>{
  const probe=createServer().once('error',reject)
  probe.listen(0,'127.0.0.1',()=>{const port=probe.address().port;probe.close(e=>e?reject(e):resolve(port))})
})
const port = live ? null : await reservePort()
const origin = live ? canonical : 'http://127.0.0.1:'+port
const agent = 'Googlebot/2.1 (+http://www.google.com/bot.html)'
const manifest = JSON.parse(await readFile(join(root,'public','research','pdf-manifest.json'),'utf8'))
const publicPapers = PAPER_DEFINITIONS.map(x=>x.entry).filter(p=>p.available && p.indexable !== false)
const drafts = PAPER_DEFINITIONS.map(x=>x.entry).filter(p=>p.available && p.indexable === false)
const server = live ? null : spawn('node',[join(root,'node_modules','wrangler','bin','wrangler.js'),
  'dev','--local','--ip','127.0.0.1','--port',String(port),'--show-interactive-dev-session=false'],
  {cwd:root,detached:process.platform!=='win32',stdio:['ignore','pipe','pipe'],env:{...process.env,WRANGLER_SEND_METRICS:'false'}})
let logs = ''
server?.stdout.on('data',d=>logs=(logs+d).slice(-5000))
server?.stderr.on('data',d=>logs=(logs+d).slice(-5000))
let startError
server?.on('error',e=>startError=e)
const request = (path,redirect='manual') => fetch(origin+path,{redirect,headers:{'User-Agent':agent},signal:AbortSignal.timeout(20000)})
const get = async (path,mime) => {
  const response = await request(path)
  assert.equal(response.status,200,path+' HTTP status')
  assert.match(response.headers.get('content-type')||'',mime,path+' MIME type')
  assert.equal(response.headers.get('cf-mitigated'),null,path+' Cloudflare challenge')
  assert.doesNotMatch(response.headers.get('x-robots-tag')||'',/noindex/i,path+' header blocks indexing')
  return response
}
const escape = value=>String(value).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;')
const canonicals = html=>[...html.matchAll(/<link\s+rel="canonical"\s+href="([^"]+)"/g)].map(m=>m[1])
const htmlFor = async path => (await get(path,/text\/html/i)).text()
const expected = new Set(['/', '/research/', '/quotes/',
  ...entries.map(e=>'/posts/'+e.slug+'/'),
  ...publishedQuotes.map(q=>'/quotes/'+q.id+'/'),
  ...publishedCollections.map(c=>'/quotes/collections/'+c.id+'/'),
  ...publicPapers.map(p=>'/research/'+p.id+'/')])
try {
  if(server) {
    let ready = false
    for(let i=0;i<100;i++){
      if(startError || server.exitCode!==null) throw Error('Wrangler failed: '+(startError||logs))
      try { const r=await request('/robots.txt'); if(r.ok && (await r.text()).includes('Sitemap:')){ready=true;break} } catch {}
      await delay(300)
    }
    assert.ok(ready,'Local asset router unavailable: '+logs)
  }
  const robots=await (await get('/robots.txt',/text\/plain/i)).text()
  assert.ok(robots.includes('Allow: /') && robots.includes('Sitemap: '+canonical+'/sitemap.xml'))
  assert.doesNotMatch(robots,/Disallow:\s*\/(?:\s|research|posts)/i)
  const sitemap=await (await get('/sitemap.xml',/(?:application|text)\/xml/i)).text()
  const paths=[...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>{
    const u=new URL(m[1]);assert.equal(u.origin,canonical);assert.equal(u.search+u.hash,'');return u.pathname
  })
  assert.equal(paths.length,new Set(paths).size,'Duplicate sitemap locations')
  assert.deepEqual(new Set(paths),expected,'Sitemap diverges from editorial registry')
  const home=await htmlFor('/')
  const research=await htmlFor('/research/')
  assert.ok(home.includes('href="/research/"'),'No ordinary HTML research discovery link')
  for(const e of entries) assert.ok(home.includes('href="/posts/'+e.slug+'/"'),'Missing archive anchor: '+e.slug)
  const titles=new Set()
  // Bound parallel network load; preserve every per-route check.
  for(let i=0;i<paths.length;i+=6) {
    await Promise.all(paths.slice(i,i+6).map(async path=>{
      const html=await htmlFor(path)
      for(const alias of [path+'index.html', ...(path==='/'?[]:[path.slice(0,-1)])]){
        const response=await request(alias)
        assert.ok([301,308].includes(response.status),alias+' is not permanently redirected: '+response.status)
        assert.equal(new URL(response.headers.get('location'),origin).pathname,path,alias+' wrong redirect destination')
      }
      assert.deepEqual(canonicals(html),[canonical+path],path+' canonical mismatch')
      assert.doesNotMatch(html,/<meta name="robots" content="[^"]*noindex/i,path+' sitemap page marked noindex')
      const title=html.match(/<title>([^<]+)<\/title>/)?.[1]
      assert.ok(title && !titles.has(title),path+' missing/duplicate title: '+title)
      titles.add(title)
      assert.ok(/<meta name="description" content="[^"]+"/.test(html),path+' missing description')
      if(path.startsWith('/posts/')){
        assert.match(html,/<article>/,path+' no HTML editorial content')
        assert.match(html,/<h1>[^<]+<\/h1>/,path+' no HTML heading')
      }
      if(!publicPapers.some(p=>path==='/research/'+p.id+'/'))
        assert.doesNotMatch(html,/name="citation_(title|author|pdf_url)"/,path+' nonscholarly citation leak')
    }))
  }
  for(const p of publicPapers) {
    const path='/research/'+p.id+'/'
    const html=await htmlFor(path)
    assert.ok(research.includes('href="'+path+'"'),path+' not linked from research index')
    assert.ok(html.includes('name="citation_title" content="'+escape(p.metadata.title)+'"'))
    for(const a of p.metadata.authors) assert.ok(html.includes('name="citation_author" content="'+escape(a.name)+'"'))
    assert.ok(/name="citation_publication_date" content="\d{4}(?:\/\d{1,2}\/\d{1,2})?"/.test(html))
    assert.ok(html.includes('name="citation_pdf_url" content="'+canonical+path+'manuscript.pdf"'))
    const ld=JSON.parse(html.match(/<script type="application\/ld\+json">([^<]+)<\/script>/)?.[1]||'null')
    assert.equal(ld?.['@type'],'ScholarlyArticle')
    assert.equal(ld.headline,p.metadata.title)
    const snapshot=JSON.parse(await readFile(join(root,'public',path.slice(1),'abstract.json'),'utf8'))
    for(const para of snapshot.paragraphs) assert.ok(html.includes(escape(para)),path+' incomplete author abstract')
    const response=await get(path+'manuscript.pdf',/application\/pdf/i)
    const pdf=Buffer.from(await response.arrayBuffer())
    assert.ok(pdf.length<=5_000_000 && pdf.subarray(0,5).toString()==='%PDF-')
    assert.equal(createHash('sha256').update(pdf).digest('hex'),manifest[p.id].sha256,path+' unexpected PDF bytes')
    const alias=await request(path.slice(0,-1))
    assert.ok([301,308].includes(alias.status),path+' noncanonical URL not permanently redirected: '+alias.status)
    assert.equal(new URL(alias.headers.get('location'),origin).pathname,path)
    console.log('SCHOLAR_EDGE_PASS',p.id, pdf.length,'bytes',manifest[p.id].pages,'pages')
  }
  for(const p of drafts){
    const path='/research/'+p.id+'/'
    const r=await request(path);assert.equal(r.status,200)
    const html=await r.text()
    assert.match(html,/<meta name="robots" content="noindex, follow"/)
    assert.doesNotMatch(html,/name="citation_(title|author|pdf_url)"/)
    assert.ok(!paths.includes(path))
    assert.equal((await request(path+'manuscript.pdf')).status,404,'Unverified draft PDF must not be advertised as a publication')
  }
  const archivedDraft=await request('/research/thca-limonene-cosmo-rs/manuscript-draft.pdf')
  assert.equal(archivedDraft.status,200)
  assert.match(archivedDraft.headers.get('x-robots-tag')||'',/noindex/i,'Archived draft PDF is independently indexable')
  for(const path of ['/research/seo-missing-manuscript/','/posts/seo-missing-article/','/quotes/seo-missing-quote/','/research/seo-missing-manuscript/manuscript.pdf']){
    assert.equal((await request(path)).status,404,'Soft 404: '+path)
  }
  console.log('SEO_EDGE_PASS',JSON.stringify({origin,canonicalRoutes:paths.length,uniqueTitles:titles.size,publicPapers:publicPapers.length,drafts:drafts.length,posts:entries.length,permanentAliases:paths.length*2-1,real404s:4}))
} finally {
  if(server?.pid){
    // Wrangler spawns workerd; retire the child tree, not just the CLI.
    if(process.platform==='win32') spawnSync('taskkill',['/PID',String(server.pid),'/T','/F'],{stdio:'ignore'})
    else {try{process.kill(-server.pid,'SIGTERM')}catch(e){if(e.code!=='ESRCH')throw e}}
    server.stdout.destroy()
    server.stderr.destroy()
    server.unref()
  }
}

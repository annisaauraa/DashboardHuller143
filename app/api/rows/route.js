import {NextResponse} from 'next/server'
import {randomUUID} from 'crypto'
import {SEED} from '../../../lib/seed'
export const dynamic='force-dynamic'
// Penyimpanan bersama: Upstash Redis (Vercel Storage). Variabel env diisi otomatis oleh Vercel.
const URL_=process.env.KV_REST_API_URL||process.env.UPSTASH_REDIS_REST_URL
const TOKEN=process.env.KV_REST_API_TOKEN||process.env.UPSTASH_REDIS_REST_TOKEN
const KEY='huller:rows',LOG='huller:log'
async function cmd(c){
 const r=await fetch(URL_,{method:'POST',headers:{Authorization:'Bearer '+TOKEN},body:JSON.stringify(c),cache:'no-store'})
 const j=await r.json();if(j.error)throw new Error(j.error);return j.result}
const off=()=>NextResponse.json({mode:'local'},{status:501})
const fail=e=>NextResponse.json({error:e.message||String(e)},{status:500})
const log=(action,data)=>cmd(['LPUSH',LOG,JSON.stringify({at:new Date().toISOString(),action,data})])

export async function GET(){
 if(!URL_)return off()
 try{
  const flat=await cmd(['HGETALL',KEY])
  if(!flat||!flat.length){   // pertama kali: impor 85 data awal dari Excel
   const rows=SEED.map(r=>({...r,id:randomUUID()}))
   await cmd(['HSET',KEY,...rows.flatMap(r=>[r.id,JSON.stringify(r)])])
   return NextResponse.json({rows})}
  const rows=[];for(let i=1;i<flat.length;i+=2)rows.push(JSON.parse(flat[i]))
  rows.sort((a,b)=>(a.no||0)-(b.no||0))
  return NextResponse.json({rows})
 }catch(e){return fail(e)}}

export async function POST(req){
 if(!URL_)return off()
 try{
  const {row}=await req.json();const r={...row,id:row.id||randomUUID()}
  await cmd(['HSET',KEY,r.id,JSON.stringify(r)]);await log(row.id?'update':'insert',r)
  return NextResponse.json({row:r})
 }catch(e){return fail(e)}}

export async function DELETE(req){
 if(!URL_)return off()
 try{
  const id=new URL(req.url).searchParams.get('id')
  await cmd(['HDEL',KEY,id]);await log('delete',{id})
  return NextResponse.json({ok:true})
 }catch(e){return fail(e)}}

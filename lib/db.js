import {SEED} from './seed'
const LS='huller_area_jember_v1',H={'Content-Type':'application/json'}
const lsGet=()=>{try{return JSON.parse(localStorage.getItem(LS))}catch{return null}}
const lsSet=a=>localStorage.setItem(LS,JSON.stringify(a))
const uid=()=>crypto.randomUUID()
let mode='local'   // 'cloud' = tersimpan di server (semua perangkat), 'local' = hanya browser ini

export async function loadAll(){
 const r=await fetch('/api/rows',{cache:'no-store'})
 if(r.status===501){
  mode='local';let d=lsGet()
  if(!d||!d.length){d=SEED.map(x=>({...x,id:uid()}));lsSet(d)}
  return {rows:d,mode}}
 const j=await r.json();if(!r.ok)throw new Error(j.error||'Gagal memuat data')
 mode='cloud';return {rows:j.rows,mode}}

export async function saveRow(r){
 if(mode==='cloud'){
  const res=await fetch('/api/rows',{method:'POST',headers:H,body:JSON.stringify({row:r})})
  const j=await res.json();if(!res.ok)throw new Error(j.error);return j.row}
 const d=lsGet()||[],s={...r,id:r.id||uid()}
 lsSet(r.id?d.map(x=>x.id===s.id?s:x):[...d,s]);return s}

export async function removeRow(r){
 if(mode==='cloud'){
  const res=await fetch('/api/rows?id='+encodeURIComponent(r.id),{method:'DELETE'})
  if(!res.ok)throw new Error((await res.json()).error);return}
 lsSet((lsGet()||[]).filter(x=>x.id!==r.id))}

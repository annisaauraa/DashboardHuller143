'use client'
import {useEffect,useMemo,useState} from 'react'
import {PieChart,Pie,Cell,BarChart,Bar,XAxis,YAxis,Tooltip,Legend,ResponsiveContainer,CartesianGrid} from 'recharts'
import {loadAll,saveRow,removeRow} from '../lib/db'
import {LEADING,PRODUK,PROGRESS,TARGET_CABANG,pot,ach,agg,rp,full,validate,currentShare} from '../lib/calc'
import {BRANCH_MASTER} from '../lib/branches'

const NAVY='#003D79',GOLD='#FFB700'
const SEG=['#003D79','#0A7BD6','#FFB700','#1B2433','#4FA3E0','#E09F00','#6B7A90']
const PIPE={'Belum Dihubungi':'#94A3B8','Follow Up':'#0A7BD6','Tidak tertarik':'#D92D20','Berhasil akuisisi turunan':GOLD,'Berhasil uplift':'#0E8A4F','Belum diisi':'#CBD5E1'}
const today=()=>new Date().toISOString().slice(0,10)

function Kpi({l,v,s,g}){return <div className={'card kpi '+(g?'g':'')}><div className="lbl">{l}</div><div className="val">{v}</div>{s&&<div className="sub">{s}</div>}</div>}

function Summary({a,extra}){
 return <>
  <div className="grid kpis">
   <Kpi l="Jumlah Huller" v={a.n} s={a.ok+' huller berhasil dikembangkan'}/>
   <Kpi l="Total Wallet Size" v={rp(a.ws)} s="Seluruh bank" g/>
   <Kpi l="Wallet Share Bank Mandiri (Terkini)" v={rp(a.sh)} s={(a.ws?a.sh/a.ws*100:0).toFixed(1)+'% dari Wallet Size'}/>
   <Kpi l="Potensi Uplift Tersisa" v={rp(a.pot)} s="Wallet Size − Wallet Share Terkini" g/>
   <Kpi l="Rekening Baru" v={a.rek.toLocaleString('id-ID')}/>
   {extra}
  </div></>}

function WalletPie({a,title}){
 const data=[{name:'Wallet Share Bank Mandiri (termasuk uplift)',value:a.sh},{name:'Potensi Uplift tersisa',value:a.pot}]
 const pct=a.ws?a.sh/a.ws*100:0
 return <div className="card"><h3>{title}</h3>
  <div className="piewrap">
   <div className="chart" style={{flex:'1 1 260px'}}><ResponsiveContainer><PieChart>
    <Pie data={data} dataKey="value" innerRadius={62} outerRadius={100} startAngle={90} endAngle={-270}>{[NAVY,GOLD].map(c=><Cell key={c} fill={c}/>)}</Pie>
    <Tooltip formatter={v=>full(v)}/>
    <text x="50%" y="47%" textAnchor="middle" fontSize="12" fill="#5E6B80">Wallet Size</text>
    <text x="50%" y="56%" textAnchor="middle" fontSize="18" fontWeight="700" fill={NAVY}>{rp(a.ws)}</text>
   </PieChart></ResponsiveContainer></div>
   <div className="pieside">
    <div className="lbl">% Achievement</div>
    <div className="big" style={{color:NAVY}}>{a.ach.toFixed(2)}%</div>
    <div className="leg"><i style={{background:NAVY}}/><div><b>Wallet Share Bank Mandiri (terkini)</b><br/>{full(a.sh)} ({pct.toFixed(1)}%)</div></div>
    <div className="leg"><i style={{background:GOLD}}/><div><b>Potensi Uplift tersisa</b><br/>{full(a.pot)} ({(100-pct).toFixed(1)}%)</div></div>
    <div className="sub">Wallet Size (seluruh bank): {full(a.ws)}</div><div className="sub" style={{marginTop:8}}>Rumus % Achievement = Wallet Share terkini ÷ Wallet Size × 100%.</div>
   </div>
  </div></div>}

function Dashboard({rows,branches}){
 const a=useMemo(()=>agg(rows),[rows])
 const perCab=[...branches].filter(b=>b.rows.length).sort((x,y)=>y.a.pot-x.a.pot).slice(0,10).map(b=>({name:b.kode,'% Ach':+b.a.ach.toFixed(2)}))
 const seg=LEADING.map(l=>({name:l,rekening:rows.filter(r=>r.leading===l).reduce((s,r)=>s+(+r.rekening||0),0)}))
 const pipe=[...PROGRESS,'Belum diisi'].map(p=>({name:p,n:rows.filter(r=>(r.progress||'Belum diisi')===p).length})).filter(x=>x.n>0||x.name!=='Belum diisi')
 const noWs=rows.filter(r=>!(+r.wallet_share)&&!(+r.uplift_balance)).length
 return <>
  <div className="grid two"><WalletPie a={a} title="Wallet Composition — Area Jember"/></div>
  <Summary a={a} extra={<Kpi g l="Cabang Ikut Ekosistem Huller" v={branches.filter(b=>b.rows.length>0).length+' / '+TARGET_CABANG} s={'berdasarkan '+branches.length+' kode cabang unik di data'}/>}/>
  <div className="warn">Baru <b>{branches.filter(b=>b.rows.length>0).length} dari {TARGET_CABANG} cabang</b> yang memiliki data Huller, sehingga angka Area belum mewakili seluruh potensi 43 cabang.{noWs>0&&<> Sebanyak {noWs} dari {rows.length} Huller belum memiliki Wallet Share awal maupun Uplift Balance, sehingga potensi perlu divalidasi PIC cabang.</>}</div>
  <div className="grid two">
   <div className="card"><h3>% Achievement per Cabang — 10 Cabang Potensi Terbesar</h3>
    <div className="chart"><ResponsiveContainer><BarChart data={perCab}><CartesianGrid strokeDasharray="3 3" vertical={false}/><XAxis dataKey="name" fontSize={11}/><YAxis fontSize={11} unit="%"/>
     <Tooltip formatter={v=>v+'%'}/><Bar dataKey="% Ach" fill={GOLD} radius={[4,4,0,0]}/></BarChart></ResponsiveContainer></div></div>
   <div className="card"><h3>Pembukaan Rekening per Segmen Leading</h3>
    <div className="chart"><ResponsiveContainer><BarChart data={seg}><CartesianGrid strokeDasharray="3 3" vertical={false}/><XAxis dataKey="name" fontSize={11}/><YAxis allowDecimals={false} fontSize={11}/><Tooltip/>
     <Bar dataKey="rekening" name="Rekening baru" radius={[4,4,0,0]}>{seg.map((_,i)=><Cell key={i} fill={SEG[i%SEG.length]}/>)}</Bar></BarChart></ResponsiveContainer></div>
    {a.rek===0&&<p className="sub">Belum ada pembukaan rekening yang diinput.</p>}</div>
   <div className="card"><h3>Pipeline Status Huller</h3>
    <div className="chart"><ResponsiveContainer><BarChart data={pipe} layout="vertical" margin={{left:30}}><CartesianGrid strokeDasharray="3 3" horizontal={false}/><XAxis type="number" allowDecimals={false} fontSize={11}/><YAxis type="category" dataKey="name" width={150} fontSize={11}/><Tooltip/>
     <Bar dataKey="n" name="Jumlah huller" radius={[0,4,4,0]}>{pipe.map(p=><Cell key={p.name} fill={PIPE[p.name]}/>)}</Bar></BarChart></ResponsiveContainer></div></div>
  </div></>}


function Branch({rows,branches,kode,setKode}){
 const sel=kode||branches[0]?.kode||''
 const b=branches.find(x=>x.kode===sel)
 return <>
  <div className="card" style={{marginBottom:16}}>
   <div className="tools" style={{marginBottom:0}}>
    <label className="lbl">Kode Cabang</label>
    <input list="kodes" placeholder="Ketik kode cabang, mis. 14308" value={kode} onChange={e=>setKode(e.target.value.trim())} style={{width:260}}/>
    <datalist id="kodes">{branches.map(x=><option key={x.kode} value={x.kode}>{x.nama}</option>)}</datalist>
    {b?<b style={{color:NAVY}}>{b.kode} — {b.nama} ({b.lokasi})</b>:<span className="muted">{kode?'Kode cabang belum memiliki data Huller.':'Menampilkan cabang dengan potensi terbesar.'}</span>}
   </div></div>
  {b&&<><div style={{marginBottom:16}}><WalletPie a={b.a} title={'Wallet Composition — Cabang '+b.kode+' '+b.nama}/></div>
   <Summary a={b.a}/>
   <div className="card"><h3>Rincian Huller — Cabang {b.kode}</h3><div className="tw"><table><thead><tr>{['Nama Huller','Status','CIF','Wallet Size','Wallet Share Awal','Uplift Balance','Wallet Share Terkini','Potensi Uplift Tersisa','Leading','Produk','Status Progress','Rek. Baru','% Achievement','PIC','Notes'].map(h=><th key={h}>{h}</th>)}</tr></thead>
    <tbody>{b.rows.map(r=><tr key={r.id}><td>{r.nama}</td><td>{r.status}</td><td>{r.cif||'-'}</td><td>{full(r.wallet_size)}</td><td>{full(r.wallet_share)}</td><td>{full(r.uplift_balance)}</td><td>{full(currentShare(r))}</td><td>{full(pot(r))}</td><td>{r.leading||'-'}</td><td>{r.produk||'-'}</td><td>{r.progress||'-'}</td><td>{r.rekening||0}</td><td><b>{ach(r).toFixed(2)}%</b></td><td>{r.pic||'-'}</td><td>{r.notes||''}</td></tr>)}</tbody></table></div>{b.rows.length===0&&<p className="sub">Belum ada data Huller pada cabang ini. Cabang tetap tersedia untuk input data baru.</p>}</div></>}
  <div className="card" style={{marginTop:16}}><h3>Daftar 43 Cabang Area Jember (klik untuk membuka)</h3><div className="tw"><table><thead><tr>{['Kode','Cabang','Huller','Wallet Size','Wallet Share Terkini','Potensi Uplift Tersisa','Uplift Balance','% Achievement'].map(h=><th key={h}>{h}</th>)}</tr></thead>
   <tbody>{branches.map(x=>{return <tr key={x.kode} className={'pick '+(x.kode===sel?'on':'')} onClick={()=>setKode(x.kode)}><td>{x.kode}</td><td>{x.nama}</td><td>{x.a.n}</td><td>{rp(x.a.ws)}</td><td>{rp(x.a.sh)}</td><td>{rp(x.a.pot)}</td><td>{rp(x.a.up)}</td><td><b>{x.a.ach.toFixed(2)}%</b></td></tr>})}</tbody></table></div></div>
 </>}

const COLS=[['kode_cabang','Kode','num'],['nama_cabang','Cabang','text'],['status','Status','sel',['BMRI','NON BMRI']],['cif','CIF','text'],['nama','Nama Pebisnis Huller','text'],['wallet_size','Wallet Size (Rp)','money'],['wallet_share','Wallet Share Awal (Rp)','money'],['_pot','Potensi Uplift Tersisa','calc'],['pic','PIC Cabang','text'],['tgl_update','Update Terakhir','ro'],['leading','Akuisisi Leading','sel',LEADING],['produk','Jenis Produk','sel',PRODUK],['progress','Status Progress','sel',PROGRESS],['rekening','Rek. Baru','num'],['uplift_balance','Uplift Balance (Rp)','money'],['_ach','% Achievement','calc'],['notes','Notes','text']]

function TCell({r,c,onSave}){
 const [k,,type,opts]=c,v=r[k]
 if(k==='_pot')return <td>{full(pot(r))}</td>
 if(k==='_ach')return <td>{ach(r).toFixed(2)}%</td>
 if(type==='ro')return <td>{v||'-'}</td>
 if(type==='sel')return <td><select value={v||''} onChange={e=>onSave(r,{[k]:e.target.value||null})}><option value="">-</option>{opts.map(o=><option key={o}>{o}</option>)}</select></td>
 const money=type==='money',numeric=money||type==='num'
 const shown=v==null?'':money?Number(v).toLocaleString('id-ID'):v
 return <td className={k==='nama'?'nm':''}><input className={money?'r':''} key={String(v)} defaultValue={shown} onBlur={async e=>{
  let nv=e.target.value.trim()
  if(numeric){nv=nv.replace(/\D/g,'');nv=nv===''?(money||k==='rekening'?0:null):+nv;if(k==='kode_cabang'&&nv!=null)nv=String(nv)}else nv=nv||null
  if(String(nv??'')===String(v??''))return
  const err=await onSave(r,{[k]:nv});if(err)e.target.value=shown}}/></td>}

const BLANK={kode_cabang:'',nama_cabang:'',lokasi:'',status:'BMRI',cif:'',nama:'',wallet_size:'',wallet_share:'',pic:'',leading:'',produk:'',progress:'',rekening:'',uplift_balance:'',notes:''}
const num=s=>+String(s??'').replace(/\D/g,'')||0

function Form({edit,rows,branchMap,onSave,onDone}){
 const init=edit?{...edit}:{...BLANK}
 const [f,setF]=useState(init)
 useEffect(()=>setF(edit?{...edit}:{...BLANK}),[edit])
 const set=(k,v)=>setF(p=>{const n={...p,[k]:v};if(k==='kode_cabang'){const bm=BRANCH_MASTER.find(b=>b.kode===v);if(bm){n.nama_cabang=bm.nama;n.lokasi=n.lokasi||''}}return n})
 const money=k=><input inputMode="numeric" value={f[k]===''||f[k]==null?'':Number(num(f[k])).toLocaleString('id-ID')} onChange={e=>set(k,e.target.value.replace(/\D/g,''))}/>
 const sel=(k,o)=><select value={f[k]||''} onChange={e=>set(k,e.target.value||null)}><option value="">- pilih -</option>{o.map(x=><option key={x}>{x}</option>)}</select>
 const p={wallet_size:num(f.wallet_size),wallet_share:num(f.wallet_share),uplift_balance:num(f.uplift_balance)}
 const submit=async()=>{
  const row={...(edit||{no:Math.max(0,...rows.map(r=>r.no||0))+1}),...f,wallet_size:p.wallet_size,wallet_share:p.wallet_share,uplift_balance:p.uplift_balance,rekening:num(f.rekening),cif:f.cif||null,nama:(f.nama||'').trim(),kode_cabang:String(f.kode_cabang||'').trim()}
  const err=await onSave(edit||{},row);if(!err){alert('Data tersimpan.');onDone()}}
 return <div className="card"><h3>{edit?'Perbarui Huller: '+edit.nama:'Tambah Huller Baru'}</h3>
  <div className="form">
   <label>Kode Cabang *<select value={f.kode_cabang||''} onChange={e=>set('kode_cabang',e.target.value)}><option value="">- pilih cabang -</option>{BRANCH_MASTER.map(b=><option key={b.kode} value={b.kode}>{b.kode} — {b.nama}</option>)}</select></label>
   <label>Nama Cabang<input readOnly value={BRANCH_MASTER.find(b=>b.kode===f.kode_cabang)?.nama||f.nama_cabang||''}/></label>
   <label>Lokasi (Kab.)<input value={f.lokasi||''} onChange={e=>set('lokasi',e.target.value)}/></label>
   <label>Status<select value={f.status||''} onChange={e=>set('status',e.target.value)}><option>BMRI</option><option>NON BMRI</option></select></label>
   <label>CIF<input inputMode="numeric" value={f.cif||''} onChange={e=>set('cif',e.target.value.replace(/\D/g,''))}/></label>
   <label className="full">Nama Pebisnis Huller *<input value={f.nama} onChange={e=>set('nama',e.target.value)}/></label>
   <label>Wallet Size (Rp) *{money('wallet_size')}</label>
   <label>Wallet Share Awal Mandiri (Rp){money('wallet_share')}</label>
   <label>Potensi Uplift Tersisa (otomatis)<input readOnly value={full(Math.max(0,p.wallet_size-p.wallet_share-p.uplift_balance))}/></label>
   <label>Nama PIC Cabang<input value={f.pic||''} onChange={e=>set('pic',e.target.value)}/></label>
   <label>Akuisisi Segmen Leading{sel('leading',LEADING)}</label>
   <label>Jenis Produk{sel('produk',PRODUK)}</label>
   <label>Status Progress{sel('progress',PROGRESS)}</label>
   <label>Jumlah Rekening Baru<input inputMode="numeric" value={f.rekening??''} onChange={e=>set('rekening',e.target.value.replace(/\D/g,''))}/></label>
   <label>Uplift Balance (Rp){money('uplift_balance')}</label>
   <label>Wallet Share Terkini (otomatis)<input readOnly value={full(p.wallet_share+p.uplift_balance)}/></label>
   <label>% Achievement (otomatis)<input readOnly value={ach({...p}).toFixed(2)+'%'}/></label>
   <label className="full">Notes<input value={f.notes||''} onChange={e=>set('notes',e.target.value)}/></label>
  </div>
  <p className="sub">Wallet Share Awal adalah saldo yang sudah dikelola sebelum akuisisi tambahan. Uplift Balance diinput sebagai tambahan; aplikasi menjumlahkannya untuk memperoleh Wallet Share Terkini.</p><div className="tools" style={{marginTop:14}}><button className="btn gold" onClick={submit}>{edit?'Simpan Perubahan':'Simpan Huller'}</button>{edit&&<button className="btn ghost" onClick={onDone}>Batal</button>}</div>
 </div>}

function Input({rows,branches,branchMap,onSave,onDelete}){
 const [view,setView]=useState('tabel'),[q,setQ]=useState(''),[fk,setFk]=useState(''),[sk,setSk]=useState('no'),[dir,setDir]=useState(1),[edit,setEdit]=useState(null)
 const list=useMemo(()=>{
  const t=q.toLowerCase()
  const v=r=>sk==='_pot'?pot(r):sk==='_ach'?ach(r):r[sk]
  return rows.filter(r=>(!fk||r.kode_cabang===fk)&&(!t||[r.nama,r.nama_cabang,r.kode_cabang,r.cif,r.pic,r.progress].some(x=>String(x||'').toLowerCase().includes(t))))
   .sort((a,b)=>{const x=v(a),y=v(b);return (typeof x==='number'&&typeof y==='number'?x-y:String(x??'').localeCompare(String(y??''),'id',{numeric:true}))*dir})},[rows,q,fk,sk,dir])
 return <>
  <div className="tools"><div className="pill"><button className={view==='tabel'?'on':''} onClick={()=>setView('tabel')}>Tabel (seperti Excel)</button><button className={view==='form'?'on':''} onClick={()=>{setEdit(null);setView('form')}}>Form Input</button></div></div>
  {view==='form'?<Form edit={edit} rows={rows} branchMap={branchMap} onSave={onSave} onDone={()=>{setEdit(null);setView('tabel')}}/>:<>
   <div className="tools"><input placeholder="Cari nama / kode / CIF / PIC…" value={q} onChange={e=>setQ(e.target.value)} style={{width:260}}/>
    <select value={fk} onChange={e=>setFk(e.target.value)}><option value="">Semua cabang</option>{branches.map(b=><option key={b.kode} value={b.kode}>{b.kode} — {b.nama}</option>)}</select>
    <button className="btn gold" onClick={()=>{setEdit(null);setView('form')}}>+ Tambah Huller</button><span className="muted">{list.length} dari {rows.length} data • klik sel untuk mengubah, otomatis tersimpan</span></div>
   <div className="tw"><table><thead><tr>{COLS.map(c=><th key={c[0]} onClick={()=>{c[0]===sk?setDir(-dir):(setSk(c[0]),setDir(1))}}>{c[1]}{sk===c[0]?(dir>0?' ▲':' ▼'):''}</th>)}<th>Aksi</th></tr></thead>
    <tbody>{list.map(r=><tr key={r.id}>{COLS.map(c=><TCell key={c[0]} r={r} c={c} onSave={onSave}/>)}<td><button className="btn sm ghost" onClick={()=>{setEdit(r);setView('form')}}>Form</button> <button className="btn sm red" onClick={()=>onDelete(r)}>Hapus</button></td></tr>)}</tbody></table></div></>}
 </>}

export default function Page(){
 const [mode,setMode]=useState('local'),[rows,setRows]=useState([]),[ready,setReady]=useState(false),[err,setErr]=useState(''),[tab,setTab]=useState('dash'),[kode,setKode]=useState('')
 useEffect(()=>{loadAll().then(r=>{setRows(r.rows);setMode(r.mode);setReady(true)}).catch(e=>setErr(e.message||String(e)))},[])
 useEffect(()=>{const f=()=>{if(document.visibilityState==='visible'&&ready)loadAll().then(r=>setRows(r.rows)).catch(()=>{})};document.addEventListener('visibilitychange',f);return()=>document.removeEventListener('visibilitychange',f)},[ready])
 const branches=useMemo(()=>{
  const m={};for(const r of rows){const k=String(r.kode_cabang);(m[k]=m[k]||[]).push(r)}
  return BRANCH_MASTER.map(b=>{const br=m[b.kode]||[];return {...b,lokasi:br[0]?.lokasi||'',rows:br,a:agg(br)}})
 },[rows])
 const branchMap=useMemo(()=>Object.fromEntries(branches.map(b=>[b.kode,b])),[branches])
 async function onSave(r,patch){
  const nr={...r,...patch}
  if(patch.kode_cabang){const bm=BRANCH_MASTER.find(b=>b.kode===String(patch.kode_cabang));if(bm){nr.nama_cabang=bm.nama_cabang||bm.nama;nr.kode_cabang=bm.kode}}
  if(!nr.no)nr.no=Math.max(0,...rows.map(x=>x.no||0))+1
  const e=validate(nr);if(e){alert(e);return e}
  nr.tgl_update=today()
  try{const s=await saveRow(nr);setRows(rs=>nr.id?rs.map(x=>x.id===s.id?s:x):[...rs,s])}catch(ex){alert('Gagal menyimpan: '+(ex.message||ex));return 'err'}
  return ''}
 async function onDelete(r){
  if(!confirm('Hapus data huller "'+r.nama+'"?'))return
  try{await removeRow(r);setRows(rs=>rs.filter(x=>x.id!==r.id))}catch(ex){alert('Gagal menghapus: '+(ex.message||ex))}}
 const a=useMemo(()=>agg(rows),[rows])
 return <>
  <header className="top"><img src="/mandiri-logo.png" alt="Bank Mandiri"/><div className="sep"/><div><h1>DASHBOARD EKOSISTEM HULLER AREA JEMBER</h1></div></header>
  <div className="app-layout">
   <aside className="sidebar"><div className="side-label">MENU MONITORING</div>{[['dash','Area','◫'],['cab','Cabang','▦'],['inp','Input Data','＋']].map(([k,l,ic])=><button key={k} className={tab===k?'on':''} onClick={()=>setTab(k)}><span className="side-icon">{ic}</span><span>{l}</span></button>)}<div className="side-foot">AREA JEMBER<br/><small>HULLER ECOSYSTEM</small></div></aside>
   <main>
   {ready&&mode==='local'&&<div className="warn">⚠ <b>Mode lokal:</b> data hanya tersimpan di browser ini. Aktifkan Upstash Redis di Vercel Storage (lihat README) agar data tersimpan untuk semua perangkat.</div>}
   {err&&<div className="warn" style={{background:'#FDECEA',borderColor:'#D92D20'}}>Gagal memuat data: {err}</div>}
   {!ready&&!err?<p>Memuat data…</p>:ready&&<>
    {tab==='dash'&&<Dashboard rows={rows} branches={branches}/>}
    {tab==='cab'&&<Branch rows={rows} branches={branches} kode={kode} setKode={setKode}/>}
    {tab==='inp'&&<Input rows={rows} branches={branches} branchMap={branchMap} onSave={onSave} onDelete={onDelete}/>}</>}
   </main></div></>}

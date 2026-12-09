export const LEADING=['Payroll','Pebisnis','Prioritas','Individu','EDC','LVM','Kopra']
export const PRODUK=['Tabungan','Giro','Deposito','QRIS','EDC','Kopra','Payroll','Kredit/KSM','Lainnya']
export const PROGRESS=['Belum Dihubungi','Follow Up','Tidak tertarik','Berhasil akuisisi turunan','Berhasil uplift']
export const TARGET_CABANG=43

// Wallet Share terkini = Wallet Share awal + Uplift Balance.
export const currentShare=r=>(+r.wallet_share||0)+(+r.uplift_balance||0)
export const pot=r=>Math.max(0,(+r.wallet_size||0)-currentShare(r))
export const ach=r=>(+r.wallet_size||0)>0?currentShare(r)/(+r.wallet_size)*100:0
export const DONE=['Berhasil uplift','Berhasil akuisisi turunan']

// Agregasi nominal: achievement Area/Cabang = total Wallet Share terkini / total Wallet Size.
export function agg(rows){
 const a={n:rows.length,ws:0,sh:0,base:0,pot:0,up:0,rek:0,ok:0}
 for(const r of rows){
  a.ws+=+r.wallet_size||0
  a.base+=+r.wallet_share||0
  a.up+=+r.uplift_balance||0
  a.sh+=currentShare(r)
  a.pot+=pot(r)
  a.rek+=+r.rekening||0
  if(DONE.includes(r.progress))a.ok++
 }
 a.ach=a.ws>0?a.sh/a.ws*100:0
 return a
}
export const full=n=>'Rp '+(+n||0).toLocaleString('id-ID')
export const rp=n=>{n=+n||0;const a=Math.abs(n),f=(v,u)=>'Rp '+v.toLocaleString('id-ID',{maximumFractionDigits:2})+' '+u
 return a>=1e12?f(n/1e12,'T'):a>=1e9?f(n/1e9,'M'):a>=1e6?f(n/1e6,'jt'):full(n)}
export function validate(r){
 if(!r.nama||!String(r.nama).trim())return 'Nama Pebisnis Huller wajib diisi.'
 if(!/^\d{5}$/.test(String(r.kode_cabang||'')))return 'Kode Cabang harus 5 digit angka (contoh 14308).'
 if(!(+r.wallet_size>0))return 'Wallet Size wajib diisi dan lebih dari 0.'
 if(+r.wallet_share<0||+r.uplift_balance<0||+r.rekening<0)return 'Nilai tidak boleh negatif.'
 if((+r.wallet_share||0)+(+r.uplift_balance||0)>+r.wallet_size)return 'Wallet Share awal + Uplift Balance tidak boleh melebihi Wallet Size.'
 if(r.cif&&!/^\d+$/.test(String(r.cif)))return 'CIF hanya boleh angka.'
 return ''
}

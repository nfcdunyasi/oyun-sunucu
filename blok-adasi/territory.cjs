'use strict';

// Her kayıt dizini tek bir Dünya Fethi sunucusuna aittir.
const fs=require('node:fs');
const path=require('node:path');
const {createHash,randomUUID}=require('node:crypto');
const {businesses}=require('./client.js');

function encode(owners) {
  const data={version:1,owners};
  const checksum=createHash('sha256').update(JSON.stringify(data)).digest('hex');
  return JSON.stringify({...data,checksum});
}

function read(file,names) {
  let text;
  try {
    const stat=fs.statSync(file);
    if(!stat.isFile() || stat.size>8192)return null;
    text=fs.readFileSync(file,'utf8');
  } catch(e) {
    if(e.code==='ENOENT')return undefined;
    throw e;
  }
  let data;
  try {data=JSON.parse(text);} catch {return null;}
  const owners=data?.owners;
  if(!owners || typeof owners!=='object' || Array.isArray(owners))return null;
  for(const [name,team] of Object.entries(owners)) {
    if(!names.has(name) || typeof team!=='string' || !Object.hasOwn(businesses,team))return null;
  }
  // Eksik, değiştirilmiş veya başka sürüme ait bir kaydı kısmen uygulama.
  return encode(owners)===text?owners:null;
}

async function replace(file,text) {
  const temp=file+'.'+randomUUID()+'.tmp';
  const handle=await fs.promises.open(temp,'wx',0o600);
  try {
    try {
      await handle.writeFile(text);
      await handle.sync();
    } finally {await handle.close();}
    await fs.promises.rename(temp,file);
  } catch(e) {
    await fs.promises.unlink(temp).catch(()=>{});
    throw e;
  }
}

function openTerritory(directory,regions) {
  const primary=path.join(directory,'owners.json'),backup=path.join(directory,'owners.backup.json');
  const names=new Set(regions.map(r=>r.name));
  let owners,repair=false;
  try {
    const main=read(primary,names),copy=read(backup,names);
    if(!main && !copy && (main===null || copy===null))throw new Error('invalid');
    owners=main ?? copy ?? {};
    repair=JSON.stringify(main)!==JSON.stringify(copy);
  } catch {
    // İki kopya da kullanılamıyorsa boş bir haritayla üzerlerine yazma.
    console.warn('[Dünya Fethi] Bölge kaydı okunamadı. Kayıtlar korunuyor, fetihler geçici.');
    return {status:()=>'error',capture(){},flush(){}};
  }
  for(const r of regions)r.owner=owners[r.name] || '';

  let saved=Object.keys(owners).length>0,dirty=repair,saving=false,retryAt=0;
  async function write(now) {
    try {
      await fs.promises.mkdir(directory,{recursive:true,mode:0o700});
      // Son oyuncu bu sırada ayrılsa bile bekleyen fetihleri tamamla.
      do {
        dirty=false;
        const text=encode(owners);
        await replace(primary,text);
        await replace(backup,text);
      } while(dirty);
      saved=true;
      retryAt=0;
    } catch {
      if(!retryAt)console.warn('[Dünya Fethi] Bölge kaydı yazılamadı. Yeniden denenecek.');
      retryAt=now+5000;
      dirty=true;
    } finally {saving=false;}
  }
  function flush(now) {
    // Bir adımda değişen tüm kaleler tek kayda girer. Disk beklerken
    // oyun devam eder, yeni fetihler eski yazının önüne geçmez.
    if(!dirty || saving || now<retryAt)return;
    saving=true;
    void write(now);
  }
  return {
    capture(name,team) {
      // Serbest bağlantı metnini kaydetme. İşletme kodu yalnızca takım seçer.
      if(!Object.hasOwn(businesses,team))return;
      owners[name]=team;
      dirty=true;
    },
    flush,
    status(team) {
      if(!Object.hasOwn(businesses,team))return 'session';
      if(retryAt)return 'error';
      if(dirty || saving)return 'saving';
      return saved?'saved':'ready';
    }
  };
}

module.exports={openTerritory};

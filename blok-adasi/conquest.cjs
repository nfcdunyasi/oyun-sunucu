'use strict';

// Bir sunucu sürecindeki bütün Blok Adası odaları aynı cepheyi paylaşır.
// Eşit aralıklı silindirik izdüşüm. 180°B–180°D, 85°K–75°G.
const {FrontierField,FIELD_W:width,FIELD_D:depth,PACE,KITS,RANKS}=require('./client.js');
const sites=[
  ['Anadolu',33,39],['Avrupa',8,49],['Kuzey',20,65],['İberya',-5,39],
  ['Atlas',-6,26],['Nil',30,24],['Kongo',21,-3],['Güney Afrika',25,-27],
  ['Arabistan',47,23],['Hindistan',78,21],['Orta Asya',68,46],['Sibirya',105,63],
  ['Çin',111,35],['Japonya',139,36],['Hindiçin',102,15],['Borneo',114,0],
  ['Avustralya',134,-25],['Yeni Zelanda',172,-42],['Alaska',-151,65],
  ['Kanada',-101,55],['Batı Amerika',-115,39],['Doğu Amerika',-81,36],
  ['Meksika',-102,22],['Andlar',-75,-9],['Amazon',-54,-6],['Patagonya',-69,-46],
  ['Grönland',-44,72],['Brezilya',-47,-23]
];
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const round=x=>Math.round(x*100)/100;
const radius=3.25, captureMs=3000;
const DEMO=['fried-chiko','chicken-rice-crush'];

// Yalnız basılan ve gövdenin önündeki sütunları örnekle. Önbellek
// oyuncu sayısından ve dünyanın yüzölçümünden bağımsız boyutta kalır.
function groundAt(regions) {
  const field=new FrontierField(regions),cache=new Map();
  return (x,z)=>{
    const key=z*width+x;
    if(cache.has(key))return cache.get(key);
    const c=field.sample(x,z);
    const tile={y:c.tree?Infinity:c.y,water:c.water};
    if(cache.size>=4096)cache.delete(cache.keys().next().value);
    cache.set(key,tile);
    return tile;
  };
}

// Kılıç menzilindeki iki gövde arasında kesilen sütunları sırayla tara.
// Çizginin bir sütuna giriş ve çıkışından alçak olanı zeminin üstünde kalmalı.
function clearStrike(ground,a,b) {
  const dx=b.x-a.x,dz=b.z-a.z,dy=b.y-a.y;
  const sx=Math.sign(dx),sz=Math.sign(dz);
  let x=Math.floor(a.x),z=Math.floor(a.z),t=0;
  while(t<1) {
    const tx=dx?(x+(sx>0?1:0)-a.x)/dx:Infinity;
    const tz=dz?(z+(sz>0?1:0)-a.z)/dz:Infinity;
    const end=Math.min(tx,tz,1);
    if(ground(x,z).y>a.y+1.2+dy*(dy<0?end:t))return false;
    // Tam köşeden geçen kılıç, iki yan sütunu birden atlamasın.
    if(end<1 && Math.abs(tx-tz)<1e-9) {
      const height=a.y+1.2+dy*end;
      if(ground(x+sx,z).y>height || ground(x,z+sz).y>height)return false;
    }
    if(tx<=tz)x+=sx;
    if(tz<=tx)z+=sz;
    t=end;
  }
  return true;
}

const body=.2;
function advanceAxis(ground,along,across,delta,isX,ceiling) {
  if(!delta)return along;
  const next=Math.min((isX?width:depth)-body,Math.max(body,along+delta));
  const sign=Math.sign(delta),edge=Math.floor(next+sign*(body-1e-8));
  const current=Math.floor(along);
  if(edge===current)return next;
  const last=Math.floor(across+body-1e-8);
  for(let i=Math.floor(across-body+1e-8);i<=last;i++) {
    const h=isX?ground(edge,i):ground(i,edge);
    if(h.y>ceiling) {
      const limit=sign>0?edge-body:edge+1+body;
      return sign>0?Math.max(along,limit):Math.min(along,limit);
    }
  }
  return next;
}

const gravity=26, jumpSpeed=10.8, inputMs=420;
const speeds={[PACE.walk]:5.4,[PACE.run]:8.1,[PACE.swim]:4.5};
function pace(a,tile) {
  if(tile.water)return PACE.swim;
  return a.run && (a.dx || a.dz)?PACE.run:PACE.walk;
}

// İki oyuncu hareket etmeden önce aynı konumlar üzerinden yaklaşmayı ölç.
// Dur komutları ayrı adımlarda gelebilir. Çubuğu bırakanın son yönü
// yalnız diğer koşucunun yavaşlamasında kullanılır, hareket üretmez.
function limitRush(ground,humans,now) {
  const approachMs=1800,closeSpeed=1.2,windowSeconds=inputMs/1000;
  for(const a of humans) {
    const speed=a.run?Math.hypot(a.dx,a.dz):0;
    if(a.back || a.air || a.jump || a.pace===PACE.swim) {
      a.rush=null;
    } else if(!a.dx && !a.dz) {
      if(a.rush && now-a.rush.at>approachMs)a.rush=null;
    } else if(speed>.9) {
      a.rush??={};
      a.rush.x=a.dx/speed;
      a.rush.z=a.dz/speed;
      a.rush.at=now;
      a.rush.speed=speeds[PACE.run];
    } else a.rush=null;
  }
  for(let i=0;i<humans.length;i++) {
    const a=humans[i],u=a.rush;
    if(!u)continue;
    for(let j=i+1;j<humans.length;j++) {
      const b=humans[j],v=b.rush;
      if(!v || a.team===b.team || a.y!==b.y || u.x*v.x+u.z*v.z>-.9)continue;
      const x=b.x-a.x,z=b.z-a.z,gap=Math.hypot(x,z)-2*body;
      // Yalnız gövdeler aynı hat üzerindeyse. Yan geçiş ve geri çekilme serbest.
      if(gap>=2*speeds[PACE.run]*windowSeconds || x*u.x+z*u.z<=0 || x*v.x+z*v.z>=0 ||
        Math.abs(x*u.z-z*u.x)>=2*body || Math.abs(x*v.z-z*v.x)>=2*body ||
        !clearStrike(ground,a,b))continue;
      // Son girişin geçerlilik süresinde kapanabilecek boşluğu eşit paylaş.
      // Alt sınır, basılı tutan oyuncuların birbirini kilitlemesini önler.
      const limit=Math.max(closeSpeed,gap/(2*windowSeconds));
      u.speed=Math.min(u.speed,limit);
      v.speed=Math.min(v.speed,limit);
    }
  }
}
function move(ground,a,ms) {
  // Tek zaman adımında iki blok birden tırmanma. Havadayken yalnız
  // ayak hizasının altındaki yüzeylere geçilebilir.
  const floor=()=>ground(Math.floor(a.x),Math.floor(a.z));
  // Havadayken kalkıştaki hız sınırını koru. Suda zıplayarak koşulamaz.
  if(!a.air) {
    const tile=floor();
    a.y=tile.y;
    a.pace=pace(a,tile);
  }
  if(a.jump && !a.air) {
    a.air=true;
    a.vy=jumpSpeed;
  }
  a.jump=false;
  if(!ms || (!a.air && !a.dx && !a.dz))return;
  const count=Math.ceil(ms*60/1000),dt=ms/1000/count;
  for(let i=0;i<count;i++) {
    const speed=a.pace===PACE.run && a.rush?a.rush.speed:speeds[a.pace];
    const stride=(a.bot?2.35:speed)*dt;
    if(a.air) {
      a.y+=a.vy*dt-.5*gravity*dt*dt;
      a.vy-=gravity*dt;
    }
    const ceiling=a.air?Math.max(a.y,floor().y):a.y+1;
    a.x=advanceAxis(ground,a.x,a.z,a.dx*stride,true,ceiling);
    a.z=advanceAxis(ground,a.z,a.x,a.dz*stride,false,ceiling);
    const tile=floor();
    if(!a.air && a.y-tile.y>1)a.air=true;
    if(!a.air || a.y<=tile.y) {
      a.y=tile.y;
      a.pace=pace(a,tile);
      a.vy=0;
      a.air=false;
    }
  }
}

function createWorld(clock=Date.now,directory) {
  const regions=sites.map(([name,lon,lat])=>({
    name,x:Math.floor((lon+180)*width/360)+.5,z:Math.floor((85-lat)*depth/160)+.5,
    owner:'',claim:'',progress:0,contested:false,occupants:[]
  }));
  // Sahipliği ilk oyuncunun doğacağı kale seçilmeden önce yükle.
  const territory=directory && require('./territory.cjs').openTerritory(directory,regions);
  const ground=groundAt(regions);
  const actors=new Set();
  let serial=0,last=0,timer=null,nextSend=0;
  let lastState='',lastSent=0,broadcast=null;
  function spawnSite(a) {
    if(a.bot)return a.home;
    const owned=regions.find(r=>r.owner===a.team);
    if(owned)return owned;
    const start=regions[0];
    if(!start.owner)return start;

    // Üç savunmacı tek savuruşta 100 canı tüketebilir. Toprağı olmayan
    // oyuncu avluda yalnız kalacaksa en yakın güvenli tarafsız kaleyi bul.
    let defenders=0;
    for(const p of actors) {
      if(p===a || p.back || p.bot)continue;
      const d=distance(p,start);
      if(p.team===a.team && d<9)return start;
      if(p.team===start.owner && d<=radius)defenders++;
    }
    if(defenders<3)return start;
    let best=null;
    for(const r of regions) {
      if(r.owner || (best && distance(start,r)>=distance(start,best)))continue;
      let safe=true;
      for(const p of actors) {
        if(!p.back && p.team!==a.team && distance(p,r)<9){safe=false;break;}
      }
      if(safe)best=r;
    }
    return best||start;
  }
  function spawn(a,now) {
    const home=spawnSite(a);
    // Herkes bayraktan aynı uzaklıkta başlar. Kalabalıkta en boş yönü seç.
    let angle=a.bot?1.5:(a.id%2?0:Math.PI),gap=-1;
    const nearby=[...actors].filter(b=>b!==a && !b.back && distance(b,home)<9);
    if(!a.bot && nearby.length) {
      for(let i=0;i<32;i++) {
        const r=i*Math.PI/16;
        const point={x:home.x+Math.sin(r)*4.3,z:home.z+Math.cos(r)*4.3};
        const space=Math.min(...nearby.map(b=>distance(b,point)));
        if(space>gap+.001){angle=r;gap=space;}
      }
    }
    Object.assign(a,{x:home.x+Math.sin(angle)*4.3,z:home.z+Math.cos(angle)*4.3,
      yaw:angle+Math.PI,hp:100,dx:0,dz:0,attack:false,back:0,hit:0,
      vy:0,air:false,jump:false,jumpHeld:false,run:false,pace:PACE.walk,
      guardHeld:false,guard:false,impact:null,rush:null,tapUntil:0,
      born:now,swing:0,protectedUntil:now+(a.bot?0:1400),inputAt:now});
    a.y=ground(Math.floor(a.x),Math.floor(a.z)).y;
  }
  function add(team,avatar,notify,home=null,kit=0) {
    const a={team,id:++serial,avatar,notify,home,bot:!!home,kills:0,kit,merit:0};
    spawn(a,clock());
    actors.add(a);
    return a;
  }
  function join(source,choice,avatar,notify,kit) {
    if(actors.size>=32)return null;
    const team=source && source!=='direkt'?source:DEMO[choice===1?1:0];
    const a=add(team,avatar,notify,null,kit===1?1:0);
    if(!timer) {
      last=clock();
      timer=setInterval(tick,50);
      timer.unref();
    }
    return a;
  }
  function leave(a) {
    actors.delete(a);
    if(![...actors].some(p=>!p.bot)) {
      clearInterval(timer);
      timer=null;
      lastState='';
      nextSend=0;
      actors.clear();
      for(const r of regions){r.claim='';r.progress=0;r.contested=false;r.occupants.length=0;}
    } else {
      // Kopma ile bir sonraki 50 ms adımı arasında gönderilen durum da güncel olsun.
      for(const r of regions)if(r.occupants.includes(a))occupy(r,0);
    }
  }
  function input(a,p) {
    if(!actors.has(a) || a.id!==p.ticket || a.back || ![p.x,p.z,p.yaw].every(Number.isFinite))return;
    const norm=Math.max(1,Math.hypot(p.x,p.z));
    a.dx=p.x/norm;
    a.dz=p.z/norm;
    a.yaw=p.yaw%(Math.PI*2);
    a.guardHeld=p.guard===true;
    a.inputAt=clock();
    // Mobil ağ basma ve bırakmayı aynı adımda iletebilir. Yalnız ilk
    // basışı bir fizik adımı sakla. Kalkan ve güncel bakış yönü öncelikli.
    if(a.guardHeld)a.tapUntil=0;
    else if(!a.attack && p.attack===true)a.tapUntil=a.inputAt+inputMs;
    a.attack=!a.guardHeld && p.attack===true;
    a.run=!a.guardHeld && p.run===true;
    if(p.jump===true && !a.jumpHeld && !a.air)a.jump=true;
    a.jumpHeld=p.jump===true;
  }
  function award(a) {
    if(!a.bot && a.merit<RANKS[RANKS.length-1].min)a.merit++;
  }
  function startSwing(a,now) {
    const requested=a.attack || (a.tapUntil>0 && now<=a.tapUntil);
    a.tapUntil=0;
    if(a.back || !requested || (a.swing && now-a.swing<(a.bot?1150:KITS[a.kit].interval)))return false;
    a.swing=now;
    a.impact=null;
    a.protectedUntil=0;
    return true;
  }
  function aim(a,now) {
    let target=null,range=a.bot?2.2:2.85;
    for(const b of actors) {
      if(b.team===a.team || b.back || now<b.protectedUntil)continue;
      const d=Math.hypot(b.x-a.x,b.z-a.z,b.y-a.y);
      const dot=(b.x-a.x)*Math.sin(a.yaw)+(b.z-a.z)*Math.cos(a.yaw);
      // Ondalık koordinat farkında tam menzildeki darbe kaybolmasın.
      if(d<=range+1e-9 && dot>=d*.28 && clearStrike(ground,a,b)){range=d;target=b;}
    }
    return target;
  }
  function strike(a,target,now) {
    if(!target || target.back)return;
    // Kalkan yalnız öndeki 120 dereceyi kapatır. Hasarı iki tarayıcıya
    // aynı vuruşla birlikte, can göstergesindeki gerçek düşüş olarak gönder.
    const dx=a.x-target.x,dz=a.z-target.z;
    const facing=dx*Math.sin(target.yaw)+dz*Math.cos(target.yaw);
    const blocked=target.guard && facing>0 && facing+1e-9>=Math.hypot(dx,dz)*.5;
    const before=Math.ceil(target.hp);
    const kit=KITS[a.kit];
    // Kalkana gelen darbeden bir de gövde zırhı düşülmez.
    const damage=blocked?(a.bot?5:kit.guarded):(a.bot?15:kit.damage)-KITS[target.kit].armor;
    target.hp=Math.max(0,target.hp-damage);
    a.impact=[target.id,before-Math.ceil(target.hp),+blocked];
    target.hit=now;
    if(!target.hp) {
      target.guard=false;
      a.kills++;
      award(a);
      target.back=now+(target.bot?14000:3400);
    }
  }
  function occupy(r,dt) {
    let team='',claimantPresent=false;
    r.contested=false;
    r.occupants.length=0;
    for(const a of actors) {
      if(a.back || distance(a,r)>radius)continue;
      r.occupants.push(a);
      if(a.team===r.claim)claimantPresent=true;
      if(team && team!==a.team)r.contested=true;
      team=a.team;
    }
    // Çekişme ilerlemeyi yalnızca saldıran takımdan biri hâlâ buradaysa dondurur.
    if(r.contested) {
      if(!claimantPresent){r.claim='';r.progress=0;}
      return;
    }
    if(!team || team===r.owner || team==='@guard') {
      r.claim='';r.progress=0;
      return;
    }
    if(r.claim!==team) { r.claim=team; r.progress=0; }
    r.progress+=dt;
    if(r.progress>=captureMs) {
      r.owner=team;r.progress=0;r.claim='';
      territory?.capture(r.name,team);
      for(const a of r.occupants)award(a);
    }
  }
  function tick() {
    const now=clock(),dt=Math.max(0,Math.min(now-last,150));
    last=now;
    const humans=[...actors].filter(p=>!p.bot);
    // Tek bir takım kaldığında Anadolu’da bir muhafız görünür.
    // Muhafızlar toprak almaz, gerçek rakipler katılınca çekilir.
    if(new Set(humans.map(p=>p.team)).size===1) {
      if(actors.size===humans.length && now-humans[0].born>4500 && actors.size<32)
        add('@guard',3,null,regions[0]);
    } else for(const p of actors)if(p.bot)actors.delete(p);
    // Paket kesilince de çubuğu bırakmış gibi dur. Diğer oyuncu bir
    // anda tam hıza dönüp duran oyuncunun arkasına geçmesin.
    for(const a of humans)if(now-a.inputAt>inputMs) {
      a.dx=a.dz=0;
      a.attack=a.run=a.guardHeld=false;
    }
    limitRush(ground,humans,now);
    for(const a of actors) {
      if(a.back) { if(now>=a.back)spawn(a,now); continue; }
      if(a.bot) {
        const enemy=humans.filter(p=>!p.back).sort((p,q)=>distance(p,a)-distance(q,a))[0];
        const d=enemy?distance(a,enemy):Infinity;
        a.attack=d<2.1;
        if(enemy)a.yaw=Math.atan2(enemy.x-a.x,enemy.z-a.z);
        a.dx=d>1.5 && enemy?Math.sin(a.yaw):0;
        a.dz=d>1.5 && enemy?Math.cos(a.yaw):0;
      }
      // Hamle bitmeden kalkan açılmaz. Tüm savunmalar isabetten önce güncellenir.
      a.guard=a.guardHeld && (!a.swing || now-a.swing>=KITS[a.kit].recovery);
      move(ground,a,dt);
      if(a.pace===PACE.run && a.rush?.speed<=speeds[PACE.walk])a.pace=PACE.walk;
      if(!a.bot && a.hp<100 && now-a.hit>4500)a.hp=Math.min(100,a.hp+dt*.009);
    }
    // Aynı adımda savrulan iki silah da hedefini ölümden önce belirler.
    // Böylece eşzamanlı son vuruşu odaya giriş sırası engellemez.
    const swings=[];
    for(const a of actors)if(startSwing(a,now))swings.push(a);
    if(swings.length) {
      const targets=swings.map(a=>aim(a,now));
      swings.forEach((a,i)=>strike(a,targets[i],now));
    }
    for(const r of regions)occupy(r,dt);
    territory?.flush(now);
    if(now>=nextSend) {
      nextSend=now+100;
      // Yalnız ağdaki görünümü karşılaştır. Fizik ve kayıt 50 ms'de bir sürer.
      // Durağan kalkan da yavaş çizim sırasında dünya paketleriyle yenilenir.
      const frame=snapshot(now);
      const state=JSON.stringify([frame,humans.map(a=>[a.kills,territory?.status(a.team)])]);
      if(state===lastState && now-lastSent<500 && !humans.some(a=>a.guard))return;
      lastState=state;
      lastSent=now;
      broadcast=frame;
      try {
        for(const notify of new Set(humans.map(p=>p.notify)))notify();
      } finally {
        broadcast=null;
      }
    }
  }
  function view(me) {
    return {ticket:me.id,width,depth,radius,kills:me.kills,
      territory:territory?.status(me.team) ?? 'session',
      ...(broadcast || snapshot(clock()))};
  }
  function snapshot(now) {
    return {
      sites:regions.map(r=>{
        const site=[r.name,r.x,r.z,r.owner,r.claim,Math.round(r.progress*100/captureMs),+r.contested];
        // Yuvarlanmış konumlar çember sınırında iki farklı oyuncu sayısı vermesin.
        if(r.contested)site.push(r.occupants.map(a=>a.id));
        return site;
      }),
      units:Array.from(actors,a=>[a.id,a.team,a.avatar,round(a.x),round(a.z),round(a.yaw),Math.ceil(a.hp),
        Math.max(0,a.back-now),a.swing,a.hit,Number(a.bot),round(a.y),Number(a.air),a.pace,
        +a.guard,+(now<a.protectedUntil),a.impact,a.kit,a.merit])};
  }
  return {join,leave,input,view,tick};
}

// Yalıtılmış test dünyaları ve Maden Avı ortak kaydı açmaz.
let world;
module.exports={createWorld,get world(){
  return world??=createWorld(Date.now,process.env.BLOK_ADASI_FETIH_DIR || require('node:path').join(__dirname,'.fetih'));
}};

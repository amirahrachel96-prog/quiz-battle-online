const express=require('express');
const http=require('http');
const {Server}=require('socket.io');
const path=require('path');
const app=express(), server=http.createServer(app),io=new Server(server);
app.use(express.static(path.join(__dirname,'public')));
const rooms=new Map();
const base=[
['Malaysia','Apakah ibu negara Malaysia?',['Kuala Lumpur','Putrajaya','Johor Bahru','Ipoh'],0],
['Malaysia','Berapakah jalur pada bendera Malaysia?',['12','13','14','15'],2],
['Malaysia','Negeri manakah dikenali sebagai Negeri di Bawah Bayu?',['Perlis','Sabah','Sarawak','Kedah'],1],
['Malaysia','Apakah bunga kebangsaan Malaysia?',['Orkid','Bunga raya','Mawar','Melur'],1],
['Malaysia','Gunung tertinggi di Malaysia ialah?',['Tahan','Kinabalu','Jerai','Ledang'],1],
['Pengetahuan Am','Planet terbesar dalam sistem suria?',['Bumi','Marikh','Musytari','Zuhal'],2],
['Pengetahuan Am','Berapa hari dalam tahun lompat?',['364','365','366','367'],2],
['Pengetahuan Am','Simbol kimia bagi air?',['CO2','H2O','O2','NaCl'],1],
['Pengetahuan Am','Benua paling luas?',['Afrika','Eropah','Asia','Australia'],2],
['Pengetahuan Am','Apakah gas utama dalam atmosfera Bumi?',['Oksigen','Nitrogen','Helium','Hidrogen'],1],
['Makanan','Apakah bahan utama tempe?',['Kacang soya','Jagung','Beras','Gandum'],0],
['Makanan','Sushi berasal dari negara mana?',['Korea','Jepun','Thailand','China'],1],
['Makanan','Apakah bahan utama guacamole?',['Timun','Avokado','Tomato','Mangga'],1],
['Makanan','Apakah nama pasta berbentuk tiub?',['Spaghetti','Penne','Fettuccine','Lasagna'],1],
['Makanan','Apakah rempah yang memberi warna kuning pada kari?',['Lada hitam','Kayu manis','Kunyit','Bunga lawang'],2],
['Sejarah','Pada tahun berapa Persekutuan Tanah Melayu merdeka?',['1945','1957','1963','1970'],1],
['Sejarah','Siapakah Perdana Menteri Malaysia pertama?',['Tun Abdul Razak','Tunku Abdul Rahman','Tun Hussein Onn','Tun Dr Mahathir'],1],
['Sejarah','Tamadun Mesir purba terkenal dengan binaan apa?',['Colosseum','Piramid','Taj Mahal','Angkor Wat'],1],
['Sejarah','Tembok Besar terletak di negara mana?',['India','China','Mongolia','Jepun'],1],
['Sejarah','Apakah nama kapal terkenal yang tenggelam pada 1912?',['Titanic','Mayflower','Victoria','Endeavour'],0],
['Sukan','Berapa pemain satu pasukan bola sepak di padang?',['9','10','11','12'],2],
['Sukan','Sukan badminton menggunakan apa?',['Bola','Bulu tangkis','Cakera','Kayu pemukul'],1],
['Sukan','Berapa gelang pada simbol Olimpik?',['4','5','6','7'],1],
['Sukan','Dalam tenis, apakah istilah untuk skor kosong?',['Nil','Love','Zero','Blank'],1],
['Sukan','Bola keranjang biasanya memberi berapa mata untuk lontaran bebas?',['1','2','3','4'],0],
['Hiburan','Siapakah watak utama dalam filem Home Alone?',['Kevin','Harry','Peter','Jack'],0],
['Hiburan','Apakah nama singa dalam The Lion King?',['Nemo','Simba','Shrek','Olaf'],1],
['Hiburan','Filem Frozen mempunyai watak adik-beradik bernama?',['Anna dan Elsa','Moana dan Maui','Belle dan Ariel','Mulan dan Merida'],0],
['Hiburan','Apakah nama sekolah sihir dalam Harry Potter?',['Narnia','Hogwarts','Neverland','Oz'],1],
['Hiburan','Watak Woody muncul dalam filem animasi apa?',['Cars','Toy Story','Up','Coco'],1],
['Teka-teki','Apa yang mempunyai jarum tetapi tidak menjahit?',['Jam','Buku','Meja','Bola'],0],
['Teka-teki','Apa yang makin basah apabila mengeringkan?',['Tuala','Kertas','Kasut','Kipas'],0],
['Teka-teki','Apa yang ada gigi tetapi tidak boleh makan?',['Sikat','Bantal','Pinggan','Topi'],0],
['Teka-teki','Apa yang mempunyai leher tetapi tiada kepala?',['Botol','Kerusi','Lampu','Kunci'],0],
['Teka-teki','Apa yang naik tetapi tidak pernah turun?',['Umur','Hujan','Lif','Belon'],0]
].map((x,i)=>({id:'b'+i,category:x[0],text:x[1],options:x[2],answer:x[3]}));
const clean=s=>String(s||'').trim().slice(0,100);
function code(){let c;do{c=Math.random().toString(36).slice(2,7).toUpperCase()}while(rooms.has(c));return c}
function roster(r){return [...r.players.values()].map(p=>({id:p.id,name:p.name,score:p.score,answered:p.answered})).sort((a,b)=>b.score-a.score)}
function emit(r){io.to(r.code).emit('state',{code:r.code,phase:r.phase,host:r.host,players:roster(r),settings:r.settings,round:r.index+1,total:r.deck.length,question:r.phase==='question'?{text:r.current.text,options:r.current.options,category:r.current.category}:null,deadline:r.deadline,results:r.results||null,customCount:r.custom.length})}
function finish(r){clearTimeout(r.timer);r.phase='finished';r.results=null;emit(r)}
function next(r){if(r.index+1>=r.deck.length)return finish(r);r.index++;r.current=r.deck[r.index];r.phase='question';r.results=null;r.deadline=Date.now()+15000;for(const p of r.players.values())p.answered=false;emit(r);r.timer=setTimeout(()=>reveal(r),15000)}
function reveal(r){if(r.phase!=='question')return;clearTimeout(r.timer);r.phase='reveal';r.results={answer:r.current.answer,options:r.current.options};emit(r);r.timer=setTimeout(()=>next(r),4500)}
function err(s,msg){s.emit('errorMessage',msg)}
io.on('connection',s=>{
 s.on('create',({name},cb)=>{name=clean(name);if(!name)return cb({error:'Masukkan nama.'});const c=code(),r={code:c,host:s.id,players:new Map(),custom:[],settings:{count:10,category:'Semua'},phase:'lobby',index:-1,deck:[],timer:null};rooms.set(c,r);join(r,name,s);cb({code:c})});
 s.on('join',({code:c,name},cb)=>{const r=rooms.get(clean(c).toUpperCase());name=clean(name);if(!r||r.phase!=='lobby')return cb({error:'Bilik tiada atau permainan sudah bermula.'});if(!name||r.players.size>=30)return cb({error:'Nama diperlukan atau bilik penuh (30 pemain).'});join(r,name,s);cb({code:r.code})});
 function join(r,name,s){s.join(r.code);s.data.room=r.code;r.players.set(s.id,{id:s.id,name,score:0,answered:false});emit(r)}
 s.on('settings',v=>{const r=rooms.get(s.data.room);if(!r||r.host!==s.id||r.phase!=='lobby')return;const count=Number(v.count);r.settings.count=Number.isFinite(count)?Math.max(5,Math.min(50,Math.floor(count))):10;r.settings.category=['Semua',...new Set(base.map(q=>q.category)),'Host'].includes(v.category)?v.category:'Semua';emit(r)});
 s.on('addQuestion',(v,cb)=>{const r=rooms.get(s.data.room);if(!r||r.host!==s.id||r.phase!=='lobby')return cb({error:'Hanya host boleh tambah soalan sebelum mula.'});const text=clean(v.text),options=Array.isArray(v.options)?v.options.map(clean):[],answer=Number(v.answer);if(!text||options.length!==4||options.some(x=>!x)||!Number.isInteger(answer)||answer<0||answer>3||r.custom.length>=100)return cb({error:'Lengkapkan soalan, empat pilihan dan jawapan betul (maksimum 100).'});r.custom.push({id:'c'+Date.now()+Math.random(),category:'Host',text,options,answer});emit(r);cb({ok:true})});
 s.on('deleteQuestion',(i,cb)=>{const r=rooms.get(s.data.room);if(!r||r.host!==s.id||r.phase!=='lobby')return cb({error:'Tidak dibenarkan.'});if(Number.isInteger(i)&&i>=0&&i<r.custom.length)r.custom.splice(i,1);emit(r);cb({ok:true})});
 s.on('getCustom',cb=>{const r=rooms.get(s.data.room);cb(r&&r.host===s.id?r.custom:[])});
 s.on('start',()=>{const r=rooms.get(s.data.room);if(!r||r.host!==s.id||r.phase!=='lobby')return;const pool=[...base,...r.custom].filter(q=>r.settings.category==='Semua'||q.category===r.settings.category);if(pool.length<r.settings.count)return err(s,`Kategori ini ada ${pool.length} soalan sahaja. Kurangkan bilangan atau pilih Semua.`);r.deck=pool.sort(()=>Math.random()-.5).slice(0,r.settings.count).map(q=>{const indices=[0,1,2,3].sort(()=>Math.random()-.5);return {...q,options:indices.map(i=>q.options[i]),answer:indices.indexOf(q.answer)}});r.index=-1;next(r)});
 s.on('answer',i=>{const r=rooms.get(s.data.room),p=r?.players.get(s.id);if(!r||!p||r.phase!=='question'||p.answered||Date.now()>r.deadline||!Number.isInteger(i)||i<0||i>3)return;p.answered=true;if(i===r.current.answer)p.score+=500+Math.round(500*Math.max(0,r.deadline-Date.now())/15000);emit(r);if([...r.players.values()].every(p=>p.answered))reveal(r)});
 s.on('disconnect',()=>{const r=rooms.get(s.data.room);if(!r)return;r.players.delete(s.id);if(r.host===s.id){clearTimeout(r.timer);rooms.delete(r.code);io.to(r.code).emit('closed');return}if(r.players.size===0){clearTimeout(r.timer);rooms.delete(r.code)}else{emit(r);if(r.phase==='question'&&[...r.players.values()].every(p=>p.answered))reveal(r)}})
});
const port=process.env.PORT||3000;server.listen(port,()=>console.log('Quiz Battle listening on '+port));

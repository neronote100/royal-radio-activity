'use strict';
const $=id=>document.getElementById(id);
const inActivity=/^\d+\.discordsays\.com$/i.test(location.hostname);
function coverUrl(t){if(!inActivity)return t.cover;try{const u=new URL(t.cover);if(u.hostname==='cdn1.suno.ai'&&u.protocol==='https:')return '/covers'+u.pathname;}catch{}return 'icon-192.png';}
if(inActivity){$('activityNotice').hidden=false;$('activityStatus').textContent='Discord 接続確認中';$('playHint').textContent='通常は「Sunoで聴く」を選択してください。実験で再生できない場合も公式リンクを利用できます。'}
window.addEventListener('securitypolicyviolation',e=>{if(inActivity&&e.effectiveDirective.includes('frame'))$('diagnostic').textContent='フレームの制限を検出。実験を閉じてSuno公式プレイヤーで聴いてください。';});
const read=(key,def)=>{try{return JSON.parse(localStorage.getItem('royal-radio-v1:'+key))??def}catch{return def}};
const save=(key,val)=>{try{localStorage.setItem('royal-radio-v1:'+key,JSON.stringify(val));return true}catch{return false}};
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
let custom=read('custom',[]);if(!Array.isArray(custom))custom=[];custom=custom.filter(t=>t&&uuid.test(t.id)&&typeof t.title==='string').map(t=>({id:t.id,title:t.title,artist:'マイリスト',duration:0,cover:'icon-192.png'}));
const savedFav=read('favorites',[]);let fav=new Set(Array.isArray(savedFav)?savedFav:[]), filter='all', selected=null, order=[], grid=read('grid',false)===true, deferredInstall=null, timer;
const all=()=>[...TRACKS,...custom.filter(t=>!TRACKS.some(s=>s.id===t.id))];
const time=n=>n?`${Math.floor(n/60)}:${String(n%60).padStart(2,'0')}`:'—';
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
function toast(msg){$('toast').textContent=msg;$('toast').classList.add('show');clearTimeout(timer);timer=setTimeout(()=>$('toast').classList.remove('show'),2200)}
function visible(){const q=$('query').value.normalize('NFKC').trim().toLocaleLowerCase();let tracks=all().filter(t=>(filter==='all'||filter===t.artist||filter==='favorites'&&fav.has(t.id)||filter==='mine'&&custom.some(c=>c.id===t.id))&&`${t.title} ${t.artist} ${t.artist==='Nero'?'王子':t.artist==='Cosmos'?'コスモス':''}`.normalize('NFKC').toLocaleLowerCase().includes(q));if($('sort').value==='title')tracks.sort((a,b)=>a.title.localeCompare(b.title,'ja'));if($('sort').value==='duration')tracks.sort((a,b)=>(a.duration||Infinity)-(b.duration||Infinity));return tracks;}
function render(){const items=visible(),root=$('tracks');root.replaceChildren();root.classList.toggle('grid-mode',grid);$('view').textContent=grid?'☰':'▦';$('total').textContent=`${all().length} TRACKS`;$('count').textContent=`${items.length}曲`;document.querySelectorAll('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===filter)));if(!items.length){root.append(el('p','empty','該当する曲がありません。'));return}for(const t of items){const card=el('article','track'+(selected?.id===t.id?' selected':''));const img=el('img','cover');img.src=coverUrl(t);img.alt='';img.loading='lazy';img.addEventListener('error',()=>{img.src='icon-192.png'},{once:true});const info=el('div','info'),title=el('button','',t.title);title.onclick=()=>choose(t,items);info.append(title,el('small','',`${t.artist} · ${time(t.duration)}`));const heart=el('button','heart'+(fav.has(t.id)?' active':''),fav.has(t.id)?'♥':'♡');heart.setAttribute('aria-label',`${t.title}のお気に入り`);heart.setAttribute('aria-pressed',String(fav.has(t.id)));heart.onclick=()=>{fav.has(t.id)?fav.delete(t.id):fav.add(t.id);const ok=save('favorites',[...fav]);render();toast(ok?'お気に入りを更新':'端末への保存ができませんでした')};const play=el('button','play','▶');play.setAttribute('aria-label',`${t.title}のプレイヤーを開く`);play.onclick=()=>choose(t,items);card.append(img,info,heart,play);root.append(card)}}
function showActivityPlayer(t){
 const root=$('frame'), card=el('div','track'), img=el('img','cover'), info=el('div','info');
 img.src=coverUrl(t);img.alt='';img.addEventListener('error',()=>{img.src='icon-192.png'},{once:true});
 info.append(el('b','',t.title),el('small','','Suno公式プレイヤー・個別再生'));card.append(img,info);
 const controls=el('div','player-nav'), official=el('button','gold','▶ Sunoで聴く'), trial=el('button','','Discord内再生を試す（実験）');
 const note=el('p','hint','通常はSunoで聴けます。実験には /suno-player のURLマッピングが必要です。');
 const slot=el('div');official.onclick=()=> $('official').click();
 trial.onclick=()=>{
  if(slot.firstChild){slot.replaceChildren();trial.textContent='Discord内再生を試す（実験）';note.textContent='実験を終了しました。';return;}
  const f=el('iframe');f.title='Suno公式埋め込みプレイヤーの互換性テスト';
  f.setAttribute('sandbox','allow-scripts');f.allow='autoplay; encrypted-media; fullscreen';f.referrerPolicy='no-referrer';
  f.src='/suno-player/'+t.id;slot.append(f);
  trial.textContent='実験を閉じる';note.textContent='再生ボタンが表示されたら操作してください。表示や音が出ない場合は実験を閉じ、Sunoで聴いてください。';
  $('diagnostic').textContent='公式URLマッピングの互換性テスト中（再生の成功は未確認）。';
 };
 controls.append(official,trial);root.replaceChildren(card,controls,note,slot);
}
document.querySelector('.brand small').textContent='DISCORD ACTIVITIES EDITION · V1.1';
function choose(t,items=all()){if(!uuid.test(t.id))return;if(selected?.id===t.id&&!$('player').hidden){$('player').scrollIntoView({behavior:'smooth',block:'start'});return}selected=t;order=items.map(x=>x.id);if(!order.includes(t.id))order=[t.id,...order];$('playingTitle').textContent=t.title;$('playingArtist').textContent=t.artist;$('official').href=`https://suno.com/embed/${t.id}`;if(inActivity){showActivityPlayer(t)}else{const frame=el('iframe');frame.src=`https://suno.com/embed/${t.id}`;frame.title=`Suno公式プレイヤー：${t.title}`;frame.allow='autoplay; encrypted-media; fullscreen';frame.referrerPolicy='strict-origin-when-cross-origin';$('frame').replaceChildren(frame);}$('player').hidden=false;render();$('player').scrollIntoView({behavior:'smooth',block:'start'})}
function step(delta){if(!selected||!order.length)return;const next=order[(order.indexOf(selected.id)+delta+order.length)%order.length];const lookup=all();const t=lookup.find(x=>x.id===next);if(t)choose(t,order.map(id=>lookup.find(x=>x.id===id)).filter(Boolean))}
$('next').onclick=()=>step(1);$('prev').onclick=()=>step(-1);$('close').onclick=()=>{$('frame').replaceChildren();$('player').hidden=true;selected=null;order=[];render()};$('random').onclick=()=>{const items=visible();if(!items.length)return toast('曲を選べません');choose(items[Math.floor(Math.random()*items.length)],items)};$('query').oninput=render;$('sort').onchange=render;$('filters').onclick=e=>{const b=e.target.closest('[data-filter]');if(b){filter=b.dataset.filter;render()}};$('view').onclick=()=>{grid=!grid;save('grid',grid);render()};$('add').onclick=()=>{$('addForm').reset();$('error').textContent='';$('dialog').showModal()};$('cancel').onclick=()=>$('dialog').close();
$('addForm').onsubmit=e=>{e.preventDefault();try{const u=new URL($('url').value.trim());const m=u.pathname.match(/^\/(?:song|embed)\/([0-9a-f-]+)\/?$/i);if(u.protocol!=='https:'||u.hostname!=='suno.com'||u.username||u.password||u.port||!m||!uuid.test(m[1]))throw Error('Sunoの正式な曲ページURLを入力してください。');const id=m[1].toLowerCase(),title=$('name').value.trim();if(!title)throw Error('曲名を入力してください。');if(all().some(t=>t.id===id)){fav.add(id);save('favorites',[...fav]);$('dialog').close();filter='favorites';$('query').value='';render();toast('登録済みのためお気に入りに追加');return}custom.push({id,title,artist:'マイリスト',duration:0,cover:'icon-192.png'});const ok=save('custom',custom);$('dialog').close();filter='mine';$('query').value='';render();toast(ok?'曲を追加しました':'曲を追加しました（端末保存不可）')}catch(err){$('error').textContent=err.message}};
$('official').addEventListener('click',async e=>{if(!inActivity)return;e.preventDefault();if(!window.royalDiscordSDK){toast('Discord接続がまだ準備できていません');return;}try{await window.royalDiscordSDK.commands.openExternalLink({url:$('official').href});}catch{toast('公式リンクを開けませんでした');}});render();

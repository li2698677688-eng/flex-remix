'use strict';
const $=id=>document.getElementById(id);
const repo='li2698677688-eng/flex-remix';
const github='https://github.com/'+repo+'/issues';
const allId='all', missingId='missing';
const topics=typeof catalog==='undefined'?[]:catalog;
const normalize=s=>s.normalize('NFKC').toLowerCase().replace(/[._/\s-]+/g,' ').trim();
const escapeKey=s=>normalize(s).replaceAll(' ','');
const prefix='[缺图] ';
const cacheKey='flex-remix:issues:v1';
let active=allId,previous=allId,selected,toastTimer,searchTimer;
let records=null,done=false,syncing=false,lastSync=0,submitted=false;
const el=(tag,text,cls)=>{
 const node=document.createElement(tag);
 if(text!==undefined)node.textContent=text;
 if(cls)node.className=cls;
 return node;
};
function notice(text){
 clearTimeout(toastTimer);
 $('toast').textContent=text;
 toastTimer=setTimeout(()=>{$('toast').textContent=''},2600);
}
function imageOf(icon){
 const img=new Image();
 img.alt='';
 img.src=icon.src;
 return img;
}
function addCategory(id,name,count,sample){
 const link=el('a');
 link.href='#'+id;
 if(sample)link.append(imageOf(sample));
 else link.innerHTML='<svg aria-hidden="true"><use href="#grid"/></svg>';
 link.append(el('span',name),el('span',count));
 $('nav').append(link);
 $('topic').add(new Option(name,id));
}
const total=topics.reduce((n,t)=>n+t.icons.length,0);
addCategory(allId,'全部图标',total);
$('nav').append(el('h2','按用途分类'));
$('kind').add(new Option('暂不分类',''));
for(const group of topics){
 for(const icon of group.icons){
  icon.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(icon.svg);
  icon.base=icon.file.split('/').pop();
  icon.index=normalize([group.name,icon.name,icon.file.slice(0,-4),icon.file.startsWith('custom/')?'自制':''].join(' '));
 }
 addCategory(group.id,group.name,group.icons.length,group.icons[0]);
 $('kind').add(new Option(group.name,group.name));
}
$('loadError').hidden=total>0;
$('issues').href=github;
$('shortcut').textContent=/Mac|iPhone|iPad/.test(navigator.platform)?'⌘ K':'Ctrl K';
function matches(icon,words){
 return words.every(group=>group.some(word=>/^[a-z0-9]{1,2}$/.test(word)?
  (' '+icon.index+' ').includes(' '+word+' '):icon.index.includes(word)));
}
function renderLibrary(){
 clearTimeout(searchTimer);
 const search=$('query').value.trim();
 const words=normalize(search).split(' ').filter(Boolean).map(word=>
  typeof dict!=='undefined' && Object.hasOwn(dict,word)?[word,...dict[word].split(' ').map(normalize)]:[word]);
 const fragment=document.createDocumentFragment();
 let count=0;
 for(const topic of topics){
  if(active!==allId&&active!==topic.id)continue;
  const result=topic.icons.filter(icon=>matches(icon,words));
  if(!result.length)continue;
  const group=el('section',undefined,'group');
  if(active===allId){
   const title=el('h2',topic.name);
   title.append(el('span',result.length+' 枚'));
   group.append(title);
  }
  const grid=el('div',undefined,'grid');
  for(const icon of result){
   const button=el('button',undefined,'tile');
   button.append(imageOf(icon),el('span',icon.name));
   button.title=icon.name+' · '+icon.base;
   button.onclick=()=>showDetail(topic,icon);
   grid.append(button);
  }
  group.append(grid);fragment.append(group);count+=result.length;
 }
 $('heading').textContent=$('topic').selectedOptions[0].text;
 $('groups').replaceChildren(fragment);
 $('count').textContent=count+' 枚';
 $('empty').hidden=!!count||!total;
 $('emptyHint').textContent=active===allId?'试试其他关键词，或把「'+search+'」记入团队清单。':'可以到全部分类查找，或记录需要的图标。';
 $('reset').textContent=active===allId?'清空搜索':'在全部分类搜索';
 $('main').scrollTop=0;
}
function route(){
 const id=location.hash.slice(1);
 active=id===missingId||topics.some(t=>t.id===id)?id:allId;
 const list=active===missingId;
 clearTimeout(searchTimer);
 $('library').hidden=list;
 $('requests').hidden=!list;
 $('query').placeholder=list?'搜索缺图名称、分类或提交人':'搜索图标、分类或英文名称';
 $('query').setAttribute('aria-label',list?'搜索缺图清单':'搜索图标');
 if(list!==$('queue').hasAttribute('aria-current'))$('query').value='';
 for(const a of document.querySelectorAll('nav a,#queue')){
  if(a.hash==='#'+active)a.setAttribute('aria-current','page');
  else a.removeAttribute('aria-current');
 }
 $('main').scrollTop=0;
 if(list){
  $('return').href='#'+previous;
  $('topic').value=previous;
  renderList();
  if(Date.now()-lastSync>15000)sync();
 }else{
  previous=active;
  $('topic').value=active;
  renderLibrary();
 }
}
$('topic').onchange=()=>location.hash=$('topic').value;
$('reset').onclick=()=>{
 if(active===allId){$('query').value='';renderLibrary()}
 else location.hash=allId;
 $('query').focus();
};
$('query').oninput=()=>{
 clearTimeout(searchTimer);
 searchTimer=setTimeout(active===missingId?renderList:renderLibrary,90);
};
$('size').oninput=()=>{
 const size=$('size').value;
 document.documentElement.style.setProperty('--icon',size+'px');
 $('pixels').value=size+' px';
 $('size').setAttribute('aria-valuetext',size+' 像素');
};
document.addEventListener('keydown',event=>{
 if(event.isComposing||document.querySelector('dialog[open]'))return;
 if((event.metaKey||event.ctrlKey)&&event.key.toLowerCase()==='k'){
  event.preventDefault();$('query').select();$('query').focus();
 }
});
for(const dialog of document.querySelectorAll('dialog')){
 dialog.querySelector('.close').onclick=()=>dialog.close();
 dialog.addEventListener('click',e=>{
  if(e.target!==dialog)return;
  const rect=dialog.getBoundingClientRect();
  if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)dialog.close();
 });
}
async function copy(text,message){
 try{
  await navigator.clipboard.writeText(text);
  if($('detail').open)$('detail').close();
  notice(message);
 }catch{
  $('fallback').querySelector('textarea').value=text;
  $('fallback').showModal();
  $('fallback').querySelector('textarea').select();
 }
}
function showDetail(topic,icon){
 selected=icon;
 $('iconName').textContent=icon.name;
 $('filename').textContent=icon.base;
 $('iconTopic').textContent='Flex Remix / '+topic.name;
 if($('creditLabel'))$('creditLabel').textContent=icon.file.startsWith('custom/')?'本站补充 · 原图标库':'Icons by';
 $('art').src=icon.src;
 $('download').href=icon.src;
 $('download').download=icon.base;
 $('detail').showModal();
}
$('copySvg').onclick=()=>copy(selected.svg,'已复制 SVG');
function issueLink(row,text){
 const a=el('a',text);
 a.href=github+'/'+row.number;a.target='_blank';a.rel='noopener noreferrer';
 return a;
}
function similar(){
 const key=escapeKey($('need').value);
 const box=$('similar');
 box.replaceChildren();box.hidden=!key;
 if(!key)return;
 const match=records?.find(row=>escapeKey(row.name)===key);
 if(match){
  box.append(match.done?'已补齐同名图标，':'清单已有同名记录，',issueLink(match,'查看 #'+match.number));
 }else if(topics.some(g=>g.icons.some(i=>escapeKey(i.name)===key||escapeKey(i.base.slice(0,-4))===key))){
  box.textContent='图库里已有同名图标。若需要其他版本，请说明差别。';
 }else box.hidden=true;
}
function startRecord(){
 $('form').reset();
 $('need').value=$('query').value.trim().slice(0,60);
 $('need').setCustomValidity('');
 $('kind').value=topics.find(t=>t.id===active)?.name||'';
 similar();$('editor').showModal();
 if(Date.now()-lastSync>60000)sync();
}
$('need').oninput=()=>{$('need').setCustomValidity('');similar()};
document.querySelectorAll('[data-record]').forEach(b=>b.onclick=startRecord);
$('form').querySelector('.cancel').onclick=()=>$('editor').close();
$('form').onsubmit=e=>{
 e.preventDefault();
 const name=$('need').value.trim();
 if(!name){$('need').setCustomValidity('请填写图标名称');$('need').reportValidity();return}
 const url=new URL(github+'/new');
 url.searchParams.set('title',prefix+name);
 url.searchParams.set('body','分类：'+($('kind').value||'暂不分类')+'\n\n使用场景：'+($('notes').value.trim()||'未填写'));
 submitted=true;
 $('editor').close();
 $('query').value='';
 done=false;
 if(active===missingId)renderList();else location.hash=missingId;
 window.open(url.href,'_blank','noopener,noreferrer');
};
function parseIssue(issue){
 if(issue.pull_request||!Number.isSafeInteger(issue.number)||!issue.title.startsWith(prefix.trim())||['not_planned','duplicate'].includes(issue.state_reason))return null;
 const name=issue.title.slice(prefix.trim().length).trim();
 if(!name)return null;
 const body=(issue.body||'').replaceAll('\r','');
 return {name,number:issue.number,done:issue.state==='closed',author:issue.user?.login||'GitHub',
  date:issue.created_at.slice(0,10),category:body.match(/^分类：([^\n]+)/m)?.[1]||'暂不分类',
  note:(body.split('使用场景：').slice(1).join('使用场景：')||'').trim().slice(0,600)};
}
function updateCount(){
 const n=records?.filter(r=>!r.done).length;
 $('pending').hidden=!n;
 $('pending').textContent=n||'';
}
async function sync(){
 if(syncing)return;
 syncing=true;$('sync').disabled=true;
 $('syncStatus').textContent=records?'正在刷新…':'正在读取 GitHub 清单…';
 try{
  const next=[];
  for(let page=1;;page++){
   const url='https://api.github.com/repos/'+repo+'/issues?state=all&per_page=100&sort=created&direction=asc&page='+page;
   const res=await fetch(url,{cache:'no-store',signal:AbortSignal.timeout(12500)});
   if(!res.ok)throw Error('GitHub '+res.status);
   const items=await res.json();
   next.push(...items.map(parseIssue).filter(Boolean));
   if(items.length<100||!res.headers.get('link')?.includes('rel="next"'))break;
  }
  records=next.reverse();lastSync=Date.now();
  try{localStorage.setItem(cacheKey,JSON.stringify({records,time:lastSync}))}catch{}
  $('syncStatus').textContent='更新于 '+new Date().toLocaleTimeString('zh-CN',{hour12:false});
 }catch{
  $('syncStatus').textContent='暂时无法读取 GitHub。'+(records?'当前显示上次保存的清单。':'')+'请稍后刷新或直接查看 GitHub Issues。';
 }finally{
  syncing=false;$('sync').disabled=false;
  updateCount();if(active===missingId)renderList();if($('editor').open)similar();
 }
}
function filtered(){
 const query=normalize($('query').value);
 return (records||[]).filter(r=>r.done===done&&normalize([r.name,r.category,r.note,r.author,r.number].join(' ')).includes(query));
}
function renderList(){
 const rows=filtered(),empty=$('noRecords');
 for(const [id,state,label] of [['openList',false,'待补齐'],['doneList',true,'已补齐']]){
  $(id).setAttribute('aria-pressed',String(state===done));
  $(id).textContent=label+(records?' '+records.filter(r=>r.done===state).length:'');
 }
 $('copyList').disabled=$('export').disabled=!rows.length;
 $('workflow').hidden=done||!rows.length;
 empty.hidden=!!rows.length||records===null;
 const query=$('query').value.trim();
 empty.querySelector('h2').textContent=query?'没有匹配的记录':done?'还没有已补齐的图标':'暂时没有待补图标';
 empty.querySelector('p').textContent=query?'试试其他名称或分类。':done?'在 GitHub 完成的缺图记录会显示在这里。':'找不到合适的图标时，可以先记在这里。';
 empty.querySelector('button').hidden=done&&!query;
 const fragment=document.createDocumentFragment();
 for(const row of rows){
  const article=el('article',undefined,'request'),body=el('div');
  body.append(el('h2',row.name),el('span',[row.category,'@'+row.author,row.date].join(' · '),'muted'));
  if(row.note&&row.note!=='未填写')body.append(el('p',row.note));
  const link=issueLink(row,'#'+row.number+' ↗');
  link.setAttribute('aria-label','在 GitHub 打开记录 #'+row.number);
  article.append(body,link);fragment.append(article);
 }
 $('records').replaceChildren(fragment);
}
$('sync').onclick=sync;
$('openList').onclick=()=>{done=false;renderList()};
$('doneList').onclick=()=>{done=true;renderList()};
$('copyList').onclick=()=>copy(filtered().map(r=>[r.name,r.category,r.note,github+'/'+r.number].filter(Boolean).join(' · ')).join('\n'),'已复制当前清单');
$('export').onclick=()=>{
 const lines=[['名称','分类','使用场景','提交人','日期','状态','记录链接'],...filtered().map(r=>[r.name,r.category,r.note,r.author,r.date,done?'已补齐':'待补齐',github+'/'+r.number])];
 const quote=s=>'"'+(/^[\s\uFEFF]*[=+@-]/.test(s)?"'":'')+s.replaceAll('"','""')+'"';
 const csv='\uFEFF'+lines.map(row=>row.map(quote).join(',')).join('\r\n');
 const a=el('a');
 a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));
 a.download='Flex Remix-'+(done?'已补齐':'待补齐')+'.csv';a.click();
 setTimeout(()=>URL.revokeObjectURL(a.href),30000);
};
try{
 const cache=JSON.parse(localStorage.getItem(cacheKey));
 if(Array.isArray(cache?.records)&&cache.records.every(r=>Number.isSafeInteger(r.number)&&typeof r.name==='string')){
  records=cache.records;updateCount();
 }
}catch{}
window.addEventListener('focus',()=>{
 if(submitted||active===missingId&&Date.now()-lastSync>60000){
  submitted=false;sync();
 }
});
window.addEventListener('hashchange',route);
route();
if(active!==missingId)sync();

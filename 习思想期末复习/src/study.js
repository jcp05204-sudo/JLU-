"use strict";
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const D=JSON.parse($('#content').textContent);
const storeKey="xgt26.study.local.v2", today=()=>new Date().toLocaleDateString("sv-SE");
let mem=true;
function emptyState(){return {ver:2,rating:{},stars:{},quiz:{},daily:{},mock:{},font:0,plan:0,last:"",practice:[],notes:{}}}
function cleanState(p){
 if(!p||p.ver!==2)throw Error("无效记录");
 const z=emptyState();
 for(let k of ["rating","stars","quiz","daily","mock","notes"])if(p[k]&&typeof p[k]==="object"&&!Array.isArray(p[k]))z[k]=Object.fromEntries(Object.entries(p[k]).filter(([key])=>/^[A-Za-z0-9._-]{1,30}$/.test(key)&&!["constructor","prototype","__proto__"].includes(key)));
 z.font=p.font===1?1:0;
 z.plan=[0,1,2,3,4].includes(p.plan)?p.plan:0;
 z.last=/^[SA]\d\d$/.test(p.last)?p.last:"";
 if(Array.isArray(p.practice))z.practice=p.practice.filter(id=>D.choice.some(q=>q.id===id)).slice(0,10);
 return z;
}
let S=emptyState();
try{let prev=localStorage.getItem(storeKey);if(prev)S=cleanState(JSON.parse(prev));localStorage.setItem(storeKey,JSON.stringify(S))}catch{mem=false}
let timeout;
function msg(s){$('#toast').textContent=s;$('#toast').classList.add('show');clearTimeout(timeout);timeout=setTimeout(()=>$('#toast').classList.remove('show'),2300)}
function save(){try{localStorage.setItem(storeKey,JSON.stringify(S));mem=true}catch{mem=false}foot()}
const esc=x=>String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const join=(xs,fn)=>xs.map(fn).join(""), two=x=>String(x).padStart(2,"0");
const ico={
 home:'M3 10 12 3l9 7v11H3z M9 21v-7h6v7',
 cards:'M5 7h13v14H5z M8 3h13v14 M8 11h7M8 15h5',
 quick:'M13 2 4 14h7l-1 8 10-13h-8z',
 choice:'M8 4h13v16H8 M3 7h2M3 12h2M3 17h2M11 8h7M11 12h7M11 16h4',
 pred:'M4 20l5-1L21 7l-4-4L5 15z M14 6l4 4M3 22h17',
 stats:'M4 20V9 M10 20V4 M16 20v-7 M22 20H2',
 past:'M4 3h16v18H4z M8 7h8 M8 11h8 M8 15h5',
 topics:'M3 5h15v15H5a2 2 0 0 1-2-2z M18 9h3v9a2 2 0 0 1-2 2 M6 9h9M6 13h3M12 13h3M6 16h9',
 skills:'M4 6h16M4 12h10M4 18h6M15 17l2 2 5-6',
 plan:'M4 5h16v16H4z M8 3v5 M16 3v5 M4 11h16 M8 15h3 M14 15h2',
 book:'M3 4q5-1 9 2 4-3 9-2v15q-5-1-9 2-4-3-9-2z M12 6v15',
 review:'M12 3l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z',
 mix:'M3 4h7v16H3zM14 4h7v16h-7zM6 8h1M17 8h1',
 paper:'M5 3h14v18H5zM8 7h8M8 11h5M10 16l2 2 4-5',
 docs:'M2 6h7l2 2h11v12H2zM2 6V4h8l2 2h8v2',
 arrow:'M5 12h14m-6-6 6 6-6 6',back:'M19 12H5m6 6-6-6 6-6',search:'M10 3a7 7 0 1 0 .1 0M15 15l6 6',close:'M5 5l14 14M5 19 19 5'
};
const icon=(k,n=19)=>'<svg class="ico" width="'+n+'" height="'+n+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+ico[k]+'"/></svg>';
const menu=[
 ["home","复习首页",""],["plan","倒排计划",""],["review","错题与收藏",""],
 ["cards","核心背诵","背诵与查漏"],["quick","冲刺三十项",""],["mix","客观易混",""],["topics","时政专题",""],
 ["choice","客观自测","闭卷训练"],["pred","主观预测",""],["skills","答题方法",""],["paper","模拟考场",""],
 ["past","逐题分析","查证与统计"],["stats","频率与分值",""],["book","教材索引",""],["docs","资料与进度",""]];
const titles=Object.fromEntries(menu.map(([p,t])=>[p,t]));titles.search="资料搜索";titles.read="页码索引";titles.photo="汇编题目索引";
const url=(p,id="",params={})=>"#"+p+(id?"/"+encodeURIComponent(id):"")+(Object.keys(params).length?"?"+new URLSearchParams(params):"");
const go=(p,id="",params={})=>{let u=url(p,id,params);if(location.hash===u)render();else location.hash=u};
const action=(a,v,label,cl="soft",more="")=>'<button class="'+cl+'" data-do="'+a+'" data-v="'+esc(v)+'" '+more+'>'+label+'</button>';
const nav=(p,id,label,cl="soft",params={})=>'<a class="'+cl+'" href="'+url(p,id,params)+'">'+label+'</a>';
const chip=(s,c="")=>'<span class="chip '+c+'">'+esc(s)+'</span>';
const hint=(s,c="")=>'<div class="tip '+c+'">'+s+'</div>';
const deep=(x)=>'<a target="_blank" rel="noopener noreferrer" class="source" href="'+esc(x.url)+'">'+esc(x.title)+' · '+esc(x.published)+'</a>';
const info=(t,b,open=false)=>'<details '+(open?'open':'')+'><summary>'+t+'</summary><div class="answer">'+b+'</div></details>';
const hdr=(t,d,pre="")=>'<div class="pagehead">'+(pre?'<div class="eyebrow">'+pre+'</div>':'')+'<h1>'+t+'</h1><p>'+d+'</p></div>';
const smallhead=(name,link="")=>'<div class="subhead"><h2>'+name+'</h2>'+link+'</div>';
const block=(t,s,c="")=>'<section class="panel '+c+'"><h3>'+t+'</h3>'+s+'</section>';
const blank=(t="这一组暂时没有记录。",s="可切换筛选条件，或先完成一次练习。")=>'<div class="empty"><b>'+t+'</b><p>'+s+'</p></div>';
const fact=(key,val)=>'<div class="fact"><b>'+esc(key)+'</b><div>'+val+'</div></div>';
function foot(){
 let n=D.cards.filter(q=>S.rating["cards."+q.id]?.ok).length;
 let k=D.choice.filter(q=>S.quiz[q.id]?.correct).length;
 $('#railfoot').innerHTML='<div class="tinyline"><span>已掌握背诵卡</span><strong>'+n+' / 21</strong></div><progress aria-label="已掌握背诵卡" value="'+n+'" max="21"></progress><a href="#docs" class="low"><i class="dot"></i>'+(mem?'进度保存在本机':'临时进度，请导出')+'　·　答对 '+k+' 题</a>';
}
function hashInfo(){
 const [root,qry]=location.hash.replace(/^#/,'').split('?');
 let [name,id]=root.split('/');
 try{id=decodeURIComponent(id||"")}catch{id=""}
 if(!Object.hasOwn(titles,name))name="home";
 return {p:name,id,q:Object.fromEntries(new URLSearchParams(qry))};
}
let route=hashInfo();
function param(key,v){
 let q={...route.q,[key]:v};
 if(key!=="page")delete q.page;
 for(let k in q)if(!q[k]||q[k]==="全部")delete q[k];
 go(route.p,route.id,q)
}
function tabs(key,values,def='全部'){
 return '<div class="tabs" role="group">'+join(values,x=>{
  let [v,l]=Array.isArray(x)?x:[x,x],cur=(route.q[key]||def)===v;
  return action('filter',v,l,cur?'tab sel':'tab','data-key="'+key+'" aria-pressed="'+cur+'"')
 })+'</div>'
}
function select(key,opts){return '<select data-filter="'+key+'" aria-label="'+esc(opts[0][1])+'">'+join(opts,([v,l])=>'<option value="'+esc(v)+'" '+(String(v)===route.q[key]?'selected':'')+'>'+esc(l)+'</option>')+'</select>'}
function paginate(xs,fn,size=12){
 if(!xs.length)return blank();
 let last=Math.ceil(xs.length/size),n=Math.max(1,Math.min(Math.floor(Number(route.q.page)||1),last)),off=(n-1)*size;
 let ctl=last<2?"":'<div class="pager">'+action('filter',String(n-1),'上一页','soft','data-key="page" '+(n===1?'disabled':''))+'<span>'+n+' / '+last+' 页　共 '+xs.length+' 条</span>'+action('filter',String(n+1),'下一页','soft','data-key="page" '+(n===last?'disabled':''))+'</div>';
 return '<div class="resultcount">共 '+xs.length+' 条'+(last<2?'':'　·　当前 '+(off+1)+'–'+Math.min(off+size,xs.length))+'</div><div class="stack">'+join(xs.slice(off,off+size),(x,j)=>fn(x,j+off))+ '</div>'+ctl
}
function star(id){
 let val=!!S.stars[id];
 return action('star',id,icon('review',18)+'<span>'+(val?'已收藏':'收藏')+'</span>','star'+(val?' starred':''),'aria-pressed="'+val+'" aria-label="'+(val?'取消收藏':'收藏')+'"')
}
function assess(id){
 let v=S.rating[id];
 return '<div class="grade" data-for="'+id+'"><span>'+(v?(v.ok?'已掌握':'待复习'):'合书能答出来吗？')+'</span>'+action("miss",id,"还需复习",v&&!v.ok?"soft warn":"soft")+action("know",id,"已掌握",v&&v.ok?"primary":"soft")+'</div>'
}
function links(p,ids){return join(ids,i=>nav(p,i,esc(i),'mini'))}
function memo(k){return '<details class="memo"><summary>个人笔记'+(S.notes[k]?' · 已记录':'')+'</summary><div class="answer"><textarea rows="3" placeholder="写下漏点和自己的例子" maxlength="3000" data-note="'+k+'" aria-label="个人笔记">'+esc(S.notes[k]||"")+'</textarea><small>随输入保存。可从“资料与进度”导出。</small></div></details>'}
function rating(p,id){let x=S.rating[p+"."+id];return x?chip(x.ok?'已掌握':'待复习',x.ok?'done':'mistake'):""}
const tm=()=>Date.now();
function due(id){let r=S.rating[id];return !r||!r.ok||!r.next||Number(r.next)<=tm()}
function back(p,t){return nav(p,"",icon("back",15)+t,"backlink")}
function near(p,list,id){
 let i=list.indexOf(id);
 return '<div class="turn">'+(i>0?nav(p,list[i-1],icon("back",15)+'上一项'):'<span></span>')+'<span>'+(1+i)+' / '+list.length+'</span>'+(i+1<list.length?nav(p,list[i+1],'下一项'+icon('arrow',15),'primary'):nav(p,'','返回目录'))+'</div>'
}
function home(){
 let first=D.cards.find(c=>due('cards.'+c.id)),s=D.cards.filter(c=>S.rating['cards.'+c.id]?.ok).length;
 let attempts=D.choice.filter(c=>S.quiz[c.id]),bad=attempts.filter(c=>!S.quiz[c.id].correct);
 let latest=S.last&&S.last!==first?.id?nav('cards',S.last,'上次读到 '+S.last,'ghost'):'';
 let intro='<section class="hero"><div class="heroBody"><div class="overline">期末闭卷复习　 /　 2026 年 12 月</div><h1>先练每套都有的<br><em>60 分主观题</em></h1><p>三道简答考清单与理由，末题两问考材料运用。<br>从中国式现代化、改革和高质量发展开始。</p><div class="btnline">'+nav("cards",first?.id||"S01",(s?"继续背诵 ":"开始背诵 ")+(first?.id||"S01")+icon("arrow",17),"paperbtn")+latest+'</div></div><div class="heroInfo"><div class="folio"><span>三套真题的分值结构</span><div class="barLegend"><span>简答</span><span>末题</span><span>客观</span></div>'+join([['23—24 春',40],['24—25 春',40],['25—26 秋',30]],([t,x])=>'<div class="hbar"><small>'+t+'</small><div class="measure"><i>30</i><i>30</i><i style="width:'+x+'%">'+x+'</i></div></div>')+'<div class="heroFoot">按卷面分值统计　·　秋卷共 90 分</div></div></div></section>';
 let jump='<div class="jump">'+join([
 ['cards','背诵卡',s+' / 21','六张 S 级卡优先','#cards?grade=S'],
 ['choice','客观自测',attempts.length+' / 100','已答对 '+(attempts.length-bad.length)+' 题','#choice'],
 ['review','错题重做',bad.length+' 题','只看上次答错的题','#choice?state=wrong'],
 ['plan','复习计划',Object.keys(S.daily).filter(k=>S.daily[k]).length+' 项','按剩余天数倒排','#plan']
 ],([k,n,val,txt,path])=>'<a class="jumpItem" href="'+path+'"><div>'+icon(k,20)+' '+n+'</div><b>'+val+'</b><small>'+txt+'</small></a>')+'</div>';
 let left='<div>'+smallhead('六张核心卡',nav('cards','','全部 21 张 →','textlink'))+'<div class="list">'+join(D.cards.slice(0,6),c=>'<a class="row" href="#cards/'+c.id+'">'+chip(c.id,'s')+'<span class="rowtitle">'+c.title+'</span>'+(S.rating["cards."+c.id]?.ok?chip("已掌握","done"):icon('arrow',16))+'</a>')+'</div></div>';
 let right='<div>'+smallhead('分值最高的章节',nav('stats','','详细统计 →','textlink'))+'<div class="panel"><p class="dim">三套累计分值，按单一主考点归属</p>'+plot(D.stat.chapters.filter(z=>z.chapter<18).sort((a,b)=>b.points-a.points).slice(0,5))+'<p class="tinyline">第 13 章的分值全部来自秋卷。</p></div></div>';
 return intro+jump+'<div class="dual">'+left+right+'</div>'+smallhead('下一步练什么')+'<div class="trail">'+join([['quick','核心三十项','只看结论与页码'],['pred','最后十题','按变式默写提纲'],['topics','时政与教材','官方链接与新表述'],['paper','整卷实测','按春、秋两种结构计分']],([a,b,c])=>nav(a,'',icon(a,22)+'<span><b>'+b+'</b><small>'+c+'</small></span>','trailitem',a==='pred'?{rank:"top"}:{}))+'</div>'+hint('题源是你提供的三套学生汇编。两份春卷各100分，秋卷90分。未见学校本学期正式范围和评分细则。<a href="#docs">查看资料边界</a>')
}
function plot(list){
 let max=Math.max(...list.map(x=>x.points),1);
 return '<div class="bars">'+join(list,z=>'<a class="barrow" href="'+url('past','',{chapter:String(z.chapter)})+'"><span title="'+esc(z.name)+'">'+esc(z.name)+'</span><i><b style="width:'+z.points*100/max+'%"></b></i><strong>'+z.points+'</strong></a>')+'</div>'
}

function cardlist(){
 let {q,id}=route,c=D.cards.find(x=>x.id===id);
 if(c){
  S.last=c.id;save();let key='cards.'+c.id;
  return back('cards','背诵卡目录')+'<div class="lineTitle">'+chip(c.id,c.level.toLowerCase())+rating("cards",c.id)+star(key)+'</div>'+hdr(c.title,c.location)+nav("read",c.qp,"查同页考点与关联题 →","textlink")+
  '<div class="recall"><div class="eyebrow">先闭卷回忆</div><h2>'+c.test+'</h2><p>'+c.short+'</p>'+action('show','coreAnswer','查看背诵答案 '+icon('arrow',16),'primary')+'</div>'+
  info("只给速记提示",'<p class="em">'+c.memo+'</p>')+
  '<div id="coreAnswer">'+info("分点背诵与建议得分词",'<ol class="numberList">'+join(c.points,s=>'<li>'+s+'</li>')+'</ol>'+hint('<b>建议得分词</b>　'+c.keys)+assess(key))+'</div>'+
  info("通俗理解与教材原句",'<p>'+c.plain+'</p><blockquote>“'+c.quote+'”<small>教材原句　印'+(Number(c.qp)-2)+' / PDF'+c.qp+'</small></blockquote><p><b>优先理由</b>　'+c.why+'</p>')+
  info("简答、论述、材料三种写法",fact("简答 · 10 分",'<b>'+c.short+'</b><p>'+join(c.points,(s,i)=>'①②③④⑤⑥'[i]+s)+'</p>')+fact("论述 · 15 分",'<b>'+c.long+'</b><p>'+c.essay+'</p>')+fact('材料示范',c.application)+fact("换问法",c.variants.join('<br>')))+
  info("易混概念与关联题",'<p>'+c.err+'</p><div class="md">'+c.supp_html+'</div>')+
  info("真题与时政依据",'<p class="dim">同组角度可交叉。频率按计分主考点单独统计。</p>'+join(D.past.filter(q=>q.card.includes(c.id)),q=>nav('past',String(D.past.indexOf(q)+1),'<b>'+q.label+' · '+q.points+'分</b>　'+q.summary,'sourceRow'))+(c.history.length?'':'独立主考点未见，秋卷二4为干扰项关联。')+fact("时政运用",c.connect+links('topics',[c.tid])))+memo(key)+near('cards',D.cards.map(x=>x.id),id);
 }
 let xs=D.cards.filter(c=>(!q.grade||c.level===q.grade)&&(!q.state||q.state==='due'&&due('cards.'+c.id)||q.state==='done'&&S.rating['cards.'+c.id]?.ok));
 return hdr("核心背诵","6 张 S 级与 15 张 A 级。先读题，想不起来时再看速记或完整答案。")+
 '<div class="tools">'+tabs('grade',['全部','S','A'])+select("state",[["全部","全部进度"],["due","待学或到期"],["done","已掌握"]])+'</div>'+
 (xs.length?'<div class="grid">'+join(xs,c=>'<article class="panel studyCard"><div class="lineTitle">'+chip(c.id,c.level.toLowerCase())+rating("cards",c.id)+star('cards.'+c.id)+'</div><a href="#cards/'+c.id+'"><h2>'+c.title+'</h2><p>'+c.short+'</p></a><div class="tinyline"><span>'+c.location+'</span>'+nav('cards',c.id,'自测 →','textlink')+'</div></article>')+'</div>':blank())
}
function quick(){
 let xs=D.quick.filter(x=>(!route.q.item||x.id===route.q.item)&&(!route.q.grade||x.id[0]===route.q.grade));
 return hdr('冲刺三十项','点击考点，核对自己背出的关键词。N 表示06数字表中的补充项。')+tabs("grade",["全部","S","A",["N","补充"]])+paginate(xs,c=>info(chip(c.id,c.id[0].toLowerCase())+' '+c.title,'<p>'+c.text+'</p><div class="tinyline"><span>'+c.loc+'</span>'+nav(c.id[0]==='N'?'mix':'cards',c.id[0]==='N'?'':c.id,'去展开 →','textlink',c.id[0]==='N'?{kind:'numbers',item:c.id.slice(1)}:{})+'</div>',!!route.q.item),30)
}
function predlist(){
 let {id,q}=route,u=D.pred.find(t=>t.id===id);
 if(u){
  let mat=join(u.material,(m,j)=>fact('材料'+'一二'[j],m));
  let qs=join(u.questions,(v,j)=>'<h3>'+(mat?'（'+(j+1)+'）':'')+v+'</h3>');
  let key='pred.'+id;
  return back("pred","主观题目录")+'<div class="lineTitle">'+chip(id,'a')+chip(u.rank)+chip(u.kind+' '+u.score+' 分')+star(key)+'</div>'+hdr(u.title,'预测训练 · 教材归纳作答，分值供自测。')+
   '<div class="panel prompt">'+mat+qs+'</div>'+info('提纲提示',u.memo)+
   join(u.answers,(a,j)=>info((mat?'第'+(j+1)+'问':'')+'参考答案', '<p>'+a+'</p>'))+
   info("得分词、变式与常见失分",hint(u.keys)+fact("换个问法",u.variants.join('<br>'))+fact("审题检查",u.tip))+
   info("真题、教材、时政与命题逻辑",fact("历史依据",u.history)+fact("教材",u.location+links("cards",u.codes))+fact("时政",links("topics",u.tids))+fact("命题逻辑",u.logic))+
   assess(key)+memo(key)+near("pred",D.pred.map(q=>q.id),id);
 }
 let xs=q.rank==="top"?D.sets.focus.map(id=>D.pred.find(u=>u.id===id)):D.pred.filter(u=>!q.rank||q.rank===u.rank);
 xs=xs.filter(u=>!q.kind||q.kind===u.kind);
 return hdr("主观预测","15 道简答、10 道论述分问、8 组双问材料。梯队表示准备次序。")+
 '<div class="tools">'+tabs("rank",["全部",["top","最终十题"],"第一梯队","第二梯队","第三梯队"])+select("kind",[["全部","全部题型"],["简答","简答"],["论述","论述分问"],["材料分析","材料分析"]])+'</div>'+
 paginate(xs,u=>'<article class="panel compact"><div class="lineTitle">'+chip(u.id,'a')+chip(u.rank)+chip(u.kind+' '+u.score+' 分')+rating("pred",u.id)+star("pred."+u.id)+'</div><a href="#pred/'+u.id+'"><h3>'+u.title+'</h3><p>'+u.questions.join('　')+'</p></a><div class="tinyline"><span>关联 '+u.codes.join(' · ')+'</span>'+nav('pred',u.id,'作答与解析 →','textlink')+'</div></article>');
}
function topicPage(){
 let {id,q}=route,u=D.topics.find(t=>t.id===id);
 if(u){
  let key='topics.'+id;
  return back("topics","时政目录")+'<div class="lineTitle">'+chip(id,'s')+chip(u.priority?'复习顺序 '+u.priority:'补充专题')+star(key)+'</div>'+hdr(u.title,u.date)+
   block('公开事实','<p>'+u.fact+'</p>'+fact('意义',u.meaning)+fact('教材位置',u.basis+'（PDF页）')+fact('关联理论',u.theory))+
   '<div class="recall"><div class="eyebrow">预测设问　/　'+u.style+'</div><h2>'+u.question+'</h2></div>'+
   info('展开参考答案','<p>'+u.answer+'</p>'+assess(key))+
   info("应背表述与易错项",hint(u.remember)+fact("易错",u.trap),true)+
   info("为什么值得练",u.reason)+info("官方来源与发布日期",join(u.sources,x=>'<p>'+esc(x.source)+'　'+deep(x)+'</p>'),true)+memo(key)+near('topics',D.topics.map(x=>x.id),id)
 }
 let xs=D.topics.filter(t=>!q.kind||(q.kind==="top"?!!t.priority:!t.priority));
 return hdr("时政与教材","检索至 2026 年 12 月 15 日。点击专题看事实、可能设问与官方网页。命题截止日未知。")+tabs("kind",["全部",["top","优先十题"],["more","补充专题"]])+paginate(xs,t=>'<article class="panel compact"><div class="lineTitle">'+chip(t.id,'s')+'<span class="dim">'+t.date+'</span>'+star("topics."+t.id)+'</div><a href="#topics/'+t.id+'"><h3>'+t.title+'</h3><p>'+t.summary+'。</p></a><div class="tinyline"><span>'+t.theory+'</span>'+nav('topics',t.id,'查看材料 →','textlink')+'</div></article>',10)
}
function choicePaper(){
 let {id,q}=route,one=D.choice.find(x=>x.id===id),xs=q.state==="session"?S.practice.map(id=>D.choice.find(t=>t.id===id)).filter(t=>t&&(!q.kind||t.type===q.kind)):D.choice.filter(x=>(!q.kind||x.type===q.kind)&&(!q.state||q.state==='wrong'&&S.quiz[x.id]&&!S.quiz[x.id].correct||q.state==='fresh'&&!S.quiz[x.id]||q.state==='ok'&&S.quiz[x.id]?.correct));
 const day=dayGroup(q.day);
 if(one)xs=[one];else if(day)xs=xs.filter(x=>day.ids.includes(x.id));
 let tried=D.choice.filter(x=>S.quiz[x.id]);
 let prof=one?back('choice','客观题目录'):hdr('客观自测','单选 50 道，多选 20 道，判断 30 道。提交后查看解析。多选只在全部选对时计为正确。')+
  '<div class="scoreline"><b id="tried">已练 '+tried.length+' / 100</b><span id="correct">上次答对 '+tried.filter(x=>S.quiz[x.id].correct).length+' 道</span>'+action("sample","","随机练 10 题","primary")+'</div>'+
  '<div class="tools">'+tabs("kind",["全部","单选","多选","判断"])+select("state",[["全部","全部状态"],["wrong","上次答错"],["fresh","尚未练习"],["ok","上次答对"],...(!day&&S.practice.length?[["session","本轮十题"]]:[])])+'</div>';
 if(day)prof+=hint('<b>'+day.name+'</b>　<span id="dayDone">'+day.ids.filter(x=>S.quiz[x]).length+' / '+day.ids.length+' 题已练，'+day.ids.filter(x=>S.quiz[x]?.correct).length+' 道答对。</span>'+nav('plan','','回到计划','textlink',{n:String(day.index)})+'　'+nav('choice','','全部练习','textlink'));
 if(q.state==='session')prof+=hint('本轮随机题共 '+xs.length+' 道。'+nav('choice','','退出本轮','textlink'));
 return prof+paginate(xs,t=>{
  let v=S.quiz[t.id],pr=v?chip(v.correct?'上次答对':'上次答错',v.correct?'done':'mistake'):'';
  return '<article class="panel quiz" id="obj-'+t.id+'"><div class="lineTitle">'+chip(t.id,'a')+chip(t.type)+pr+star('choice.'+t.id)+'</div><h3>'+t.q+'</h3><div class="attempt">'+options(t,t.id)+action('check',t.id,'提交作答','primary')+'</div><div class="why"></div></article>'
 },10)+(one?near('choice',D.choice.map(t=>t.id),id):"")
}
function options(t,id,current=""){
 let judge=t.type==='判断',many=t.type==='多选';
 return '<fieldset><legend class="sr">'+esc(t.type)+esc(t.q)+'</legend>'+join(judge?['对','错']:t.options,(s,j)=>{
 let k=judge?s:'ABCD'[j];
 return '<label class="option"><input type="'+(many?'checkbox':'radio')+'" value="'+k+'" name="opt-'+id+'" '+(current.includes(k)?'checked':'')+'>'+(judge?'':'<b>'+k+'</b>')+'<span>'+esc(s)+'</span></label>'})+'</fieldset>'
}
function check(id){
 let item=$('#obj-'+id),x=D.choice.find(v=>v.id===id),v=Array.from(item.querySelectorAll('input:checked')).map(e=>e.value).join('');
 if(!v){msg('请先选择答案');return}
 let correct=x.answer===v;
 S.quiz[id]={v,correct,at:tm(),count:(Number(S.quiz[id]?.count)||0)+1};save();quizProgress();
 item.querySelectorAll('input').forEach(e=>{
  e.disabled=true;e.closest('label').classList.toggle('right',x.answer.includes(e.value));if(e.checked&&!x.answer.includes(e.value))e.closest('label').classList.add('wrong')});
 item.querySelector('.attempt button').hidden=true;
 item.querySelector('.why').innerHTML=hint('<b>'+(correct?'回答正确':'再看一下')+'　·　参考 '+x.answer+'　/　你的答案 '+v+'</b><p>'+x.analysis+'</p>',correct?'':'bad')+fact("对应考点",x.topic)+fact("教材位置",x.basis)+fact("命题理由",x.reason)+corpusLink(x.basis)+links("topics",x.basis.match(/T\d{2}/g)||[])+action('retry',id,'重做','soft');
 item.querySelector('.lineTitle').innerHTML=chip(id,'a')+chip(x.type)+chip(correct?'已答对':'待巩固',correct?'done':'mistake')+star('choice.'+id)
}

const chapterSelect=(book=false)=>select('chapter',[['全部','全部章节'],...D.stat.chapters.filter(t=>!book||t.chapter<18).map(t=>[t.chapter,t.name])]);
function historyPage(){
 let {q,id}=route,one=D.past[Number(id)-1];
 let xs=one?[one]:D.past.filter(t=>(!q.chapter||String(t.chapter)===q.chapter)&&(!q.year||q.year===t.year)&&(!q.kind||t.type===q.kind)&&(!q.grade||q.grade===t.tag)&&(!q.topic||t.topic===q.topic));
 let panel=one?back("past","逐题目录"):hdr("逐题分析","190 个作答单元，189 条计分记录，共 290 分。题干为归纳，汇编原键与复习建议分列。")+
  tabs("year",["全部",["2023","23—24 春"],["2024","24—25 春"],["2025","25—26 秋"]])+
  '<div class="tools">'+chapterSelect()+select("kind",[["全部","全部题型"],...D.stat.types.map(t=>[t.type,t.type])])+select("grade",[["全部","全等级"],...["S","A","B","C"].map(k=>[k,k+" 级"])])+nav("past","","重置","textlink")+'</div>'+
  (q.topic?hint('主考点　'+esc(q.topic)):"")+
  '<div class="tinyline"><span>筛选合计 '+xs.reduce((v,t)=>v+t.points,0)+' 分 · '+xs.reduce((v,t)=>v+t.units,0)+' 问</span>'+nav("stats","","看统计 →","textlink")+'</div>';
 return panel+paginate(xs,t=>{
  let id=D.past.indexOf(t)+1;
  return '<article class="panel compact"><div class="lineTitle">'+chip(t.label,'s')+chip(t.type+' '+t.points+' 分')+chip(t.tag+' 级')+star('past.'+id)+'</div><h3>'+t.summary+'</h3>'+
  '<div class="low">'+t.name+'　'+t.section+'　'+t.location+'</div><div class="btnline">'+join(t.paper.split("-"),p=>nav("photo",p,"汇编页 · "+p,"mini"))+nav("read",t.pdf.match(/\d+/)[0],"同页考点","mini")+'</div>'+
   info('参考答案与逐项分析',hint('<b>建议答案</b>　'+t.answer)+fact(t.points>1?'作答要点':'选项分析',t.analysis)+fact("原汇编",t.raw)+fact('采用依据',t.basis)+fact("涉及考点",t.topic+'　·　'+t.secondary)+fact("考法",t.method+(t.trap?'　·　'+t.trap:""))+fact("题面来源",t.source)+links('cards',t.card),!!one)+'</article>'
 })+(one?near("past",D.past.map((_,j)=>String(j+1)),id):'')
}
function table(head,rows){return '<div class="scrollbox"><table><thead><tr>'+join(head,x=>'<th>'+x+'</th>')+'</tr></thead><tbody>'+join(rows,row=>'<tr>'+join(row,x=>'<td>'+x+'</td>')+'</tr>')+'</tbody></table></div>'}
function articles(xs){return '<div class="articles">'+join(xs,(q,i)=>info(q.title,'<div class="md">'+q.html+'</div>',i===0))+'</div>'}
function statistics(){
 let {q}=route;
 let h=hdr("频率与分值","分值按主要考点归属，跨章无法拆分的分数单列。三套样本不能推导命中率。")+tabs('view',[["全部","章节分布"],["topic","考点热力"],["type","题型结构"],["trend","命题分析"]]);
 if(q.view==="trend")return h+articles(D.trends)
 if(q.view==='type')return h+table(["题型","23—24 春","24—25 春","25—26 秋","等权平均","问数"],D.stat.types.map(x=>[x.type,...x.values,(100*x.mean).toFixed(1)+'%',x.units]))+hint('两套春卷的末题叫论述，秋卷叫材料分析，均有材料、两问共30分。平均占比为逐卷按各自满分计算后取平均。');
 if(q.view==='topic'){
 let xs=D.stat.topics.filter(t=>(!q.grade||t.level===q.grade)&&(!q.times||t.span===Number(q.times)));
 return h+'<div class="tools">'+tabs("grade",["全部","S","A","B","C"])+select("times",[["全部","全部出现学年数"],["3","三学年"],["2","两学年"],["1","一学年"]])+'</div>'+hint('🔴 论述或材料　🟠 简答　🟡 客观　⚪ 未直接计分。点击考点查原题。')+table(["主考点","等级","23春¹","24春¹","25秋¹","学年","次数","总分"],xs.map(x=>[nav("past","",x.topic,"textlink",{topic:x.topic}),x.level,...x.heat,x.span,x.count,x.points]))+'<p class="dim">¹ 数字表示学年起始年，23春代表2023—2024学年春季。同一题不重复记分。</p>'
 }
 return table(["教材章节","23—24春","24—25春","25—26秋","合计","总占比","主观分","学年"],D.stat.chapters.map(x=>[nav("past","",x.name,"textlink",{chapter:String(x.chapter)}),...x.values,'<b>'+x.points+'</b>',(100*x.points/290).toFixed(1)+'%',x.sub,x.span]))+hint('点章名筛选历史题。第2、5、6章共122分，占290分的42.1%。秋卷只按可见的90分计入。')
}
function syllabus(){
 let {q}=route,xs=D.book.filter(t=>(!q.chapter||q.chapter===String(t.chapter))&&(!q.grade||q.grade===t.priority[0])&&(!q.item||t.pdf===Number(q.item)));
 let a=hdr("教材索引","原教材 369 页，17 章、56 节、181 目。印刷页与 PDF 页分列，页段交叠不等同于直接考查。")+
 jumpForm()+'<div class="tools">'+chapterSelect(true)+tabs("grade",["全部","S","A","B","C"])+nav('book','','重置','textlink')+'</div>';
 if(q.chapter!==undefined){
 let e=D.exercise.filter(t=>t.chapter===Number(q.chapter));
 if(e.length)a+=info("这一章的课后思考题",'<ol>'+join(e,x=>'<li>'+x.question+'　<small>印'+x.printed+' / PDF'+x.pdf+'</small></li>')+'</ol>')
 }
 return a+paginate(xs,t=>'<article class="panel compact"><div class="lineTitle">'+chip(t.priority,t.priority[0].toLowerCase())+'<span class="dim">'+t.chapter_title+'　'+(t.chapter?t.section_title:'')+'</span></div><h3>'+t.title+'</h3><p>'+t.detail+'</p><div class="tinyline"><a class="source" href="#read/'+t.pdf+'">'+t.page_label+'</a>'+(t.priority.length>1?nav('cards',t.priority,'复习 '+t.priority,'mini'):nav('past','','查本章真题','textlink',{chapter:String(t.chapter)}))+'</div></article>')
}
function mix(){
 let {q}=route,k=["pairs","keywords","numbers","extra"].includes(q.kind)?q.kind:'pairs';
 let head=hdr("客观易混","先遮住答案，用一句话说清区别。编号沿用06客观题专项。")+tabs('kind',[['pairs','50 组易混'],['numbers','100 组数字'],['keywords','115 个关键词'],["extra","真题与新表述"]],"pairs");
 if(k==='extra')return head+articles(D.extra);
 let a=D.meta[k].map((x,j)=>({x,j:j+1})).filter(r=>!q.item||r.j===Number(q.item));
 if(q.item)head+=nav('mix','','返回整表','backlink',{kind:k});
 return head+paginate(a,({x,j})=>{
 let id=k+'.'+j;
 let h=k==='numbers'?x[0]:k==='pairs'?x[0]+'　/　'+x[1]:x[0],s=k==='numbers'?fact('完整内容',x[1])+fact('含义',x[2])+fact('速记',x[3])+fact('自测',x[4])+fact('易错',x[5]):k==='pairs'?fact('核心区别',x[2])+fact('易错',x[3])+fact('记忆',x[4]):fact('正确对应',x[1])+fact('易混',x[2])+fact('区分',x[3]);
 return info(chip(two(j))+' '+h,s+'<div class="tinyline">'+x.at(-1)+star(id)+'</div>'+assess(id),!!q.item)
 })
}
function plan(){
 let names=Object.keys(D.plans),idx=names.findIndex((n,i)=>String(i)===route.q.n);
 if(idx===-1)idx=S.plan;else {S.plan=idx;save()}
 let rows=D.plans[names[idx]],done=rows.filter((x,i)=>S.daily[idx+'.'+i]).length;
 return hdr('按剩余时间复习','选择一套安排。第1天从今天算起。标注的模考时长是练习建议。')+
 tabs('n',names.map((v,i)=>[String(i),['14 天','7 天','3 天','24 小时','2 小时'][i]]),String(idx))+
 '<div class="scoreline"><b>'+names[idx]+'</b><span id="planDone">已完成 '+done+' / '+rows.length+'</span></div>'+
 '<div class="stack">'+join(rows,([when,what,cols,time,goal,task],i)=>{
 let code=idx+'.'+i;
 return '<article class="panel compact"><div class="lineTitle"><label class="chk"><input type="checkbox" data-step="'+code+'" '+(S.daily[code]?'checked':'')+'> '+when+'</label>'+chip(time+' 分钟')+'</div><h3>'+what+'</h3>'+fact("复习范围",cols)+fact("掌握标准",goal)+fact("自测",task)+
 '<div class="btnline">'+dayNav(code)+'</div></article>'
 })+'</div>'+hint('S、A 为背诵卡，T 为时政，J、L、C 为主观，D、M、P 为客观。每日的客观题已按编号分组，答题记录计入总进度。选择 14 天或 7 天计划均可练完 100 道。')
}

function mockObj(k,n){
 let x=D.papers[k].obj[n];let i=x.type==='判断'?n-44:x.type==='单选'?n+1:n-29;
 return {...x,n,i,val:x.type==='多选'?1:.5,label:({单选:'一',多选:'二',判断:'三'})[x.type]+i}
}
const timeFmt=n=>Math.floor(n/60)+":"+two(n%60);
function mstate(k){
 let m=S.mock[k];
 if(!m||typeof m!=='object'||!m.obj||!m.essay||!m.self)S.mock[k]={obj:{},essay:{},self:{},total:0,start:0,done:false};
 return S.mock[k]
}
function elapsed(m){return Math.max(0,Math.floor((Number(m.total)||0)+(m.start?(tm()-Number(m.start))/1000:0)))}
function mockscore(k){
 let m=mstate(k),data=D.papers[k];
 let answered=data.obj.filter((t,i)=>m.obj[i]).length,correct=data.obj.reduce((v,t,i)=>v+(m.obj[i]===t.answer?mockObj(k,i).val:0),0);
 let sub=[...data.sub.short,...data.sub.long].reduce((z,x,i)=>z+Math.max(0,Math.min(x.score,Number(m.self[i])||0)),0);
 let checked=[0,1,2,3,4].filter(i=>m.self[i]!==undefined&&m.self[i]!=="").length;
 return {answered,correct,sub,checked,all:correct+sub}
}
function board(k){
 let m=mstate(k),sc=mockscore(k);
 let n=D.papers[k].obj.length,ref=k==="A"?100:90;
 if(m.done)return '<b>客观 '+sc.correct+' / '+(ref-60)+'</b><span>主观 '+sc.sub+' / 60</span><b>'+(sc.checked===5?'合计 '+sc.all+' / '+ref+'　'+(100*sc.all/ref).toFixed(1)+'%':'待评 '+(5-sc.checked)+' 问')+'</b><small>用时 '+timeFmt(elapsed(m))+'</small>'+action('archive',k,'导出作答','soft')+action('resetPaper',k,'重考','soft');
 return '<b>'+k+' 卷</b><span>客观 '+sc.answered+'/'+n+'　主观 '+[0,1,2,3,4].filter(i=>String(m.essay[i]||"").trim()).length+'/5</span><b class="timer" id="timer">'+timeFmt(elapsed(m))+'</b>'+action('timer',k,m.start?'暂停计时':'开始计时','soft')+action('finish',k,'交卷','primary')
}
function updateBoard(k){if($('#board'))$('#board').innerHTML=board(k);if($('#diagnosis'))$('#diagnosis').innerHTML=rundown(k)}
function paper(){
 let k=route.id;
 if(!['A','B'].includes(k)){
  return hdr('模拟考场','整卷作答，交卷后显示解析。客观题自动计分，主观题按分项自评。计时仅供参考，到时不会自动交卷。')+
  '<div class="grid">'+join(['A','B'],k=>{
   let m=mstate(k),q=mockscore(k),a=k==="A";
   return '<article class="panel paperChoice"><div class="overline">模拟 '+k+'　/　'+(a?'按春卷':'按秋卷')+'</div><h2>'+(a?'核心高频考点卷':'时政综合预测卷')+'</h2><h1>'+(a?'100':'90')+'<small> 分</small></h1><p>单选 30　多选 15　'+(a?'判断 20':'无判断')+'<br>简答 3　'+(a?'论述':'材料分析')+' 2 问</p><div class="tinyline">建议 '+(a?100:90)+' 分钟　·　'+(m.done?'已交卷，客观 '+q.correct+' 分':'已选 '+q.answered+' 题')+'</div>'+nav('paper',k,m.done?'复盘作答':q.answered||m.start?'继续作答':'打开试卷','primary')+'</article>'
  })+'</div>'+hint('如需在纸上模拟，打开同套资料中的10或11，答案单列在12。计时按自然时间累计，离开页面前可暂停。')
 }
 let m=mstate(k),data=D.papers[k],short=k==='A'?'四':'三',long=k==='A'?'五':'四';
 let h=back('paper','选择试卷')+hdr('模拟 '+k+' 卷',m.done?'已交卷。按参考要点核定每一问的分数，填完五问再看合计。':'多选题全对得分。尚未提交时可以修改，答题进度保存在当前浏览器。')+
 '<div id="board" class="board">'+board(k)+'</div>'+(m.done?'<section class="panel" id="diagnosis">'+rundown(k)+'</section>':'');
 let xs=[...data.obj.map((x,i)=>mockObj(k,i))];
 let links=['单选','多选',...(k==="A"?['判断']:[]),'简答',k==='A'?'论述':'材料分析'];
 h+='<div class="tools">'+join(links,(name,i)=>action("jump","part"+i,name,"mini"))+'</div>';
 h+=join(xs,t=>{
  let f=t.i===1?'<h2 class="partTitle" id="part'+(links.indexOf(t.type))+'">'+t.label[0]+'、'+t.type+'题　<small>每题 '+t.val+' 分</small></h2>':'';
  let v=String(m.obj[t.n]??'');
  return f+'<article class="panel compact mockObj" id="mq'+t.n+'" data-mq="'+t.n+'"><h3>'+t.i+'. '+t.q+'</h3>'+options(t,'m'+t.n,v)+(m.done?hint('<b>作答 '+(v?esc(v):'未答')+'　/　参考 '+t.answer+'　·　'+(v===t.answer?t.val:0)+' 分</b><p>'+t.analysis+'</p>',v===t.answer?'':'bad')+fact("考点与出处",t.topic+'。'+t.basis)+fact('依据',t.reason)+corpusLink(t.basis):'')+'</article>';
 });
 function subbox(t,i){
  let body='<h3>'+(i<3?(i+1)+'. ':'（'+(i-2)+'）')+t.q+'（'+t.score+' 分）</h3><textarea aria-label="第'+(i+1)+'个主观问项" rows="'+(i<3?6:10)+'" maxlength="3500" data-sub="'+i+'" placeholder="在此作答或使用纸笔" '+(m.done?'readonly':'')+'>'+esc(m.essay[i]||'')+'</textarea>';
  if(m.done){
   body+=info("回答与评分点",'<p>'+t.answer+'</p>'+hint(join(t.rule,([n,s])=>'<p><b>'+n+' 分</b>　'+s+'</p>'))+fact("考点",t.topic+'　'+t.basis)+fact('依据',t.reason)+corpusLink(t.basis),true)+
    '<label class="self">本问自评　<input type="number" aria-label="第'+(i+1)+'问自评" min="0" max="'+t.score+'" step="0.5" data-self="'+i+'" value="'+esc(m.self[i]??"")+'"> / '+t.score+'</label>'
  }
  return '<article class="panel compact" id="sq'+i+'">'+body+'</article>';
 }
 h+='<h2 class="partTitle" id="part'+(links.length-2)+'">'+short+'、简答题</h2>'+join(data.sub.short,subbox);
 h+='<h2 class="partTitle" id="part'+(links.length-1)+'">'+long+'、'+links.at(-1)+'题</h2>'+block('阅读材料',join(data.sub.material,([a,s],i)=>fact("材料"+'一二三'[i],a+'<small>'+s+'</small>')))+join(data.sub.long,(x,i)=>subbox(x,i+3));
 return h+'<div class="btnline">'+(m.done?action('archive',k,'导出作答','primary'):action('finish',k,'确认交卷','primary'))+action('top','','回到卷首','soft')+'</div>'
}
function confirmBox(title,prompt,act,v,button="确认"){
 $('#modalBody').innerHTML='<h2>'+title+'</h2><p>'+prompt+'</p>'+action(act,v,button,'primary');
 $('#modal').showModal()
}
function stopClock(m){m.total=elapsed(m);m.start=0}
function exportPaper(k){
 let m=mstate(k),s=mockscore(k),p=D.papers[k];
 let out='# 模拟 '+k+' 卷作答\n\n用时 '+timeFmt(elapsed(m))+'，客观题 '+s.correct+' 分。'+(s.checked===5?'主观题自评 '+s.sub+' 分，合计 '+s.all+' 分。':'主观题自评未完成。')+'\n\n';
 out+=join(p.obj,(q,i)=>{let x=mockObj(k,i);return '## '+x.label+'　'+q.q+'\n\n作答 '+(m.obj[i]||'未答')+'，参考 '+q.answer+'。'+q.analysis+'\n\n'});
 out+=join([...p.sub.short,...p.sub.long],(t,i)=>'## '+t.q+'\n\n'+(m.essay[i]||'未填写')+'\n\n**自评**　'+(m.self[i]??'未评')+'/'+t.score+'\n\n**参考**　'+t.answer+'\n\n');
 download('模拟'+k+'作答_'+today()+'.md',out,"text/markdown")
}

function makeSearch(){
 const rows=[];
 function put(sec,id,title,body,hash,key,rank=""){
  let t=String(body).replace(/<[^>]+>|https?:\/\/[^\s)）"]+/g,' ').replace(/\s+/g,' ').trim();
  let txt=[id,title,t].join(" ").toLowerCase();
  rows.push({sec,id,title,body:t,hash,key,txt,rank})
 }
 D.cards.forEach(c=>put('cards',c.id,c.title,[c.short,c.long,c.location,c.keys,c.essay,c.memo,c.plain,c.application,c.points.join(''),c.supp,c.test,c.why,c.history.join('')].join(" "),url("cards",c.id),'cards.'+c.id,c.level));
 D.pred.forEach(t=>put('pred',t.id,t.questions.join(" "),[t.title,...t.material,t.keys,t.memo,t.answers.join(" "),t.history,t.location].join(' '),url('pred',t.id),'pred.'+t.id));
 D.choice.forEach(t=>put('choice',t.id,t.q,[t.topic,t.options.join(' '),t.analysis,t.basis].join(' '),url('choice',t.id),'choice.'+t.id));
 D.topics.forEach(t=>put('topics',t.id,t.title,[t.theory,t.fact,t.remember,t.trap,t.answer,t.question,t.date,t.sources.map(s=>s.title).join("")].join(" "),url('topics',t.id),'topics.'+t.id));
 D.past.forEach((q,i)=>put("past",q.label,q.summary,[q.topic,q.name,q.answer,q.analysis,q.secondary].join(" "),url('past',i+1),'past.'+(i+1),q.tag));
 D.book.forEach((x,i)=>put('book','PDF'+x.pdf,x.title,x.chapter_title+' '+x.section_title+' '+x.detail+' '+x.page_label,url('book','',{item:String(x.pdf)}),'book.'+i,x.priority[0]));
 D.exercise.forEach((q,i)=>put("book","练"+(i+1),q.question,D.chapters[q.chapter].title+" 思考题 印"+q.printed+" PDF"+q.pdf,url("book","",{chapter:String(q.chapter),ex:"1"}),"exercise."+i));
 for(let [name,prefix]of [['numbers','N'],['keywords','词'],['pairs','辨']])D.meta[name].forEach((x,i)=>put("mix",prefix+two(i+1),x[0]+(name==='pairs'?' / '+x[1]:''),x.slice(1).join(' '),url('mix','',{kind:name,item:String(i+1)}),name+'.'+(i+1)));
 D.skills.forEach((x,i)=>put('skills','方法'+i,x.title,x.html,url('skills','',{item:String(i)}),'skills.'+i));
 D.quick.forEach((x,i)=>put("quick",x.id,x.title,x.text,url('quick','',{item:x.id}),'quick.'+i));
 D.fulltext.forEach(x=>put('read','PDF'+x.pdf,D.chapters[x.chapter].title+'　印'+(x.pdf-2)+' / PDF'+x.pdf,x.text,url('read',x.pdf),'read.'+x.pdf));
 return rows
}
const index=makeSearch(),byKey=new Map(index.map(x=>[x.key,x]));
function result(x,t=''){
 let s=x.body;
 let i=t?s.toLowerCase().indexOf(t):-1;
 let f=Math.max(0,i-26);
 return '<a class="panel result" href="'+(x.sec==='read'&&t?url('read',x.id.slice(3),{s:t}):x.hash)+'"><div class="lineTitle">'+chip(titles[x.sec],'s')+chip(x.id)+(x.rank?chip(x.rank+' 级'):'')+'</div><h3>'+esc(x.title)+'</h3><p>'+(f?'…':'')+esc(s.slice(f,f+98))+(s.length>f+98?'…':'')+'</p></a>'
}
function searchpage(){
 let q=route.q,s=(q.s||"").trim().toLowerCase().slice(0,80);
 let terms=s.split(/\s+/).filter(Boolean);
 let xs=terms.length?index.filter(x=>terms.every(t=>x.txt.includes(t))):[];
 if(q.scope)xs=xs.filter(x=>x.sec===q.scope)
 if(q.grade)xs=xs.filter(x=>x.rank===q.grade)
 let size=x=>(x.id.toLowerCase()===s?0:x.title.toLowerCase().includes(s)?1:2);
 xs.sort((a,b)=>size(a)-size(b));
 return hdr('搜索结果',s?'“'+esc(s)+'”　·　按空格分隔的词需同时出现。':'输入关键词或题号，如“主体内容”“S04”“十三个方面成就”。')+
 '<div class="tools">'+select("scope",[["全部","全部栏目"],...['cards','mix','pred','topics','book','read','past','choice','skills','quick'].map(k=>[k,titles[k]])])+select("grade",[["全部","全部等级"],...["S","A","B","C"].map(k=>[k,k+" 级条目"])])+'</div>'+paginate(xs,t=>result(t,terms[0]))
}
function review(){
 let q=route.q,wrong=D.choice.filter(x=>S.quiz[x.id]&&!S.quiz[x.id].correct);
 let b=hdr("错题、收藏与笔记","只在当前浏览器记录。标为已掌握后，第 1、3、7 天依次安排回忆，答错可立即重练。")+tabs("kind",[["全部","客观错题 "+wrong.length],["miss","还需复习"],["due","到期回忆"],["stars","收藏"],["note","笔记"]]);
 if(!q.kind){
 return b+(wrong.length?'<div class="btnline">'+nav("choice","","开始重做","primary",{state:"wrong"})+'</div>'+paginate(wrong,x=>result(byKey.get('choice.'+x.id))):blank('目前没有客观错题。','提交后，尚未纠正的错题会保留在这里。')+nav("choice","","练客观题","primary"))
 }
 let rows=Object.keys(q.kind==='stars'?S.stars:q.kind==='note'?S.notes:S.rating).filter(k=>byKey.has(k)&&(q.kind==='stars'?S.stars[k]:q.kind==='note'?S.notes[k]:q.kind==='due'?S.rating[k]?.ok&&due(k):!S.rating[k]?.ok));
 return b+paginate(rows,k=>'<div>'+result(byKey.get(k))+(q.kind==='note'?'<div class="tip">'+esc(S.notes[k])+'</div>':'')+'</div>')
}
function docs(){
 return hdr('资料与进度','本页内置 189 条真题记录、181 个教材分目、复习卡和全部练习。页码入口展示关联摘要，公开版不含课本全文和原卷照片。查官方来源请联网，打开独立文件请保留仓库目录。')+
  block('保存记录','<p>'+(mem?'当前进度保存在本机浏览器。':'浏览器未允许持久保存，关闭页面前请导出。')+' 移动文件或换设备后，先导出记录，再在新设备导入。导入会替换本机进度。</p><div class="btnline">'+action('saveFile','','导出进度','primary')+action('openFile','','导入记录')+action('reset','','清除本机记录','soft warn')+'</div>')+
  block('资料范围','<p>依据2023年出版教材附件和三学年学生汇编。教材具体版次与印次未见版权页。封面手记提到第4、15、16章，未证实适用于本学期。三套样本没有校方评分细则、命题截止日期、正式考试时长或确认的A/B标记。</p><p>主件第3、4页重复，只统计一次。秋季补件个别边字裁缺，摘要未擅自恢复。24—25春论述两问只给合计30分，逐题分析合并一条。25—26秋单选第1题，汇编原键 B，按题干所限第一阶段建议 C。'+nav("past","140","查看勘误","textlink")+'</p><p>热力和分值属于历史统计，优先级与训练题为教学判断。模拟分值是自评口径，不能替代校方判分。</p>')+
  block('整套资料','<div class="list"><a class="row" href="./04_核心背诵手册/闭卷自测卡_单面折页.pdf" target="_blank" rel="noopener">'+chip('PDF','s')+'<span>另附　21 张单面折页自测卡</span>'+icon('arrow',15)+'</a>'+join(D.docs,x=>'<a class="row" href="'+esc(x.path)+'" target="_blank" rel="noopener">'+chip(x.format,'s')+'<span>'+esc(x.title)+'</span>'+icon('arrow',15)+'</a>')+'</div>')+
  block('本地使用','<p>桌面可按 / 进入搜索，手机从左上角打开目录。需要大字时切换右上角“字＋”。手机文件预览器如限制脚本，请用浏览器打开本地 HTML 文件。客观题提交才核分，模拟卷点击交卷才显示答案。主观题作答和笔记保存在设备上，请按需自行备份。</p>')
}
function download(name,text,type="application/json"){
 let href=URL.createObjectURL(new Blob([text],{type:type+";charset=utf-8"})),a=document.createElement("a");
 a.href=href;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(href),5000)
}
function navigation(show){
 document.body.classList.toggle('openMenu',show);$('#scrim').hidden=!show;
 $('#menuBtn').setAttribute("aria-expanded",String(show));$('#menuBtn').setAttribute('aria-label',show?'关闭目录':'打开目录')
}
function render(){
 route=hashInfo();let {p,id,q}=route;
 navigation(false);
 $('#menu').innerHTML=join(menu,([name,t,h])=>(h?'<div class="navlabel">'+h+'</div>':'')+'<a href="#'+name+'" '+(({read:'book',photo:'past'}[p]||p)===name?'aria-current="page"':'')+'>'+icon(name)+'<span>'+t+'</span></a>');
 $('#crumb').innerHTML='<span>期末复习</span><i>/</i><b>'+titles[p]+'</b>';
 document.title=titles[p]+' · 习思想期末复习';
 $('#search').value=p==="search"?(q.s||''):'';
 let handlers={read:fullpage,photo,home,cards:cardlist,pred:predlist,topics:topicPage,choice:choicePaper,stats:statistics,past:historyPage,book:syllabus,quick,mix,plan,paper,review,search:searchpage,docs,skills:()=>hdr('主观题答法','九类方法覆盖三套卷的15个主观问项。迁移题另标。')+articles(D.skills)};
 $('#main').innerHTML=handlers[p]();
 if(p==='paper'&&['A','B'].includes(id)&&mstate(id).done)$$(".mockObj input").forEach(t=>t.disabled=true);
 if(p==='skills'&&q.item&&$$('.articles details')[Number(q.item)]){
  $$('.articles details').forEach(t=>t.open=false);
  let target=$$('.articles details')[Number(q.item)];target.open=true;requestAnimationFrame(()=>target.scrollIntoView())
 }
 if(p==="book"&&q.ex&&$('#main details'))$('#main details').open=true;
 document.body.classList.toggle('big',!!S.font);foot();
 window.scrollTo(0,0);$('#main').focus({preventScroll:true});
}

function register(){
 window.addEventListener('hashchange',render);
 $('#scrim').onclick=()=>navigation(false);
 $('#menuBtn').onclick=()=>navigation(!document.body.classList.contains("openMenu"));
 $('#scale').onclick=()=>{S.font=S.font?0:1;document.body.classList.toggle('big',!!S.font);save();msg(S.font?'大号文字':'标准文字')};
 $('#finder').addEventListener('submit',e=>{e.preventDefault();let s=$('#search').value.trim();if(s)go('search','',{s});else go('home');$('#search').blur()});
 $('#search').addEventListener('search',e=>{if(!e.target.value&&route.p==='search')go('home')});
 document.addEventListener('keydown',e=>{
  if(e.key==='/'&&!e.ctrlKey&&!e.metaKey&&!/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)){e.preventDefault();$('#search').focus();$('#search').select()}
  if(e.key==="Escape")navigation(false)
 });
 document.addEventListener("click",e=>{
  if(e.target.closest("a"))navigation(false);
  let b=e.target.closest('[data-do]');if(!b)return;
  let a=b.dataset.do,v=b.dataset.v;
  if(a==='filter'){param(b.dataset.key,v);return}
  if(a==='star'){if(S.stars[v])delete S.stars[v];else S.stars[v]=true;save();b.outerHTML=star(v);return}
  if(a==='show'){let t=$('#'+v+' details');t.open=true;t.scrollIntoView({block:'nearest',behavior:'smooth'});t.querySelector('summary').focus({preventScroll:true});return}
  if(a==='miss'||a==='know'){
   const good=a==="know",old=S.rating[v];let n=good?Math.min(4,(Number(old?.n)||0)+1):0;
   if(good&&old?.day===today()&&old?.ok)n=old.n;
   let day=new Date();day.setDate(day.getDate()+[0,1,2,4,7][n]);day.setHours(0,0,0,0);
   S.rating[v]={ok:good,n,day:today(),next:day.getTime()};save();b.closest('.grade').outerHTML=assess(v);
   let title=$('.lineTitle .chip.done,.lineTitle .chip.mistake');
   if(title&&v.split('.')[0]===route.p)title.outerHTML=rating(route.p,route.id);
   msg(good?'记为已掌握，'+[0,1,2,4,7][n]+' 天后复测':'已加入待复习');return
  }
  if(a==="sample"){
   let xs=[...D.choice];for(let i=xs.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[xs[i],xs[j]]=[xs[j],xs[i]]}
   S.practice=xs.slice(0,10).map(t=>t.id);save();go("choice","",{state:"session"});return
  }
  if(a==="check"){check(v);return}
  if(a==="retry"){let t=$('#obj-'+v);t.querySelector('.attempt').innerHTML=options(D.choice.find(t=>t.id===v),v)+action('check',v,'提交作答','primary');t.querySelector('.why').innerHTML='';t.scrollIntoView({block:"nearest"});return}
  if(a==='jump'){$('#'+v)?.scrollIntoView();return}
  if(a==='top'){window.scrollTo(0,0);return}
  if(a==='timer'){let m=mstate(v);if(m.start)stopClock(m);else m.start=tm();save();updateBoard(v);return}
  if(a==='finish'){confirmBox('确认交卷', '已填 '+mockscore(v).answered+' 道客观题。交卷后可查阅解析和自评主观题，作答将被锁定。','submitPaper',v,'交卷核分');return}
  if(a==='resetPaper'){confirmBox('重新作答','将清除这套模拟卷的答题、计时与自评。可以先返回，导出旧记录。','again',v,'开始新一轮');return}
  if(a==='submitPaper'){let m=mstate(v);stopClock(m);m.done=true;save();$('#modal').close();render();return}
  if(a==='again'){delete S.mock[v];save();$('#modal').close();render();return}
  if(a==='archive'){exportPaper(v);return}
  if(a==='saveFile'){download("习思想复习记录_"+today()+".json",JSON.stringify(S,null,2));return}
  if(a==='openFile'){$('#import').click();return}
  if(a==='reset'){confirmBox("清除记录","只清除此浏览器为这份手册保存的进度、笔记及模拟卷作答。请先导出需要的记录。","realreset","","清除个人记录");return}
  if(a==='realreset'){S=emptyState();save();$('#modal').close();render();msg("个人记录已清除");return}
  if(a==='merge'&&pending){S=pending;pending=null;save();$('#modal').close();render();msg("已导入保存的进度");return}
 });
 document.addEventListener('change',e=>{
  let t=e.target;
  if(t.dataset.filter){param(t.dataset.filter,t.value);return}
  if(t.dataset.step){
   S.daily[t.dataset.step]=t.checked;save();$('#planDone').textContent="已完成 "+$$('[data-step]:checked').length+' / '+$$('[data-step]').length;return
  }
  let v=t.closest("[data-mq]");
  if(v){
   let k=route.id,m=mstate(k);if(!m.done){m.obj[v.dataset.mq]=Array.from(v.querySelectorAll('input:checked')).map(el=>el.value).join('');save();updateBoard(k)}
  }
  if(t.dataset.self!==undefined){
   let k=route.id,m=mstate(k),n=t.dataset.self;
   if(t.value==="")delete m.self[n];else {t.value=Math.min(Number(t.max),Math.max(0,Math.round(Number(t.value)*2)/2));m.self[n]=Number(t.value)}
   save();updateBoard(k)
  }
 });
 document.addEventListener('input',e=>{
  let t=e.target;
  if(t.dataset.note){S.notes[t.dataset.note]=t.value;save()}
  if(t.dataset.sub!==undefined&&!mstate(route.id).done){mstate(route.id).essay[t.dataset.sub]=t.value;save();updateBoard(route.id)}
 });
 let pending=null;
 $('#import').onchange=async e=>{
  let f=e.target.files[0];if(!f)return;
  try{
   if(f.size>3000000)throw Error();
   pending=cleanState(JSON.parse(await f.text()));
   confirmBox('导入记录','导入会覆盖当前浏览器中的记录。请确认这是自己之前导出的文件。','merge','','替换并导入')
  }catch{msg("无法读取，请选用本页导出的进度文件")}
  finally{e.target.value=""}
 };
 setInterval(()=>{if($('#timer')&&route.p==='paper')$('#timer').textContent=timeFmt(elapsed(mstate(route.id)))},1000)
}
register();render();

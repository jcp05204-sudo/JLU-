function fullpage(){
 const ix=Number(route.id)||3,t=D.fulltext[ix-3];
 if(!t)return blank('页码不在教材页序内。')+nav('book','','回到教材索引');
 let s=esc(t.text),term=(route.q.s||'').trim().split(/\s+/).filter(Boolean).sort((a,b)=>b.length-a.length)[0];
 if(term)s=s.split(esc(term)).join('<mark>'+esc(term)+'</mark>');
 s=s.replace(/。/g,'。<wbr>');
 let qs=D.past.filter(x=>x.pdf.split('、').some(r=>{let a=r.split(/[-–—]/).map(Number);return a[0]<=ix&&a.at(-1)>=ix})); 
 let codes=D.cards.filter(c=>c.pg.split('、').some(r=>{let a=r.split(/[-–—]/).map(Number);return a[0]<=ix&&a.at(-1)>=ix}));
 return back("book","教材索引")+'<div class="lineTitle">'+chip("印 "+(ix-2)+" / PDF "+ix,"s")+star("read."+ix)+'</div>'+hdr(D.chapters[t.chapter].title,'按所用版本的页码列出相关分目与复习提要。跨页条目在各页共用，详细表述请对照个人教材。')+
  (t.note?hint('<b>校读提示</b>　'+t.note,'bad'):'')+'<div class="panel reading">'+s+'</div>'+
  '<div class="turn">'+(ix>3?nav('read',ix-1,'← 上一页','soft',route.q):'<span></span>')+nav("book","","回到本章","textlink",{chapter:String(t.chapter)})+(ix<369?nav('read',ix+1,'下一页 →','primary',route.q):'<span></span>')+'</div>'+
  (codes.length?fact("关联卡片",links('cards',codes.map(c=>c.id))):'')+
  (qs.length?info('同页有 '+qs.length+' 条真题定位',join(qs,q=>nav('past',D.past.indexOf(q)+1,'<b>'+q.label+'</b>　'+q.summary,'sourceRow'))):'')+memo('read.'+ix)
}
function jumpForm(){
 return '<form id="goPage" class="tools"><select aria-label="选择页码口径" name="mode"><option value="0">PDF 页序</option><option value="2">印刷页码</option></select><input type="number" name="num" required placeholder="页码" min="1" max="369" aria-label="教材页码"><button class="soft">查本页考点</button></form>'
}
function photo(){
 const n=Number(route.id),m=D.photos[n];
 if(!m)return back('past','真题目录')+blank('页码不在汇编题目索引范围。');
 const qs=D.past.filter(t=>{let pp=t.paper.split('-').map(Number);return pp[0]<=n&&pp.at(-1)>=n});
 return back('past','逐题分析')+hdr(m.label+'　汇编第 '+n+' 页','本页列出对应题意和分值，点题目可查看解析。跨页题合并统计，页组间不累计分数。')+
 '<div class="tools">'+join(Object.keys(D.photos).filter(k=>D.photos[k].label===m.label),p=>nav('photo',p,p,String(n)===p?'primary':'soft'))+'</div>'+
 '<div class="resultcount">本页涉及 '+qs.length+' 条计分记录</div><div class="stack">'+join(qs,q=>nav('past',D.past.indexOf(q)+1,'<div class="lineTitle">'+chip(q.label,'s')+chip(q.type+'　'+q.points+' 分')+'</div><h3>'+esc(q.summary)+'</h3>','panel result pageRef'))+'</div>'+
 '<div class="turn">'+(D.photos[n-1]?.label===m.label?nav('photo',n-1,'← 上一页'):'<span></span>')+nav('past','','本卷题目','textlink',{year:qs[0].year})+(D.photos[n+1]?.label===m.label?nav('photo',n+1,'下一页 →','primary'):'<span></span>')+'</div>'
}

document.addEventListener('submit',e=>{
 if(e.target.id!=='goPage')return;
 e.preventDefault();let f=new FormData(e.target),n=Number(f.get("num"))+Number(f.get("mode"));
 if(n>=3&&n<=369&&Number.isInteger(n))go("read",String(n));else msg('可查印刷页 1–367 或 PDF 页序 3–369')
});

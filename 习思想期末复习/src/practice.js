// 复习日程的编号范围以结构化日程为依据。试卷自评只在交卷后显示。
function dayGroup(key){
 const m=/^([0-4])\.(\d{1,2})$/.exec(key||'');
 if(!m)return null;
 const a=Number(m[1]),b=Number(m[2]),titles=Object.keys(D.plans),row=D.plans[titles[a]][b];
 if(!row)return null;
 let got=new Set(),s=row.join(" ");
 for(let match of s.matchAll(/([SAJLCDMPT])(\d\d)(?:[—–-][SAJLCDMPT]?(\d\d))?/g)){
  let [_,tag,start,end]=match;
  for(let i=Number(start);i<=Number(end||start);i++)got.add(tag+two(i));
 }
 let all=[...got],ids=all.filter(k=>"DMP".includes(k[0])),rest=all.filter(k=>!"DMP".includes(k[0]));
 return {index:a,name:titles[a]+'　'+row[0],ids,rest,row}
}
function dayNav(key){
 let x=dayGroup(key);
 if(!x)return '';
 let s=join(x.rest,k=>nav('SA'.includes(k[0])?'cards':k[0]==='T'?'topics':'pred',k,k,"mini"));
 if(x.ids.length)s+=nav('choice','','练今天的 '+x.ids.length+' 题','mini choiceDay',{day:key});
 if(/最终十题|最后十题/.test(x.row.join('')))s+=nav('pred','','最终十题','mini',{rank:'top'});
 if(/整套模拟A|用A卷做/.test(x.row[1]))s+=nav('paper','A','模拟 A','mini');
 if(/整套模拟B|B卷闭卷/.test(x.row[1]))s+=nav('paper','B','模拟 B','mini');
 if(/11或10|10或11/.test(x.row[2]))s+=nav('paper','','模拟考场','mini');
 if(/错项|错题/.test(x.row[2]))s+=nav('review','','查错题','mini');
 if(/最后2小时/.test(x.row[0]))s+=nav('plan','','最后 120 分钟','mini',{n:"4"});
 return s;
}
function corpusLink(t){
 const r=t.match(/PDF\s*第?\s*([0-9、—–-]+)/);
 if(!r)return '';
 let nums=[...new Set(r[1].split('、').map(s=>s.match(/\d+/)?.[0]).filter(s=>s&&Number(s)>=3&&Number(s)<=369))];
 return join(nums,p=>nav('read',p,'查教材 PDF '+p,'mini'));
}
function quizProgress(){
 let all=D.choice.filter(x=>S.quiz[x.id]);
 if($('#tried'))$('#tried').textContent="已练 "+all.length+" / 100";
 if($('#correct'))$('#correct').textContent="上次答对 "+all.filter(x=>S.quiz[x.id].correct).length+" 道";
 let day=dayGroup(route.q.day);
 if($('#dayDone')&&day)$('#dayDone').textContent=day.ids.filter(x=>S.quiz[x]).length+' / '+day.ids.length+' 题已练，'+day.ids.filter(x=>S.quiz[x]?.correct).length+' 道答对。';
}
function rundown(k){
 const m=mstate(k),sc=mockscore(k),cap=k==='A'?100:90;
 if(!m.done)return '';
 let name=k==='A'?'论述':'材料分析',theory=k==='A'?['A01','S01','A06','S02','S02']:['A09','S05','A07','S03','S06'];
 let questions=[...D.papers[k].sub.short,...D.papers[k].sub.long],objects=D.papers[k].obj.map((_,i)=>mockObj(k,i));
 let groups=[{label:'客观题',score:sc.correct,max:cap-60,ref:(cap-60)*.9,done:true}];
 for(let [a,b,l] of [[0,3,'简答题'],[3,5,name]]){
  let n=0,v=0;for(let j=a;j<b;j++)if(m.self[j]!==undefined&&m.self[j]!==''){n++;v+=Number(m.self[j])||0}
  groups.push({label:l,score:v,max:30,ref:27,done:n===b-a})
 }
 let objective=objects.filter(t=>m.obj[t.n]!==t.answer),sub=questions.map((q,i)=>({...q,i,miss:q.score-Number(m.self[i])})).filter(x=>m.self[x.i]!==undefined&&m.self[x.i]!==""&&x.miss>0).sort((a,b)=>b.miss-a.miss);
 let d=cap*.9-sc.all;
 let title=sc.checked<5?'自评后对照分项目标':d>0?'离九成训练线还差 '+d+' 分':'本卷已达九成训练线';
 let html='<div class="lineTitle"><b>'+title+'</b>'+chip('训练线 '+(cap*.9)+' / '+cap,'s')+'</div><div class="subScores">'+join(groups,g=>'<div><small>'+g.label+'</small><b>'+(g.done?g.score+' / '+g.max:'待评')+'</b><small>目标 '+g.ref+' 分</small></div>')+'</div>';
 if(objective.length){
  html+='<p>客观题有 <b>'+objective.length+'</b> 道错答或未答。先查多选，逐项说明选或不选的理由。点题号看原题与解析。</p><div class="btnline">'+join(objective.sort((a,b)=>b.val-a.val),t=>action("jump","mq"+t.n,t.label,"mini"))+'</div>';
 }else html+='<p>客观题全对。下一轮试着解释每题最容易误选的一项。</p>';
 if(sub.length){
  let t=sub[0],i=t.i;
  html+='<p>主观题先改失分最多的一问。<b>'+t.topic+'</b> 还可争取 '+t.miss+' 分。先遮住答案重写提纲，再核对得分点。</p><div class="btnline">'+action('jump','sq'+i,'回看自评','mini')+nav('cards',theory[i],'复习 '+theory[i],'mini')+corpusLink(t.basis)+'</div>';
 }
 if(k==='B')html+='<p class="dim">本卷满分 90 分。81 分为九成训练线，校方是否换算待核。</p>';
 return html;
}

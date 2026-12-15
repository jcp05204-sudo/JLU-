"""用 Python 3.10+ 从 src 离线重建网页。不需要外部依赖，也不会下载数据。"""
from pathlib import Path
from collections import Counter
import json, re
base=Path(__file__).resolve().parent
root=base.parent
def read(f):return (base/f).read_text(encoding='utf8')
def check(x):
 assert len(x['past'])==189 and sum(q['units'] for q in x['past'])==190
 assert len(set((q['year'],q['num'])for q in x['past']))==189
 for year,num,marks in [('2023',70,100),('2024',70,100),('2025',50,90)]:
  qs=[q for q in x['past'] if q['year']==year]
  assert sum(t['points'] for t in qs)==marks and sum(t['units'] for t in qs)==num
 assert len(x['book'])==181 and len(x['cards'])==21
 assert len(x['stat']['topics'])==119 and len(x['topics'])==18
 assert Counter(q['type']for q in x['choice'])=={'单选':50,'多选':20,'判断':30}
 assert len(x['pred'])==33 and len(x['sets']['focus'])==10
 assert len(x['docs'])==14 and all((root/d['path']).is_file() for d in x['docs'])
 assert all(set(q)=={'src','label'} for q in x['photos'].values())
 assert len(x['fulltext'])==367 and len(x['photos'])==19
 assert [a['pdf']for a in x['fulltext']]==list(range(3,370))
 for k,v in x['papers'].items():
  sub=v['sub']['short']+v['sub']['long']
  assert len(sub)==5 and sum(q['score']for q in sub)==60
  assert all(sum(n for n,t in q['rule'])==q['score']for q in sub)
  assert len(v['obj'])=={'A':65,'B':45}[k]
def build():
 x=json.loads(read('content.json'))
 check(x)
 payload=json.dumps(x,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c')
 s=read('study.html').replace('/*@STYLE@*/',read('study.css')).replace('/*@SCRIPT@*/','\n'.join(read(f)for f in ['study.js','reader.js','practice.js'])).replace('/*@DATA@*/',payload)
 assert '/*@'not in s and '00_原始资料/'not in s and 'data:image/'not in s
 (root/'index.html').write_text(s,encoding='utf8',newline='\n')
 print('已生成 index.html 并检查题量、计分和资料路径。')
if __name__=='__main__':build()

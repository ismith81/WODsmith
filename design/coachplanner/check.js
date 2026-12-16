const fs=require('fs');
const DCLogic=class{constructor(){this.state={};this.props={}} setState(p){this.state=Object.assign({},this.state,p)}};
const load=f=>{const s=fs.readFileSync('project/'+f,'utf8');const body=s.slice(s.indexOf('<x-dc>'),s.indexOf('</x-dc>'));
 const bad=[];for(const t of ['div','span','aside','main','header','nav','button','label','p','a','sc-if','sc-for','svg','h1','h2','table','thead','tbody','tr','th','td','select','option','fieldset','legend','textarea','strong']){const o=(body.match(new RegExp('<'+t+'[\\s>]','g'))||[]).length,c=(body.match(new RegExp('</'+t+'>','g'))||[]).length;if(o!==c)bad.push(t+' '+o+'/'+c);}
 const code=s.slice(s.indexOf('class Component'),s.lastIndexOf('</script>'));
 const C=new Function('DCLogic','window',code+';return Component;')(DCLogic,undefined);const inst=new C();
 // top-level holes not inside sc-for scopes
 const scoped=new Set(); (body.match(/as="(\w+)"/g)||[]).forEach(m=>scoped.add(m.slice(4,-1))); scoped.add('\$index');
 const holes=[...new Set((body.match(/\{\{\s*([\w.$]+)\s*\}\}/g)||[]).map(h=>h.replace(/[{}\s]/g,'').split('.')[0]))].filter(h=>!['true','false'].includes(h)&&!scoped.has(h));
 const v=inst.renderVals();
 console.log(f, s.length, bad.length?'UNBALANCED '+bad.join(','):'balanced','missing:',holes.filter(h=>!(h in v)).join(',')||'none');
 return {inst,r:()=>inst.renderVals()};
};
let {inst,r}=load('JaarNieuw.dc.html');let v=r();
console.log(' jaar cols',v.cols.map(c=>c.weeks.length).join('/'),'w20',JSON.stringify(v.cols[1].weeks[1].cells[3]),'w6 bar',v.cols[0].weeks[5].bar,v.cols[0].weeks[5].blok);
v.cols[1].weeks[1].enter();v=r();console.log(' hover w20',v.cols[1].weeks[1].hov,v.cols[1].weeks[1].title,v.cols[1].weeks[1].lines.map(l=>l.d+' '+l.t).join(' | '));
({inst,r}=load('OpzetNieuw.dc.html'));v=r();console.log(' opzet secs',v.secs.map(x=>x.cls).join(','),v.secMomenten);
v.secs.find(x=>x.label==='Weekritme').go();v=r();v.rows[4].cells[5].pick();v=r();const c=v.rows[4].cells[5];console.log(' ritme open',c.open,c.label,c.side);
v.secs.find(x=>x.label==='Kracht/Skill-blokken').go();v=r();v.blocks[2].pick();v=r();console.log(' blok',v.blk.naam,v.blk.rows.length);
v.secs.find(x=>x.label==='Regels').go();v=r();v.rules[3].st[0].go();v=r();console.log(' regel 4',v.rules[3].stand,v.rules[0].num);
({inst,r}=load('WodsNieuw.dc.html'));v=r();console.log(' wods items',v.items.length,'cur',v.cur.naam,'segs line2',JSON.stringify(v.cur.lines[2].segs));
v.filters[2].go();v=r();console.log(' jubileum',v.items.map(i=>i.naam).join(','));v.items[0].pick();v=r();console.log(' sel',v.cur.naam,v.cur.lines[3].segs.map(g=>g.cls+':'+g.t).join('|'));
v.filters[4].go();v=r();v.items[0].pick();v=r();console.log(' kerst noText',v.noText);
({inst,r}=load('BewegingenNieuw.dc.html'));v=r();console.log(' bew',v.count,v.groups.map(g=>g.cat+g.n).join(','));
v.setQ({target:{value:'squat'}});v=r();console.log(' zoek squat',v.groups.map(g=>g.cat+':'+g.rows.map(x=>x.naam).join('+')).join(' '));
v.groups[0].rows[0].pick();v=r();console.log(' panel',v.panelOpen,v.p.title,v.p.cat,v.p.lessen.map(l=>l.naam+'='+l.on).join(','));
v.p.lessen[1].flip();v=r();console.log(' 50+ aan',v.p.lessen[1].on);v.groups[0].rows[0].flip();v=r();console.log(' uit',v.count,v.groups[0].rows[0].cls);
v.newMove();v=r();console.log(' nieuw',v.p.title,v.p.cat,v.p.lijkt);

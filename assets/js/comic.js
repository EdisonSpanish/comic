/* Chispa en Río Claro — lector viña a viñeta, ejercicios y progreso (compatible con el módulo de acceso: evento «ejercicio:terminado») */
(function(){'use strict';
var iniciado=false;
function $(s,c){return (c||document).querySelector(s)}
function $$(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s))}
function h(tag,at,kids){var e=document.createElement(tag);at=at||{};for(var k in at){if(k==='text')e.textContent=at[k];else if(k==='html')e.innerHTML=at[k];else e.setAttribute(k,at[k])}(kids||[]).forEach(function(c){e.appendChild(typeof c==='string'?document.createTextNode(c):c)});return e}
function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
function norm(s){return (s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-zñ0-9 ]/g,'').replace(/\s+/g,' ').trim()}
/* ---------- audio ---------- */
var reproductor=new Audio(),cola=[],alTerminar=null;
function sonar(src,fin){cola=[];reproductor.pause();reproductor.src=src;reproductor.onended=fin||null;reproductor.play()['catch'](function(){})}
function parar(){cola=[];reproductor.pause();reproductor.onended=null}
/* ---------- progreso ---------- */
var D,CAP,LS='chispa:';
function estado(){try{return JSON.parse(localStorage.getItem(LS+CAP)||'{}')}catch(e){return {}}}
function guardar(o){try{localStorage.setItem(LS+CAP,JSON.stringify(o))}catch(e){}}
function marcar(act,extra){var o=estado();if(o[act])return;o[act]=extra||1;guardar(o);pintarProgreso()}
function anuncia(key,titulo,num,aciertos,total,detalles){
  try{document.dispatchEvent(new CustomEvent('ejercicio:terminado',{detail:{ejercicio:CAP+'-'+key,titulo:titulo,numero:num,aciertos:aciertos,total:total,tema:'comic-chispa-'+CAP,tema_titulo:'Chispa · '+D.titulo,detalles:detalles,total_ejercicios:D.acts.length}}))}catch(e){}}
function pintarProgreso(){var o=estado(),n=0;D.acts.forEach(function(a){var li=$('.prog-lista li[data-act="'+a[0]+'"]');if(o[a[0]]){n++;li&&li.classList.add('hecho')}});
  var pct=Math.round(n/D.acts.length*100);$$('.barra-prog i').forEach(function(i){i.style.width=pct+'%'});
  $$('.prog-txt').forEach(function(p){p.textContent=n+' de '+D.acts.length+' actividades · '+pct+' %'+(n===D.acts.length?' 🎉 ¡Capítulo completo!':'')})}
/* ---------- lector ---------- */
function lector(){
  var L={};D.lineas.forEach(function(l){L[l.id]=l});
  var cur=0,modo='texto',vistas={},img=$('#vineta-img'),zonas=$('.zonas'),lista=$('.lineas-v'),btnPlay=$('#v-play'),todo=false;
  function linea(l){var li=h('li',{class:'linea'+(l.quien==='Don Julián'?' der':'')+(l.tipo==='cartela'?' cartela':''),'data-id':l.id});
    li.appendChild(h('span',{class:'avatar ini '+(l.quien==='Elena'?'e':l.quien==='Don Julián'?'j':'n'),text:l.quien==='Narrador'?'✎':l.quien[0]}));
    var b=h('div',{class:'burbuja'},[h('span',{class:'quien',text:l.quien==='Narrador'?'Cartela':l.quien}),h('p',{class:'es',text:l.es}),h('p',{class:'en',text:l.en})]);
    var s=h('button',{class:'son',type:'button','aria-label':'Escuchar',text:'🔊'});s.addEventListener('click',function(){reproducir([l.id])});b.appendChild(s);li.appendChild(b);return li}
  function resalta(id){$$('.zona,.lineas-v .linea').forEach(function(z){z.classList.toggle('sonando',+z.getAttribute('data-id')===id)})}
  function reproducir(ids,fin){var i=0;function sig(){if(i>=ids.length){resalta(0);btnPlay.textContent='▶ Escuchar la viñeta';btnPlay.setAttribute('data-estado','off');fin&&fin();return}var id=ids[i++];resalta(id);sonar(L[id].audio,function(){setTimeout(sig,350)})}sig()}
  function mostrar(n){parar();resalta(0);cur=n;var p=D.vinetas[n];img.src=modo==='vacio'?p.vacia:p.img;img.alt='Viñeta '+p.n;img.style.aspectRatio=p.w+'/'+p.h;
    zonas.innerHTML='';lista.innerHTML='';
    p.lineas.forEach(function(id){var l=L[id],b=l.box;var z=h('button',{class:'zona '+l.tipo,type:'button','data-id':id,'aria-label':(l.quien==='Narrador'?'Cartela':l.quien)+': '+l.es,style:'left:'+b[0]+'%;top:'+b[1]+'%;width:'+b[2]+'%;height:'+b[3]+'%'});
      z.addEventListener('click',function(){reproducir([id])});zonas.appendChild(z);lista.appendChild(linea(l))});
    lista.hidden=(modo==='vacio');
    $$('.punto-v').forEach(function(d,i){d.classList.toggle('actual',i===n);d.classList.toggle('vista',!!vistas[i])});
    vistas[n]=1;if(Object.keys(vistas).length===D.vinetas.length){marcar('lector');anuncia('lector','Leer el cómic',0,D.vinetas.length,D.vinetas.length,'todas las viñetas vistas')}}
  $('#v-ant').addEventListener('click',function(){todo=false;if(cur>0)mostrar(cur-1)});
  $('#v-sig').addEventListener('click',function(){todo=false;if(cur<D.vinetas.length-1)mostrar(cur+1)});
  btnPlay.addEventListener('click',function(){if(btnPlay.getAttribute('data-estado')==='on'){todo=false;parar();resalta(0);btnPlay.textContent='▶ Escuchar la viñeta';btnPlay.setAttribute('data-estado','off');return}
    btnPlay.textContent='⏸ Parar';btnPlay.setAttribute('data-estado','on');reproducir(D.vinetas[cur].lineas)});
  $('#v-todo').addEventListener('click',function(){todo=true;mostrar(0);(function sigue(){btnPlay.textContent='⏸ Parar';btnPlay.setAttribute('data-estado','on');reproducir(D.vinetas[cur].lineas,function(){if(todo&&cur<D.vinetas.length-1){mostrar(cur+1);setTimeout(sigue,500)}else todo=false})})()});
  $$('.punto-v').forEach(function(d,i){d.addEventListener('click',function(){todo=false;mostrar(i)})});
  $$('.modos button').forEach(function(b){b.addEventListener('click',function(){modo=b.getAttribute('data-modo');$$('.modos button').forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});mostrar(cur)})});
  var bEn=$('#alternar-en');document.body.classList.add('solo-es');bEn.addEventListener('click',function(){var on=document.body.classList.toggle('solo-es');bEn.textContent=on?'Mostrar inglés':'Ocultar inglés';bEn.setAttribute('aria-pressed',on?'false':'true')});
  document.addEventListener('keydown',function(e){if(e.target.closest&&e.target.closest('input,textarea'))return;var r=$('.lector').getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;if(e.key==='ArrowRight')$('#v-sig').click();if(e.key==='ArrowLeft')$('#v-ant').click()});
  mostrar(0);
}
/* ---------- vocabulario ---------- */
function vocab(){var o=estado().voc||{};$$('.voc-btn').forEach(function(b,i){b.addEventListener('click',function(){sonar(b.getAttribute('data-audio'));b.classList.add('oido')})})}
/* ---------- ejercicios ---------- */
function ejercicios(){var L={};D.lineas.forEach(function(l){L[l.id]=l});var V={};D.vinetas.forEach(function(p){V[p.n]=p});
  $$('.ejercicio').forEach(function(box,num){var key=box.getAttribute('data-key'),d=D.ex[key],cuerpo=$('.ej-cuerpo',box),res=h('p',{class:'resultado','aria-live':'polite'}),total=0,ok=0,malos={};
    if(estado()[key])box.classList.add('hecho');
    function termina(){var hecho=ok>=total&&total>0;res.textContent=hecho?'✔ Completado: '+ok+' de '+total+'.':ok+' de '+total+' bien.';
      if(hecho&&!box.classList.contains('hecho-ahora')){box.classList.add('hecho','hecho-ahora');var m=Object.keys(malos);marcar(key,{aciertos:total-m.length,total:total});anuncia(key,d.titulo,num+1,total-m.length,total,m.length?'errores antes de acertar en: '+m.map(function(k){return +k+1}).join(', '):'sin errores')}}
    function botones(it,n,fila,fbTxt){var ops=h('div',{class:'opciones'}),fb=h('p',{class:'fb','aria-live':'polite'}),done=false;
      shuffle(it.o).forEach(function(o){var b=h('button',{class:'op',type:'button',text:o});b.addEventListener('click',function(){if(done)return;
        if(o===it.a){done=true;b.classList.add('bien');fila.classList.add('bien');fb.textContent='✔ '+(fbTxt||it.fb||'');fb.className='fb ok';ok++;it.onOk&&it.onOk();termina()}
        else{malos[n]=1;b.classList.add('mal');fb.textContent='✘ Prueba otra vez.';fb.className='fb mal';setTimeout(function(){b.classList.remove('mal')},700)}});ops.appendChild(b)});
      fila.appendChild(ops);fila.appendChild(fb)}
    if(d.kind==='choice'){total=d.items.length;d.items.forEach(function(it,n){var fila=h('div',{class:'item'}),cab=h('div',{class:'t'},[(n+1)+'. '+(it.t==='🎧'?'':it.t)]);
        if(it.say){var sb=h('button',{class:'btn sec son-ej',type:'button',text:it.t==='🎧'?'🎧 Escuchar':'🔊'});sb.addEventListener('click',function(){sonar(it.say)});cab.appendChild(sb)}
        fila.appendChild(cab);botones(it,n,fila);cuerpo.appendChild(fila)})}
    else if(d.kind==='type'){total=d.items.length;d.items.forEach(function(it,n){var fila=h('div',{class:'item'}),inp=h('input',{type:'text',class:'escribe','aria-label':it.t,autocomplete:'off',spellcheck:'false'}),b=h('button',{class:'btn sec',type:'button',text:'Comprobar'}),fb=h('p',{class:'fb','aria-live':'polite'}),done=false;
        fila.appendChild(h('div',{class:'t',text:(n+1)+'. '+it.t}));var r=h('div',{class:'fila-esc'},[inp,b]);fila.appendChild(r);fila.appendChild(fb);
        function ver(){if(done)return;if(it.a.some(function(a){return norm(a)===norm(inp.value)})){done=true;inp.disabled=true;fila.classList.add('bien');fb.textContent='✔ '+it.a[0];fb.className='fb ok';ok++;termina()}else{malos[n]=1;fb.textContent='✘ Prueba otra vez.';fb.className='fb mal'}}
        b.addEventListener('click',ver);inp.addEventListener('keydown',function(e){if(e.key==='Enter')ver()});cuerpo.appendChild(fila)})}
    else if(d.kind==='globo'){total=d.items.length;d.items.forEach(function(it,n){var p=V[it.v],fila=h('div',{class:'item globo-item'}),fig=h('figure',{class:'globo-fig',style:'aspect-ratio:'+p.w+'/'+p.h+';max-width:min(46rem,calc(68vh*'+(p.w/p.h).toFixed(3)+'))'});
        fig.appendChild(h('img',{src:p.vacia,alt:'Viñeta '+p.n+' con los globos vacíos'}));
        p.lineas.forEach(function(id){var l=L[id],b=l.box,txt=l.es;var t=h('div',{class:'texto-globo '+l.tipo,style:'left:'+b[0]+'%;top:'+b[1]+'%;width:'+b[2]+'%;height:'+b[3]+'%;font-size:'+(42/p.w*100*(l.tipo==='cartela'?.84:1))+'cqw'});
          var span=h('span');if(id===it.linea){var i=txt.indexOf(it.hueco);span.appendChild(document.createTextNode(txt.slice(0,i)));var gap=h('b',{class:'hueco',text:'____'});span.appendChild(gap);span.appendChild(document.createTextNode(txt.slice(i+it.hueco.length)));it.onOk=function(){gap.textContent=it.hueco;gap.classList.add('lleno')}}else span.textContent=txt;t.appendChild(span);fig.appendChild(t)});
        var cab=h('div',{class:'t'},[(n+1)+'. Viñeta '+p.n+' ']);var sb=h('button',{class:'btn sec son-ej',type:'button',text:'🔊 Pista'});sb.addEventListener('click',function(){sonar(L[it.linea].audio)});cab.appendChild(sb);
        fila.appendChild(cab);fila.appendChild(fig);botones({a:it.hueco,o:it.o,onOk:function(){it.onOk()}},n,fila,L[it.linea].es);cuerpo.appendChild(fila)})}
    else if(d.kind==='orden'){total=1;var elegido=[],rej=h('div',{class:'orden-rej'}),sec=h('ol',{class:'orden-sec'}),fb=h('p',{class:'fb','aria-live':'polite'}),ctr=h('div',{class:'controles'});
      d.items.forEach(function(){sec.appendChild(h('li',{class:'hueco-v'}))});
      function pinta(){$$('li',sec).forEach(function(li,i){li.innerHTML='';li.className='hueco-v';if(elegido[i]){li.appendChild(h('img',{src:V[elegido[i]].img,alt:'Viñeta'}));li.classList.add('lleno')}else li.appendChild(h('span',{text:i+1}))})}
      shuffle(d.items).forEach(function(n){var b=h('button',{class:'thumb',type:'button','aria-label':'Viñeta'},[h('img',{src:V[n].img,alt:''})]);b.addEventListener('click',function(){if(b.disabled||elegido.length>=d.items.length)return;elegido.push(n);b.disabled=true;pinta()});rej.appendChild(b)});
      var bc=h('button',{class:'btn',type:'button',text:'Comprobar'}),br=h('button',{class:'btn sec',type:'button',text:'Reiniciar'}),intentos=0;
      br.addEventListener('click',function(){elegido=[];$$('.thumb',rej).forEach(function(b){b.disabled=false});pinta();fb.textContent=''});
      bc.addEventListener('click',function(){if(elegido.length<d.items.length){fb.textContent='Elige todas las viñetas.';fb.className='fb';return}intentos++;var bien=elegido.every(function(n,i){return n===d.items[i]});
        $$('li',sec).forEach(function(li,i){li.classList.toggle('bien',elegido[i]===d.items[i]);li.classList.toggle('mal',elegido[i]!==d.items[i])});
        if(bien){fb.textContent='✔ ¡Perfecto! Esa es la historia.';fb.className='fb ok';if(intentos>1)malos[0]=1;ok=1;termina()}else{fb.textContent='✘ Casi. Las verdes están bien. Reinicia y prueba otra vez.';fb.className='fb mal'}});
      ctr.appendChild(bc);ctr.appendChild(br);cuerpo.appendChild(rej);cuerpo.appendChild(sec);cuerpo.appendChild(ctr);cuerpo.appendChild(fb);pinta()}
    else if(d.kind==='habla'){total=d.items.length;d.items.forEach(function(it,n){var fila=h('div',{class:'item'}),m=h('p',{class:'modelo',hidden:'',text:it.model}),bv=h('button',{class:'btn sec',type:'button',text:'Ver modelo'}),bd=h('button',{class:'btn',type:'button',text:'✔ Lo dije'});
        bv.addEventListener('click',function(){m.hidden=false});bd.addEventListener('click',function(){if(bd.disabled)return;bd.disabled=true;fila.classList.add('bien');ok++;termina()});
        fila.appendChild(h('div',{class:'t',text:(n+1)+'. '+it.sit}));fila.appendChild(h('div',{class:'controles'},[bv,bd]));fila.appendChild(m);cuerpo.appendChild(fila)})}
    box.appendChild(res)})}
/* ---------- misterio ---------- */
function misterio(){var M=D.misterio,ops=$('.mist-ops'),fb=$('.mist-fb'),ta=$('#mist-porque'),sel=null,prev=estado().misterio;
  M.o.forEach(function(o){var b=h('button',{class:'op',type:'button',text:o});b.addEventListener('click',function(){sel=o;$$('.op',ops).forEach(function(x){x.classList.toggle('elegida',x===b)})});ops.appendChild(b);if(prev&&prev.voto===o){b.classList.add('elegida');sel=o}});
  if(prev){ta.value=prev.porque||'';fb.textContent='Tu respuesta: '+prev.voto+'. '+M.nota;fb.className='fb ok'}
  $('#mist-guardar').addEventListener('click',function(){if(!sel){fb.textContent='Elige una persona.';fb.className='fb mal';return}var o=estado();o.misterio={voto:sel,porque:ta.value.trim()};guardar(o);pintarProgreso();
    fb.textContent='✔ Guardado: '+sel+'. '+M.nota;fb.className='fb ok';anuncia('misterio','El misterio: '+M.pregunta,10,1,1,'voto: '+sel+(ta.value.trim()?' · porque: '+ta.value.trim():''))})}
/* ---------- inicio: progreso por capítulo ---------- */
function inicio(){$$('.cap-fila[data-cap]').forEach(function(a){var o={};try{o=JSON.parse(localStorage.getItem(LS+a.getAttribute('data-cap'))||'{}')}catch(e){}var n=Object.keys(o).length;var i=$('.prog-mini i',a);if(i)i.style.width=Math.min(100,Math.round(n/11*100))+'%';if(n)$('.estado',a).textContent=n+'/11 · seguir →'})}
function iniciar(){if(iniciado||document.querySelector('script[data-acceso-bloque]'))return;var dj=$('#datos');if(!dj){iniciado=true;inicio();return}
  iniciado=true;D=JSON.parse(dj.textContent);CAP=D.cap;lector();vocab();ejercicios();misterio();pintarProgreso()}
document.addEventListener('DOMContentLoaded',iniciar);document.addEventListener('acceso:contenido',iniciar);if(document.readyState!=='loading')iniciar();
})();

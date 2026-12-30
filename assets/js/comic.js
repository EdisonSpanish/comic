/* Edison Spanish · Cómics — lector viñeta a viñeta, ejercicios, misterio y progreso.
   Común a todos los cómics del sitio. Compatible con el módulo de acceso: evento «ejercicio:terminado». */
(function(){'use strict';
var iniciado=false;
function $(s,c){return (c||document).querySelector(s)}
function $$(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s))}
function h(tag,at,kids){var e=document.createElement(tag);at=at||{};for(var k in at){if(k==='text')e.textContent=at[k];else if(k==='html')e.innerHTML=at[k];else e.setAttribute(k,at[k])}(kids||[]).forEach(function(c){if(c!=null)e.appendChild(typeof c==='string'?document.createTextNode(c):c)});return e}
function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
function norm(s){return (s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-zñ0-9 ]/g,' ').replace(/\s+/g,' ').trim()}
var INI={'Elena':'e','Don Julián':'j','Tomi':'t','Nora':'o','Inés':'i','Narrador':'n'};
function avatar(q){return h('span',{class:'avatar ini '+(INI[q]||'x'),text:q==='Narrador'?'✎':q[0]})}
/* ---------- audio ---------- */
var rep=new Audio();
var DISP=null;
function hay(src){return !DISP||DISP[src]===1}
function avisoAudio(){var a=document.querySelector('.aviso-audio');if(!a){a=document.createElement('p');a.className='aviso-audio';a.setAttribute('role','status');a.lang='en';document.body.appendChild(a)}a.textContent='🔇 Audio coming soon for this line.';a.classList.add('visible');clearTimeout(a._t);a._t=setTimeout(function(){a.classList.remove('visible')},2500)}
function pintarDisp(){Array.prototype.forEach.call(document.querySelectorAll('[data-audio]'),function(b){var ok=hay(b.getAttribute('data-audio'));b.classList.toggle('sin-audio',!ok);if(!ok){b.setAttribute('aria-disabled','true');b.title='Audio coming soon'}else{b.removeAttribute('aria-disabled');b.removeAttribute('title')}})}
try{if(/\/chispa\/t\d-cap\d\d/.test(location.pathname))fetch('audio-disponible.json',{cache:'no-cache'}).then(function(r){return r.ok?r.json():null}).then(function(j){if(j){DISP=j;pintarDisp()}})['catch'](function(){})}catch(e){}
function sonar(src,fin){if(!hay(src)){avisoAudio();if(fin)setTimeout(fin,250);return}rep.pause();rep.src=src;rep.onended=fin||null;rep.onerror=function(){avisoAudio();var f=rep.onended;rep.onended=null;if(f)setTimeout(f,250)};rep.play()['catch'](function(){})}
function parar(){rep.pause();rep.onended=null}
/* sonidos-ejercicios v1 */
var SON_CLAVE = 'comic:sonido', sonCtx = null;
function sonidoActivo() { try { return localStorage.getItem(SON_CLAVE) !== 'off'; } catch (e) { return true; } }
// correcto: arpegio ascendente suave (do–mi–sol–do); incorrecto: dos notas graves y cortas, sin estridencia
function sonido(ok) {
  if (!sonidoActivo()) return;
  try {
    var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    sonCtx = sonCtx || new AC();
    if (sonCtx.state === 'suspended' && sonCtx.resume) sonCtx.resume();
    var t0 = sonCtx.currentTime + 0.02, sal = sonCtx.createGain();
    sal.gain.value = ok ? 0.20 : 0.16; sal.connect(sonCtx.destination);
    var notas = ok ? [[523.25, 0, 0.32], [659.25, 0.07, 0.32], [783.99, 0.14, 0.34], [1046.5, 0.21, 0.5]]
                   : [[246.94, 0, 0.2], [196.00, 0.13, 0.34]];
    notas.forEach(function (n) {
      [['sine', 1], ['triangle', ok ? 0.25 : 0.35]].forEach(function (capa) {
        var o = sonCtx.createOscillator(), g = sonCtx.createGain(), t = t0 + n[1];
        o.type = capa[0]; o.frequency.setValueAtTime(n[0], t);
        if (!ok) o.frequency.exponentialRampToValueAtTime(n[0] * 0.94, t + n[2]);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(capa[1], t + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, t + n[2]);
        o.connect(g); g.connect(sal); o.start(t); o.stop(t + n[2] + 0.05);
      });
    });
  } catch (e) {}
}
function cambiarSonido(b) {
  var on = !sonidoActivo();
  try { localStorage.setItem(SON_CLAVE, on ? 'on' : 'off'); } catch (e) {}
  b.setAttribute('aria-pressed', String(on)); b.textContent = on ? '🔊' : '🔇';
  b.title = on ? 'Sound effects: on (tap to mute)' : 'Sound effects: off (tap to turn on)';
  if (on) sonido(true);
}
// botón 🔊/🔇 junto al título de los ejercicios (se pone cuando aparecen los ejercicios, también tras el login)
function crearBotonSonido() {
  var on = sonidoActivo();
  var b = document.createElement('button'); b.type = 'button'; b.className = 'son-efectos';
  b.style.cssText = 'font:inherit;font-size:1.15rem;line-height:1;background:none;border:0;cursor:pointer;min-width:44px;min-height:44px;border-radius:50%;vertical-align:middle;margin-left:.4rem';
  b.setAttribute('aria-pressed', String(on)); b.setAttribute('aria-label', 'Sound effects');
  b.title = on ? 'Sound effects: on (tap to mute)' : 'Sound effects: off (tap to turn on)'; b.textContent = on ? '🔊' : '🔇';
  b.addEventListener('click', function () { cambiarSonido(b); });
  return b;
}
/* ---------- progreso ---------- */
var D,CAP,LS='chispa:';
function estado(){try{return JSON.parse(localStorage.getItem(LS+CAP)||'{}')}catch(e){return {}}}
function guardar(o){try{localStorage.setItem(LS+CAP,JSON.stringify(o))}catch(e){}}
function marcar(act,extra){var o=estado();if(o[act])return;o[act]=extra||1;guardar(o);pintarProgreso()}
function anuncia(key,titulo,num,aciertos,total,detalles){
  try{document.dispatchEvent(new CustomEvent('ejercicio:terminado',{detail:{ejercicio:CAP+'-'+key,titulo:titulo,numero:num,aciertos:aciertos,total:total,tema:D.tema||('comic-chispa-'+CAP),tema_titulo:(D.comic||'Chispa')+' · '+(D.etiqueta?D.etiqueta+' · ':'')+D.titulo,detalles:detalles,total_ejercicios:D.acts.length}}))}catch(e){}}
function pintarProgreso(){var o=estado(),n=0;D.acts.forEach(function(a){var li=$('.prog-lista li[data-act="'+a[0]+'"]');if(o[a[0]]){n++;li&&li.classList.add('hecho')}});
  var pct=Math.round(n/D.acts.length*100);$$('.barra-prog i').forEach(function(i){i.style.width=pct+'%'});
  $$('.prog-txt').forEach(function(p){p.textContent=n+' de '+D.acts.length+' actividades · '+pct+' %'+(n===D.acts.length?' 🎉 ¡Capítulo completo!':'')})}
/* ---------- lector ---------- */
var L={},V={};
function lector(){
  var cur=0,modo='texto',vistas={},img=$('#vineta-img'),zonas=$('.zonas'),lista=$('.lineas-v'),btnPlay=$('#v-play'),todo=false;
  function linea(l){var li=h('li',{class:'linea'+(l.quien!=='Elena'&&l.quien!=='Narrador'?' der':'')+(l.tipo==='cartela'?' cartela':''),'data-id':l.id});
    li.appendChild(avatar(l.quien));
    var b=h('div',{class:'burbuja'},[h('span',{class:'quien',text:l.quien==='Narrador'?'Cartela':l.quien}),h('p',{class:'es',text:l.es}),h('p',{class:'en',text:l.en})]);
    var s=h('button',{class:'son',type:'button','data-audio':l.audio,'aria-label':'Escuchar',text:'🔊'});s.addEventListener('click',function(){reproducir([l.id])});b.appendChild(s);li.appendChild(b);return li}
  function resalta(id){$$('.zona,.lineas-v .linea').forEach(function(z){z.classList.toggle('sonando',+z.getAttribute('data-id')===id)})}
  function finPlay(){resalta(0);btnPlay.textContent='▶ Escuchar la viñeta';btnPlay.setAttribute('data-estado','off')}
  function reproducir(ids,fin){var i=0;function sig(){if(i>=ids.length){finPlay();fin&&fin();return}var id=ids[i++];resalta(id);sonar(L[id].audio,function(){setTimeout(sig,350)})}sig()}
  function mostrar(n){parar();resalta(0);cur=n;var p=D.vinetas[n];img.src=modo==='vacio'?p.vacia:p.img;img.alt='Viñeta '+p.n;img.style.aspectRatio=p.w+'/'+p.h;
    zonas.innerHTML='';lista.innerHTML='';
    p.lineas.forEach(function(id){var l=L[id],b=l.box;var z=h('button',{class:'zona '+l.tipo,type:'button','data-id':id,'data-audio':l.audio,'aria-label':(l.quien==='Narrador'?'Cartela':l.quien)+': '+l.es,style:'left:'+b[0]+'%;top:'+b[1]+'%;width:'+b[2]+'%;height:'+b[3]+'%'});
      z.addEventListener('click',function(){reproducir([id])});zonas.appendChild(z);lista.appendChild(linea(l))});
    lista.hidden=(modo==='vacio');
    $$('.punto-v').forEach(function(d,i){d.classList.toggle('actual',i===n);d.classList.toggle('vista',!!vistas[i])});
    pintarDisp();vistas[n]=1;if(Object.keys(vistas).length===D.vinetas.length){marcar('lector');if(!lector.av){lector.av=1;anuncia('lector','Leer el cómic',0,D.vinetas.length,D.vinetas.length,'todas las viñetas vistas')}}}
  $('#v-ant').addEventListener('click',function(){todo=false;if(cur>0)mostrar(cur-1)});
  $('#v-sig').addEventListener('click',function(){todo=false;if(cur<D.vinetas.length-1)mostrar(cur+1)});
  btnPlay.addEventListener('click',function(){if(btnPlay.getAttribute('data-estado')==='on'){todo=false;parar();finPlay();return}
    btnPlay.textContent='⏸ Parar';btnPlay.setAttribute('data-estado','on');reproducir(D.vinetas[cur].lineas)});
  $('#v-todo').addEventListener('click',function(){todo=true;mostrar(0);(function sigue(){btnPlay.textContent='⏸ Parar';btnPlay.setAttribute('data-estado','on');reproducir(D.vinetas[cur].lineas,function(){if(todo&&cur<D.vinetas.length-1){mostrar(cur+1);setTimeout(sigue,500)}else todo=false})})()});
  $$('.punto-v').forEach(function(d,i){d.addEventListener('click',function(){todo=false;mostrar(i)})});
  $$('.modos button').forEach(function(b){b.addEventListener('click',function(){modo=b.getAttribute('data-modo');$$('.modos button').forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});mostrar(cur)})});
  var bEn=$('#alternar-en');document.body.classList.add('solo-es');bEn.addEventListener('click',function(){var on=document.body.classList.toggle('solo-es');bEn.textContent=on?'Mostrar inglés':'Ocultar inglés';bEn.setAttribute('aria-pressed',on?'false':'true')});
  document.addEventListener('keydown',function(e){if(e.target.closest&&e.target.closest('input,textarea'))return;var r=$('.lector').getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;if(e.key==='ArrowRight')$('#v-sig').click();if(e.key==='ArrowLeft')$('#v-ant').click()});
  mostrar(0);
}
function vocab(){$$('.voc-btn').forEach(function(b){b.addEventListener('click',function(){sonar(b.getAttribute('data-audio'));b.classList.add('oido')})})}
  /* ---------- registro de errores para «Progreso web» (máx. 10000 chars, JSON válido) ---------- */
  function limpiarTxtErr(s, max) {
    var t = String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
    return max && t.length > max ? t.slice(0, Math.max(1, max - 1)) + '…' : t;
  }
  function formatearErrores(lista, prefijo) {
    try {
      var MAX = 10000;
      var pre = prefijo ? limpiarTxtErr(prefijo) : '';
      var arr = Array.isArray(lista) ? lista.filter(Boolean) : [];
      function obj(it, lim) {
        return {
          n: typeof it.n === 'number' ? it.n : (+it.n || 0),
          pregunta: limpiarTxtErr(it.pregunta, lim[0]) || '(sin enunciado)',
          respuesta: limpiarTxtErr(it.respuesta, lim[1]) || '(sin respuesta)',
          correcta: limpiarTxtErr(it.correcta, lim[2]) || '(sin dato)'
        };
      }
      if (!arr.length) {
        var sin = pre ? (pre + ' | sin errores') : 'sin errores';
        return sin.length <= MAX ? sin : limpiarTxtErr(pre, MAX - 14) + ' | sin errores';
      }
      var sep = pre ? ' | errores: ' : 'errores: ';
      var reserva = 150;
      if (pre && pre.length + sep.length + reserva > MAX) pre = limpiarTxtErr(pre, Math.max(24, MAX - sep.length - reserva));
      var base = pre + sep;
      var niveles = [[200, 120, 120], [120, 80, 80]];
      for (var k = 0; k < niveles.length; k++) {
        var todo = arr.map(function (it) { return obj(it, niveles[k]); });
        var cand = base + JSON.stringify(todo);
        if (cand.length <= MAX) return cand;
      }
      var packed = [];
      for (var i = 0; i < arr.length; i++) {
        var next = packed.concat([obj(arr[i], niveles[1])]);
        if ((base + JSON.stringify(next)).length <= MAX) packed = next;
        else break;
      }
      if (!packed.length) {
        var uno = [obj(arr[0], [48, 28, 28])];
        if ((base + JSON.stringify(uno)).length <= MAX) packed = uno;
        else packed = [obj(arr[0], [28, 18, 18])];
      }
      return base + JSON.stringify(packed);
    } catch (e) { return null; }
  }

/* ---------- ejercicios ---------- */
function ejercicios(){
  $$('.ejercicio').forEach(function(box){var key=box.getAttribute('data-key'),d=D.ex[key],num=+box.getAttribute('data-num'),cuerpo=$('.ej-cuerpo',box),res=h('p',{class:'resultado','aria-live':'polite'}),total=0,ok=0,malos={};
    if(estado()[key])box.classList.add('hecho');
    function fallo(n,preg,resp,corr){if(!malos[n])malos[n]={n:+n+1,pregunta:preg||'',respuesta:resp||'',correcta:corr||''}}
    function termina(){var hecho=ok>=total&&total>0;res.textContent=hecho?'✔ Completado: '+ok+' de '+total+'.':ok+' de '+total+' bien.';
      if(hecho&&!box.classList.contains('hecho-ahora')){box.classList.add('hecho','hecho-ahora');var m=Object.keys(malos).sort(function(a,b){return +a-+b});marcar(key,{aciertos:total-m.length,total:total});anuncia(key,d.titulo,num,total-m.length,total,(function(){try{if(typeof formatearErrores==='function'){var s=formatearErrores(m.map(function(k){return malos[k]}));if(s!=null)return s}}catch(e){}return m.length?'errores antes de acertar en: '+m.map(function(k){return +k+1}).join(', '):'sin errores'})())}}
    function bien(){ok++;termina()}
    function botones(it,n,fila,fbTxt){var ops=h('div',{class:'opciones'}),fb=h('p',{class:'fb','aria-live':'polite'}),done=false;
      shuffle(it.o).forEach(function(o){var b=h('button',{class:'op',type:'button',text:o});b.addEventListener('click',function(){if(done)return;
        if(o===it.a){done=true;b.classList.add('bien');fila.classList.add('bien');fb.textContent='✔ '+(fbTxt||it.fb||'');fb.className='fb ok';sonido(true);it.onOk&&it.onOk();bien()}
        else{fallo(n,(it.say?'[audio] ':'')+(it._preg||it.t||fbTxt||''),o,it.a);b.classList.add('mal');fb.textContent='✘ Prueba otra vez.';fb.className='fb mal';sonido(false);setTimeout(function(){b.classList.remove('mal')},700)}});ops.appendChild(b)});
      fila.appendChild(ops);fila.appendChild(fb)}
    function sonBtn(src,txt){var b=h('button',{class:'btn sec son-ej',type:'button','data-audio':src,text:txt||'🔊'});b.addEventListener('click',function(){sonar(src)});return b}
    if(d.html)cuerpo.appendChild(h('div',{class:'ej-cab',html:d.html}));
    if(d.kind==='escena'){var p=V[d.v],esc=h('div',{class:'escena-nueva'}),fig=h('figure',{class:'esc-fig'},[h('img',{src:p.img,alt:'Viñeta '+p.n,loading:'lazy'})]),ul=h('ul',{class:'burbujas mini-dialogo'});
      d.lineas.forEach(function(l,i){var li=h('li',{class:'linea'+(l.quien!=='Elena'?' der':''),'data-i':i});li.appendChild(avatar(l.quien));var b=h('div',{class:'burbuja'},[h('span',{class:'quien',text:l.quien}),h('p',{class:'es',text:l.es}),h('p',{class:'en',text:l.en})]);
        var s=h('button',{class:'son',type:'button',text:'🔊','aria-label':'Escuchar'});s.addEventListener('click',function(){sonar(l.audio)});b.appendChild(s);li.appendChild(b);ul.appendChild(li)});
      var pl=h('button',{class:'btn',type:'button',text:'▶ Escuchar la escena'});pl.addEventListener('click',function(){var i=0;(function sig(){$$('li',ul).forEach(function(x){x.classList.toggle('sonando',+x.getAttribute('data-i')===i)});if(i>=d.lineas.length)return;sonar(d.lineas[i].audio,function(){i++;setTimeout(sig,300)})})()});
      var en=h('button',{class:'btn sec',type:'button',text:'Mostrar inglés'});en.addEventListener('click',function(){var on=esc.classList.toggle('con-en');en.textContent=on?'Ocultar inglés':'Mostrar inglés'});
      esc.appendChild(fig);esc.appendChild(h('div',{},[h('div',{class:'controles'},[pl,en]),ul]));cuerpo.appendChild(esc);d.kind='choice'}
    if(d.kind==='choice'){total=d.items.length;d.items.forEach(function(it,n){var fila=h('div',{class:'item'}),cab=h('div',{class:'t'},[(n+1)+'. '+(it.t==='🎧'?'':it.t)]);
        if(it.vis)cab.insertBefore(h('span',{class:'vis',html:it.vis}),cab.firstChild);
        if(it.say)cab.appendChild(sonBtn(it.say,it.t==='🎧'?'🎧 Escuchar':'🔊'));
        fila.appendChild(cab);botones(it,n,fila);cuerpo.appendChild(fila)})}
    else if(d.kind==='type'||d.kind==='dictado'){total=d.items.length;d.items.forEach(function(it,n){var fila=h('div',{class:'item'}),inp=h('input',{type:'text',class:'escribe','aria-label':it.t||'Escribe lo que oyes',autocomplete:'off',spellcheck:'false'}),b=h('button',{class:'btn sec',type:'button',text:'Comprobar'}),fb=h('p',{class:'fb','aria-live':'polite'}),done=false,int=0;
        var cab=h('div',{class:'t'},[(n+1)+'. '+(it.t||'')]);if(it.say)cab.appendChild(sonBtn(it.say,'🎧 Escuchar'));fila.appendChild(cab);fila.appendChild(h('div',{class:'fila-esc'},[inp,b]));fila.appendChild(fb);
        function ver(){if(done)return;if(it.a.some(function(a){return norm(a)===norm(inp.value)})){done=true;inp.disabled=true;fila.classList.add('bien');fb.textContent='✔ '+it.a[0];fb.className='fb ok';sonido(true);bien()}
          else{fallo(n,(it.say?'[audio] ':'')+(it.t||'Dictado'),inp.value.trim(),it.a[0]);int++;fb.textContent='✘ Prueba otra vez.'+(int>=2&&d.kind==='dictado'?' Pista: «'+it.a[0].split(' ').slice(0,2).join(' ')+'…»':'');fb.className='fb mal';sonido(false)}}
        b.addEventListener('click',ver);inp.addEventListener('keydown',function(e){if(e.key==='Enter')ver()});cuerpo.appendChild(fila)})}
    else if(d.kind==='globo'){total=d.items.length;d.items.forEach(function(it,n){var p=V[it.v],fila=h('div',{class:'item globo-item'}),fig=h('figure',{class:'globo-fig',style:'aspect-ratio:'+p.w+'/'+p.h+';max-width:min(46rem,calc(68vh*'+(p.w/p.h).toFixed(3)+'))'}),gap;
        fig.appendChild(h('img',{src:p.vacia,alt:'Viñeta '+p.n+' con los globos vacíos',loading:'lazy'}));
        p.lineas.forEach(function(id){var l=L[id],b=l.box,txt=l.es;var t=h('div',{class:'texto-globo '+l.tipo,style:'left:'+b[0]+'%;top:'+b[1]+'%;width:'+b[2]+'%;height:'+b[3]+'%;font-size:'+(42/p.w*100*(l.tipo==='cartela'?.84:1))+'cqw'});
          var span=h('span');if(id===it.linea){var i=txt.indexOf(it.hueco);span.appendChild(document.createTextNode(txt.slice(0,i)));gap=h('b',{class:'hueco',text:'____'});span.appendChild(gap);span.appendChild(document.createTextNode(txt.slice(i+it.hueco.length)))}else span.textContent=txt;t.appendChild(span);fig.appendChild(t)});
        var cab=h('div',{class:'t'},[(n+1)+'. Viñeta '+p.n+' ']);cab.appendChild(sonBtn(L[it.linea].audio,'🔊 Pista'));
        fila.appendChild(cab);fila.appendChild(fig);botones({_preg:'Viñeta '+p.n+': '+L[it.linea].es.replace(it.hueco,'___'),a:it.hueco,o:it.o,onOk:function(){gap.textContent=it.hueco;gap.classList.add('lleno')}},n,fila,L[it.linea].es);cuerpo.appendChild(fila)})}
    else if(d.kind==='orden'){total=1;var elegido=[],rej=h('div',{class:'orden-rej'}),sec=h('ol',{class:'orden-sec'}),fb=h('p',{class:'fb','aria-live':'polite'}),intentos=0;
      d.items.forEach(function(){sec.appendChild(h('li',{class:'hueco-v'}))});
      function pinta(){$$('li',sec).forEach(function(li,i){li.innerHTML='';li.className='hueco-v';if(elegido[i]){li.appendChild(h('img',{src:V[elegido[i]].img,alt:'Viñeta'}));li.classList.add('lleno')}else li.appendChild(h('span',{text:i+1}))})}
      shuffle(d.items).forEach(function(n){var b=h('button',{class:'thumb',type:'button','aria-label':'Viñeta'},[h('img',{src:V[n].img,alt:'',loading:'lazy'})]);b.addEventListener('click',function(){if(b.disabled||elegido.length>=d.items.length)return;elegido.push(n);b.disabled=true;pinta()});rej.appendChild(b)});
      var bc=h('button',{class:'btn',type:'button',text:'Comprobar'}),br=h('button',{class:'btn sec',type:'button',text:'Reiniciar'});
      br.addEventListener('click',function(){elegido=[];$$('.thumb',rej).forEach(function(b){b.disabled=false});pinta();fb.textContent=''});
      bc.addEventListener('click',function(){if(elegido.length<d.items.length){fb.textContent='Elige todas las viñetas.';fb.className='fb';return}intentos++;var ok_=elegido.every(function(n,i){return n===d.items[i]});
        $$('li',sec).forEach(function(li,i){li.classList.toggle('bien',elegido[i]===d.items[i]);li.classList.toggle('mal',elegido[i]!==d.items[i])});
        if(ok_){fb.textContent='✔ ¡Perfecto! Esa es la historia.';fb.className='fb ok';sonido(true);if(!ok)bien()}else{fallo(0,'Ordenar viñetas: '+(d.titulo||''),'Viñetas '+elegido.join('-'),'Viñetas '+d.items.join('-'));fb.textContent='✘ Casi. Las verdes están bien. Reinicia y prueba otra vez.';fb.className='fb mal';sonido(false)}});
      cuerpo.appendChild(rej);cuerpo.appendChild(sec);cuerpo.appendChild(h('div',{class:'controles'},[bc,br]));cuerpo.appendChild(fb);pinta()}
    else if(d.kind==='emparejar'){total=d.pares.length;var izq=h('div',{class:'col-par'}),der=h('div',{class:'col-par'}),sel=null,fb=h('p',{class:'fb','aria-live':'polite'});
      shuffle(d.pares.map(function(p,i){return [p[0],i]})).forEach(function(x){var b=h('button',{class:'op par',type:'button',text:x[0],'data-i':x[1]});b.addEventListener('click',function(){if(b.disabled)return;$$('.par',izq).forEach(function(y){y.classList.remove('elegida')});b.classList.add('elegida');sel=b});izq.appendChild(b)});
      shuffle(d.pares.map(function(p,i){return [p[1],i]})).forEach(function(x){var b=h('button',{class:'op par',type:'button',text:x[1]===undefined?'':x[0],'data-i':x[1]});b.addEventListener('click',function(){if(b.disabled)return;if(!sel){fb.textContent='Primero elige a la izquierda.';fb.className='fb';return}
        if(sel.getAttribute('data-i')===b.getAttribute('data-i')){[sel,b].forEach(function(y){y.disabled=true;y.classList.remove('elegida');y.classList.add('bien')});fb.textContent='✔ '+sel.textContent+' = '+b.textContent;fb.className='fb ok';sonido(true);sel=null;bien()}
        else{var si=+sel.getAttribute('data-i');fallo(si,d.pares[si][0],b.textContent,d.pares[si][1]);b.classList.add('mal');fb.textContent='✘ Prueba otra vez.';fb.className='fb mal';sonido(false);setTimeout(function(){b.classList.remove('mal')},700)}});der.appendChild(b)});
      cuerpo.appendChild(h('div',{class:'emparejar'},[izq,der]));cuerpo.appendChild(fb)}
    else if(d.kind==='categorias'){total=d.items.length;var cajas=h('div',{class:'cats'}),banco=h('div',{class:'banco'}),fb=h('p',{class:'fb','aria-live':'polite'}),sel=null;
      var zonas_=d.cats.map(function(c,ci){var z=h('div',{class:'cat-caja'},[h('h4',{text:c}),h('div',{class:'cat-dentro'})]);z.addEventListener('click',function(){if(!sel)return;var it=d.items[+sel.getAttribute('data-i')];
        if(it[1]===ci){sel.disabled=true;sel.classList.remove('elegida');sel.classList.add('bien');$('.cat-dentro',z).appendChild(sel);fb.textContent='✔';fb.className='fb ok';sonido(true);sel=null;bien()}else{fallo(+sel.getAttribute('data-i'),it[0],c,d.cats[it[1]]);fb.textContent='✘ «'+it[0]+'» no va aquí.';fb.className='fb mal';sonido(false)}});cajas.appendChild(z);return z});
      shuffle(d.items.map(function(it,i){return i})).forEach(function(i){var b=h('button',{class:'op',type:'button',text:d.items[i][0],'data-i':i});b.addEventListener('click',function(e){e.stopPropagation();if(b.disabled)return;$$('.op',banco).forEach(function(y){y.classList.remove('elegida')});b.classList.add('elegida');sel=b});banco.appendChild(b)});
      cuerpo.appendChild(h('p',{class:'ayuda',text:'Tap a word, then its group.'}));cuerpo.appendChild(banco);cuerpo.appendChild(cajas);cuerpo.appendChild(fb)}
    else if(d.kind==='construir'){total=d.items.length;d.items.forEach(function(it,n){var fila=h('div',{class:'item construir'}),zona=h('div',{class:'frase-zona'}),banco=h('div',{class:'banco'}),fb=h('p',{class:'fb','aria-live':'polite'}),pal=it.es.split(' '),done=false;
        fila.appendChild(h('div',{class:'t',text:(n+1)+'. '+it.en}));
        function revisa(){var f=$$('button',zona).map(function(b){return b.textContent}).join(' ');if($$('button',zona).length<pal.length)return;if(f===it.es){done=true;fila.classList.add('bien');fb.textContent='✔ '+it.es;fb.className='fb ok';sonido(true);$$('button',fila).forEach(function(b){b.disabled=true});bien()}else{fallo(n,it.en,f,it.es);fb.textContent='✘ Ese orden no es correcto. Toca una palabra para quitarla.';fb.className='fb mal';sonido(false)}}
        shuffle(pal).forEach(function(w){var b=h('button',{class:'op ficha-p',type:'button',text:w});b.addEventListener('click',function(){if(done)return;(b.parentNode===banco?zona:banco).appendChild(b);fb.textContent='';revisa()});banco.appendChild(b)});
        fila.appendChild(zona);fila.appendChild(banco);fila.appendChild(fb);cuerpo.appendChild(fila)})}
    else if(d.kind==='chat'){var tel=h('div',{class:'telefono'}),idx=0;total=d.msgs.filter(function(m){return m.o}).length;var n_=0;
      d.msgs.forEach(function(m){var mio=m.de===d.yo;var bub=h('div',{class:'msg'+(mio?' mio':'')},[h('span',{class:'de',text:m.de})]);var p=h('p');
        if(m.o){var k=n_++,partes=m.t.split('___'),hueco=h('b',{class:'hueco',text:'____'});p.appendChild(document.createTextNode(partes[0]));p.appendChild(hueco);p.appendChild(document.createTextNode(partes[1]||''));bub.appendChild(p);
          var cont=h('div',{class:'item chat-ops'});botones({_preg:m.de+': '+m.t,a:m.o[0],o:m.o,onOk:function(){hueco.textContent=m.o[0];hueco.classList.add('lleno')}},k,cont,'');bub.appendChild(cont)}
        else{p.textContent=m.t;bub.appendChild(p)}tel.appendChild(bub)});
      cuerpo.appendChild(tel)}
    else if(d.kind==='habla'){total=d.items.length;d.items.forEach(function(it,n){var fila=h('div',{class:'item'}),m=h('p',{class:'modelo',hidden:'',text:it.model}),bv=h('button',{class:'btn sec',type:'button',text:'Ver modelo'}),bd=h('button',{class:'btn',type:'button',text:'✔ Lo dije'});
        bv.addEventListener('click',function(){m.hidden=false});bd.addEventListener('click',function(){if(bd.disabled)return;bd.disabled=true;fila.classList.add('bien');bien()});
        fila.appendChild(h('div',{class:'t',text:(n+1)+'. '+it.sit}));fila.appendChild(h('div',{class:'controles'},[bv,bd]));fila.appendChild(m);cuerpo.appendChild(fila)})}
    box.appendChild(res)})}
/* ---------- misterio ---------- */
function misterio(){var M=D.misterio,ops=$('.mist-ops'),fb=$('.mist-fb'),ta=$('#mist-porque'),sel=null,prev=estado().misterio;
  M.o.forEach(function(o){var b=h('button',{class:'op',type:'button',text:o});b.addEventListener('click',function(){sel=o;$$('.op',ops).forEach(function(x){x.classList.toggle('elegida',x===b)})});ops.appendChild(b);if(prev&&prev.voto===o){b.classList.add('elegida');sel=o}});
  if(prev){ta.value=prev.porque||'';fb.textContent='Tu respuesta: '+prev.voto+'. '+M.nota;fb.className='fb ok'}
  $('#mist-guardar').addEventListener('click',function(){if(!sel){fb.textContent='Elige una respuesta.';fb.className='fb mal';return}var o=estado();o.misterio={voto:sel,porque:ta.value.trim()};guardar(o);pintarProgreso();
    fb.textContent='✔ Guardado: '+sel+'. '+M.nota;fb.className='fb ok';anuncia('misterio','El misterio: '+M.pregunta,99,1,1,'voto: '+sel+(ta.value.trim()?' · porque: '+ta.value.trim():''))})}
/* ---------- páginas de índice: progreso por capítulo ---------- */
function indice(){$$('[data-cap-prog],.cap-fila[data-cap]').forEach(function(a){var id=a.getAttribute('data-cap-prog')||a.getAttribute('data-cap'),tot=+a.getAttribute('data-acts')||11,o={};try{o=JSON.parse(localStorage.getItem(LS+id)||'{}')}catch(e){}var n=Object.keys(o).length;var i=$('.prog-mini i',a);if(i)i.style.width=Math.min(100,Math.round(n/tot*100))+'%';if(n){var e=$('.estado',a);if(e)e.textContent=(n>=tot?'✔ ':'')+n+'/'+tot+(n>=tot?' · completo':' · seguir →')}})}
function iniciar(){if(iniciado||document.querySelector('script[data-acceso-bloque]'))return;var dj=$('#datos');iniciado=true;if(!dj){indice();return}
  D=JSON.parse(dj.textContent);CAP=D.cap;if(D.ls)LS=D.ls;D.lineas.forEach(function(l){L[l.id]=l});D.vinetas.forEach(function(p){V[p.n]=p});lector();vocab();ejercicios();misterio();pintarProgreso();pintarDisp();var pc=$('.progreso-cap');if(pc&&!pc.querySelector('.son-efectos'))pc.appendChild(crearBotonSonido())}
document.addEventListener('DOMContentLoaded',iniciar);document.addEventListener('acceso:contenido',iniciar);if(document.readyState!=='loading')iniciar();
})();

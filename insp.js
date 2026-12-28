/* Inspecciones guiadas: llenar el formato en la app, firmar y generar el PDF */
var FMT=null,FM=null,FS=null,FIRMAS={};
var RESIDENTES=['Angel Grados','Maycol Castañeda'];
var FMAP=[[/botiqu/,'0007'],[/lavaojo/,'0014'],[/estaci[oó]n(es)? de emergencia/,'0016'],[/extintor/,'0001'],[/herramientas? manual/,'0002'],[/herramientas? de poder|herramientas? el[eé]ctric/,'0003'],[/\bepp\b|protecci[oó]n personal/,'0004'],[/escalera/,'0005'],[/arn[eé]s|l[ií]nea de vida/,'0006'],[/matpel|qu[ií]mico/,'0008'],[/antiderrame|derrame/,'0009'],[/oficina|almac[eé]n/,'0010'],[/refugio/,'0011'],[/veh[ií]culo|liviano|camioneta/,'0012'],[/habitabilidad/,'0013'],[/cable|eslinga|estrobo|grillete/,'0015'],[/mural/,'0017'],[/electr[oó]geno/,'0018'],[/cami[oó]n gr[uú]a|gr[uú]a/,'0019']];
function fCodigo(n){var t=String(n||'').toLowerCase();for(var i=0;i<FMAP.length;i++)if(FMAP[i][0].test(t))return FMAP[i][1];return ''}
function fCargar(){if(FMT)return Promise.resolve(FMT);return fetch('formatos.json?v='+Date.now()).then(function(r){return r.json()}).then(function(j){FMT=j;return j})}
function fHoy(){var d=new Date(),z=function(n){return('0'+n).slice(-2)};return d.getFullYear()+'-'+z(d.getMonth()+1)+'-'+z(d.getDate())}
function fHora(){var d=new Date(),z=function(n){return('0'+n).slice(-2)};return z(d.getHours())+':'+z(d.getMinutes())}
/* ---------- opciones al elegir ---------- */
function inspOpc(i){var x=I.insp[i],cod=fCodigo(x.n);U={tipo:'INP',insp:x.n,from:'kpi',fecha:fHoy(),files:[],pdf:null,idx:i};hdr();nav('kpi');
 var h=tit(esc(x.n),esc(I.persona.corto))+'<div class="row"><button class="sec" onclick="vistaKpi(\'insp\')">← Volver</button></div>';
 if(cod)h+='<button class="big" onclick="fAbrir(\''+cod+'\')">Llenar formato aquí</button>';
 h+='<button class="big sec" onclick="elegirTipo(\'INP\',\'insp\','+i+')">Cargar PDF o tomar foto</button>';
 $('app').innerHTML=h}
function fClave(){return 'fb_'+(S?S.nombre:'')+'_'+FM.code}
function fAbrir(cod,nuevo){fCargar().then(function(j){return ultSync(cod).then(function(){FM=j[cod];var g=null;try{g=JSON.parse(localStorage.getItem('fb_'+(S?S.nombre:'')+'_TZSC-SHE-IN-'+cod)||'null')}catch(e){}
 FM=j[cod];
 if(g&&!nuevo&&g.insp===U.insp){FS=g.fs}else{FS=fNuevo()}fAuto(FS.h);
 return firmaSync().then(function(){FIRMAS={ins:fFirmaGuard()||'',sup:''};fPintar()})})}).catch(function(e){$('app').innerHTML='<div class="err">No se pudo cargar el formato. '+esc(e.message)+'</div>'})}
function fNuevo(){var s={h:{},sec:[],res:RESIDENTES[0]};FM.hdr.forEach(function(c){s.h[c.k]=c.t==='date'?fHoy():(c.t==='time'?fHora():'')});
 fAuto(s.h);
 FM.sec.forEach(function(sc){var o={};
  if(sc.t==='lista'){o.r=[];o.x=[]}
  if(sc.t==='campos'){o.v={}}
  if(sc.t==='matriz'){o.f=[];for(var i=0;i<Math.min(sc.filas,3);i++)o.f.push(fFila(sc))}
  if(sc.t==='rep'){o.b=[];for(var j=0;j<sc.n;j++)o.b.push(fBloque(sc))}
  s.sec.push(o)});fPre(s);return s}
function fFila(sc){var o={l:{},c:sc.crit.map(function(){return''}),x:{}};if(sc.lab&&sc.lab.some(function(c){return c.k==='por'}))o.l.por=nomCompleto();return o}
function fBloque(sc){return{f:{},r:sc.items.map(function(){return sc.cols?{}:''}),x:sc.items.map(function(){return''}),fin:''}}
function fGuardar(){try{localStorage.setItem('fb_'+(S?S.nombre:'')+'_'+FM.code,JSON.stringify({insp:U.insp,fs:FS}))}catch(e){}}
function fFirmaGuard(){try{return localStorage.getItem('firma_'+S.nombre)||''}catch(e){return''}}
/* ---------- pantalla ---------- */
function fOpts(op,val,fn,cls){return op.map(function(o){return'<button class="oc'+(val===o?' on':'')+'" onclick="'+fn.replace('%V',"'"+o.replace(/'/g,"\\'")+"'")+'">'+esc(o)+'</button>'}).join('')}
function fIn(k,l,t,v,fn,o){var h='<label class="fl">'+esc(l);
 if(t==='sel')h+='<select onchange="'+fn+'">'+'<option value=""></option>'+o.map(function(x){return'<option'+(v===x?' selected':'')+'>'+esc(x)+'</option>'}).join('')+'</select>';
 else h+='<input type="'+(t==='date'?'date':t==='time'?'time':'text')+'" value="'+esc(v||'')+'" oninput="'+fn+'">';
 return h+'</label>'}
function fSet(ob,k,v){ob[k]=v;fGuardar()}
function fPintar(){hdr();nav('kpi');var h=tit(esc(FM.titulo),FM.code+' · Versión '+FM.ver+' · '+FM.fecha)+'<div class="row"><button class="sec" onclick="inspOpc('+U.idx+')">← Volver</button><button class="sec" onclick="if(confirm(\'¿Borrar lo llenado y empezar de nuevo?\'))fAbrir(\''+FM.code.slice(-4)+'\',true)">Empezar de nuevo</button></div>';
 h+='<div class="card"><strong style="font-size:14px">Datos generales</strong>'+(FS.pre?'<div class="aviso">Datos cargados de tu última inspección ('+FS.pre+'). Revísalos y edita lo que cambió.</div>':'');
 FM.hdr.forEach(function(c,i){h+=fLk(c.k,fIn(c.k,c.l,c.t,FS.h[c.k],'fSet(FS.h,\''+c.k+'\',this.value)',c.o))});h+='</div>';
 FM.sec.forEach(function(sc,si){h+=fSeccion(sc,si)});
 h+='<div class="card"><strong style="font-size:14px">Firmas</strong>'+fFirmaUI('ins','Firma de '+esc(I.persona.corto)+' (inspector)')+'<label class="fl">Residente'+'<select onchange="FS.res=this.value;fGuardar();fPintar()">'+RESIDENTES.map(function(r){return'<option'+(FS.res===r?' selected':'')+'>'+r+'</option>'}).join('')+'</select></label>'+fFirmaUI('sup','Firma del residente (opcional aquí)')+'</div>';
 h+='<div id="msg"></div><button id="fGen" class="big" onclick="fFinalizar()">Generar PDF y guardar</button>';
 $('app').innerHTML='<style>.oc{min-height:40px;min-width:44px;padding:0 10px;background:#fff;color:#241F5C;border:1px solid #241F5C;border-radius:20px;font-size:14px;font-weight:600}.oc.on{background:#241F5C;color:#fff}.fq{display:flex;flex-direction:column;gap:6px;padding:8px 0;border-bottom:1px solid #e3e6ee}.fq .t{font-size:14px}.gt{font-size:12px;font-weight:700;color:#241F5C;margin-top:8px;text-transform:uppercase}.cv{border:1px solid #BFC6CD;border-radius:10px;background:#fff;width:100%;height:150px;touch-action:none}.ley{font-size:12px;color:#4A5A66;background:#EEF0F6;border-radius:8px;padding:8px 10px}</style>'+h;
 fCanvas()}
function fSeccion(sc,si){var st=FS.sec[si],h='<div class="card"><strong style="font-size:15px">'+esc(sc.titulo)+'</strong>';
 if(sc.t==='campos'){sc.campos.forEach(function(c){h+=fIn(c.k,c.l,c.t,st.v[c.k],'fSet(FS.sec['+si+'].v,\''+c.k+'\',this.value)',c.o)})}
 else if(sc.t==='lista'){var g='';
  if(sc.opts[0]==='Bien'||sc.opts[0]==='Bueno'||sc.opts[0]==='✓')h+='<button class="sec" onclick="fTodoL('+si+')">Marcar todo '+sc.opts[0]+'</button>';
  sc.items.forEach(function(it,i){if(it.g&&it.g!==g){g=it.g;h+='<div class="gt">'+esc(g)+'</div>'}
   h+='<div class="fq"><div class="t">'+esc(it.txt)+'</div><div class="row">'+fOpts(sc.opts,st.r[i]||'','fSetL('+si+','+i+',%V)')+'</div>'+((sc.extra||[]).map(function(e){return fIn(e.k,e.l,e.t,(st.x[i]||{})[e.k],'fSetX('+si+','+i+',\''+e.k+'\',this.value)')}).join(''))+'</div>'})}
 else if(sc.t==='matriz'){
  if(sc.leyenda&&!fLeyMap(sc))h+='<div class="ley">'+sc.leyenda.map(esc).join('<br>')+'</div>';
  st.f.forEach(function(f,fi){h+='<div class="card" style="background:#F8FAFB"><div class="sp"><strong style="font-size:13px">N° '+(fi+1)+'</strong>'+(st.f.length>1?'<button class="xb" onclick="fQuitarF('+si+','+fi+')">&times;</button>':'')+'</div>';
   sc.lab.forEach(function(c){h+=fLk(c.k,fIn(c.k,c.l,c.t,f.l[c.k],'fSetF('+si+','+fi+',\''+c.k+'\',this.value)',c.o))});
   if(sc.crit.length){h+='<button class="sec" onclick="fTodoF('+si+','+fi+')">Marcar todo '+((sc.crit[0].o||sc.opts)[0])+'</button>';var g='\u0000';
    sc.crit.forEach(function(c,ci){if(c.g&&c.g!==g){g=c.g;h+='<div class="gt">'+esc(g)+'</div>'}
     h+='<div class="fq"><div class="t">'+fCrit(sc,c)+'</div><div class="row">'+fOpts(c.o||sc.opts,f.c[ci],'fSetC('+si+','+fi+','+ci+',%V)')+'</div></div>'})}
   (sc.extra||[]).forEach(function(c){h+=fIn(c.k,c.l,c.t,f.x[c.k],'fSetFX('+si+','+fi+',\''+c.k+'\',this.value)')});h+='</div>'});
  if(st.f.length<sc.max)h+='<button class="sec" onclick="fMasF('+si+')">Agregar fila</button>'}
 else if(sc.t==='rep'){
  st.b.forEach(function(b,bi){h+='<div class="card" style="background:#F8FAFB"><div class="sp"><strong>'+esc(sc.nombre)+' '+(bi+1)+'</strong>'+(st.b.length>1?'<button class="xb" onclick="fQuitarB('+si+','+bi+')">&times;</button>':'')+'</div>';
   sc.campos.forEach(function(c){h+=fIn(c.k,c.l,c.t,b.f[c.k],'fSetBF('+si+','+bi+',\''+c.k+'\',this.value)')});
   if(!sc.cols&&(sc.opts[0]==='Bueno'))h+='<button class="sec" onclick="fTodoB('+si+','+bi+')">Marcar todo Bueno</button>';
   sc.items.forEach(function(it,i){h+='<div class="fq"><div class="t">'+esc(it.txt)+(it.req?' <span class="sub">('+esc(it.req)+')</span>':'')+'</div>';
    if(sc.cols)h+='<div class="row">'+sc.cols.map(function(c){return'<label class="fl" style="flex:1;min-width:110px">'+esc(c.l)+'<input type="text" value="'+esc((b.r[i]||{})[c.k]||'')+'" oninput="fSetBC('+si+','+bi+','+i+',\''+c.k+'\',this.value)"></label>'}).join('')+'</div>';
    else{h+='<div class="row">'+fOpts(sc.opts,b.r[i],'fSetBR('+si+','+bi+','+i+',%V)')+'</div>';if(sc.extra&&sc.extra.length)h+=fIn('o','Observación','',b.x[i],'fSetBX('+si+','+bi+','+i+',this.value)')}
    h+='</div>'});
   if(sc.fin)h+='<div class="fq"><div class="t">'+esc(sc.fin.l)+'</div><div class="row">'+fOpts(sc.fin.o,b.fin,'fSetBFin('+si+','+bi+',%V)')+'</div></div>';
   h+='</div>'});
  if(st.b.length<sc.max)h+='<button class="sec" onclick="fMasB('+si+')">Agregar '+esc(sc.nombre.toLowerCase())+'</button>'}
 return h+'</div>'}
/* ---------- manejadores ---------- */
function fSetL(si,i,v){var r=FS.sec[si].r;r[i]=(r[i]===v?'':v);fGuardar();fRe()}
function fSetX(si,i,k,v){var x=FS.sec[si].x;x[i]=x[i]||{};x[i][k]=v;fGuardar()}
function fTodoL(si){var sc=FM.sec[si];FS.sec[si].r=sc.items.map(function(){return sc.opts[0]});fGuardar();fRe()}
function fSetF(si,fi,k,v){FS.sec[si].f[fi].l[k]=v;fGuardar()}
function fSetFX(si,fi,k,v){FS.sec[si].f[fi].x[k]=v;fGuardar()}
function fSetC(si,fi,ci,v){var c=FS.sec[si].f[fi].c;c[ci]=(c[ci]===v?'':v);fGuardar();fRe()}
function fTodoF(si,fi){var sc=FM.sec[si];FS.sec[si].f[fi].c=sc.crit.map(function(c){return(c.o||sc.opts)[0]});fGuardar();fRe()}
function fMasF(si){FS.sec[si].f.push(fFila(FM.sec[si]));fGuardar();fRe()}
function fQuitarF(si,fi){FS.sec[si].f.splice(fi,1);fGuardar();fRe()}
function fSetBF(si,bi,k,v){FS.sec[si].b[bi].f[k]=v;fGuardar()}
function fSetBR(si,bi,i,v){var r=FS.sec[si].b[bi].r;r[i]=(r[i]===v?'':v);fGuardar();fRe()}
function fSetBX(si,bi,i,v){FS.sec[si].b[bi].x[i]=v;fGuardar()}
function fSetBC(si,bi,i,k,v){var r=FS.sec[si].b[bi].r;r[i]=r[i]||{};r[i][k]=v;fGuardar()}
function fSetBFin(si,bi,v){var b=FS.sec[si].b[bi];b.fin=(b.fin===v?'':v);fGuardar();fRe()}
function fTodoB(si,bi){var sc=FM.sec[si];FS.sec[si].b[bi].r=sc.items.map(function(){return sc.opts[0]});fGuardar();fRe()}
function fMasB(si){FS.sec[si].b.push(fBloque(FM.sec[si]));fGuardar();fRe()}
function fQuitarB(si,bi){FS.sec[si].b.splice(bi,1);fGuardar();fRe()}
function fRe(){var y=window.scrollY;fPintar();window.scrollTo(0,y)}
/* ---------- firma: se guarda en el servidor y se baja al entrar desde cualquier equipo ---------- */
var FSYNC=null,FSYNC_N='';
function firmaSync(){if(!S||!S.nombre)return Promise.resolve();if(FSYNC&&FSYNC_N===S.nombre)return FSYNC;FSYNC_N=S.nombre;
 FSYNC=api('firmaVer',S.nombre,S.clave).then(function(r){var loc=fFirmaGuard();
  if(r&&r.tiene&&r.img){if(r.img!==loc){try{localStorage.setItem('firma_'+S.nombre,r.img)}catch(e){}}}
  else if(r&&r.ok!==false&&!r.tiene&&loc){return api('firmaGuardar',S.nombre,S.clave,loc.split(',')[1])}
 }).catch(function(){FSYNC=null});return FSYNC}
/* ---------- firma ---------- */
function fFirmaUI(k,l){if(k!=='ins')return'';var g=fFirmaGuard();return'<div class="fq"><div class="t">'+l+'</div>'+(g?'<img src="'+g+'" style="max-height:80px;border:1px solid #ccd;border-radius:8px;background:#fff;padding:4px;margin:6px 0">':'<div class="err">Aún no registraste tu firma.</div>')+'<div class="row"><button class="sec" onclick="vistaPerfil()">'+(g?'Cambiar en Mi perfil':'Registrar en Mi perfil')+'</button></div></div>'}
function fCanvas(){['ins','sup'].forEach(function(k){var c=$('cv_'+k);if(!c)return;var w=c.clientWidth||300;c.width=w*2;c.height=300;var x=c.getContext('2d');x.scale(2,2);x.lineWidth=2.2;x.lineCap='round';x.strokeStyle='#111';
 if(FIRMAS[k]){var im=new Image();im.onload=function(){x.drawImage(im,0,0,w,150)};im.src=FIRMAS[k]}
 var d=false,p=function(e){var r=c.getBoundingClientRect(),t=e.touches?e.touches[0]:e;return[t.clientX-r.left,t.clientY-r.top]};
 function ini(e){e.preventDefault();d=true;var q=p(e);x.beginPath();x.moveTo(q[0],q[1])}
 function mov(e){if(!d)return;e.preventDefault();var q=p(e);x.lineTo(q[0],q[1]);x.stroke()}
 function fin(){if(!d)return;d=false;FIRMAS[k]=c.toDataURL('image/png')}
 c.addEventListener('mousedown',ini);c.addEventListener('mousemove',mov);window.addEventListener('mouseup',fin);
 c.addEventListener('touchstart',ini,{passive:false});c.addEventListener('touchmove',mov,{passive:false});c.addEventListener('touchend',fin)})}
function fLimpiar(k){FIRMAS[k]='';var c=$('cv_'+k);c.getContext('2d').clearRect(0,0,c.width,c.height)}
function fUsarGuardada(){FIRMAS.ins=fFirmaGuard();fRe()}
/* ---------- validar y PDF ---------- */
function fFalta(){var n=0,det=[];
 FM.hdr.forEach(function(c){if(!(FS.h[c.k]||'').trim()&&c.k!=='obj'){det.push(c.l)}});
 FM.sec.forEach(function(sc,si){var st=FS.sec[si];
  if(sc.t==='lista'){var f=0;sc.items.forEach(function(it,i){if(!st.r[i])f++});if(f)det.push(sc.titulo+': faltan '+f+' respuestas')}
  if(sc.t==='matriz'&&sc.crit.length){st.f.forEach(function(f,fi){var u=sc.lab.some(function(c){return(f.l[c.k]||'').trim()}),f2=f.c.filter(function(v){return!v}).length;if(u&&f2)det.push(sc.titulo+' N° '+(fi+1)+': faltan '+f2+' marcas');if(!u&&f.c.some(function(v){return v}))det.push(sc.titulo+' N° '+(fi+1)+': falta el nombre o código')})}
  if(sc.t==='rep'&&!sc.cols){st.b.forEach(function(b,bi){var f2=b.r.filter(function(v){return!v}).length;if(f2)det.push(sc.nombre+' '+(bi+1)+': faltan '+f2+' respuestas')})}});
 if(!FIRMAS.ins)det.push('Tu firma');return det}
function fFinalizar(){var det=fFalta();if(!FIRMAS.ins)det.push('Firma: regístrala en Mi perfil');if(det.length){$('msg').innerHTML='<div class="err">Falta completar:<br>'+det.slice(0,8).map(esc).join('<br>')+(det.length>8?'<br>y '+(det.length-8)+' más':'')+'</div>';return}
 try{localStorage.setItem('firma_'+S.nombre,FIRMAS.ins)}catch(e){}fUlt();
 if(FSRV[FM.code])return fEnviarDatos();
 $('fGen').disabled=true;$('msg').innerHTML='<div class="aviso">Armando el PDF…</div>';
 fPdf().then(function(r){var b64=r.b64,fec=FS.h.fecha||fHoy();
  var d={id:uid(),tipo:'INP',fecha:fec,insp:U.insp,pdf:b64};$('msg').innerHTML='<div class="aviso">Enviando…</div>';
  U.pdfOut=r.blob;
  return api('subirDocumento',S.nombre,S.clave,d).then(function(x){
   if(!x.ok){$('msg').innerHTML='<div class="err">'+esc(x.error)+'</div>';$('fGen').disabled=false;return}
   histAdd(d);try{localStorage.removeItem('fb_'+S.nombre+'_'+FM.code)}catch(e){}fListo(x.archivo)
  }).catch(function(e){if(red(e)){return outPut(d).then(function(){try{localStorage.removeItem('fb_'+S.nombre+'_'+FM.code)}catch(e2){}fListo('',true)})}throw e})})
 .catch(function(e){$('msg').innerHTML='<div class="err">'+esc(e.message)+'</div>';$('fGen').disabled=false})}
/* Formatos cuyo PDF arma el servidor rellenando la plantilla Excel original de Trizcon (la app guarda y envía solo los datos) */
var FSRV={'TZSC-SHE-IN-0007':1,'TZSC-SHE-IN-0014':1,'TZSC-SHE-IN-0016':1,'TZSC-SHE-IN-0011':1,'TZSC-SHE-IN-0015':1,'TZSC-SHE-IN-0017':1,'TZSC-SHE-IN-0018':1,'TZSC-SHE-IN-0019':1,'TZSC-SHE-IN-0002':1,'TZSC-SHE-IN-0003':1,'TZSC-SHE-IN-0004':1,'TZSC-SHE-IN-0005':1,'TZSC-SHE-IN-0008':1,'TZSC-SHE-IN-0010':1,'TZSC-SHE-IN-0012':1,'TZSC-SHE-IN-0013':1,'TZSC-SHE-IN-0001':1,'TZSC-SHE-IN-0006':1,'TZSC-SHE-IN-0009':1};
function fEnviarDatos(){var fec=FS.h.fecha||fHoy();
 var dt={code:FM.code,h:FS.h,sec:FS.sec,nIns:nomCompleto(),cIns:(I&&I.persona&&I.persona.cargo)||'',nSup:FS.res,cSup:'Residente',firmas:{ins:FIRMAS.ins,sup:FIRMAS.sup||''}};
 var d={id:uid(),tipo:'INP',fecha:fec,insp:U.insp,datos:dt};U.pdfOut=null;
 $('fGen').disabled=true;$('msg').innerHTML='<div class="aviso">Enviando… el PDF se arma en el servidor con el formato de Trizcon (unos segundos).</div>';
 return api('subirDocumento',S.nombre,S.clave,d).then(function(x){
  if(!x.ok){$('msg').innerHTML='<div class="err">'+esc(x.error)+'</div>';$('fGen').disabled=false;return}
  if(x.pdf){try{var bin=atob(x.pdf),u8=new Uint8Array(bin.length);for(var i=0;i<bin.length;i++)u8[i]=bin.charCodeAt(i);U.pdfOut=new Blob([u8],{type:'application/pdf'})}catch(e){}}
  histAdd(d);try{localStorage.removeItem('fb_'+S.nombre+'_'+FM.code)}catch(e){}fListo(x.archivo)
 }).catch(function(e){if(red(e)){return outPut(d).then(function(){try{localStorage.removeItem('fb_'+S.nombre+'_'+FM.code)}catch(e2){}fListo('',true)})}$('msg').innerHTML='<div class="err">'+esc(e.message)+'</div>';$('fGen').disabled=false})}
function fListo(arch,off){var h='<div class="card">'+(off?'<div class="aviso">Sin señal. '+(U.pdfOut===null?'Lo que llenaste quedó guardado en este celular. El PDF se armará y se enviará solo cuando vuelva la conexión.':'El PDF quedó guardado en este celular y se enviará solo cuando vuelva la conexión.')+'</div>':'<div class="ok">Guardado: '+esc(arch)+'</div>')+'</div>';
 h+='<div class="row">'+(U.pdfOut?'<button class="big" style="flex:1" onclick="fCompartir()">Enviar a '+esc(FS.res)+'</button>':'')+'<button class="sec big" style="flex:1" onclick="vistaInicio()">Listo</button></div><div id="msg"></div>';$('app').innerHTML=h}
function fCompartir(){var b=U.pdfOut;if(!b)return;var nm=(FM.code+' '+FM.titulo+'.pdf').replace(/[^\w .\-áéíóúñÁÉÍÓÚÑ]/g,'');var f=new File([b],nm,{type:'application/pdf'});
 if(navigator.canShare&&navigator.canShare({files:[f]}))navigator.share({files:[f],title:FM.titulo}).catch(function(){});
 else{var a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=nm;a.click();$('msg').innerHTML='<div class="aviso">Este equipo no permite compartir directo. Se descargó el PDF para que lo envíes.</div>'}}
function fTxt(v){return String(v==null?'':v)}
function fPdf(){return new Promise(function(res,rej){try{var J=window.jspdf.jsPDF,land=FM.sec.some(function(s){return s.t==='matriz'&&s.crit.length>6}),W=land?297:210,H=land?210:297,d=new J({unit:'mm',format:'a4',orientation:land?'l':'p'}),m=10,y=m;
 if(!d.autoTable)throw new Error('Falta cargar el generador de tablas. Revisa tu señal e intenta de nuevo.');
 var AT0=d.autoTable.bind(d);d.autoTable=function(o){o.didParseCell=function(q){if(q.cell&&q.cell.text&&q.cell.text[0]==='\u2713'){q.cell.text=[''];q.cell._tk=1}};o.didDrawCell=function(q){var c=q.cell;if(c&&c._tk){var cx=c.x+c.width/2,cy=c.y+c.height/2,k=Math.min(c.width,c.height)*.28;d.setDrawColor(0);d.setLineWidth(.35);d.line(cx-k,cy,cx-k*.3,cy+k*.8);d.line(cx-k*.3,cy+k*.8,cx+k,cy-k*.8)}};return AT0(o)};
 d.setDrawColor(36,31,92);d.setLineWidth(.3);d.rect(m,y,W-2*m,22);
 if(LOGO){try{var fm=/image\/png/.test(LOGO)?'PNG':'JPEG';d.addImage(LOGO,fm,m+2,y+3,46,16,undefined,'FAST')}catch(e){}}
 d.setFont('helvetica','bold');d.setFontSize(12);d.text(d.splitTextToSize(FM.titulo,W-2*m-46-62),m+50+(W-2*m-50-60)/2,y+9,{align:'center'});
 d.setFontSize(8);d.setFont('helvetica','normal');d.text(['Código: '+FM.code,'Versión: '+FM.ver,'Fecha: '+FM.fecha],W-m-3,y+7,{align:'right'});y+=24;
 var hd=[['Razón social','TRIZCON SICOIN S.A.C.','RUC','20600503503'],['Actividad económica','Construcción de sistemas contra incendios','Unidad minera','Quellaveco']];
 d.autoTable({startY:y,body:hd,theme:'grid',styles:{fontSize:8,cellPadding:1.2},columnStyles:{0:{fontStyle:'bold',fillColor:[238,240,246]},2:{fontStyle:'bold',fillColor:[238,240,246]}},margin:{left:m,right:m}});y=d.lastAutoTable.finalY+2;
 var rows=[],cur=[];FM.hdr.forEach(function(c){var v=FS.h[c.k];if(c.t==='date'&&v){var p=v.split('-');v=p[2]+'/'+p[1]+'/'+p[0]}cur.push(c.l,fTxt(v));if(cur.length===4){rows.push(cur);cur=[]}});if(cur.length){while(cur.length<4)cur.push('');rows.push(cur)}
 d.autoTable({startY:y,body:rows,theme:'grid',styles:{fontSize:8,cellPadding:1.2},columnStyles:{0:{fontStyle:'bold',fillColor:[238,240,246]},2:{fontStyle:'bold',fillColor:[238,240,246]}},margin:{left:m,right:m}});y=d.lastAutoTable.finalY+3;
 FM.sec.forEach(function(sc,si){var st=FS.sec[si],head,body=[];
  if(sc.t==='campos'){body=sc.campos.map(function(c){return[c.l,fTxt(st.v[c.k])]});d.autoTable({startY:y,head:[[{content:sc.titulo,colSpan:2,styles:{fillColor:[36,31,92]}}]],body:body,theme:'grid',styles:{fontSize:8,cellPadding:1.2},columnStyles:{0:{fontStyle:'bold',cellWidth:60,fillColor:[238,240,246]}},margin:{left:m,right:m}})}
  else if(sc.t==='lista'){var cols=['N°','Descripción'].concat(sc.opts).concat((sc.extra||[]).map(function(e){return e.l})),g='';
   sc.items.forEach(function(it,i){if(it.g&&it.g!==g){g=it.g;body.push([{content:g,colSpan:cols.length,styles:{fontStyle:'bold',fillColor:[238,240,246]}}])}var r=[String(i+1),it.txt];sc.opts.forEach(function(o){r.push(st.r[i]===o?'X':'')});(sc.extra||[]).forEach(function(e){r.push(fTxt((st.x[i]||{})[e.k]))});body.push(r)});
   d.autoTable({startY:y,head:[[{content:sc.titulo,colSpan:cols.length,styles:{fillColor:[36,31,92]}}],cols],body:body,theme:'grid',styles:{fontSize:7.5,cellPadding:1,valign:'middle'},headStyles:{fillColor:[90,86,140]},columnStyles:(function(){var o={0:{cellWidth:8}};sc.opts.forEach(function(_,i){o[2+i]={cellWidth:13,halign:'center'}});return o})(),margin:{left:m,right:m}})}
  else if(sc.t==='matriz'){var lab=sc.lab.map(function(c){return c.l}),ex=(sc.extra||[]).map(function(e){return e.l}),h1=[{content:'N°',rowSpan:2},],h2=[];
   sc.lab.forEach(function(c){h1.push({content:c.l,rowSpan:2})});
   var gs=[];sc.crit.forEach(function(c,i){var gg=c.g||'';if(gs.length&&gs[gs.length-1].g===gg&&gg)gs[gs.length-1].n++;else gs.push({g:gg,n:1})});
   var hasG=sc.crit.some(function(c){return c.g&&c.g!==''&&c.g!==sc.titulo});
   if(sc.crit.length){if(hasG){gs.forEach(function(x){h1.push({content:x.g,colSpan:x.n})});sc.crit.forEach(function(c){h2.push(c.l)})}else{sc.crit.forEach(function(c){h1.push({content:c.l,rowSpan:2})})}}
   ex.forEach(function(e){h1.push({content:e,rowSpan:2})});
   var heads=hasG?[h1,h2]:[h1];if(!hasG)h1.forEach(function(c){if(c.rowSpan)c.rowSpan=1});
   var filas=st.f.filter(function(f){return sc.lab.some(function(c){return(f.l[c.k]||'').trim()})||f.c.some(function(v){return v})});
   filas.forEach(function(f,fi){var r=[String(fi+1)];sc.lab.forEach(function(c){var v=f.l[c.k];if(c.t==='date'&&v){var p=v.split('-');v=p[2]+'/'+p[1]+'/'+p[0]}r.push(fTxt(v))});sc.crit.forEach(function(c,ci){r.push(fTxt(f.c[ci]))});(sc.extra||[]).forEach(function(e){r.push(fTxt(f.x[e.k]))});body.push(r)});
   if(!body.length){var vac=[' '];for(var q=0;q<sc.lab.length+sc.crit.length+ex.length;q++)vac.push('');body.push(vac)}
   var out=[[{content:sc.titulo,colSpan:1+sc.lab.length+sc.crit.length+ex.length,styles:{fillColor:[36,31,92]}}]].concat(heads);
   d.autoTable({startY:y,head:out,body:body,theme:'grid',styles:{fontSize:sc.crit.length>10?6.5:7.5,cellPadding:.9,halign:'center',valign:'middle'},headStyles:{fillColor:[90,86,140],fontSize:sc.crit.length>10?5.5:6.5},margin:{left:m,right:m}});
   if(sc.leyenda&&sc.leyenda.length){y=d.lastAutoTable.finalY+1;d.autoTable({startY:y,body:sc.leyenda.map(function(t){return[t]}),theme:'plain',styles:{fontSize:6.5,cellPadding:.4,textColor:[70,80,90]},margin:{left:m,right:m}})}}
  else if(sc.t==='rep'){st.b.forEach(function(b,bi){var cols,body2=[];
    if(sc.cols){cols=['N°','Descripción'].concat(sc.cols.map(function(c){return c.l}));sc.items.forEach(function(it,i){body2.push([String(i+1),it.txt+(it.req?' ('+it.req+')':'')].concat(sc.cols.map(function(c){return fTxt((b.r[i]||{})[c.k])})))})}
    else{cols=['N°','Descripción'].concat(sc.opts).concat(sc.extra&&sc.extra.length?['Observación']:[]);sc.items.forEach(function(it,i){var r=[String(i+1),it.txt];sc.opts.forEach(function(o){r.push(b.r[i]===o?'X':'')});if(sc.extra&&sc.extra.length)r.push(fTxt(b.x[i]));body2.push(r)})}
    var camp=[];for(var k=0;k<sc.campos.length;k+=2){var a=sc.campos[k],c2=sc.campos[k+1];camp.push([a.l,fTxt(b.f[a.k]),c2?c2.l:'',c2?fTxt(b.f[c2.k]):''])}
    var ex2=sc.fin?[[{content:sc.fin.l+': '+fTxt(b.fin),colSpan:cols.length,styles:{fontStyle:'bold'}}]]:[];
    if(bi>0||y>H-60){if(y>H-60){d.addPage();y=m}}
    d.autoTable({startY:y,head:[[{content:(sc.nombre+' '+(bi+1)+' · '+sc.titulo),colSpan:4,styles:{fillColor:[36,31,92]}}]],body:camp,theme:'grid',styles:{fontSize:7.5,cellPadding:1},columnStyles:{0:{fontStyle:'bold',fillColor:[238,240,246]},2:{fontStyle:'bold',fillColor:[238,240,246]}},margin:{left:m,right:m}});y=d.lastAutoTable.finalY;
    d.autoTable({startY:y,head:[cols],body:body2.concat(ex2),theme:'grid',styles:{fontSize:7,cellPadding:.8,valign:'middle'},headStyles:{fillColor:[90,86,140]},columnStyles:(function(){var o={0:{cellWidth:8}};if(!sc.cols)sc.opts.forEach(function(_,i){o[2+i]={cellWidth:13,halign:'center'}});return o})(),margin:{left:m,right:m}});y=d.lastAutoTable.finalY+3})}
  if(sc.t!=='rep')y=d.lastAutoTable.finalY+(sc.leyenda?0:3);if(sc.t==='rep'){}
  if(sc.t==='matriz'&&sc.leyenda)y=d.lastAutoTable.finalY+3});
 if(FM.niv){d.setFontSize(7);d.setTextColor(70,80,90);var tl=d.splitTextToSize(FM.niv,W-2*m);if(y+tl.length*3>H-50){d.addPage();y=m}d.text(tl,m,y+3);y+=tl.length*3+3;d.setTextColor(0)}
 if(y>H-55){d.addPage();y=m}
 var bw=(W-2*m-6)/2,fi=[{k:'ins',l:FM.firm[0]?FM.firm[0].l:'Inspector',n:nomCompleto(),c:I.persona.cargo||''},{k:'sup',l:FM.firm[1]?FM.firm[1].l:'Supervisor',n:FS.res,c:'Residente'}];
 if(FM.firm.length===1)fi=[{k:'ins',l:'Inspector',n:nomCompleto(),c:I.persona.cargo||''},{k:'sup',l:FM.firm[0].l,n:FS.res,c:'Residente'}];
 fi.forEach(function(f,i){var x0=m+i*(bw+6);d.setDrawColor(36,31,92);d.rect(x0,y,bw,42);d.setFont('helvetica','bold');d.setFontSize(8);d.text(f.l.toUpperCase(),x0+bw/2,y+4.5,{align:'center'});
  if(FIRMAS[f.k]){try{var ip=d.getImageProperties(FIRMAS[f.k]),r=Math.min(50/ip.width,22/ip.height);d.addImage(FIRMAS[f.k],'PNG',x0+bw/2-ip.width*r/2,y+6+(22-ip.height*r)/2,ip.width*r,ip.height*r)}catch(e){}}
  d.setFont('helvetica','normal');d.setFontSize(8);d.line(x0+8,y+30,x0+bw-8,y+30);d.text('Nombre: '+f.n,x0+3,y+34);d.text('Cargo: '+f.c,x0+3,y+38);
  var fe=FS.h.fecha||fHoy(),p=fe.split('-');d.text('Fecha: '+p[2]+'/'+p[1]+'/'+p[0],x0+bw-3,y+38,{align:'right'})});
 var b=d.output('blob'),rd=new FileReader();rd.onload=function(){res({blob:b,b64:String(rd.result).split(',')[1]})};rd.onerror=function(){rej(new Error('No se pudo armar el PDF.'))};rd.readAsDataURL(b)}catch(e){rej(e)}})}

/* ---------- datos automáticos, precarga y perfil ---------- */
var CONTRATO='2.MAY.5467 - Quellaveco',FLOCK=['proy','resp','ins','por'],PRE=['0001','0006','0007','0009','0014','0015','0016'],SKIP=['obs','com','falt','sal','rep','fec','por','o'],NC_DEF={'Cinthia Granda Ramirez':'Cinthia Vanessa Granda Ramirez'};
function nomCompleto(){var n=(typeof S!=='undefined'&&S)?S.nombre:'';try{var v=localStorage.getItem('nc_'+n);if(v)return v}catch(e){}return NC_DEF[n]||n}
function fAuto(h){if(!h)return;if(h.proy!==undefined)h.proy=CONTRATO;if(h.resp!==undefined)h.resp=nomCompleto();if(h.ins!==undefined)h.ins=nomCompleto()}
function fLk(k,t){return FLOCK.indexOf(k)>=0?t.replace('<input ','<input readonly style="background:#EEF1F4;color:#555" '):t}
function fLeyMap(sc){if(!sc.leyenda||!sc.crit||!sc.crit.length)return null;var m={};sc.leyenda.forEach(function(x){var r=/^(\d+)\.\s*(.+)$/.exec(x);if(r)m[r[1]]=r[2]});return sc.crit.every(function(c){return m[c.l]})?m:null}
function fCrit(sc,c){var m=fLeyMap(sc);return m?esc(c.l+'. '+m[c.l]):(sc.leyenda&&/^\d+$/.test(c.l)?'Punto '+esc(c.l):esc(c.l))}
function fCp(o){var r={};Object.keys(o||{}).forEach(function(k){if(SKIP.indexOf(k)<0)r[k]=o[k]});return r}
function fPre(s){try{var cod=FM.code.slice(-4);if(PRE.indexOf(cod)<0)return;var u=JSON.parse(localStorage.getItem('ult_'+S.nombre+'_'+cod)||'null');if(!u||u.sec.length!==FM.sec.length)return;
 Object.keys(u.h).forEach(function(k){if(s.h[k]!==undefined&&['fecha','hora','proy','resp','ins','plan'].indexOf(k)<0)s.h[k]=u.h[k]});
 FM.sec.forEach(function(sc,i){var a=u.sec[i],o=s.sec[i];if(!a||a.t!==sc.t)return;
  if(sc.t==='campos')o.v=fCp(a.v);
  if(sc.t==='rep'&&a.b&&a.b.length){o.b=a.b.slice(0,sc.max||a.b.length).map(function(q){var b=fBloque(sc);b.f=fCp(q.f);if(sc.cols&&q.r&&q.r.length===sc.items.length)b.r=q.r.map(fCp);return b})}
  if(sc.t==='matriz'&&a.f&&a.f.length){o.f=a.f.slice(0,sc.max||a.f.length).map(function(q){var f=fFila(sc);var l=fCp(q.l);Object.keys(l).forEach(function(k){f.l[k]=l[k]});f.x=fCp(q.x);return f})}});
 var p=u.w.split('-');s.pre=p[2]+'/'+p[1]+'/'+p[0]}catch(e){}}
function fUlt(){try{var cod=FM.code.slice(-4);if(PRE.indexOf(cod)<0)return;var u={w:fHoy(),h:{},sec:[]};Object.keys(FS.h).forEach(function(k){if(['fecha','hora','proy','resp','ins','plan'].indexOf(k)<0)u.h[k]=FS.h[k]});
 FM.sec.forEach(function(sc,i){var st=FS.sec[i],a={t:sc.t};if(sc.t==='campos')a.v=fCp(st.v);if(sc.t==='rep')a.b=st.b.map(function(b){return{f:fCp(b.f),r:sc.cols?b.r.map(fCp):null}});if(sc.t==='matriz')a.f=st.f.map(function(f){return{l:fCp(f.l),x:fCp(f.x)}});u.sec.push(a)});
 var js=JSON.stringify(u);localStorage.setItem('ult_'+S.nombre+'_'+cod,js);api('ultGuardar',S.nombre,S.clave,cod,js).catch(function(){})}catch(e){}}
/* Última inspección ligada al usuario: se baja del servidor (o se sube la local si es más nueva) antes de precargar */
function ultSync(cod){if(!S||!S.nombre||PRE.indexOf(cod)<0)return Promise.resolve();var k='ult_'+S.nombre+'_'+cod,loc=null;try{loc=JSON.parse(localStorage.getItem(k)||'null')}catch(e){}
 return api('ultVer',S.nombre,S.clave,cod).then(function(r){if(!r||r.ok===false)return;var sv=null;if(r.tiene){try{sv=JSON.parse(r.json)}catch(e){}}
  if(sv&&(!loc||String(sv.w)>String(loc.w))){try{localStorage.setItem(k,r.json)}catch(e){}}
  else if(loc&&(!sv||String(loc.w)>String(sv.w))){return api('ultGuardar',S.nombre,S.clave,cod,JSON.stringify(loc))}
 }).catch(function(){})}
function vistaPerfil(){hdr();nav('');var h=tit('Mi perfil','');
 h+='<style>.pfi{max-height:110px;border:1px solid #ccd;border-radius:8px;background:#fff;padding:4px;margin:8px 0}</style>';
 h+='<div class="card"><strong>Nombre completo</strong><label class="fl">Dos nombres y dos apellidos<input id="pfNc" type="text" value="'+esc(nomCompleto())+'"></label><div class="row"><button class="big" style="flex:1" onclick="pfGuardarNc()">Guardar nombre</button></div><div id="pfM1"></div></div>';
 h+='<div class="card"><strong>Firma</strong><div id="pfFi"></div><div class="row"><button class="big" style="flex:1" onclick="$(\'pfFile\').click()">Tomar foto o elegir imagen</button><button class="sec" onclick="pfQuitarFi()">Quitar</button></div><input id="pfFile" type="file" accept="image/*" style="display:none"><div id="pfM2"></div></div>';
 if(I&&I.persona&&I.persona.ssoma)h+='<div class="card"><button class="big" style="width:100%" onclick="vistaPersonal()">Personal</button></div>';
 $('app').innerHTML=h;pfFiPinta();firmaSync().then(function(){if($('pfFi'))pfFiPinta()});$('pfFile').onchange=pfFiProc}
function pfMsg(i,t,e){$('pfM'+i).innerHTML='<div class="'+(e?'err':'ok')+'">'+esc(t)+'</div>'}
function pfGuardarNc(){var v=($('pfNc').value||'').trim().replace(/\s+/g,' ');if(v.split(' ').length<3){pfMsg(1,'Escribe tus nombres y apellidos completos.',1);return}try{localStorage.setItem('nc_'+S.nombre,v);pfMsg(1,'Guardado.')}catch(e){pfMsg(1,'No se pudo guardar en este celular.',1)}}
function pfFiPinta(){var g=fFirmaGuard();$('pfFi').innerHTML=g?'<img class="pfi" src="'+g+'">':'<div class="sub">Sin firma registrada. Firma en una hoja blanca con lapicero oscuro y toma la foto.</div>'}
function pfFiProc(){var f=this.files&&this.files[0];if(!f)return;var rd=new FileReader();rd.onload=function(){var im=new Image();im.onload=function(){
 var m=Math.min(1,700/Math.max(im.width,im.height)),w=Math.round(im.width*m),hh=Math.round(im.height*m),c=document.createElement('canvas');c.width=w;c.height=hh;var x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,w,hh);x.drawImage(im,0,0,w,hh);
 var d=x.getImageData(0,0,w,hh),a=d.data,mn=1e9,mx=0,l,i;for(i=0;i<a.length;i+=4){l=.3*a[i]+.59*a[i+1]+.11*a[i+2];if(l<mn)mn=l;if(l>mx)mx=l}
 var fondo=mx,tinta=Math.min(mn+60,fondo-40),X0=w,X1=0,Y0=hh,Y1=0;
 for(i=0;i<a.length;i+=4){l=.3*a[i]+.59*a[i+1]+.11*a[i+2];var al=Math.max(0,Math.min(255,(fondo-25-l)/Math.max(20,fondo-25-tinta)*255));a[i]=a[i+1]=a[i+2]=15;a[i+3]=al;if(al>90){var p=i/4,px=p%w,py=(p-px)/w;if(px<X0)X0=px;if(px>X1)X1=px;if(py<Y0)Y0=py;if(py>Y1)Y1=py}}
 if(X1<=X0||Y1<=Y0){pfMsg(2,'No se vio la firma. Toma la foto con buena luz, sobre hoja blanca.',1);return}
 x.putImageData(d,0,0);var pad=6,cx=Math.max(0,X0-pad),cy=Math.max(0,Y0-pad),cw=Math.min(w-cx,X1-X0+2*pad),ch=Math.min(hh-cy,Y1-Y0+2*pad),o=document.createElement('canvas');o.width=cw;o.height=ch;o.getContext('2d').drawImage(c,cx,cy,cw,ch,0,0,cw,ch);
 var du=o.toDataURL('image/png');try{localStorage.setItem('firma_'+S.nombre,du)}catch(e){}pfFiPinta();pfMsg(2,'Guardando…');api('firmaGuardar',S.nombre,S.clave,du.split(',')[1]).then(function(r){if(r&&r.ok===false)throw new Error(r.error||'Error');FSYNC=null;pfMsg(2,'Firma guardada. Aparece en cualquier equipo donde entres con tu usuario.')}).catch(function(e){pfMsg(2,'Quedó en este equipo pero no se subió al servidor ('+e.message+'). Vuelve a intentarlo con señal.',1)})};im.src=rd.result};rd.readAsDataURL(f)}
function pfQuitarFi(){try{localStorage.removeItem('firma_'+S.nombre)}catch(e){}pfFiPinta();pfMsg(2,'Quitando…');api('firmaQuitar',S.nombre,S.clave).then(function(r){if(r&&r.ok===false)throw new Error(r.error||'Error');FSYNC=null;pfMsg(2,'Firma quitada.')}).catch(function(e){pfMsg(2,'Se quitó de este equipo, pero no del servidor ('+e.message+').',1)})}

/* ---------- inspecciones por firmar (residente) ---------- */
var PEND=null;
function pendCargar(){var d=$('tFir');if(!d||!S)return;api('pendMias',S.nombre,S.clave).then(function(r){if(!r||!r.ok||!r.lista||!r.lista.length){d.innerHTML='';return}PEND=r;d.innerHTML=tile('doc','Por firmar','vistaPend()',r.lista.length)}).catch(function(){})}
function vistaPend(){hdr();nav('inicio');$('app').innerHTML='<div class="card">Cargando…</div>';firmaSync().then(pendPintar,pendPintar)}
function pendPintar(){var r=PEND||{lista:[]},g=fFirmaGuard(),h=tit('Por firmar','Inspecciones dirigidas a ti');
 h+=r.lista.map(function(x,i){return'<div class="card"><strong>'+esc(String(x.archivo).replace(/\.pdf$/i,''))+'</strong><div class="sub">Registrada por '+esc(x.por)+'</div><div class="row"><button class="sec" onclick="pendVerDoc('+i+')">Ver documento</button></div>'+(g?'<div class="fq"><div class="t">Tu firma</div><img src="'+g+'" style="max-height:80px;border:1px solid #ccd;border-radius:8px;background:#fff;padding:4px;margin:6px 0"></div><div class="row"><button class="big" onclick="pendFirmarDoc('+i+')">Aprobar y firmar</button></div>':'<div class="err">Aún no registraste tu firma.</div><div class="row"><button class="sec" onclick="vistaPerfil()">Registrar en Mi perfil</button></div>')+'</div>'}).join('');
 if(!r.lista.length)h+='<div class="card">No tienes inspecciones por firmar.</div>';
 $('app').innerHTML=h}
function pendVerDoc(i){var x=PEND.lista[i],w=window.open('','_blank');api('pendVer',S.nombre,S.clave,x.fid).then(function(r){if(!r.ok)throw new Error(r.error);var bin=atob(r.pdf),u8=new Uint8Array(bin.length);for(var k=0;k<bin.length;k++)u8[k]=bin.charCodeAt(k);var u=URL.createObjectURL(new Blob([u8],{type:'application/pdf'}));if(w)w.location=u;else location.href=u}).catch(function(e){if(w)w.close();alert(e.message)})}
function pendFirmarDoc(i){var x=PEND.lista[i];if(!confirm('¿Firmar con tu firma registrada?\n'+x.archivo))return;$('app').innerHTML='<div class="card">Firmando…</div>';api('pendFirmar',S.nombre,S.clave,x.fid).then(function(r){if(!r.ok)throw new Error(r.error);PEND.lista.splice(i,1);if(PEND.lista.length)vistaPend();else vistaInicio()}).catch(function(e){alert(e.message);vistaPend()})}

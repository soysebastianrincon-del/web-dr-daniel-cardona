(function(){
  var d=document, root=d.documentElement;
  root.classList.remove('no-js');
  var WA='573105302266';
  var GA_ID='G-XXXXXXXXXX'; // PENDIENTE: ID de medición de Google Analytics del Gmail del doctor

  // Header borde al hacer scroll + barra inferior móvil
  var hdr=d.querySelector('.hdr'), mbar=d.querySelector('.mbar');
  function onScroll(){
    var y=window.scrollY;
    if(hdr) hdr.classList.toggle('scrolled', y>8);
    if(mbar){
      var form=d.getElementById('agenda');
      var nearForm=false;
      if(form){var r=form.getBoundingClientRect(); nearForm=r.top<window.innerHeight && r.bottom>0;}
      mbar.classList.toggle('show', y>420 && !nearForm);
    }
  }
  window.addEventListener('scroll',onScroll,{passive:true}); onScroll();

  // Menú móvil
  var btn=d.querySelector('.menu-btn'), mnav=d.getElementById('mnav');
  if(btn&&mnav){
    btn.addEventListener('click',function(){
      var open=mnav.classList.toggle('open');
      btn.setAttribute('aria-expanded',open);
      d.body.style.overflow=open?'hidden':'';
    });
    mnav.addEventListener('click',function(e){ if(e.target.closest('a')){mnav.classList.remove('open');btn.setAttribute('aria-expanded','false');d.body.style.overflow='';}});
  }

  // Aparición suave
  var els=d.querySelectorAll('.rv');
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}})},{rootMargin:'0px 0px -8% 0px'});
    els.forEach(function(el){io.observe(el)});
  } else els.forEach(function(el){el.classList.add('in')});

  // Eventos de Analytics (solo si aceptó cookies)
  function track(name,params){ if(window.gtag && localStorage.getItem('ck')==='yes') window.gtag('event',name,params||{}); }
  d.addEventListener('click',function(e){
    var a=e.target.closest('a'); if(!a) return;
    if(a.href.indexOf('wa.me')>-1) track('click_whatsapp',{ubicacion:a.dataset.loc||'enlace'});
    if(a.href.indexOf('tel:')===0) track('click_llamar');
  });

  // Formulario de agenda -> WhatsApp
  var f=d.getElementById('form-agenda');
  if(f){
    var motivo=f.querySelector('[name=motivo]'), salud=f.querySelector('#salud-wrap'), err=f.querySelector('.err');
    function toggleSalud(){ var has=motivo.value.trim().length>0; salud.hidden=!has; salud.querySelector('input').required=has; }
    motivo.addEventListener('input',toggleSalud); toggleSalud();
    var last=0;
    f.addEventListener('submit',function(e){
      e.preventDefault(); err.textContent='';
      if(f.querySelector('[name=empresa]').value) return; // trampa anti-spam
      if(Date.now()-last<8000){err.textContent='Espera unos segundos antes de volver a enviar.';return;}
      var nombre=f.nombre.value.trim(), tel=f.telefono.value.replace(/\D/g,'');
      if(nombre.length<2){err.textContent='Escribe tu nombre.';f.nombre.focus();return;}
      if(tel.length<7){err.textContent='Escribe un número de WhatsApp válido.';f.telefono.focus();return;}
      if(!f.autoriza.checked){err.textContent='Para enviar, acepta el tratamiento de tus datos.';f.autoriza.focus();return;}
      if(motivo.value.trim() && !f.autoriza_salud.checked){err.textContent='Para incluir el motivo de consulta, autoriza el tratamiento de ese dato de salud o borra el campo.';return;}
      last=Date.now();
      var msg='Hola Dr. Cardona, quiero agendar una valoración.%0A%0A'+
        '*Nombre:* '+encodeURIComponent(nombre)+'%0A'+
        '*WhatsApp:* '+encodeURIComponent(f.telefono.value.trim())+'%0A'+
        '*Me interesa:* '+encodeURIComponent(f.interes.value)+'%0A'+
        '*Modalidad:* '+encodeURIComponent(f.modalidad.value)+'%0A'+
        '*Ciudad:* '+encodeURIComponent(f.ciudad.value.trim()||'—')+
        (motivo.value.trim()?'%0A*Motivo:* '+encodeURIComponent(motivo.value.trim()):'');
      track('generate_lead',{interes:f.interes.value,modalidad:f.modalidad.value});
      window.open('https://wa.me/'+WA+'?text='+msg,'_blank','noopener');
    });
  }

  // Cookies + Google Analytics solo con consentimiento
  var ck=d.querySelector('.ck');
  function loadGA(){
    if(window.__ga||GA_ID.indexOf('XXXX')>-1) return; window.__ga=1;
    var s=d.createElement('script'); s.async=true; s.src='https://www.googletagmanager.com/gtag/js?id='+GA_ID; d.head.appendChild(s);
    window.dataLayer=window.dataLayer||[]; window.gtag=function(){dataLayer.push(arguments)};
    gtag('js',new Date()); gtag('config',GA_ID,{anonymize_ip:true});
  }
  function choice(){ try{return localStorage.getItem('ck')}catch(e){return null} }
  function setChoice(v){ try{localStorage.setItem('ck',v)}catch(e){} ck.classList.remove('show'); if(v==='yes') loadGA(); }
  if(ck){
    var c=choice();
    if(c==='yes') loadGA(); else if(!c) ck.classList.add('show');
    ck.querySelector('[data-ck=yes]').addEventListener('click',function(){setChoice('yes')});
    ck.querySelector('[data-ck=no]').addEventListener('click',function(){setChoice('no')});
    d.querySelectorAll('[data-ck-open]').forEach(function(b){b.addEventListener('click',function(){ck.classList.add('show')})});
  }
})();

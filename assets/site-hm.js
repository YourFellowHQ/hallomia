/* ============================================================
   Hallo Mia, shared nav + footer (clean-URL / folder structure)
   Pages include <div id="site-nav"></div> and <div id="site-foot"></div>,
   set <body data-page="..."> for the active link and
   <body data-depth="0"> on the homepage (root) or data-depth="1" on subpages.
   ============================================================ */
(function(){

  /* ============================================================
     CRM-KOPPELING (Constant Contact Lead Gen & CRM, ex-SharpSpring)
     >>> VUL HIER de vier gegevens van Paul / Constant Contact in. <<<
     Zolang ENDPOINT leeg is draait alles in DEMO-modus: elk formulier
     toont gewoon zijn succesboodschap zonder iets te versturen.
     Zodra je ENDPOINT (+ de rest) invult, verstuurt de HELE site direct
     echt naar Constant Contact. Niets anders hoeft aangepast.
     ============================================================ */
  var CRM = {
    endpoint:   '',          // [WACHT OP PAUL] endpoint-URL van het CC-formulier
    formId:     '',          // [WACHT OP PAUL] form-ID
    trackingId: '',          // [WACHT OP PAUL] tracking-ID
    // [WACHT OP PAUL] exacte veldnamen zoals Constant Contact ze verwacht.
    // Links = onze veldnaam (name="" op de site), rechts = de CC-veldnaam.
    fieldMap: {
      email:   'email',
      naam:    'first_name',
      bedrijf: 'company',
      tel:     'phone',
      site:    'website',
      bericht: 'waar_wil_je_mee_aan_de_slag',  // bestaand custom veld
      _bron:   'bron'         // verborgen bron-tag (self-serve/warm/koud); leeg = niet sturen
    },
    // GTM-container (al aangemaakt, zie bouwdoc). Zet loadGTM op true zodra
    // de cookie/consent-afhandeling rond is (AVG-punt in het bouwdoc).
    gtmId:   'GTM-MNL39P7S',
    loadGTM: true,
    // GA4-property "Hallo Mia". Zet loadGA op false om het meten te stoppen.
    gaId:    'G-QB20D38EG3',
    loadGA:  true,
    // Meta-pixel (gegevensset "Hallo Mia website"). Laadt pas na toestemming
    // in de cookiemelding. Zet loadPixel op false om het adverteren-meten te stoppen.
    pixelId:   '1473984194748715',
    loadPixel: true
  };
  window.CRM_CONFIG = CRM;
  window.dataLayer = window.dataLayer || [];

  window.gtag=function(){window.dataLayer.push(arguments);};
  /* GA4 met Consent Mode v2. Alles staat standaard op denied; GA4 laadt wel
     direct, maar zonder cookie: Google stuurt dan cookieloze pings. Die zie je
     in Realtime, maar zonder client_id vormen ze geen sessie en vallen ze uit de
     standaardrapporten tenzij Google ze modelleert (vereist volume).
     Na een 'ja' in de cookiemelding gaat analytics_storage op granted en wordt er
     wel een cookie gezet. Geen advertentiesignalen, geen cross-site volgen. */
  gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied',wait_for_update:500});
  window.hmLaadGA=function(){
    if(!CRM.gaId || !CRM.loadGA || window.__hmGA) return;
    window.__hmGA=true;
    var gs=document.createElement('script');
    gs.async=true;gs.src='https://www.googletagmanager.com/gtag/js?id='+CRM.gaId;
    document.head.appendChild(gs);
    gtag('js',new Date());
    gtag('config',CRM.gaId,{allow_google_signals:false,allow_ad_personalization_signals:false});
  };
  /* Laden zodra de pagina zichtbaar is (na 'load'), cookieloos zonder toestemming.
     Zo strijdt het niet met tekst en beeld om de verbinding. */
  window.hmNaLaden=function(fn){ if(document.readyState==='complete') setTimeout(fn,0); else window.addEventListener('load',function(){ setTimeout(fn,0); }); };
  hmNaLaden(hmLaadGA);

  /* ============================================================
     COOKIEMELDING + META-PIXEL
     De pixel is een advertentiecookie, dus die laadt alleen na een
     uitdrukkelijk "ja" in de melding. Keuze staat een jaar vast in
     localStorage ('hm-cookies'). Een 'ja' zet ook analytics_storage op granted.
     Keuze opnieuw laten kiezen: window.hmCookieVoorkeur() in de console
     of een link met data-cookie-voorkeur.
     ============================================================ */
  (function pixelConsent(){
    var KEY = 'hm-cookies';
    function lees(){ try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch(e){ return null; } }
    function schrijf(ja){ try { localStorage.setItem(KEY, JSON.stringify({ads:!!ja, op:Date.now()})); } catch(e){} }

    function laadPixel(){
      if(!CRM.pixelId || !CRM.loadPixel || window.fbq) return;
      !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};
      if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
      t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
      fbq('init', CRM.pixelId);
      fbq('track', 'PageView');
      // Demoformulier verzonden: de bedankpagina is het enige signaal. Vuurt ook als de
      // bezoeker pas hier cookies accepteert. sessionStorage voorkomt dubbel tellen bij refresh.
      if(/\/bedankt-voor-je-interesse\//.test(location.pathname) && !sessionStorage.getItem('hm-demo-lead-fb')){
        try { sessionStorage.setItem('hm-demo-lead-fb','1'); } catch(e){}
        fbq('track','Lead',{content_name:'demo'});
      }
      // Inhaakkalender aangevraagd: telt alleen na het invullen van het formulier, één keer per sessie.
      if(/\/blog\/inhaakkalender-2027\/bedankt\//.test(location.pathname) && sessionStorage.getItem('hm-ik-lead') === '1'){
        try { sessionStorage.setItem('hm-ik-lead','geteld'); } catch(e){}
        fbq('track','Lead',{content_name:'inhaakkalender-2027'});
      }
      // Wie de prijzen bekeek is een warme retargeting-groep.
      if(/\/prijzen\//.test(location.pathname)) fbq('track','ViewContent',{content_name:'Prijzen'});
      if(window.gtag) gtag('consent','update',{ad_storage:'granted',ad_user_data:'granted',ad_personalization:'granted'});
    }
    window.hmLaadPixel = laadPixel;

    // Pad naar de site-root, want de melding staat ook op pagina's twee mappen diep.
    function ckRoot(){
      var d = parseInt((document.body.getAttribute('data-depth') || '1'), 10);
      if(isNaN(d) || d < 0) d = 1;
      return d === 0 ? '' : new Array(d + 1).join('../');
    }

    function melding(){
      var w = document.createElement('div');
      w.id = 'hm-cookiebalk';
      w.setAttribute('role','dialog');
      w.setAttribute('aria-label','Cookievoorkeur');
      w.innerHTML = '<div class="hm-ck-card">'
        + '<div class="hm-ck-txt"><strong>Cookies</strong>We gebruiken cookies om de website te laten werken. Met jouw toestemming meten we ook hoe de site gebruikt wordt en hoe onze advertenties presteren.</div>'
        + '<div class="hm-ck-btns">'
        + '<button type="button" class="hm-ck-nee">Weigeren</button>'
        + '<button type="button" class="hm-ck-ja">Accepteren</button>'
        + '</div></div>';
      var st = document.createElement('style');
      st.textContent = '#hm-cookiebalk{position:fixed;left:0;right:0;bottom:0;z-index:9000;padding:14px;display:flex;justify-content:center;pointer-events:none;animation:hmCkIn .28s ease-out both}'
        + '@keyframes hmCkIn{from{transform:translateY(12px)}to{transform:none}}'
        + '#hm-cookiebalk .hm-ck-card{pointer-events:auto;max-width:600px;width:100%;background:#fff;border:1px solid #E4E7EB;border-radius:12px;box-shadow:0 8px 28px rgba(15,18,22,0.10);padding:12px 14px;display:flex;gap:14px;align-items:center;flex-wrap:wrap}'
        + '#hm-cookiebalk .hm-ck-txt{flex:1 1 240px;font-size:13.5px;line-height:1.5;color:#4A5058}'
        + '#hm-cookiebalk .hm-ck-txt strong{display:block;font-size:14.5px;font-weight:600;color:#0F1216;margin-bottom:3px}'
        + '#hm-cookiebalk .hm-ck-btns{display:flex;gap:8px;flex:0 0 auto}'
        + '#hm-cookiebalk button{font:inherit;font-size:13.5px;font-weight:600;border-radius:8px;padding:10px 16px;cursor:pointer;border:1px solid transparent;min-height:44px}'
        + '#hm-cookiebalk .hm-ck-nee{background:#fff;border-color:#D6DAE0;color:#4A5058}'
        + '#hm-cookiebalk .hm-ck-nee:hover{border-color:#0F1216;color:#0F1216}'
        + '#hm-cookiebalk .hm-ck-ja{background:#0F1216;color:#fff}'
        + '#hm-cookiebalk .hm-ck-ja:hover{background:#000}'
        + '@media(max-width:560px){#hm-cookiebalk .hm-ck-btns{width:100%}#hm-cookiebalk .hm-ck-btns button{flex:1}}';
      document.head.appendChild(st);
      document.body.appendChild(w);
      function sluit(ja){ schrijf(ja); w.remove(); if(ja){ gtag('consent','update',{analytics_storage:'granted'}); laadPixel(); } }
      w.querySelector('.hm-ck-ja').addEventListener('click', function(){ sluit(true); });
      w.querySelector('.hm-ck-nee').addEventListener('click', function(){ sluit(false); });
    }

    var keus = lees();
    if(keus && keus.ads){ gtag('consent','update',{analytics_storage:'granted'}); laadPixel(); }
    // Meteen tonen: een bezoeker uit een advertentie die binnen een paar tellen
    // wegklikt moet de keuze ook gehad hebben (en de pixel kan dan nog vuren).
    else if(!keus) melding();

    window.hmCookieVoorkeur = function(){ try { localStorage.removeItem(KEY); } catch(e){} melding(); };
    document.addEventListener('click', function(e){
      var a = e.target.closest && e.target.closest('[data-cookie-voorkeur]');
      if(a){ e.preventDefault(); window.hmCookieVoorkeur(); }
    });
  })();

  /* GTM laden, alleen als ingeschakeld (loadGTM:true) */
  if(CRM.gtmId && CRM.loadGTM) hmNaLaden(function(){
    (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});
    var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';
    j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;
    f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer',CRM.gtmId);
  });

  var body = document.body;
  var page = body.getAttribute('data-page') || '';
  var depth = parseInt(body.getAttribute('data-depth') || '1', 10);
  if (isNaN(depth) || depth < 0) depth = 1;
  var R = depth === 0 ? '' : new Array(depth + 1).join('../');
  var HOME = R === '' ? './' : R;

  /* Livegang-datum. Erna: "Registreren" (naar de app) + "Contact". */
  var LIVE_DATE = new Date('2026-07-06T00:00:00');
  var isLive = new Date() >= LIVE_DATE;
  var navCTA = isLive
    ? '<a class="cta ghost" href="'+R+'demo/">Plan je demo in</a>'
      + '<a class="cta ghost" href="'+R+'contact/">Contact</a>'
      + '<a class="cta cta-reg" href="https://app.yourfellow.nl/?bron=site-header">Registreren</a>'
      + '<a class="cta cta-m-demo" href="'+R+'demo/">Plan je demo in</a>'
    : '<a class="cta ghost" href="'+R+'demo/">Plan je demo in</a>'
      + '<a class="cta cta-reg" href="https://app.yourfellow.nl/?bron=site-header">Registreren</a>'
      + '<a class="cta cta-m-demo" href="'+R+'demo/">Plan je demo in</a>';

  (function(){var s=document.createElement('style');s.id='hm-nav-m';s.textContent='.nav-r .cta-m-demo,.nav-m-cta{display:none}@media(max-width:1280px){.topbar .nav-r .cta-reg{display:none}.topbar .nav-r .cta-m-demo{display:inline-flex}.topbar .nav-links .nav-m-cta{display:grid}}';document.head.appendChild(s);})();

  var BRAND = '<a class="brand" href="' + HOME + '">'
    + '<span class="mk">HQ</span>'
    + '<span class="wordmark">YourFellow</span></a>';

  var BRAND_HEADER = '<a class="brand brand-mia" href="' + HOME + '">'
    + '<img class="mia-mk" src="' + R + 'assets/mia-drawn.png" alt="Mia" width="40" height="40">'
    + '<span class="brand-tx"><span class="wordmark">Mia</span>'
    + '<span class="brand-sub">je AI-marketing collega</span></span></a>';

  var links = [
    {id:'wat',     slug:'wat-doet-het', label:'Wat doet het'},
    {id:'mia',     slug:'mia',          label:'Mia'},
    {id:'voor',    slug:'voor-wie',     label:'Voor wie'},
    {id:'case',    slug:'cases',        label:'Klantverhalen'},
    {id:'prijzen', slug:'prijzen',      label:'Prijzen'},
    {id:'blog',    slug:'blog',         label:'Blogs'},
    {id:'over',    slug:'over-ons',     label:'Over ons'}
  ];

  (function(){var s=document.createElement('style');s.id='hm-award-css';s.textContent='.hm-award{display:flex;align-items:center;justify-content:center;gap:12px;background:linear-gradient(90deg,#2C1A5E 0%,#731F5D 33%,#A52D5C 50%,#EC445B 72%,#FD585F 100%);color:#fff;font-size:14.5px;font-weight:400;line-height:1.35;padding:10px 16px;text-align:center;text-decoration:none}.hm-award b{font-weight:700;margin-right:10px}.hm-award i{flex:none;width:22px;height:22px;border-radius:50%;background:#fff;color:#C73A5E;display:flex;align-items:center;justify-content:center;font-style:normal;font-size:12px;font-weight:700}@media(max-width:700px){.hm-award{font-size:12.5px;padding:8px 12px;gap:8px}.hm-award b{display:block;margin-right:0}}';document.head.appendChild(s);})();

  var navHTML = ''
    + '<a class="hm-award" href="' + R + '#gebouwd-door"><span><b>Beste AI Marketing Bureau van Nederland</b>Winnaar Dutch Search Awards 2026</span><i aria-hidden="true">↗</i></a>'
    + '<header class="topbar"><div class="wrap-wide topbar-in">'
    +   BRAND_HEADER
    +   '<nav class="nav-links" id="navLinks">'
    +     links.map(function(l){
            if(!l.dd) return '<a href="'+R+l.slug+'/"'+(page===l.id?' class="on"':'')+'>'+l.label+'</a>';
            var on = l.items.some(function(it){ return page===it.id; });
            return '<div class="nav-dd'+(on?' on':'')+'">'
              + '<button type="button" class="nav-dd-t" aria-expanded="false">'+l.label
              + '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg></button>'
              + '<div class="nav-dd-m">'
              +   l.items.map(function(it){
                    return '<a href="'+R+it.slug+'/"'+(page===it.id?' class="on"':'')+'><b>'+it.label+'</b>'
                      + (it.note?'<span>'+it.note+'</span>':'')+'</a>';
                  }).join('')
              +   '<span class="nav-dd-soon">Meer branches volgen</span>'
              + '</div></div>';
          }).join('')
    +   '<div class="nav-m-cta">'
    +     '<a class="nmc-demo" href="https://app.yourfellow.nl/?bron=site-menu">Registreren<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg></a>'
    +     '<a class="nmc-contact" href="'+R+'contact/">Contact</a>'
    +   '</div>'
    +   '</nav>'
    +   '<div class="nav-r">'
    +     navCTA
    +     '<button class="nav-burger" id="navBurger" aria-label="Menu">'
    +       '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>'
    +     '</button>'
    +   '</div>'
    + '</div></header>';

  var footHTML = ''
    + '<footer class="site-foot"><div class="wrap">'
    +   '<div class="top">'
    +     '<div class="about">'
    +       BRAND
    +       '<p class="hq-note">Hallo Mia is onze kennismaking. Het platform heet straks <b>YourFellow HQ</b>, op <a href="https://app.yourfellow.nl/?bron=site-footer" target="_blank" rel="noopener">app.yourfellow.nl</a>, met Mia als je assistent.</p>'
    +       '<div class="award">Gemaakt door <a class="yflink" href="https://yourfellow.nl/" target="_blank" rel="noopener">YourFellow</a>, performance marketing uit Zevenbergen. <a class="yflink" href="https://www.linkedin.com/company/yourfellow/" target="_blank" rel="noopener">Volg ons op LinkedIn</a></div>'
    +     '</div>'
    +     '<div class="col"><h5>Product</h5>'
    +       '<a href="'+R+'wat-doet-het/">Wat doet het</a>'
    +       '<a href="'+R+'wat-doet-het/organic/">Organic</a>'
    +       '<a href="'+R+'wat-doet-het/google-ads/">Google Ads</a>'
    +       '<a href="'+R+'mia/">Mia</a>'
    +       '<a href="'+R+'voor-wie/">Voor wie</a>'
    +       '<a href="'+R+'cases/">Klantverhalen</a>'
    +     '</div>'
    +     '<div class="col"><h5>Hulp</h5>'
    +       '<a href="'+R+'prijzen/">Prijzen</a>'
    +       '<a href="'+R+'vragen/">Vragen</a>'
    +       '<a href="'+R+'blog/">Blogs</a>'
    +       '<a href="'+R+'begrippenlijst/">Begrippenlijst</a>'
    +       '<a href="'+R+'over-ons/">Over ons</a>'
    +     '</div>'
    +     '<div class="col"><h5>Aan de slag</h5>'
    +       '<a href="https://app.yourfellow.nl/?bron=site-footer">Registreren</a>'
    +       '<a href="'+R+'contact/">Contact</a>'
    +       '<a href="https://app.yourfellow.nl/">Inloggen</a>'
    +       '<a href="'+R+'vragen/#privacy">Privacy &amp; data</a>'
    +     '</div>'
    +   '</div>'
    +   '<div class="bottom">'
    +     '<div>&copy; 2026 Hallo Mia, vanaf &euro;66 p/m excl. btw<br><span style="opacity:.75">YourFellow B.V. &middot; Noordhaven 50, 4761 DB Zevenbergen</span></div>'
    +     '<div class="links"><a href="https://yourfellow.nl/privacy-policy/">Privacy</a><a href="'+R+'vragen/">Voorwaarden</a><a href="#" data-cookie-voorkeur>Cookies</a><a href="'+HOME+'">Home</a></div>'
    +   '</div>'
    + '</div></footer>';

  var navMount = document.getElementById('site-nav');
  var footMount = document.getElementById('site-foot');
  if(navMount) navMount.innerHTML = navHTML;
  if(footMount) footMount.innerHTML = footHTML;

  /* dropdowns in de nav: klik om te openen, klik buiten om te sluiten */
  document.querySelectorAll('.nav-dd').forEach(function(dd){
    var t = dd.querySelector('.nav-dd-t');
    if(!t) return;
    t.addEventListener('click', function(e){
      e.stopPropagation();
      var open = !dd.classList.contains('open');
      document.querySelectorAll('.nav-dd.open').forEach(function(o){ o.classList.remove('open'); });
      dd.classList.toggle('open', open);
      t.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  });
  document.addEventListener('click', function(){
    document.querySelectorAll('.nav-dd.open').forEach(function(o){
      o.classList.remove('open');
      var t = o.querySelector('.nav-dd-t'); if(t) t.setAttribute('aria-expanded','false');
    });
  });

  var burger = document.getElementById('navBurger');
  var navLinks = document.getElementById('navLinks');
  if(burger && navLinks){
    burger.addEventListener('click', function(){ navLinks.classList.toggle('open'); });
  }

  /* ============================================================
     Formulier-koppeling. Elk <form data-crm-form> wordt automatisch
     afgehandeld: valideren, GTM-event, en (zodra CRM.endpoint staat)
     versturen naar Constant Contact met de juiste veldnamen.
     Markeer een formulier met deze attributen:
       data-crm-form                          markeert het formulier
       data-crm-done="#id"                     element met succesboodschap (krijgt class 'show')
       data-crm-source="self-serve|warm|koud"  bron-tag voor het CRM
       data-crm-list="..."                     (optioneel) doellijst, als referentie
     De velden worden gelezen uit de name=""-attributen en omgezet via CRM.fieldMap.
     ============================================================ */
  (function crmForms(){
    function flag(el,bad){ el.style.borderColor = bad ? '#C7553F' : ''; }
    function validate(form){
      var ok = true;
      form.querySelectorAll('[required]').forEach(function(el){
        var bad = el.type==='checkbox' ? !el.checked
                : el.type==='email'    ? !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(el.value)
                :                        !String(el.value).trim();
        if(el.type==='checkbox'){ if(el.parentElement) el.parentElement.style.color = bad ? '#C7553F' : ''; }
        else flag(el, bad);
        if(bad) ok = false;
      });
      return ok;
    }
    document.querySelectorAll('form[data-crm-form]').forEach(function(form){
      form.addEventListener('submit', function(e){
        e.preventDefault();
        if(!validate(form)) return;
        var done   = document.querySelector(form.getAttribute('data-crm-done') || '\u0000');
        var source = form.getAttribute('data-crm-source') || '';
        var list   = form.getAttribute('data-crm-list') || '';
        window.dataLayer.push({event:'crm_signup', crm_source:source, crm_list:list});
        if(window.gtag) gtag('event','crm_signup',{crm_source:source, crm_list:list});
        if(window.fbq) fbq('track','Lead',{content_name:source || 'formulier'});
        function finish(){ form.style.display='none'; if(done) done.classList.add('show'); }
        if(!CRM.endpoint){ finish(); return; }   // demo-modus tot Paul de gegevens levert
        var fd = new FormData(), map = CRM.fieldMap || {};
        form.querySelectorAll('input[name],textarea[name],select[name]').forEach(function(el){
          if((el.type==='checkbox'||el.type==='radio') && !el.checked) return;
          fd.append(map[el.name] || el.name, el.value);
        });
        if(map._bron && source) fd.append(map._bron, source);
        if(CRM.formId)     fd.append('form_id', CRM.formId);
        if(CRM.trackingId) fd.append('tracking_id', CRM.trackingId);
        fetch(CRM.endpoint, {method:'POST', mode:'no-cors', body:fd}).then(finish, finish);
      });
    });
  })();

  /* Campagne-tracking: UTM's van de advertentie vasthouden en doorgeven aan de app,
     plus een dataLayer-event bij elke klik op een CTA. */
  (function utmPass(){
    var KEYS = ['utm_source','utm_medium','utm_campaign','utm_content','utm_term','gclid','fbclid','wbraid','msclkid'];
    var K = 'hm-campagne';
    var store = {};
    try { store = JSON.parse(sessionStorage.getItem(K) || '{}'); } catch(e){}
    var q = new URLSearchParams(location.search), fresh = false;
    KEYS.forEach(function(k){ var v = q.get(k); if(v){ store[k] = v; fresh = true; } });
    if(fresh){ try { sessionStorage.setItem(K, JSON.stringify(store)); } catch(e){} }

    document.querySelectorAll('a[href*="app.yourfellow.nl"]').forEach(function(a){
      var u;
      try { u = new URL(a.href); } catch(e){ return; }
      Object.keys(store).forEach(function(k){ if(!u.searchParams.has(k)) u.searchParams.set(k, store[k]); });
      if(!u.searchParams.has('lp')) u.searchParams.set('lp', location.pathname.replace(/\/index\.html$/,'/'));
      a.href = u.toString();
    });

    window.dataLayer = window.dataLayer || [];
    document.addEventListener('click', function(e){
      var a = e.target.closest && e.target.closest('a[href]');
      if(!a) return;
      var h = a.getAttribute('href') || '';
      var type = h.indexOf('app.yourfellow.nl') > -1 ? 'aanmelden'
               : /\/demo\//.test(h) ? 'demo'
               : /\/contact\//.test(h) ? 'contact'
               : /\/webinar\//.test(h) ? 'webinar' : null;
      if(!type) return;
      var bron = '';
      try { bron = new URL(a.href, location.href).searchParams.get('bron') || ''; } catch(err){}
      window.dataLayer.push({event:'cta_click', cta_type:type, cta_bron:bron, cta_pagina:location.pathname});
      if(window.gtag) gtag('event','cta_click',{cta_type:type, cta_bron:bron, cta_pagina:location.pathname});
      if(window.fbq){
        if(type==='aanmelden') fbq('track','StartTrial',{content_name:bron || location.pathname});
        else if(type==='demo') fbq('track','Schedule',{content_name:bron || location.pathname});
        else fbq('trackCustom','CTAKlik',{cta_type:type, cta_pagina:location.pathname});
      }
    }, true);
  })();

  /* previewLinkFix — alleen voor het voorvertoningsvenster: clean URL's ("/prijzen/")
     bestaan daar niet als map, dus maken we er "prijzen/index.html" van.
     Op GitHub Pages doet dit niks (daar zijn de mappen wel echt).
     Bij het verversen van _upload/ dit blok weglaten. */
  (function previewLinkFix(){
    if (location.hostname.indexOf('hallomia.ai') > -1) return;
    function fix(){
      document.querySelectorAll('a[href]').forEach(function(a){
        var h = a.getAttribute('href') || '';
        if (/^(https?:|mailto:|tel:|#)/.test(h)) return;
        if (/\.[a-z0-9]+($|[?#])/i.test(h)) return;
        var m = h.match(/^([^?#]*)([?#].*)?$/);
        if (!m) return;
        var p = m[1], rest = m[2] || '';
        if (p === '.' || p === './') p = '';
        if (p !== '' && !/\/$/.test(p)) return;
        a.setAttribute('href', p + 'index.html' + rest);
      });
    }
    fix();
    setTimeout(fix, 60);
    setTimeout(fix, 400);
  })();

  /* brancheSwitch — knoppenbalk rechtsonder om in het voorvertoningsvenster snel
     tussen de branchepagina's te wisselen. Doet niks op hallomia.ai.
     Bij het verversen van _upload/ dit blok weglaten. */
  (function brancheSwitch(){
    if (location.hostname.indexOf('hallomia.ai') > -1) return;
    var depth = parseInt(document.body.getAttribute('data-depth') || '0', 10);
    var up = depth ? new Array(depth + 1).join('../') : '';
    var items = [['Home',''],['Horeca','horeca/'],['Beauty','beauty/'],['Bouw','bouw/'],['Fitness','fitness/'],['Lokaal','lokale-ondernemers/']];
    var bar = document.createElement('div');
    bar.setAttribute('data-preview-only','');
    bar.style.cssText = 'position:fixed;right:14px;bottom:14px;z-index:9999;display:flex;flex-wrap:wrap;gap:6px;justify-content:flex-end;max-width:60vw;background:rgba(255,255,255,.92);backdrop-filter:blur(6px);border:1px solid rgba(0,0,0,.12);border-radius:10px;padding:7px;box-shadow:0 6px 20px rgba(0,0,0,.12);font:500 12px/1 system-ui,sans-serif';
    items.forEach(function(it){
      var a = document.createElement('a');
      a.textContent = it[0];
      a.href = up + it[1] + 'index.html';
      a.style.cssText = 'display:block;padding:6px 10px;border-radius:7px;background:#f2f3f5;color:#111;text-decoration:none';
      bar.appendChild(a);
    });
    document.body.appendChild(bar);
  })();

})();

/* woord-uitleg: tikken op telefoon + binnen beeld houden */
(function(){
  function fit(t){var b=t.querySelector('.wt-bub');if(!b)return;b.style.marginLeft='0';var r=b.getBoundingClientRect(),w=window.innerWidth;if(r.right>w-12)b.style.marginLeft=(w-12-r.right)+'px';else if(r.left<12)b.style.marginLeft=(12-r.left)+'px';}
  function closeAll(x){document.querySelectorAll('.wt.open').forEach(function(t){if(t!==x){t.classList.remove('open');var w=t.querySelector('.wt-w');if(w)w.setAttribute('aria-expanded','false');}});}
  document.addEventListener('mouseover',function(e){var t=e.target.closest&&e.target.closest('.wt');if(t)fit(t);});
  document.addEventListener('focusin',function(e){var t=e.target.closest&&e.target.closest('.wt');if(t)fit(t);});
  document.addEventListener('click',function(e){var w=e.target.closest&&e.target.closest('.wt-w');if(w){e.preventDefault();var t=w.parentNode,o=!t.classList.contains('open');closeAll(t);t.classList.toggle('open',o);w.setAttribute('aria-expanded',String(o));if(o)fit(t);return;}if(!(e.target.closest&&e.target.closest('.wt-bub')))closeAll(null);});
  document.addEventListener('keydown',function(e){if(e.key==='Escape')closeAll(null);});
})();

/* blogartikel: brede opzet met inhoudsopgave rechts */
(function(){
  var art=document.querySelector('article.article'), prose=art&&art.querySelector('.prose');
  if(!prose||art.querySelector('.article-body')) return;
  var hs=[].slice.call(prose.querySelectorAll('h2'));
  if(hs.length<3) return;
  var used={};
  hs.forEach(function(h){
    if(!h.id){
      var id=h.textContent.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,60)||'deel';
      while(used[id]||document.getElementById(id)) id+='-2';
      h.id=id;
    }
    used[h.id]=1;
  });
  var body=document.createElement('div'); body.className='article-body';
  prose.parentNode.insertBefore(body,prose); body.appendChild(prose);
  var side=document.createElement('aside'); side.className='article-side';
  var toc=document.createElement('nav'); toc.className='article-toc'; toc.setAttribute('aria-label','In dit artikel');
  var th=document.createElement('div'); th.className='th'; th.textContent='In dit artikel'; toc.appendChild(th);
  var links=hs.map(function(h){var a=document.createElement('a'); a.href='#'+h.id; a.textContent=h.textContent; toc.appendChild(a); return a;});
  var cta=document.createElement('div'); cta.className='article-sidecta';
  cta.innerHTML='<b>Laat Mia het werk doen</b><p>Mia zet je posts en teksten klaar, jij keurt goed. De eerste 14 dagen zijn gratis.</p><a class="btn acc" href="https://app.yourfellow.nl/?bron=site-blog-zijkant">Probeer 14 dagen gratis</a>';
  side.appendChild(toc); side.appendChild(cta); body.appendChild(side);
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){links.forEach(function(l){l.classList.toggle('on',l.getAttribute('href')==='#'+e.target.id);});}});},{rootMargin:'-90px 0px -65% 0px'});
    hs.forEach(function(h){io.observe(h);});
  }
})();

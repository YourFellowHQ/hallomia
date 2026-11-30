/* ============================================================
   Demo-aanmelding op /demo/ en /demo/team/.
   1. Vrije tijden komen live uit Juups Google Agenda (Apps Script, ?action=slots).
   2. Bij "Demo inplannen" maakt het script eerst de afspraak met Meet-link.
   3. Pas als dat gelukt is, gaan de gegevens naar SharpSpring (native postback).
   Instellingen per pagina via window.DEMO_CFG (zie de pagina zelf).
   ============================================================ */
(function(){
  var CFG = {
    script:'https://script.google.com/macros/s/AKfycbwPSvvHTNi5REFiYv8jK6qa_VX1jwRiyalIWVulOa4cApnmKLrvjYq5JTo8aK96q-HD/exec',
    bron:'hallomia.ai/demo',
    bedankt:'../bedankt-voor-je-interesse/',
    native:null
  };
  if(window.DEMO_CFG) Object.keys(window.DEMO_CFG).forEach(function(k){ CFG[k] = window.DEMO_CFG[k]; });

  var box = document.getElementById('demoKalender');
  var inNaam = document.getElementById('dkNaam');
  var inMail = document.getElementById('dkMail');
  var inTel = document.getElementById('dkTel');
  var knop = document.getElementById('dkNep');
  var hint = document.getElementById('dkHint');
  var gekozen = document.getElementById('demoGekozen');
  if(!box || !knop) return;
  var KNOPTEKST = knop.textContent.trim() || 'Demo inplannen';

  var MAANDEN = ['januari','februari','maart','april','mei','juni','juli','augustus','september','oktober','november','december'];
  var DAGEN = ['zondag','maandag','dinsdag','woensdag','donderdag','vrijdag','zaterdag'];
  var perDag = {}, dagLijst = [], view = null, gekozenDag = null, gekozenSlot = null, bezig = false, status = 'laden';

  function cap(s){ return s.charAt(0).toUpperCase() + s.slice(1); }
  function maandKey(iso){ return iso.slice(0, 7); }
  function dagLabel(iso){ var p = iso.split('-'), d = new Date(+p[0], +p[1] - 1, +p[2]); return DAGEN[d.getDay()] + ' ' + d.getDate() + ' ' + MAANDEN[d.getMonth()]; }
  function slotVan(s){ return (perDag[gekozenDag] || []).filter(function(x){ return x.slot === s; })[0] || null; }
  function datumTekst(x){ return (x.dayLabel || dagLabel(x.date)) + ' ' + x.date.slice(0, 4) + ', ' + x.time + ' uur'; }

  function zetHint(t){ if(!hint) return; hint.textContent = t || ''; hint.classList.toggle('show', !!t); }
  function telSchoon(v){
    var t = v.trim().replace(/[\s\-().]/g, '');
    if(/^00\d/.test(t)) t = '+' + t.slice(2); else if(/^0\d/.test(t)) t = '+31' + t.slice(1);
    return t;
  }
  function waarden(){
    var naam = inNaam ? inNaam.value.trim() : '', mail = inMail ? inMail.value.trim() : '';
    var tel = inTel ? telSchoon(inTel.value) : '';
    var x = gekozenSlot && slotVan(gekozenSlot);
    if(!x || !naam || !(inMail && inMail.checkValidity() && /@.+\./.test(mail)) || (inTel && !/^\+?\d{9,15}$/.test(tel))) return null;
    return {naam:naam, email:mail, tel:tel, slot:x.slot, datum:datumTekst(x)};
  }
  function wat(){
    if(!gekozenSlot) return 'Kies eerst een dag en tijd.';
    if(inNaam && !inNaam.value.trim()) return 'Vul je voornaam in.';
    if(inMail && !(inMail.checkValidity() && /@.+\./.test(inMail.value.trim()))) return 'Vul een geldig e-mailadres in.';
    if(inTel && !/^\+?\d{9,15}$/.test(telSchoon(inTel.value))) return 'Vul een geldig telefoonnummer in, bijvoorbeeld 06 12345678.';
    return '';
  }
  function knopStand(){ if(!bezig) knop.disabled = !waarden(); }

  function melding(t){ box.innerHTML = '<p class="dk-msg" role="status">' + t + '</p>'; }
  function render(focusSel){
    if(status === 'laden') return melding('Vrije tijden laden…');
    if(status === 'fout') return melding('De tijden konden niet geladen worden. Ververs de pagina of probeer het later opnieuw.');
    if(!dagLijst.length) return melding('Er zijn op dit moment geen vrije tijden. Mail <a href="mailto:juup@yourfellow.nl">juup@yourfellow.nl</a>, dan plannen we samen een moment.');
    var y = view.getFullYear(), m = view.getMonth(), mk = y + '-' + ('0' + (m + 1)).slice(-2);
    var eerder = dagLijst.some(function(d){ return maandKey(d) < mk; }), later = dagLijst.some(function(d){ return maandKey(d) > mk; });
    var start = (new Date(y, m, 1).getDay() + 6) % 7, dagen = new Date(y, m + 1, 0).getDate();
    var h = '<div class="dk-head"><b>' + MAANDEN[m] + ' ' + y + '</b><div class="dk-nav">'
      + '<button type="button" data-nav="-1" aria-label="Vorige maand"' + (eerder ? '' : ' disabled') + '>&#8249;</button>'
      + '<button type="button" data-nav="1" aria-label="Volgende maand"' + (later ? '' : ' disabled') + '>&#8250;</button></div></div>'
      + '<div class="dk-wd" aria-hidden="true"><span>ma</span><span>di</span><span>wo</span><span>do</span><span>vr</span><span>za</span><span>zo</span></div><div class="dk-grid">';
    for(var s = 0; s < start; s++) h += '<span></span>';
    for(var n = 1; n <= dagen; n++){
      var iso = mk + '-' + ('0' + n).slice(-2);
      h += perDag[iso] ? '<button type="button" class="dk-day av' + (iso === gekozenDag ? ' sel' : '') + '" data-dag="' + iso + '" aria-pressed="' + (iso === gekozenDag) + '" aria-label="' + dagLabel(iso) + '">' + n + '</button>'
                       : '<span class="dk-day" aria-hidden="true">' + n + '</span>';
    }
    h += '</div>';
    if(gekozenDag && maandKey(gekozenDag) === mk){
      h += '<div class="dk-times"><h4>' + cap(dagLabel(gekozenDag)) + '</h4><div class="dk-tl">';
      perDag[gekozenDag].forEach(function(x){ h += '<button type="button" class="dk-t' + (x.slot === gekozenSlot ? ' sel' : '') + '" data-slot="' + x.slot + '" aria-pressed="' + (x.slot === gekozenSlot) + '">' + x.time + '</button>'; });
      h += '</div></div>';
    }
    box.innerHTML = h;
    if(focusSel){ var f = box.querySelector(focusSel); if(f && !f.disabled) f.focus(); }
  }
  function toonGekozen(){
    if(!gekozen) return;
    var x = gekozenSlot && slotVan(gekozenSlot);
    gekozen.querySelector('b').textContent = x ? datumTekst(x) : '';
    gekozen.classList.toggle('show', !!x);
  }

  /* Sneller: de vorige lijst (max. 15 min oud) staat er meteen, de verse lijst vervangt hem.
     Een tijd die inmiddels vergeven is, vangt de boeking zelf af (taken). */
  var CACHE = 'hm-demo-slots';
  function uitCache(){ try { var c = JSON.parse(localStorage.getItem(CACHE) || 'null'); if(c && Date.now() - c.t < 9e5 && Array.isArray(c.slots)) return c.slots; } catch(e){} return null; }
  function nuLater(s){ var nu = new Date(), z = nu.getFullYear() + '-' + ('0' + (nu.getMonth() + 1)).slice(-2) + '-' + ('0' + nu.getDate()).slice(-2) + 'T' + ('0' + nu.getHours()).slice(-2) + ':' + ('0' + nu.getMinutes()).slice(-2); return s.filter(function(x){ return x && x.slot > z; }); }
  function laadTijden(vers){
    var c = !vers && uitCache();
    if(c){ verwerk({ok:true, slots:nuLater(c)}); } else { status = 'laden'; render(); }
    (!vers && window.__hmSlots ? window.__hmSlots : fetch(CFG.script + '?action=slots&t=' + Date.now(), {cache:'no-store'}).then(function(r){ return r.json(); }))
      .then(function(j){
        if(!j || !j.ok || !Array.isArray(j.slots)) throw new Error('slots');
        try { localStorage.setItem(CACHE, JSON.stringify({t:Date.now(), slots:j.slots})); } catch(e){}
        verwerk(j);
      })
      .catch(function(){ if(!c){ status = 'fout'; render(); } });
    window.__hmSlots = null;
  }
  function verwerk(j){
    {
      {
        perDag = {};
        j.slots.forEach(function(x){ if(x && x.slot && x.date && x.time) (perDag[x.date] = perDag[x.date] || []).push(x); });
        dagLijst = Object.keys(perDag).sort();
        dagLijst.forEach(function(d){ perDag[d].sort(function(a, b){ return a.time < b.time ? -1 : 1; }); });
        if(gekozenSlot && !(perDag[gekozenDag] || []).some(function(x){ return x.slot === gekozenSlot; })) gekozenSlot = null;
        if(!gekozenDag || !perDag[gekozenDag]) gekozenDag = dagLijst[0] || null;
        if(gekozenDag){ var p = gekozenDag.split('-'); view = new Date(+p[0], +p[1] - 1, 1); }
        var f = document.activeElement && box.contains(document.activeElement) ? document.activeElement : null;
        var sel = f ? (f.dataset.slot ? '[data-slot="' + f.dataset.slot + '"]' : f.dataset.dag ? '[data-dag="' + f.dataset.dag + '"]' : f.dataset.nav ? '[data-nav="' + f.dataset.nav + '"]' : null) : null;
        status = 'ok'; render(sel); toonGekozen(); knopStand();
      }
    }
  }

  /* SharpSpring native postback: zelfde velden als altijd, zonder iframe. */
  function naarSharpSpring(w){
    var n = CFG.native;
    if(!n || !n.endpoint){ try { console.warn('[demo] geen SharpSpring-endpoint ingesteld, aanmelding niet doorgestuurd'); } catch(e){} return Promise.resolve(); }
    var p = [];
    Object.keys(n.velden).forEach(function(k){ p.push(encodeURIComponent(n.velden[k]) + '=' + encodeURIComponent(w[k])); });
    Object.keys(n.extra || {}).forEach(function(k){ p.push(encodeURIComponent(k) + '=' + encodeURIComponent(n.extra[k] === '__DATUM__' ? w.datum : n.extra[k])); });
    /* Koppelt de aanmelding aan de bezoeker, net als noform.js: de SharpSpring-trackingcookie meesturen. */
    var tk = (document.cookie.match(/(?:^|;\s*)__ss_tk=([^;]*)/) || [])[1];
    if(tk) p.push('trackingid__sb=' + encodeURIComponent(decodeURIComponent(tk)));
    p.push('callback=hqDemo' + Date.now());
    return fetch(n.baseURI + n.endpoint + '/jsonp/?' + p.join('&'), {method:'GET', mode:'no-cors', credentials:'omit', cache:'no-store'}).catch(function(){});
  }
  function klaar(w, label){
    try { sessionStorage.setItem('hm-demo-moment', label || w.datum); } catch(e){}
    if(!CFG.bedankt && typeof window.DEMO_KLAAR === 'function'){ window.DEMO_KLAAR(w, label); return; }
    window.location.href = CFG.bedankt;
  }
  function opnieuw(t){ bezig = false; knop.textContent = KNOPTEKST; zetHint(t); knopStand(); }

  knop.addEventListener('click', function(){
    if(bezig) return;
    var w = waarden(); if(!w){ zetHint(wat()); return; }
    bezig = true; knop.disabled = true; knop.textContent = 'Bezig met inplannen…'; zetHint('');
    fetch(CFG.script, {method:'POST', headers:{'Content-Type':'text/plain;charset=utf-8'},
      body:JSON.stringify({slot:w.slot, firstName:w.naam, email:w.email, phone:w.tel, source:CFG.bron})})
      .then(function(r){ return r.json(); })
      .then(function(j){
        if(j && j.ok){
          /* Wacht tot SharpSpring de aanmelding heeft (minimaal 1,5 s, maximaal 8 s), anders breekt het doorsturen hem af. */
          var min = new Promise(function(r){ setTimeout(r, 1500); }), max = new Promise(function(r){ setTimeout(r, 8000); });
          Promise.race([Promise.all([naarSharpSpring(w), min]), max]).then(function(){ klaar(w, j.label); });
          return;
        }
        opnieuw((j && j.error) || 'Inplannen is niet gelukt. Probeer het opnieuw.');
        if(j && j.taken){ gekozenSlot = null; toonGekozen(); try { localStorage.removeItem(CACHE); } catch(e){} laadTijden(true); }
      })
      .catch(function(){ opnieuw('Inplannen is niet gelukt. Probeer het opnieuw.'); });
  });

  box.addEventListener('click', function(e){
    var b = e.target.closest('button'); if(!b || b.disabled) return;
    if(b.dataset.nav){
      var d = +b.dataset.nav; view = new Date(view.getFullYear(), view.getMonth() + d, 1);
      var mk = view.getFullYear() + '-' + ('0' + (view.getMonth() + 1)).slice(-2);
      if(!dagLijst.some(function(x){ return maandKey(x) === mk; })){
        var volgende = d > 0 ? dagLijst.filter(function(x){ return maandKey(x) > mk; })[0] : dagLijst.filter(function(x){ return maandKey(x) < mk; }).pop();
        if(volgende){ var p = volgende.split('-'); view = new Date(+p[0], +p[1] - 1, 1); }
      }
      render('[data-nav="' + d + '"]'); return;
    }
    if(b.dataset.dag){ gekozenDag = b.dataset.dag; gekozenSlot = null; render('[data-dag="' + gekozenDag + '"]'); toonGekozen(); knopStand(); return; }
    if(b.dataset.slot){
      gekozenSlot = b.dataset.slot; render('[data-slot="' + gekozenSlot + '"]'); toonGekozen(); zetHint(''); knopStand();
      if(inNaam && !inNaam.value) inNaam.focus();
    }
  });
  [inNaam, inMail, inTel].forEach(function(el){ if(el) el.addEventListener('input', function(){ zetHint(''); knopStand(); }); });

  knop.disabled = true;
  laadTijden();
})();

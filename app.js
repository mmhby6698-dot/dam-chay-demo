(function(){
  var D='۰۱۲۳۴۵۶۷۸۹';
  var fa=function(n){return String(n).replace(/\d/g,function(d){return D[d]})};
  var money=function(n){return fa(String(n).replace(/\B(?=(\d{3})+(?!\d))/g,'٬'))};
  var $=function(s,r){return (r||document).querySelector(s)};
  var $$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
  var WA='989120000000', KEY='damchay-v3-order';
  var cart={}; try{cart=JSON.parse(localStorage.getItem(KEY))||{}}catch(e){}

  var burger=$('.burger'), nav=$('.nav');
  if(burger){
    burger.addEventListener('click',function(){var o=nav.classList.toggle('open');burger.setAttribute('aria-expanded',o)});
    $$('.nav a').forEach(function(a){a.addEventListener('click',function(){nav.classList.remove('open');burger.setAttribute('aria-expanded','false')})});
  }
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.1});
    $$('.reveal').forEach(function(el){io.observe(el)});
  } else $$('.reveal').forEach(function(el){el.classList.add('in')});

  /* weekly bake: JS Sunday=0 ... Saturday=6 → our list sat..fri */
  var map={6:0,0:1,1:2,2:3,3:4,4:5,5:6};
  var idx=map[new Date().getDay()];
  var days=$$('.week .day');
  if(days[idx]){
    days[idx].classList.add('today-li');
    var t=$('#todaybake');
    if(t){
      if(days[idx].classList.contains('off')) t.textContent='امروز تعطیلیم؛ تنور خاموش است';
      else t.textContent=$('.bake',days[idx]).textContent;
    }
  }

  var items={};
  $$('.row[data-id]').forEach(function(r){items[r.dataset.id]={n:r.dataset.name,p:+r.dataset.price,u:r.dataset.unit}});
  var bar=$('#obar'), sheetW=$('#sheetw');
  function save(){try{localStorage.setItem(KEY,JSON.stringify(cart))}catch(e){}}
  function totals(){var n=0,s=0; for(var k in cart){if(items[k]){n+=cart[k];s+=cart[k]*items[k].p}} return [n,s]}
  function paint(){
    $$('.row[data-id]').forEach(function(r){
      var q=cart[r.dataset.id]||0, st=$('.step',r); if(!st) return;
      st.classList.toggle('on',q>0);
      var o=$('output',st); if(o) o.textContent=fa(q);
    });
    if(!bar) return;
    var t=totals();
    bar.classList.toggle('on',t[0]>0);
    var bc=$('#bcount'), bs=$('#bsum');
    if(bc) bc.textContent=fa(t[0]);
    if(bs) bs.textContent=money(t[1]);
  }
  $$('.step').forEach(function(st){
    var row=st.closest('.row'); if(!row) return;
    var id=row.dataset.id;
    $$('button',st).forEach(function(b){
      b.addEventListener('click',function(){
        cart[id]=Math.max(0,(cart[id]||0)+(+b.dataset.d));
        if(!cart[id]) delete cart[id];
        save(); paint();
      });
    });
  });
  paint();
  var q=new URLSearchParams(location.search).get('add');
  if(q&&items[q]&&!cart[q]){cart[q]=1;save();paint();var el=$('.row[data-id="'+q+'"]');if(el)setTimeout(function(){el.scrollIntoView({block:'center'})},200)}

  /* Shamsi calendar */
  function pParts(date){
    var fmt=new Intl.DateTimeFormat('en-US-u-ca-persian',{year:'numeric',month:'numeric',day:'numeric'});
    var o={};
    fmt.formatToParts(date).forEach(function(x){if(x.type!=='literal') o[x.type]=x.value});
    return {y:+o.year,m:+o.month,d:+o.day};
  }
  function startOfPMonth(ref){
    var ym=pParts(ref), d=new Date(ref.getFullYear(),ref.getMonth(),ref.getDate());
    for(var i=0;i<40;i++){
      var prev=new Date(d); prev.setDate(prev.getDate()-1);
      var p=pParts(prev);
      if(p.m!==ym.m||p.y!==ym.y) break;
      d=prev;
    }
    return d;
  }
  function monthTitle(d){
    return new Intl.DateTimeFormat('fa-IR-u-ca-persian',{month:'long',year:'numeric'}).format(d);
  }
  function prettyDay(d){
    return new Intl.DateTimeFormat('fa-IR-u-ca-persian',{weekday:'long',day:'numeric',month:'long'}).format(d);
  }
  function sameDay(a,b){return a.getFullYear()===b.getFullYear()&&a.getMonth()===b.getMonth()&&a.getDate()===b.getDate()}
  function startOfDay(d){return new Date(d.getFullYear(),d.getMonth(),d.getDate())}

  var calView=startOfPMonth(new Date());
  var selected=null;
  var today0=startOfDay(new Date());
  var minDay=new Date(today0); minDay.setDate(minDay.getDate()+1);
  var maxDay=new Date(today0); maxDay.setDate(maxDay.getDate()+14);
  var dayInput=$('#day');

  function isOpen(d){
    if(d.getDay()===5) return false;
    var x=startOfDay(d);
    return x>=minDay && x<=maxDay;
  }
  function firstOpen(){
    for(var i=1;i<=14;i++){
      var x=new Date(today0); x.setDate(x.getDate()+i);
      if(isOpen(x)) return x;
    }
    return minDay;
  }

  function renderCal(){
    var grid=$('#calgrid'), title=$('#caltitle');
    if(!grid) return;
    var first=startOfPMonth(calView);
    if(title) title.textContent=monthTitle(first);
    var parts=pParts(first);
    var html='';
    var wds=['ش','ی','د','س','چ','پ','ج'];
    wds.forEach(function(w){html+='<div class="wd">'+w+'</div>'});
    var offset=(first.getDay()+1)%7; /* Saturday = 0 */
    for(var i=0;i<offset;i++) html+='<div></div>';
    var d=new Date(first);
    while(pParts(d).m===parts.m && pParts(d).y===parts.y){
      var open=isOpen(d);
      var pressed=selected && sameDay(d,selected);
      var cls=d.getDay()===5?'fri':'';
      html+='<button type="button" class="'+cls+'" data-ts="'+d.getTime()+'" '+(open?'':'disabled ')+'aria-pressed="'+(pressed?'true':'false')+'">'+fa(pParts(d).d)+'</button>';
      d.setDate(d.getDate()+1);
    }
    grid.innerHTML=html;
    $$('button[data-ts]',grid).forEach(function(b){
      b.addEventListener('click',function(){
        selected=new Date(+b.dataset.ts);
        if(dayInput) dayInput.value=prettyDay(selected);
        renderCal(); msg();
      });
    });
    var prev=$('#calprev'), next=$('#calnext');
    if(prev){
      var prevMonth=new Date(first); prevMonth.setDate(prevMonth.getDate()-1);
      prev.disabled=startOfPMonth(prevMonth)<startOfPMonth(today0);
    }
  }
  if($('#calgrid')){
    selected=firstOpen();
    if(dayInput) dayInput.value=prettyDay(selected);
    calView=startOfPMonth(selected);
    renderCal();
    $('#calprev').addEventListener('click',function(){
      var f=startOfPMonth(calView); var p=new Date(f); p.setDate(p.getDate()-1);
      calView=startOfPMonth(p); renderCal();
    });
    $('#calnext').addEventListener('click',function(){
      var f=startOfPMonth(calView);
      var n=new Date(f); n.setMonth(n.getMonth()+1); /* safer: add 32 days from first */
      n=new Date(f); n.setDate(n.getDate()+32);
      calView=startOfPMonth(n); renderCal();
    });
  }

  function fill(){
    var h='',t=totals();
    for(var k in cart){if(items[k]) h+='<div><span>'+items[k].n+' × '+fa(cart[k])+'</span><span>'+money(cart[k]*items[k].p)+'</span></div>'}
    h+='<div class="tot"><span>جمع (بدون هزینه پیک)</span><span>'+money(t[1])+' تومان</span></div>';
    var lines=$('#lines'); if(lines) lines.innerHTML=h;
    msg();
  }
  function msg(){
    var a=$('#wa'); if(!a) return;
    var nameEl=$('#nm'), noteEl=$('#note'), timeEl=$('#time'), modeEl=$('input[name=mode]:checked');
    var name=nameEl?nameEl.value.trim():'';
    var mode=modeEl?modeEl.value:'pick';
    var day=dayInput?dayInput.value:'';
    var time=timeEl?timeEl.value:'';
    var note=noteEl?noteEl.value.trim():'';
    var t=totals();
    var s='سلام، سفارش از سایت دم‌چای:\n';
    for(var k in cart){if(items[k]) s+='• '+items[k].n+' × '+fa(cart[k])+'\n'}
    s+='جمع: '+money(t[1])+' تومان\n'+(mode==='pick'?'تحویل حضوری':'ارسال با پیک')+' — '+day+'، ساعت '+time;
    if(name) s+='\nنام: '+name;
    if(note) s+='\nتوضیحات: '+note;
    a.href='https://wa.me/'+WA+'?text='+encodeURIComponent(s);
  }
  function openSheet(o){
    if(!sheetW) return;
    sheetW.classList.toggle('on',o);
    if(o){ fill(); var h=$('.sheet h2',sheetW); if(h) h.focus(); }
  }
  if(bar){
    $('#bopen').addEventListener('click',function(){openSheet(true)});
    var cl=$('.close',sheetW); if(cl) cl.addEventListener('click',function(){openSheet(false)});
    sheetW.addEventListener('click',function(e){if(e.target===sheetW) openSheet(false)});
    document.addEventListener('keydown',function(e){if(e.key==='Escape') openSheet(false)});
    $$('#sheetw input,#sheetw select,#sheetw textarea').forEach(function(el){el.addEventListener('input',msg); el.addEventListener('change',msg)});
  }
})();

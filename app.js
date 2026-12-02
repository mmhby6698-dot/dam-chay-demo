(function(){
  var D='۰۱۲۳۴۵۶۷۸۹',fa=function(n){return String(n).replace(/\d/g,function(d){return D[d]})},money=function(n){return fa(String(n).replace(/\B(?=(\d{3})+(?!\d))/g,'٬'))};
  var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
  var WA='989120000000',KEY='damchay-order';
  var cart={};try{cart=JSON.parse(localStorage.getItem(KEY))||{}}catch(e){}
  var burger=$('.burger'),nav=$('.nav');
  burger.addEventListener('click',function(){var o=nav.classList.toggle('open');burger.setAttribute('aria-expanded',o)});
  $$('.nav a').forEach(function(a){a.addEventListener('click',function(){nav.classList.remove('open');burger.setAttribute('aria-expanded',false)})});
  if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.1});$$('.reveal').forEach(function(el){io.observe(el)})}else $$('.reveal').forEach(function(el){el.classList.add('in')});

  /* today in bake schedule */
  var jd=new Date().getDay();var map=[1,2,3,4,5,6,0]; // sat..fri index from JS day (0=sun)
  var idx={6:0,0:1,1:2,2:3,3:4,4:5,5:6}[jd];
  var li=$$('.days li')[idx];if(li){li.classList.add('today-li');var t=$('#todaybake');if(t&&!li.classList.contains('off'))t.textContent=$('span',li).textContent;else if(t)t.textContent='امروز تعطیلیم'}

  /* order state */
  var items={};$$('.row[data-id]').forEach(function(r){items[r.dataset.id]={n:r.dataset.name,p:+r.dataset.price,u:r.dataset.unit}});
  var bar=$('#obar'),sheetW=$('#sheetw');
  function save(){try{localStorage.setItem(KEY,JSON.stringify(cart))}catch(e){}}
  function totals(){var n=0,s=0;for(var k in cart){if(items[k]){n+=cart[k];s+=cart[k]*items[k].p}}return [n,s]}
  function paint(){
    $$('.row[data-id]').forEach(function(r){var q=cart[r.dataset.id]||0,st=$('.step',r);if(!st)return;st.classList.toggle('on',q>0);$('output',st).textContent=fa(q)});
    if(!bar)return;var t=totals();bar.classList.toggle('on',t[0]>0);$('#bcount').textContent=fa(t[0]);$('#bsum').textContent=money(t[1]);
  }
  $$('.step').forEach(function(st){var id=st.closest('.row').dataset.id;
    $$('button',st).forEach(function(b){b.addEventListener('click',function(){cart[id]=Math.max(0,(cart[id]||0)+(+b.dataset.d));if(!cart[id])delete cart[id];save();paint()})})});
  paint();
  var q=new URLSearchParams(location.search).get('add');if(q&&items[q]&&!cart[q]){cart[q]=1;save();paint();var el=$('.row[data-id="'+q+'"]');if(el)setTimeout(function(){el.scrollIntoView({block:'center'})},200)}

  /* dates */
  var sel=$('#day');
  if(sel){var f1=new Intl.DateTimeFormat('fa-IR-u-ca-persian',{weekday:'long',day:'numeric',month:'long'});var d=new Date(),n=0;
    for(var i=1;n<7&&i<14;i++){var x=new Date(d.getFullYear(),d.getMonth(),d.getDate()+i);if(x.getDay()===5)continue;n++;
      var o=document.createElement('option');o.value=f1.format(x);o.textContent=(i===1?'فردا، ':'')+f1.format(x);sel.appendChild(o)}}
  function open(o){sheetW.classList.toggle('on',o);if(o){fill();$('.sheet h2',sheetW).focus()}}
  function fill(){var h='',t=totals();for(var k in cart){if(items[k])h+='<div><span>'+items[k].n+' × '+fa(cart[k])+'</span><span>'+money(cart[k]*items[k].p)+'</span></div>'}
    h+='<div class="tot"><span>جمع (بدون هزینه پیک)</span><span>'+money(t[1])+' تومان</span></div>';$('#lines').innerHTML=h;msg()}
  function msg(){
    var name=$('#nm').value.trim(),mode=$('input[name=mode]:checked').value,day=$('#day').value,time=$('#time').value,note=$('#note').value.trim(),t=totals();
    var s='سلام، سفارش از سایت دم‌چای:\n';for(var k in cart){if(items[k])s+='• '+items[k].n+' × '+fa(cart[k])+'\n'}
    s+='جمع: '+money(t[1])+' تومان\n'+(mode==='pick'?'تحویل حضوری':'ارسال با پیک')+' — '+day+'، ساعت '+time;if(name)s+='\nنام: '+name;if(note)s+='\nتوضیحات: '+note;
    var a=$('#wa');a.href='https://wa.me/'+WA+'?text='+encodeURIComponent(s)}
  if(bar){$('#bopen').addEventListener('click',function(){open(true)});$('.close',sheetW).addEventListener('click',function(){open(false)});
    sheetW.addEventListener('click',function(e){if(e.target===sheetW)open(false)});document.addEventListener('keydown',function(e){if(e.key==='Escape')open(false)});
    $$('#sheetw input,#sheetw select,#sheetw textarea').forEach(function(el){el.addEventListener('input',msg)})}
})();

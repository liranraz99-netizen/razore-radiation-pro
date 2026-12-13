(function(){
  var t=document.querySelector('.menu-toggle'),n=document.getElementById('mainnav');
  if(t&&n){t.addEventListener('click',function(){var o=n.classList.toggle('open');t.setAttribute('aria-expanded',o?'true':'false');});}
  // שליחת טופס פנייה דרך FormSubmit. הודעת הצלחה מוצגת רק אם השרת אישר את הקבלה.
  var FS_URL='https://formsubmit.co/ajax/475b3f586f0f0b23b7e3ad938a823eb4';
  function leadForm(f,showOk){
    var err=f.querySelector('.form-err');
    f.addEventListener('submit',function(e){e.preventDefault();
      if(!f.checkValidity()){f.reportValidity();return;}
      var hp=f.querySelector('[name="_honey"]');if(hp&&hp.value){return;}
      var fi=f.querySelector('input[type="file"]'),fe=f.querySelector('.file-err');if(fe){fe.hidden=true;fe.textContent='';}
      if(fi&&fi.files&&fi.files.length){var tot=0,q;for(q=0;q<fi.files.length;q++){tot+=fi.files[q].size;}
        if(tot>10*1024*1024){if(fe){fe.textContent='Файлы слишком большие ('+(tot/1048576).toFixed(1)+'MB). Общий лимит — 10MB. Можно уменьшить файлы или вставить ссылку на сетевой диск в поле ниже.';fe.hidden=false;fe.focus();}return;}
        var nx=f.querySelector('[name="_next"]');if(nx){nx.value=new URL('thank-you.html',location.href).href;}
        var sb=f.querySelector('button[type="submit"]');if(sb){sb.disabled=true;sb.setAttribute('aria-busy','true');}
        f.submit();return;}
      var data={};new FormData(f).forEach(function(v,k){if(k!=='_honey'&&v!==''&&typeof v==='string'){data[k]=v;}});
      var sj=f.querySelector('[name="_subject"]');data._subject=sj?sj.value:'Новый лид – излучение, профессиональный';data._cc='info@razore.co.il';data._template='table';data._captcha='false';data._honey='';data['Страница']=location.href;
      var b=f.querySelector('button[type="submit"]');if(b){b.disabled=true;b.setAttribute('aria-busy','true');}
      if(err){err.hidden=true;}
      fetch(FS_URL,{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify(data)})
        .then(function(r){if(!r.ok){throw new Error('HTTP '+r.status);}return r.json().catch(function(){return {};});})
        .then(function(j){if(j&&(j.success===false||j.success==='false')){throw new Error(j.message||'rejected');}if(b){b.removeAttribute('aria-busy');}showOk(f);})
        .catch(function(){if(b){b.disabled=false;b.removeAttribute('aria-busy');}if(err){err.hidden=false;err.focus();}});
    });
  }
  document.querySelectorAll('form[data-lead]').forEach(function(f){leadForm(f,function(f){
    var s=f.querySelector('.success');if(s){s.classList.add('show');s.focus();}
    f.querySelectorAll('input,select,textarea,button').forEach(function(el){el.disabled=true;});});});
})();

(function(){
  function $(id){return document.getElementById(id);}
  function num(id){var v=parseFloat(String($(id).value).replace(',','.'));return isFinite(v)?v:NaN;}
  function fmt(x){return x>=100?x.toFixed(0):x>=10?x.toFixed(1):x.toFixed(2);}
  // מחשבון ירידת שדה עם המרחק
  var fc=$('calc-decay');
  if(fc){fc.addEventListener('submit',function(e){e.preventDefault();
    var b0=num('cd-b0'),r0=num('cd-r0'),r=num('cd-r'),n=parseFloat($('cd-n').value),out=$('cd-out');
    if(!(b0>0&&r0>0&&r>0)){out.textContent='Укажите значение поля и два расстояния, большие нуля.';return;}
    var b=b0*Math.pow(r0/r,n),rows='';
    [0.5,1,2,3,4,5,6,8,10].forEach(function(d){if(d>=r0*0.5){rows+='<tr><td>'+d+'</td><td>'+fmt(b0*Math.pow(r0/d,n))+'</td></tr>';}});
    out.innerHTML='<p><strong>Оценка на расстоянии '+r+' м: '+fmt(b)+' миллигаусс</strong> (n='+n+').</p><div class="table-wrap"><table><caption>Оценка по той же модели на других расстояниях</caption><thead><tr><th scope="col">Расстояние (м)</th><th scope="col">Ориентировочное поле (mG)</th></tr></thead><tbody>'+rows+'</tbody></table></div>';
  });}
  var fi=$('calc-current');
  if(fi){fi.addEventListener('submit',function(e){e.preventDefault();
    var i=num('ci-i'),r=num('ci-r'),out=$('ci-out');
    if(!(i>0&&r>0)){out.textContent='Укажите значения тока и расстояния, большие нуля.';return;}
    var ut=0.2*i/r;out.innerHTML='<p><strong>'+fmt(ut)+' микротесла, то есть '+fmt(ut*10)+' миллигаусс</strong> для одиночного длинного прямого проводника без обратного тока поблизости.</p>';
  });}
  // משך חשיפה
  var ed=$('calc-duration');
  if(ed){ed.addEventListener('submit',function(e){e.preventDefault();
    var t=num('ed-t'),m=num('ed-m'),out=$('ed-out');
    if(!(t>=1&&t<=24)){out.textContent='Формула рассчитана на количество часов в сутки от 1 до 24. Пожалуйста, введите значение в этом диапазоне.';return;}
    var lim=72/t+1,txt='<p><strong>Значение по формуле для '+t+' часов в день: '+fmt(lim)+' миллигаусс</strong>.</p>';
    if(m>0){txt+=m<=lim?'<p>Введённое вами значение ('+m+' mG) ниже значения по формуле.</p>':'<p>Введённое вами значение ('+m+' mG) выше значения по формуле. Стоит проверить, что оно нормализовано к максимальной нагрузке, и проконсультироваться.</p>';}
    out.innerHTML=txt+'<p class="small">Формула — рекомендация Министерства охраны окружающей среды (המשרד להגנת הסביבה), а не обязательный стандарт. Сравнение действительно только для значения, нормализованного к характерной максимальной нагрузке.</p>';
  });}
  // שאלון: איזה דוח
  var q=$('report-quiz');
  if(q){q.addEventListener('submit',function(e){e.preventDefault();
    var g=function(n){var x=q.querySelector('[name="'+n+'"]:checked');return x?x.value:'';},stage=g('stage'),src=[].slice.call(q.querySelectorAll('[name="src"]:checked')).map(function(x){return x.value;}),use=g('use'),out=$('quiz-out'),rec=[];
    if(!stage){out.innerHTML='<p>Пожалуйста, выберите, на каком этапе находится проект.</p>';out.focus();return;}
    var R='';
    if(stage==='plan'){rec.push(['licensing/urban-plan-survey.html','Обследование излучения и приложение (נספח) по излучению к градостроительному плану (תב״ע)']);}
    if(stage==='permit'){rec.push(['licensing/building-permit-report.html','Отчёт по излучению для разрешения на строительство']);if(src.indexOf('trafo')>-1){rec.push(['licensing/shielding-design-stage.html','Проектирование экранирования на стадии проектирования']);}}
    if(stage==='form4'){rec.push(['licensing/form-4-measurements.html','Замеры излучения для «формы 4» (טופס 4)']);}
    if(stage==='existing'){if(use==='school'){rec.push(['measurements/schools-kindergartens.html','Замер в школе или детском саду']);}else if(use==='office'){rec.push(['measurements/offices-workplaces.html','Замер в офисе и на рабочем месте']);}else{rec.push(['measurements/home-apartment.html','Замер дома и в квартире']);}}
    if(stage==='buy'){rec.push(['measurements/real-estate-purchase.html','Проверка перед покупкой недвижимости']);}
    if(stage==='dispute'){rec.push(['expert-opinion/courts.html','Экспертное заключение']);}
    if(src.indexOf('trafo')>-1){rec.push(['measurements/transformer-rooms.html','Замер рядом с трансформаторной']);}
    if(src.indexOf('line')>-1){rec.push(['measurements/power-lines.html','Замер рядом с линиями электропередачи']);}
    if(src.indexOf('rf')>-1){rec.push(['measurements/cellular-antennas.html','Замер RF рядом с антеннами']);}
    if(src.indexOf('rail')>-1){rec.push(['measurements/electric-rail.html','Замер рядом с электрической железной дорогой']);}
    if(use==='school'&&stage!=='existing'){rec.push(['articles/schools-elf-procedure.html','Рекомендации для школ']);}
    var seen={};rec=rec.filter(function(x){if(seen[x[0]]){return false;}seen[x[0]]=1;return true;});
    R='<h2 id="quiz-res">Предварительная рекомендация</h2><p>По ответам, вот страницы, которые подходят для проекта. Окончательное решение зависит от требований комиссии и от информационного досье.</p><ol>'+rec.map(function(x){return '<li><a href="../'+x[0]+'">'+x[1]+'</a></li>';}).join('')+'</ol><p><a class="btn btn-primary" href="#lead">Отправьте данные для проверки</a></p>';
    out.innerHTML=R;out.focus();
  });}
  // צ'קליסט טופס 4: שמירה בדפדפן בלבד
  var cl=$('f4-list');
  if(cl){var K='f4-checklist',st={};try{st=JSON.parse(localStorage.getItem(K)||'{}');}catch(x){}
    var boxes=cl.querySelectorAll('input[type="checkbox"]'),pr=$('f4-progress');
    function upd(){var d=0;boxes.forEach(function(b){if(b.checked){d++;}});if(pr){pr.textContent=d+' из '+boxes.length+' пунктов отмечено';}}
    boxes.forEach(function(b){b.checked=!!st[b.id];b.addEventListener('change',function(){st[b.id]=b.checked;try{localStorage.setItem(K,JSON.stringify(st));}catch(x){}upd();});});
    var rs=$('f4-reset');if(rs){rs.addEventListener('click',function(){st={};try{localStorage.removeItem(K);}catch(x){}boxes.forEach(function(b){b.checked=false;});upd();});}
    var pp=$('f4-print');if(pp){pp.addEventListener('click',function(){window.print();});}
    upd();}
})();

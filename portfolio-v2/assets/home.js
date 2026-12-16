(() => {
  'use strict';
  const $ = sel => document.querySelector(sel);
  const $$ = sel => [...document.querySelectorAll(sel)];
  const nav = $('#nav'), menu = $('#menu'), viewer = $('#viewer');
  const search = $('#search'), tabs = $$('[data-group]');
  const data = window.siteCatalog;
  const originalTitle = document.title;
  let lang = 'zh', group = '全部';
  const choose = (zh,en) => lang === 'en' ? en : zh;
  const hints = {
    'kaiti-v5':['用物理约束指导主动学习，筛选透明质酸与信号肽配方。','Use physical constraints to guide active learning in formulation screening.'],
    mechanism:['两种组分如何相互作用？从假设出发，比较可行的验证路径。','Compare possible ways to test how the two ingredients interact.'],
    methods:['从实验设计到模型评估，查看方法学论文候选稿。','A draft paper on experimental design and model evaluation.'],
    timeline:['回顾开题、计算与验证方案的形成过程，记录截至 2026 年 10 月。','How the proposal, calculations and validation plan evolved through October 2026.'],
    conversion:['了解研究方案可能如何应用到产品设计中。','Explore how the research could inform product design.']
  };
  function readQuery(){
    const params = new URLSearchParams(location.search);
    group = tabs.some(b => b.dataset.group === params.get('category')) ? params.get('category') : '全部';
    search.value = (params.get('q') || '').slice(0,120);
  }
  function display(write=false) {
    const q = search.value.trim().toLowerCase();
    const tokens = q.split(/\s+/);
    const entries = data.filter(d => {
      if(group!=='全部' && d.group!==group) return false;
      const haystack = [d.title,d.titleEn,d.subtitle,d.subtitleEn,d.summary,d.summaryEn,d.tag,d.tagEn,d.id,...(hints[d.id]||[])].join(' ').toLowerCase();
      return tokens.every(t => haystack.includes(t));
    });
    for(const b of tabs) b.setAttribute('aria-pressed',String(group===b.dataset.group));
    const content = document.createDocumentFragment();
    for(const d of entries) {
      const row = document.createElement('a');
      row.href = 'intro.html?id='+encodeURIComponent(d.id);
      row.className = 'item';
      const cat = document.createElement('small'), title = document.createElement('b'), msg = document.createElement('span');
      cat.textContent = choose(d.group,{'核心汇报':'Proposal','专题汇报':'Topic','历史版本':'Archive'}[d.group]);
      title.textContent = choose(d.title,d.titleEn);
      msg.textContent = choose(...(hints[d.id]||[d.subtitle,d.subtitleEn]));
      msg.className = 'info';
      row.append(cat,title,msg); content.append(row);
    }
    $('#results').replaceChildren(content);
    $('#empty').hidden = entries.length!==0;
    $('#result-count').textContent = choose('找到 '+entries.length+' 份资料',entries.length+(entries.length===1?' research entry':' research entries'));
    try {sessionStorage.setItem('atlas-library', JSON.stringify({group,q:search.value.trim()}));} catch {}
    if(write){
      const url = new URL(location.href);
      if(group==='全部') url.searchParams.delete('category'); else url.searchParams.set('category',group);
      if(q) url.searchParams.set('q',search.value.trim()); else url.searchParams.delete('q');
      url.hash='library';
      try {history.replaceState(null,'',url);} catch {}
    }
  }
  readQuery();
  display();
  window.addEventListener('yl:langchange',e=>{
    lang=e.detail.lang;
    document.documentElement.lang=choose('zh-CN','en');
    document.title = choose(originalTitle,'Yansong Li | Materials research and scientific computing');
    for(const el of $$('[data-label]')){
      if(!el.dataset.labelZh) el.dataset.labelZh=el.getAttribute('aria-label');
      el.setAttribute('aria-label',choose(el.dataset.labelZh,el.dataset.label));
    }
    for(const img of $$('[data-alt]')){
      if(!img.dataset.altZh) img.dataset.altZh=img.alt;
      img.alt=choose(img.dataset.altZh,img.dataset.alt);
    }
    display();
  });
  tabs.forEach(b=>b.addEventListener('click',()=>{group=b.dataset.group;display(true);}));
  search.addEventListener('input',()=>display(true));
  $('#reset').addEventListener('click',()=>{group='全部';search.value='';display(true);search.focus();});
  window.addEventListener('popstate',()=>{readQuery();display();});
  function toggleMenu(open) {
    nav.classList.toggle('open',open);
    menu.setAttribute('aria-expanded',String(open));
  }
  menu.addEventListener('click',()=>toggleMenu(!nav.classList.contains('open')));
  document.addEventListener('click',e=>{if(!menu.contains(e.target))toggleMenu(false);});
  document.addEventListener('keydown',e=>{if(e.key==='Escape' && nav.classList.contains('open')) {toggleMenu(false);menu.focus();}});
  window.matchMedia('(min-width:901px)').addEventListener('change',()=>toggleMenu(false));
  const links = $$('nav a[href^="#"]');
  let ticking=false;
  function currentSection(){
    const anchor = links.filter(a => $(a.hash).getBoundingClientRect().top <= Math.max(110,innerHeight*.28)).at(-1);
    const current = innerHeight + scrollY >= document.documentElement.scrollHeight-3 ? links.at(-1) : anchor;
    for(const a of links) if(a===current)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');
    ticking=false;
  }
  addEventListener('scroll',()=>{if(!ticking){requestAnimationFrame(currentSection);ticking=true;}},{passive:true});
  currentSection();
  $('#show-stage').addEventListener('click',()=>{
    viewer.showModal();
    window.dispatchEvent(new Event('yl:viewer-open'));
  });
  $('#close').addEventListener('click',()=>viewer.close());
  viewer.addEventListener('click',e=>{
    if(e.target===viewer){
      const r=viewer.getBoundingClientRect();
      if(e.clientX<r.left||e.clientY<r.top||e.clientX>r.right||e.clientY>r.bottom)viewer.close();
    }
  });
})();

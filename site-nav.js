/* 하위 페이지 공통 상단 메뉴. 새 페이지는 <header data-site-nav></header> 와 이 스크립트(+site-nav.css)만 넣으면 됩니다. */
(function () {
  var header = document.querySelector('header[data-site-nav]');
  if (!header) return;
  var lang = document.documentElement.lang || 'en';
  var T = {
    ko: { home: '/', homeLabel: '홈', business: 'Business', smart: 'Smart Manufacturing', overview: '소개', performance: '성능', research: 'Research', help: 'Help', download: 'Download' },
    en: { home: '/index-en.html', homeLabel: 'Home', business: 'Business', smart: 'Smart Manufacturing', overview: 'Overview', performance: 'Performance', research: 'Research', help: 'Help', download: 'Download' },
    es: { home: '/index-es.html', homeLabel: 'Inicio', business: 'Negocio', smart: 'Fabricación inteligente', overview: 'Descripción', performance: 'Rendimiento', research: 'Investigación', help: 'Ayuda', download: 'Descargar' },
    ja: { home: '/index-ja.html', homeLabel: 'ホーム', business: '事業', smart: 'スマート製造', overview: '概要', performance: '性能', research: '研究', help: 'ヘルプ', download: 'ダウンロード' },
    'zh-CN': { home: '/index-zh.html', homeLabel: '首页', business: '业务', smart: '智能制造', overview: '产品介绍', performance: '性能', research: '研究', help: '帮助', download: '下载' }
  };
  var t = T[lang] || T.en;
  var home = header.getAttribute('data-site-nav-home') || t.home;
  var search = header.querySelector('.searchbox');
  var youtube = lang === 'ko' ? '/youtube/' : '/youtube/index-en.html';
  var download = 'https://updates.gigaroute.ai/stable/GigaSim_Setup_latest.exe';
  var business = '<details class="site-business"><summary>' + t.business + '</summary><div class="site-business-menu">' +
    '<a class="site-business-product" href="https://bridge.gigaroute.ai"><span>AI SW</span><strong>PrivatePC Bridge</strong></a>' +
    '<details class="site-gigasim"><summary><span>' + t.smart + '</span><strong>GigaSim</strong></summary><div class="site-gigasim-menu">' +
    '<a href="/gigasim/">' + t.overview + '</a>' +
    '<a href="/gigasim/#engine-performance">' + t.performance + '</a>' +
    '<a href="' + youtube + '">YouTube</a>' +
    '<a href="/gigasim/#research">' + t.research + '</a>' +
    '<a href="/help/">' + t.help + '</a>' +
    '<a href="' + download + '" target="_blank" rel="noopener noreferrer">' + t.download + '</a>' +
    '</div></details></div></details>';
  header.innerHTML = '<div class="wrap"><nav>' +
    '<a class="brand" href="' + home + '"><span class="mark">GR</span><span class="brand-text">GigaRoute AI<small class="with-cf" style="margin-left:4px;font-size:10px;font-weight:700;letter-spacing:0;color:#c25e00;white-space:nowrap;-webkit-text-fill-color:#c25e00">based on Cloudflare</small></span></a>' +
    '<div class="links">' + business + '</div>' +
    '<div class="nav-right"><a class="nav-home" href="' + home + '">' + t.homeLabel + '</a></div></nav></div>';
  if (search) header.querySelector('.nav-right').insertAdjacentElement('afterbegin', search);
})();

export async function loadLayout() {
  const headerRes = await fetch('/partials/header.html');
  const footerRes = await fetch('/partials/footer.html');

  document.getElementById('header_container').innerHTML = await headerRes.text();
  document.getElementById('footer_container').innerHTML = await footerRes.text();

  try {
    const res = await fetch('/auth/session-check', { credentials: 'include' });
    const result = await res.json();

    if (result.isValid) {
      const profile = document.getElementById('user-profile');
      const userName = localStorage.getItem('userName');
      if (profile && userName) {
        profile.textContent = `${userName} 님`;
        document.body.classList.add('logged-in');
      }
    } else {
      localStorage.removeItem('userName');
      document.body.classList.remove('logged-in');
    }
  } catch (err) {
    console.error("세션 확인 중 오류 발생:", err);
    localStorage.removeItem('userName');
    document.body.classList.remove('logged-in');
  }

  attachMenuHandlers();
  attachLogoutHandler();
}

export async function loadContent(url, pushState = true) {
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error('콘텐츠 로드 실패');

    const html = await res.text();
    const mainContent = document.getElementById('main_content');
    mainContent.innerHTML = html;

    if (pushState) {
      // URL 예쁘게 변환
      let prettyUrl = url;
      if (url.startsWith('/partials/')) {
        prettyUrl = url.replace('/partials', '').replace('.html', '');
      }
      window.history.pushState({ url }, '', prettyUrl);
    }
    if (url.includes('login.html')) {
      const { attachLoginHandler } = await import('./login.js');
      attachLoginHandler();
    }

    if (url.includes('join.html')) {
      const { attachJoinHandler } = await import('./join.js');
      attachJoinHandler();
    }

    if (url.includes('package.html')) {
      const basketModule = await import('./basket.js');
      window.showBasketDetail = basketModule.showBasketDetail;
      const jsonPath = "/data/packages.json"
      const { init } = await import('./book.js');
      init(jsonPath); // 경로를 전달

    }

    if (url.includes('thema.html')) {
      const basketModule = await import('./basket.js');
      window.showBasketDetail = basketModule.showBasketDetail;
      const jsonPath = "/data/thema.json"
      const { init } = await import('./book.js');
      init(jsonPath); // 경로를 전달

    }
if (url.includes('main_slide.html')) {
  await import('./slider.js');
}


    if (url.includes('mypage.html')) {
      const mypageModule = await import('./mypage.js');
      mypageModule.loadUserProfile();
      mypageModule.loadBasketItems();
    }

  if (url.includes('vacation.html')) {
    const boardModule = await import('/scripts/board.js');
    await boardModule.init();
  }

  } catch (err) {
    document.getElementById('main_content').innerHTML = `<p>콘텐츠 로드 실패</p>`;
    console.error(err);
  }

  
}

function attachMenuHandlers() {
  const links = document.querySelectorAll('[data-target]');
  links.forEach(link => {
    link.addEventListener('click', e => {
      e.preventDefault();
      let url = link.getAttribute('data-target');
      if (url) {
        let fetchUrl = '/partials' + url + '.html';
        loadContent(fetchUrl);
        links.forEach(el => el.classList.remove('active'));
        link.classList.add('active');
      }
    });
  });
}

function attachLogoutHandler() {
  document.getElementById('logout-btn')?.addEventListener('click', async e => {
    e.preventDefault();
    const confirmed = confirm('로그아웃하시겠습니까?');
    if (!confirmed) return;

    try {
      const res = await fetch('/auth/logout', {
        method: 'POST',
        credentials: 'include',
      });

      const result = await res.json();
      if (result.code === 0) {
        localStorage.clear();
        document.body.classList.remove('logged-in');
        await ensureLoadContent(() => loadContent('/partials/login.html'));
        alert('로그아웃 되었습니다.');
      } else {
        alert(result.msg || '로그아웃 실패');
      }
    } catch (err) {
      console.error(err);
      alert('로그아웃 중 오류 발생');
    }
  });
}

function ensureLoadContent(callback) {
  if (typeof window.loadContent === 'function') {
    callback();
  } else {
    const interval = setInterval(() => {
      if (typeof window.loadContent === 'function') {
        clearInterval(interval);
        callback();
      }
    }, 50);
    setTimeout(() => clearInterval(interval), 3000);
  }
}

window.addEventListener('popstate', e => {
  if (e.state?.url) {
    // popstate 이벤트 발생 시 history state에 저장된 URL로 콘텐츠 로드 (푸쉬 상태 변경 안함)
    loadContent(e.state.url, false);
  } else {
    // state가 없으면 기본 화면으로 이동
    loadContent('/partials/main_slide.html', false);
  }
});

window.loadContent = loadContent;

document.addEventListener('DOMContentLoaded', async () => {
  await loadLayout();

  // 현재 경로를 기준으로 partial URL 생성
  const path = window.location.pathname;

  // '/' 혹은 빈 경로면 기본 main_slide 로딩
  let partialPath;
  if (path === '/' || path === '') {
    partialPath = '/partials/main_slide.html';
  } else {
    partialPath = `/partials${path}.html`;
  }

  // 초기 콘텐츠 로드 (pushState 하지 않음)
  await loadContent(partialPath, false);

  // 메뉴 활성화 (필요하면 추가)
  activateMenu(path);
});

// 메뉴 활성화 함수
function activateMenu(currentPath) {
  const links = document.querySelectorAll('[data-target]');
  links.forEach(link => {
    const target = link.getAttribute('data-target');
    if (target === currentPath) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });
}

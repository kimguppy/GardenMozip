import { loadContent, loadLayout } from './main.js';  // loadLayout 추가

export function attachLoginHandler() {
  const loginForm = document.getElementById('login-form');
  if (!loginForm) return;

  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const formData = new FormData(loginForm);
    const id = formData.get('id');
    const password = formData.get('password');

    try {
      const res = await fetch('/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ id, password }),
      });

      const result = await res.json();

      alert(result.msg);
      if (result.code === 0) {
        localStorage.setItem('userName', id);

        // 헤더, 푸터 다시 로드
        await loadLayout();

        // 🔁 로그인 전에 저장한 경로가 있으면 그걸로 이동
        const redirectPath = sessionStorage.getItem('postLoginRedirect');
        if (redirectPath) {
          sessionStorage.removeItem('postLoginRedirect');
          await loadContent(redirectPath);
        } else {
          await loadContent('/partials/main_slide.html');
        }

        document.body.classList.add('logged-in');
      } else {
        localStorage.removeItem('userName');
        document.body.classList.remove('logged-in');
      }
    } catch (err) {
      alert('로그인 요청이 실패했습니다. 다시 시도해주세요.');
      console.error(err);
    }
  });
}

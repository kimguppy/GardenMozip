// scripts/join.js

export function attachJoinHandler() {
  const joinBtn = document.getElementById('join-btn');
  if (!joinBtn) return;

  joinBtn.addEventListener('click', async () => {
    const param = {
      id: document.getElementById('id').value,
      password: document.getElementById('password').value,
      name: document.getElementById('name').value,
      age: document.getElementById('age').value,
      gender: document.querySelector('input[name="gender"]:checked').value,
      email: document.getElementById('email').value
    };

    try {
      const res = await fetch('/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(param)
      });
      const result = await res.json();
      alert(result.msg);
      if (result.code === 0) {
        window.loadContent('/partials/login.html');
      }
    } catch (err) {
      console.error('회원가입 요청 실패:', err);
      alert('회원가입 중 오류 발생');
    }
  });
}

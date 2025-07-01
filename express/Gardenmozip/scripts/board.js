// board.js

let isLoggedIn = false;

async function checkLoginStatus() {
  try {
    const res = await fetch('/auth/session-check', { credentials: 'include' });
    if (!res.ok) throw new Error('네트워크 오류');
    const data = await res.json();
    return data.isValid === true;
  } catch {
    return false;
  }
}

async function fetchPosts() {
  try {
    const res = await fetch('/board/posts');
    if (!res.ok) throw new Error('게시글 불러오기 실패');
    const data = await res.json();
    if (data.code !== 0) throw new Error(data.msg || '서버 오류');
    return data.posts || [];
  } catch (err) {
    alert('게시글을 불러오는 중 오류가 발생했습니다.');
    console.error(err);
    return [];
  }
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function renderPosts(posts, postsList) {
  postsList.innerHTML = '';
  if (posts.length === 0) {
    postsList.innerHTML = '<li>아직 등록된 게시글이 없습니다.</li>';
    return;
  }
  posts.forEach(({ title, content }) => {
    const li = document.createElement('li');
    li.innerHTML = `<strong>${escapeHtml(title)}</strong><br>${escapeHtml(content)}`;
    postsList.appendChild(li);
  });
}

async function submitPost(title, content) {
  try {
    const res = await fetch('/board/posts', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, content }),
    });
    if (!res.ok) throw new Error('네트워크 오류');
    const data = await res.json();
    if (data.code !== 0) throw new Error(data.msg || '서버 오류');
    return true;
  } catch (err) {
    alert(`글 등록 실패: ${err.message}`);
    return false;
  }
}

async function loadPosts(postsList) {
  const posts = await fetchPosts();
  renderPosts(posts, postsList);
}
export async function init() {
  console.log('board.js init called');

  const btnShowWrite = document.getElementById('btn-show-write');
  const btnCancelWrite = document.getElementById('btn-cancel-write');
  const writeForm = document.getElementById('write-form');
  const loginStatusEl = document.getElementById('login-status');
  const loginMessageEl = document.getElementById('login-message');
  const postsList = document.getElementById('posts');
  const postTitleInput = document.getElementById('post-title');
  const postContentInput = document.getElementById('post-content');
  const submitPostBtn = document.getElementById('submit-post');

  if (!btnShowWrite || !btnCancelWrite || !writeForm || !loginStatusEl || !loginMessageEl || !postsList || !postTitleInput || !postContentInput || !submitPostBtn) {
    console.error('필요한 DOM 요소가 없습니다.');
    return;
  }

  isLoggedIn = await checkLoginStatus();


  writeForm.style.display = 'none';
  btnShowWrite.style.display = 'inline-block';
  loginMessageEl.textContent = isLoggedIn ? '' : '로그인한 사용자만 글을 작성할 수 있습니다.';

  await loadPosts(postsList);

btnShowWrite.addEventListener('click', () => {
  if (!isLoggedIn) {
    alert('로그인이 필요합니다.');
    sessionStorage.setItem('postLoginRedirect', '/partials/vacation.html');
    loadContent('/partials/login.html');
    return;
  }
  writeForm.style.display = 'block';
  btnShowWrite.style.display = 'none';
});

  btnCancelWrite.addEventListener('click', () => {
    writeForm.style.display = 'none';
    btnShowWrite.style.display = 'inline-block';
    postTitleInput.value = '';
    postContentInput.value = '';
  });

  submitPostBtn.addEventListener('click', async () => {
    const title = postTitleInput.value.trim();
    const content = postContentInput.value.trim();

    if (!title || !content) {
      alert('제목과 내용을 모두 입력해주세요.');
      return;
    }

    const success = await submitPost(title, content);
    if (success) {
      postTitleInput.value = '';
      postContentInput.value = '';
      writeForm.style.display = 'none';
      btnShowWrite.style.display = 'inline-block';
      await loadPosts(postsList);
    }
  });
}
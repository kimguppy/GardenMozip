// 로그인 상태 확인 함수
async function isLoggedIn() {
  try {
    const res = await fetch('/auth/session-check', { credentials: 'include' });
    if (!res.ok) return false;
    const data = await res.json();
    return data.isValid === true;
  } catch {
    return false;
  }
}

// 갤러리 생성
function createGalleryItem(pkg, index) {
  const div = document.createElement('div');
  div.className = 'gallery-item';
  div.innerHTML = `
    <div style="width: 100%; height: 180px; overflow: hidden;">
      <img src="/images/image${pkg.imgNum}.jpg" alt="${pkg.title}" style="width: 100%; height: 100%; object-fit: cover;" />
    </div>
    <div class="content">
      <span class="title">${pkg.title}</span>
      <span class="price">${pkg.price}루피 ~</span>
      <button type="button" data-name="${pkg.title}" data-price="${pkg.price}" data-index="${index}">
        장바구니 담기
      </button>
    </div>
  `;

  const button = div.querySelector('button');
  button.addEventListener('click', async () => {
    const loggedIn = await isLoggedIn();
    if (!loggedIn) {
      alert('로그인이 필요합니다. 로그인 페이지로 이동합니다.');
      if (typeof window.loadContent === 'function') {
        window.loadContent('/partials/login.html');
      } else {
        window.location.href = '/partials/login.html';
      }
      return;
    }
    const imgSrc = `/images/image${String(index + 1).padStart(2, '0')}.jpg`;
    showBasketDetail(pkg.title, pkg.price, imgSrc);
  });

  return div;
}

// 갤러리 초기화
async function initGallery(jsonPath) {
  const galleryEl = document.getElementById('gallery');
  if (!galleryEl) {
    console.error('gallery 요소가 없음');
    return;
  }

  galleryEl.innerHTML = '';

  try {
    const res = await fetch(jsonPath);
    if (!res.ok) throw new Error('패키지 데이터 불러오기 실패');

    const packages = await res.json();
    packages.forEach((pkg, index) => {
      const item = createGalleryItem(pkg, index);
      galleryEl.appendChild(item);
    });

  } catch (err) {
    console.error('패키지 로딩 에러:', err);
    galleryEl.innerHTML = '<p>패키지를 불러오는 데 실패했습니다.</p>';
  }
}

// 모달 로딩
async function loadBasketModal() {
  const res = await fetch('/partials/basketModal.html');
  const html = await res.text();

  if (!document.getElementById('basket-detail')) {
    document.body.insertAdjacentHTML('beforeend', html);
  }
}

// 외부에서 JSON 경로를 받는 init 함수
export async function init(jsonPath) {
  if (!jsonPath) {
    console.error('jsonPath가 전달되지 않았습니다.');
    return;
  }

  await loadBasketModal();
  await initGallery(jsonPath);
}

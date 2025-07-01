import { loadContent } from './main.js'; // SPA 콘텐츠 전환 함수

let currentBasketItem = null;

export function showBasketDetail(name, price, img) {
  currentBasketItem = { name, price, img };

  const basketSection = document.getElementById('basket-detail');
  basketSection.style.display = 'flex';

  const imgElContainer = document.getElementById('basket-img-large');
  imgElContainer.innerHTML = ''; // 이전 이미지 제거

  const imgEl = document.createElement('img');
  imgEl.src = img;
  imgEl.alt = name;
  imgElContainer.appendChild(imgEl);

  document.querySelector('.basket-price').textContent = `${price} 루피 ~`;
  document.getElementById('basket-name').textContent = name;

  const today = new Date().toISOString().slice(0, 10);
  document.getElementById('travel-date').value = today;
  document.getElementById('people-count').value = "1";

  setupModalEventListeners();
}

function setupModalEventListeners() {
  const closeBtn = document.getElementById('close-basket-btn');
  const addBtn = document.getElementById('add-to-basket-btn');
  const modal = document.getElementById('basket-detail');

  if (closeBtn) {
    closeBtn.onclick = () => {
      modal.style.display = 'none';
      currentBasketItem = null;
    };
  }

  if (addBtn) {
    addBtn.onclick = addToBasket;
  }

  if (modal) {
    modal.onclick = (e) => {
      if (e.target === modal) {
        modal.style.display = 'none';
        currentBasketItem = null;
      }
    };
  }

  if (!setupModalEventListeners.escListenerAdded) {
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal.style.display === 'flex') {
        modal.style.display = 'none';
        currentBasketItem = null;
      }
    });
    setupModalEventListeners.escListenerAdded = true;
  }
}

async function addToBasket() {
  if (!currentBasketItem) {
    alert('상품을 선택해 주세요.');
    return;
  }

  const date = document.getElementById('travel-date').value;
  const people = document.getElementById('people-count').value;

  if (!date) {
    alert('여행 날짜를 선택해 주세요.');
    return;
  }

  const data = {
    name: currentBasketItem.name,
    price: currentBasketItem.price,
    img: currentBasketItem.img,
    date,
    people: Number(people),
  };

  try {
    const res = await fetch('/basket', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
      credentials: 'include' // 쿠키 포함 필수
    });

    const result = await res.json();

    if (result.code === 1 && result.msg.includes('로그인')) {
      alert('로그인이 필요합니다.');
      document.getElementById('basket-detail').style.display = 'none';
      currentBasketItem = null;
      loadContent('/partials/login.html');
      return;
    }

    if (result.code === 0) {
      alert(result.msg);
      document.getElementById('basket-detail').style.display = 'none';
      currentBasketItem = null;
    } else {
      alert(result.msg || '장바구니 담기에 실패했습니다.');
    }
  } catch (e) {
    alert('장바구니 담기에 실패했습니다.');
    console.error(e);
  }
}

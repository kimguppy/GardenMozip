// 사용자 프로필 정보 불러오기
export async function loadUserProfile() {
  try {
    const res = await fetch('/auth/userinfo', { credentials: 'include' });
    if (!res.ok) throw new Error('사용자 정보 불러오기 실패');
    const result = await res.json();

    if (result.code === 0 && result.data) {
      document.getElementById('profile-name').textContent = result.data.name || '-';
      document.getElementById('profile-id').textContent = result.data.id || '-';
    } else {
      alert('로그인이 필요합니다.');
      window.location.href = '/partials/login.html';
    }
  } catch (err) {
    console.error('프로필 로딩 에러:', err);
  }
}

// 장바구니 아이템 불러오기 및 화면 표시
export async function loadBasketItems() {
  try {
    const res = await fetch('/basket', { credentials: 'include' });
    if (!res.ok) throw new Error('장바구니 불러오기 실패');
    const result = await res.json();

    const basketList = document.getElementById('basket-list');
    basketList.innerHTML = ''; // 기존 내용 초기화

    if (result.code !== 0) {
      basketList.innerHTML = '<p>장바구니를 불러오는 데 실패했습니다.</p>';
      return;
    }

    // 빈 배열일 때 처리
    if (!result.data || result.data.length === 0) {
      basketList.innerHTML = '<p>아직 담은 상품이 없습니다.</p>';
      return;
    }

    result.data.forEach(item => {
      const div = document.createElement('div');
      div.className = 'basket-item';
      div.innerHTML = `
        <img src="${item.img}" alt="${item.name}" class="basket-item-img" />
        <div class="basket-item-info">
          <p><strong>${item.name}</strong></p>
          <p>가격: ${item.price} 루피</p>
          <p>여행 날짜: ${item.date || '-'}</p>
          <p>인원: ${item.people || '-'}명</p>
          <button class="basket-delete-btn" data-id="${item.id}" aria-label="삭제">×</button>
        </div>
      `;
      basketList.appendChild(div);
    });

    // 삭제 버튼 이벤트 위임 추가
    basketList.addEventListener('click', async (e) => {
      if (e.target.classList.contains('basket-delete-btn')) {
        const id = e.target.dataset.id;
        if (confirm('정말 삭제하시겠습니까?')) {
          const res = await fetch(`/basket/${id}`, { method: 'DELETE', credentials: 'include' });
          const result = await res.json();
          if (result.code === 0) {
            alert('삭제되었습니다.');
            loadBasketItems();  // 다시 로드해서 갱신
          } else {
            alert('삭제에 실패했습니다.');
          }
        }
      }
    });

  } catch (err) {
    console.error('장바구니 로딩 에러:', err);
    document.getElementById('basket-list').innerHTML = '<p>장바구니를 불러오는 중 오류가 발생했습니다.</p>';
  }
}


// 페이지 로드 시 실행
document.addEventListener('DOMContentLoaded', () => {
  loadUserProfile();
  loadBasketItems();
});

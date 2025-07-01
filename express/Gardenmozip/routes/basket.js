const express = require('express');

module.exports = (pool) => {
  const router = express.Router();

  // 장바구니 담기
  router.post('/', async (req, res) => {
    const { name, price, img, date, people } = req.body;
    const userId = req.session.user?.id;

    console.log("받은 데이터:", { userId, name, price, img, date, people });

    if (!userId) {
      return res.json({ code: 1, msg: '로그인이 필요합니다.' });
    }

    if (!name || !price || !img || !date || !people) {
      return res.json({ code: 1, msg: '필수 정보가 누락되었습니다.' });
    }

    let conn;
    try {
      conn = await pool.getConnection();
      await conn.query(
        'INSERT INTO basket (userId, name, price, img, travelDate, people) VALUES (?, ?, ?, ?, ?, ?)',
        [userId, name, price, img, date, people]
      );
      res.json({ code: 0, msg: '장바구니에 담겼습니다.' });
    } catch (err) {
      console.error(err);
      res.json({ code: 1, msg: '서버 오류 발생' });
    } finally {
      if (conn) conn.release();
    }
  });

  // 장바구니 목록 조회
  router.get('/', async (req, res) => {
    const userId = req.session.user?.id;

    if (!userId) {
      return res.json({ code: 1, msg: '로그인이 필요합니다.' });
    }

    let conn;
    try {
      conn = await pool.getConnection();
      const rows = await conn.query(
        'SELECT id, name, price, img, travelDate AS date, people FROM basket WHERE userId = ?',
        [userId]
      );
      res.json({ code: 0, data: rows });
    } catch (err) {
      console.error(err);
      res.json({ code: 1, msg: '서버 오류 발생' });
    } finally {
      if (conn) conn.release();
    }
  });

  // 장바구니 항목 삭제
  router.delete('/:id', async (req, res) => {
    const userId = req.session.user?.id;
    const basketId = req.params.id;

    if (!userId) {
      return res.json({ code: 1, msg: '로그인이 필요합니다.' });
    }

    let conn;
    try {
      conn = await pool.getConnection();
      const result = await conn.query(
        'DELETE FROM basket WHERE id = ? AND userId = ?',
        [basketId, userId]
      );

      if (result.affectedRows > 0) {
        res.json({ code: 0, msg: '삭제 완료' });
      } else {
        res.json({ code: 1, msg: '삭제할 항목이 없습니다.' });
      }
    } catch (err) {
      console.error(err);
      res.json({ code: 1, msg: '삭제 실패' });
    } finally {
      if (conn) conn.release();
    }
  });

  return router;
};

const express = require('express');

module.exports = (pool) => {
  const router = express.Router();

  // 세션 상태 확인 API
    router.get('/session-check', (req, res) => {
    if (req.session?.isLogined && req.session?.user) {
        res.json({
        isValid: true,
        user: {
            id: req.session.user.id,
            name: req.session.user.name
        }
        });
    } else {
        res.json({ isValid: false });
    }
    });


    // 사용자 정보 반환 (로그인된 경우)
    router.get('/userinfo', (req, res) => {
    if (req.session?.isLogined && req.session.user) {
        const { id, name } = req.session.user;
        res.json({ code: 0, data: { id, name } });
    } else {
        res.json({ code: 1, msg: '로그인 상태가 아닙니다.' });
    }
    });

  // 로그인 처리
  router.post('/login', async (req, res) => {
    const { id, password } = req.body;
    let conn;
    try {
      conn = await pool.getConnection();
      const rows = await conn.query("SELECT * FROM users WHERE id = ? AND password = ?", [id, password]);
      if (rows.length > 0) {
        req.session.isLogined = true;
        req.session.user = rows[0];
        res.json({
          code: 0,
          msg: "로그인 성공!",
          user: {
            id: rows[0].id,
            name: rows[0].name
          }
        });
      } else {
        res.json({ code: 1, msg: "아이디 또는 비밀번호가 잘못되었습니다." });
      }
    } catch (err) {
      console.error(err);
      res.json({ code: 1, msg: "로그인 오류!" });
    } finally {
      if (conn) conn.release();
    }
  });

  // 회원가입 처리
  router.post('/signup', async (req, res) => {
    const { id, password, name, age, gender, email } = req.body;
    let conn;
    try {
      conn = await pool.getConnection();
      await conn.query(
        "INSERT INTO users (id, password, name, age, gender, email) VALUES (?, ?, ?, ?, ?, ?)",
        [id, password, name, age, gender, email]
      );
      res.json({ code: 0, msg: "회원가입 성공!" });
    } catch (err) {
      console.error(err);
      res.json({ code: 1, msg: "회원가입 실패: " + err });
    } finally {
      if (conn) conn.release();
    }
  });

  // 로그아웃 처리
  router.post('/logout', (req, res) => {
    req.session.destroy(err => {
      if (err) {
        res.json({ code: 1, msg: '로그아웃 실패' });
      } else {
        res.json({ code: 0, msg: '로그아웃 되었습니다.' });
      }
    });
  });

  return router;
};

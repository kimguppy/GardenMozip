const express = require('express');

module.exports = (pool) => {
  const router = express.Router();

  // 게시글 목록 조회 GET /posts
  router.get('/posts', async (req, res) => {
    try {
      const conn = await pool.getConnection();
      const rows = await conn.query('SELECT id, title, content FROM board ORDER BY id DESC');
      conn.release();

      res.json({ code: 0, posts: rows });
    } catch (err) {
      console.error(err);
      res.status(500).json({ code: 1, msg: '서버 오류' });
    }
  });

  // 게시글 작성 POST /posts
router.post('/posts', async (req, res) => {
  if (!req.session?.user?.id) {  // 여기 userId 대신 user.id 검사
    return res.status(401).json({ code: 1, msg: '로그인이 필요합니다.' });
  }

  const { title, content } = req.body;
  if (!title || !content) {
    return res.status(400).json({ code: 1, msg: '제목과 내용 모두 필요합니다.' });
  }

  try {
    const conn = await pool.getConnection();
    const result = await conn.query('INSERT INTO board (user_id, title, content) VALUES (?, ?, ?)', [
      req.session.user.id,  // user.id로 변경
      title,
      content
    ]);
    conn.release();

    res.json({ code: 0, msg: '게시글이 등록되었습니다.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ code: 1, msg: '서버 오류' });
  }
});


  return router;
};

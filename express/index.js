const express = require('express');
const mariadb = require('mariadb');
const path = require('path');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const session = require('express-session');


// DB 풀 생성
const pool = mariadb.createPool({
  host: '127.0.0.1',
  port: 3306,
  user: 'garden',
  password: 'garden',
  connectionLimit: 5,
  database: 'gardenbase'
});

const app = express();
const port = 3000;

// 미들웨어 설정
app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(session({
  secret: "node-session",
  resave: false,
  saveUninitialized: true,
  cookie: { secure: false, maxAge: 3600000 }
}));

// 정적 파일 제공
app.use('/styles', express.static(path.join(__dirname, 'Gardenmozip/styles')));
app.use('/scripts', express.static(path.join(__dirname, 'Gardenmozip/scripts')));
app.use('/images', express.static(path.join(__dirname, 'Gardenmozip/images')));
app.use('/partials', express.static(path.join(__dirname, 'Gardenmozip/partials')));
app.use('/data', express.static(path.join(__dirname, 'Gardenmozip/data')));

// 라우터 모듈 
const authRouter = require('./Gardenmozip/routes/auth.js')(pool);
const basketRouter = require('./Gardenmozip/routes/basket.js')(pool);
const boardRouter = require('./Gardenmozip/routes/board.js')(pool);

app.use('/auth', authRouter);
app.use('/basket', basketRouter);
app.use('/board', boardRouter);  // 이 부분 추가


// SPA 진입점 처리
app.get('*', (req, res, next) => {
  // API나 정적 파일 요청이면 next()로 넘기기
  if (
    req.path.startsWith('/auth') ||
    req.path.startsWith('/basket') ||
    req.path.startsWith('/board') ||   // 추가
    req.path.startsWith('/styles') ||
    req.path.startsWith('/scripts') ||
    req.path.startsWith('/images') ||
    req.path.startsWith('/partials')||
    req.path.startsWith('/data')  // 여기 꼭 포함되어야 합니다
  ) {
    return next();
  }
  // 그 외는 index.html 반환 (SPA 엔트리)
  res.sendFile(path.join(__dirname, 'Gardenmozip/index.html'));
});

// 서버 시작
app.listen(port, () => {
  console.log(`Server listening at http://localhost:${port}`);
});

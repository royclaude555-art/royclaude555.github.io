스키마빌리지 홈페이지 — 서버 업로드 안내

1. 업로드
   압축을 풀어 나온 파일·폴더 전부(index.html, submit.php, assets, data_private)를
   서버의 홈페이지 폴더(기존 index.html 자리)에 그대로 올리세요.
   기존 assets/index-*.js, index-*.css 는 더 이상 쓰지 않으니 지워도 됩니다.

2. 신청서 받기
   - PHP 되는 웹호스팅(카페24·가비아 등): 올리기만 하면 접수됩니다.
     신청서는 data_private/applications.csv 에 쌓입니다(FTP로 내려받아 엑셀로 열기).
     접수 때 메일도 받으려면 submit.php 맨 위 $NOTIFY_EMAIL 에 주소를 넣으세요.
   - GitHub Pages: PHP가 안 됩니다. assets/data.js 의 contactEmail 에 받을 메일을 넣으세요.
     첫 신청 때 그 메일로 FormSubmit 확인 메일이 오며, 버튼을 한 번 눌러야 이후 신청이 들어옵니다.

3. 숫자 바꾸기
   대시보드의 수치·출처·기준시점은 assets/data.js 한 파일에 있습니다.

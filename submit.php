<?php
/* 스키마빌리지 레지던시 지원 접수 (PHP 웹호스팅용)
 * - 신청서를 data_private/applications.csv 에 한 줄씩 저장합니다(엑셀로 열림).
 * - 아래 $NOTIFY_EMAIL 에 주소를 넣으면 접수 때마다 메일도 보냅니다(호스팅의 mail() 사용).
 * - data_private 폴더는 .htaccess 로 웹에서 열리지 않게 막혀 있습니다. FTP로 내려받아 보세요.
 */
$NOTIFY_EMAIL = '';   // 예: 'jinpd@example.com'
date_default_timezone_set('Asia/Seoul');

header('Content-Type: application/json; charset=utf-8');
if ($_SERVER['REQUEST_METHOD'] !== 'POST') { http_response_code(405); echo '{"ok":false}'; exit; }

$raw = file_get_contents('php://input', false, null, 0, 20000);
$in = json_decode($raw, true);
if (!is_array($in)) { http_response_code(400); echo '{"ok":false,"error":"bad_request"}'; exit; }

$fields = ['신청일시','이름','휴대폰','이메일','커리어','핵심역량','다음일','워크스타일','허들','레지던시','희망시기'];
$row = [];
foreach ($fields as $f) {
  $val = isset($in[$f]) ? trim((string)$in[$f]) : '';
  $val = mb_substr(str_replace(["\r", "\n"], ' ', $val), 0, 400);
  if ($val !== '' && strpbrk($val[0], '=+-@') !== false) $val = "'" . $val; // 엑셀 수식 주입 방지
  $row[$f] = $val;
}
if (mb_strlen($row['커리어']) < 2 || mb_strlen($row['핵심역량']) < 5 || $row['이름'] === '' || !filter_var($row['이메일'], FILTER_VALIDATE_EMAIL)) {
  http_response_code(422); echo '{"ok":false,"error":"invalid"}'; exit;
}
$row['신청일시'] = date('Y-m-d H:i:s');

$dir = __DIR__ . '/data_private';
if (!is_dir($dir)) mkdir($dir, 0750, true);
$ht = $dir . '/.htaccess';
if (!file_exists($ht)) file_put_contents($ht, "Require all denied\nDeny from all\n");
$file = $dir . '/applications.csv';
$new = !file_exists($file);
$fp = fopen($file, 'a');
if (!$fp) { http_response_code(500); echo '{"ok":false,"error":"save"}'; exit; }
flock($fp, LOCK_EX);
if ($new) { fwrite($fp, "\xEF\xBB\xBF"); fputcsv($fp, $fields); }
fputcsv($fp, array_values($row));
flock($fp, LOCK_UN);
fclose($fp);

if ($NOTIFY_EMAIL !== '') {
  $body = '';
  foreach ($row as $k => $v) $body .= "$k: $v\n";
  $subject = '=?UTF-8?B?' . base64_encode('[스키마빌리지] 레지던시 지원 · ' . $row['이름']) . '?=';
  @mail($NOTIFY_EMAIL, $subject, $body, "Content-Type: text/plain; charset=UTF-8\r\n");
}
echo '{"ok":true}';

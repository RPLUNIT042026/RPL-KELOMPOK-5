<?php
session_start();header('Content-Type: application/json; charset=utf-8');
mysqli_report(MYSQLI_REPORT_OFF);
$db=@new mysqli('localhost','root','','tani_scan'); // ubah jika MySQL XAMPP Anda memakai password
if($db->connect_errno){http_response_code(500);die(json_encode(['ok'=>false,'error'=>'Database belum terhubung. Aktifkan MySQL di XAMPP dan impor database.sql.']));}
$db->set_charset('utf8mb4');
function out($a,$c=200){http_response_code($c);echo json_encode($a);exit;}
function body(){return json_decode(file_get_contents('php://input'),true)?:[];}
function uid(){if(empty($_SESSION['uid']))out(['ok'=>false,'error'=>'Silakan masuk dulu.'],401);return (int)$_SESSION['uid'];}
function phone($p){$p=preg_replace('/\D/','',$p);if(strpos($p,'0')===0)$p='62'.substr($p,1);elseif(strpos($p,'8')===0)$p='62'.$p;return $p;}

<?php require 'db.php';$u=uid();$b=body();$a=$b['action']??'list';
if($a=='save'){
 $img='';
 if(!empty($b['image'])&&preg_match('#^data:image/(png|jpe?g|webp);base64,(.+)$#',$b['image'],$m)){
  $d=base64_decode($m[2]);
  if($d&&strlen($d)<8000000){$dir=__DIR__.'/../uploads';if(!is_dir($dir))mkdir($dir,0777,true);$img='uploads/'.uniqid('s').'.'.($m[1]=='jpeg'?'jpg':$m[1]);file_put_contents(__DIR__.'/../'.$img,$d);}}
 $pl=substr($b['plant']??'Tomat',0,60);$di=substr($b['disease']??'',0,100);$st=($b['status']??'')=='sehat'?'sehat':'sakit';$ac=(int)($b['accuracy']??0);
 $s=$db->prepare('INSERT INTO scans(user_id,plant,disease,status,accuracy,image) VALUES(?,?,?,?,?,?)');$s->bind_param('isssis',$u,$pl,$di,$st,$ac,$img);$s->execute();out(['ok'=>true]);}
$r=$db->query('SELECT plant,disease,status,accuracy,image,DATE_FORMAT(created_at,"%d-%m-%Y") t FROM scans WHERE user_id='.$u.' ORDER BY id DESC LIMIT 12');
out(['ok'=>true,'items'=>$r->fetch_all(MYSQLI_ASSOC)]);

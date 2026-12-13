<?php require 'db.php';$b=body();$a=$b['action']??'';
if($a=='register'){
 $n=trim($b['name']??'');$e=strtolower(trim($b['email']??''));$p=phone($b['phone']??'');$ad=trim($b['address']??'');$pw=$b['password']??'';
 if(mb_strlen($n)<3)out(['ok'=>false,'error'=>'Nama minimal 3 huruf.'],422);
 if(!filter_var($e,FILTER_VALIDATE_EMAIL))out(['ok'=>false,'error'=>'Format email tidak valid.'],422);
 if(!preg_match('/^62\d{9,12}$/',$p))out(['ok'=>false,'error'=>'Nomor HP tidak valid (contoh 0812xxxxxxxx).'],422);
 if(strlen($pw)<6)out(['ok'=>false,'error'=>'Kata sandi minimal 6 karakter.'],422);
 $s=$db->prepare('SELECT email,phone FROM users WHERE email=? OR phone=?');$s->bind_param('ss',$e,$p);$s->execute();$r=$s->get_result();
 while($x=$r->fetch_assoc()){
  if($x['email']==$e)out(['ok'=>false,'error'=>'Email sudah terdaftar. Gunakan email lain.'],409);
  if($x['phone']==$p)out(['ok'=>false,'error'=>'Nomor HP sudah terdaftar. Gunakan nomor lain.'],409);}
 $h=password_hash($pw,PASSWORD_DEFAULT);
 $s=$db->prepare('INSERT INTO users(name,email,phone,address,password) VALUES(?,?,?,?,?)');$s->bind_param('sssss',$n,$e,$p,$ad,$h);
 if(!$s->execute())out(['ok'=>false,'error'=>'Email atau nomor HP sudah dipakai.'],409);
 out(['ok'=>true]);}
if($a=='login'){
 $id=strtolower(trim($b['id']??''));$ph=phone($id);
 $s=$db->prepare('SELECT id,name,email,password FROM users WHERE email=? OR phone=? LIMIT 1');$s->bind_param('ss',$id,$ph);$s->execute();$u=$s->get_result()->fetch_assoc();
 if(!$u||!password_verify($b['password']??'',$u['password']))out(['ok'=>false,'error'=>'Email/nomor HP atau kata sandi salah.'],401);
 session_regenerate_id(true);$_SESSION['uid']=$u['id'];out(['ok'=>true,'user'=>['name'=>$u['name'],'email'=>$u['email']]]);}
if($a=='me'){
 if(empty($_SESSION['uid']))out(['ok'=>false]);
 $r=$db->query('SELECT name,email FROM users WHERE id='.(int)$_SESSION['uid'])->fetch_assoc();out(['ok'=>(bool)$r,'user'=>$r]);}
if($a=='logout'){session_destroy();out(['ok'=>true]);}
out(['ok'=>false,'error'=>'Aksi tidak dikenal.'],400);

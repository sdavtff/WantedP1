<?php
require __DIR__ . '/../_lib/core.php';
$s = get_signed('wp1_session');
if (!$s) json_out(200, ['user' => null]);
json_out(200, ['user' => ['id' => $s['userId'], 'name' => $s['name'], 'displayName' => $s['displayName'], 'avatar' => get_headshot((int) $s['userId'])]]);

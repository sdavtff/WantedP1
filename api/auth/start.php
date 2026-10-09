<?php
require __DIR__ . '/../_lib/core.php';
$body = guard_post();
$username = trim((string) ($body['username'] ?? ''));
if (!preg_match('/^[A-Za-z0-9_]{3,20}$/', $username)) {
    json_out(400, ['error' => 'Nome de usuário inválido. Use o nome de usuário do Roblox (3 a 20 letras, números ou _).']);
}
/* Só palavras: o filtro do Roblox costuma esconder números. */
$words = ['vermelho','lobo','trovao','fogo','noite','aguia','pedra','raio','tigre','sombra','ferro','vento','lua','cometa','neve','falcao','onda','brasa','cristal','dragao','leao','tempestade','norte','escudo'];
try {
    $user = find_user_by_name($username);
    if (!$user) json_out(404, ['error' => 'Não encontramos esse usuário no Roblox. Confira se digitou o nome de usuário, e não o nome de exibição.']);
    $pick = fn() => $words[random_int(0, count($words) - 1)];
    $code = 'WantedP1 ' . $pick() . ' ' . $pick() . ' ' . $pick() . ' ' . $pick();
    set_signed('wp1_pending', ['userId' => (int) $user['id'], 'code' => $code], 15 * 60);
    json_out(200, ['code' => $code, 'user' => ['id' => $user['id'], 'name' => $user['name'], 'displayName' => $user['displayName']]]);
} catch (RuntimeException) {
    json_out(502, ['error' => 'O Roblox não respondeu agora. Tente de novo em alguns segundos.']);
}

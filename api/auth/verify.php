<?php
require __DIR__ . '/../_lib/core.php';
guard_post();
$pending = get_signed('wp1_pending');
if (!$pending) json_out(400, ['error' => 'O código expirou. Comece o login de novo.']);
try {
    $user = get_user((int) $pending['userId']);
    $desc = mb_strtolower(preg_replace('/\s+/u', ' ', (string) ($user['description'] ?? '')));
    if (!str_contains($desc, mb_strtolower($pending['code']))) {
        json_out(400, ['error' => 'Ainda não encontramos o código na descrição do seu perfil. Salve a descrição no Roblox, espere alguns segundos e tente de novo.']);
    }
    clear_cookie('wp1_pending');
    set_signed('wp1_session', ['userId' => (int) $user['id'], 'name' => $user['name'], 'displayName' => $user['displayName']], 7 * 24 * 3600);
    json_out(200, ['ok' => true, 'user' => ['id' => $user['id'], 'name' => $user['name'], 'displayName' => $user['displayName']]]);
} catch (RuntimeException) {
    json_out(502, ['error' => 'O Roblox não respondeu agora. Tente de novo em alguns segundos.']);
}

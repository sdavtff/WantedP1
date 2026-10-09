<?php
/* Núcleo do login Wanted P1: segredo, sessão assinada, respostas JSON e API do Roblox. */
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

function json_out(int $status, array $data): never {
    http_response_code($status);
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

/* O segredo é criado sozinho no primeiro uso e guardado FORA da pasta pública,
   então nunca vai para o GitHub e não se perde quando o site atualiza. */
function wp1_secret(): string {
    static $secret = null;
    if ($secret !== null) return $secret;
    $candidates = [
        dirname($_SERVER['DOCUMENT_ROOT'] ?? __DIR__) . '/wp1_secret.php',
        __DIR__ . '/wp1_secret.php', // reserva: pasta protegida pelo .htaccess
    ];
    foreach ($candidates as $file) {
        if (is_file($file)) { $secret = (string) include $file; if (strlen($secret) >= 32) return $secret; }
    }
    $new = bin2hex(random_bytes(48));
    foreach ($candidates as $file) {
        if (@file_put_contents($file, "<?php return '" . $new . "';\n", LOCK_EX) !== false) {
            @chmod($file, 0600);
            return $secret = $new;
        }
    }
    json_out(500, ['error' => 'O servidor não conseguiu criar a chave de sessão. Verifique as permissões da pasta.']);
}

function b64u(string $s): string { return rtrim(strtr(base64_encode($s), '+/', '-_'), '='); }
function b64u_dec(string $s): string { return (string) base64_decode(strtr($s, '-_', '+/')); }

function set_signed(string $name, array $data, int $maxAge): void {
    $data['exp'] = (time() + $maxAge) * 1000;
    $body = b64u(json_encode($data));
    $mac = b64u(hash_hmac('sha256', $body, wp1_secret(), true));
    set_cookie($name, "$body.$mac", $maxAge);
}

function get_signed(string $name): ?array {
    $tok = $_COOKIE[$name] ?? '';
    if (!str_contains($tok, '.')) return null;
    [$body, $mac] = explode('.', $tok, 2);
    $expected = b64u(hash_hmac('sha256', $body, wp1_secret(), true));
    if (!hash_equals($expected, $mac)) return null;
    $data = json_decode(b64u_dec($body), true);
    if (!is_array($data) || ($data['exp'] ?? 0) < time() * 1000) return null;
    return $data;
}

function set_cookie(string $name, string $value, int $maxAge): void {
    setcookie($name, $value, [
        'expires' => $maxAge > 0 ? time() + $maxAge : time() - 3600,
        'path' => '/', 'secure' => true, 'httponly' => true, 'samesite' => 'Lax',
    ]);
}
function clear_cookie(string $name): void { set_cookie($name, '', 0); }

/* Só aceita POST vindo do próprio site (proteção básica contra CSRF). */
function guard_post(): array {
    if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') json_out(405, ['error' => 'Método não permitido.']);
    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    if ($origin !== '' && parse_url($origin, PHP_URL_HOST) !== strtok($_SERVER['HTTP_HOST'] ?? '', ':')) {
        json_out(403, ['error' => 'Origem não permitida.']);
    }
    $body = json_decode((string) file_get_contents('php://input'), true);
    return is_array($body) ? $body : [];
}

/* ---- API pública do Roblox ---- */
function roblox(string $url, ?array $post = null): array {
    $ch = curl_init($url);
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 8,
        CURLOPT_HTTPHEADER => ['Accept: application/json', 'Content-Type: application/json'],
    ]);
    if ($post !== null) { curl_setopt($ch, CURLOPT_POST, true); curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($post)); }
    $res = curl_exec($ch);
    $code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);
    if ($res === false || $code >= 400) throw new RuntimeException('roblox_unavailable');
    return json_decode($res, true) ?: [];
}

function find_user_by_name(string $username): ?array {
    $j = roblox('https://users.roblox.com/v1/usernames/users', ['usernames' => [$username], 'excludeBannedUsers' => true]);
    return $j['data'][0] ?? null;
}
function get_user(int $id): array { return roblox("https://users.roblox.com/v1/users/$id"); }
function get_headshot(int $id): ?string {
    try {
        $j = roblox("https://thumbnails.roblox.com/v1/users/avatar-headshot?userIds=$id&size=150x150&format=Png&isCircular=false");
        return $j['data'][0]['imageUrl'] ?? null;
    } catch (Throwable) { return null; }
}

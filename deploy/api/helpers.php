<?php

/**
 * Convert associative array keys from snake_case to snake_case JSON output
 * (matching C# SnakeCaseLower JsonNamingPolicy).
 */
function toSnakeCase(string $input): string
{
    return strtolower(preg_replace('/(?<!^)[A-Z]/', '_$0', $input));
}

/**
 * Send a JSON response with the given status code.
 */
function jsonResponse(mixed $data, int $statusCode = 200): void
{
    http_response_code($statusCode);
    header('Content-Type: application/json');
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

/**
 * Get the JSON body from the request.
 */
function getJsonBody(): array
{
    $body = file_get_contents('php://input');
    $data = json_decode($body, true);
    return $data ?? [];
}

/**
 * Handle CORS headers.
 */
function handleCors(): void
{
    $config = require __DIR__ . '/config.php';
    $allowedOrigins = $config['cors']['origins'];
    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';

    if (in_array('*', $allowedOrigins)) {
        header("Access-Control-Allow-Origin: *");
    } elseif (in_array($origin, $allowedOrigins)) {
        header("Access-Control-Allow-Origin: $origin");
    }

    header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type, Authorization');

    if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
        http_response_code(204);
        exit;
    }
}

/**
 * Authenticate the request and return the JWT payload.
 * Returns null if not authenticated.
 */
function authenticate(): ?array
{
    $header = $_SERVER['HTTP_AUTHORIZATION'] ?? '';

    if (!preg_match('/^Bearer\s+(.+)$/', $header, $matches)) {
        return null;
    }

    require_once __DIR__ . '/services/TokenService.php';
    $tokenService = new TokenService();
    return $tokenService->validateToken($matches[1]);
}

/**
 * Require authentication. Sends 401 if not authenticated.
 */
function requireAuth(): array
{
    $payload = authenticate();
    if ($payload === null) {
        jsonResponse(['message' => 'Unauthorized'], 401);
    }
    return $payload;
}

/**
 * Optional authentication. Returns payload if token is valid, null otherwise.
 * Does NOT send 401 — allows guest (unauthenticated) access.
 */
function optionalAuth(): ?array
{
    return authenticate();
}

/**
 * Require specific roles. Sends 403 if role not matched.
 */
function requireRoles(array $payload, array $roles): void
{
    $userRole = $payload['role'] ?? '';
    if (!in_array($userRole, $roles)) {
        jsonResponse(['message' => 'Forbidden'], 403);
    }
}

/**
 * Map a user DB row to the UserDto format (matching C# snake_case JSON output).
 */
function mapUserDto(array $user, ?array $role = null, ?array $userCategory = null): array
{
    $dto = [
        'user_id' => (int) $user['user_id'],
        'user_role_id' => (int) $user['user_role_id'],
        'user_cat_id' => isset($user['user_cat_id']) && $user['user_cat_id'] !== null ? (int) $user['user_cat_id'] : null,
        'user_surname' => $user['user_firstname'] ?? null,
        'user_lastname' => $user['user_lastname'] ?? null,
        'user_login' => $user['user_login'],
        'user_force_password_change' => (bool) $user['user_force_password_change'],
        'user_timestamp' => date('c', strtotime($user['user_timestamp'])),
        'user_lastlogin' => $user['user_lastlogin'] ? date('c', strtotime($user['user_lastlogin'])) : null,
        'user_class' => $user['user_class'] !== null ? (int) $user['user_class'] : null,
        'role' => null,
        'user_category' => null,
    ];

    if ($role) {
        $dto['role'] = [
            'role_id' => (int) $role['role_id'],
            'role_name' => $role['role_name'],
        ];
    }

    if ($userCategory) {
        $dto['user_category'] = [
            'cat_id' => (int) $userCategory['cat_id'],
            'cat_name' => $userCategory['cat_name'],
        ];
    }

    // Remove null values (matching JsonIgnoreCondition.WhenWritingNull)
    return array_filter($dto, fn($v) => $v !== null);
}

/**
 * Map a vocab DB row to the VocabDto format.
 */
function mapVocabDto(array $vocab, ?array $type = null, ?array $category = null, ?array $niveau = null): array
{
    $dto = [
        'vocab_id' => (int) $vocab['vocab_id'],
        'vocab_type_id' => (int) $vocab['vocab_type_id'],
        'vocab_categorie_id' => (int) $vocab['vocab_cat_id'],
        'vocab_niveau_id' => (int) $vocab['vocab_niv_id'],
        'vocab_img_path' => $vocab['vocab_img_path'] ?? null,
        'vocab_de' => $vocab['vocab_de'] ?? null,
        'vocab_it' => $vocab['vocab_it'] ?? null,
        'vocab_en' => $vocab['vocab_en'] ?? null,
        'vocab_desc_de' => $vocab['vocab_desc_de'] ?? null,
        'vocab_desc_it' => $vocab['vocab_desc_it'] ?? null,
        'vocab_desc_en' => $vocab['vocab_desc_en'] ?? null,
        'type' => null,
        'category' => null,
        'niveau' => null,
    ];

    if ($type) {
        $dto['type'] = [
            'vocab_type_id' => (int) $type['vocab_type_id'],
            'vocab_type_name' => $type['vocab_type'] ?? null,
        ];
    }

    if ($category) {
        $dto['category'] = [
            'cat_id' => (int) $category['cat_id'],
            'cat_name' => $category['cat_name'] ?? null,
        ];
    }

    if ($niveau) {
        $dto['niveau'] = [
            'niv_id' => (int) $niveau['niv_id'],
            'niv_niveau' => $niveau['niv_niveau'] ?? null,
        ];
    }

    // Remove null values (matching JsonIgnoreCondition.WhenWritingNull)
    return array_filter($dto, fn($v) => $v !== null);
}

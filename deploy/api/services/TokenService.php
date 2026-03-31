<?php

class TokenService
{
    private array $config;

    public function __construct()
    {
        $fullConfig = require __DIR__ . '/../config.php';
        $this->config = $fullConfig['jwt'];
    }

    public function generateToken(int $userId, string $roleName): string
    {
        $header = json_encode(['typ' => 'JWT', 'alg' => 'HS256']);
        $now = time();
        $expiry = $now + ($this->config['expiry_hours'] * 3600);

        $payload = json_encode([
            'sub' => (string) $userId,
            'role' => strtolower($roleName),
            'iss' => $this->config['issuer'],
            'aud' => $this->config['audience'],
            'iat' => $now,
            'exp' => $expiry,
        ]);

        $base64Header = $this->base64UrlEncode($header);
        $base64Payload = $this->base64UrlEncode($payload);

        $signature = hash_hmac('sha256', "$base64Header.$base64Payload", $this->config['key'], true);
        $base64Signature = $this->base64UrlEncode($signature);

        return "$base64Header.$base64Payload.$base64Signature";
    }

    public function validateToken(string $token): ?array
    {
        $parts = explode('.', $token);
        if (count($parts) !== 3) {
            return null;
        }

        [$base64Header, $base64Payload, $base64Signature] = $parts;

        // Verify signature
        $signature = hash_hmac('sha256', "$base64Header.$base64Payload", $this->config['key'], true);
        $expectedSignature = $this->base64UrlEncode($signature);

        if (!hash_equals($expectedSignature, $base64Signature)) {
            return null;
        }

        $payload = json_decode($this->base64UrlDecode($base64Payload), true);
        if (!$payload) {
            return null;
        }

        // Validate expiry
        if (isset($payload['exp']) && $payload['exp'] < time()) {
            return null;
        }

        // Validate issuer
        if (isset($payload['iss']) && $payload['iss'] !== $this->config['issuer']) {
            return null;
        }

        // Validate audience
        if (isset($payload['aud']) && $payload['aud'] !== $this->config['audience']) {
            return null;
        }

        return $payload;
    }

    private function base64UrlEncode(string $data): string
    {
        return rtrim(strtr(base64_encode($data), '+/', '-_'), '=');
    }

    private function base64UrlDecode(string $data): string
    {
        return base64_decode(strtr($data, '-_', '+/'));
    }
}

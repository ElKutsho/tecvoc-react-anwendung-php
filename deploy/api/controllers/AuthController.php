<?php

require_once __DIR__ . '/../services/Database.php';
require_once __DIR__ . '/../services/TokenService.php';
require_once __DIR__ . '/../helpers.php';

class AuthController
{
    private PDO $db;
    private TokenService $tokenService;

    public function __construct()
    {
        $this->db = Database::getConnection();
        $this->tokenService = new TokenService();
    }

    /**
     * POST /api/auth/login
     */
    public function login(): void
    {
        $body = getJsonBody();
        $login = $body['login'] ?? '';
        $password = $body['password'] ?? '';

        // Find user with role
        $stmt = $this->db->prepare('
            SELECT u.*, r.role_id, r.role_name
            FROM tbl_user u
            LEFT JOIN tbl_role r ON u.user_role_id = r.role_id
            WHERE u.user_login = :login
        ');
        $stmt->execute(['login' => $login]);
        $user = $stmt->fetch();

        if (!$user || !password_verify($password, $user['user_password'])) {
            jsonResponse(['message' => 'Invalid credentials'], 401);
        }

        // Update last login
        $updateStmt = $this->db->prepare('UPDATE tbl_user SET user_lastlogin = NOW() WHERE user_id = :id');
        $updateStmt->execute(['id' => $user['user_id']]);
        $user['user_lastlogin'] = date('c');

        $roleName = $user['role_name'] ?? 'student';
        $token = $this->tokenService->generateToken((int) $user['user_id'], $roleName);

        $role = $user['role_id'] ? ['role_id' => $user['role_id'], 'role_name' => $user['role_name']] : null;
        $userDto = mapUserDto($user, $role, null);

        jsonResponse([
            'token' => $token,
            'user' => $userDto,
            'role' => $roleName,
        ]);
    }

    /**
     * POST /api/auth/change-password
     */
    public function changePassword(): void
    {
        $payload = requireAuth();
        $body = getJsonBody();
        $oldPassword = $body['old_password'] ?? '';
        $newPassword = $body['new_password'] ?? '';

        $userId = (int) $payload['sub'];

        $stmt = $this->db->prepare('SELECT * FROM tbl_user WHERE user_id = :id');
        $stmt->execute(['id' => $userId]);
        $user = $stmt->fetch();

        if (!$user) {
            jsonResponse(['message' => 'Not found'], 404);
        }

        if (!password_verify($oldPassword, $user['user_password'])) {
            jsonResponse(['message' => 'Old password incorrect'], 400);
        }

        $hashedPassword = password_hash($newPassword, PASSWORD_BCRYPT);
        $updateStmt = $this->db->prepare('
            UPDATE tbl_user
            SET user_password = :password, user_force_password_change = 0
            WHERE user_id = :id
        ');
        $updateStmt->execute(['password' => $hashedPassword, 'id' => $userId]);

        jsonResponse(['message' => 'Password changed']);
    }
}

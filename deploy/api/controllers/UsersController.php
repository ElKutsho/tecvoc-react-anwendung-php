<?php

require_once __DIR__ . '/../services/Database.php';
require_once __DIR__ . '/../helpers.php';

class UsersController
{
    private PDO $db;

    private static array $validLangs = ['de', 'en', 'it'];

    public function __construct()
    {
        $this->db = Database::getConnection();
    }

    private function getLang(): string
    {
        $lang = $_GET['lang'] ?? 'de';
        return in_array($lang, self::$validLangs, true) ? $lang : 'de';
    }

    /**
     * GET /api/users
     */
    public function getAll(): void
    {
        $payload = requireAuth();
        requireRoles($payload, ['teacher', 'admin']);

        $currentRole = $payload['role'] ?? '';
        $lang = $this->getLang();
        $catCol = "cat_name_{$lang}";

        $sql = "
            SELECT u.*, r.role_id AS r_role_id, r.role_name AS r_role_name,
                   uc.cat_id AS uc_cat_id, uc.{$catCol} AS uc_cat_name
            FROM tbl_user u
            LEFT JOIN tbl_role r ON u.user_role_id = r.role_id
            LEFT JOIN tbl_category uc ON u.user_cat_id = uc.cat_id
        ";

        // Teachers only see students; admins see everyone
        if ($currentRole === 'teacher') {
            $sql .= " WHERE LOWER(r.role_name) = 'student'";
        }

        $sql .= ' ORDER BY u.user_firstname';

        $stmt = $this->db->query($sql);
        $rows = $stmt->fetchAll();

        $result = array_map(function ($row) {
            $role = $row['r_role_id'] ? ['role_id' => $row['r_role_id'], 'role_name' => $row['r_role_name']] : null;
            $userCategory = $row['uc_cat_id'] ? ['cat_id' => $row['uc_cat_id'], 'cat_name' => $row['uc_cat_name']] : null;
            return mapUserDto($row, $role, $userCategory);
        }, $rows);

        jsonResponse($result);
    }

    /**
     * POST /api/users
     */
    public function create(): void
    {
        $payload = requireAuth();
        requireRoles($payload, ['teacher', 'admin']);

        $body = getJsonBody();
        $currentRole = $payload['role'] ?? '';

        $userSurname = $body['user_surname'] ?? null;
        $userLastname = $body['user_lastname'] ?? null;
        $userLogin = $body['user_login'] ?? null;
        $userPassword = $body['user_password'] ?? null;
        $userRoleId = (int) ($body['user_role_id'] ?? 0);
        $userClass = isset($body['user_class']) ? (int) $body['user_class'] : null;
        $userCatId = isset($body['user_cat_id']) ? (int) $body['user_cat_id'] : null;

        // Teachers can only create students
        if ($currentRole === 'teacher') {
            $roleStmt = $this->db->prepare('SELECT * FROM tbl_role WHERE role_id = :id');
            $roleStmt->execute(['id' => $userRoleId]);
            $targetRole = $roleStmt->fetch();

            if (!$targetRole || strtolower($targetRole['role_name']) !== 'student') {
                jsonResponse(['message' => 'Forbidden'], 403);
            }
        }

        if (empty($userLogin)) {
            jsonResponse(['message' => 'UserLogin is required.'], 400);
        }
        if (empty($userPassword)) {
            jsonResponse(['message' => 'UserPassword is required.'], 400);
        }

        // Check if username exists
        $existsStmt = $this->db->prepare('SELECT COUNT(*) FROM tbl_user WHERE user_login = :login');
        $existsStmt->execute(['login' => $userLogin]);
        if ($existsStmt->fetchColumn() > 0) {
            jsonResponse(['message' => 'Username already exists'], 400);
        }

        $hashedPassword = password_hash($userPassword, PASSWORD_BCRYPT);

        $stmt = $this->db->prepare('
            INSERT INTO tbl_user (user_firstname, user_lastname, user_login, user_password,
                                  user_role_id, user_class, user_cat_id, user_force_password_change, user_timestamp)
            VALUES (:surname, :lastname, :login, :password, :role_id, :class, :cat_id, 1, NOW())
        ');
        $stmt->execute([
            'surname' => $userSurname,
            'lastname' => $userLastname,
            'login' => $userLogin,
            'password' => $hashedPassword,
            'role_id' => $userRoleId,
            'class' => $userClass,
            'cat_id' => $userCatId,
        ]);

        $userId = (int) $this->db->lastInsertId();

        // Reload with role and user_category
        $lang = $this->getLang();
        $catCol = "cat_name_{$lang}";
        $reloadStmt = $this->db->prepare("
            SELECT u.*, r.role_id AS r_role_id, r.role_name AS r_role_name,
                   uc.cat_id AS uc_cat_id, uc.{$catCol} AS uc_cat_name
            FROM tbl_user u
            LEFT JOIN tbl_role r ON u.user_role_id = r.role_id
            LEFT JOIN tbl_category uc ON u.user_cat_id = uc.cat_id
            WHERE u.user_id = :id
        ");
        $reloadStmt->execute(['id' => $userId]);
        $user = $reloadStmt->fetch();

        $role = $user['r_role_id'] ? ['role_id' => $user['r_role_id'], 'role_name' => $user['r_role_name']] : null;
        $userCategory = $user['uc_cat_id'] ? ['cat_id' => $user['uc_cat_id'], 'cat_name' => $user['uc_cat_name']] : null;
        jsonResponse(mapUserDto($user, $role, $userCategory));
    }

    /**
     * PUT /api/users/{id}
     */
    public function update(int $id): void
    {
        $payload = requireAuth();
        requireRoles($payload, ['teacher', 'admin']);

        $body = getJsonBody();

        // Check exists
        $checkStmt = $this->db->prepare('SELECT user_id FROM tbl_user WHERE user_id = :id');
        $checkStmt->execute(['id' => $id]);
        if (!$checkStmt->fetch()) {
            jsonResponse(['message' => 'Not found'], 404);
        }

        $userSurname = $body['user_surname'] ?? null;
        $userLastname = $body['user_lastname'] ?? null;
        $userLogin = $body['user_login'] ?? null;
        $userPassword = $body['user_password'] ?? null;
        $userRoleId = (int) ($body['user_role_id'] ?? 0);
        $userClass = isset($body['user_class']) ? (int) $body['user_class'] : null;
        $userCatId = isset($body['user_cat_id']) ? (int) $body['user_cat_id'] : null;

        $sql = '
            UPDATE tbl_user SET
                user_firstname = :surname, user_lastname = :lastname, user_login = :login,
                user_class = :class, user_role_id = :role_id, user_cat_id = :cat_id
        ';
        $params = [
            'surname' => $userSurname,
            'lastname' => $userLastname,
            'login' => $userLogin,
            'class' => $userClass,
            'role_id' => $userRoleId,
            'cat_id' => $userCatId,
        ];

        if (!empty($userPassword)) {
            $sql .= ', user_password = :password';
            $params['password'] = password_hash($userPassword, PASSWORD_BCRYPT);
        }

        $sql .= ' WHERE user_id = :id';
        $params['id'] = $id;

        $stmt = $this->db->prepare($sql);
        $stmt->execute($params);

        // Reload with role and user_category
        $lang = $this->getLang();
        $catCol = "cat_name_{$lang}";
        $reloadStmt = $this->db->prepare("
            SELECT u.*, r.role_id AS r_role_id, r.role_name AS r_role_name,
                   uc.cat_id AS uc_cat_id, uc.{$catCol} AS uc_cat_name
            FROM tbl_user u
            LEFT JOIN tbl_role r ON u.user_role_id = r.role_id
            LEFT JOIN tbl_category uc ON u.user_cat_id = uc.cat_id
            WHERE u.user_id = :id
        ");
        $reloadStmt->execute(['id' => $id]);
        $user = $reloadStmt->fetch();

        $role = $user['r_role_id'] ? ['role_id' => $user['r_role_id'], 'role_name' => $user['r_role_name']] : null;
        $userCategory = $user['uc_cat_id'] ? ['cat_id' => $user['uc_cat_id'], 'cat_name' => $user['uc_cat_name']] : null;
        jsonResponse(mapUserDto($user, $role, $userCategory));
    }

    /**
     * DELETE /api/users/{id}
     */
    public function delete(int $id): void
    {
        $payload = requireAuth();
        requireRoles($payload, ['teacher', 'admin']);

        $currentRole = $payload['role'] ?? '';

        $stmt = $this->db->prepare('
            SELECT u.*, r.role_name AS r_role_name
            FROM tbl_user u
            LEFT JOIN tbl_role r ON u.user_role_id = r.role_id
            WHERE u.user_id = :id
        ');
        $stmt->execute(['id' => $id]);
        $user = $stmt->fetch();

        if (!$user) {
            jsonResponse(['message' => 'Not found'], 404);
        }

        $targetRole = strtolower($user['r_role_name'] ?? '');

        // Don't allow deleting admins
        if ($targetRole === 'admin') {
            jsonResponse(['message' => 'Forbidden'], 403);
        }

        // Teachers can only delete students
        if ($currentRole === 'teacher' && $targetRole !== 'student') {
            jsonResponse(['message' => 'Forbidden'], 403);
        }

        $deleteStmt = $this->db->prepare('DELETE FROM tbl_user WHERE user_id = :id');
        $deleteStmt->execute(['id' => $id]);

        http_response_code(204);
        exit;
    }

    /**
     * POST /api/users/delete-multiple
     */
    public function deleteMultiple(): void
    {
        $payload = requireAuth();
        requireRoles($payload, ['teacher', 'admin']);

        $currentRole = $payload['role'] ?? '';
        $body = getJsonBody();
        $ids = $body['ids'] ?? [];

        if (empty($ids)) {
            jsonResponse(['error' => 'No IDs provided'], 400);
        }

        $placeholders = implode(',', array_fill(0, count($ids), '?'));

        if ($currentRole === 'teacher') {
            // Teachers can only delete students
            $stmt = $this->db->prepare("
                SELECT u.user_id
                FROM tbl_user u
                LEFT JOIN tbl_role r ON u.user_role_id = r.role_id
                WHERE u.user_id IN ($placeholders) AND LOWER(r.role_name) = 'student'
            ");
        } else {
            // Admins can delete anyone except other admins
            $stmt = $this->db->prepare("
                SELECT u.user_id
                FROM tbl_user u
                LEFT JOIN tbl_role r ON u.user_role_id = r.role_id
                WHERE u.user_id IN ($placeholders) AND LOWER(r.role_name) != 'admin'
            ");
        }

        $stmt->execute(array_values($ids));
        $deletableIds = array_column($stmt->fetchAll(), 'user_id');

        if (!empty($deletableIds)) {
            $delPlaceholders = implode(',', array_fill(0, count($deletableIds), '?'));
            $deleteStmt = $this->db->prepare("DELETE FROM tbl_user WHERE user_id IN ($delPlaceholders)");
            $deleteStmt->execute(array_values($deletableIds));
        }

        http_response_code(204);
        exit;
    }
}

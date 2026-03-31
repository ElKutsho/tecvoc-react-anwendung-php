<?php

require_once __DIR__ . '/../services/Database.php';
require_once __DIR__ . '/../helpers.php';

class UserCategoriesController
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
     * GET /api/user-categories
     */
    public function getAll(): void
    {
        requireAuth();
        $lang = $this->getLang();
        $col = "cat_name_{$lang}";
        $stmt = $this->db->query("SELECT cat_id, cat_name_de, cat_name_en, cat_name_it, {$col} AS cat_name FROM tbl_category ORDER BY {$col}");
        $rows = $stmt->fetchAll();
        $result = array_map(fn($row) => [
            'cat_id' => (int) $row['cat_id'],
            'cat_name' => $row['cat_name'] ?? null,
            'cat_name_de' => $row['cat_name_de'] ?? null,
            'cat_name_en' => $row['cat_name_en'] ?? null,
            'cat_name_it' => $row['cat_name_it'] ?? null,
        ], $rows);
        jsonResponse($result);
    }

    /**
     * POST /api/user-categories
     */
    public function create(): void
    {
        $payload = requireAuth();
        requireRoles($payload, ['admin']);
        $body = getJsonBody();
        $nameDe = $body['cat_name_de'] ?? '';
        $nameEn = $body['cat_name_en'] ?? '';
        $nameIt = $body['cat_name_it'] ?? '';
        if (empty(trim($nameDe)) || empty(trim($nameEn)) || empty(trim($nameIt))) {
            jsonResponse(['message' => 'All name fields (DE, EN, IT) are required'], 400);
        }
        $stmt = $this->db->prepare('INSERT INTO tbl_category (cat_name_de, cat_name_en, cat_name_it) VALUES (:de, :en, :it)');
        $stmt->execute(['de' => trim($nameDe), 'en' => trim($nameEn), 'it' => trim($nameIt)]);
        $id = (int) $this->db->lastInsertId();
        jsonResponse([
            'cat_id' => $id,
            'cat_name' => trim($nameDe),
            'cat_name_de' => trim($nameDe),
            'cat_name_en' => trim($nameEn),
            'cat_name_it' => trim($nameIt),
        ]);
    }

    /**
     * PUT /api/user-categories/{id}
     */
    public function update(int $id): void
    {
        $payload = requireAuth();
        requireRoles($payload, ['admin']);
        $body = getJsonBody();
        $nameDe = $body['cat_name_de'] ?? '';
        $nameEn = $body['cat_name_en'] ?? '';
        $nameIt = $body['cat_name_it'] ?? '';
        if (empty(trim($nameDe)) || empty(trim($nameEn)) || empty(trim($nameIt))) {
            jsonResponse(['message' => 'All name fields (DE, EN, IT) are required'], 400);
        }
        $check = $this->db->prepare('SELECT cat_id FROM tbl_category WHERE cat_id = :id');
        $check->execute(['id' => $id]);
        if (!$check->fetch()) {
            jsonResponse(['message' => 'Not found'], 404);
        }
        $stmt = $this->db->prepare('UPDATE tbl_category SET cat_name_de = :de, cat_name_en = :en, cat_name_it = :it WHERE cat_id = :id');
        $stmt->execute(['de' => trim($nameDe), 'en' => trim($nameEn), 'it' => trim($nameIt), 'id' => $id]);
        jsonResponse([
            'cat_id' => $id,
            'cat_name' => trim($nameDe),
            'cat_name_de' => trim($nameDe),
            'cat_name_en' => trim($nameEn),
            'cat_name_it' => trim($nameIt),
        ]);
    }

    /**
     * DELETE /api/user-categories/{id}
     */
    public function delete(int $id): void
    {
        $payload = requireAuth();
        requireRoles($payload, ['admin']);
        $check = $this->db->prepare('SELECT cat_id FROM tbl_category WHERE cat_id = :id');
        $check->execute(['id' => $id]);
        if (!$check->fetch()) {
            jsonResponse(['message' => 'Not found'], 404);
        }
        // Set user_cat_id to NULL for users that had this category
        $this->db->prepare('UPDATE tbl_user SET user_cat_id = NULL WHERE user_cat_id = :id')->execute(['id' => $id]);
        $this->db->prepare('DELETE FROM tbl_category WHERE cat_id = :id')->execute(['id' => $id]);
        http_response_code(204);
        exit;
    }
}

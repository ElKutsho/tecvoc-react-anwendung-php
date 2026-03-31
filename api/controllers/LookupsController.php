<?php

require_once __DIR__ . '/../services/Database.php';
require_once __DIR__ . '/../helpers.php';

class LookupsController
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
     * GET /api/lookups/categories
     */
    public function getCategories(): void
    {
        optionalAuth();
        $lang = $this->getLang();
        $col = "cat_name_{$lang}";

        try {
            $stmt = $this->db->query("SELECT cat_id, {$col} AS cat_name FROM tbl_category ORDER BY {$col}");
            $rows = $stmt->fetchAll();

            $result = array_map(fn($row) => [
                'cat_id' => (int) $row['cat_id'],
                'cat_name' => $row['cat_name'] ?? null,
            ], $rows);

            jsonResponse($result);
        } catch (Exception $e) {
            jsonResponse(['error' => $e->getMessage()], 500);
        }
    }

    /**
     * GET /api/lookups/types
     */
    public function getTypes(): void
    {
        optionalAuth();
        $lang = $this->getLang();
        $col = "vocab_type_{$lang}";

        try {
            $stmt = $this->db->query("SELECT vocab_type_id, {$col} AS vocab_type_name FROM tbl_vocab_type ORDER BY {$col}");
            $rows = $stmt->fetchAll();

            $result = array_map(fn($row) => [
                'vocab_type_id' => (int) $row['vocab_type_id'],
                'vocab_type_name' => $row['vocab_type_name'] ?? null,
            ], $rows);

            jsonResponse($result);
        } catch (Exception $e) {
            jsonResponse(['error' => $e->getMessage()], 500);
        }
    }

    /**
     * GET /api/lookups/niveaus
     */
    public function getNiveaus(): void
    {
        optionalAuth();

        try {
            $stmt = $this->db->query('SELECT * FROM tbl_niveau ORDER BY niv_id');
            $rows = $stmt->fetchAll();

            $result = array_map(fn($row) => [
                'niv_id' => (int) $row['niv_id'],
                'niv_niveau' => $row['niv_niveau'] ?? null,
            ], $rows);

            jsonResponse($result);
        } catch (Exception $e) {
            jsonResponse(['error' => $e->getMessage()], 500);
        }
    }

    /**
     * GET /api/lookups/roles
     */
    public function getRoles(): void
    {
        requireAuth();

        try {
            $stmt = $this->db->query('SELECT * FROM tbl_role ORDER BY role_id');
            $rows = $stmt->fetchAll();

            $result = array_map(fn($row) => [
                'role_id' => (int) $row['role_id'],
                'role_name' => $row['role_name'],
            ], $rows);

            jsonResponse($result);
        } catch (Exception $e) {
            jsonResponse(['error' => $e->getMessage()], 500);
        }
    }

    /**
     * GET /api/lookups/user-categories
     */
    public function getUserCategories(): void
    {
        requireAuth();
        $lang = $this->getLang();
        $col = "cat_name_{$lang}";

        try {
            $stmt = $this->db->query("SELECT cat_id, {$col} AS cat_name FROM tbl_category ORDER BY {$col}");
            $rows = $stmt->fetchAll();

            $result = array_map(fn($row) => [
                'cat_id' => (int) $row['cat_id'],
                'cat_name' => $row['cat_name'] ?? null,
            ], $rows);

            jsonResponse($result);
        } catch (Exception $e) {
            jsonResponse(['error' => $e->getMessage()], 500);
        }
    }
}

<?php

require_once __DIR__ . '/../services/Database.php';
require_once __DIR__ . '/../helpers.php';

class VocabController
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
     * GET /api/vocab
     */
    public function getAll(): void
    {
        optionalAuth();

        $categoryId = $_GET['categoryId'] ?? null;
        $niveauId = $_GET['niveauId'] ?? null;
        $typeId = $_GET['typeId'] ?? null;
        $lang = $this->getLang();
        $catCol = "cat_name_{$lang}";
        $typeCol = "vocab_type_{$lang}";

        $sql = "
            SELECT v.*,
                   t.vocab_type_id AS t_vocab_type_id, t.{$typeCol} AS t_vocab_type,
                   c.cat_id AS c_cat_id, c.{$catCol} AS c_cat_name,
                   n.niv_id AS n_niv_id, n.niv_niveau AS n_niv_niveau
            FROM tbl_vocab v
            LEFT JOIN tbl_vocab_type t ON v.vocab_type_id = t.vocab_type_id
            LEFT JOIN tbl_category c ON v.vocab_cat_id = c.cat_id
            LEFT JOIN tbl_niveau n ON v.vocab_niv_id = n.niv_id
        ";

        $conditions = [];
        $params = [];

        if ($categoryId !== null) {
            $conditions[] = 'v.vocab_cat_id = :categoryId';
            $params['categoryId'] = (int) $categoryId;
        }
        if ($niveauId !== null) {
            $conditions[] = 'v.vocab_niv_id = :niveauId';
            $params['niveauId'] = (int) $niveauId;
        }
        if ($typeId !== null) {
            $conditions[] = 'v.vocab_type_id = :typeId';
            $params['typeId'] = (int) $typeId;
        }

        if (!empty($conditions)) {
            $sql .= ' WHERE ' . implode(' AND ', $conditions);
        }

        $sql .= ' ORDER BY v.vocab_de';

        try {
            $stmt = $this->db->prepare($sql);
            $stmt->execute($params);
            $rows = $stmt->fetchAll();

            $result = array_map(function ($row) {
                $type = $row['t_vocab_type_id'] ? ['vocab_type_id' => $row['t_vocab_type_id'], 'vocab_type' => $row['t_vocab_type']] : null;
                $category = $row['c_cat_id'] ? ['cat_id' => $row['c_cat_id'], 'cat_name' => $row['c_cat_name']] : null;
                $niveau = $row['n_niv_id'] ? ['niv_id' => $row['n_niv_id'], 'niv_niveau' => $row['n_niv_niveau']] : null;
                return mapVocabDto($row, $type, $category, $niveau);
            }, $rows);

            jsonResponse($result);
        } catch (Exception $e) {
            jsonResponse(['error' => $e->getMessage()], 500);
        }
    }

    /**
     * GET /api/vocab/{id}
     */
    public function getById(int $id): void
    {
        optionalAuth();
        $lang = $this->getLang();
        $catCol = "cat_name_{$lang}";
        $typeCol = "vocab_type_{$lang}";

        $stmt = $this->db->prepare("
            SELECT v.*,
                   t.vocab_type_id AS t_vocab_type_id, t.{$typeCol} AS t_vocab_type,
                   c.cat_id AS c_cat_id, c.{$catCol} AS c_cat_name,
                   n.niv_id AS n_niv_id, n.niv_niveau AS n_niv_niveau
            FROM tbl_vocab v
            LEFT JOIN tbl_vocab_type t ON v.vocab_type_id = t.vocab_type_id
            LEFT JOIN tbl_category c ON v.vocab_cat_id = c.cat_id
            LEFT JOIN tbl_niveau n ON v.vocab_niv_id = n.niv_id
            WHERE v.vocab_id = :id
        ");
        $stmt->execute(['id' => $id]);
        $row = $stmt->fetch();

        if (!$row) {
            jsonResponse(['message' => 'Not found'], 404);
        }

        $type = $row['t_vocab_type_id'] ? ['vocab_type_id' => $row['t_vocab_type_id'], 'vocab_type' => $row['t_vocab_type']] : null;
        $category = $row['c_cat_id'] ? ['cat_id' => $row['c_cat_id'], 'cat_name' => $row['c_cat_name']] : null;
        $niveau = $row['n_niv_id'] ? ['niv_id' => $row['n_niv_id'], 'niv_niveau' => $row['n_niv_niveau']] : null;

        jsonResponse(mapVocabDto($row, $type, $category, $niveau));
    }

    /**
     * POST /api/vocab
     */
    public function create(): void
    {
        $payload = requireAuth();
        requireRoles($payload, ['student', 'teacher', 'admin']);

        $vocabDe = $_POST['vocab_de'] ?? '';
        $vocabEn = $_POST['vocab_en'] ?? '';
        $vocabIt = $_POST['vocab_it'] ?? '';
        $vocabDescDe = $_POST['vocab_desc_de'] ?? '';
        $vocabDescEn = $_POST['vocab_desc_en'] ?? '';
        $vocabDescIt = $_POST['vocab_desc_it'] ?? '';
        $vocabTypeId = (int) ($_POST['vocab_type_id'] ?? 0);
        $vocabCategorieId = (int) ($_POST['vocab_categorie_id'] ?? 0);
        $vocabNiveauId = (int) ($_POST['vocab_niveau_id'] ?? 0);

        $stmt = $this->db->prepare('
            INSERT INTO tbl_vocab (vocab_de, vocab_en, vocab_it, vocab_desc_de, vocab_desc_en, vocab_desc_it,
                                   vocab_type_id, vocab_cat_id, vocab_niv_id, vocab_img_path)
            VALUES (:de, :en, :it, :desc_de, :desc_en, :desc_it, :type_id, :cat_id, :niv_id, :img_path)
        ');
        $stmt->execute([
            'de' => $vocabDe,
            'en' => $vocabEn,
            'it' => $vocabIt,
            'desc_de' => $vocabDescDe,
            'desc_en' => $vocabDescEn,
            'desc_it' => $vocabDescIt,
            'type_id' => $vocabTypeId,
            'cat_id' => $vocabCategorieId,
            'niv_id' => $vocabNiveauId,
            'img_path' => '',
        ]);

        $vocabId = (int) $this->db->lastInsertId();

        // Handle image upload
        if (isset($_FILES['image']) && $_FILES['image']['error'] === UPLOAD_ERR_OK) {
            $imgPath = $this->saveImage($_FILES['image'], $vocabId);
            $updateStmt = $this->db->prepare('UPDATE tbl_vocab SET vocab_img_path = :path WHERE vocab_id = :id');
            $updateStmt->execute(['path' => $imgPath, 'id' => $vocabId]);
        }

        // Reload with relations
        $this->getById($vocabId);
    }

    /**
     * PUT /api/vocab/{id}
     */
    public function update(int $id): void
    {
        $payload = requireAuth();
        requireRoles($payload, ['teacher', 'admin']);

        // Check exists
        $checkStmt = $this->db->prepare('SELECT vocab_id FROM tbl_vocab WHERE vocab_id = :id');
        $checkStmt->execute(['id' => $id]);
        if (!$checkStmt->fetch()) {
            jsonResponse(['message' => 'Not found'], 404);
        }

        $vocabDe = $_POST['vocab_de'] ?? '';
        $vocabEn = $_POST['vocab_en'] ?? '';
        $vocabIt = $_POST['vocab_it'] ?? '';
        $vocabDescDe = $_POST['vocab_desc_de'] ?? '';
        $vocabDescEn = $_POST['vocab_desc_en'] ?? '';
        $vocabDescIt = $_POST['vocab_desc_it'] ?? '';
        $vocabTypeId = (int) ($_POST['vocab_type_id'] ?? 0);
        $vocabCategorieId = (int) ($_POST['vocab_categorie_id'] ?? 0);
        $vocabNiveauId = (int) ($_POST['vocab_niveau_id'] ?? 0);

        $sql = '
            UPDATE tbl_vocab SET
                vocab_de = :de, vocab_en = :en, vocab_it = :it,
                vocab_desc_de = :desc_de, vocab_desc_en = :desc_en, vocab_desc_it = :desc_it,
                vocab_type_id = :type_id, vocab_cat_id = :cat_id, vocab_niv_id = :niv_id
        ';
        $params = [
            'de' => $vocabDe,
            'en' => $vocabEn,
            'it' => $vocabIt,
            'desc_de' => $vocabDescDe,
            'desc_en' => $vocabDescEn,
            'desc_it' => $vocabDescIt,
            'type_id' => $vocabTypeId,
            'cat_id' => $vocabCategorieId,
            'niv_id' => $vocabNiveauId,
        ];

        // Handle image upload (delete old image first)
        if (isset($_FILES['image']) && $_FILES['image']['error'] === UPLOAD_ERR_OK) {
            $oldStmt = $this->db->prepare('SELECT vocab_img_path FROM tbl_vocab WHERE vocab_id = :id');
            $oldStmt->execute(['id' => $id]);
            $oldVocab = $oldStmt->fetch();
            if ($oldVocab) {
                $this->deleteImageFile($oldVocab['vocab_img_path'] ?? '');
            }
            $imgPath = $this->saveImage($_FILES['image'], $id);
            $sql .= ', vocab_img_path = :img_path';
            $params['img_path'] = $imgPath;
        }

        $sql .= ' WHERE vocab_id = :id';
        $params['id'] = $id;

        $stmt = $this->db->prepare($sql);
        $stmt->execute($params);

        // Return updated vocab
        $this->getById($id);
    }

    /**
     * DELETE /api/vocab/{id}
     */
    public function delete(int $id): void
    {
        $payload = requireAuth();
        requireRoles($payload, ['teacher', 'admin']);

        $stmt = $this->db->prepare('SELECT * FROM tbl_vocab WHERE vocab_id = :id');
        $stmt->execute(['id' => $id]);
        $vocab = $stmt->fetch();
        if (!$vocab) {
            jsonResponse(['message' => 'Not found'], 404);
        }

        // Delete image file if exists
        $this->deleteImageFile($vocab['vocab_img_path'] ?? '');

        $deleteStmt = $this->db->prepare('DELETE FROM tbl_vocab WHERE vocab_id = :id');
        $deleteStmt->execute(['id' => $id]);

        http_response_code(204);
        exit;
    }

    /**
     * POST /api/vocab/delete-multiple
     */
    public function deleteMultiple(): void
    {
        $payload = requireAuth();
        requireRoles($payload, ['teacher', 'admin']);

        $body = getJsonBody();
        $ids = $body['ids'] ?? [];

        if (empty($ids)) {
            jsonResponse(['error' => 'No IDs provided'], 400);
        }

        $placeholders = implode(',', array_fill(0, count($ids), '?'));
        $stmt = $this->db->prepare("SELECT * FROM tbl_vocab WHERE vocab_id IN ($placeholders)");
        $stmt->execute(array_values($ids));
        $found = $stmt->fetchAll();

        if (empty($found)) {
            jsonResponse(['error' => 'No vocabs found'], 404);
        }

        // Delete all image files
        foreach ($found as $vocab) {
            $this->deleteImageFile($vocab['vocab_img_path'] ?? '');
        }

        $deleteStmt = $this->db->prepare("DELETE FROM tbl_vocab WHERE vocab_id IN ($placeholders)");
        $deleteStmt->execute(array_values($ids));

        http_response_code(204);
        exit;
    }

    /**
     * Delete an image file from disk.
     */
    private function deleteImageFile(string $fileName): void
    {
        if (empty($fileName)) return;
        $docRoot = $_SERVER['DOCUMENT_ROOT'] ?: realpath(__DIR__ . '/../../');
        $path = $docRoot . '/uploads/img/' . basename($fileName);
        if (file_exists($path)) {
            unlink($path);
        }
    }

    /**
     * Save uploaded image, downscale to 300x300, and return filename.
     */
    private function saveImage(array $file, int $vocabId): string
    {
        // Save to /uploads/img/ (separate from assets/ so React builds don't delete uploads)
        $docRoot = $_SERVER['DOCUMENT_ROOT'] ?: realpath(__DIR__ . '/../../');
        $dir = $docRoot . '/uploads/img';
        if (!is_dir($dir)) {
            mkdir($dir, 0755, true);
        }

        $guid = bin2hex(random_bytes(16));
        $fileName = "{$vocabId}_{$guid}.jpg";
        $path = "$dir/$fileName";

        // Load the uploaded image
        $tmpPath = $file['tmp_name'];
        $imageInfo = getimagesize($tmpPath);

        if ($imageInfo === false) {
            // Not a valid image, just move it as-is
            move_uploaded_file($tmpPath, $path);
            return $fileName;
        }

        $mime = $imageInfo['mime'];
        $srcImage = match ($mime) {
            'image/jpeg' => imagecreatefromjpeg($tmpPath),
            'image/png'  => imagecreatefrompng($tmpPath),
            'image/gif'  => imagecreatefromgif($tmpPath),
            'image/webp' => imagecreatefromwebp($tmpPath),
            default      => null,
        };

        if ($srcImage === null) {
            move_uploaded_file($tmpPath, $path);
            return $fileName;
        }

        // Resize to 300x300 (maintain aspect ratio, fit inside)
        $srcWidth = imagesx($srcImage);
        $srcHeight = imagesy($srcImage);
        $maxSize = 300;

        $ratio = min($maxSize / $srcWidth, $maxSize / $srcHeight);
        $newWidth = (int) round($srcWidth * $ratio);
        $newHeight = (int) round($srcHeight * $ratio);

        $dstImage = imagecreatetruecolor($newWidth, $newHeight);

        // Preserve transparency for PNG
        imagealphablending($dstImage, false);
        imagesavealpha($dstImage, true);

        imagecopyresampled($dstImage, $srcImage, 0, 0, 0, 0, $newWidth, $newHeight, $srcWidth, $srcHeight);

        // Save as JPEG (quality 85 for good balance)
        imagejpeg($dstImage, $path, 85);

        imagedestroy($srcImage);
        imagedestroy($dstImage);

        return $fileName;
    }
}

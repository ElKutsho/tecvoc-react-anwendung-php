<?php

// Show errors for debugging (entfernen in Produktion!)
ini_set('display_errors', 1);
ini_set('display_startup_errors', 1);
error_reporting(E_ALL);

require_once __DIR__ . '/helpers.php';

// Handle CORS
handleCors();

// Parse the request URI
$requestUri = $_SERVER['REQUEST_URI'];
$basePath = '/api';

// Remove query string
$path = parse_url($requestUri, PHP_URL_PATH);

// Remove base path prefix if present
if (str_starts_with($path, $basePath)) {
    $path = substr($path, strlen($basePath));
}

// Trim slashes
$path = trim($path, '/');
$method = $_SERVER['REQUEST_METHOD'];

// Support _method override (PHP doesn't parse multipart/form-data for PUT)
if ($method === 'POST' && isset($_POST['_method'])) {
    $method = strtoupper($_POST['_method']);
}

// ──────────────────────────────────────────────
//  Routing
// ──────────────────────────────────────────────

// AUTH routes
if ($path === 'auth/login' && $method === 'POST') {
    require_once __DIR__ . '/controllers/AuthController.php';
    (new AuthController())->login();
}
elseif ($path === 'auth/change-password' && $method === 'POST') {
    require_once __DIR__ . '/controllers/AuthController.php';
    (new AuthController())->changePassword();
}

// VOCAB routes
elseif ($path === 'vocab' && $method === 'GET') {
    require_once __DIR__ . '/controllers/VocabController.php';
    (new VocabController())->getAll();
}
elseif (preg_match('#^vocab/(\d+)$#', $path, $m) && $method === 'GET') {
    require_once __DIR__ . '/controllers/VocabController.php';
    (new VocabController())->getById((int) $m[1]);
}
elseif ($path === 'vocab' && $method === 'POST') {
    require_once __DIR__ . '/controllers/VocabController.php';
    (new VocabController())->create();
}
elseif (preg_match('#^vocab/(\d+)$#', $path, $m) && $method === 'PUT') {
    require_once __DIR__ . '/controllers/VocabController.php';
    (new VocabController())->update((int) $m[1]);
}
elseif (preg_match('#^vocab/(\d+)$#', $path, $m) && $method === 'DELETE') {
    require_once __DIR__ . '/controllers/VocabController.php';
    (new VocabController())->delete((int) $m[1]);
}
elseif ($path === 'vocab/delete-multiple' && $method === 'POST') {
    require_once __DIR__ . '/controllers/VocabController.php';
    (new VocabController())->deleteMultiple();
}

// USERS routes
elseif ($path === 'users' && $method === 'GET') {
    require_once __DIR__ . '/controllers/UsersController.php';
    (new UsersController())->getAll();
}
elseif ($path === 'users' && $method === 'POST') {
    require_once __DIR__ . '/controllers/UsersController.php';
    (new UsersController())->create();
}
elseif (preg_match('#^users/(\d+)$#', $path, $m) && $method === 'PUT') {
    require_once __DIR__ . '/controllers/UsersController.php';
    (new UsersController())->update((int) $m[1]);
}
elseif (preg_match('#^users/(\d+)$#', $path, $m) && $method === 'DELETE') {
    require_once __DIR__ . '/controllers/UsersController.php';
    (new UsersController())->delete((int) $m[1]);
}
elseif ($path === 'users/delete-multiple' && $method === 'POST') {
    require_once __DIR__ . '/controllers/UsersController.php';
    (new UsersController())->deleteMultiple();
}

// LOOKUPS routes
elseif ($path === 'lookups/categories' && $method === 'GET') {
    require_once __DIR__ . '/controllers/LookupsController.php';
    (new LookupsController())->getCategories();
}
elseif ($path === 'lookups/types' && $method === 'GET') {
    require_once __DIR__ . '/controllers/LookupsController.php';
    (new LookupsController())->getTypes();
}
elseif ($path === 'lookups/niveaus' && $method === 'GET') {
    require_once __DIR__ . '/controllers/LookupsController.php';
    (new LookupsController())->getNiveaus();
}
elseif ($path === 'lookups/roles' && $method === 'GET') {
    require_once __DIR__ . '/controllers/LookupsController.php';
    (new LookupsController())->getRoles();
}
elseif ($path === 'lookups/user-categories' && $method === 'GET') {
    require_once __DIR__ . '/controllers/LookupsController.php';
    (new LookupsController())->getUserCategories();
}

// USER-CATEGORIES CRUD routes (admin)
elseif ($path === 'user-categories' && $method === 'GET') {
    require_once __DIR__ . '/controllers/UserCategoriesController.php';
    (new UserCategoriesController())->getAll();
}
elseif ($path === 'user-categories' && $method === 'POST') {
    require_once __DIR__ . '/controllers/UserCategoriesController.php';
    (new UserCategoriesController())->create();
}
elseif (preg_match('#^user-categories/(\d+)$#', $path, $m) && $method === 'PUT') {
    require_once __DIR__ . '/controllers/UserCategoriesController.php';
    (new UserCategoriesController())->update((int) $m[1]);
}
elseif (preg_match('#^user-categories/(\d+)$#', $path, $m) && $method === 'DELETE') {
    require_once __DIR__ . '/controllers/UserCategoriesController.php';
    (new UserCategoriesController())->delete((int) $m[1]);
}

// Static files: serve vocab images
elseif (preg_match('#^images/vocab/(.+)$#', $path, $m)) {
    $filePath = __DIR__ . '/images/vocab/' . basename($m[1]);
    if (file_exists($filePath)) {
        header('Content-Type: image/jpeg');
        readfile($filePath);
        exit;
    }
    jsonResponse(['message' => 'Image not found'], 404);
}

// 404 Not Found
else {
    jsonResponse(['message' => 'Not found'], 404);
}

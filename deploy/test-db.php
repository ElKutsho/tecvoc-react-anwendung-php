<?php
/**
 * DB-Verbindungstest — nach erfolgreichem Test wieder löschen!
 * Aufruf: https://tecvoc.tschuggmall.com/test-db.php
 */
header('Content-Type: text/plain; charset=utf-8');

$config = require __DIR__ . '/api/config.php';
$db = $config['db'];

echo "=== TecVoc DB-Verbindungstest ===\n\n";
echo "Host: {$db['host']}:{$db['port']}\n";
echo "Database: {$db['database']}\n\n";

try {
    $dsn = "mysql:host={$db['host']};port={$db['port']};dbname={$db['database']};charset={$db['charset']}";
    $pdo = new PDO($dsn, $db['username'], $db['password'], [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_TIMEOUT => 5,
    ]);
    echo "✅ Verbindung erfolgreich!\n";
    echo "Server-Version: " . $pdo->getAttribute(PDO::ATTR_SERVER_VERSION) . "\n";
} catch (PDOException $e) {
    echo "❌ Verbindung fehlgeschlagen!\n";
    echo "Fehler: " . $e->getMessage() . "\n";
}

<?php

return [
    'db' => [
        'host' => '10.10.100.122',
        'port' => '3306',
        'database' => 'db103308',
        'username' => 'wusr103308',
        'password' => 'Merihicik673',
        'charset' => 'utf8mb4',
    ],
    'jwt' => [
        'key' => 'TecVocSuperSecretKeyMindestens32Zeichen1234567890',
        'issuer' => 'TecVoc',
        'audience' => 'TecVoc',
        'expiry_hours' => 8,
    ],
    'cors' => [
        'origins' => ['http://localhost:5173', 'http://localhost:3000', '*'],
    ],
];

<?php
// Allow requests from your Next.js app
header("Access-Control-Allow-Origin: http://localhost:3000");

// Allow credentials so PHP sessions work
header("Access-Control-Allow-Credentials: true");

// Allow all methods your API needs
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");

// Allowed headers that browser may send
header("Access-Control-Allow-Headers: Content-Type, Authorization");

// Handle preflight OPTIONS requests quickly
if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
    http_response_code(200);
    exit;
}

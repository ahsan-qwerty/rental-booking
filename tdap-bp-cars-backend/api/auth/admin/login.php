<?php
require_once "../../../config/database.php";
require_once "../../cors.php";
session_start();

header("Content-Type: application/json");

$data = json_decode(file_get_contents("php://input"), true);

$email = trim($data['email'] ?? '');
$password = $data['password'] ?? '';

if (!$email || !$password) {
    http_response_code(400);
    echo json_encode(["error" => "Email & Password are required"]);
    exit;
}

// Find admin in database
$stmt = $pdo->prepare("SELECT id, full_name, email, password_hash, role FROM admins WHERE email = ?");
$stmt->execute([$email]);
$admin = $stmt->fetch();

if (!$admin || !password_verify($password, $admin['password_hash'])) {
    http_response_code(401);
    echo json_encode(["error" => "Invalid credentials"]);
    exit;
}

// Store session on server
$_SESSION['admin'] = [
    "id" => $admin['id'],
    "full_name" => $admin['full_name'],
    "email" => $admin['email'],
    "role" => $admin['role']
];

// Return success + basic admin info
echo json_encode([
    "message" => "Login successful",
    "admin" => $_SESSION['admin']
]);


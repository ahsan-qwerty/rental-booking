<?php
require_once "../../config/database.php";
require_once "../cors.php";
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

// find user in db
$stmt = $pdo->prepare("SELECT id, full_name, email, password_hash, organization, designation, contact_number, office_address FROM users WHERE email = ?");
$stmt->execute([$email]);
$user = $stmt->fetch();

if (!$user || !password_verify($password, $user['password_hash'])) {
    http_response_code(401);
    echo json_encode(["error" => "Invalid credentials"]);
    exit;
}

// store session on server
$_SESSION['user'] = [
    "id" => $user['id'],
    "full_name" => $user['full_name'],
    "email" => $user['email'],
    "organization" => $user['organization'],
    "designation" => $user['designation'],
    "contact_number" => $user['contact_number'],
    "office_address" => $user['office_address']
];

// return success + basic user info
echo json_encode([
    "message" => "Login successful",
    "user" => $_SESSION['user']
]);

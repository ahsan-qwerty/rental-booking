<?php
require_once "../../../config/database.php";
require_once "../../cors.php";

header("Content-Type: application/json");

// Get raw JSON input
$data = json_decode(file_get_contents("php://input"), true);

$email = trim($data['email'] ?? '');
$password = $data['password'] ?? '';
$role = trim($data['role'] ?? 'reviewer'); // Default to 'reviewer' if not provided

if (!$email || !$password) {
    http_response_code(400);
    echo json_encode(["error" => "Email and password are required"]);
    exit;
}

// Hash the password
$password_hash = password_hash($password, PASSWORD_DEFAULT);

// Insert into database
try {
    $stmt = $pdo->prepare(
        "INSERT INTO admins (email, password_hash, role) VALUES (?, ?, ?)"
    );
    $stmt->execute([$email, $password_hash, $role]);

    // Fetch the created admin (without password_hash)
    $adminId = $pdo->lastInsertId();
    $stmt = $pdo->prepare("SELECT id, email, role FROM admins WHERE id = ?");
    $stmt->execute([$adminId]);
    $admin = $stmt->fetch(PDO::FETCH_ASSOC);

    http_response_code(201);
    echo json_encode([
        "message" => "Admin registered successfully",
        "admin" => $admin
    ]);
} catch (PDOException $e) {
    // Check if it's a duplicate email error
    if ($e->getCode() == 23000 || strpos($e->getMessage(), 'Duplicate') !== false) {
        http_response_code(409);
        echo json_encode(["error" => "Email already registered"]);
    } else {
        http_response_code(500);
        echo json_encode(["error" => "Failed to create admin: " . $e->getMessage()]);
    }
}


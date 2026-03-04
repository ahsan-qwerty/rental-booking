<?php
require_once "../../config/database.php";
require_once "../cors.php";
session_start();



header("Content-Type: application/json");

// Get raw JSON input
$data = json_decode(file_get_contents("php://input"), true);

$organization = trim($data['organization'] ?? '');
$full_name = trim($data['full_name'] ?? '');
$designation = trim($data['designation'] ?? '');
$contact_number = trim($data['contact_number'] ?? '');
$office_address = trim($data['office_address'] ?? '');
$email = trim($data['email'] ?? '');
$password = $data['password'] ?? '';

if (!$organization || !$full_name || !$designation || !$contact_number || !$office_address || !$email || !$password) {
    http_response_code(400);
    echo json_encode(["error" => "All fields are required"]);
    exit;
}

$password_hash = password_hash($password, PASSWORD_DEFAULT);

// Insert into database
try {
    $stmt = $pdo->prepare(
        "INSERT INTO users (organization, full_name, designation, contact_number, office_address, email, password_hash) VALUES (?, ?, ?, ?, ?, ?, ?)"
    );
    $stmt->execute([$organization, $full_name, $designation, $contact_number, $office_address, $email, $password_hash]);

    echo json_encode(["message" => "User registered successfully"]);
} catch (PDOException $e) {
    // email already exists
    http_response_code(409);
    echo json_encode(["error" => "Email already registered"]);
}

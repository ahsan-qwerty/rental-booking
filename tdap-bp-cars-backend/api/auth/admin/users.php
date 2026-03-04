<?php
require_once "../cors.php";
require_once "../../config/database.php";
require_once "../../middleware/adminAuth.php";

header("Content-Type: application/json");

// Authenticate admin (will exit if not authenticated)
$admin = adminAuth();

try {
    // Fetch all users (exclude password_hash for security)
    $stmt = $pdo->prepare("
        SELECT id, full_name, email, organization, designation, contact_number, office_address
        FROM users
        ORDER BY id ASC
    ");
    $stmt->execute();
    
    $users = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    echo json_encode($users);
    
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(["error" => $e->getMessage()]);
}


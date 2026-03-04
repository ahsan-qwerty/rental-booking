<?php
require_once "../../cors.php";
require_once "../../../config/database.php";
require_once "../../../middleware/adminAuth.php";

header("Content-Type: application/json");

// Authenticate admin (will exit if not authenticated)
$admin = adminAuth();

$vehicle_id = $_GET['id'] ?? null;

if (!$vehicle_id) {
    http_response_code(400);
    echo json_encode(["error" => "Vehicle ID is required"]);
    exit;
}

// Fetch vehicle by ID
$stmt = $pdo->prepare("SELECT * FROM vehicles WHERE id = ?");
$stmt->execute([$vehicle_id]);
$vehicle = $stmt->fetch(PDO::FETCH_ASSOC);

if (!$vehicle) {
    http_response_code(404);
    echo json_encode(["error" => "Vehicle not found"]);
    exit;
}

echo json_encode($vehicle);


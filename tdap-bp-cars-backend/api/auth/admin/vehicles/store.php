<?php
require_once "../../cors.php";
require_once "../../../config/database.php";
require_once "../../../middleware/adminAuth.php";

header("Content-Type: application/json");

// Authenticate admin (will exit if not authenticated)
$admin = adminAuth();

$data = json_decode(file_get_contents("php://input"), true);

if (!$data) {
    http_response_code(400);
    echo json_encode(["error" => "Invalid JSON payload"]);
    exit;
}

// Map request body fields to database columns
// title -> name, rent_per_day -> daily_rent
$name = trim($data['title'] ?? '');
$daily_rent = $data['rent_per_day'] ?? null;
$description = $data['description'] ?? null;
$image_url = $data['image_url'] ?? null;

// Validate required fields
if (empty($name) || $daily_rent === null) {
    http_response_code(400);
    echo json_encode(["error" => "Title and rent_per_day are required"]);
    exit;
}

try {
    // Insert vehicle into database
    // Note: Adjust columns based on your actual schema if description/image_url don't exist
    $stmt = $pdo->prepare("
        INSERT INTO vehicles (name, daily_rent, description, image_url, status, unavailable_dates, created_at)
        VALUES (:name, :daily_rent, :description, :image_url, 'active', '[]', NOW())
    ");
    
    $stmt->execute([
        ':name' => $name,
        ':daily_rent' => $daily_rent,
        ':description' => $description,
        ':image_url' => $image_url
    ]);
    
    $vehicleId = $pdo->lastInsertId();
    
    // Fetch the created vehicle
    $stmt = $pdo->prepare("SELECT * FROM vehicles WHERE id = ?");
    $stmt->execute([$vehicleId]);
    $vehicle = $stmt->fetch(PDO::FETCH_ASSOC);
    
    echo json_encode($vehicle);
    
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["error" => "Failed to create vehicle: " . $e->getMessage()]);
}


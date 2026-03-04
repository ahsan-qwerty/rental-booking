<?php
require_once "../../../cors.php";
require_once "../../../../config/database.php";
require_once "../../../../middleware/adminAuth.php";

header("Content-Type: application/json");

// Authenticate admin (will exit if not authenticated)
$admin = adminAuth();

$booking_id = $_GET['id'] ?? null;

if (!$booking_id) {
    http_response_code(400);
    echo json_encode(["error" => "Booking ID is required"]);
    exit;
}

$data = json_decode(file_get_contents("php://input"), true);

if (!$data || !isset($data['status'])) {
    http_response_code(400);
    echo json_encode(["error" => "Status is required in request body"]);
    exit;
}

$status = trim($data['status']);

// Validate status value
$allowedStatuses = ['reviewed', 'approved', 'rejected', 'admin_reviewed'];
if (!in_array(strtolower($status), $allowedStatuses)) {
    http_response_code(400);
    echo json_encode(["error" => "Invalid status. Must be one of: " . implode(', ', $allowedStatuses)]);
    exit;
}

try {
    // Check if booking exists
    $checkStmt = $pdo->prepare("SELECT id FROM booking WHERE id = ? LIMIT 1");
    $checkStmt->execute([$booking_id]);
    $bookingExists = $checkStmt->fetch(PDO::FETCH_ASSOC);
    
    if (!$bookingExists) {
        http_response_code(404);
        echo json_encode(["error" => "Booking not found"]);
        exit;
    }
    
    // Update booking status
    $stmt = $pdo->prepare("
        UPDATE booking
        SET status = ?
        WHERE id = ?
    ");
    $stmt->execute([$status, $booking_id]);
    
    // Fetch updated booking
    $stmt = $pdo->prepare("
        SELECT id, user_id, purpose, total_cost, status, created_at
        FROM booking
        WHERE id = ?
        LIMIT 1
    ");
    $stmt->execute([$booking_id]);
    $booking = $stmt->fetch(PDO::FETCH_ASSOC);
    
    echo json_encode($booking);
    
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(["error" => $e->getMessage()]);
}


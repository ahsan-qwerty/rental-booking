<?php
require_once "../../cors.php";
require_once "../../../config/database.php";
require_once "../../../middleware/adminAuth.php";

header("Content-Type: application/json");

// Authenticate admin (will exit if not authenticated)
$admin = adminAuth();

try {
    // Fetch all bookings ordered by created_at DESC
    $stmt = $pdo->prepare("
        SELECT id, user_id, purpose, total_cost, status, created_at
        FROM booking
        ORDER BY created_at DESC
    ");
    $stmt->execute();
    $bookings = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    // For each booking, fetch user and vehicles
    foreach ($bookings as &$booking) {
        // Fetch user information (exclude password_hash)
        $userStmt = $pdo->prepare("
            SELECT id, full_name, email, organization, designation, contact_number, office_address
            FROM users
            WHERE id = ?
        ");
        $userStmt->execute([$booking['user_id']]);
        $user = $userStmt->fetch(PDO::FETCH_ASSOC);
        $booking['users'] = $user ?: null;
        
        // Fetch vehicles for this booking
        $vehicleStmt = $pdo->prepare("
            SELECT 
                bv.id,
                bv.vehicle_id,
                bv.daily_rent,
                bv.booked_days,
                bv.total_days,
                bv.total_price,
                v.name,
                v.type,
                v.daily_rent AS vehicle_daily_rent,
                v.late_charges,
                v.status AS vehicle_status,
                v.unavailable_dates
            FROM booking_vehicles bv
            INNER JOIN vehicles v ON v.id = bv.vehicle_id
            WHERE bv.booking_id = ?
        ");
        $vehicleStmt->execute([$booking['id']]);
        $vehicles = $vehicleStmt->fetchAll(PDO::FETCH_ASSOC);
        
        // Decode booked_days JSON for each vehicle
        foreach ($vehicles as &$vehicle) {
            if (isset($vehicle['booked_days'])) {
                $vehicle['booked_days'] = json_decode($vehicle['booked_days'], true);
            }
            if (isset($vehicle['unavailable_dates'])) {
                $vehicle['unavailable_dates'] = json_decode($vehicle['unavailable_dates'], true);
            }
        }
        
        $booking['vehicles'] = $vehicles;
    }
    
    echo json_encode($bookings);
    
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(["error" => $e->getMessage()]);
}


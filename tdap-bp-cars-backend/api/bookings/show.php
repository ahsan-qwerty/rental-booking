<?php
require_once "../cors.php";
require_once "../../config/database.php";

header("Content-Type: application/json");

$booking_id = $_GET['id'] ?? null;

if (!$booking_id) {
  echo json_encode(["error" => "booking id is required"]);
  exit;
}

try {
  // Fetch main booking
  $stmt = $pdo->prepare("
    SELECT id, user_id, purpose, total_cost, status, created_at
    FROM booking
    WHERE id = :id
    LIMIT 1
  ");
  $stmt->execute([":id" => $booking_id]);
  $booking = $stmt->fetch(PDO::FETCH_ASSOC);

  if (!$booking) {
    echo json_encode(["error" => "Booking not found"]);
    exit;
  }

  // Fetch vehicles for this booking
  $stmt2 = $pdo->prepare("
    SELECT 
      bv.id,
      bv.vehicle_id,
      v.name AS vehicle_name,
      bv.daily_rent,
      bv.booked_days,
      bv.total_days,
      bv.total_price
    FROM booking_vehicles bv
    INNER JOIN vehicles v ON v.id = bv.vehicle_id
    WHERE bv.booking_id = :booking_id
  ");

  $stmt2->execute([":booking_id" => $booking_id]);
  $vehicles = $stmt2->fetchAll(PDO::FETCH_ASSOC);

  // Decode booked_days JSON
  foreach ($vehicles as &$v) {
    $v["booked_days"] = json_decode($v["booked_days"], true);
  }

  echo json_encode([
    "booking" => $booking,
    "vehicles" => $vehicles
  ]);

} catch (Exception $e) {
  echo json_encode(["error" => $e->getMessage()]);
}

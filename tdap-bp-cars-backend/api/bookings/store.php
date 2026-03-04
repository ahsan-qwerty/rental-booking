<?php
require_once "../cors.php";
require_once "../../config/database.php";

header("Content-Type: application/json");

$data = json_decode(file_get_contents("php://input"), true);

if (!$data) {
  echo json_encode(["error" => "Invalid JSON payload"]);
  exit;
}

// Validate
if (empty($data['purpose']) || empty($data['vehicles'])) {
  echo json_encode(["error" => "Purpose and vehicles are required"]);
  exit;
}

$pdo->beginTransaction();

try {
  // Store application
  $stmt = $pdo->prepare("
    INSERT INTO booking (user_id, purpose, total_cost, status, created_at)
    VALUES (:user_id, :purpose, :total_cost, :status, NOW())
  ");

  $stmt->execute([
    ":user_id"        => $data["user_id"],   // pass from frontend auth context
    ":purpose"        => $data["purpose"],
    ":total_cost"     => $data["totalCost"],
    ":status"         => "PENDING"
  ]);

  $appId = $pdo->lastInsertId();

  // Store vehicles
  $stmtVehicle = $pdo->prepare("
    INSERT INTO booking_vehicles
    (booking_id, vehicle_id, daily_rent,
     booked_days, total_days, total_price)
    VALUES
    (:booking_id, :vehicle_id, :daily_rent,
     :booked_days, :total_days, :total_price)
  ");

  // Prepare statement to update vehicle unavailable_dates
  $stmtUpdateVehicle = $pdo->prepare("
    UPDATE vehicles 
    SET unavailable_dates = :unavailable_dates 
    WHERE id = :vehicle_id
  ");

  foreach ($data["vehicles"] as $v) {
    if (empty($v["vehicle_id"]) || empty($v["booked_days"])) continue;

    // Ensure vehicle exists and get current unavailable_dates
    $checkVehicle = $pdo->prepare("SELECT id, daily_rent, unavailable_dates FROM vehicles WHERE id = :id LIMIT 1");
    $checkVehicle->execute([":id" => $v["vehicle_id"]]);
    $vehicleDb = $checkVehicle->fetch(PDO::FETCH_ASSOC);

    if (!$vehicleDb) {
        throw new Exception("Vehicle ID {$v['vehicle_id']} does not exist");
    }

    $days = count($v["booked_days"]);
    if ($days === 0) continue;

    $dailyRent = $v["estimatedCost"] / $days;

    // Insert booking vehicle record
    $stmtVehicle->execute([
      ":booking_id"   => $appId,
      ":vehicle_id"   => $v["vehicle_id"],
      ":daily_rent"   => $dailyRent,
      ":booked_days"  => json_encode($v["booked_days"]),
      ":total_days"   => $days,
      ":total_price"  => $v["estimatedCost"]
    ]);

    // Update vehicle unavailable_dates
    // Get current unavailable dates
    $currentUnavailable = $vehicleDb["unavailable_dates"] 
      ? json_decode($vehicleDb["unavailable_dates"], true) 
      : [];
    
    // Merge new booked days with existing unavailable dates (avoid duplicates)
    $newUnavailable = array_unique(array_merge($currentUnavailable, $v["booked_days"]));
    sort($newUnavailable); // Sort dates for consistency

    // Update vehicle with merged unavailable dates
    $stmtUpdateVehicle->execute([
      ":vehicle_id" => $v["vehicle_id"],
      ":unavailable_dates" => json_encode(array_values($newUnavailable))
    ]);
  }



  $pdo->commit();
  echo json_encode(["success" => true, "booking_id" => $appId]);

} catch (Exception $e) {
  $pdo->rollBack();
  echo json_encode(["error" => $e->getMessage()]);
}

<?php
require_once "../cors.php";
require_once "../../config/database.php";
header("Content-Type: application/json");

$data = json_decode(file_get_contents("php://input"), true);
$vehicle_id = $data["vehicle_id"] ?? null;

if (!$vehicle_id) {
  echo json_encode(["error" => "vehicle_id required"]);
  exit;
}

$stmt = $pdo->prepare("
  SELECT start_date, end_date 
  FROM reservations 
  WHERE vehicle_id = ? 
");
$stmt->execute([$vehicle_id]);
$rows = $stmt->fetchAll(PDO::FETCH_ASSOC);

$unavailable = [];

foreach ($rows as $row) {
  $start = new DateTime($row['start_date']);
  $end = new DateTime($row['end_date']);

  while ($start <= $end) {
    $unavailable[] = $start->format('Y-m-d');
    $start->modify('+1 day');
  }
}

echo json_encode(["unavailable" => $unavailable]);

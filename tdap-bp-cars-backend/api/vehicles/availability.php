<?php
require_once "../cors.php";
header("Content-Type: application/json");
require_once "../../config/database.php";

$data = json_decode(file_get_contents("php://input"), true);

if (!isset($data["vehicle_id"], $data["start"], $data["end"])) {
  echo json_encode(["error" => "Missing fields"]);
  exit;
}

$vehicle_id = $data["vehicle_id"];
$start = new DateTime($data["start"]);
$end = new DateTime($data["end"]);
$end->modify("+1 day"); // include last date

$stmt = $pdo->prepare("SELECT name, daily_rent, late_charges, unavailable_dates FROM vehicles WHERE id=? AND status='active'");
$stmt->execute([$vehicle_id]);
$v = $stmt->fetch(PDO::FETCH_ASSOC);

if (!$v) {
  echo json_encode(["error" => "Vehicle not found"]);
  exit;
}

$unavailable = $v["unavailable_dates"] ? json_decode($v["unavailable_dates"], true) : [];
$dailyRate = (int)$v["daily_rent"];
$late_charges = (int)$v["late_charges"];
$current = clone $start;
$summary = [];
$availableDays = 0;
$totalCost = 0;

while ($current < $end) {
  $dateStr = $current->format("Y-m-d");

  $isAvailable = !in_array($dateStr, $unavailable);

  $summary[] = [
    "date" => $dateStr,
    "available" => $isAvailable,
    "cost" => $isAvailable ? $dailyRate : 0
  ];

  if ($isAvailable) {
    $availableDays++;
    $totalCost += $dailyRate;
  }

  $current->modify("+1 day");
}

echo json_encode([
  "vehicle" => $v["name"],
  "daily_rent" => $dailyRate,
  "late_charges" => $late_charges,
  "days" => $summary,
  "total_available_days" => $availableDays,
  "total_cost" => $totalCost,
  "unavailable_dates" => $unavailable, // <-- add this line
]);

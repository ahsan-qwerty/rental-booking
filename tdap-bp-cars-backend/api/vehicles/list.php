<?php
require_once "../cors.php";
header("Content-Type: application/json");
require_once "../../config/database.php";

$stmt = $pdo->prepare("SELECT id, name, type, daily_rent, late_charges, unavailable_dates, status FROM vehicles WHERE status='active'");
$stmt->execute();

$vehicles = $stmt->fetchAll(PDO::FETCH_ASSOC);

echo json_encode([
  "vehicles" => $vehicles
]);

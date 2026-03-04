<?php
require_once "../cors.php";
require_once "../../config/database.php";

header("Content-Type: application/json");

// Validate user_id
if (!isset($_GET["user_id"])) {
  echo json_encode(["error" => "user_id is required"]);
  exit;
}

$user_id = intval($_GET["user_id"]);

$stmt = $pdo->prepare("
  SELECT id, user_id, purpose, status, total_cost, created_at
  FROM booking
  WHERE user_id = ?
  ORDER BY created_at DESC
");
$stmt->execute([$user_id]);
$booking = $stmt->fetchAll(PDO::FETCH_ASSOC);

echo json_encode(["booking" => $booking]);

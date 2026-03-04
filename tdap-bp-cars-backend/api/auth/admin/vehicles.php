<?php
require_once "../cors.php";
require_once "../../config/database.php";
require_once "../../middleware/adminAuth.php";

header("Content-Type: application/json");

// Authenticate admin (will exit if not authenticated)
$admin = adminAuth();

// Fetch all vehicles (admin can see all, including inactive)
$stmt = $pdo->prepare("SELECT * FROM vehicles");
$stmt->execute();

$vehicles = $stmt->fetchAll(PDO::FETCH_ASSOC);

echo json_encode($vehicles);


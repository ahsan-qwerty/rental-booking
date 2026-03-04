<?php
require_once "../cors.php";
session_start();

header('Content-Type: application/json');

// if not logged in yet
if (!isset($_SESSION['user'])) {
  echo json_encode([
    "loggedIn" => false,
    "user" => null
  ]);
  exit;
}

// if logged in, return user
echo json_encode([
  "loggedIn" => true,
  "user" => [
    "id" => $_SESSION['user']['id'],
    "full_name" => $_SESSION['user']['full_name'],
    "email" => $_SESSION['user']['email'],
    "organization" => $_SESSION['user']['organization'],
    "designation" => $_SESSION['user']['designation'],
    "contact_number" => $_SESSION['user']['contact_number'],
    "office_address" => $_SESSION['user']['office_address']
  ]
]);

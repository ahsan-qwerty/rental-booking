<?php
require_once "../../cors.php";
session_start();

header('Content-Type: application/json');

// if not logged in yet
if (!isset($_SESSION['admin'])) {
  echo json_encode([
    "loggedIn" => false,
    "admin" => null
  ]);
  exit;
}

// if logged in, return admin
echo json_encode([
  "loggedIn" => true,
  "admin" => [
    "id" => $_SESSION['admin']['id'],
    "full_name" => $_SESSION['admin']['full_name'],
    "email" => $_SESSION['admin']['email'],
    "role" => $_SESSION['admin']['role']
  ]
]);


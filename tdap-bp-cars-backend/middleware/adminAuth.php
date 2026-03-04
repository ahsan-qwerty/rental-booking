<?php
/**
 * Admin Authentication Middleware
 * Verifies admin session
 * Usage: require_once "../middleware/adminAuth.php"; $admin = adminAuth();
 * 
 * @return array Admin data from session (id, email, role)
 */
function adminAuth() {
    header("Content-Type: application/json");
    
    // Start session if not already started
    if (session_status() === PHP_SESSION_NONE) {
        session_start();
    }
    
    // Check if admin is logged in
    if (!isset($_SESSION['admin'])) {
        http_response_code(401);
        echo json_encode(["error" => "Unauthorized. Please login as admin."]);
        exit;
    }
    
    // Check role: allow reviewer or approver
    $role = strtolower($_SESSION['admin']['role'] ?? '');
    if ($role !== 'reviewer' && $role !== 'admin' && $role !== 'superadmin') {
        http_response_code(403);
        echo json_encode(["error" => "Access denied. Reviewer or Approver role required."]);
        exit;
    }
    
    // Return admin data from session
    return $_SESSION['admin'];
}


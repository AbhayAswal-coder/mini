<?php
require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed']);
    exit;
}

$data = json_decode(file_get_contents('php://input'), true);

if (!$data || !isset($data['student_name']) || !isset($data['request_type']) || !isset($data['description'])) {
    http_response_code(400);
    echo json_encode(['error' => 'Student name, request type, and description are required']);
    exit;
}

$student_name = trim($data['student_name']);
$request_type = trim($data['request_type']);
$description = trim($data['description']);

if (empty($student_name) || empty($request_type) || empty($description)) {
    http_response_code(400);
    echo json_encode(['error' => 'All fields are required and cannot be empty']);
    exit;
}

try {
    $stmt = $pdo->prepare("INSERT INTO service_requests (student_name, request_type, description) VALUES (?, ?, ?)");
    $stmt->execute([$student_name, $request_type, $description]);

    echo json_encode([
        'success' => true,
        'message' => 'Service request submitted successfully',
        'request_id' => $pdo->lastInsertId()
    ]);

} catch(PDOException $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Database error: ' . $e->getMessage()]);
}
?>
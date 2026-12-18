<?php
require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed']);
    exit;
}

$data = json_decode(file_get_contents('php://input'), true);

if (!$data || !isset($data['event_id']) || !isset($data['student_name'])) {
    http_response_code(400);
    echo json_encode(['error' => 'Event ID and student name are required']);
    exit;
}

$event_id = $data['event_id'];
$student_name = trim($data['student_name']);

if (empty($student_name)) {
    http_response_code(400);
    echo json_encode(['error' => 'Student name cannot be empty']);
    exit;
}

try {
    // Check if event exists
    $stmt = $pdo->prepare("SELECT * FROM events WHERE id = ?");
    $stmt->execute([$event_id]);
    $event = $stmt->fetch();

    if (!$event) {
        http_response_code(404);
        echo json_encode(['error' => 'Event not found']);
        exit;
    }

    // Check if student is already enrolled
    $stmt = $pdo->prepare("SELECT * FROM enrollments WHERE event_id = ? AND student_name = ?");
    $stmt->execute([$event_id, $student_name]);
    if ($stmt->fetch()) {
        http_response_code(409);
        echo json_encode(['error' => 'Student already enrolled in this event']);
        exit;
    }

    // Enroll student
    $stmt = $pdo->prepare("INSERT INTO enrollments (event_id, student_name) VALUES (?, ?)");
    $stmt->execute([$event_id, $student_name]);

    echo json_encode([
        'success' => true,
        'message' => 'Successfully enrolled in event',
        'event_name' => $event['name'],
        'faculty' => $event['faculty']
    ]);

} catch(PDOException $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Database error: ' . $e->getMessage()]);
}
?>
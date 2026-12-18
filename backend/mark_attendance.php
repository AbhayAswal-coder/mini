<?php
require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed']);
    exit;
}

$data = json_decode(file_get_contents('php://input'), true);
if (!$data || !isset($data['event_id']) || !isset($data['student_name']) || !isset($data['status'])) {
    http_response_code(400);
    echo json_encode(['error' => 'Missing attendance data']);
    exit;
}

$event_id = (int) $data['event_id'];
$student_name = trim($data['student_name']);
$status = trim($data['status']);

if ($event_id <= 0 || $student_name === '' || !in_array($status, ['present', 'absent'], true)) {
    http_response_code(400);
    echo json_encode(['error' => 'Invalid attendance values']);
    exit;
}

try {
    $stmt = $pdo->prepare("SELECT id FROM attendance WHERE event_id = ? AND student_name = ?");
    $stmt->execute([$event_id, $student_name]);
    $existing = $stmt->fetch(PDO::FETCH_ASSOC);

    if ($existing) {
        $stmt = $pdo->prepare("UPDATE attendance SET status = ?, marked_at = CURRENT_TIMESTAMP WHERE id = ?");
        $stmt->execute([$status, $existing['id']]);
    } else {
        $stmt = $pdo->prepare("INSERT INTO attendance (event_id, student_name, status) VALUES (?, ?, ?)");
        $stmt->execute([$event_id, $student_name, $status]);
    }

    echo json_encode(['success' => true, 'event_id' => $event_id, 'student_name' => $student_name, 'status' => $status]);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Database error: ' . $e->getMessage()]);
}

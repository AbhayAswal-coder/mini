<?php
require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed']);
    exit;
}

try {
    $stmt = $pdo->query("
        SELECT e.id, e.name as event_name, e.date, e.time, e.faculty,
               en.student_name, en.enrolled_at,
               a.status AS attendance_status, a.marked_at
        FROM events e
        LEFT JOIN enrollments en ON e.id = en.event_id
        LEFT JOIN attendance a ON e.id = a.event_id AND en.student_name = a.student_name
        ORDER BY e.date ASC, e.time ASC, en.enrolled_at ASC
    ");
    $enrollments = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode(['success' => true, 'enrollments' => $enrollments]);

} catch(PDOException $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Database error: ' . $e->getMessage()]);
}
?>
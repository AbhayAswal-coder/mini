<?php
require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed']);
    exit;
}

$data = json_decode(file_get_contents('php://input'), true);

if (!$data) {
    http_response_code(400);
    echo json_encode(['error' => 'Invalid JSON data']);
    exit;
}

// Validate required fields
$required_fields = ['name', 'date', 'time', 'faculty', 'contact', 'venue', 'refreshment'];
foreach ($required_fields as $field) {
    if (empty($data[$field])) {
        http_response_code(400);
        echo json_encode(['error' => ucfirst($field) . ' is required']);
        exit;
    }
}

try {
    $stmt = $pdo->prepare("INSERT INTO events (name, date, time, faculty, contact, venue, description, refreshment, late) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)");
    $stmt->execute([
        $data['name'],
        $data['date'],
        $data['time'],
        $data['faculty'],
        $data['contact'],
        $data['venue'],
        $data['description'] ?? '',
        $data['refreshment'],
        $data['late'] ? 1 : 0
    ]);

    $event_id = $pdo->lastInsertId();

    echo json_encode([
        'success' => true,
        'message' => 'Event created successfully',
        'event_id' => $event_id
    ]);

} catch(PDOException $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Database error: ' . $e->getMessage()]);
}
?>
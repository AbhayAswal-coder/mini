<?php
require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed']);
    exit;
}

try {
    $stmt = $pdo->query("SELECT * FROM events ORDER BY date ASC, time ASC");
    $events = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // Get enrollment counts for each event
    foreach ($events as &$event) {
        $stmt = $pdo->prepare("SELECT COUNT(*) as count FROM enrollments WHERE event_id = ?");
        $stmt->execute([$event['id']]);
        $event['enrolled_count'] = $stmt->fetch()['count'];
    }

    echo json_encode(['success' => true, 'events' => $events]);

} catch(PDOException $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Database error: ' . $e->getMessage()]);
}
?>
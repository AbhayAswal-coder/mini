<?php
require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed']);
    exit;
}

$data = json_decode(file_get_contents('php://input'), true);

if (!$data || !isset($data['donor_name']) || !isset($data['amount'])) {
    http_response_code(400);
    echo json_encode(['error' => 'Donor name and amount are required']);
    exit;
}

$donor_name = trim($data['donor_name']);
$amount = floatval($data['amount']);
$event_name = $data['event_name'] ?? '';
$message = $data['message'] ?? '';

if (empty($donor_name) || $amount <= 0) {
    http_response_code(400);
    echo json_encode(['error' => 'Valid donor name and positive amount are required']);
    exit;
}

try {
    $stmt = $pdo->prepare("INSERT INTO donations (donor_name, amount, event_name) VALUES (?, ?, ?)");
    $stmt->execute([$donor_name, $amount, $event_name]);

    echo json_encode([
        'success' => true,
        'message' => 'Donation recorded successfully',
        'donation_id' => $pdo->lastInsertId()
    ]);

} catch(PDOException $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Database error: ' . $e->getMessage()]);
}
?>
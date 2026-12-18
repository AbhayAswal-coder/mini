<?php
require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed']);
    exit;
}

try {
    $stmt = $pdo->query("SELECT * FROM donations ORDER BY donated_at DESC");
    $donations = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // Calculate totals
    $totalAmount = array_sum(array_column($donations, 'amount'));
    $totalDonors = count($donations);
    $avgDonation = $totalDonors > 0 ? $totalAmount / $totalDonors : 0;

    echo json_encode([
        'success' => true,
        'donations' => $donations,
        'stats' => [
            'total_amount' => $totalAmount,
            'total_donors' => $totalDonors,
            'avg_donation' => round($avgDonation, 2)
        ]
    ]);

} catch(PDOException $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Database error: ' . $e->getMessage()]);
}
?>
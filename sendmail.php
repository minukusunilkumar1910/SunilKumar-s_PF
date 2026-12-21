<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=UTF-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode([
        'ok' => false,
        'error' => 'Method not allowed. Please submit the form using POST.'
    ]);
    exit;
}

$name    = trim((string)($_POST['name'] ?? ''));
$email   = trim((string)($_POST['email'] ?? ''));
$subject = trim((string)($_POST['subject'] ?? ''));
$message = trim((string)($_POST['message'] ?? ''));

// Basic required field validation
if ($name === '' || $email === '' || $subject === '' || $message === '') {
    http_response_code(400);
    echo json_encode([
        'ok' => false,
        'error' => 'Please complete all required fields.'
    ]);
    exit;
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(400);
    echo json_encode([
        'ok' => false,
        'error' => 'Please provide a valid email address.'
    ]);
    exit;
}

if (mb_strlen($name) > 120 || mb_strlen($subject) > 160 || mb_strlen($message) > 5000) {
    http_response_code(400);
    echo json_encode([
        'ok' => false,
        'error' => 'One or more fields exceed the allowed length.'
    ]);
    exit;
}

// Guard against header injection across all header-bound fields
$hasHeaderInjection = static function (string $value): bool {
    return preg_match('/[\r\n]|(content-type|bcc:|cc:|to:)/i', $value) === 1;
};

if ($hasHeaderInjection($name) || $hasHeaderInjection($email) || $hasHeaderInjection($subject)) {
    http_response_code(400);
    echo json_encode([
        'ok' => false,
        'error' => 'Invalid input detected.'
    ]);
    exit;
}

$safeName    = htmlspecialchars($name, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
$safeEmail   = htmlspecialchars($email, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
$safeSubject = htmlspecialchars($subject, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
$safeMessage = nl2br(htmlspecialchars($message, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8'));

$to          = 'minukusunil425@gmail.com';
$mailSubject = 'Portfolio Contact: ' . $subject;

$body = <<<HTML
<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"><title>{$safeSubject}</title></head>
<body style="font-family: Arial, sans-serif; color: #111; line-height: 1.6;">
    <h2>New Portfolio Message</h2>
    <p><strong>Name:</strong> {$safeName}</p>
    <p><strong>Email:</strong> <a href="mailto:{$safeEmail}">{$safeEmail}</a></p>
    <p><strong>Subject:</strong> {$safeSubject}</p>
    <hr>
    <p><strong>Message:</strong></p>
    <p>{$safeMessage}</p>
</body>
</html>
HTML;

$headers = [
    'MIME-Version: 1.0',
    'Content-Type: text/html; charset=UTF-8',
    'From: Portfolio Contact <noreply@' . preg_replace('/[^a-zA-Z0-9.-]/', '', $_SERVER['SERVER_NAME'] ?? 'localhost') . '>',
    'Reply-To: ' . $email,
    'X-Mailer: PHP/' . phpversion(),
];

$sent = @mail($to, $mailSubject, $body, implode("\r\n", $headers));

if (!$sent) {
    http_response_code(500);
    echo json_encode([
        'ok' => false,
        'error' => 'The mail server could not send your message right now. Please email minukusunil425@gmail.com directly.'
    ]);
    exit;
}

echo json_encode([
    'ok' => true,
    'message' => 'Thanks for reaching out! Your message has been sent.'
]);

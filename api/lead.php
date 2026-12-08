<?php
/**
 * Metaspaces enquiry endpoint (Hostinger / any PHP 7.4+ host).
 *
 * Receives JSON from the website forms, validates it server-side (mirrors
 * src/services/leadSchema.ts), applies spam protection, stores the lead and
 * emails the team. Returns {"ok":true} ONLY after the lead is safely stored or
 * delivered — the website never shows success otherwise.
 *
 * Configure in api/config.php (copy config.sample.php). Secrets stay here on
 * the server and are never sent to the browser.
 */

declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store');

function respond(int $status, array $body): void {
    http_response_code($status);
    echo json_encode($body, JSON_UNESCAPED_UNICODE);
    exit;
}

require __DIR__ . '/estimate-email.php';

$configFile = __DIR__ . '/config.php';
$config = array_merge(
    require __DIR__ . '/config.sample.php',
    is_file($configFile) ? require $configFile : []
);

// ---- Request checks -------------------------------------------------------
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    respond(405, ['ok' => false, 'error' => 'Method not allowed']);
}

$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if ($origin !== '' && !in_array(rtrim($origin, '/'), $config['allowed_origins'], true)) {
    respond(403, ['ok' => false, 'error' => 'This form can only be submitted from the Metaspaces website.']);
}

$raw = file_get_contents('php://input', false, null, 0, 20000);
$data = json_decode($raw ?: '', true);
if (!is_array($data)) {
    respond(400, ['ok' => false, 'error' => 'Invalid request']);
}

// ---- Spam protection --------------------------------------------------------
// 1) Honeypot: real visitors never fill the hidden "website" field. Bots get a quiet success.
if (!empty($data['website'])) {
    respond(200, ['ok' => true, 'id' => 'ignored']);
}
// 2) Timing: a human needs more than a couple of seconds to fill a form.
$startedAt = isset($data['startedAt']) ? (int) $data['startedAt'] : 0;
$nowMs = (int) round(microtime(true) * 1000);
if ($startedAt <= 0 || ($nowMs - $startedAt) < 2500) {
    respond(429, ['ok' => false, 'error' => 'That was quick — please try again in a moment.']);
}

// ---- Validation -----------------------------------------------------------------
$str = function (string $key, int $max) use ($data): string {
    $v = isset($data[$key]) && is_scalar($data[$key]) ? trim((string) $data[$key]) : '';
    $v = preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/u', '', $v) ?? '';
    return mb_substr($v, 0, $max);
};

$lead = [
    'name' => $str('name', 80),
    'phone' => $str('phone', 20),
    'email' => $str('email', 120),
    'location' => $str('location', 80),
    'propertyType' => $str('propertyType', 40),
    'configuration' => $str('configuration', 10),
    'service' => $str('service', 40),
    'contactTime' => $str('contactTime', 40),
    'message' => $str('message', 1000),
    'possession' => $str('possession', 40),
    'whatsapp' => array_key_exists('whatsapp', $data) ? (($data['whatsapp'] === true) ? 'Yes' : 'No') : '',
    'formType' => $str('formType', 20),
    'source' => $str('source', 80),
    'page' => $str('page', 200),
    'idempotencyKey' => $str('idempotencyKey', 64),
];

$errors = [];
if (mb_strlen($lead['name']) < 2) $errors['name'] = ['Enter your full name'];
if (!preg_match('/^(?:\+?91[\s-]?|0)?[6-9]\d{4}[\s-]?\d{5}$/', $lead['phone'])) $errors['phone'] = ['Enter a valid 10-digit Indian mobile number'];
if ($lead['email'] !== '' && !filter_var($lead['email'], FILTER_VALIDATE_EMAIL)) $errors['email'] = ['Enter a valid email address'];
if (mb_strlen($lead['location']) < 2) $errors['location'] = ['Choose your project location'];
if (($data['consent'] ?? false) !== true) $errors['consent'] = ['Please agree so we can contact you'];
if (!in_array($lead['formType'], ['consultation', 'contact', 'service', 'estimate'], true)) $errors['formType'] = ['Invalid form'];
if (!preg_match('/^[a-zA-Z0-9-]{16,64}$/', $lead['idempotencyKey'])) $errors['idempotencyKey'] = ['Invalid request'];
$possessionOptions = ['', 'Already in possession', '0–3 months', '3–6 months', 'More than 6 months'];
if (!in_array($lead['possession'], $possessionOptions, true)) $errors['possession'] = ['Tell us how soon you need to start'];
if ($lead['formType'] === 'estimate' && $lead['possession'] === '') $errors['possession'] = ['Tell us how soon you need to start'];
if ($errors) {
    respond(422, ['ok' => false, 'error' => 'Please check the highlighted fields', 'fields' => $errors]);
}

$estimate = null;
$customerEstimate = null; // server-built version used for the customer email
if (isset($data['estimate']) && is_array($data['estimate'])) {
    $estimate = [
        'summary' => mb_substr(trim((string) ($data['estimate']['summary'] ?? '')), 0, 3000),
        'min' => max(0, (float) ($data['estimate']['min'] ?? 0)),
        'max' => max(0, (float) ($data['estimate']['max'] ?? 0)),
    ];
    if ($lead['formType'] === 'estimate' && ($labels = ms_load_labels())) {
        $customerEstimate = ms_normalize_estimate($data['estimate']['details'] ?? null, $labels);
    }
}
$utm = [];
if (isset($data['utm']) && is_array($data['utm'])) {
    foreach ($data['utm'] as $k => $v) {
        if (is_string($k) && is_scalar($v) && count($utm) < 10) $utm[mb_substr($k, 0, 30)] = mb_substr((string) $v, 0, 120);
    }
}

// ---- Storage, rate limit & duplicate protection ----------------------------------
$dir = $config['storage_dir'];
if (!is_dir($dir) && !@mkdir($dir, 0750, true)) {
    error_log('[metaspaces-lead] storage dir not writable: ' . $dir);
}
$ipHash = hash('sha256', ($_SERVER['REMOTE_ADDR'] ?? '') . $config['ip_salt']);

$lockFile = $dir . '/.lock';
$lock = @fopen($lockFile, 'c');
if ($lock) flock($lock, LOCK_EX);

$keysFile = $dir . '/recent-keys.json';
$recent = is_file($keysFile) ? (json_decode((string) file_get_contents($keysFile), true) ?: []) : [];
$now = time();
$recent = array_filter($recent, fn($e) => is_array($e) && ($now - ($e['t'] ?? 0)) < 86400);

if (isset($recent[$lead['idempotencyKey']])) {
    if ($lock) { flock($lock, LOCK_UN); fclose($lock); }
    respond(200, ['ok' => true, 'id' => $lead['idempotencyKey'], 'duplicate' => true]);
}
$fromIp = array_filter($recent, fn($e) => ($e['ip'] ?? '') === $ipHash && ($now - $e['t']) < 600);
if (count($fromIp) >= $config['rate_limit_per_10min']) {
    if ($lock) { flock($lock, LOCK_UN); fclose($lock); }
    respond(429, ['ok' => false, 'error' => 'We have received several enquiries from you already. Please call or WhatsApp us instead.']);
}

$record = array_merge(['receivedAt' => date('c'), 'consent' => true], $lead, ['estimate' => $estimate, 'utm' => $utm]);

$stored = false;
$csv = $dir . '/leads.csv';
$isNew = !is_file($csv);
if ($fh = @fopen($csv, 'a')) {
    if ($isNew) fputcsv($fh, ['Received', 'Form', 'Source', 'Page', 'Name', 'Phone', 'Email', 'Location', 'Property', 'BHK', 'Service', 'Contact time', 'Message', 'Estimate min', 'Estimate max', 'Estimate summary', 'Attribution', 'ID', 'Start / property status', 'WhatsApp updates']);
    // Prefix cells that start with formula characters so spreadsheets don't execute them.
    $safe = fn($v) => preg_match('/^[=+\-@\t\r]/', (string) $v) ? "'" . $v : $v;
    $stored = fputcsv($fh, array_map($safe, [
        $record['receivedAt'], $lead['formType'], $lead['source'], $lead['page'], $lead['name'], $lead['phone'], $lead['email'],
        $lead['location'], $lead['propertyType'], $lead['configuration'], $lead['service'], $lead['contactTime'], $lead['message'],
        $estimate['min'] ?? '', $estimate['max'] ?? '', $estimate['summary'] ?? '', http_build_query($utm), $lead['idempotencyKey'],
        $lead['possession'], $lead['whatsapp'],
    ])) !== false;
    fclose($fh);
}

if ($stored) {
    $recent[$lead['idempotencyKey']] = ['t' => $now, 'ip' => $ipHash];
    @file_put_contents($keysFile, json_encode($recent));
}
if ($lock) { flock($lock, LOCK_UN); fclose($lock); }

// ---- Notify the team ----------------------------------------------------------------
$labels = ['consultation' => 'Consultation request', 'contact' => 'Contact enquiry', 'service' => 'Service enquiry', 'estimate' => 'Estimate / quote request'];
$subject = sprintf('[Website] %s — %s, %s', $labels[$lead['formType']], $lead['name'], $lead['location']);
$lines = [
    'New enquiry from metaspaces.in',
    '',
    'Name: ' . $lead['name'],
    'Phone: ' . $lead['phone'],
    'Email: ' . ($lead['email'] ?: '-'),
    'Location: ' . $lead['location'],
    'Start / property status: ' . ($lead['possession'] ?: '-'),
    'Property: ' . (trim($lead['propertyType'] . ' ' . $lead['configuration']) ?: '-'),
    'Service: ' . ($lead['service'] ?: '-'),
    'Preferred contact time: ' . ($lead['contactTime'] ?: '-'),
    'Message: ' . ($lead['message'] ?: '-'),
    '',
    'Form: ' . $lead['formType'] . ' · Source: ' . $lead['source'] . ' · Page: ' . $lead['page'],
];
if ($lead['whatsapp'] !== '') array_splice($lines, 7, 0, ['WhatsApp updates: ' . $lead['whatsapp']]);
if ($estimate) { $lines[] = ''; $lines[] = $estimate['summary']; }
if ($utm) { $lines[] = ''; $lines[] = 'Attribution: ' . http_build_query($utm, '', ', '); }
$body = implode("\n", $lines);

$mailed = false;
if (!empty($config['notify_email'])) {
    $headers = [
        'From: ' . $config['mail_from'],
        'Content-Type: text/plain; charset=UTF-8',
    ];
    if ($lead['email'] !== '') $headers[] = 'Reply-To: ' . str_replace(["\r", "\n"], '', $lead['email']);
    $mailed = @mail($config['notify_email'], '=?UTF-8?B?' . base64_encode($subject) . '?=', $body, implode("\r\n", $headers));
    if (!$mailed) error_log('[metaspaces-lead] mail() failed for ' . $lead['idempotencyKey']);
}

// Optional: forward to a CRM / Google Sheets webhook (URL kept server-side).
$forwarded = false;
if (!empty($config['webhook_url']) && function_exists('curl_init')) {
    $ch = curl_init($config['webhook_url']);
    curl_setopt_array($ch, [
        CURLOPT_POST => true,
        CURLOPT_POSTFIELDS => json_encode($record),
        CURLOPT_HTTPHEADER => ['Content-Type: application/json'],
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT => 6,
    ]);
    curl_exec($ch);
    $code = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);
    $forwarded = $code >= 200 && $code < 400;
}

if (!$stored && !$mailed && !$forwarded) {
    respond(500, ['ok' => false, 'error' => 'Your enquiry was not sent. Please call or WhatsApp us — we are sorry for the trouble.']);
}

// Email the estimate to the customer (only once the lead itself is safe).
$customerEmailed = false;
if ($customerEstimate && $lead['email'] !== '' && !empty($config['send_customer_estimate'])) {
    $customerEmailed = ms_send_estimate_email($lead['email'], $lead['name'], $customerEstimate, $config);
    if (!$customerEmailed) error_log('[metaspaces-lead] customer estimate email failed for ' . $lead['idempotencyKey']);
}

respond(200, ['ok' => true, 'id' => $lead['idempotencyKey'], 'emailed' => $customerEmailed]);

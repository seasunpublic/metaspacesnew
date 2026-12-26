<?php
/**
 * Builds and sends the "Your interior estimate" email to the customer.
 * Every label comes from estimator-labels.json (generated at build time from
 * src/config/pricing.ts) and totals are recomputed from the line items, so nothing
 * the browser sends is echoed into the email except the customer's own name.
 */

declare(strict_types=1);

function ms_load_labels(): ?array {
    $file = __DIR__ . '/estimator-labels.json';
    if (!is_file($file)) return null;
    $json = json_decode((string) file_get_contents($file), true);
    return is_array($json) ? $json : null;
}

function ms_lakh(float $v): string {
    if ($v >= 10000000) return '₹' . rtrim(rtrim(number_format($v / 10000000, 2, '.', ''), '0'), '.') . ' Cr';
    if ($v >= 100000) return '₹' . rtrim(rtrim(number_format($v / 100000, 2, '.', ''), '0'), '.') . ' L';
    $r = (int) (round($v / 1000) * 1000);
    // Indian digit grouping for values under 1 lakh (e.g. 64,000)
    return '₹' . number_format($r, 0, '.', ',');
}

/**
 * Validates the structured estimate against the label map.
 * Returns a normalized estimate (labels + recomputed totals) or null.
 */
function ms_normalize_estimate($details, array $L): ?array {
    if (!is_array($details)) return null;
    $prop = (string) ($details['propertyType'] ?? '');
    $cfg = (string) ($details['configuration'] ?? '');
    $fin = (string) ($details['finish'] ?? '');
    if (!isset($L['propertyTypes'][$prop], $L['configurations'][$cfg], $L['finishes'][$fin])) return null;
    $area = isset($details['carpetArea']) && is_numeric($details['carpetArea']) ? (int) $details['carpetArea'] : null;
    if ($area !== null && ($area < 100 || $area > 100000)) $area = null;

    $includes = [];
    foreach ((array) ($details['includes'] ?? []) as $sid) {
        if (is_string($sid) && isset($L['spaces'][$sid])) $includes[] = $L['spaces'][$sid];
    }

    $rows = [];
    $min = 0.0; $max = 0.0;
    foreach ((array) ($details['lines'] ?? []) as $line) {
        if (!is_array($line) || count($rows) >= 30) continue;
        $id = (string) ($line['id'] ?? '');
        $lo = is_numeric($line['min'] ?? null) ? max(0.0, (float) $line['min']) : -1;
        $hi = is_numeric($line['max'] ?? null) ? max(0.0, (float) $line['max']) : -1;
        if ($lo < 0 || $hi < $lo || $hi > 1e9) continue;
        $qty = isset($line['quantity']) && is_numeric($line['quantity']) ? max(1, min(20, (int) $line['quantity'])) : null;

        if ($id === 'base') {
            $label = $L['baseLabel'] . ' · ' . $L['configurations'][$cfg];
            $note = '';
        } elseif ($id === 'finish') {
            $label = $L['finishes'][$fin] . ($hi > 0 ? ' finish adjustment' : ' finish');
            $note = $hi > 0 ? '' : 'Included in room costs';
        } elseif ($id === 'completeHome' && isset($L['spaces'][$id])) {
            $label = $L['spaces'][$id];
            $note = implode(' · ', $includes);
        } elseif (isset($L['spaces'][$id])) {
            $label = $L['spaces'][$id] . ($qty && $qty > 1 ? " × $qty" : '');
            $note = '';
        } elseif (isset($L['features'][$id])) {
            $label = $L['features'][$id];
            $note = '';
        } else {
            continue; // unknown id — ignored
        }
        $rows[] = ['label' => $label, 'note' => $note, 'min' => $lo, 'max' => $hi];
        $min += $lo; $max += $hi;
    }
    if (!$rows) return null;
    $step = max(1, (int) ($L['roundTo'] ?? 5000));
    $minR = floor($min / $step) * $step;
    $maxR = max($minR, ceil($max / $step) * $step);

    return [
        'home' => $L['propertyTypes'][$prop] . ' · ' . $L['configurations'][$cfg] . ($area ? ' · ' . number_format($area) . ' sq ft' : ''),
        'finish' => $L['finishes'][$fin],
        'rows' => $rows,
        'min' => $minR,
        'max' => $maxR,
        'isSample' => !empty($L['isSample']),
    ];
}

function ms_estimate_email_html(string $name, array $e, array $site): string {
    $h = fn($s) => htmlspecialchars((string) $s, ENT_QUOTES, 'UTF-8');
    $first = $h(trim(explode(' ', trim($name))[0] ?? ''));
    $rowsHtml = '';
    foreach ($e['rows'] as $r) {
        $range = $r['max'] > 0 ? ms_lakh($r['min']) . ' – ' . ms_lakh($r['max']) : 'Included';
        $note = $r['note'] !== '' ? '<div style="font-size:12px;color:#6e685f;margin-top:3px">' . $h($r['note']) . '</div>' : '';
        $rowsHtml .= '<tr><td style="padding:12px 0;border-bottom:1px solid #e4dfd5;font-size:14px;color:#29251f">' . $h($r['label']) . $note
            . '</td><td style="padding:12px 0;border-bottom:1px solid #e4dfd5;font-size:14px;color:#29251f;text-align:right;white-space:nowrap;vertical-align:top">' . $h($range) . '</td></tr>';
    }
    $disclaimer = $e['isSample']
        ? 'This is an indicative estimate calculated from sample rates. It is not a quotation — your actual price depends on layout, measurements, materials and site conditions, and is itemized after a free consultation and site measurement.'
        : 'This is an indicative estimate, not a quotation. Your final, itemized quote follows a free consultation and site measurement.';
    $wa = 'https://wa.me/' . $site['whatsapp'] . '?text=' . rawurlencode('Hi Metaspaces, I received my interior estimate by email and would like a detailed quote.');

    return '<!doctype html><html><body style="margin:0;padding:0;background:#f7f5f0">'
        . '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f7f5f0;padding:24px 12px"><tr><td align="center">'
        . '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border:1px solid #e4dfd5;font-family:Nunito,Helvetica,Arial,sans-serif">'
        . '<tr><td style="padding:28px 32px 8px"><img src="' . $h($site['url']) . '/images/logo.png" width="160" alt="Metaspaces" style="display:block;border:0"></td></tr>'
        . '<tr><td style="padding:8px 32px 0;font-size:15px;color:#29251f;line-height:1.6">Hi ' . $first . ',<br>Thank you for using the Metaspaces Interior Price Estimator. Here is the estimate you requested.</td></tr>'
        . '<tr><td style="padding:24px 32px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#302820;color:#f7f5f0"><tr><td style="padding:24px">'
        . '<div style="font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#e9d9cc">' . ($e['isSample'] ? 'Indicative sample estimate' : 'Indicative estimate') . '</div>'
        . '<div style="font-family:Nunito,Helvetica,Arial,sans-serif;font-weight:700;font-size:32px;line-height:1.2;margin-top:10px">' . $h(ms_lakh($e['min'])) . ' – ' . $h(ms_lakh($e['max'])) . '</div>'
        . '<div style="font-size:13px;color:#d8cfc4;margin-top:10px">' . $h($e['home']) . ' · ' . $h($e['finish']) . ' finish</div>'
        . '</td></tr></table></td></tr>'
        . '<tr><td style="padding:0 32px"><div style="font-size:13px;font-weight:bold;color:#29251f;margin-bottom:4px">Room-wise cost breakdown</div>'
        . '<table role="presentation" width="100%" cellpadding="0" cellspacing="0">' . $rowsHtml
        . '<tr><td style="padding:14px 0;font-size:14px;font-weight:bold;color:#29251f">Total (rounded)</td><td style="padding:14px 0;font-size:14px;font-weight:bold;color:#29251f;text-align:right;white-space:nowrap">' . $h(ms_lakh($e['min'])) . ' – ' . $h(ms_lakh($e['max'])) . '</td></tr></table></td></tr>'
        . '<tr><td style="padding:8px 32px 0;font-size:12px;color:#6e685f;line-height:1.6">' . $h($disclaimer) . '</td></tr>'
        . '<tr><td style="padding:24px 32px 8px;font-size:15px;color:#29251f;line-height:1.6"><strong>Next step:</strong> a Metaspaces designer will call you to review this estimate and plan a free site measurement.</td></tr>'
        . '<tr><td style="padding:8px 32px 28px">'
        . '<a href="' . $h($site['url']) . '/consultation.html" style="display:inline-block;background:#a76543;color:#ffffff;text-decoration:none;font-size:14px;font-weight:bold;padding:12px 20px;margin:0 8px 8px 0">Book a free consultation</a>'
        . '<a href="' . $h($wa) . '" style="display:inline-block;background:#1f8f57;color:#ffffff;text-decoration:none;font-size:14px;font-weight:bold;padding:12px 20px;margin:0 8px 8px 0">Chat on WhatsApp</a>'
        . '</td></tr>'
        . '<tr><td style="padding:20px 32px;border-top:1px solid #e4dfd5;font-size:12px;color:#6e685f;line-height:1.6">Metaspaces · A Seasun Group company<br>'
        . $h($site['address']) . '<br>' . $h($site['phone']) . ' · <a href="mailto:' . $h($site['email']) . '" style="color:#8a4e33">' . $h($site['email']) . '</a><br>'
        . 'You received this email because you requested an estimate on ' . $h(preg_replace('#^https?://#', '', $site['url'])) . '.</td></tr>'
        . '</table></td></tr></table></body></html>';
}

function ms_estimate_email_text(string $name, array $e, array $site): string {
    $lines = ['Hi ' . trim(explode(' ', trim($name))[0] ?? '') . ',', '', 'Here is your Metaspaces interior estimate.', '',
        ($e['isSample'] ? 'Indicative sample estimate: ' : 'Indicative estimate: ') . ms_lakh($e['min']) . ' – ' . ms_lakh($e['max']),
        $e['home'] . ' · ' . $e['finish'] . ' finish', '', 'Breakdown:'];
    foreach ($e['rows'] as $r) $lines[] = '- ' . $r['label'] . ': ' . ($r['max'] > 0 ? ms_lakh($r['min']) . ' – ' . ms_lakh($r['max']) : 'Included');
    $lines[] = '';
    $lines[] = 'This is an indicative estimate, not a quotation. A Metaspaces designer will call you to plan a free site measurement.';
    $lines[] = 'Book a consultation: ' . $site['url'] . '/consultation.html';
    $lines[] = '';
    $lines[] = 'Metaspaces · ' . $site['phone'] . ' · ' . $site['email'];
    return implode("\n", $lines);
}

/** Sends a multipart (text + HTML) email. Returns true when mail() accepted it. */
function ms_send_estimate_email(string $to, string $name, array $estimate, array $config): bool {
    $site = $config['site'];
    $boundary = 'ms-' . bin2hex(random_bytes(8));
    $headers = [
        'From: ' . $config['mail_from'],
        'Reply-To: ' . $site['email'],
        'MIME-Version: 1.0',
        'Content-Type: multipart/alternative; boundary="' . $boundary . '"',
    ];
    $body = "--$boundary\r\nContent-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n"
        . chunk_split(base64_encode(ms_estimate_email_text($name, $estimate, $site)))
        . "--$boundary\r\nContent-Type: text/html; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n"
        . chunk_split(base64_encode(ms_estimate_email_html($name, $estimate, $site)))
        . "--$boundary--";
    $subject = '=?UTF-8?B?' . base64_encode('Your Metaspaces interior estimate: ' . ms_lakh($estimate['min']) . ' – ' . ms_lakh($estimate['max'])) . '?=';
    return @mail($to, $subject, $body, implode("\r\n", $headers));
}

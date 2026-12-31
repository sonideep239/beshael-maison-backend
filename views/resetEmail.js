// Mail apps only understand simple HTML: tables, and styles on each element.
// The user's name is left out on purpose. Anyone can type any text as a name, so it could be used to send spam from our address.
export function resetEmail(link, minutes) {
    return {
        subject: 'Reset your Beshael password',
        text: `Reset your password

We received a request to reset the password of your Beshael account. Open this link to choose a new one:

${link}

The link works once, for ${minutes} minutes.

If you did not ask for this, you can ignore this email. Your password stays the same.

Beshael Maison`,
        html: `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Reset your Beshael password</title>
</head>
<body style="margin:0;padding:0;background-color:#F5E6D3;">
<div style="display:none;max-height:0;overflow:hidden;">The link works once, for ${minutes} minutes.</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#F5E6D3;">
<tr><td align="center" style="padding:32px 16px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background-color:#FFFFFF;border-radius:12px;overflow:hidden;">
<tr><td align="center" style="background-color:#4A0020;padding:28px 24px;font-family:Georgia,'Times New Roman',serif;font-size:22px;letter-spacing:4px;color:#E2B248;">BESHAEL MAISON</td></tr>
<tr><td style="padding:32px 28px;font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:24px;color:#111827;">
<h1 style="margin:0 0 16px;font-size:22px;line-height:28px;color:#4A0020;">Reset your password</h1>
<p style="margin:0 0 24px;">We received a request to reset the password of your Beshael account. Tap the button to choose a new one.</p>
<table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 auto 24px;">
<tr><td align="center" style="background-color:#E2B248;border-radius:8px;">
<a href="${link}" style="display:inline-block;padding:14px 32px;font-family:Arial,Helvetica,sans-serif;font-size:16px;font-weight:bold;color:#4A0020;text-decoration:none;">Reset password</a>
</td></tr>
</table>
<p style="margin:0 0 24px;">The link works once, for ${minutes} minutes.</p>
<p style="margin:0 0 24px;font-size:13px;line-height:20px;color:#4B5563;">Button not working? Copy this link into your browser:<br>
<a href="${link}" style="color:#6B0631;word-break:break-all;">${link}</a></p>
<p style="margin:0;padding-top:20px;border-top:1px solid #D1D5DB;font-size:13px;line-height:20px;color:#4B5563;">If you did not ask for this, you can ignore this email. Your password stays the same.</p>
</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`,
    }
}

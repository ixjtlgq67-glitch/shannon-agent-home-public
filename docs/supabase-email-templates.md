# Supabase email template for Shannon

Paste this into Authentication → Emails → Confirm signup. Shannon cannot change that dashboard setting from the repository. The app reads `{{ .Token }}` as the code the reader types on `/check-email`, and `{{ .ConfirmationURL }}` as the link `/auth/callback` already accepts.

Supabase Auth’s email OTP length is **6 digits by default** (`GOTRUE_MAILER_OTP_LENGTH`, shown in the dashboard as OTP length). This project does not change that setting. The check-your-email form accepts six digits. Leave the length at 6.

Suggested subject: `Your Shannon confirmation code`

Template body:

```html
<h2>Confirm your Shannon register</h2>
<p>Type this code on the check-your-email page:</p>
<p style="font-size:32px;letter-spacing:0.3em;font-weight:700;margin:16px 0;">{{ .Token }}</p>
<p>Or open this link. A mail scanner may open the link before you do. The code above still works.</p>
<p><a href="{{ .ConfirmationURL }}">Confirm your email</a></p>
<p>If you did not ask for a Shannon register, you can ignore this message.</p>
```

The reset-password template can stay on `{{ .ConfirmationURL }}`. Password reset does not use the 6-digit code.

# Supabase email template for Shannon

Paste this into both Authentication → Emails → Confirm signup and Authentication → Emails → Change email address. A guest who creates an account from Try a sample is an email change, so the second template is the one they receive. Shannon cannot change those dashboard settings from the repository. The app reads `{{ .Token }}` as the code the reader types on `/check-email`, and `{{ .ConfirmationURL }}` as the link `/auth/callback` already accepts.

The email OTP length must be 6 (`GOTRUE_MAILER_OTP_LENGTH`, shown in the dashboard as OTP length). The check-your-email form accepts six digits. The dashboard is already set to 6, both templates say “Confirm your Shannon account”, both subjects are “Your Shannon confirmation code”, and the Site URL is set.

Suggested subject: `Your Shannon confirmation code`

Template body:

```html
<h2>Confirm your Shannon account</h2>
<p>Type this code on the check-your-email page:</p>
<p style="font-size:32px;letter-spacing:0.3em;font-weight:700;margin:16px 0;">{{ .Token }}</p>
<p>Or open this link. A mail scanner may open the link before you do. The code above still works.</p>
<p><a href="{{ .ConfirmationURL }}">Confirm your email</a></p>
<p>If you did not ask for a Shannon account, you can ignore this message.</p>
```

The reset-password template can stay on `{{ .ConfirmationURL }}`. Password reset does not use the 6-digit code.

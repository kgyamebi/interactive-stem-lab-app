<?php declare(strict_types=1); ?>
<article class="prose">
    <p class="eyebrow">Legal</p>
    <h1>Privacy policy</h1>
    <p>Interactive STEM Lab stores only what it needs to run accounts, save laboratory presets, and keep a history of simulation runs. This policy describes that data for GDPR and CCPA-style requests.</p>
    <h2>Who we are</h2>
    <p>The operator of this installation is responsible for the accounts created on it. The security contact published in <span class="mono">/.well-known/security.txt</span> is the place to send privacy and security requests.</p>
    <h2>Data we collect</h2>
    <ul>
        <li>Account data: display name, username, email address, password hash, role, and last login time.</li>
        <li>Laboratory data: presets and run logs you choose to save, including the controls and calculated results.</li>
        <li>Session data: a random session id stored in an HTTP-only cookie, plus a form-protection token.</li>
        <li>Consent data: your cookie choice, tied to a random subject key and, when you are signed in, your account.</li>
        <li>Operational data: sampled request timing, login-attempt counters, and structured logs. Logs store a hash of an email on a failed login, not the password.</li>
    </ul>
    <h2>Cookies</h2>
    <ul>
        <li><strong>Necessary.</strong> Session cookie <span class="mono">stem_sid</span>, the consent marker, and the signed subject key used to store your choice. The lab cannot sign you in or protect forms without these.</li>
        <li><strong>Preferences.</strong> Used only if you opt in. This build stores that choice so a future display preference can stay off until you allow it.</li>
        <li><strong>Analytics.</strong> Used only if you opt in. This build does not load third-party analytics scripts. The preference is recorded so optional metrics stay disabled until you allow them.</li>
    </ul>
    <h2>Why we use it</h2>
    <p>Account and laboratory data are processed to provide the service you asked for. Security logs and login throttling protect accounts. Sampled timing data helps operators see slow pages. We do not sell personal information.</p>
    <h2>How long we keep it</h2>
    <p>Presets and runs stay until you delete them or your account is removed. Login attempts and throttle events are pruned after about two days. Request timing samples are pruned after about 14 days. Application logs should be rotated by the server operator.</p>
    <h2>Your choices</h2>
    <p>You can use every simulation as a guest. You can update your display name and password from your profile, delete presets from the dashboard, and change cookie choices by clearing the consent cookie and choosing again. To request access, correction, or deletion of an account, contact the operator. California residents can request access or deletion of personal information the installation holds; we do not sell or share it for cross-context advertising.</p>
    <h2>Security</h2>
    <p>Passwords are stored with PHP’s <span class="mono">password_hash</span>. Database queries use prepared statements. Sessions are marked HTTP-only. Production installs should terminate TLS and set <span class="mono">ENFORCE_HTTPS=true</span>.</p>
</article>

// The pages behind the link in the reset email. Nothing the user typed is put back into the HTML:
// `token` has only letters, numbers, - and _, and the errors are our own texts.

const STYLE = `
    * { box-sizing: border-box; }
    body {
        margin: 0; min-height: 100vh; min-height: 100dvh; padding: 24px 16px;
        display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 24px;
        background: #4A0020; color: #111827;
        font: 16px/1.5 Poppins, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
    }
    .brand { margin: 0; color: #E2B248; font: 24px/1.2 Cinzel, Georgia, 'Times New Roman', serif; letter-spacing: 4px; text-align: center; }
    main { width: 100%; max-width: 420px; padding: 32px 24px; background: #FFFFFF; border: 1px solid #A87620; border-radius: 16px; }
    h1 { margin: 0 0 8px; color: #4A0020; font-size: 24px; line-height: 1.25; }
    p { margin: 0; }
    form { margin-top: 24px; }
    label { display: block; margin-bottom: 6px; color: #4A0020; font-size: 14px; font-weight: 600; }
    .field { margin-bottom: 20px; }
    input[type='password'], input[type='text'] {
        width: 100%; padding: 12px 14px; border: 1px solid #9CA3AF; border-radius: 10px;
        color: inherit; background: #FFFFFF; font: inherit;
    }
    input[aria-invalid='true'] { border-color: #B3261E; }
    .hint { margin-top: 6px; color: #4B5563; font-size: 13px; }
    .error { margin-top: 6px; color: #B3261E; font-size: 14px; }
    .show { display: flex; align-items: center; gap: 8px; margin-bottom: 24px; color: #111827; font-weight: 400; }
    .show input { width: 18px; height: 18px; margin: 0; accent-color: #4A0020; }
    button {
        width: 100%; padding: 14px; border: 0; border-radius: 10px; cursor: pointer;
        background: #E2B248; color: #4A0020; font: inherit; font-weight: 600;
    }
    button:disabled { opacity: 0.6; cursor: default; }
    :focus-visible { outline: 3px solid #A87620; outline-offset: 2px; }
`

const FORM_SCRIPT = `
    const form = document.querySelector('form')
    const button = form.querySelector('button')
    const { password, confirmPassword } = form.elements

    document.querySelector('.show').hidden = false
    document.querySelector('#show').addEventListener('change', event => {
        password.type = confirmPassword.type = event.target.checked ? 'text' : 'password'
    })

    // Stops the form before it is sent, so both passwords stay filled in. The server checks it again.
    form.addEventListener('input', () => {
        confirmPassword.setCustomValidity(confirmPassword.value === password.value ? '' : 'The passwords do not match')
    })

    // A second tap would use the link again and show that it doesn't work any more
    form.addEventListener('submit', () => {
        button.disabled = true
        button.textContent = 'Saving…'
    })
    window.addEventListener('pageshow', () => {
        button.disabled = false
        button.textContent = 'Save new password'
    })
`

export function formPage({ token, errors = {}, nonce }) {
    return page({
        title: 'Choose a new password',
        nonce,
        script: FORM_SCRIPT,
        content: `
            <h1>Choose a new password</h1>
            <p>You will use it to sign in to the Beshael app.</p>
            <form method="post" action="/reset-password">
                <input type="hidden" name="token" value="${token}">
                ${passwordField({
                    name: 'password',
                    label: 'New password',
                    error: errors.password,
                    hint: 'At least 8 characters, with a letter and a number.',
                    // After any error both fields are empty again, so start at the first
                    autofocus: Object.keys(errors).length > 0,
                })}
                ${passwordField({
                    name: 'confirmPassword',
                    label: 'Type it again',
                    error: errors.confirmPassword,
                })}
                <label class="show" hidden><input type="checkbox" id="show"> Show password</label>
                <button type="submit">Save new password</button>
            </form>`,
    })
}

export function donePage({ nonce }) {
    return page({
        title: 'Password changed',
        nonce,
        content: `
            <h1>Password changed</h1>
            <p>Open the Beshael app and sign in with your new password. You have been signed out on all your phones.</p>`,
    })
}

export function brokenLinkPage({ nonce }) {
    return page({
        title: 'This link does not work any more',
        nonce,
        content: `
            <h1>This link does not work any more</h1>
            <p>It has expired, was already used, or a newer link was sent. Open the Beshael app and tap “Forgot password?” to get a new one.</p>`,
    })
}

export function errorPage({ nonce }) {
    return page({
        title: 'Something went wrong',
        nonce,
        content: `
            <h1>Something went wrong</h1>
            <p>Please open the link in your email again.</p>`,
    })
}

function passwordField({ name, label, error, hint, autofocus }) {
    const notes = [hint && `${name}-hint`, error && `${name}-error`].filter(Boolean).join(' ')
    return `
                <div class="field">
                    <label for="${name}">${label}</label>
                    <input type="password" id="${name}" name="${name}" required autocomplete="new-password"${notes && ` aria-describedby="${notes}"`}${error ? ' aria-invalid="true"' : ''}${autofocus ? ' autofocus' : ''}>
                    ${hint ? `<p class="hint" id="${name}-hint">${hint}</p>` : ''}
                    ${error ? `<p class="error" id="${name}-error">${error}</p>` : ''}
                </div>`
}

function page({ title, content, nonce, script }) {
    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${title} | Beshael Maison</title>
    <style nonce="${nonce}">${STYLE}</style>
</head>
<body>
    <p class="brand">BESHAEL MAISON</p>
    <main>${content}
    </main>
    ${script ? `<script nonce="${nonce}">${script}</script>` : ''}
</body>
</html>`
}

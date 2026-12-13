import { useEffect, useState } from 'react'
import regions from '../data/regions.json'
import { getImage } from '../assets/images.js'

let activeGoogleLoginCallback
let initializedGoogleClientId

export function AccessPage({ navigate }) {
  return <div className="split-container">
    <section className="split-side left-side"><div className="content-card"><h2 className="side-title">¿YA TIENES CUENTA?</h2><p className="side-description">Ingresa a tu perfil para gestionar tus compras y revisar tus pedidos.</p><button className="btn-action btn-red-submit" onClick={() => navigate('/login')}>INICIAR SESIÓN</button></div></section>
    <section className="split-side right-side"><div className="content-card"><h2 className="side-title">¿ERES NUEVO?</h2><p className="side-description">Crea una cuenta para disfrutar de la mejor experiencia y lanzamientos exclusivos.</p><button className="btn-action btn-black" onClick={() => navigate('/registro')}>REGISTRARSE</button></div></section>
  </div>
}

export function LoginPage({ submitLogin, submitGoogleLogin, busy, navigate }) {
  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID

  useEffect(() => {
    activeGoogleLoginCallback = submitGoogleLogin
  }, [submitGoogleLogin])

  useEffect(() => {
    if (!googleClientId) return undefined
    const existing = document.querySelector('script[data-google-identity]')
    const initialize = () => {
      if (!window.google?.accounts?.id) return
      if (initializedGoogleClientId !== googleClientId) {
        window.google.accounts.id.initialize({
          client_id: googleClientId,
          callback: (response) => activeGoogleLoginCallback?.(response),
        })
        initializedGoogleClientId = googleClientId
      }

      const button = document.getElementById('google-signin-button')
      if (button && button.dataset.googleClientId !== googleClientId) {
        button.replaceChildren()
        window.google.accounts.id.renderButton(button, {
          type: 'standard', theme: 'outline', size: 'large', text: 'continue_with', shape: 'pill', locale: 'es', width: 420,
        })
        button.dataset.googleClientId = googleClientId
      }
    }

    if (existing) {
      if (window.google?.accounts?.id) initialize()
      else existing.addEventListener('load', initialize, { once: true })
      return () => existing.removeEventListener('load', initialize)
    }

    const script = document.createElement('script')
    script.src = 'https://accounts.google.com/gsi/client'
    script.async = true
    script.defer = true
    script.dataset.googleIdentity = 'true'
    script.addEventListener('load', initialize, { once: true })
    document.head.appendChild(script)
    return () => script.removeEventListener('load', initialize)
  }, [googleClientId])

  return <main className="main-wrapper">
    <div className="brand-header"><div className="brand-logo-box"><img src={getImage('logo/lgo.png')} alt="Logo Facture Sneakers" className="brand-logo-img" /></div><h1 className="brand-name">Facture Sneakers</h1></div>
    <section className="custom-card"><h2 className="form-title">INICIO DE SESIÓN</h2>
      <form id="form-login" onSubmit={submitLogin}>
        <div className="field-group"><label htmlFor="correo">CORREO</label><input name="email" type="email" id="correo" className="custom-input" required /></div>
        <div className="field-group"><label htmlFor="password">CONTRASEÑA</label><input name="password" type="password" id="password" className="custom-input" required /></div>
        <div className="text-center mt-4"><button type="submit" className="btn-red-submit" disabled={busy}>{busy ? 'Ingresando…' : 'INICIAR SESIÓN'}</button>
          <div className="google-login-divider"><span>O</span></div>
          {googleClientId
            ? <div id="google-signin-button" className="google-signin-button" aria-label="Continuar con Google" />
            : <p className="google-config-message">Configura VITE_GOOGLE_CLIENT_ID para habilitar Google.</p>}
          <button type="button" className="btn-back" onClick={() => navigate('/acceso', { replace: true })}>← VOLVER ATRÁS</button></div>
      </form>
    </section>
  </main>
}

export function RegisterPage({ submitRegistration, busy, navigate }) {
  const [selectedRegion, setSelectedRegion] = useState(null)
  const [selectedCommune, setSelectedCommune] = useState('')
  const [openMenu, setOpenMenu] = useState('')
  const [formValues, setFormValues] = useState({ email: '', confirmEmail: '', password: '', confirmPassword: '' })
  const communes = selectedRegion?.comunas || []
  const emailError = formValues.email && !/^[a-zA-Z0-9._%+-]+@(gmail\.com|duocuc\.cl|profesorduoc\.cl)$/i.test(formValues.email)
    ? 'Usa un correo @gmail.com, @duocuc.cl o @profesorduoc.cl.'
    : ''
  const confirmEmailError = formValues.confirmEmail && formValues.email !== formValues.confirmEmail
    ? 'Los correos electrónicos no coinciden.'
    : ''
  const confirmPasswordError = formValues.confirmPassword && formValues.password !== formValues.confirmPassword
    ? 'Las contraseñas no coinciden.'
    : ''
  const updateField = (event) => setFormValues((current) => ({ ...current, [event.target.name]: event.target.value }))

  return <main className="main-wrapper">
    <section className="custom-card"><h2 className="form-title">REGISTRO DE USUARIO</h2>
      <form id="form-registro" onSubmit={submitRegistration}>
        <div className="field-group"><label htmlFor="nombre">NOMBRE COMPLETO</label><input name="name" type="text" id="nombre" className="custom-input" placeholder="Ej. Juan Pérez" required /></div>
        <div className="field-group"><label htmlFor="correo">CORREO</label><input name="email" type="email" id="correo" className={`custom-input${emailError ? ' is-invalid' : ''}`} placeholder="usuario@dominio.com" pattern="[a-zA-Z0-9._%+-]+@(gmail\.com|duocuc\.cl|profesorduoc\.cl)" aria-invalid={emailError ? 'true' : undefined} aria-describedby={emailError ? 'correo-error' : undefined} onChange={updateField} required />{emailError && <small className="field-error" id="correo-error">{emailError}</small>}</div>
        <div className="field-group"><label htmlFor="confirmar-correo">CONFIRMAR CORREO</label><input name="confirmEmail" type="email" id="confirmar-correo" className={`custom-input${confirmEmailError ? ' is-invalid' : ''}`} placeholder="Reingresa tu correo" aria-invalid={confirmEmailError ? 'true' : undefined} aria-describedby={confirmEmailError ? 'confirmar-correo-error' : undefined} onChange={updateField} required />{confirmEmailError && <small className="field-error" id="confirmar-correo-error">{confirmEmailError}</small>}</div>
        <div className="field-group"><label htmlFor="password">CONTRASEÑA</label><input name="password" type="password" id="password" className="custom-input" minLength="1" maxLength="10" placeholder="••••••••" aria-describedby="password-hint" onChange={updateField} required /><small className="field-hint" id="password-hint" aria-live="polite">{formValues.password.length}/10 caracteres{formValues.password.length === 10 ? ' (máximo alcanzado)' : ''}</small></div>
        <div className="field-group"><label htmlFor="confirmar-password">CONFIRMAR CONTRASEÑA</label><input name="confirmPassword" type="password" id="confirmar-password" className={`custom-input${confirmPasswordError ? ' is-invalid' : ''}`} maxLength="10" placeholder="••••••••" aria-invalid={confirmPasswordError ? 'true' : undefined} aria-describedby={confirmPasswordError ? 'confirmar-password-error' : undefined} onChange={updateField} required />{confirmPasswordError && <small className="field-error" id="confirmar-password-error">{confirmPasswordError}</small>}</div>
        <div className="field-group"><label htmlFor="telefono">TELÉFONO (opcional)</label><input name="phone" type="tel" id="telefono" className="custom-input" placeholder="9 1234 5678" pattern="[0-9]{8,9}" /></div>
        <div className="field-group"><label htmlFor="direccion">DIRECCIÓN</label><input name="address" type="text" id="direccion" className="custom-input" placeholder="Ej. Av. Siempre Viva 123" required /></div>
        <div className="row-selects">
          <div className="select-box custom-select-wrapper">
            <button type="button" className={`btn-red-select${selectedRegion ? ' is-selected' : ''}`} aria-expanded={openMenu === 'region'} onClick={() => setOpenMenu(openMenu === 'region' ? '' : 'region')}>{selectedRegion?.nombre || '-- Seleccione la región --'}</button>
            <div className={`custom-options-menu ${openMenu === 'region' ? 'show' : ''}`}>{regions.regiones.map((region) => <button type="button" className={`custom-option${selectedRegion?.id === region.id ? ' is-selected' : ''}`} aria-pressed={selectedRegion?.id === region.id} key={region.id} onClick={() => { setSelectedRegion(region); setSelectedCommune(''); setOpenMenu('') }}>{region.nombre}</button>)}</div>
            <input type="hidden" name="region" value={selectedRegion?.id || ''} required />
          </div>
          <div className="select-box custom-select-wrapper">
            <button type="button" className={`btn-red-select${selectedCommune ? ' is-selected' : ''}`} aria-expanded={openMenu === 'commune'} disabled={!selectedRegion} onClick={() => setOpenMenu(openMenu === 'commune' ? '' : 'commune')}>{selectedCommune || '-- Seleccione la comuna --'}</button>
            <div className={`custom-options-menu ${openMenu === 'commune' ? 'show' : ''}`}>{communes.map((commune) => <button type="button" className={`custom-option${selectedCommune === commune ? ' is-selected' : ''}`} aria-pressed={selectedCommune === commune} key={commune} onClick={() => { setSelectedCommune(commune); setOpenMenu('') }}>{commune}</button>)}</div>
            <input type="hidden" name="commune" value={selectedCommune.toLowerCase().replace(/\s+/g, '-')} required />
          </div>
        </div>
        <div className="text-center mt-4"><button type="submit" className="btn-red-submit" disabled={busy}>{busy ? 'REGISTRANDO…' : 'REGISTRAR'}</button><button type="button" className="btn-back" onClick={() => navigate('/acceso', { replace: true })}>← VOLVER ATRÁS</button></div>
      </form>
    </section>
  </main>
}

import { StrictMode } from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { LoginPage, RegisterPage } from '../AccountPages.jsx'

describe('AccountPages', () => {
  afterEach(() => {
    document.querySelector('script[data-google-identity]')?.remove()
    delete window.google
    vi.unstubAllEnvs()
  })

  it('(Login) Dispara submitLogin al procesar las credenciales del usuario', () => {
    const mockSubmitLogin = vi.fn((event) => event.preventDefault())
    render(<LoginPage submitLogin={mockSubmitLogin} busy={false} navigate={vi.fn()} />)

    fireEvent.submit(document.querySelector('form'))

    expect(mockSubmitLogin).toHaveBeenCalledOnce()
  })

  it('(Login) Inicializa Google una vez y usa el callback más reciente', () => {
    const clientId = `test-client-${Date.now()}`
    vi.stubEnv('VITE_GOOGLE_CLIENT_ID', clientId)
    const initialize = vi.fn()
    const renderButton = vi.fn()
    window.google = { accounts: { id: { initialize, renderButton } } }
    const initialCallback = vi.fn()
    const latestCallback = vi.fn()
    const props = { submitLogin: vi.fn(), busy: false, navigate: vi.fn() }
    const { rerender } = render(
      <StrictMode><LoginPage {...props} submitGoogleLogin={initialCallback} /></StrictMode>,
    )

    rerender(<StrictMode><LoginPage {...props} submitGoogleLogin={latestCallback} /></StrictMode>)

    expect(initialize).toHaveBeenCalledOnce()
    expect(renderButton).toHaveBeenCalledOnce()
    initialize.mock.calls[0][0].callback({ credential: 'test-token' })
    expect(latestCallback).toHaveBeenCalledWith({ credential: 'test-token' })
    expect(initialCallback).not.toHaveBeenCalled()
  })

  it('(Registro) Renderiza los campos de entrada requeridos en el formulario', () => {
    render(<RegisterPage submitRegistration={vi.fn()} busy={false} navigate={vi.fn()} />)

    expect(document.querySelector('form')).toBeInTheDocument()
    expect(document.querySelectorAll('input').length).toBeGreaterThan(0)
    expect(screen.getByRole('button', { name: 'REGISTRAR' })).toBeInTheDocument()
  })

  it('(Registro) Marca en dorado la región y comuna seleccionadas', () => {
    const { container } = render(<RegisterPage submitRegistration={vi.fn()} busy={false} navigate={vi.fn()} />)
    const regionPicker = screen.getByRole('button', { name: '-- Seleccione la región --' })
    fireEvent.click(regionPicker)
    fireEvent.click(screen.getByRole('button', { name: 'Región de Arica y Parinacota' }))

    expect(regionPicker).toHaveClass('is-selected')
    const communePicker = screen.getByRole('button', { name: '-- Seleccione la comuna --' })
    fireEvent.click(communePicker)
    fireEvent.click(screen.getByRole('button', { name: 'Arica' }))

    expect(communePicker).toHaveClass('is-selected')
    fireEvent.click(communePicker)
    expect(container.querySelector('.custom-options-menu.show .custom-option.is-selected')).toHaveTextContent('Arica')
  })

  it('(Registro) Valida dominio, confirmaciones y largo de contraseña mientras se escribe', () => {
    render(<RegisterPage submitRegistration={vi.fn()} busy={false} navigate={vi.fn()} />)

    const email = screen.getByLabelText('CORREO')
    const confirmEmail = screen.getByLabelText('CONFIRMAR CORREO')
    const password = screen.getByLabelText('CONTRASEÑA')
    const confirmPassword = screen.getByLabelText('CONFIRMAR CONTRASEÑA')

    fireEvent.change(email, { target: { value: 'usuario@ejemplo.com' } })
    expect(screen.getByText('Usa un correo @gmail.com, @duocuc.cl o @profesorduoc.cl.')).toBeInTheDocument()
    expect(email).toHaveAttribute('aria-invalid', 'true')

    fireEvent.change(email, { target: { value: 'usuario@gmail.com' } })
    expect(screen.queryByText('Usa un correo @gmail.com, @duocuc.cl o @profesorduoc.cl.')).not.toBeInTheDocument()
    fireEvent.change(confirmEmail, { target: { value: 'otro@gmail.com' } })
    expect(screen.getByText('Los correos electrónicos no coinciden.')).toBeInTheDocument()

    fireEvent.change(password, { target: { value: 'clave123' } })
    expect(screen.getByText('8/10 caracteres')).toBeInTheDocument()
    fireEvent.change(password, { target: { value: '1234567890' } })
    expect(screen.getByText('10/10 caracteres (máximo alcanzado)')).toBeInTheDocument()
    fireEvent.change(confirmPassword, { target: { value: 'distinta' } })
    expect(screen.getByText('Las contraseñas no coinciden.')).toBeInTheDocument()
  })
})

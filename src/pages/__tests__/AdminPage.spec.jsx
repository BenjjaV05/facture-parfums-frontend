import { render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import AdminPage from '../AdminPage.jsx'
import { createAvailableProductRows } from '../../utils/productInventoryExport.js'

const mockAdminSession = { id: 1, rol: 'ADMIN' }
const mockProducts = [{
  id: 1,
  nombreModelo: 'Air Max 90',
  tipoCategoria: 'Nike Urban',
  precio: 129990,
  tallasDisponibles: { 39: 2, 40: 3 },
}]

describe('AdminPage', () => {
  it('Despliega los productos cuando la sesión corresponde a un administrador', () => {
    render(
      <AdminPage
        session={mockAdminSession}
        products={mockProducts}
        setProducts={vi.fn()}
        setNotice={vi.fn()}
        navigate={vi.fn()}
      />,
    )

    expect(screen.getByRole('heading', { name: 'Productos' })).toBeInTheDocument()
    expect(screen.getByText('Air Max 90')).toBeInTheDocument()
  })

  it('Redirige a la página de inicio si una persona no autenticada intenta ingresar', async () => {
    const mockNavigate = vi.fn()
    render(
      <AdminPage
        session={null}
        products={[]}
        setProducts={vi.fn()}
        setNotice={vi.fn()}
        navigate={mockNavigate}
      />,
    )

    await waitFor(() => expect(mockNavigate).toHaveBeenCalledWith('/'))
  })

  it('Exporta solo tallas con stock e incluye el total de unidades del modelo', () => {
    const rows = createAvailableProductRows([
      ...mockProducts,
      {
        id: 2,
        nombreModelo: 'Sin stock',
        tipoCategoria: 'Jordan',
        precio: 100000,
        tallasDisponibles: { 40: 0 },
      },
    ])

    expect(rows).toEqual([
      { id: 1, name: 'Air Max 90', category: 'Nike Urbano', price: 129990, size: '39', available: 2, totalStock: 5 },
      { id: 1, name: 'Air Max 90', category: 'Nike Urbano', price: 129990, size: '40', available: 3, totalStock: 5 },
    ])
  })
})

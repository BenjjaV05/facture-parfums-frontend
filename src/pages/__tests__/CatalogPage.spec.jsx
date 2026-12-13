import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import CatalogPage from '../CatalogPage.jsx'

const mockProducts = [{
  id: 'air-max-90',
  nombreModelo: 'Air Max 90',
  tipoCategoria: 'Nike Urban',
  precio: 129990,
  linkImagen: 'urban/90.png',
}]

describe('CatalogPage', () => {
  it('Renderiza correctamente el catálogo de productos', () => {
    render(<CatalogPage routeCategory="nike-urban" categoryProducts={mockProducts} navigate={vi.fn()} />)

    expect(screen.getByRole('heading', { name: 'nike urban Best seller' })).toBeInTheDocument()
    expect(screen.getByText('Air Max 90')).toBeInTheDocument()
  })

  it('Despliega información de los productos en pantalla', () => {
    render(<CatalogPage routeCategory="nike-urban" categoryProducts={mockProducts} navigate={vi.fn()} />)

    expect(screen.getAllByText('Nike Urbano').length).toBeGreaterThan(0)
    expect(document.body.textContent.trim().length).toBeGreaterThan(0)
  })

  it('Duplica las imágenes necesarias para cubrir el ancho del carrusel', () => {
    const originalInnerWidth = Object.getOwnPropertyDescriptor(window, 'innerWidth')
    Object.defineProperty(window, 'innerWidth', { configurable: true, value: 800 })
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function () {
      const setCount = this.classList?.contains('carousel-sequence')
        ? this.querySelectorAll('.carousel-image-set').length
        : 0
      return { width: setCount * 200, height: 0, top: 0, right: 0, bottom: 0, left: 0, x: 0, y: 0, toJSON: () => ({}) }
    })

    try {
      const { container } = render(<CatalogPage routeCategory="nike-urban" categoryProducts={mockProducts} navigate={vi.fn()} />)

      expect(container.querySelector('.carousel-sequence')).toHaveProperty('children.length', 5)
    } finally {
      vi.restoreAllMocks()
      if (originalInnerWidth) Object.defineProperty(window, 'innerWidth', originalInnerWidth)
    }
  })
})

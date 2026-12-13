import { describe, expect, it } from 'vitest'
import { categoryLabel, categorySlug, money, productName, stockFor } from '../utils/catalog.js'

describe('utilidades básicas del catálogo', () => {
  // Comprueba que los precios se muestren como pesos chilenos sin perder los miles.
  it('formatea un precio en pesos chilenos', () => {
    expect(money(12990)).toContain('12.990')
  })

  // Comprueba que un precio numérico recibido como texto se pueda formatear correctamente.
  it('acepta precios numéricos como texto', () => {
    expect(money('12990')).toBe(money(12990))
  })

  // Comprueba que el nombre del modelo tenga prioridad sobre el nombre alternativo.
  it('prioriza el nombre del modelo del producto', () => {
    expect(productName({ nombreModelo: 'Perfume A', name: 'Otro nombre' })).toBe('Perfume A')
  })

  // Comprueba que se use el nombre alternativo cuando no hay nombre de modelo.
  it('usa el nombre alternativo del producto', () => {
    expect(productName({ name: 'Perfume B' })).toBe('Perfume B')
  })

  // Comprueba el texto predeterminado cuando un producto no tiene nombre.
  it('usa un nombre predeterminado para productos sin nombre', () => {
    expect(productName({})).toBe('Zapatilla')
  })

  // Comprueba que las categorías conocidas se presenten con sus nombres estándar.
  it('normaliza las categorías conocidas de la tienda', () => {
    expect(categoryLabel({ tipoCategoria: 'Jordan' })).toBe('Jordan')
    expect(categoryLabel({ tipoCategoria: 'Nike Sports' })).toBe('Nike Sports')
    expect(categoryLabel({ tipoCategoria: 'Nike Urban' })).toBe('Nike Urbano')
  })

  // Comprueba que la etiqueta de categoría se extraiga de una categoría recibida como objeto.
  it('obtiene el nombre de una categoría recibida como objeto', () => {
    expect(categoryLabel({ tipoCategoria: { nombre: 'Perfumes árabes' } })).toBe('Perfumes árabes')
  })

  // Comprueba que las categorías con tildes y espacios se conviertan en un slug válido.
  it('normaliza tildes y espacios al crear el slug', () => {
    expect(categorySlug('Perfumes Árabes')).toBe('perfumes-arabes')
  })

  // Comprueba que el nombre antiguo de la categoría Nike Urbano use el slug compatible.
  it('mantiene el alias compatible de Nike Urbano', () => {
    expect(categorySlug('Nike Urbano')).toBe('nike-urban')
  })

  // Comprueba que el inventario se convierta a número y que tallas sin stock devuelvan cero.
  it('consulta el stock de una talla y devuelve cero si no existe', () => {
    const product = { tallasDisponibles: { 40: '3' } }
    expect(stockFor(product, 40)).toBe(3)
    expect(stockFor(product, 41)).toBe(0)
  })
})

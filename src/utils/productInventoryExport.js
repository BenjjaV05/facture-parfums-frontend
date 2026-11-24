import { categoryLabel, productName } from './catalog.js'

export function createAvailableProductRows(products) {
  return products.flatMap((product) => {
    const sizes = Object.entries(product.tallasDisponibles || {})
      .map(([size, amount]) => [size, Number(amount)])
      .filter(([, amount]) => Number.isFinite(amount) && amount > 0)
    const totalStock = sizes.reduce((sum, [, amount]) => sum + amount, 0)

    return sizes.map(([size, amount]) => ({
      id: product.id ?? '',
      name: productName(product),
      category: categoryLabel(product),
      price: Number(product.precio) || 0,
      size,
      available: amount,
      totalStock,
    }))
  })
}

export async function downloadAvailableProducts(products) {
  const { default: ExcelJS } = await import('exceljs')
  const workbook = new ExcelJS.Workbook()
  const worksheet = workbook.addWorksheet('Productos disponibles')
  worksheet.columns = [
    { header: 'ID', key: 'id', width: 16 },
    { header: 'Modelo', key: 'name', width: 28 },
    { header: 'Categoría', key: 'category', width: 22 },
    { header: 'Precio (CLP)', key: 'price', width: 18 },
    { header: 'Talla', key: 'size', width: 12 },
    { header: 'Unidades disponibles', key: 'available', width: 22 },
    { header: 'Stock total del modelo', key: 'totalStock', width: 24 },
  ]
  worksheet.addRows(createAvailableProductRows(products))
  worksheet.views = [{ state: 'frozen', ySplit: 1 }]
  worksheet.autoFilter = { from: 'A1', to: `G${worksheet.rowCount}` }
  worksheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } }
  worksheet.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFCE1141' } }
  worksheet.getColumn('price').numFmt = '"$"#,##0'

  const buffer = await workbook.xlsx.writeBuffer()
  const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `productos-disponibles-${new Date().toISOString().slice(0, 10)}.xlsx`
  document.body.appendChild(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

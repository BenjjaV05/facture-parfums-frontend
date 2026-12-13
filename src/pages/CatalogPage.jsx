import { useEffect, useRef, useState } from 'react'
import ProductCard from '../components/ProductCard.jsx'
import WebglBackground from '../components/WebglBackground.jsx'
import { getImage, resolveProductImage } from '../assets/images.js'
import { categorySlug } from '../utils/catalog.js'

const gallery = {
  jordan: ['re1.png', 're3.png', 're5.png', 're11.png', 're12.png', 're13.png', 're4.png', 'tra1.png'],
  'nike-urban': ['urban/90.png', 'urban/air.png', 'urban/blazer.png', 'urban/court.png', 'urban/b1.png', 'urban/b2.png', 'urban/b3.png', 'jo.png'],
  'nike-sports': ['nkrun.webp', 'nksports.png', 'imgsp/e1.png', 'imgsp/e2.png', 'imgsp/e3.png', 'imgsp/g1.png', 'imgsp/g2.png', 'imgsp/g3.png'],
}

export default function CatalogPage({ routeCategory, categoryProducts, navigate }) {
  const heading = routeCategory ? `${routeCategory.replaceAll('-', ' ')} Best seller` : 'Productos'
  const productImages = [...new Set(categoryProducts.map((product) => resolveProductImage(product.linkImagen)).filter(Boolean))]
  const fallbackImages = (gallery[categorySlug(routeCategory)] || gallery.jordan).map(getImage).filter(Boolean)
  const images = productImages.length ? productImages : fallbackImages
  const [loopCopies, setLoopCopies] = useState(1)
  const carouselRef = useRef(null)
  const sequenceRef = useRef(null)
  const imageSignature = images.join('|')

  useEffect(() => {
    const updateLoopCopies = () => {
      const carouselWidth = carouselRef.current?.clientWidth || window.innerWidth
      const sequenceWidth = sequenceRef.current?.getBoundingClientRect().width || 0
      const imageSetWidth = sequenceWidth / loopCopies
      if (!carouselWidth || !imageSetWidth) return
      const nextCopies = Math.ceil(carouselWidth / imageSetWidth) + 1
      setLoopCopies((current) => current === nextCopies ? current : nextCopies)
    }

    updateLoopCopies()
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(updateLoopCopies)
    if (carouselRef.current) observer?.observe(carouselRef.current)
    if (sequenceRef.current) observer?.observe(sequenceRef.current)
    window.addEventListener('resize', updateLoopCopies)
    const imagesToWatch = sequenceRef.current?.querySelectorAll('img') || []
    imagesToWatch.forEach((image) => image.addEventListener('load', updateLoopCopies))

    return () => {
      observer?.disconnect()
      window.removeEventListener('resize', updateLoopCopies)
      imagesToWatch.forEach((image) => image.removeEventListener('load', updateLoopCopies))
    }
  }, [imageSignature, loopCopies])

  const renderImageSequence = (groupIndex) => (
    <div
      key={groupIndex}
      className="carousel-sequence"
      ref={groupIndex === 0 ? sequenceRef : undefined}
      aria-hidden={groupIndex > 0}
    >
      {Array.from({ length: loopCopies }, (_, copyIndex) => (
        <div key={copyIndex} className="carousel-image-set" aria-hidden={copyIndex > 0}>
          {images.map((image, index) => (
            <img key={`${image}-${index}`} src={image} alt="Productos de la colección" loading="lazy" />
          ))}
        </div>
      ))}
    </div>
  )

  return (
    <>
      <WebglBackground />
      <section className="titulo-tienda"><h1>PARFUMS STORE</h1></section>
      <div ref={carouselRef} className="infinite-carousel" data-category={categorySlug(routeCategory)} aria-label={`Galería de ${heading}`}>
        <div className="carousel-track">
          {renderImageSequence(0)}
          {renderImageSequence(1)}
        </div>
      </div>
      <section className="titulo-tienda mb-4"><h1>{heading}</h1></section>
      <div className="grid-container" id="productos-contenedor">{categoryProducts.map((product, index) => <ProductCard key={product.id} product={product} index={index} navigate={navigate} />)}</div>
      {categoryProducts.length === 0 && <p className="cart-status">No hay productos disponibles en esta categoría.</p>}
    </>
  )
}

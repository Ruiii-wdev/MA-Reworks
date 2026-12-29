import { useEffect, useState, type CSSProperties } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import {
  FiChevronLeft,
  FiChevronRight,
  FiMaximize2,
  FiX,
} from 'react-icons/fi'
import { getGarageCar } from '../data/garage'
import FooterBottom from '../components/FooterBottom'

function GarageCarPage() {
  const { carId } = useParams()
  const car = carId ? getGarageCar(carId) : undefined
  const [selected, setSelected] = useState(0)
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const photoCount = car ? 1 + (car.gallery?.length ?? 0) : 0

  useEffect(() => {
    setSelected(0)
    setLightboxOpen(false)
  }, [carId])

  useEffect(() => {
    if (!lightboxOpen) {
      return
    }

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setLightboxOpen(false)
      }
      if (photoCount < 2) {
        return
      }
      if (event.key === 'ArrowLeft') {
        setSelected((index) => (index - 1 + photoCount) % photoCount)
      }
      if (event.key === 'ArrowRight') {
        setSelected((index) => (index + 1) % photoCount)
      }
    }

    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)

    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKey)
    }
  }, [lightboxOpen, photoCount])

  if (!car) {
    return <Navigate to="/garage" replace />
  }

  const photos = [car.image, ...(car.gallery ?? [])]
  const activePhoto = photos[selected] ?? car.image
  const hasGallery = photos.length > 1

  const showPhoto = (index: number) => {
    setSelected((index + photos.length) % photos.length)
  }

  const specs = [
    { label: 'Status', value: car.status },
    { label: 'Damage', value: car.damage },
    ...(car.specs ?? []),
  ].filter((spec) => spec.value.trim() !== '')

  return (
    <>
      <main className="car-page">
        <Link to="/garage" className="car-page-back">
          ← Garage
        </Link>
        <div className="car-page-layout">
          <div className="car-page-photos">
            <div className="car-page-stage">
              <button
                type="button"
                className="car-page-media"
                onClick={() => setLightboxOpen(true)}
                aria-label="View photo larger"
              >
                <img
                  src={activePhoto}
                  alt={car.title}
                  style={
                    {
                      objectPosition: car.imagePosition,
                      '--image-zoom': String(car.imageZoom ?? 1),
                    } as CSSProperties
                  }
                />
                <span className="car-page-expand" aria-hidden="true">
                  <FiMaximize2 />
                </span>
              </button>
              {hasGallery && (
                <>
                  <button
                    type="button"
                    className="car-page-arrow car-page-arrow-prev"
                    onClick={() => showPhoto(selected - 1)}
                    aria-label="Previous photo"
                  >
                    <FiChevronLeft />
                  </button>
                  <button
                    type="button"
                    className="car-page-arrow car-page-arrow-next"
                    onClick={() => showPhoto(selected + 1)}
                    aria-label="Next photo"
                  >
                    <FiChevronRight />
                  </button>
                </>
              )}
            </div>
          </div>
          <div className="car-page-info">
            <p className="car-page-brand">{car.brand}</p>
            <h1>{car.title}</h1>
            <p className="car-page-subtitle">{car.subtitle}</p>
            {specs.length > 0 && (
              <dl className="car-page-specs">
                {specs.map((spec, index) => (
                  <div key={`${spec.label}-${index}`} className="car-page-spec">
                    <dt>{spec.label}</dt>
                    <dd>{spec.value}</dd>
                  </div>
                ))}
              </dl>
            )}
            {hasGallery && (
              <div className="car-page-gallery">
                {photos.map((photo, index) => (
                  <button
                    key={photo}
                    type="button"
                    className={
                      index === selected
                        ? 'car-page-thumb is-active'
                        : 'car-page-thumb'
                    }
                    onClick={() => setSelected(index)}
                    aria-label={`Photo ${index + 1} of ${photos.length}`}
                    aria-pressed={index === selected}
                  >
                    <img src={photo} alt="" />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {car.technicalSpecs && car.technicalSpecs.length > 0 && (
          <section className="car-tech">
            <h2 className="car-tech-title">Technical specs</h2>
            <ul className="car-tech-grid">
              {car.technicalSpecs.map((item, index) => (
                <li key={`${item.icon}-${item.label}-${index}`} className="car-tech-card">
                  <p className="car-tech-number">
                    {String(index + 1).padStart(2, '0')}
                  </p>
                  <img
                    src={`/images/specs/${item.icon}.png`}
                    alt=""
                    className={`car-tech-icon car-tech-icon-${item.icon}`}
                  />
                  <p className="car-tech-label">{item.label}</p>
                  {item.value.trim() !== '' && (
                    <p className="car-tech-value">{item.value}</p>
                  )}
                  {item.note?.trim() && (
                    <p className="car-tech-note">{item.note}</p>
                  )}
                </li>
              ))}
            </ul>
          </section>
        )}
      </main>
      <footer className="site-footer">
        <FooterBottom />
      </footer>

      {lightboxOpen && (
        <div
          className="car-lightbox"
          onClick={() => setLightboxOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label={car.title}
        >
          <button
            type="button"
            className="car-lightbox-close"
            onClick={() => setLightboxOpen(false)}
            aria-label="Close photo"
          >
            <FiX />
          </button>
          {hasGallery && (
            <button
              type="button"
              className="car-lightbox-arrow car-lightbox-arrow-prev"
              onClick={(event) => {
                event.stopPropagation()
                showPhoto(selected - 1)
              }}
              aria-label="Previous photo"
            >
              <FiChevronLeft />
            </button>
          )}
          <img
            src={activePhoto}
            alt={car.title}
            className="car-lightbox-image"
            onClick={(event) => event.stopPropagation()}
          />
          {hasGallery && (
            <button
              type="button"
              className="car-lightbox-arrow car-lightbox-arrow-next"
              onClick={(event) => {
                event.stopPropagation()
                showPhoto(selected + 1)
              }}
              aria-label="Next photo"
            >
              <FiChevronRight />
            </button>
          )}
        </div>
      )}
    </>
  )
}

export default GarageCarPage

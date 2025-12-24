"use client"

import { useEffect, useState, useCallback, useRef } from "react"
import { SlArrowLeft, SlArrowRight } from "react-icons/sl"
import "../styles/carousel.css"

// Carousel slides data
const slides = [
  {
    src: "https://img.freepik.com/free-photo/cool-geometric-triangular-figure-neon-laser-light-great-backgrounds-wallpapers_181624-9331.jpg?t=st=1742398410~exp=1742402010~hmac=39cbdf2782f3e88b051020e834022e1c0a6cd8b6958a7f67589ea2f8bb58a531&w=1380",
    alt: "Geometric Art",
    title: "Modern Geometric Art",
    description: "Explore the fascinating world of geometric patterns and neon aesthetics in this stunning visual experience.",
    href: "#"
  },
  {
    src: "https://img.freepik.com/free-photo/nighttime-nature-landscape-galaxy-mountain-water-star-beauty-generative-ai_188544-9736.jpg?t=st=1742398421~exp=1742402021~hmac=fbbc76fbadb440b6996d654dfa179d7d1e1f448705806b9802a29aa192468a27&w=1060",
    alt: "Night Sky",
    title: "Celestial Wonders",
    description: "Witness the breathtaking beauty of the night sky as it meets the serene mountain landscape.",
    href: "#"
  },
  {
    src: "https://img.freepik.com/premium-photo/purple-landscape-with-circle-middle-forest-background_896008-7.jpg?w=1060",
    alt: "Purple Forest",
    title: "Mystical Forest",
    description: "Journey through an enchanted forest bathed in ethereal purple light, where magic comes alive.",
    href: "#"
  }
]

const Carousel = () => {
  const [index, setIndex] = useState(0)
  const [slideDirection, setSlideDirection] = useState("")
  const containerRef = useRef(null)

  const goToPrevious = (e) => {
    // Stop event propagation to prevent it from affecting other components
    if (e) {
      e.stopPropagation()
    }
    setSlideDirection("slide-right")
    setIndex((prev) => (prev === 0 ? slides.length - 1 : prev - 1))
  }

  const goToNext = (e) => {
    // Stop event propagation to prevent it from affecting other components
    if (e) {
      e.stopPropagation()
    }
    setSlideDirection("slide-left")
    setIndex((prev) => (prev === slides.length - 1 ? 0 : prev + 1))
  }

  // Preload images
  useEffect(() => {
    const nextIndex = (index + 1) % slides.length
    const prevIndex = index === 0 ? slides.length - 1 : index - 1

    const preloadImages = [slides[nextIndex].src, slides[prevIndex].src].map((src) => {
      const img = new Image()
      // Note: crossOrigin doesn't work for third-party images without proper CORS headers
      // Consider hosting images locally or using a proxy service
      img.src = src
      return img
    })
  }, [index])

  // Reset slide direction after animation
  useEffect(() => {
    const timer = setTimeout(() => {
      setSlideDirection("")
    }, 700)
    return () => clearTimeout(timer)
  }, [index])

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative isolate z-10">
      <div className="relative w-full overflow-hidden rounded-xl" ref={containerRef}>
        <div className="relative flex justify-center items-center h-[50vh] sm:h-[60vh] md:h-[500px]">
          <button
            onClick={goToPrevious}
            aria-label="Previous slide"
            className="absolute left-2 sm:left-4 z-10 p-2 sm:p-3 rounded-full bg-black/50 text-white
            transition-all duration-300 hover:bg-black/75 active:scale-95
            focus:outline-none focus:ring-offset-2 focus:ring-white"
          >
            <SlArrowLeft className="w-4 h-4 sm:w-6 sm:h-6" />
          </button>

          <div className="absolute w-full h-full overflow-hidden">
            <img
              src={slides[index].src || "/placeholder.svg"}
              alt={slides[index].alt}
              className={`w-full h-full object-cover carousel-image ${slideDirection}`}
              style={{
                backfaceVisibility: "hidden",
                perspective: "1000px",
              }}
              referrerPolicy="no-referrer"
              draggable="false"
            />

            {/* Add the description and button overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent">
              <div
                className={`absolute bottom-8 sm:bottom-12 md:bottom-20 left-4 sm:left-8 md:left-16 max-w-xs sm:max-w-sm md:max-w-lg text-white p-3 sm:p-4 md:p-6 slide-content ${
                  slideDirection ? "" : "active"
                }`}
              >
                <h2 className="text-xl sm:text-2xl md:text-3xl font-bold mb-1 sm:mb-2">{slides[index].title}</h2>
                <p className="text-sm sm:text-base text-gray-200 mb-2 sm:mb-4 line-clamp-2 sm:line-clamp-none">
                  {slides[index].description}
                </p>
                <a
                  href={slides[index].href}
                  className="inline-block px-4 py-1 sm:px-6 sm:py-2 text-sm sm:text-base bg-white text-black rounded-full
                  transform transition-all duration-300
                  hover:bg-opacity-90 hover:scale-105 active:scale-95
                  focus:outline-none focus:ring-white focus:ring-offset-2"
                >
                  Explore More
                </a>
              </div>
            </div>
          </div>

          <button
            onClick={goToNext}
            aria-label="Next slide"
            className="absolute right-2 sm:right-4 z-10 p-2 sm:p-3 rounded-full bg-black/50 text-white
            transition-all duration-300 hover:bg-black/75 active:scale-95
            focus:outline-none focus:ring-offset-2 focus:ring-white"
          >
            <SlArrowRight className="w-4 h-4 sm:w-6 sm:h-6" />
          </button>

          {/* Updated navigation dots */}
          <div className="absolute bottom-4 left-1/2 z-10 flex -translate-x-1/2 gap-2">
            {slides.map((_, i) => (
              <button
                key={i}
                onClick={(e) => {
                  e.stopPropagation()
                  setIndex(i)
                }}
                aria-label={`Go to slide ${i + 1}`}
                className={`block h-1 cursor-pointer rounded-2xl transition-all
                ${i === index ? "w-8 bg-white" : "w-4 bg-white/50"}`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Carousel


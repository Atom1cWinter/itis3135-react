import { useEffect, useMemo, useState } from "react";

const SLIDE_INTERVAL_MS = 5000;
const CAT_API_URL = "https://api.thecatapi.com/v1/images/search?limit=10";
const SHARED_STYLE_HREF = "/legacy/itis3135/styles/default.css";

function SlideshowPage() {
  const [images, setImages] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  const lastIndex = images.length - 1;
  const currentImage = images[currentIndex];

  const slideLabel = useMemo(() => {
    if (!images.length) {
      return "No slides";
    }

    return `Slide ${currentIndex + 1} of ${images.length}`;
  }, [currentIndex, images.length]);

  useEffect(() => {
    let isActive = true;

    const loadImages = async () => {
      setIsLoading(true);
      setErrorMessage("");
      setIsPlaying(false);

      try {
        const response = await fetch(CAT_API_URL);
        if (!response.ok) {
          throw new Error("Could not load slideshow images.");
        }

        const data = await response.json();
        const validImages = data.filter((item) => typeof item.url === "string");

        if (!isActive) {
          return;
        }

        if (validImages.length === 0) {
          throw new Error("The API returned no valid images.");
        }

        setImages(validImages);
        setCurrentIndex(0);
      } catch (error) {
        if (!isActive) {
          return;
        }

        setImages([]);
        setCurrentIndex(0);
        setErrorMessage(error.message || "Unable to load slideshow images.");
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    };

    document.title = "Cameron Dingle's Owlish Owl | React Slideshow";
    loadImages();

    return () => {
      isActive = false;
    };
  }, []);

  useEffect(() => {
    const existing = document.head.querySelector(
      `link[data-react-shared-style="${SHARED_STYLE_HREF}"]`,
    );

    if (existing) {
      return undefined;
    }

    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = SHARED_STYLE_HREF;
    link.dataset.reactSharedStyle = SHARED_STYLE_HREF;
    document.head.appendChild(link);

    return () => {
      link.remove();
    };
  }, []);

  useEffect(() => {
    if (!isPlaying || images.length === 0) {
      return undefined;
    }

    if (currentIndex >= lastIndex) {
      setIsPlaying(false);
      return undefined;
    }

    const timer = window.setInterval(() => {
      setCurrentIndex((previous) => Math.min(previous + 1, lastIndex));
    }, SLIDE_INTERVAL_MS);

    return () => {
      window.clearInterval(timer);
    };
  }, [currentIndex, images.length, isPlaying, lastIndex]);

  const goToFirst = () => {
    setCurrentIndex(0);
  };

  const goToPrevious = () => {
    setCurrentIndex((previous) => Math.max(previous - 1, 0));
  };

  const goToNext = () => {
    setCurrentIndex((previous) => Math.min(previous + 1, lastIndex));
  };

  const goToEnd = () => {
    setCurrentIndex(lastIndex);
  };

  const handlePlay = () => {
    if (!images.length) {
      return;
    }

    if (currentIndex >= lastIndex) {
      setCurrentIndex(0);
    }

    setIsPlaying(true);
  };

  const handleStop = () => {
    setIsPlaying(false);
  };

  const disableNavigation = !images.length || isLoading;

  return (
    <main className="slideshow-page">
      <h2>React API Slideshow</h2>
      <p>
        Images are loaded from The Cat API and auto-play advances every{" "}
        {SLIDE_INTERVAL_MS / 1000} seconds.
      </p>

      {isLoading ? <p>Loading slideshow images...</p> : null}
      {errorMessage ? <p className="slideshow-error">{errorMessage}</p> : null}

      {!isLoading && !errorMessage && currentImage ? (
        <section className="slideshow-stage" aria-live="polite">
          <figure>
            <img
              src={currentImage.url}
              alt={currentImage.breeds?.[0]?.name || "Cat from API slideshow"}
            />
            <figcaption>{slideLabel}</figcaption>
          </figure>
        </section>
      ) : null}

      <section className="slideshow-controls" aria-label="Slideshow controls">
        <button
          type="button"
          onClick={goToFirst}
          disabled={disableNavigation || currentIndex === 0}
        >
          First
        </button>
        <button
          type="button"
          onClick={goToPrevious}
          disabled={disableNavigation || currentIndex === 0}
        >
          Previous
        </button>
        <button
          type="button"
          onClick={goToNext}
          disabled={disableNavigation || currentIndex >= lastIndex}
        >
          Next
        </button>
        <button
          type="button"
          onClick={goToEnd}
          disabled={disableNavigation || currentIndex >= lastIndex}
        >
          End
        </button>
        <button
          type="button"
          onClick={handlePlay}
          disabled={disableNavigation || isPlaying}
        >
          Play
        </button>
        <button type="button" onClick={handleStop} disabled={!isPlaying}>
          Stop
        </button>
      </section>
    </main>
  );
}

export default SlideshowPage;

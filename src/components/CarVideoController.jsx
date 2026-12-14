import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { createVideoScrubber } from '../lib/videoScrubber';
import './CarVideoController.css';

/**
 * Owns the footage and the seek pipeline. Exposes an imperative `setProgress`
 * so the scroll loop can drive the frame without re-rendering React.
 */
const CarVideoController = forwardRef(function CarVideoController({ poster }, ref) {
  const videoRef = useRef(null);
  const scrubberRef = useRef(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    video.pause();
    const scrubber = createVideoScrubber(video);
    scrubberRef.current = scrubber;

    const onMeta = () => {
      video.pause();
      setReady(true);
    };

    if (video.readyState >= 1) onMeta();
    video.addEventListener('loadedmetadata', onMeta);

    return () => {
      video.removeEventListener('loadedmetadata', onMeta);
      scrubber.destroy();
      scrubberRef.current = null;
    };
  }, []);

  useImperativeHandle(
    ref,
    () => ({
      setProgress(progress) {
        scrubberRef.current?.setTarget(progress);
        scrubberRef.current?.update();
      },
    }),
    [],
  );

  return (
    <div className={`car-video${ready ? ' is-ready' : ''}${failed ? ' is-failed' : ''}`}>
      <img className="car-video__poster" src={poster} alt="" aria-hidden="true" draggable="false" />
      <video
        ref={videoRef}
        className="car-video__el"
        src="/media/redline.mp4"
        poster={poster}
        muted
        playsInline
        preload="auto"
        disablePictureInPicture
        tabIndex={-1}
        aria-hidden="true"
        onError={() => setFailed(true)}
      />
    </div>
  );
});

export default CarVideoController;

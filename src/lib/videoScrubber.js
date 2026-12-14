/**
 * Scroll → video seek controller.
 *
 * Only one seek is ever in flight: while the browser is still resolving a
 * `currentTime` write we skip new ones, which keeps playback smooth and avoids
 * flooding the decoder with seek requests.
 */
export function createVideoScrubber(video) {
  let target = 0;
  let seeking = false;
  let watchdog = 0;
  let disposed = false;

  const release = () => {
    seeking = false;
    window.clearTimeout(watchdog);
  };

  const onSettled = () => release();

  video.addEventListener('seeked', onSettled);
  video.addEventListener('error', onSettled);

  return {
    setTarget(progress) {
      target = progress;
    },

    update() {
      if (disposed) return;
      const duration = video.duration;
      if (!duration || !Number.isFinite(duration) || video.readyState < 1 || seeking) return;

      const last = duration - 0.06;
      const time = Math.min(Math.max(target * last, 0), last);
      if (Math.abs(video.currentTime - time) < 0.02) return;

      seeking = true;
      // Some browsers never fire `seeked` for a frame already decoded; never wedge.
      watchdog = window.setTimeout(release, 240);
      try {
        video.currentTime = time;
      } catch {
        release();
      }
    },

    destroy() {
      disposed = true;
      release();
      video.removeEventListener('seeked', onSettled);
      video.removeEventListener('error', onSettled);
    },
  };
}

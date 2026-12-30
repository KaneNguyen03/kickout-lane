import type { Line } from "@kickout-lane/core";

export const followPage = <P, R>(
  line: Line<P, R>,
  draw: (screen: ReturnType<Line<P, R>["screen"]>) => void,
): (() => void) => {
  let request = 0;
  const onVisibility = () => {
    if (document.visibilityState === "hidden") {
      line.hide();
    } else {
      line.show();
    }
  };
  const onAnimationFrame = () => {
    request = requestAnimationFrame(onAnimationFrame);
    line.tick();
    draw(line.screen());
  };
  document.addEventListener("visibilitychange", onVisibility);
  request = requestAnimationFrame(onAnimationFrame);
  return () => {
    document.removeEventListener("visibilitychange", onVisibility);
    cancelAnimationFrame(request);
  };
};

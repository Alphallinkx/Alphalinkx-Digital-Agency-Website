export function createSvgPathProbe(): SVGPathElement | null {
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute('d', 'M0 0H1');

  // Fall back to the rendered path if detached SVG geometry is unavailable.
  try {
    return path.getTotalLength() > 0 ? path : null;
  } catch {
    return null;
  }
}

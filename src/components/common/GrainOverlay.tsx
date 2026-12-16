import { GRAIN_TEXTURE } from '../../lib/noiseTexture';

export function GrainOverlay() {
  return (
    <div
      aria-hidden="true"
      className="hidden md:block fixed inset-0 pointer-events-none z-[80] overflow-hidden opacity-[0.035]"
      style={{ backgroundImage: `url("${GRAIN_TEXTURE}")`, backgroundRepeat: 'repeat' }}
    />
  );
}

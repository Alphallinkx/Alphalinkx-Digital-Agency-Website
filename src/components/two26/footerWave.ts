const vertexSource = `
  attribute vec2 grid;
  uniform float time;
  uniform float pixelRatio;
  uniform float compact;
  varying mediump vec4 color;

  void main() {
    float depth = grid.y;
    float across = grid.x - .5;
    float roll = sin(across * 12.0 - depth * 9.0 + time);
    float ripple = sin(across * 21.0 + depth * 12.0 - time * .72);
    float crestLine = .52 + sin(across * 7.0 + time * .62) * .17;
    float crest = 1.0 - smoothstep(.01, .095, abs(depth - crestLine));

    float spread = mix(mix(.7, 1.52, depth), mix(.92, 1.28, depth), compact);
    float x = across * spread + .018 * sin(depth * 5.0 + time * .42);
    float horizon = mix(.3, .19, compact);
    float y = mix(horizon, 1.16, depth) - (.13 * roll + .05 * ripple + .035 * crest) * mix(.48, 1.0, depth);
    gl_Position = vec4(x * 2.0, 1.0 - y * 2.0, 0.0, 1.0);
    gl_PointSize = (mix(2.15, 4.4, depth) + crest * 1.15) * pixelRatio * mix(1.0, .8, compact);

    float light = clamp(.25 + .18 * roll + .55 * crest, 0.0, 1.0);
    float fade = smoothstep(.0, .24, depth) * (1.0 - smoothstep(.87, 1.0, depth));
    fade *= 1.0 - smoothstep(.35, .5, abs(across));
    color = vec4(mix(vec3(1.0, .75, .43), vec3(1.0, .97, .87), light),
                 (.46 + light * .52) * fade);
  }
`;

const fragmentSource = `
  precision mediump float;
  varying mediump vec4 color;

  void main() {
    float edge = 1.0 - smoothstep(.29, .5, length(gl_PointCoord - .5));
    gl_FragColor = vec4(color.rgb, color.a * edge);
  }
`;

function linkProgram(gl: WebGLRenderingContext) {
  const program = gl.createProgram();
  if (!program) return null;

  for (const [type, source] of [[gl.VERTEX_SHADER, vertexSource], [gl.FRAGMENT_SHADER, fragmentSource]] as const) {
    const shader = gl.createShader(type);
    if (!shader) break;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }

  gl.linkProgram(program);
  if (gl.getProgramParameter(program, gl.LINK_STATUS)) return program;
  gl.deleteProgram(program);
  return null;
}

export function createFooterWave(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl', { antialias: false, depth: false, powerPreference: 'low-power' });
  if (!gl) return;

  const program = linkProgram(gl);
  if (!program) return;
  const points = gl.createBuffer();
  if (!points) {
    gl.deleteProgram(program);
    return;
  }

  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, points);
  const grid = gl.getAttribLocation(program, 'grid');
  gl.vertexAttribPointer(grid, 2, gl.FLOAT, false, 0, 0);
  gl.enableVertexAttribArray(grid);
  gl.enable(gl.BLEND);
  gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const timeLocation = gl.getUniformLocation(program, 'time');
  const ratioLocation = gl.getUniformLocation(program, 'pixelRatio');
  const compactLocation = gl.getUniformLocation(program, 'compact');
  const mobileLayout = window.matchMedia('(max-width: 680px)');

  let columns = 0;
  let rows = 0;
  let time = 0;
  let lastFrame = 0;
  let frame: number | undefined;

  const resize = () => {
    const { clientWidth: width, clientHeight: height } = canvas;
    if (!width || !height) return;

    const ratio = Math.min(window.devicePixelRatio || 1, 1.5, Math.sqrt(1_250_000 / (width * height)));
    const nextWidth = Math.max(1, Math.round(width * ratio));
    const nextHeight = Math.max(1, Math.round(height * ratio));
    if (canvas.width !== nextWidth) canvas.width = nextWidth;
    if (canvas.height !== nextHeight) canvas.height = nextHeight;
    gl.viewport(0, 0, nextWidth, nextHeight);
    gl.uniform1f(ratioLocation, ratio);

    const compact = mobileLayout.matches;
    gl.uniform1f(compactLocation, compact ? 1 : 0);
    const nextColumns = compact ? Math.max(37, Math.round(width / 8)) : Math.min(150, Math.max(45, Math.round(width / 9)));
    const nextRows = compact ? Math.round(height / 11) : Math.min(68, Math.max(40, Math.round(height / 9)));
    if (nextColumns === columns && nextRows === rows) return;
    columns = nextColumns;
    rows = nextRows;

    const coordinates = new Float32Array(columns * rows * 2);
    for (let row = 0; row < rows; row++) {
      for (let column = 0; column < columns; column++) {
        const index = (row * columns + column) * 2;
        coordinates[index] = column / (columns - 1);
        coordinates[index + 1] = row / (rows - 1);
      }
    }
    gl.bufferData(gl.ARRAY_BUFFER, coordinates, gl.STATIC_DRAW);
  };

  const draw = (now: number) => {
    if (now - lastFrame >= 15 || !lastFrame) {
      if (lastFrame) time += Math.min(now - lastFrame, 40) * .00065;
      lastFrame = now;
      gl.uniform1f(timeLocation, time);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.POINTS, 0, columns * rows);
      if (columns && !canvas.hasAttribute('data-wave-ready')) canvas.setAttribute('data-wave-ready', '');
    }
    frame = requestAnimationFrame(draw);
  };

  const stop = () => {
    if (frame !== undefined) cancelAnimationFrame(frame);
    frame = undefined;
    lastFrame = 0;
  };

  return {
    resize,
    setPlaying(playing: boolean) {
      if (playing && frame === undefined) frame = requestAnimationFrame(draw);
      else if (!playing) stop();
    },
    dispose() {
      stop();
      gl.deleteBuffer(points);
      gl.deleteProgram(program);
      canvas.removeAttribute('data-wave-ready');
    },
  };
}

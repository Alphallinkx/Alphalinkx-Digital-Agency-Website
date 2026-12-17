type Point = { x: number; y: number };
type Command = [Point, Point, Point] | [Point, Point];
type Cubic = [Point, Point, Point, Point];
type ProgressStop = { scroll: number; draw: number };

export function interpolateRouteProgress(stops: ProgressStop[]) {
  const rates = stops.slice(1).map((stop, index) =>
    (stop.draw - stops[index].draw) / (stop.scroll - stops[index].scroll),
  );
  // Share a slope at each stop so the drawing doesn't change speed abruptly.
  // The harmonic mean also keeps the reveal monotonic around the long loops.
  const slopes = stops.map((_, index) => {
    const before = rates[index - 1] ?? rates[index];
    const after = rates[index] ?? before;
    return 2 * before * after / (before + after);
  });

  return (scroll: number) => {
    if (scroll <= 0 || scroll >= 1) return scroll;

    const index = stops.findIndex(stop => stop.scroll >= scroll) - 1;
    const start = stops[index];
    const end = stops[index + 1];
    const span = end.scroll - start.scroll;
    const t = (scroll - start.scroll) / span;
    const rest = 1 - t;
    return start.draw * (1 + 2 * t) * rest ** 2
      + slopes[index] * span * t * rest ** 2
      + end.draw * (3 - 2 * t) * t ** 2
      - slopes[index + 1] * span * rest * t ** 2;
  };
}

const point = (x: number, y: number): Point => ({ x, y });
const add = (a: Point, b: Point) => point(a.x + b.x, a.y + b.y);
const sub = (a: Point, b: Point) => point(a.x - b.x, a.y - b.y);
const scale = (p: Point, amount: number) => point(p.x * amount, p.y * amount);
const dot = (a: Point, b: Point) => a.x * b.x + a.y * b.y;
const format = (p: Point) => `${p.x.toFixed(3)} ${p.y.toFixed(3)}`;

function endpointCurvature(knot: Point, near: Point, far: Point, direction: number) {
  const velocity = scale(sub(near, knot), direction * 3);
  const speedSquared = dot(velocity, velocity);
  const normal = scale(point(-velocity.y, velocity.x), 1 / (Math.sqrt(speedSquared) || 1));
  const acceleration = scale(add(sub(far, near), sub(knot, near)), 6);
  const normalAcceleration = dot(acceleration, normal);

  return {
    curvature: normalAcceleration / (speedSquared || 1),
    adjust: (curvature: number) => scale(normal, curvature * speedSquared - normalAcceleration),
  };
}

function evaluate([start, first, second, end]: Cubic, t: number) {
  const rest = 1 - t;
  const position = add(
    add(scale(start, rest ** 3), scale(first, 3 * rest ** 2 * t)),
    add(scale(second, 3 * rest * t ** 2), scale(end, t ** 3)),
  );
  const velocity = scale(add(
    add(scale(sub(first, start), rest ** 2), scale(sub(second, first), 2 * rest * t)),
    scale(sub(end, second), t ** 2),
  ), 3);

  return { position, velocity };
}

// Each end has three short cubic corrections. They change the endpoint's
// curvature while preserving its position and tangent. The correction and its
// first two derivatives vanish before the unchanged middle of the curve.
const endCorrections = [
  [0, 0, 1 / 6, 7 / 36],
  [7 / 36, 2 / 9, 1 / 9, 1 / 18],
  [1 / 18, 0, 0, 0],
];

function smoothCurve(curve: Cubic, startCorrection: Point, endCorrection: Point) {
  const divisions = [0, .1, .2, .3, .7, .8, .9, 1];
  const samples = divisions.map(t => evaluate(curve, t));
  const start = scale(startCorrection, .01);
  const end = scale(endCorrection, .01);

  return samples.slice(1).map((after, index) => {
    const before = samples[index];
    const handle = (divisions[index + 1] - divisions[index]) / 3;
    const controls = [
      before.position,
      add(before.position, scale(before.velocity, handle)),
      sub(after.position, scale(after.velocity, handle)),
      after.position,
    ];
    const offsets = controls.slice(1).map((control, controlIndex) => {
      if (index < 3) return add(control, scale(start, endCorrections[index][controlIndex + 1]));
      if (index > 3) return add(control, scale(end, endCorrections[6 - index][2 - controlIndex]));
      return control;
    });

    return `C ${offsets.map(format).join(' ')}`;
  }).join(' ');
}

function serializeRoute(start: Point, groups: Command[][]) {
  let cursor = start;
  let previousControl = start;
  const curves = groups.flat().map((command): Cubic => {
    const [first, second, end] = command.length === 3
      ? command
      : [add(cursor, sub(cursor, previousControl)), ...command];
    const curve: Cubic = [cursor, first, second, end];
    cursor = end;
    previousControl = second;
    return curve;
  });

  const startCorrections = [point(0, 0)];
  const endCorrections = curves.slice(0, -1).map(([, first, second, knot], index) => {
    const [, nextFirst, nextSecond] = curves[index + 1];
    const incoming = endpointCurvature(knot, second, first, -1);
    const outgoing = endpointCurvature(knot, nextFirst, nextSecond, 1);
    const blended = (incoming.curvature + outgoing.curvature) / 2;
    startCorrections.push(outgoing.adjust(blended));
    return incoming.adjust(blended);
  });
  endCorrections.push(point(0, 0));

  const paths = curves.map((curve, index) => smoothCurve(curve, startCorrections[index], endCorrections[index]));
  let offset = 0;
  return groups.map((group, index) => {
    const segment = paths.slice(offset, offset + group.length).join(' ');
    offset += group.length;
    return index === 0 ? `M ${format(start)} ${segment}` : segment;
  });
}

function loopCoordinates(origin: Point, size: number) {
  return (x: number, y: number) => point(origin.x + size * x, origin.y + size * y);
}

function hangingLoop(origin: Point, size: number) {
  const at = loopCoordinates(origin, size);
  const exitHandle = point(.47, .29);
  const curves: Command[] = [
    [at(-.42, .99), at(-.04, 1.39)],
    [at(.86, 1.53), at(.91, 1.07)],
    [at(exitHandle.x, exitHandle.y), origin],
  ];
  return {
    crossing: origin,
    approach: at(.48, -.46),
    departure: at(-exitHandle.x * 2.9, -exitHandle.y * 2.9),
    curves,
  };
}

function risingLoop(origin: Point, size: number) {
  const at = loopCoordinates(origin, size);
  const exitHandle = point(.26, -.47);
  const curves: Command[] = [
    [at(-1.65, -.70), at(-1.72, -1.30)],
    [at(-1.35, -2.23), at(-.85, -2.16)],
    [at(.18, -1.55), at(.22, -1.05)],
    [at(exitHandle.x, exitHandle.y), origin],
  ];
  return {
    crossing: origin,
    approach: at(.82, .30),
    departure: at(-exitHandle.x * 1.55, -exitHandle.y * 1.55),
    curves,
  };
}

export function snakeServicePathSegments(stops: Point[], start: Point, end: Point, width: number) {
  const points = [start, ...stops, end];

  return points.slice(1).map((next, index) => {
    const previous = points[index];
    if (index === 0) {
      const drop = next.y - start.y;
      const turn = point(Math.min(width * .93, Math.max(width * .84, start.x + width * .16)), start.y + drop * .25);
      const reach = turn.x - start.x;
      const entry = [point(start.x + reach * .62, start.y), point(turn.x, turn.y - drop * .15), turn];
      const descent = [point(turn.x, turn.y + drop * .26), point(next.x, turn.y + drop * .04), next];
      return `M ${format(start)} C ${entry.map(format).join(' ')} C ${descent.map(format).join(' ')}`;
    }

    const isExit = next === end;
    const handle = (next.y - previous.y) * (isExit ? .76 : .66);
    const first = point(previous.x, previous.y + handle);
    const second = isExit ? point(width * .32, end.y) : point(next.x, next.y - handle);
    return `C ${[first, second, next].map(format).join(' ')}`;
  });
}

export function servicePathSegments(points: Point[], start: Point, end: Point, width: number, compact: boolean) {
  const first = points[0];
  const last = points[points.length - 1];
  const drop = first.y - start.y;
  const run = first.x - start.x;

  if (compact) {
    const bendX = Math.min(width - 24, Math.max(start.x, first.x) + width * .12);
    const bend = point(bendX, start.y + drop * .43);
    const groups: Command[][] = [[
      [point(start.x + (bendX - start.x) * .48, start.y), point(bendX, start.y + drop * .20), bend],
      [point(first.x, start.y + drop * .72), first],
    ]];
    points.slice(1).forEach((stop, index) => {
      const previous = points[index];
      const handle = (stop.y - previous.y) * .42;
      groups.push([[point(previous.x, previous.y + handle), point(stop.x, stop.y - handle), stop]]);
    });
    groups.push([[
      point(last.x, last.y + (end.y - last.y) * .58),
      point(end.x + (last.x - end.x) * .55, end.y),
      end,
    ]]);
    return serializeRoute(start, groups);
  }

  const curveWidth = Math.min(width, 2000);
  const [, visibility, local] = points;
  const at = (x: number, y: number) => point(start.x + run * x, start.y + drop * y);

  const webRun = first.x - visibility.x;
  const webDrop = visibility.y - first.y;
  const visibilityLoop = hangingLoop(
    point(first.x - webRun * .30, first.y + webDrop * .28),
    Math.min(116, webDrop * .28, curveWidth * .09),
  );
  const visibilityApproach = point(visibility.x + webRun * .04, visibility.y - webDrop * .40);

  const localRun = local.x - visibility.x;
  const localDrop = local.y - visibility.y;
  const localBend = point(visibility.x + localRun * .47, visibility.y + localDrop * .46);

  const paidRun = local.x - last.x;
  const paidDrop = last.y - local.y;
  const paidBend = point(local.x - paidRun * .35, local.y + paidDrop * .62);
  const paidHandle = point(curveWidth * .05, Math.min(paidDrop, 550) * .20);
  const paidLoop = risingLoop(
    point(last.x + paidRun * .22, local.y + paidDrop * .56),
    Math.min(116, paidDrop * .20, curveWidth * .083),
  );

  return serializeRoute(start, [
    [
      [at(.17, .02), at(.27, .20), at(.49, .24)],
      [at(1, .30), first],
    ],
    [
      [point(first.x, first.y + webDrop * .27), visibilityLoop.approach, visibilityLoop.crossing],
      ...visibilityLoop.curves,
      [visibilityLoop.departure, visibilityApproach, visibility],
    ],
    [
      [point(localBend.x - localRun * .23, localBend.y - localDrop * .06), localBend],
      [point(local.x, local.y - localDrop * .40), local],
    ],
    [
      [
        point(local.x, local.y + paidDrop * .42),
        point(paidBend.x + paidRun * .17, paidBend.y),
        paidBend,
      ],
      [paidLoop.approach, paidLoop.crossing],
      ...paidLoop.curves,
      [paidLoop.departure, point(last.x + paidHandle.x, last.y - paidHandle.y), last],
    ],
    [
      [point(last.x - paidHandle.x * .78, last.y + paidHandle.y * .78), point(width * .1, end.y), end],
    ],
  ]);
}

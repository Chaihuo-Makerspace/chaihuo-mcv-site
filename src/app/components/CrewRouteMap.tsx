import type { CrewArchiveData, CrewPerson } from '@/lib/crew-archive';

const toPath = (points: [number, number][]) =>
  points.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x} ${y}`).join('');

/** 整条环线用浅灰，只点亮这个人在车上的那一段。纯装饰，文字里已有起止城市。 */
export default function CrewRouteMap({
  route,
  person,
}: {
  route: CrewArchiveData['route'];
  person: CrewPerson;
}) {
  return (
    <svg viewBox="0 0 1000 640" aria-hidden="true" className="h-auto w-full">
      <path
        d={toPath(route)}
        fill="none"
        strokeWidth={8}
        strokeLinejoin="round"
        strokeLinecap="round"
        className="stroke-neutral-300"
      />
      {person.stints.map(({ id, path }) => {
        if (!path) return null;
        const points = route.slice(path[0], path[1] + 1);
        const [endX, endY] = points[points.length - 1];
        return (
          <g key={id} data-crew-stretch>
            <path
              d={toPath(points)}
              fill="none"
              strokeWidth={18}
              strokeLinejoin="round"
              strokeLinecap="round"
              className="stroke-brand"
            />
            <circle cx={endX} cy={endY} r={20} className="fill-brand-dark" />
          </g>
        );
      })}
    </svg>
  );
}

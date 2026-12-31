export const BRANCHES: readonly Branch[] = [{ latitude: 7.29, longitude: 81.67, kind: "ATM", town: "Ampara" }, { latitude: 8.31, longitude: 80.4, kind: "Branch and ATM", town: "Anuradhapura" }, { latitude: 6.99, longitude: 81.06, kind: "Branch and ATM", town: "Badulla" }, { latitude: 7.72, longitude: 81.69, kind: "Branch and ATM", town: "Batticaloa" }, { latitude: 6.93, longitude: 79.86, kind: "Branch and ATM", town: "Colombo" }, { latitude: 7.86, longitude: 80.65, kind: "ATM", town: "Dambulla" }, { latitude: 6.05, longitude: 80.22, kind: "Branch and ATM", town: "Galle" }, { latitude: 6.13, longitude: 81.12, kind: "ATM", town: "Hambantota" }, { latitude: 9.66, longitude: 80.02, kind: "Branch and ATM", town: "Jaffna" }, { latitude: 6.58, longitude: 79.97, kind: "ATM", town: "Kalutara" }, { latitude: 7.29, longitude: 80.63, kind: "Branch and ATM", town: "Kandy" }, { latitude: 7.49, longitude: 80.36, kind: "Branch and ATM", town: "Kurunegala" }, { latitude: 5.95, longitude: 80.54, kind: "Branch and ATM", town: "Matara" }, { latitude: 7.21, longitude: 79.84, kind: "Branch and ATM", town: "Negombo" }, { latitude: 6.95, longitude: 80.79, kind: "Branch and ATM", town: "Nuwara Eliya" }, { latitude: 6.68, longitude: 80.4, kind: "Branch and ATM", town: "Ratnapura" }, { latitude: 8.57, longitude: 81.22, kind: "Branch and ATM", town: "Trincomalee" }, { latitude: 8.75, longitude: 80.5, kind: "Branch and ATM", town: "Vavuniya" }];

const COAST: readonly Point[] = [[9.82, 80.23], [9.5, 80.52], [9.27, 80.84], [8.98, 80.95], [8.6, 81.24], [8.3, 81.4], [7.95, 81.56], [7.72, 81.72], [7.3, 81.87], [6.85, 81.85], [6.5, 81.72], [6.2, 81.35], [6.08, 81.08], [5.98, 80.8], [5.9, 80.58], [5.95, 80.35], [6.05, 80.16], [6.4, 79.98], [6.9, 79.83], [7.3, 79.8], [7.65, 79.76], [8.05, 79.7], [8.3, 79.74], [8.35, 79.9], [8.65, 79.9], [8.95, 79.88], [9.1, 80.02], [9.4, 80.05], [9.52, 80.1], [9.62, 79.88], [9.8, 79.98]];

type Point = readonly [number, number];

export interface Branch {
  readonly latitude: number;
  readonly longitude: number;

  readonly kind: "ATM" | "Branch and ATM";
  readonly town: string;
}

export const coastPath = (): string => {
  const points = COAST.map(([latitude, longitude]) => pointOf(latitude, longitude));
  const middles = points.map((point, i) => middleOf(point, points[(i + 1) % points.length] ?? point));
  return `M${middles.at(-1)?.join(" ")}${points.map((point, i) => `Q${point.join(" ")} ${middles[i]?.join(" ")}`).join("")}Z`;
};

export const pointOf = (latitude: number, longitude: number): Point => [(longitude - 79.55) * 158, (9.95 - latitude) * 160];

const middleOf = ([x, y]: Point, [nextX, nextY]: Point): Point => [(x + nextX) / 2, (y + nextY) / 2];

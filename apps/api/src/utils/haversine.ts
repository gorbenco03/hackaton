export function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

const DEFAULT_LAT = 44.4268; // Bucharest fallback
const DEFAULT_LNG = 26.1025;

export function clusterByProximity<T extends { latitude: number | null; longitude: number | null }>(
  users: T[],
  radiusKm: number = 15
): T[][] {
  if (users.length === 0) return [];

  // Users without coordinates get the default location so they are always included
  const normalised = users.map((u) => ({
    user: u,
    lat: u.latitude ?? DEFAULT_LAT,
    lng: u.longitude ?? DEFAULT_LNG,
  }));

  const visited = new Set<number>();
  const clusters: T[][] = [];

  for (let i = 0; i < normalised.length; i++) {
    if (visited.has(i)) continue;
    const cluster: T[] = [normalised[i].user];
    visited.add(i);
    for (let j = i + 1; j < normalised.length; j++) {
      if (visited.has(j)) continue;
      const dist = haversineKm(
        normalised[i].lat, normalised[i].lng,
        normalised[j].lat, normalised[j].lng,
      );
      if (dist <= radiusKm) {
        cluster.push(normalised[j].user);
        visited.add(j);
      }
    }
    clusters.push(cluster);
  }

  return clusters;
}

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

export function clusterByProximity<T extends { latitude: number | null; longitude: number | null }>(
  users: T[],
  radiusKm: number = 15
): T[][] {
  const validUsers = users.filter((u) => u.latitude != null && u.longitude != null);
  const visited = new Set<number>();
  const clusters: T[][] = [];

  for (let i = 0; i < validUsers.length; i++) {
    if (visited.has(i)) continue;
    const cluster: T[] = [validUsers[i]];
    visited.add(i);
    for (let j = i + 1; j < validUsers.length; j++) {
      if (visited.has(j)) continue;
      const dist = haversineKm(
        validUsers[i].latitude!,
        validUsers[i].longitude!,
        validUsers[j].latitude!,
        validUsers[j].longitude!
      );
      if (dist <= radiusKm) {
        cluster.push(validUsers[j]);
        visited.add(j);
      }
    }
    clusters.push(cluster);
  }

  return clusters;
}

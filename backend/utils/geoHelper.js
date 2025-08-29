// Calculate distance between two points
exports.getDistance = (lat1, lon1, lat2, lon2) => {
  // Haversine formula to calculate distance
  const R = 6371; // Earth's radius in kilometers
  const dLat = deg2rad(lat2 - lat1);
  const dLon = deg2rad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c; // Distance in kilometers
  
  return distance;
};

// Convert degrees to radians
const deg2rad = (deg) => {
  return deg * (Math.PI / 180);
};

// Get nearby coordinates
exports.getNearbyCoordinates = (lat, lng, radiusInKm) => {
  const earthRadius = 6371; // Earth's radius in kilometers
  
  // Convert latitude and longitude from degrees to radians
  const latRad = (lat * Math.PI) / 180;
  const lngRad = (lng * Math.PI) / 180;
  
  // Angular distance in radians
  const angularDistance = radiusInKm / earthRadius;
  
  // Calculate min and max latitudes
  const minLat = latRad - angularDistance;
  const maxLat = latRad + angularDistance;
  
  // Calculate min and max longitudes
  const deltaLng = Math.asin(Math.sin(angularDistance) / Math.cos(latRad));
  const minLng = lngRad - deltaLng;
  const maxLng = lngRad + deltaLng;
  
  // Convert back to degrees
  return {
    minLat: (minLat * 180) / Math.PI,
    maxLat: (maxLat * 180) / Math.PI,
    minLng: (minLng * 180) / Math.PI,
    maxLng: (maxLng * 180) / Math.PI
  };
};

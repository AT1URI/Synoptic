export { resolveHudRailLayout } from './ui/panelRailGeometry.js';

/** Normalize a heading into the [0, 360) range. */
export function normalizeHeading(value) {
  if (!Number.isFinite(value)) return 0;
  return ((value % 360) + 360) % 360;
}

/** Advance a displayed heading along the shortest arc without exceeding a slew rate. */
export function slewHeading(current, target, maxStepDeg) {
  const from = normalizeHeading(current);
  const to = normalizeHeading(target);
  if (!Number.isFinite(maxStepDeg) || maxStepDeg <= 0) return from;
  const delta = ((to - from + 540) % 360) - 180;
  const step = Math.max(-maxStepDeg, Math.min(maxStepDeg, delta));
  return normalizeHeading(from + step);
}

/**
 * Return a bounded cockpit-anchor correction for one render step.
 *
 * The cockpit advances inertially from the aircraft's reported course/speed,
 * then uses this amount to converge on the layer's delayed display position.
 * Capping correction below forward speed prevents a late feed fix from
 * becoming a first-person surge or reversal while still removing drift.
 */
export function cockpitAnchorCorrectionStep(distanceM, speedMps, dtSec) {
  if (
    !Number.isFinite(distanceM) ||
    distanceM <= 0 ||
    !Number.isFinite(dtSec) ||
    dtSec <= 0
  )
    return 0;
  const dt = Math.min(0.1, dtSec);
  const speed = Number.isFinite(speedMps) ? Math.max(0, speedMps) : 0;
  const eased = distanceM * (1 - Math.exp(-1.25 * dt));
  const correctionRateMps = Math.max(0.75, speed * 0.22);
  return Math.min(distanceM, eased, correctionRateMps * dt);
}

/** Return whether a throttled cockpit presentation update is due. */
export function cockpitUiUpdateDue(nowMs, lastUpdateMs, intervalMs) {
  if (!Number.isFinite(nowMs) || !Number.isFinite(intervalMs) || intervalMs < 0)
    return false;
  if (
    !Number.isFinite(lastUpdateMs) ||
    lastUpdateMs <= 0 ||
    nowMs < lastUpdateMs
  )
    return true;
  return nowMs - lastUpdateMs >= intervalMs;
}

/** Return whether the bounded rendered-surface acquisition window has elapsed. */
export function cockpitSurfaceWaitExpired(nowMs, startedMs, timeoutMs = 5000) {
  if (![nowMs, startedMs, timeoutMs].every(Number.isFinite) || timeoutMs < 0)
    return true;
  return nowMs - startedMs >= timeoutMs;
}

/**
 * Keep the cockpit camera above the shared rendered-surface floor.
 * Unknown floors preserve the proposed camera height.
 */
export function cockpitGroundSafeHeight(
  proposedHeightM,
  groundHeightM,
  clearanceM,
) {
  if (!Number.isFinite(proposedHeightM)) return proposedHeightM;
  if (!Number.isFinite(groundHeightM)) return proposedHeightM;
  const clearance = Number.isFinite(clearanceM) ? Math.max(0, clearanceM) : 0;
  return Math.max(proposedHeightM, groundHeightM + clearance);
}

/**
 * Resolve the cockpit altitude readout without rewriting source aviation data.
 * Confirmed grounded contacts read zero feet; airborne contacts retain MSL.
 */
export function cockpitAltitudeDisplayFt(altitudeM, onGround) {
  if (onGround === true) return 0;
  return Number.isFinite(altitudeM) ? altitudeM / 0.3048 : null;
}

/** Round to clean IEEE-754 decimal precision without float representation noise. */
function cleanPrecision(value, decimals = 6) {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

/** Convert Celsius to Fahrenheit with NaN/non-finite guard and IEEE-754 precision smoothing. */
export function celsiusToFahrenheit(c) {
  if (!Number.isFinite(c)) return null;
  return cleanPrecision((c * 9) / 5 + 32);
}

/** Convert Fahrenheit to Celsius with NaN/non-finite guard and IEEE-754 precision smoothing. */
export function fahrenheitToCelsius(f) {
  if (!Number.isFinite(f)) return null;
  return cleanPrecision(((f - 32) * 5) / 9);
}

/** Convert Celsius to Kelvin, clamping unphysical temperatures below absolute zero. */
export function celsiusToKelvin(c) {
  if (!Number.isFinite(c)) return null;
  return cleanPrecision(Math.max(0, c + 273.15));
}

/** Convert hectopascals (hPa) to inches of mercury (inHg). */
export function hpaToInHg(hpa) {
  if (!Number.isFinite(hpa) || hpa < 0) return null;
  return cleanPrecision(hpa * 0.029529983071445, 4);
}

/** Convert inches of mercury (inHg) to hectopascals (hPa). */
export function inHgToHpa(inHg) {
  if (!Number.isFinite(inHg) || inHg < 0) return null;
  return cleanPrecision(inHg / 0.029529983071445, 2);
}

/** Convert knots to meters per second. */
export function knotsToMps(knots) {
  if (!Number.isFinite(knots) || knots < 0) return null;
  return cleanPrecision(knots * 0.514444);
}

/** Convert meters per second to knots. */
export function mpsToKnots(mps) {
  if (!Number.isFinite(mps) || mps < 0) return null;
  return cleanPrecision(mps / 0.514444);
}

/** Convert knots to kilometers per hour (1 kt = 1.852 km/h). */
export function knotsToKmh(knots) {
  if (!Number.isFinite(knots) || knots < 0) return null;
  return cleanPrecision(knots * 1.852, 2);
}

/** Convert kilometers per hour to knots. */
export function kmhToKnots(kmh) {
  if (!Number.isFinite(kmh) || kmh < 0) return null;
  return cleanPrecision(kmh / 1.852, 2);
}

/** Convert meters to international nautical miles (1 NM = 1852 meters). */
export function metersToNauticalMiles(meters) {
  if (!Number.isFinite(meters) || meters < 0) return null;
  return cleanPrecision(meters / 1852, 4);
}

/** Convert international nautical miles to meters. */
export function nauticalMilesToMeters(nm) {
  if (!Number.isFinite(nm) || nm < 0) return null;
  return cleanPrecision(nm * 1852, 2);
}

/** Convert feet to meters (1 ft = 0.3048 m). */
export function feetToMeters(feet) {
  if (!Number.isFinite(feet)) return null;
  return cleanPrecision(feet * 0.3048, 4);
}

/** Convert meters to feet. */
export function metersToFeet(meters) {
  if (!Number.isFinite(meters)) return null;
  return cleanPrecision(meters / 0.3048, 4);
}

/** Convert feet per minute (fpm) to meters per second (mps). */
export function feetPerMinuteToMps(fpm) {
  if (!Number.isFinite(fpm)) return null;
  return cleanPrecision(fpm * 0.00508, 4);
}

/** Convert meters per second (mps) to feet per minute (fpm). */
export function mpsToFeetPerMinute(mps) {
  if (!Number.isFinite(mps)) return null;
  return cleanPrecision(mps / 0.00508, 2);
}

/** Convert knots to statute miles per hour (mph). */
export function knotsToMph(knots) {
  if (!Number.isFinite(knots) || knots < 0) return null;
  return cleanPrecision(knots * 1.150779, 3);
}

/** Convert statute miles per hour (mph) to knots. */
export function mphToKnots(mph) {
  if (!Number.isFinite(mph) || mph < 0) return null;
  return cleanPrecision(mph / 1.150779, 3);
}

/** Compute coordinated turn radius in meters given ground speed in knots and bank angle in degrees. */
export function turnRadiusMeters(speedKt, bankAngleDeg) {
  if (!Number.isFinite(speedKt) || !Number.isFinite(bankAngleDeg)) return null;
  if (speedKt <= 0 || bankAngleDeg <= 0 || bankAngleDeg >= 90) return null;
  const speedMps = speedKt * 0.5144444444444445;
  const rad = (bankAngleDeg * Math.PI) / 180;
  const radius = (speedMps * speedMps) / (9.80665 * Math.tan(rad));
  return cleanPrecision(radius, 1);
}

/** Compute rate of turn in degrees per second for a coordinated turn given airspeed in knots and bank angle in degrees. */
export function rateOfTurnDegPerSec(speedKt, bankAngleDeg) {
  if (!Number.isFinite(speedKt) || !Number.isFinite(bankAngleDeg)) return null;
  if (speedKt <= 0 || bankAngleDeg <= 0 || bankAngleDeg >= 90) return null;
  const speedMps = speedKt * 0.5144444444444445;
  const rad = (bankAngleDeg * Math.PI) / 180;
  const omegaRadPerSec = (9.80665 * Math.tan(rad)) / speedMps;
  return cleanPrecision((omegaRadPerSec * 180) / Math.PI, 2);
}

/** Convert true airspeed in knots to Mach number given outside air temperature in Celsius (defaults to standard sea level 15°C). */
export function trueAirspeedToMach(speedKt, tempC = 15) {
  if (!Number.isFinite(speedKt) || !Number.isFinite(tempC)) return null;
  if (speedKt < 0 || tempC < -273.15) return null;
  const speedMps = speedKt * 0.5144444444444445;
  const tempK = tempC + 273.15;
  // Speed of sound a = sqrt(gamma * R * T) ≈ 20.0468 * sqrt(T_K)
  const speedOfSoundMps = Math.sqrt(1.4 * 287.05 * tempK);
  return cleanPrecision(speedMps / speedOfSoundMps, 3);
}

/** Compute flight/glide path angle in degrees given vertical speed in feet per minute and ground speed in knots. */
export function glidePathAngleDeg(verticalSpeedFpm, groundSpeedKt) {
  if (!Number.isFinite(verticalSpeedFpm) || !Number.isFinite(groundSpeedKt))
    return null;
  if (groundSpeedKt <= 0) return null;
  const vertSpeedMps = verticalSpeedFpm * 0.00508;
  const groundSpeedMps = groundSpeedKt * 0.5144444444444445;
  const angleRad = Math.atan2(vertSpeedMps, groundSpeedMps);
  return cleanPrecision((angleRad * 180) / Math.PI, 2);
}

/** Compute headwind/tailwind and crosswind components in knots given wind and runway/heading directions. */
export function crosswindComponents(windSpeedKt, windDirectionDeg, headingDeg) {
  if (
    !Number.isFinite(windSpeedKt) ||
    !Number.isFinite(windDirectionDeg) ||
    !Number.isFinite(headingDeg)
  )
    return null;
  if (windSpeedKt < 0) return null;
  const angleRad = ((windDirectionDeg - headingDeg) * Math.PI) / 180;
  const headwind = windSpeedKt * Math.cos(angleRad);
  const crosswind = windSpeedKt * Math.sin(angleRad);
  return {
    headwindKt: cleanPrecision(headwind, 1) || 0,
    crosswindKt: cleanPrecision(crosswind, 1) || 0,
  };
}

/** Compute pressure altitude in feet given indicated altitude and altimeter barometric pressure setting in inHg. */
export function pressureAltitudeFt(indicatedAltitudeFt, altimeterInHg = 29.92) {
  if (!Number.isFinite(indicatedAltitudeFt) || !Number.isFinite(altimeterInHg))
    return null;
  if (altimeterInHg <= 0) return null;
  const pa = indicatedAltitudeFt + (29.92126 - altimeterInHg) * 1000;
  return cleanPrecision(pa, 1);
}

/** Compute density altitude in feet given pressure altitude in feet and outside air temperature in Celsius. */
export function densityAltitudeFt(pressureAltFt, tempC) {
  if (!Number.isFinite(pressureAltFt) || !Number.isFinite(tempC)) return null;
  if (tempC < -273.15) return null;
  const isaTempC = 15 - 1.98 * (pressureAltFt / 1000);
  const da = pressureAltFt + 118.8 * (tempC - isaTempC);
  return cleanPrecision(da, 1);
}

/** Compute International Standard Atmosphere (ISA) temperature in Celsius at a given altitude in feet. */
export function isaTemperatureCelsius(altitudeFt) {
  if (!Number.isFinite(altitudeFt)) return null;
  const h = Math.max(0, altitudeFt);
  if (h <= 36089.24) {
    return cleanPrecision(15 - 0.0019812 * h, 2);
  }
  return -56.5;
}

/** Compute International Standard Atmosphere (ISA) static pressure in hPa at a given altitude in feet. */
export function isaPressureHpa(altitudeFt) {
  if (!Number.isFinite(altitudeFt)) return null;
  const h = Math.max(0, altitudeFt);
  if (h <= 36089.24) {
    const p = 1013.25 * (1 - 6.8755856e-6 * h) ** 5.2559;
    return cleanPrecision(p, 2);
  }
  const p = 226.32 * Math.exp(-0.000048063 * (h - 36089.24));
  return cleanPrecision(p, 2);
}

/** Convert Mach number to True Airspeed (TAS) in knots at a given altitude in feet using ISA temperature. */
export function trueAirspeedFromMach(mach, altitudeFt = 0) {
  if (!Number.isFinite(mach) || !Number.isFinite(altitudeFt) || mach < 0)
    return null;
  const tempC = isaTemperatureCelsius(altitudeFt);
  if (tempC == null) return null;
  const tempK = tempC + 273.15;
  const speedOfSoundMps = Math.sqrt(1.4 * 287.05 * tempK);
  const speedOfSoundKt = speedOfSoundMps / 0.5144444444444445;
  return cleanPrecision(mach * speedOfSoundKt, 1);
}

/** Convert altitude in feet to an ICAO Flight Level code string if at or above transition altitude. */
export function altitudeFtToFlightLevel(altitudeFt, transitionAltFt = 18000) {
  if (!Number.isFinite(altitudeFt) || !Number.isFinite(transitionAltFt))
    return null;
  if (altitudeFt < transitionAltFt) return null;
  const flNum = Math.round(altitudeFt / 100);
  const flStr = String(Math.max(0, flNum)).padStart(3, '0');
  return `FL${flStr}`;
}

/** Parse an ICAO Flight Level string (e.g. 'FL350', 'fl080') into standard numeric pressure altitude in feet. */
export function flightLevelToAltitudeFt(flightLevelStr) {
  if (typeof flightLevelStr !== 'string') return null;
  const match = flightLevelStr
    .trim()
    .toUpperCase()
    .match(/^FL(\d{2,3})$/);
  if (!match) return null;
  const flNum = parseInt(match[1], 10);
  if (Number.isNaN(flNum)) return null;
  return flNum * 100;
}

/** Format the cockpit Context scope without overstating installation coverage. */
export function formatCockpitContextScope(
  subjectLabel,
  radiusM,
  installationCoverage = null,
) {
  const normalizedLabel =
    typeof subjectLabel === 'string'
      ? subjectLabel.trim() || '—'
      : Number.isFinite(subjectLabel)
        ? String(subjectLabel)
        : '—';
  const radiusKm =
    Number.isFinite(radiusM) && radiusM >= 0
      ? String(Math.round(radiusM / 1000))
      : '—';
  const coverage =
    typeof installationCoverage === 'string' ? installationCoverage.trim() : '';
  const base = `${normalizedLabel} · ${radiusKm} KM AIR/SEA WINDOW`;
  return coverage ? `${base} · INSTALLATIONS ${coverage}` : base;
}

/** Return seven 30-degree compass divisions centered on a heading. */
export function compassDivisions(heading) {
  const center = Math.round(normalizeHeading(heading) / 30) * 30;
  return [-90, -60, -30, 0, 30, 60, 90].map((offset) =>
    normalizeHeading(center + offset),
  );
}

/** Format a compass division as a cardinal/intercardinal label or degrees. */
export function formatCompassDivision(heading) {
  if (!Number.isFinite(heading)) return '---';
  const normalized = normalizeHeading(heading);
  const labels = new Map([
    [0, 'N'],
    [45, 'NE'],
    [90, 'E'],
    [135, 'SE'],
    [180, 'S'],
    [225, 'SW'],
    [270, 'W'],
    [315, 'NW'],
  ]);
  return (
    labels.get(normalized) || String(Math.round(normalized)).padStart(3, '0')
  );
}

/** Choose a readable altitude-tape interval for the current flight level. */
export function altitudeRulerStep(altitudeFt) {
  if (!Number.isFinite(altitudeFt)) return 500;
  const altitude = Math.max(0, altitudeFt);
  if (altitude < 5000) return 100;
  if (altitude < 15000) return 250;
  return 500;
}

/**
 * Return an odd number of altitude ticks whose fractional slots move smoothly
 * behind a fixed center pointer as altitude changes.
 */
export function altitudeRulerTicks(altitudeFt, count = 9) {
  if (!Number.isFinite(altitudeFt)) return [];
  const tickCount = Math.max(3, Math.floor(count) | 1);
  const altitude = Math.max(0, altitudeFt);
  const stepFt = altitudeRulerStep(altitude);
  const altitudeUnits = altitude / stepFt;
  const anchorUnits = Math.floor(altitudeUnits);
  const half = Math.floor(tickCount / 2);
  return Array.from({ length: tickCount }, (_, index) => {
    const tickUnits = anchorUnits + index - half;
    const slot = tickUnits - altitudeUnits;
    return {
      valueFt: Math.max(0, tickUnits * stepFt),
      slot,
      depth: Math.abs(slot),
      major: tickUnits % 2 === 0,
      stepFt,
    };
  });
}

/**
 * Return the horizontal inset needed to keep an altitude tick on a circular
 * keyhole rim. The tape places each slot at 8% of its diameter vertically.
 */
export function altitudeRulerCurveInset(slot) {
  if (!Number.isFinite(slot)) return 0;
  const normalizedY = Math.min(0.92, Math.abs(slot) * 0.16);
  return 1 - Math.sqrt(1 - normalizedY ** 2);
}

/** Render altitude-tape values as stable five-character flight-deck labels. */
export function formatAltitudeRulerTick(valueFt) {
  if (!Number.isFinite(valueFt)) return '-----';
  return String(Math.max(0, Math.round(valueFt))).padStart(5, '0');
}

/** Choose a readable speed-tape interval for the current ground speed. */
export function speedRulerStep(speedKt) {
  if (!Number.isFinite(speedKt)) return 25;
  const speed = Math.max(0, speedKt);
  if (speed < 100) return 10;
  if (speed < 300) return 20;
  return 25;
}

/** Return moving speed ticks behind a fixed current-speed pointer. */
export function speedRulerTicks(speedKt, count = 9) {
  if (!Number.isFinite(speedKt)) return [];
  const tickCount = Math.max(3, Math.floor(count) | 1);
  const speed = Math.max(0, speedKt);
  const stepKt = speedRulerStep(speed);
  const speedUnits = speed / stepKt;
  const anchorUnits = Math.floor(speedUnits);
  const half = Math.floor(tickCount / 2);
  return Array.from({ length: tickCount }, (_, index) => {
    const tickUnits = anchorUnits + index - half;
    const slot = tickUnits - speedUnits;
    return {
      valueKt: Math.max(0, tickUnits * stepKt),
      slot,
      depth: Math.abs(slot),
      major: tickUnits % 2 === 0,
      stepKt,
    };
  });
}

/** Render speed-tape values as stable three-character flight-deck labels. */
export function formatSpeedRulerTick(valueKt) {
  if (!Number.isFinite(valueKt)) return '---';
  return String(Math.max(0, Math.round(valueKt))).padStart(3, '0');
}

/** Return the initial great-circle bearing between two latitude/longitude points. */
export function bearingBetweenCoordinates(fromLat, fromLon, toLat, toLon) {
  if (![fromLat, fromLon, toLat, toLon].every(Number.isFinite)) return null;
  if (
    fromLat < -90 ||
    fromLat > 90 ||
    toLat < -90 ||
    toLat > 90 ||
    fromLon < -180 ||
    fromLon > 180 ||
    toLon < -180 ||
    toLon > 180
  ) {
    return null;
  }
  const φ1 = (fromLat * Math.PI) / 180;
  const φ2 = (toLat * Math.PI) / 180;
  const Δλ = ((toLon - fromLon) * Math.PI) / 180;
  const y = Math.sin(Δλ) * Math.cos(φ2);
  const x =
    Math.cos(φ1) * Math.sin(φ2) - Math.sin(φ1) * Math.cos(φ2) * Math.cos(Δλ);
  if (Math.abs(x) < 1e-12 && Math.abs(y) < 1e-12) return null;
  return normalizeHeading((Math.atan2(y, x) * 180) / Math.PI);
}

/**
 * Return the great-circle distance between two latitude/longitude points in meters using the haversine formula.
 * Returns null if any coordinate is non-finite or out of geographical bounds [-90, 90] / [-180, 180].
 */
export function distanceBetweenCoordinates(fromLat, fromLon, toLat, toLon) {
  if (![fromLat, fromLon, toLat, toLon].every(Number.isFinite)) return null;
  if (
    fromLat < -90 ||
    fromLat > 90 ||
    toLat < -90 ||
    toLat > 90 ||
    fromLon < -180 ||
    fromLon > 180 ||
    toLon < -180 ||
    toLon > 180
  ) {
    return null;
  }
  const R = 6371000;
  const φ1 = (fromLat * Math.PI) / 180;
  const φ2 = (toLat * Math.PI) / 180;
  const Δφ = ((toLat - fromLat) * Math.PI) / 180;
  const Δλ = ((toLon - fromLon) * Math.PI) / 180;
  const a =
    Math.sin(Δφ / 2) ** 2 + Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) ** 2;
  const c =
    2 *
    Math.atan2(
      Math.sqrt(Math.max(0, Math.min(1, a))),
      Math.sqrt(Math.max(0, 1 - a)),
    );
  return cleanPrecision(R * c, 2);
}

/**
 * Return the geodesic midpoint between two latitude/longitude points on the sphere.
 * Returns null if any coordinate is non-finite or out of geographical bounds.
 */
export function midpointCoordinates(fromLat, fromLon, toLat, toLon) {
  if (![fromLat, fromLon, toLat, toLon].every(Number.isFinite)) return null;
  if (
    fromLat < -90 ||
    fromLat > 90 ||
    toLat < -90 ||
    toLat > 90 ||
    fromLon < -180 ||
    fromLon > 180 ||
    toLon < -180 ||
    toLon > 180
  ) {
    return null;
  }
  const φ1 = (fromLat * Math.PI) / 180;
  const φ2 = (toLat * Math.PI) / 180;
  const Δλ = ((toLon - fromLon) * Math.PI) / 180;
  const Bx = Math.cos(φ2) * Math.cos(Δλ);
  const By = Math.cos(φ2) * Math.sin(Δλ);
  const φ3 = Math.atan2(
    Math.sin(φ1) + Math.sin(φ2),
    Math.sqrt((Math.cos(φ1) + Bx) ** 2 + By ** 2),
  );
  const λ3 = (fromLon * Math.PI) / 180 + Math.atan2(By, Math.cos(φ1) + Bx);
  const latDeg = cleanPrecision((φ3 * 180) / Math.PI, 6);
  const lonDeg = cleanPrecision((((λ3 * 180) / Math.PI + 540) % 360) - 180, 6);
  return { lat: latDeg, lon: lonDeg };
}

/**
 * Calculate the destination coordinate given a starting point, distance (meters), and initial bearing (degrees).
 * Returns { lat, lon } or null if parameters are non-finite or out of geographical bounds.
 */
export function destinationCoordinate(lat, lon, distanceM, bearingDeg) {
  if (![lat, lon, distanceM, bearingDeg].every(Number.isFinite)) return null;
  if (lat < -90 || lat > 90 || lon < -180 || lon > 180 || distanceM < 0)
    return null;
  const R = 6371000;
  const δ = distanceM / R;
  const θ = (normalizeHeading(bearingDeg) * Math.PI) / 180;
  const φ1 = (lat * Math.PI) / 180;
  const λ1 = (lon * Math.PI) / 180;

  const sinφ2 =
    Math.sin(φ1) * Math.cos(δ) + Math.cos(φ1) * Math.sin(δ) * Math.cos(θ);
  const φ2 = Math.asin(Math.max(-1, Math.min(1, sinφ2)));
  const y = Math.sin(θ) * Math.sin(δ) * Math.cos(φ1);
  const x = Math.cos(δ) - Math.sin(φ1) * Math.sin(φ2);
  const λ2 = λ1 + Math.atan2(y, x);

  const latDeg = cleanPrecision((φ2 * 180) / Math.PI, 6);
  const lonDeg = cleanPrecision((((λ2 * 180) / Math.PI + 540) % 360) - 180, 6);
  return { lat: latDeg, lon: lonDeg };
}

/** Return a target bearing relative to the current heading in the [-180, 180) range. */
export function relativeBearing(bearing, heading) {
  if (!Number.isFinite(bearing) || !Number.isFinite(heading)) return null;
  return (
    ((normalizeHeading(bearing) - normalizeHeading(heading) + 540) % 360) - 180
  );
}

/**
 * Resolve which flight layer owns the cockpit's tracked aircraft.
 *
 * Both layers can briefly describe a tracked aircraft during a cross-layer
 * handoff, so the viewer's normalized tracked identity (`gevTrackedId`) is the
 * tie-breaker — the same rule `militaryAwareness.currentTrackedFlightSubject`
 * uses. Layer precedence remains the fallback when no normalized identity is
 * available, so tracking paths that never stamp one keep working.
 * @param {object} [options] Candidate descriptors and the tracked identity.
 * @param {object|null} [options.civilian] `flightsLayer.getTrackedInfo()` result.
 * @param {object|null} [options.military] `militaryFlightsLayer.getTrackedInfo()` result.
 * @param {string} [options.trackedId] Normalized `<layerId>:<icao24>` tracked identity.
 * @returns {object|null} The owning layer's info stamped with its `layerId`.
 */
export function resolveTrackedAircraftInfo({
  civilian = null,
  military = null,
  trackedId = '',
} = {}) {
  const candidates = [];
  if (civilian) candidates.push({ ...civilian, layerId: 'flights' });
  if (military) candidates.push({ ...military, layerId: 'military' });
  if (!candidates.length) return null;
  const trackedKey = String(trackedId || '')
    .trim()
    .toLowerCase();
  if (trackedKey) {
    const owner = candidates.find((candidate) => {
      const candidateId = candidate.icao24 ?? candidate.id;
      if (candidateId == null || candidateId === '') return false;
      return (
        `${candidate.layerId}:${String(candidateId).trim()}`.toLowerCase() ===
        trackedKey
      );
    });
    if (owner) return owner;
  }
  return candidates[0];
}

/**
 * Decide how the cockpit Contact panel renders the current context snapshot.
 *
 * The panel hosts its own PREVIOUS/NEXT controls, so its visibility can only
 * depend on whether a snapshot exists — never on which subject that snapshot
 * happens to describe. Anything else strands the operator the moment NEXT
 * lands on a contact that is not the tracked aircraft.
 * @param {object} [options] Resolver inputs.
 * @param {object|null} [options.snapshot] `militaryAwareness.getContextSnapshot()` result.
 * @param {object|null} [options.info] Tracked aircraft info from the owning flight layer.
 * @returns {{visible: boolean, mode: string, subjectMatchesTracked: boolean,
 *   aircraftRelative: boolean, contactLost: boolean}}
 *   Panel visibility plus the per-field rendering rules for this frame.
 */
export function resolveCockpitContextReadout({
  snapshot = null,
  info = null,
} = {}) {
  if (!snapshot) {
    return {
      visible: false,
      mode: 'standby',
      subjectMatchesTracked: false,
      aircraftRelative: false,
      contactLost: false,
    };
  }
  const trackedId = info?.icao24 ?? info?.id;
  const subjectLayer = snapshot.subject?.layerId;
  const infoLayer = info?.layerId;
  const subjectId = snapshot.subject?.id;
  const subjectMatchesTracked =
    Boolean(subjectLayer && infoLayer && subjectLayer === infoLayer) &&
    subjectId != null &&
    String(subjectId).trim() !== '' &&
    trackedId != null &&
    String(trackedId).trim() !== '' &&
    String(subjectId).trim().toLowerCase() ===
      String(trackedId).trim().toLowerCase();
  // `subjectPresent` is absent on snapshots built before the presence signal
  // existed; only an explicit `false` means the subject left its source.
  const contactLost = snapshot.subjectPresent === false;
  return {
    visible: true,
    mode: contactLost ? 'lost' : subjectMatchesTracked ? 'tracked' : 'foreign',
    subjectMatchesTracked,
    // The nose-relative arrow and BRG readout are measured in the tracked
    // aircraft's own frame; every other value in that row is measured from the
    // subject. When they are not the same contact, rendering both live shows
    // one mixed-frame reading as a single measurement, so the aircraft-frame
    // half is dashed instead.
    aircraftRelative: subjectMatchesTracked,
    // A lost contact holds its last-known values: recomputing them against a
    // frozen position would present stale geometry as a live reading.
    contactLost,
  };
}

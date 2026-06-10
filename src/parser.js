/**
 * Forza Horizon / Forza Motorsport telemetry packet parser.
 *
 * Supports:
 *   - "Sled" format:     232 bytes (base telemetry only)
 *   - "Car Dash" format: 311 bytes (adds position, speed, lap data, inputs)
 *
 * In Forza settings: Settings > HUD and Gameplay > Data Out
 *   Set Data Out IP   = this machine's IP
 *   Set Data Out Port = UDP_PORT (default 7777)
 *   Data Out Packet Format = "Car Dash" (recommended) or "Sled"
 */

function readFloat(buf, offset) {
  return parseFloat(buf.readFloatLE(offset).toFixed(4));
}

function parseSled(buf) {
  return {
    isRaceOn:              buf.readInt32LE(0),
    timestampMs:           buf.readUInt32LE(4),
    engineMaxRpm:          readFloat(buf, 8),
    engineIdleRpm:         readFloat(buf, 12),
    currentEngineRpm:      readFloat(buf, 16),
    acceleration: {
      x: readFloat(buf, 20),
      y: readFloat(buf, 24),
      z: readFloat(buf, 28),
    },
    velocity: {
      x: readFloat(buf, 32),
      y: readFloat(buf, 36),
      z: readFloat(buf, 40),
    },
    angularVelocity: {
      x: readFloat(buf, 44),
      y: readFloat(buf, 48),
      z: readFloat(buf, 52),
    },
    yaw:   readFloat(buf, 56),
    pitch: readFloat(buf, 60),
    roll:  readFloat(buf, 64),
    suspension: {
      normTravelFl: readFloat(buf, 68),
      normTravelFr: readFloat(buf, 72),
      normTravelRl: readFloat(buf, 76),
      normTravelRr: readFloat(buf, 80),
      travelMetersFl: readFloat(buf, 196),
      travelMetersFr: readFloat(buf, 200),
      travelMetersRl: readFloat(buf, 204),
      travelMetersRr: readFloat(buf, 208),
    },
    tireSlipRatio: {
      fl: readFloat(buf, 84),
      fr: readFloat(buf, 88),
      rl: readFloat(buf, 92),
      rr: readFloat(buf, 96),
    },
    wheelRotationSpeed: {
      fl: readFloat(buf, 100),
      fr: readFloat(buf, 104),
      rl: readFloat(buf, 108),
      rr: readFloat(buf, 112),
    },
    wheelOnRumbleStrip: {
      fl: readFloat(buf, 116),
      fr: readFloat(buf, 120),
      rl: readFloat(buf, 124),
      rr: readFloat(buf, 128),
    },
    wheelInPuddleDepth: {
      fl: readFloat(buf, 132),
      fr: readFloat(buf, 136),
      rl: readFloat(buf, 140),
      rr: readFloat(buf, 144),
    },
    surfaceRumble: {
      fl: readFloat(buf, 148),
      fr: readFloat(buf, 152),
      rl: readFloat(buf, 156),
      rr: readFloat(buf, 160),
    },
    tireSlipAngle: {
      fl: readFloat(buf, 164),
      fr: readFloat(buf, 168),
      rl: readFloat(buf, 172),
      rr: readFloat(buf, 176),
    },
    tireCombinedSlip: {
      fl: readFloat(buf, 180),
      fr: readFloat(buf, 184),
      rl: readFloat(buf, 188),
      rr: readFloat(buf, 192),
    },
    carOrdinal:           buf.readInt32LE(212),
    carClass:             buf.readInt32LE(216),
    carPerformanceIndex:  buf.readInt32LE(220),
    drivetrainType:       buf.readInt32LE(224), // 0=FWD, 1=RWD, 2=AWD
    numCylinders:         buf.readInt32LE(228),
  };
}

function parseCarDash(buf, sled) {
  return {
    ...sled,
    position: {
      x: readFloat(buf, 232),
      y: readFloat(buf, 236),
      z: readFloat(buf, 240),
    },
    speedMps:          readFloat(buf, 244),
    speedKph:          parseFloat((readFloat(buf, 244) * 3.6).toFixed(2)),
    speedMph:          parseFloat((readFloat(buf, 244) * 2.23694).toFixed(2)),
    powerWatts:        readFloat(buf, 248),
    torqueNm:          readFloat(buf, 252),
    tireTemp: {
      fl: readFloat(buf, 256),
      fr: readFloat(buf, 260),
      rl: readFloat(buf, 264),
      rr: readFloat(buf, 268),
    },
    boost:             readFloat(buf, 272),
    fuel:              readFloat(buf, 276),
    distanceTraveled:  readFloat(buf, 280),
    lapTimes: {
      best:    readFloat(buf, 284),
      last:    readFloat(buf, 288),
      current: readFloat(buf, 292),
    },
    currentRaceTime:   readFloat(buf, 296),
    lapNumber:         buf.readUInt16LE(300),
    racePosition:      buf.readUInt8(302),
    inputs: {
      accel:    buf.readUInt8(303),
      brake:    buf.readUInt8(304),
      clutch:   buf.readUInt8(305),
      handBrake: buf.readUInt8(306),
      gear:     buf.readUInt8(307),
      steer:    buf.readInt8(308),
    },
    normalizedDrivingLine:       buf.readInt8(309),
    normalizedAIBrakeDifference: buf.readInt8(310),
  };
}

function parse(buffer) {
  if (buffer.length < 232) return null;

  const sled = parseSled(buffer);

  if (buffer.length >= 311) {
    return { format: 'CarDash', ...parseCarDash(buffer, sled) };
  }

  return { format: 'Sled', ...sled };
}

module.exports = { parse };

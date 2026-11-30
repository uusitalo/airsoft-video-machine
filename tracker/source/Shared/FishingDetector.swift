import Foundation

// (1.14.0) Fishing: casts and reeling from the wrist's movement.
//
// Fed ten times a second with the body movement of the wrist (see RecoilDetector: `act` RMS and its signed mean, in g).
//  • A cast is one hard swing: movement over the threshold, then nothing like it for 3 s.
//  • Reeling is a steady turning of the hand: the signed movement repeats itself 0.8–3.3 times a second for a while,
//    while you are not walking (steps look the same to the wrist). Turns ≈ time × how fast it repeats.
// The watch on the casting arm counts casts best; on the hand that turns the reel it counts reeling best.

public struct ReelSpell: Equatable, Identifiable {
    public var id: Double { start }
    public var start: Double
    public var end: Double
    public var turns: Double
    public var duration: Double { end - start }
}

public struct CastEvent: Equatable { public var t: Double; public var g: Double; public var by: String? }

public final class FishingDetector {
    public struct Config {
        public var castThreshold = 0.9      // g (RMS of body movement in a 0.1 s window)
        public var castGap = 3.0            // s between casts
        public var reelMin = 0.03           // g: less is a still hand
        public var reelMax = 0.55           // g: more is not reeling
        public var periodic = 0.5           // how well the movement must repeat itself (0…1)
        public init() {}

        public static func forSensitivity(_ s: Int) -> Config {
            var c = Config()
            switch s {
            case 0: c.castThreshold = 1.2; c.periodic = 0.6
            case 2: c.castThreshold = 0.7; c.periodic = 0.42
            default: break
            }
            return c
        }
    }

    public var onCast: ((Double, Double) -> Void)?              // (time, peak g)
    public var onReeling: ((Bool, Double) -> Void)?             // (started / stopped, time)
    public var onReelEnd: ((ReelSpell) -> Void)?
    /// Set from the step counter: steps per second now (walking looks like reeling to the wrist).
    public var stepsPerSecond = 0.0

    private let config: Config
    private var axes: [[Double]] = [[], [], []]
    private var times: [Double] = []
    private var lastWalk = -Double.infinity
    private var lastCast = -Double.infinity
    private var castPeak: (t: Double, g: Double)?
    private var lastEval = -Double.infinity
    private var yes = 0, no = 0
    private var reelStart: Double?
    private var turns = 0.0
    public private(set) var isReeling = false

    public init(config: Config = Config()) { self.config = config }

    /// One 0.1 s window: its start time, the RMS of the body movement (g) and the mean movement along x, y, z (g).
    public func process(t: Double, rms: Double, x: Double, y: Double, z: Double) {
        // casts: the peak of a hard swing
        if var p = castPeak {
            if rms > p.g { p.g = rms; castPeak = p }
            if t - p.t >= 0.5 {
                onCast?(p.t, p.g)
                lastCast = p.t
                castPeak = nil
                endReel(at: p.t)
            }
        } else if rms >= config.castThreshold, t - lastCast >= config.castGap {
            castPeak = (t, rms)
        }
        if stepsPerSecond > 0.7 { lastWalk = t }

        axes[0].append(x); axes[1].append(y); axes[2].append(z)
        times.append(t)
        if times.count > 30 {
            for k in 0..<3 { axes[k].removeFirst(axes[k].count - 30) }
            times.removeFirst(times.count - 30)
        }
        guard times.count == 30, t - lastEval >= 0.5 else { return }
        // a gap in the data: start over
        if let f = times.first, t - f > 4 { axes = [[], [], []]; times.removeAll(); return }
        lastEval = t

        // the axis that moves the most carries the turning
        var sd = 0.0, best = 0.0, bestLag = 0
        for k in 0..<3 {
            let m = axes[k].reduce(0, +) / 30
            let d = axes[k].map { $0 - m }
            let v = d.reduce(0) { $0 + $1 * $1 } / 30
            guard v > sd * sd else { continue }
            sd = v.squareRoot()
            best = 0; bestLag = 0
            for lag in 3...12 {
                var acc = 0.0
                for i in lag..<30 { acc += d[i] * d[i - lag] }
                let r = acc / (v * Double(30 - lag))
                if r > best { best = r; bestLag = lag }
            }
        }
        let walking = t - lastWalk < 4
        let periodic = sd >= config.reelMin && sd <= config.reelMax && best >= config.periodic
            && !walking && castPeak == nil && t - lastCast > 1.0
        if periodic {
            yes += 1; no = 0
            if isReeling { turns += 0.5 * 10 / Double(max(1, bestLag)) }
            if !isReeling && yes >= 2 {
                isReeling = true
                reelStart = t - 1.0
                turns = 1.0 * 10 / Double(max(1, bestLag))
                onReeling?(true, t - 1.0)
            }
        } else {
            no += 1; yes = 0
            if isReeling && no >= 3 { endReel(at: t - 2.5) }
        }
    }

    private func endReel(at t: Double) {
        guard isReeling, let s = reelStart else { return }
        isReeling = false
        reelStart = nil
        yes = 0; no = 0
        let end = max(s, t)
        onReeling?(false, end)
        if end - s >= 2 { onReelEnd?(ReelSpell(start: s, end: end, turns: turns)) }
        turns = 0
    }

    /// Call when the recording stops.
    public func finish(at t: Double) { endReel(at: t) }
}

public struct FishingSummary: Equatable {
    public var casts = 0
    public var reelSeconds = 0.0
    public var reelTurns = 0.0
    public var reels = 0
    public var fish = 0
    public var bites = 0
    public var castsPerFish: Double? { fish > 0 ? Double(casts) / Double(fish) : nil }
}

public extension Session {
    var isFishing: Bool { header.activity == ActivityKind.fishing.rawValue }

    var fishing: FishingSummary {
        var f = FishingSummary()
        f.casts = casts.count
        f.reels = reels.count
        f.reelSeconds = reels.reduce(0) { $0 + $1.duration }
        f.reelTurns = reels.reduce(0) { $0 + $1.turns }
        f.fish = markers.filter { $0.type == MarkerType.fish.rawValue }.count
        f.bites = markers.filter { $0.type == MarkerType.bite.rawValue }.count
        return f
    }
}

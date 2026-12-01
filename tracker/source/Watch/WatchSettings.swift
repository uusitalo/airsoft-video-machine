import Foundation

enum WatchSettings {
    enum Keys {
        static let team = "team"
        static let maxHR = "maxHR"
        static let gpsMode = "gpsMode"              // "best" or "saver"
        // (1.17.0) power
        static let liveHeartbeat = "powerLiveHeartbeat"   // the moving heartbeat line behind the numbers
        static let liveFeed = "powerLiveFeed"             // live data to the iPhone app
        static let fastMotion = "powerFastMotion"         // the 800 Hz wrist sensor (else 100 Hz)
        static let batterySaver = "powerBatterySaver"     // everything below at its thriftiest
        static let screenDoubleTap = "screenDoubleTapHighlight"   // (1.18.1) double-tap the screen = Highlight
        static let wristShots = "wristShots"
        static let shotSensitivity = "shotSensitivity"
        static let rodHand = "fishingRodHand"          // (1.15.0) "left" / "right": the hand that holds the rod
        static let twoHandCast = "fishingTwoHandCast"
        static let castLevel = "fishingCastLevel"      // (1.15.1) 1 only hard casts … 5 gentle flicks too
        static let doubleTap = "doubleTapAction"    // MarkerType raw value
        static let activeSession = "activeSessionID"
        static let phoneCompass = "usePhoneCompass"
    }

    static func registerDefaults() {
        UserDefaults.standard.register(defaults: [
            Keys.team: Team.none.rawValue,
            Keys.maxHR: 190,
            Keys.gpsMode: "best",
            Keys.liveHeartbeat: true,
            Keys.liveFeed: true,
            Keys.fastMotion: true,
            Keys.batterySaver: false,
            Keys.screenDoubleTap: true,
            Keys.wristShots: true,
            Keys.rodHand: "right",
            Keys.twoHandCast: true,
            Keys.castLevel: 3,
            Keys.shotSensitivity: 1,
            Keys.doubleTap: MarkerType.highlight.rawValue,
            Keys.phoneCompass: true,
        ])
    }

    static var team: Team { Team(rawValue: UserDefaults.standard.string(forKey: Keys.team) ?? "") ?? .none }
    static var maxHR: Int { max(120, UserDefaults.standard.integer(forKey: Keys.maxHR)) }
    static var batterySaver: Bool { UserDefaults.standard.bool(forKey: Keys.batterySaver) }
    static var gpsBest: Bool { !batterySaver && UserDefaults.standard.string(forKey: Keys.gpsMode) != "saver" }
    static var liveHeartbeat: Bool { !batterySaver && UserDefaults.standard.bool(forKey: Keys.liveHeartbeat) }
    static var liveFeed: Bool { !batterySaver && UserDefaults.standard.bool(forKey: Keys.liveFeed) }
    static var fastMotion: Bool { !batterySaver && UserDefaults.standard.bool(forKey: Keys.fastMotion) }
    static var rodHand: String { UserDefaults.standard.string(forKey: Keys.rodHand) ?? "right" }
    /// (1.16.0) What the teaching mode learned (nil: not taught – the sensitivity setting is used).
    static var taught: FishingTeaching? {
        get { UserDefaults.standard.data(forKey: "fishingTaught").flatMap { try? JSONDecoder().decode(FishingTeaching.self, from: $0) } }
        set {
            if let v = newValue, let d = try? JSONEncoder().encode(v) { UserDefaults.standard.set(d, forKey: "fishingTaught") }
            else { UserDefaults.standard.removeObject(forKey: "fishingTaught") }
        }
    }
    static var castLevel: Int { max(1, min(5, UserDefaults.standard.integer(forKey: Keys.castLevel))) }
    static var twoHandCast: Bool { UserDefaults.standard.bool(forKey: Keys.twoHandCast) }
    static var wristShots: Bool { UserDefaults.standard.bool(forKey: Keys.wristShots) }
    static var shotSensitivity: Int { UserDefaults.standard.integer(forKey: Keys.shotSensitivity) }
    static var phoneCompass: Bool { UserDefaults.standard.bool(forKey: Keys.phoneCompass) }
    static var doubleTapMarker: MarkerType {
        MarkerType(rawValue: UserDefaults.standard.string(forKey: Keys.doubleTap) ?? "") ?? .highlight
    }
}

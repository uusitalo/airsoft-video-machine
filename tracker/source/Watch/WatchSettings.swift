import Foundation

enum WatchSettings {
    enum Keys {
        static let team = "team"
        static let maxHR = "maxHR"
        static let gpsMode = "gpsMode"              // "best" or "saver"
        static let wristShots = "wristShots"
        static let shotSensitivity = "shotSensitivity"
        static let doubleTap = "doubleTapAction"    // MarkerType raw value
        static let activeSession = "activeSessionID"
        static let phoneCompass = "usePhoneCompass"
    }

    static func registerDefaults() {
        UserDefaults.standard.register(defaults: [
            Keys.team: Team.none.rawValue,
            Keys.maxHR: 190,
            Keys.gpsMode: "best",
            Keys.wristShots: true,
            Keys.shotSensitivity: 1,
            Keys.doubleTap: MarkerType.highlight.rawValue,
            Keys.phoneCompass: true,
        ])
    }

    static var team: Team { Team(rawValue: UserDefaults.standard.string(forKey: Keys.team) ?? "") ?? .none }
    static var maxHR: Int { max(120, UserDefaults.standard.integer(forKey: Keys.maxHR)) }
    static var gpsBest: Bool { UserDefaults.standard.string(forKey: Keys.gpsMode) != "saver" }
    static var wristShots: Bool { UserDefaults.standard.bool(forKey: Keys.wristShots) }
    static var shotSensitivity: Int { UserDefaults.standard.integer(forKey: Keys.shotSensitivity) }
    static var phoneCompass: Bool { UserDefaults.standard.bool(forKey: Keys.phoneCompass) }
    static var doubleTapMarker: MarkerType {
        MarkerType(rawValue: UserDefaults.standard.string(forKey: Keys.doubleTap) ?? "") ?? .highlight
    }
}

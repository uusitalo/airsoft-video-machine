import Foundation

/// (1.20.0) How the watch's first game page looks. Each one has its own layout, not just other colours.
/// Chosen on the watch (Settings › Theme) or on the iPhone (Settings › Watch theme); the two stay in step.
public enum WatchTheme: String, CaseIterable, Identifiable, Codable {
    case glass, hud, stack, night

    public var id: String { rawValue }
    public static let key = "watchTheme"

    public var title: String {
        switch self {
        case .glass: return "Glass"
        case .hud: return "Tactical HUD"
        case .stack: return "Big numbers"
        case .night: return "Night ring"
        }
    }

    public var blurb: String {
        switch self {
        case .glass: return "Liquid Glass over the live heartbeat line, heart rate big in the middle."
        case .hud: return "Night-vision green head-up display: the clock big in the middle, readouts in the corners."
        case .stack: return "Workout-app style rows of large white numbers. No moving line – the lightest on the battery."
        case .night: return "Dim red for night games (keeps your night vision): heart rate inside a ring that fills up to your max."
        }
    }

    public var icon: String {
        switch self {
        case .glass: return "drop.fill"
        case .hud: return "viewfinder"
        case .stack: return "list.bullet.rectangle"
        case .night: return "moon.fill"
        }
    }

    public static var current: WatchTheme {
        WatchTheme(rawValue: UserDefaults.standard.string(forKey: key) ?? "") ?? .glass
    }
}

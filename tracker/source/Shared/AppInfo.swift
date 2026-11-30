import Foundation

public enum AppInfo {
    public static let name = "AVM Tracker"

    /// Running version, e.g. "1.0.0 (1)". Shown in both apps so you can tell
    /// which build is installed.
    public static var version: String {
        let info = Bundle.main.infoDictionary
        let v = info?["CFBundleShortVersionString"] as? String ?? "dev"
        return v
    }

    public static var versionWithBuild: String {
        let b = Bundle.main.infoDictionary?["CFBundleVersion"] as? String
        return b.map { "\(version) (\($0))" } ?? version
    }
}

public enum Team: String, CaseIterable, Identifiable {
    case none, red, yellow, blue
    public var id: String { rawValue }
    public var title: String { self == .none ? "No team" : rawValue.capitalized }
}

public enum MarkerType: String, CaseIterable, Identifiable {
    case hit, kill, highlight, note
    public var id: String { rawValue }
    public var title: String {
        switch self {
        case .hit: return "Hit"
        case .kill: return "Kill"
        case .highlight: return "Highlight"
        case .note: return "Note"
        }
    }
    public var symbol: String {
        switch self {
        case .hit: return "burst.fill"
        case .kill: return "scope"
        case .highlight: return "star.fill"
        case .note: return "flag.fill"
        }
    }
}

public enum ActivityKind: String, CaseIterable, Identifiable {
    case airsoft
    case indoor = "airsoft-indoor"      // (1.5.0) airsoft in a hall: GPS off, path from steps
    case fishing, walk
    public var id: String { rawValue }
    public var isAirsoft: Bool { self == .airsoft || self == .indoor }
    public var isIndoor: Bool { self == .indoor }
    public var title: String {
        switch self {
        case .airsoft: return "Airsoft"
        case .indoor: return "Airsoft indoor"
        case .fishing: return "Fishing"
        case .walk: return "Walk"
        }
    }
    public var symbol: String {
        switch self {
        case .airsoft: return "scope"
        case .indoor: return "building.2.fill"
        case .fishing: return "fish.fill"
        case .walk: return "figure.walk"
        }
    }
}

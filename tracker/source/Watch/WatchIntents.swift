import Foundation
import AppIntents

// Shortcuts actions on the watch. Put one on the Action button (Ultra), a
// Smart Stack shortcut, or run it with Siri.

enum MarkerAppEnum: String, AppEnum, CaseIterable {
    case hit, kill, highlight, note

    static let typeDisplayRepresentation: TypeDisplayRepresentation = "Marker"
    static let caseDisplayRepresentations: [MarkerAppEnum: DisplayRepresentation] = [
        .hit: "Hit", .kill: "Kill", .highlight: "Highlight", .note: "Note",
    ]

    var marker: MarkerType { MarkerType(rawValue: rawValue) ?? .highlight }
}

enum WatchIntentError: Error, CustomLocalizedStringResourceConvertible {
    case notRecording
    var localizedStringResource: LocalizedStringResource { "No AVM Tracker session is recording." }
}

struct StartAirsoftIntent: AppIntent {
    static let title: LocalizedStringResource = "Start Airsoft"
    static let description = IntentDescription("Starts recording an airsoft game in AVM Tracker.")
    static let openAppWhenRun = true

    @MainActor
    func perform() async throws -> some IntentResult {
        let m = WorkoutManager.shared
        if m.phase == .idle || m.phase == .summary { m.start(.airsoft) }
        return .result()
    }
}

struct AddMarkerIntent: AppIntent {
    static let title: LocalizedStringResource = "Add Marker"
    static let description = IntentDescription("Adds a Hit, Kill, Highlight or Note marker to the running game.")

    @Parameter(title: "Marker", default: .highlight)
    var marker: MarkerAppEnum

    @MainActor
    func perform() async throws -> some IntentResult & ProvidesDialog {
        let m = WorkoutManager.shared
        guard m.phase == .running || m.phase == .paused else { throw WatchIntentError.notRecording }
        m.mark(marker.marker, by: "shortcut")
        return .result(dialog: "\(marker.marker.title)")
    }
}

struct ToggleRoundIntent: AppIntent {
    static let title: LocalizedStringResource = "Start or End Round"
    static let description = IntentDescription("Game on / Game over: starts the next round, or ends the running one.")

    @MainActor
    func perform() async throws -> some IntentResult & ProvidesDialog {
        let m = WorkoutManager.shared
        guard m.phase == .running || m.phase == .paused else { throw WatchIntentError.notRecording }
        m.toggleRound()
        let text = m.inRound ? "Game on – round \(m.roundNumber)" : "Game over"
        return .result(dialog: "\(text)")
    }
}

struct AVMWatchShortcuts: AppShortcutsProvider {
    static var appShortcuts: [AppShortcut] {
        AppShortcut(intent: StartAirsoftIntent(),
                    phrases: ["Start airsoft in \(.applicationName)", "Start \(.applicationName)"],
                    shortTitle: "Start Airsoft", systemImageName: "scope")
        AppShortcut(intent: AddMarkerIntent(),
                    phrases: ["Mark it in \(.applicationName)", "Add \(.applicationName) marker"],
                    shortTitle: "Add marker", systemImageName: "star.fill")
        AppShortcut(intent: ToggleRoundIntent(),
                    phrases: ["Round in \(.applicationName)", "Game on in \(.applicationName)", "Peli käy in \(.applicationName)"],
                    shortTitle: "Start/end round", systemImageName: "flag.checkered")
    }
}

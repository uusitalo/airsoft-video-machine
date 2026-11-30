import SwiftUI
import WatchKit

final class WatchAppDelegate: NSObject, WKApplicationDelegate {
    func applicationDidFinishLaunching() {
        PhoneLink.shared.activate()
    }

    /// watchOS relaunches the app here if it quit while a workout was running.
    func handleActiveWorkoutRecovery() {
        WorkoutManager.shared.recover()
    }
}

@main
struct AVMTrackerWatchApp: App {
    @WKApplicationDelegateAdaptor(WatchAppDelegate.self) private var appDelegate
    @ObservedObject private var manager = WorkoutManager.shared
    @ObservedObject private var link = PhoneLink.shared

    init() {
        WatchSettings.registerDefaults()
    }

    var body: some Scene {
        WindowGroup {
            WatchRootView()
                .environmentObject(manager)
                .environmentObject(link)
        }
    }
}

struct WatchRootView: View {
    @EnvironmentObject private var manager: WorkoutManager

    var body: some View {
        Group {
            switch manager.phase {
            case .idle:
                StartView()
            case .starting:
                ProgressView("Starting…")
            case .running, .paused, .ending:
                SessionPagerView()
            case .summary:
                SummaryView()
            }
        }
        .onAppear { manager.launchHousekeeping() }
    }
}

import SwiftUI

struct SummaryView: View {
    @EnvironmentObject private var manager: WorkoutManager
    @EnvironmentObject private var link: PhoneLink

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 6) {
                Text(manager.sessionName).font(.system(.headline, design: .rounded))

                if let s = manager.summary {
                    // the big three
                    HStack(spacing: 4) {
                        bigTile(Fmt.duration(s.duration), "time", .yellow)
                        bigTile(Fmt.bpm(s.hrAvg), "avg bpm", ZoneColor.color(bpm: s.hrAvg ?? 0, maxHR: manager.maxHR))
                    }
                    HStack(spacing: 4) {
                        bigTile(Fmt.bpm(s.hrMax), "max bpm", .red)
                        bigTile(Fmt.km(s.distanceHealth ?? s.distanceGPS), "distance", .cyan)
                    }
                    WatchZoneStrip(zoneSeconds: s.zoneSeconds)
                    VStack(spacing: 3) {
                        row("HR readings", "\(s.hrSamples)")
                        if let kcal = s.kcal { row("Active", "\(Int(kcal)) kcal") }
                        row("Rounds", "\(s.rounds)")
                        row("Markers", "\(s.markers.values.reduce(0, +))")
                        if s.wristShots > 0 { row("Wrist shots", "\(s.wristShotsInGame) in game") }
                        if manager.activity == .fishing {
                            row("Casts", "\(manager.casts)")
                            row("Reeling", Fmt.duration(manager.reelSeconds))
                            row("Fish", "\(s.markers[MarkerType.fish.rawValue] ?? 0)")
                        }
                    }
                    .padding(8)
                    .background { RoundedRectangle(cornerRadius: 12, style: .continuous).fill(Color.white.opacity(0.08)) }
                } else {
                    ProgressView()
                }

                sendStatus
                    .font(.footnote)
                    .padding(.top, 4)

                if let e = manager.errorMessage {
                    Text(e).font(.caption2).foregroundStyle(.orange)
                }

                Button("Done") { manager.dismissSummary() }
                    .primaryGlassButton(.yellow)
                    .padding(.top, 4)
            }
        }
    }

    @ViewBuilder private var sendStatus: some View {
        if let id = manager.sessionID {
            if link.isSent(id) {
                Label("On iPhone", systemImage: "checkmark.circle.fill").foregroundStyle(.green)
            } else {
                Label("Sending to iPhone…", systemImage: "iphone.and.arrow.forward").foregroundStyle(.orange)
            }
        }
    }

    private func bigTile(_ value: String, _ label: String, _ color: Color) -> some View {
        VStack(alignment: .leading, spacing: 0) {
            Text(value).font(.system(size: 18, weight: .bold, design: .rounded)).monospacedDigit()
                .foregroundStyle(color).lineLimit(1).minimumScaleFactor(0.6)
            Text(label).font(.system(size: 10)).foregroundStyle(.secondary)
        }
        .padding(6)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background { RoundedRectangle(cornerRadius: 12, style: .continuous).fill(color.opacity(0.15)) }
    }

    private func row(_ title: String, _ value: String) -> some View {
        HStack {
            Text(title).foregroundStyle(.secondary)
            Spacer()
            Text(value).monospacedDigit()
        }
        .font(.footnote)
    }
}

struct WatchSettingsView: View {
    @AppStorage(WatchSettings.Keys.team) private var team = Team.none.rawValue
    @AppStorage(WatchSettings.Keys.maxHR) private var maxHR = 190
    @AppStorage(WatchSettings.Keys.gpsMode) private var gpsMode = "best"
    @AppStorage(WatchSettings.Keys.wristShots) private var wristShots = true
    @AppStorage(WatchSettings.Keys.shotSensitivity) private var sensitivity = 1
    @AppStorage(WatchSettings.Keys.doubleTap) private var quick = MarkerType.highlight.rawValue
    @AppStorage(WatchSettings.Keys.phoneCompass) private var phoneCompass = true

    var body: some View {
        List {
            Picker(selection: $team) {
                ForEach(Team.allCases) { t in Text(t.title).tag(t.rawValue) }
            } label: {
                Label { Text("Team") } icon: { Image(systemName: "flag.fill").foregroundStyle((Team(rawValue: team) ?? Team.none).color) }
            }

            Stepper(value: $maxHR, in: 140...220) {
                Label { Text("Max HR \(maxHR)") } icon: { Image(systemName: "heart.fill").foregroundStyle(.red) }
            }

            Picker(selection: $gpsMode) {
                Text("Every second").tag("best")
                Text("Battery saver").tag("saver")
            } label: {
                Label { Text("GPS") } icon: { Image(systemName: "location.fill").foregroundStyle(.green) }
            }

            Toggle(isOn: $phoneCompass) {
                Label { Text("iPhone compass") } icon: { Image(systemName: "location.north.line.fill").foregroundStyle(.blue) }
            }

            Toggle(isOn: $wristShots) {
                Label { Text("Wrist shot detection") } icon: { Image(systemName: "burst.fill").foregroundStyle(.orange) }
            }

            if wristShots {
                Picker(selection: $sensitivity) {
                    Text("Low").tag(0)
                    Text("Normal").tag(1)
                    Text("High").tag(2)
                } label: {
                    Label { Text("Shot sensitivity") } icon: { Image(systemName: "dial.medium.fill").foregroundStyle(.orange) }
                }
            }

            Picker(selection: $quick) {
                ForEach(MarkerType.list(for: .airsoft)) { t in Text(t.title).tag(t.rawValue) }
            } label: {
                Label { Text("Quick button / double tap") } icon: { Image(systemName: "star.fill").foregroundStyle(.yellow) }
            }

            Section {
                Text("iPhone compass: keep the phone upright in a chest pouch; it records which way you face. Wrist shots work best with gas blowback guns (recoil). Settings apply from the next session.")
                    .font(.caption2)
                    .foregroundStyle(.secondary)
                Text("\(AppInfo.name) \(AppInfo.versionWithBuild)")
                    .font(.caption2)
                    .foregroundStyle(.secondary)
            }
        }
        .navigationTitle("Settings")
    }
}

struct WatchSessionsView: View {
    @EnvironmentObject private var link: PhoneLink
    @EnvironmentObject private var manager: WorkoutManager
    @State private var files: [URL] = []

    var body: some View {
        List {
            if files.isEmpty {
                Text("No sessions on the watch.").foregroundStyle(.secondary)
            }
            ForEach(files, id: \.self) { url in
                let id = SessionFiles.id(of: url)
                let info = SessionFiles.headerInfo(url)
                Button {
                    link.forget(id)
                    link.send(url, id: id, name: info?.name ?? "Session")
                } label: {
                    HStack(spacing: 8) {
                        Image(systemName: link.isSent(id) ? "checkmark.circle.fill" : "iphone.and.arrow.forward")
                            .font(.system(size: 18))
                            .foregroundStyle(link.isSent(id) ? Color.green : Color.orange)
                        VStack(alignment: .leading, spacing: 2) {
                            Text(info?.name ?? id.prefix(8).description).font(.system(.footnote, design: .rounded).bold())
                            if let d = info?.start {
                                Text(d, style: .date).font(.caption2).foregroundStyle(.secondary)
                            }
                            Text(status(id))
                                .font(.caption2)
                                .foregroundStyle(link.isSent(id) ? Color.green : Color.orange)
                        }
                    }
                }
                .disabled(id == manager.sessionID && manager.phase != .idle && manager.phase != .summary)
            }
            .onDelete { offsets in
                let targets = offsets.map { files[$0] }
                for url in targets {
                    let id = SessionFiles.id(of: url)
                    if id == manager.sessionID && manager.phase != .idle && manager.phase != .summary { continue }
                    try? FileManager.default.removeItem(at: url)
                    link.forget(id)
                }
                reload()
            }

            Section {
                Text("Tap a session to send it to the iPhone again. Swipe left to delete it from the watch (keep it until the iPhone has it).")
                    .font(.caption2)
                    .foregroundStyle(.secondary)
            }
        }
        .navigationTitle("Sessions")
        .onAppear(perform: reload)
    }

    private func status(_ id: String) -> String {
        if link.isSent(id) { return "On iPhone" }
        if link.isSending(id) { return "Sending…" }
        return "Not sent – tap to send"
    }

    private func reload() {
        files = SessionFiles.all()
    }
}

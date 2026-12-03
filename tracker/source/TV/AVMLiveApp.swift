import SwiftUI
import MapKit

/// (1.23.0) AVM Live – the Apple TV app. For family and friends at home: the team's
/// players on the map with their way of the last 10 minutes, the kuulaportti.fi game
/// they are at, and (for those who allow it) heart rate, shots, hits, kills and round.
@main
struct AVMLiveApp: App {
    @StateObject private var store = LiveStore()
    @Environment(\.scenePhase) private var phase

    var body: some Scene {
        WindowGroup {
            Group {
                if store.code.isEmpty { CodeView() } else { LiveView() }
            }
            .environmentObject(store)
            .onAppear { store.start() }
            .onChange(of: phase) { _, p in
                if p == .active { store.start() } else { store.stop() }
            }
        }
    }
}

enum LiveColors {
    static func side(_ s: String) -> Color {
        switch s {
        case "red": return Color(red: 0.97, green: 0.30, blue: 0.30)
        case "yellow": return Color(red: 0.98, green: 0.80, blue: 0.08)
        case "blue": return Color(red: 0.22, green: 0.62, blue: 0.97)
        default: return Color(red: 0.40, green: 0.85, blue: 0.40)
        }
    }
    /// Heart-rate zone colour (the same five zones as the watch).
    static func zone(_ bpm: Double, max: Double?) -> Color {
        let p = bpm / Swift.max(120, max ?? 190)
        switch p {
        case ..<0.6: return .gray
        case ..<0.7: return .blue
        case ..<0.8: return .green
        case ..<0.9: return .orange
        default: return .red
        }
    }
    static let olive = Color(red: 74 / 255, green: 90 / 255, blue: 47 / 255)
}

/// Type the team code the players use in the iPhone app (Settings › Team map).
struct CodeView: View {
    @EnvironmentObject private var store: LiveStore
    @Environment(\.dismiss) private var dismiss
    @State private var text = ""

    var body: some View {
        VStack(spacing: 40) {
            Image(systemName: "dot.radiowaves.left.and.right").font(.system(size: 90)).foregroundStyle(.green)
            Text("AVM Live").font(.largeTitle.bold())
            Text("Follow an airsoft team live: where everyone is on the map, the game they play, and their heart rate and shots.\nType the team code the players use in the AVM Tracker iPhone app (Settings › Team map).")
                .font(.title3).foregroundStyle(.secondary).multilineTextAlignment(.center).frame(maxWidth: 1300)
            TextField("Team code", text: $text)
                .frame(width: 700)
                .onSubmit { if !LiveStore.clean(text).isEmpty { store.follow(text); dismiss() } }
            Button("Follow") { store.follow(text); dismiss() }
                .disabled(LiveStore.clean(text).isEmpty)
        }
        .padding(80)
    }
}

struct LiveView: View {
    @EnvironmentObject private var store: LiveStore
    @State private var camera: MapCameraPosition = .automatic
    @State private var askCode = false
    @State private var fitted = false
    @State private var lastFit = Date.distantPast
    @State private var lastCount = 0

    var body: some View {
        HStack(spacing: 0) {
            // (1.28.1) the map follows the players by itself; it no longer takes the remote's focus,
            // so the sidebar's buttons are always reachable
            map.disabled(true)
            sidebar
                .frame(width: 620)
                .background(.black.opacity(0.85))
                .focusSection()
        }
        .ignoresSafeArea()
        .onPlayPauseCommand { askCode = true }
        .onAppear {
            if store.players.isEmpty, let a = UserDefaults.standard.array(forKey: "lastArea") as? [Double], a.count == 4 {
                camera = .region(MKCoordinateRegion(center: CLLocationCoordinate2D(latitude: a[0], longitude: a[1]),
                                                    span: MKCoordinateSpan(latitudeDelta: a[2], longitudeDelta: a[3])))
            }
        }      // (1.28.1) Play/Pause on the remote: change the team code
        .onChange(of: store.players) { _, list in
            // follow the players: zoom to fit everyone when someone joins or leaves, and every 30 s (not on every step)
            if !fitted || list.count != lastCount || Date().timeIntervalSince(lastFit) > 30 { fit(list) }
            lastCount = list.count
        }
        .sheet(isPresented: $askCode) { CodeView() }
    }

    private var map: some View {
        Map(position: $camera) {
            ForEach(store.players) { p in
                if let t = store.trails[p.id], t.count > 1 {
                    MapPolyline(coordinates: t).stroke(LiveColors.side(p.side).opacity(0.7), lineWidth: 5)
                }
                Annotation(p.name, coordinate: p.coordinate, anchor: .center) {
                    let old = Date().timeIntervalSince(p.at) > 30
                    ZStack {
                        Circle().fill(LiveColors.side(p.side)).frame(width: 34, height: 34)
                        Circle().stroke(.white, lineWidth: 3).frame(width: 34, height: 34)
                        Text(String(p.name.prefix(1)).uppercased()).font(.system(size: 18, weight: .bold)).foregroundStyle(.white)
                    }
                    .opacity(old ? 0.45 : 1)
                }
            }
        }
        .mapStyle(.hybrid(elevation: .flat))
    }

    private func fit(_ list: [LiveStore.Player]) {
        guard !list.isEmpty else { return }
        let lats = list.map(\.lat), lons = list.map(\.lon)
        let c = CLLocationCoordinate2D(latitude: (lats.min()! + lats.max()!) / 2, longitude: (lons.min()! + lons.max()!) / 2)
        let span = MKCoordinateSpan(latitudeDelta: max(0.004, (lats.max()! - lats.min()!) * 1.6),
                                    longitudeDelta: max(0.006, (lons.max()! - lons.min()!) * 1.6))
        withAnimation(.easeInOut(duration: fitted ? 1.5 : 0)) { camera = .region(MKCoordinateRegion(center: c, span: span)) }
        // (1.28.2) remembered: when no one is sharing, the map opens on the team's last area, not the whole country
        UserDefaults.standard.set([c.latitude, c.longitude, span.latitudeDelta, span.longitudeDelta], forKey: "lastArea")
        fitted = true
        lastFit = Date()
    }

    private var sidebar: some View {
        VStack(alignment: .leading, spacing: 24) {
            HStack {
                Circle().fill(.red).frame(width: 18, height: 18)
                Text("LIVE").font(.headline).foregroundStyle(.red)
                Text("· \(store.code)").font(.headline).foregroundStyle(.secondary)
                Spacer()
                Button("Change") { askCode = true }.font(.caption).lineLimit(1).fixedSize()
            }
            if let g = store.game {
                VStack(alignment: .leading, spacing: 6) {
                    Text(g.name).font(.title2.bold()).lineLimit(2)
                    if let place = g.place { Label(place, systemImage: "mappin.and.ellipse").foregroundStyle(.secondary) }
                }
                .padding(20)
                .frame(maxWidth: .infinity, alignment: .leading)
                .background(LiveColors.olive.opacity(0.6), in: RoundedRectangle(cornerRadius: 18))
            }
            ScrollView {
                VStack(spacing: 14) {
                    ForEach(store.players) { PlayerRow(p: $0) }
                    if store.players.isEmpty {
                        Text("Waiting for players with the code “\(store.code)”.\nOn the iPhone: Settings › Team map › Share with my team, the same code, and a game recording on the watch.")
                            .font(.callout).foregroundStyle(.secondary)
                    }
                }
            }
            Button { askCode = true } label: { Label("Change team code", systemImage: "person.3") }
            Text("Or press ⏯ on the remote.").font(.caption2).foregroundStyle(.secondary)
            Spacer(minLength: 0)
            TimelineView(.periodic(from: .now, by: 1)) { ctx in
                Text(footer(ctx.date)).font(.caption).foregroundStyle(.secondary)
            }
        }
        .padding(40)
    }

    private func footer(_ now: Date) -> String {
        guard let u = store.updated else { return store.status }
        let s = Int(now.timeIntervalSince(u))
        return s > 15 ? "\(store.status) · no update for \(s) s" : store.status
    }
}

struct PlayerRow: View {
    let p: LiveStore.Player

    var body: some View {
        TimelineView(.periodic(from: .now, by: 1)) { ctx in
            let age = Int(ctx.date.timeIntervalSince(p.at))
            HStack(alignment: .top, spacing: 16) {
                Circle().fill(LiveColors.side(p.side)).frame(width: 22, height: 22).padding(.top, 6)
                VStack(alignment: .leading, spacing: 6) {
                    HStack {
                        Text(p.name).font(.title3.bold()).lineLimit(1)
                        Spacer()
                        if let hr = p.hr {
                            Label("\(Int(hr))", systemImage: "heart.fill")
                                .font(.title3.bold().monospacedDigit())
                                .foregroundStyle(LiveColors.zone(hr, max: p.maxHR))
                        }
                        if let b = p.battery {      // (1.28.0) watch battery
                            Label("\(b) %", systemImage: b < 20 ? "battery.25percent" : (b < 60 ? "battery.50percent" : "battery.100percent"))
                                .font(.callout.monospacedDigit())
                                .foregroundStyle(b < 20 ? .red : .secondary)
                        }
                        if p.hr == nil && p.sharesStats {
                            // (1.26.0) the place for heart rate stays, so it is clear what is missing
                            Label("–", systemImage: "heart")
                                .font(.title3.bold().monospacedDigit())
                                .foregroundStyle(.secondary)
                        }
                    }
                    if p.sharesStats {
                        // (1.26.0) round, shots, kills and hits always shown, with names
                        HStack(spacing: 22) {
                            if let r = p.round, r > 0 {
                                Text(p.inRound == true ? "Round \(r)" : "Between rounds")
                                    .foregroundStyle(p.inRound == true ? .green : .secondary)
                            } else {
                                Text("Waiting for GAME ON").foregroundStyle(.secondary)
                            }
                        }
                        .font(.callout)
                        HStack(spacing: 22) {
                            Label { Text("\(p.shots ?? 0) ").monospacedDigit() + Text("shots") } icon: { Image(systemName: "scope") }
                            Label { Text("\(p.kills ?? 0) ").monospacedDigit() + Text("kills") } icon: { Image(systemName: "star.fill") }
                            Label { Text("\(p.hits ?? 0) ").monospacedDigit() + Text("hits") } icon: { Image(systemName: "cross.case.fill") }
                        }
                        .font(.callout)
                        .foregroundStyle(.secondary)
                        if p.hr == nil {
                            Text("No heart rate: start the game on the watch (or connect a heart-rate sensor on the iPhone).")
                                .font(.caption).foregroundStyle(.orange).fixedSize(horizontal: false, vertical: true)
                        }
                    } else {
                        Text("Location only – turn on “Show me on AVM Live” in the iPhone's Team map settings for heart rate and shots.")
                            .font(.caption).foregroundStyle(.secondary).fixedSize(horizontal: false, vertical: true)
                    }
                    if age > 30 {
                        Text("Last seen \(age) s ago").font(.caption).foregroundStyle(.orange)
                    }
                }
            }
            .padding(16)
            .background(.white.opacity(0.07), in: RoundedRectangle(cornerRadius: 16))
            .opacity(age > 60 ? 0.6 : 1)
        }
    }
}

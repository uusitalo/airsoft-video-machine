import SwiftUI

struct StartView: View {
    @EnvironmentObject private var manager: WorkoutManager
    @EnvironmentObject private var link: PhoneLink
    @AppStorage(WatchSettings.Keys.team) private var team = Team.none.rawValue

    private var teamValue: Team { Team(rawValue: team) ?? .none }

    private func iconFill(_ kind: ActivityKind) -> Color {
        if kind.isAirsoft { return teamValue == Team.none ? Color.white.opacity(0.16) : teamValue.color }
        return accent(kind).opacity(0.22)
    }

    private func iconInk(_ kind: ActivityKind) -> Color {
        if kind.isAirsoft { return teamValue == Team.none ? Color.white : Color.black }
        return accent(kind)
    }

    private func subtitle(_ kind: ActivityKind) -> String? {
        switch kind {
        case .airsoft: return teamValue == Team.none ? "GPS route" : "Team \(teamValue.title)"
        case .indoor: return teamValue == Team.none ? "No GPS · steps" : "\(teamValue.title) · no GPS"
        case .fishing: return "Casts · reeling · fish"
        default: return nil
        }
    }

    private func accent(_ kind: ActivityKind) -> Color {
        switch kind {
        case .airsoft: return teamValue == .none ? .yellow : teamValue.color
        case .indoor: return teamValue == .none ? .orange : teamValue.color
        case .fishing: return .teal
        case .walk: return .green
        }
    }

    var body: some View {
        NavigationStack {
            List {
                Section {
                    ForEach(ActivityKind.allCases) { kind in
                        Button {
                            manager.start(kind)
                        } label: {
                            // (1.13.0) calm glass rows: the colour is only in the round icon (your team's, when chosen)
                            HStack(spacing: 10) {
                                Image(systemName: kind.symbol)
                                    .font(.system(size: 16, weight: .bold))
                                    .foregroundStyle(iconInk(kind))
                                    .frame(width: 34, height: 34)
                                    .background { Circle().fill(iconFill(kind)) }
                                VStack(alignment: .leading, spacing: 0) {
                                    Text(kind.title)
                                        .font(.system(size: 16, weight: .semibold, design: .rounded))
                                        .foregroundStyle(.primary)
                                        .lineLimit(1)
                                        .minimumScaleFactor(0.75)
                                    if let sub = subtitle(kind) {
                                        Text(sub).font(.system(size: 11)).foregroundStyle(.primary.opacity(0.7)).lineLimit(1)
                                    }
                                }
                                Spacer(minLength: 0)
                                Image(systemName: "play.fill").font(.system(size: 10, weight: .bold)).foregroundStyle(.primary.opacity(0.45))
                            }
                            .padding(.vertical, 3)
                        }
                        .modifier(StartRowLook())
                    }
                }

                Section {
                    TeamSwitcher()
                        .listRowInsets(EdgeInsets())
                        .listRowBackground(Color.clear)
                }

                if let error = manager.errorMessage {
                    Section {
                        Text(error).font(.footnote).foregroundStyle(.red)
                    }
                }

                Section {
                    NavigationLink {
                        WatchSettingsView()
                    } label: {
                        Label("Settings", systemImage: "gearshape")
                    }
                    NavigationLink {
                        WatchSessionsView()
                    } label: {
                        HStack {
                            Label("Sessions", systemImage: "list.bullet")
                            if link.pendingTransfers > 0 {
                                Spacer()
                                Text("\(link.pendingTransfers)")
                                    .font(.caption2.bold())
                                    .padding(.horizontal, 6)
                                    .background { Capsule().fill(.orange) }
                            }
                        }
                    }
                }

                Section {
                    Text("\(AppInfo.name) \(AppInfo.versionWithBuild)")
                        .font(.footnote)
                        .foregroundStyle(.secondary)
                }
            }
            .navigationTitle("AVM Tracker")
        }
    }
}

/// (1.13.0) Start buttons: plain Liquid Glass on watchOS 26 (no colour wash); a soft dark row before.
struct StartRowLook: ViewModifier {
    func body(content: Content) -> some View {
        if #available(watchOS 26.0, *) {
            content
                .buttonStyle(.glass)
                .buttonBorderShape(.roundedRectangle(radius: 20))
                .listRowInsets(EdgeInsets(top: 2, leading: 0, bottom: 2, trailing: 0))
                .listRowBackground(Color.clear)
        } else {
            content.listRowBackground(
                RoundedRectangle(cornerRadius: 18, style: .continuous).fill(Color.white.opacity(0.1))
            )
        }
    }
}

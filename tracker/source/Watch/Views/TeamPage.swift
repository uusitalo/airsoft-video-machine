import SwiftUI

/// (1.21.0) Where your teammates are. Radar with you in the middle, turned the
/// way your iPhone faces (chest pouch), so a dot straight up is in front of you.
/// Needs Team map on in the iPhone app (Settings › Team map) and mobile data.
struct TeamPage: View {
    let isVisible: Bool
    @ObservedObject private var radar = TeamRadar.shared

    var body: some View {
        TimelineView(.periodic(from: .now, by: isVisible ? 1 : 3600)) { ctx in
            let since = radar.received.map { ctx.date.timeIntervalSince($0) }
            VStack(spacing: 4) {
                if radar.received == nil || radar.off {
                    empty
                } else {
                    RadarView(mates: radar.mates, heading: radar.heading, stale: (since ?? 0) > 15)
                        .frame(maxWidth: .infinity)
                        .aspectRatio(1, contentMode: .fit)
                    footer(since: since ?? 0)
                }
            }
            .padding(.horizontal, 4)
        }
    }

    private var empty: some View {
        VStack(spacing: 6) {
            Image(systemName: "person.3.fill").font(.title3).foregroundStyle(.secondary)
            Text("Team map").font(.headline)
            Text("Turn it on in the iPhone app: Settings › Team map. Everyone uses the same team code.")
                .font(.caption2).foregroundStyle(.secondary).multilineTextAlignment(.center)
        }
        .frame(maxHeight: .infinity)
    }

    @ViewBuilder private func footer(since: Double) -> some View {
        if radar.mates.isEmpty {
            Text(since > 15 ? "No update for \(Int(since)) s" : "No teammates yet")
                .font(.caption2).foregroundStyle(.secondary)
        } else {
            VStack(alignment: .leading, spacing: 1) {
                ForEach(radar.mates.prefix(3)) { m in
                    HStack(spacing: 4) {
                        Circle().fill((Team(rawValue: m.side) ?? .none).mateColor).frame(width: 6, height: 6)
                        Text(m.name).lineLimit(1)
                        Spacer(minLength: 2)
                        Text(Self.where_(m, heading: radar.heading)).monospacedDigit().foregroundStyle(.secondary)
                    }
                    .font(.caption2)
                    .opacity(m.age > 30 ? 0.45 : 1)
                }
                if since > 15 {
                    Text("No update for \(Int(since)) s").font(.system(size: 10)).foregroundStyle(.orange)
                }
            }
        }
    }

    /// "80 m · 2 o'clock" (or a compass direction when the facing is unknown)
    static func where_(_ m: TeamRadar.Mate, heading: Double?) -> String {
        let d = m.distance
        let dist = d >= 1000 ? String(format: "%.1f km", d / 1000) : "\(Int(d.rounded())) m"
        if let h = heading {
            var rel = (m.bearing - h).truncatingRemainder(dividingBy: 360)
            if rel < 0 { rel += 360 }
            var clock = Int((rel / 30).rounded()) % 12
            if clock == 0 { clock = 12 }
            return "\(dist) · \(clock)h"
        }
        let names = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"]
        return "\(dist) \(names[Int((m.bearing / 45).rounded()) % 8])"
    }
}

/// The radar itself: rings, you in the middle, teammates as coloured dots.
struct RadarView: View {
    let mates: [TeamRadar.Mate]
    let heading: Double?
    let stale: Bool

    private static let scales: [Double] = [50, 100, 200, 400, 800, 1600, 5000]

    var body: some View {
        let far = mates.map(\.distance).max() ?? 0
        let range = Self.scales.first { $0 >= far * 1.1 } ?? Self.scales.last!
        Canvas { ctx, size in
            let r = min(size.width, size.height) / 2 - 2
            let c = CGPoint(x: size.width / 2, y: size.height / 2)
            // rings
            for f in [1.0, 0.5] {
                let rr = r * f
                ctx.stroke(Path(ellipseIn: CGRect(x: c.x - rr, y: c.y - rr, width: rr * 2, height: rr * 2)),
                           with: .color(.white.opacity(f == 1 ? 0.35 : 0.2)), lineWidth: 1)
            }
            // north tick when heading-up
            let up = heading ?? 0
            let nAngle = (-up) * .pi / 180
            let nPoint = CGPoint(x: c.x + sin(nAngle) * (r - 6), y: c.y - cos(nAngle) * (r - 6))
            ctx.draw(Text("N").font(.system(size: 9, weight: .bold)).foregroundColor(.red), at: nPoint)
            // you
            var me = Path()
            me.move(to: CGPoint(x: c.x, y: c.y - 7))
            me.addLine(to: CGPoint(x: c.x + 5, y: c.y + 5))
            me.addLine(to: CGPoint(x: c.x, y: c.y + 2))
            me.addLine(to: CGPoint(x: c.x - 5, y: c.y + 5))
            me.closeSubpath()
            ctx.fill(me, with: .color(.white))
            // teammates
            for m in mates {
                let a = (m.bearing - up) * .pi / 180
                let d = min(m.distance / range, 1) * r
                let p = CGPoint(x: c.x + sin(a) * d, y: c.y - cos(a) * d)
                let col = (Team(rawValue: m.side) ?? .none).mateColor
                let faded = stale || m.age > 30
                let dot = CGRect(x: p.x - 5, y: p.y - 5, width: 10, height: 10)
                ctx.fill(Path(ellipseIn: dot), with: .color(col.opacity(faded ? 0.4 : 1)))
                ctx.stroke(Path(ellipseIn: dot), with: .color(.black.opacity(0.6)), lineWidth: 1)
                ctx.draw(Text(String(m.name.prefix(1)).uppercased())
                            .font(.system(size: 9, weight: .bold)).foregroundColor(.white.opacity(faded ? 0.5 : 1)),
                         at: CGPoint(x: p.x, y: p.y - 11))
            }
            // range label
            let label = range >= 1000 ? String(format: "%.0f km", range / 1000) : "\(Int(range)) m"
            ctx.draw(Text(tr(label)).font(.system(size: 9)).foregroundColor(.secondary),
                     at: CGPoint(x: c.x + r * 0.72, y: c.y + r * 0.86))
        }
    }
}

extension Team {
    /// On the map a teammate without a team colour is green (gray is hard to see).
    var mateColor: Color { self == .none ? .green : color }
}

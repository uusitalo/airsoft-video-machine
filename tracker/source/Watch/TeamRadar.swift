import Foundation
import Combine

/// (1.21.0) Teammates' positions, sent by the iPhone (Team map) every few
/// seconds while a game is recording. Positions are already relative to you:
/// metres east and north of your iPhone.
final class TeamRadar: ObservableObject {
    static let shared = TeamRadar()

    struct Mate: Identifiable {
        var id: String { name + side }
        let name: String
        let side: String
        let east: Double
        let north: Double
        let age: Double            // s since that teammate's last position, when it arrived
        let heading: Double?
        let lat: Double?           // (1.21.1) for the Map page
        let lon: Double?
        var distance: Double { (east * east + north * north).squareRoot() }
        /// Compass bearing from you, degrees
        var bearing: Double {
            let b = atan2(east, north) * 180 / .pi
            return b < 0 ? b + 360 : b
        }
    }

    @Published private(set) var mates: [Mate] = []
    @Published private(set) var heading: Double?          // which way you face (iPhone compass), degrees
    @Published private(set) var received: Date?
    @Published private(set) var code: String?
    @Published private(set) var off = false

    func receive(_ m: [String: Any]) {
        let rows = (m["mates"] as? [[Any]]) ?? []
        let list: [Mate] = rows.compactMap { r in
            guard r.count >= 6, let n = r[0] as? String, let s = r[1] as? String,
                  let e = (r[2] as? NSNumber)?.doubleValue, let no = (r[3] as? NSNumber)?.doubleValue,
                  let a = (r[4] as? NSNumber)?.doubleValue else { return nil }
            let h = (r[5] as? NSNumber)?.doubleValue ?? -1
            let lat = r.count >= 8 ? (r[6] as? NSNumber)?.doubleValue : nil
            let lon = r.count >= 8 ? (r[7] as? NSNumber)?.doubleValue : nil
            return Mate(name: n, side: s, east: e, north: no, age: a, heading: h >= 0 ? h : nil, lat: lat, lon: lon)
        }
        let h = (m["hdg"] as? NSNumber)?.doubleValue
        let c = m["code"] as? String
        let isOff = (m["teamOff"] as? Bool) == true
        DispatchQueue.main.async {
            self.mates = list.sorted { $0.distance < $1.distance }
            self.heading = h
            self.code = c
            self.off = isOff
            self.received = Date()
        }
    }
}

# AVM Tracker — Apple Watch + iPhone

Records what the [Automatic Airsoft Video Machine](../README.md) puts on your video: every heartbeat, a smooth GPS route,
which way you faced, your own shots (from the recoil in your wrist), rounds, kills and hits — and sends the game to the
editor by itself.

**Web page:** https://uusitalo.github.io/airsoft-video-machine/tracker/ · **Install:** [TestFlight](https://uusitalo.github.io/airsoft-video-machine/tracker/#beta) · **Version history:** [CHANGELOG.md](CHANGELOG.md)

![The watch app](screenshots/watch-overview.jpg)

<p><img src="screenshots/watch-fishing.png" height="230"> <img src="screenshots/watch-teach.png" height="230"> <img src="screenshots/watch-settings.png" height="230"></p>

<p><img src="screenshots/iphone-home.png" height="460"> <img src="screenshots/iphone-live.png" height="460"> <img src="screenshots/iphone-cameras.png" height="460"> <img src="screenshots/iphone-indoor.png" height="460"></p>

*The pictures are design previews drawn from the app's layout, not photos of a watch.*

## What you need
| | |
|---|---|
| **Apple Watch – works** | Series 4, 5, 6, 7, SE (any), Ultra (any) with **watchOS 10** or newer. GPS is built into every model; a cellular watch is not needed. |
| **Apple Watch – best** | **Series 8 or newer, or any Ultra.** Only these give apps the 800-times-a-second motion sensor, so wrist shots, casts and fast moves are picked up most precisely. Older watches use 100 times a second: everything works, shot and cast detection is just less sharp (the *Fast motion* setting then does nothing). |
| **Liquid Glass look** | watchOS 26 (Series 6 or newer, SE 2nd gen or newer, any Ultra) and iOS 26 (iPhone 11 or newer). Older systems get the classic look with the same functions. |
| **iPhone** | iPhone XS / XR or newer with **iOS 17** or newer. Bluetooth for the action cameras. |
| **Action cameras** | DJI Osmo Action 5 Pro and GoPro HERO9 Black or newer (Open GoPro over Bluetooth). Test version. |
| **To install** | Apple's free **TestFlight** app on the iPhone and the invite link on the [web page](https://uusitalo.github.io/airsoft-video-machine/tracker/#beta). The watch app comes with it, and TestFlight updates it when a new test version is out. |
| **Video editor** | AVM Swift 1.7.146 or newer (Mac, Apple silicon, macOS 14+), or AVM Windows / Linux 1.7.146 or newer. |

## Install (once)
1. Install [TestFlight](https://apps.apple.com/app/testflight/id899247664) from the App Store.
2. On the iPhone open the [web page](https://uusitalo.github.io/airsoft-video-machine/tracker/#beta), tap **Get it on TestFlight** › **Accept** › **Install**.
   The watch app comes with it (if not: Watch app on the iPhone › AVM Tracker › Install).
3. On the watch, allow Health, Location, Motion and the microphone when asked. On the iPhone, allow Location **Always** (the compass card
   has the button) so the phone can start recording with the watch while it is locked in your pouch.
4. iPhone app › ⋯ › Settings › *AVM Swift on the Mac* › **Folder**: make a folder called **AVM Tracker** in iCloud Drive
   and choose it. Every game is saved there by itself.

## Game day
1. **Before the game:** on the watch, pick your team colour under the activities (or leave it off), then tap **Airsoft**
   (outdoors) or **Airsoft indoor** (a hall: GPS off, the path comes from your steps). Keep the iPhone upright in a chest
   pouch — it records which way you face.
2. **Line up the camera clock (optional, once a day):** swipe to the *Sync* page and film the watch for a second. The
   screen flashes at every full second.
3. **When the game starts:** tap the big green **GAME ON** button. The big clock is now the round's time.
4. **During the round:** the same button is your quick marker (**Highlight**) — or double-tap the screen, or double-tap
   your fingers. Swipe up for the Round page: **Hit**, **Kill**, **Highlight**, **Note**.
5. **When the round ends:** hold the big button — it counts 5…0 on the screen and ends the round (let go to cancel). Or
   tap GAME OVER on the Round page. Tap **Won / Lost / Draw** if you like; a wrong tap can be undone for 15 seconds.
6. **Teams change?** Round page › Team: tap the new colour. Each round remembers its team.
7. **After the last round:** hold the big button again (between rounds it ends and saves the recording), or Controls › End.
   The iPhone stops with the watch, and the game goes to the phone by itself.

## Team map (1.21.0)
See your teammates on the watch while you play. iPhone › Settings › **Team map**: switch on *Share with my team*,
type your name and a team code (or tap *New* and share it) – everyone with the same code sees each other. During
a game the watch's **Team** page (swipe down from the map) shows a radar: you in the middle facing up, teammates as
coloured dots, the nearest with distance and clock direction. Needs mobile data and iCloud on the iPhone; your
position is taken off when the game ends. Check the game's rules – some games don't allow live positions.

## AVM Live on Apple TV (1.23.0)
For people at home: the AVM Live app on an Apple TV follows a team code and shows the players live on a satellite map,
the kuulaportti.fi game they are at, and – for players who switch on *Show me on AVM Live* in iPhone › Settings › Team
map – their heart rate, shots, kills, hits and round. Needs Team map on in the players' iPhones.

## Without an Apple Watch: Garmin and chest straps (1.24.0)
iPhone › ⋯ › **Game on iPhone only (Garmin / no watch)**. The iPhone records the route and facing; heart rate comes over
Bluetooth from a Garmin watch with *Broadcast Heart Rate* on (fēnix 8 Pro: hold the middle-left button › Watch Settings ›
Health & Wellness › Wrist Heart Rate › Broadcast Heart Rate) or a chest strap. Big buttons for rounds and markers;
Team map and AVM Live work as with a watch. No wrist shots (those need the Apple Watch).

## Themes (1.20.0)
Four looks for the watch's first game page, each with its own layout – Glass, Tactical, Tiles (lightest
on the battery) and Night ring (dim red for night games). Watch › Settings › Theme, or iPhone › Settings › Watch theme.

![Glass, Tactical, Tiles, Night ring](screenshots/watch-themes.jpg)

## Shots by ear, gun teaching (1.19.0)
The watch's microphone listens for the crack of your shots (nothing is recorded or saved). Settings › Guns:
**Hear shots** on, then **Teach a gun…** – name it, fire about 10 shots, and the watch learns how loud it is at
your wrist and whether it kicks. An HPA is then counted from its sound, a gas blowback from sound + kick, and
other players' shots and bumps are left out. Keep several guns and tick the one you play with.

## Round timer and Siri (1.19.0)
*“Hey Siri, round timer 40 minutes in AVM Tracker”* – starts the timer (and GAME ON if no round is going).
*“Time left in AVM Tracker”*, *“Stop round timer in AVM Tracker”*. The big clock counts down, the watch buzzes at
5 and 1 minutes left, ticks the last 10 seconds and buzzes three times at zero. Without Siri: Controls › Round timer
(Digital Crown), or Settings › Round timer gives every round the same length.

## Cameras from the watch (1.19.0)
Controls › **Cameras** shows the cameras the iPhone has connected: Record / Stop and HiLight from your wrist.
The Highlight marker also puts a HiLight on GoPros (Settings › Highlight → cameras).

## Action cameras (test version)
iPhone › **Action cameras**: find and connect DJI Osmo Action 4 / 5 Pro / 6 / Osmo 360 and GoPro HERO9 or newer.
**Record / Stop**, **Start all / Stop all**, **HiLight** on GoPros. Switch on **Start and stop with the watch** and the
cameras start when the watch starts a recording and stop when it ends. DJI cameras get the phone's GPS 10 times a second
and put it in the video. First time: allow the remote on the DJI camera's screen; put a GoPro in pairing mode
(Preferences › Connections › Connect Device). If a camera doesn't answer, **Share log** and send it.

## Power
Watch › Settings › Power: **Battery saver** for a long day, or turn the heartbeat line, live view to the iPhone and the
fast wrist sensor off one by one. The summary after a recording shows the battery used.

## Fishing
Tap **Fishing** instead. The watch counts your **casts** from the swing of your arm and times your **reeling** from the
steady turning of your hand (with about how many turns). The big button is **Fish!**; the second page has Bite, a − / + to
fix the cast count, and casts per fish. Wear the watch on the casting arm for the best cast count, on the reel hand for
the best reeling time. Tell the watch your **rod hand** and whether you **cast with two hands** (Settings › Fishing), and
use **Teach my casts…** once: cast three times, reel for 15 s, and the watch sets its limits from your own movement.

## After the game
- **iPhone:** the game appears in the list, named after the kuulaportti.fi event at that place and time. Open it for the
  route, heart rate, rounds, markers, action moments and (indoors) the step path. *Statistics* shows all your games.
  While a game is being recorded, the heart-line button shows it live.
- **To the video editor:** nothing to do. The package is in iCloud Drive › AVM Tracker; AVM Swift (Mac), AVM Windows
  (iCloud for Windows, or drop the zip in Downloads) and AVM Linux (Downloads, or Documents/AVM/AVM Tracker) find the game
  filmed at the same time as your clips and use it. The project page's **AVM Tracker** card shows it; press **Use** if you
  had already chosen another route.

## What the editor does with it
| From the watch | In the video editor |
|---|---|
| Heart rate (every reading) and 10-points-a-second route | The HUD: heart rate, map, speed, distance |
| Highlight / Kill / Hit markers | Watch marks on the clips — Auto edit keeps those moments |
| Wrist shots (recoil) | A shot sound with a wrist kick at the same moment counts as **your** shot |
| Rounds, results, teams | Between rounds counts less; the end of a round you won counts more |
| Sprints, pushes, shot bursts, heart-rate spikes, quiet spells | Better moments for Auto edit, trailers and films |
| Indoor step path and floors | The route indoors; on the Mac also on a picture of the hall (*Indoor floor plan…*) |

## Good to know
- The heartbeat line behind the watch's numbers runs at your measured heart rate; its shape is drawn (the watch gives
  apps the BPM, not the raw pulse signal). The wave along the bottom is your real last five minutes.
- Wrist shots work best with gas blowback and other guns with recoil, and the watch on your trigger-hand wrist.
- The indoor path drifts a few metres a minute: right shape, not exact metres.
- Shortcuts: *Start Airsoft*, *Add Marker*, *Start or End Round* on the watch; *Export AVM Session*, *Get Last Game* on
  the iPhone. Widgets and a watch complication show the game and round time.
- The log format is open: [FORMAT.md](source/FORMAT.md).

import SwiftUI

enum MozhnoLightState: String, CaseIterable, Identifiable {
    case calm
    case listening
    case undone
    case typing

    var id: String { rawValue }

    var title: String {
        switch self {
        case .calm: return "Спокойно"
        case .listening: return "Слушает"
        case .undone: return "Отменено"
        case .typing: return "Ввод"
        }
    }

    var palette: MozhnoColor.LightPalette {
        switch self {
        case .calm: return MozhnoColor.lightCalm
        case .listening: return MozhnoColor.lightListening
        case .undone: return MozhnoColor.lightUndone
        case .typing: return MozhnoColor.lightTyping
        }
    }
}

struct MozhnoLivingLight: View {
    let state: MozhnoLightState
    var isPaused = false
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    var body: some View {
        GeometryReader { geo in
            TimelineView(.animation(minimumInterval: 1.0 / 30.0, paused: reduceMotion || isPaused)) { context in
                let t = reduceMotion ? 0.0 : context.date.timeIntervalSinceReferenceDate
                lightCanvas(size: geo.size, t: t)
            }
        }
        .ignoresSafeArea(edges: .top)
        .allowsHitTesting(false)
        .accessibilityHidden(true)
    }

    @ViewBuilder
    private func lightCanvas(size: CGSize, t: TimeInterval) -> some View {
        let palette = state.palette
        let w = max(size.width, 320)
        let lightHeight = max(size.height * 0.72, 420)

        let motion = poolTransforms(t: t)

        ZStack(alignment: .topLeading) {
            // Pool A — sky / peach anchor (upper left)
            Ellipse()
                .fill(palette.a)
                .frame(width: w * 0.80, height: 270)
                .scaleEffect(x: motion.a.sx, y: motion.a.sy)
                .offset(x: -40 + motion.a.dx, y: -30 + motion.a.dy)

            // Pool B — lime / sunlit butter anchor (upper right)
            Ellipse()
                .fill(palette.b)
                .frame(width: w * 0.74, height: 260)
                .scaleEffect(x: motion.b.sx, y: motion.b.sy)
                .offset(x: w * 0.34 + motion.b.dx, y: -12 + motion.b.dy)

            // Pool C — mint / sage cross-drift pool (center)
            Ellipse()
                .fill(palette.c)
                .frame(width: w * 0.68, height: 240)
                .scaleEffect(x: motion.c.sx, y: motion.c.sy)
                .offset(x: w * 0.22 + motion.c.dx, y: 120 + motion.c.dy)

            // Pool D — lower counter-pool (adds depth & asymmetry)
            Ellipse()
                .fill(palette.d)
                .frame(width: w * 0.76, height: 220)
                .scaleEffect(x: motion.d.sx, y: motion.d.sy)
                .offset(x: -20 + motion.d.dx, y: 185 + motion.d.dy)
                .opacity(0.84)
        }
        .opacity(palette.baseOpacity)
        .blur(radius: 44)
        .frame(width: size.width, height: lightHeight, alignment: .topLeading)
        .clipped()
        .mask(
            LinearGradient(
                stops: [
                    .init(color: .black, location: 0.0),
                    .init(color: .black, location: 0.56),
                    .init(color: .black.opacity(0.42), location: 0.78),
                    .init(color: .clear, location: 1.0)
                ],
                startPoint: .top,
                endPoint: .bottom
            )
        )
        .animation(.easeInOut(duration: 0.55), value: state)
    }

    private struct PoolPose {
        var dx: CGFloat
        var dy: CGFloat
        var sx: CGFloat
        var sy: CGFloat
    }

    private struct FourPoses {
        var a: PoolPose
        var b: PoolPose
        var c: PoolPose
        var d: PoolPose
    }

    private func poolTransforms(t: TimeInterval) -> FourPoses {
        switch state {
        case .calm:
            // Slow, non-synchronous organic drift so calm is always subtly alive
            let a = sin(t * (2 * .pi / 7.4))
            let b = sin(t * (2 * .pi / 9.1) + 1.2)
            let c = sin(t * (2 * .pi / 6.8) + 2.4)
            let d = sin(t * (2 * .pi / 10.6) + 0.7)
            return FourPoses(
                a: PoolPose(dx: 22 + a * 38, dy: 28 + cos(t * 0.7) * 34, sx: 1.04 + a * 0.14, sy: 1.03 - a * 0.09),
                b: PoolPose(dx: -26 - b * 40, dy: 14 + cos(t * 0.65) * 30, sx: 1.03 - b * 0.16, sy: 1.01 + b * 0.09),
                c: PoolPose(dx: c * 56, dy: sin(t * 0.85) * 30, sx: 1.02 + c * 0.16, sy: 1.02 + cos(t * 0.8) * 0.08),
                d: PoolPose(dx: 42 + d * 46, dy: sin(t * 0.55) * 42, sx: 1.04 + d * 0.14, sy: 0.98 - d * 0.09)
            )

        case .listening:
            // Brighter asymmetric wave: left fills deeply, then right fills deeply
            let phase = sin(t * (2 * .pi / 3.2))
            let leftHeavy = max(0, phase)
            let rightHeavy = max(0, -phase)
            return FourPoses(
                a: PoolPose(dx: -22 + rightHeavy * 78, dy: 30 + leftHeavy * 68 - rightHeavy * 32, sx: 0.74 + leftHeavy * 0.72, sy: 0.80 + leftHeavy * 0.44),
                b: PoolPose(dx: 32 - rightHeavy * 52, dy: -22 + rightHeavy * 124, sx: 0.72 + rightHeavy * 0.78, sy: 0.80 + rightHeavy * 0.46),
                c: PoolPose(dx: -phase * 88, dy: 36 + rightHeavy * 58 - leftHeavy * 12, sx: 1.02 + abs(phase) * 0.42, sy: 1.04 + abs(phase) * 0.20),
                d: PoolPose(dx: -16 + rightHeavy * 122, dy: 44 - abs(phase) * 24, sx: 0.78 + leftHeavy * 0.66, sy: 0.82 + leftHeavy * 0.42)
            )

        case .undone:
            // Warm dimensional expand & contract breathing out of phase
            let pA = (sin(t * (2 * .pi / 4.1)) + 1) * 0.5
            let pB = (sin(t * (2 * .pi / 4.9) + .pi) + 1) * 0.5
            let pC = (sin(t * (2 * .pi / 3.7) + 1.1) + 1) * 0.5
            let pD = (sin(t * (2 * .pi / 5.3) + 2.6) + 1) * 0.5
            return FourPoses(
                a: PoolPose(dx: -18 + pA * 60, dy: 10 + pA * 38, sx: 0.60 + pA * 0.86, sy: 0.72 + pA * 0.58),
                b: PoolPose(dx: 10 - pB * 60, dy: 14 + pB * 48, sx: 0.58 + pB * 0.88, sy: 0.72 + pB * 0.56),
                c: PoolPose(dx: -20 + pC * 54, dy: -16 + pC * 68, sx: 0.64 + pC * 0.80, sy: 0.74 + pC * 0.52),
                d: PoolPose(dx: 54 - pD * 64, dy: -10 + pD * 78, sx: 0.62 + pD * 0.80, sy: 0.72 + pD * 0.54)
            )

        case .typing:
            // Slightly livelier attentive drift
            let a = sin(t * (2 * .pi / 5.4))
            let b = sin(t * (2 * .pi / 5.8) + 1.0)
            let c = sin(t * (2 * .pi / 5.2) + 2.1)
            let d = sin(t * (2 * .pi / 6.6) + 0.5)
            return FourPoses(
                a: PoolPose(dx: 18 + a * 34, dy: 24 + cos(t * 0.9) * 26, sx: 1.05 + a * 0.14, sy: 1.02 - a * 0.08),
                b: PoolPose(dx: -22 - b * 42, dy: 30 + cos(t * 0.95) * 28, sx: 1.08 - b * 0.14, sy: 1.06 + b * 0.10),
                c: PoolPose(dx: c * 48, dy: sin(t * 1.1) * 26, sx: 1.04 + c * 0.14, sy: 1.02),
                d: PoolPose(dx: 38 + d * 40, dy: sin(t * 0.8) * 32, sx: 1.04 + d * 0.12, sy: 1.00)
            )
        }
    }
}

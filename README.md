## ⚡ Live Git Commit Activity — Animated

Experience a futuristic, real-time GitHub activity dashboard inside GitSkin. Watch commits, pushes, branches, and developer activities appear through smooth motion animations.

### 🚀 Features

- 🔴 Live Git commit activity stream
- 🟢 Real-time repository updates
- 👨‍💻 Developer activity tracking
- 📦 Repository name and branch
- 📝 Commit messages
- 🕒 Live timestamps
- 🔗 Clickable commit SHA and GitHub links
- 🎭 Animated commit timeline
- 🔄 Automatic activity refresh
- 🌌 Premium neon terminal-style interface
- 📊 Repository activity visualization
- 🔍 Filter by repository and contributor

### 🎬 Advanced Motion Animations

- **Live indicator:** Pulsating neon-green dot with a glowing breathing effect.
- **New commit entrance:** Smooth slide-in from the right with fade and slight scale-up.
- **Timeline animation:** Animated glowing line connecting commit events.
- **Commit highlight:** Newly detected commits briefly glow before returning to normal.
- **Terminal typing:** Commit messages appear with a typewriter effect.
- **Hover interaction:** Commit cards lift slightly with glowing borders.
- **Activity pulse:** New activity triggers a subtle expanding ripple.
- **Loading animation:** Animated skeleton cards while fetching GitHub data.
- **Number counters:** Smooth counting animation for total commits and contributors.
- **Live timestamp:** Automatically updates relative time labels.
- **Scroll animation:** Timeline entries reveal progressively as the user scrolls.
- **Smooth transitions:** Animated filtering between repositories and contributors.

### 💻 Live Activity Interface

```text
╭── GITSKIN LIVE ACTIVITY ─────────╮
│ ● LIVE       ◉ CONNECTED         │
├──────────────────────────────────┤
│                                  │
│ 10:42:18  PUSH                   │
│ Repository: awesome-project      │
│ Branch: main                     │
│ Commit: Updated authentication    │
│ SHA: a83f2c1                     │
│                                  │
│ 10:41:52  COMMIT                 │
│ Repository: portfolio            │
│ Branch: development              │
│ Commit: Improved UI animations   │
│ SHA: b9271ea                     │
╰──────────────────────────────────╯
```

*Illustrative preview. Actual activity must be fetched from GitHub.*

### ⚙️ Integration

- GitHub REST API
- GitHub Events API
- GitHub Webhooks for near-real-time push notifications
- JavaScript live activity rendering
- CSS keyframe animations
- Intersection Observer for scroll reveals

### 🎨 UI Design

- Dark glassmorphism interface
- Neon green live indicator
- Animated glowing timeline
- Smooth incoming commit transitions
- Terminal-inspired typography
- Responsive activity cards
- Repository avatars and contributor profiles
- Subtle particle background
- Neon border and gradient effects

### ⚡ Performance & Accessibility

- Use CSS transforms and opacity for smooth animations.
- Avoid unnecessary DOM updates.
- Pause decorative animations when the section is not visible.
- Respect `prefers-reduced-motion`.
- Use efficient API polling and handle rate limits.
- Show connection, loading, empty and error states.

### 🔄 Live Activity Behaviour

1. Connect to the selected GitHub user.
2. Fetch public repositories and recent events.
3. Display commit activity in chronological order.
4. Periodically check for new events.
5. Animate newly detected commits into the timeline.
6. Allow users to filter repositories and contributors.
7. Open the original commit on GitHub when clicked.

**Goal:** Make GitSkin feel like a live developer command center, where GitHub activity is continuously visualized through beautiful, smooth, futuristic motion animations.

# Tawasol — Brand Identity & UI Style Guide

**Brand:** Tawasol (تواصل)  
**Category:** Social networking / microblogging platform  
**Positioning:** Human connection, made digital  
**Tagline:** Connect. Share. Belong.

---

## 1. Brand essence

Tawasol is a modern social platform for fast, authentic conversation, real-time updates, and community building. The identity should feel human, dependable, clear, and native to both web and mobile.

### Brand pillars

| Pillar | Principle | Expression in the product |
|---|---|---|
| Community First | A place where everyone has a voice. | Inclusive profiles, welcoming onboarding, useful discovery |
| Real-Time Connection | Conversations that happen naturally and instantly. | Responsive interactions, live updates, clear activity feedback |
| Trusted & Authentic | Genuine people, genuine conversations. | Readable content, transparent controls, thoughtful privacy cues |

## 2. Logo concept — Connected Voices

The symbol brings together two abstract people and one shared speech bubble.

- **Two figures:** people, relationships, and community.
- **Shared speech bubble:** conversation and exchange.
- **Three dots:** ongoing dialogue, ideas, and participation.
- **Unified silhouette:** a compact mark designed to remain recognizable as an app icon or favicon.

Use the standalone `tawasol-logo.svg` for implementation. The SVG is a scalable vector asset; it can be recolored or placed on light and dark surfaces.

### Logo variants

1. **Primary lockup:** icon plus the bilingual wordmark `Tawasol / تواصل`.
2. **Icon only:** use for app icons, avatars, favicons, and compact navigation.
3. **Monochrome:** use a single Deep Navy or white version when color reproduction is limited.

**Clear space:** keep at least the width of one speech-bubble dot around the mark.  
**Minimum size:** icon 20 px in UI; prefer 24 px or larger.  
**Avoid:** stretching, adding outlines or shadows, changing the dot count, or placing the full-color mark on a busy background.

## 3. Color system

| Color | HEX | Emotional meaning | UI roles |
|---|---|---|---|
| Tawasol Blue | `#2563EB` | Trust, connection, progress | Primary actions, links, selected states, focus |
| Deep Navy | `#0F172A` | Stability, professionalism, focus | Main text, headings, dark surfaces |
| Soft Gray | `#F1F5F9` | Clarity, simplicity, balance | App background, subtle surfaces |
| Success Green | `#10B981` | Growth, positivity, engagement | Success feedback, online indicators |
| Accent Purple | `#8B5CF6` | Creativity, community, discovery | Secondary highlights, special badges |

### Suggested semantic tokens

```css
:root {
  --color-brand: #2563EB;
  --color-brand-hover: #1D4ED8;
  --color-brand-pressed: #1E40AF;

  --color-text: #0F172A;
  --color-text-muted: #64748B;
  --color-background: #F1F5F9;
  --color-surface: #FFFFFF;
  --color-border: #E2E8F0;

  --color-success: #10B981;
  --color-accent: #8B5CF6;
  --color-danger: #DC2626;
}

[data-theme="dark"] {
  --color-background: #020617;
  --color-surface: #0F172A;
  --color-text: #F8FAFC;
  --color-text-muted: #94A3B8;
  --color-border: #334155;
}
```

### Accessibility guidance

- Use Deep Navy on white or Soft Gray for body text.
- Use white text on Tawasol Blue for filled primary buttons.
- Do not use Success Green or Accent Purple as small body text on white without checking contrast.
- Never communicate status through color alone; pair it with an icon or text label.
- Target WCAG 2.2 AA contrast: 4.5:1 for normal text and 3:1 for large text and meaningful UI graphics.

## 4. Typography

| Script | Typeface | Recommended use |
|---|---|---|
| Latin | **Inter** | UI, navigation, feed content, labels, buttons |
| Arabic | **IBM Plex Sans Arabic** | Arabic UI, posts, headings, labels |

Use regular (400) for body text, medium (500) for controls and metadata, semibold (600) for section headings, and bold (700) sparingly for emphasis. Keep line-height generous in text-heavy feeds.

Suggested web font setup:

```css
/* Load Inter and IBM Plex Sans Arabic from your chosen font provider. */
:root {
  --font-latin: "Inter", sans-serif;
  --font-arabic: "IBM Plex Sans Arabic", sans-serif;
}

html[lang="en"] { font-family: var(--font-latin); }
html[lang="ar"] { font-family: var(--font-arabic); }
```

## 5. UI application

### Buttons
- Primary: Tawasol Blue background with white label.
- Secondary: white/surface background, blue border or text.
- Destructive: reserved red treatment with explicit confirmation where needed.
- Use consistent 8–12 px corner radii and clear hover, focus, pressed, and disabled states.

### Feed and cards
- Use white surfaces on Soft Gray backgrounds in light mode.
- Separate posts with subtle borders rather than heavy shadows.
- Keep timestamps, action labels, and metadata visually quieter than post content.
- Give avatars a consistent size and preserve readable spacing around post actions.

### Interaction states
- Like: distinguish selected state with both icon fill and accessible label.
- Bookmark: use a clear saved/unsaved state.
- Follow: use a strong primary action, then a quieter following state.
- Online: green indicator plus an accessible text label where appropriate.
- Character meter: show remaining characters and a clear warning/error state near the limit.

### Dark mode
Use Deep Navy for elevated surfaces and a near-black page background (`#020617`). Use off-white text (`#F8FAFC`) and muted slate text (`#94A3B8`). Keep Tawasol Blue for primary actions, checking contrast for each component.

## 6. Voice and writing style

- **Human:** write like a helpful community, not a corporate system.
- **Direct:** prefer short, clear labels and useful feedback.
- **Positive:** encourage participation without sounding overly promotional.
- **Respectful:** explain actions and privacy-related choices plainly.

Examples:
- “What’s happening?” rather than “Create a new publication”.
- “You’re all caught up” rather than “No records found”.
- “Follow” / “Following” rather than ambiguous icon-only controls.

## 7. Product identity checklist

- [ ] Use the same logo geometry across web, mobile, and social assets.
- [ ] Keep blue as the primary action color, not a background for every component.
- [ ] Apply Inter and IBM Plex Sans Arabic consistently.
- [ ] Verify RTL layouts independently; do not simply mirror every icon.
- [ ] Test text and interactive-state contrast in light and dark modes.
- [ ] Test the icon at 16, 24, 32, and 48 px.
- [ ] Provide visible keyboard focus and accessible names for icon-only buttons.

---

**Design direction:** Clean, human-centered, conversation-first.  
**Brand promise:** Connect. Share. Belong.

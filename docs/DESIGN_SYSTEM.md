# Visual and interaction system

The direction combines natural landscapes and digital creative expression.

- Hero: teal-blue landscape, peach clouds, warm grass; luminous lime action button and a live colored ASCII character.
- Navigation: original dark translucent command dock with icon-and-label anchors, active highlighting and cursor proximity motion.
- Work: dark double-row gallery with opposing scroll movement. Cards show uploaded project imagery if available; illustrative concept designs are distinctly identified.
- Case studies: pale editorial surfaces and layered sticky cards. Narrow and short screens use ordinary document flow.
- About: deep forest-toned section with serif headline and scroll-activated word reveal.
- Services: self-hosted Kanit Black heading and large service numbers, Kanit semibold titles and regular body copy, white background and horizontal rules.
- Contact: photo-real wildflower meadow, subtle parallax, drifting petals, tap-to-bloom interaction.

Shared color, typography and spacing primitives live in `src/client/styles/tokens.css`. All component-specific media queries are colocated. The CSS respects CSS pixel dimensions and fluid typography, and canvas rendering pauses when offscreen. Users who prefer reduced motion receive a still portrait, ordinary scroll gallery, and immediate text visibility.

The ASCII renderer samples pixels from the transparent portrait into a luminance-based glyph grid. It runs on a regular capped animation cadence, adds a progressive reveal, small breathing motion, pointer ripple and occasional chromatic glyph distortion.

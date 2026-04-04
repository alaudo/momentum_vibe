# Project Context
Game: "Momentum: Stranded" - A sci-fi survival top-down physics game.
Framework: Phaser 3 with Matter.js physics integration natively.
Language: ES6+ JavaScript.
Architecture: Modular. Logic separated into Physics.js, Input.js, Entities.js, LevelGen.js.

# Core Directives
1. STRICT PHYSICS: Do NOT fake physics or use Arcade physics. Use Matter.js bodies exclusively. Handle mass, friction, and restitution (bounciness) dynamically.
2. PROCEDURAL GRAPHICS FIRST: Generate graphics procedurally using Phaser's Graphics API (drawing circles, rectangles). Do not use external image sprites.
3. AUDIO: Use the ZzFX micro-library for procedural collision and UI sound generation. No external audio files.
4. DELAYED STATE UPDATES: For modifier pads/bouncers (+2, -1, etc.), render a floating text indicator immediately when a ball hits them. However, ONLY apply the actual Matter.js physical mass/weight change once the ball's velocity reaches zero (comes to a complete rest).

# Game Logic Constants & Rules
- SCALE: Grid-based, each tile is 10x10 internal points. Display at 16px per tile.
- WEIGHT CLASSES:
  - Class 1 (Weight 1-4): Flying (immune to abyss/water), brittle (1-2 hits on spikes to perish)
  - Class 2 (Weight 5-8): Wooden (float in water, fall in abyss), medium durability (3 hits on spikes)
  - Class 3 (Weight 9-12): Hard (sink in water, fall in abyss), immune to spikes entirely
- FORCE SYSTEM: Every shot depletes a global "Force" pool. Depletion formula: (Pull Power * Ball Weight). UI trajectory line shows real-time estimated Force cost before releasing shot.

# Development Workflow
- Work incrementally. Test base mechanics before adding layered rules.
- Refer strictly to the Game Design Document for mechanic intricacies.

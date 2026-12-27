# Nim feels it

A texting page where the room reacts to what you send.

    npm install
    npm run dev      # local
    npm test         # reads the test messages in English, Hindi, Hinglish, slang and emoji
    npm run build    # static site in dist/

## Two versions
- The room (`npm run dev`, `npm run build`): `src/App.tsx`, the full scene around the chat.
- The phone (`npm run dev:phone`, `npm run build:phone`, output in `dist-phone/`): `src/phone/`, clean and white, with a keyboard that reacts.

Both share the understanding, the engine and Nim.

## How it fits together
- `src/understanding/` turns text into a `Reading` (mood, second mood, intensity, language, things mentioned).
  `local.ts` + `lexicon.ts` answer instantly and offline. `ai.ts` asks Claude and validates the answer.
- `src/engine/` turns a mood into behaviour. `moods.ts` is the one table to edit: colours, pose, gesture, type, bubble art,
  scenes, particles and sound for each mood. `particles.ts` is one canvas; `motion.ts` performs bubbles and letters.
- `src/components/` draws it: Nim (a rig driven by numbers), Scenes, Bubble, Composer, PatchBook.

To add a mood: add its id in `types.ts`, words in `lexicon.ts`, a row in `moods.ts` and replies in `replies.ts`.

## Claude, without a key in the browser
On claude.ai the page asks Claude as the person viewing it. To host it elsewhere, deploy `api/feel.ts` with
`ANTHROPIC_API_KEY` set on the server, and build with `VITE_FEEL_API=/api/feel`. Without either, the local reading does everything.

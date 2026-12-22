# The Party Paper friends

Nineteen original animals, one per game. They were designed for this project and drawn in code (`art/`), not generated from or modelled on existing characters.

![Every friend in six variants](docs/characters.png)

<!-- roster -->
| Friend | Game | Role | Character |
| --- | --- | --- | --- |
| Benny Bear (`benny-bear`) | Bingo | Bingo host | Warm, welcoming and organized |
| Felix Fox (`felix-fox`) | Word search | Word detective | Clever and observant |
| Milo Monkey (`milo-monkey`) | Charades | Star performer | Energetic and funny |
| Rosie Rabbit (`rosie-rabbit`) | Drawing challenge | Resident artist | Imaginative and enthusiastic |
| Scout Dog (`scout-dog`) | Scavenger hunt | Trail leader | Curious and courageous |
| Pip Penguin (`pip-penguin`) | Conversation cards | Friendly interviewer | Social, expressive and approachable |
| Oliver Owl (`oliver-owl`) | Custom trivia | Quizmaster | Wise, never stuffy |
| Remy Raccoon (`remy-raccoon`) | Word scramble | Letter juggler | Mischievous and quick |
| Cora Cat (`cora-cat`) | Would you rather | Keeper of the crossroads | Decisive, except when she is not |
| Hugo Hedgehog (`hugo-hedgehog`) | Never have I ever | Keeper of harmless secrets | Bashful, then very chatty |
| Tilly Turtle (`tilly-turtle`) | This or that | Quick-pick champion | Slow walker, fast chooser |
| Dash Duck (`dash-duck`) | Truth or dare | Spinner of the wheel | Bold, bouncy and kind |
| Walter Walrus (`walter-walrus`) | Crossword | Clue captain | Patient and full of puns |
| Mabel Mouse (`mabel-mouse`) | Maze | Pathfinder | Small, steady and never lost |
| Kiko Koala (`kiko-koala`) | Sudoku | Number napper | Calm, careful and logical |
| Ellie Elephant (`ellie-elephant`) | Memory match | Never forgets a pair | Gentle, with a famous memory |
| Fern Frog (`fern-frog`) | Story blanks | Teller of silly tales | Dramatic and delightful |
| Lola Lion (`lola-lion`) | Music guessing | Bandleader | Loud heart, good ears |
| Theo Tiger (`theo-tiger`) | Flashcards | Study buddy | Focused and encouraging |
<!-- /roster -->

## Files

`assets/characters/<id>/<id>-<variant>.svg`

| Variant | Use |
| --- | --- |
| `primary` | Game cards, workspace, sheets |
| `welcome` | Panels, play setup |
| `celebrate` | After generating or finishing |
| `think` | Instructions, errors |
| `avatar` | Lists |
| `outline` | Coloring and save-ink sheets |

Scenes are in `assets/illustrations/`, sharing images in `assets/social/`, template previews in `assets/previews/`.

## Rules

- Same plum outline, round shapes, flat color with one shade. Each friend keeps their outfit and prop.
- The friend belongs to the game. Do not swap them for decoration.
- Never let a friend cover text, a puzzle or a control. The print tests check this.
- Decorative images have empty alt text; the game name next to them carries the meaning.
- Kind and calm. No weapons, alcohol, romance or teasing.

## Changing or adding one

Edit `art/friends.mjs`, then `npm run art`, `npm run art:previews` and `npm run art:reference`. New files must also be listed in `scripts/public-artifact.mjs`.

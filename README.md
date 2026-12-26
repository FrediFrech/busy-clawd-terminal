<h1 align="center">busy-clawd for the terminal</h1>

<p align="center"><b>English</b> · <a href="README.de.md">Deutsch</a></p>

<p align="center">
A small Clawd stands on Claude Code's prompt line and acts out what Claude is doing.<br>
He dresses up for Christmas, New Year's Eve and Easter.
</p>

<p align="center"><img src="docs/held-en.gif" alt="Clawd in a Santa hat stands on the prompt line beside presents and a Christmas tree. He thinks, reads, writes code, gets three helpers, runs a command and cheers at the end."></p>

<p align="center"><sub>Clawd is drawn here by the mod's own code, and the conversation beside him is an example. The pictures further down are enlarged.</sub></p>

> He speaks English and German. He starts in your computer's language, and `/clawd english` or `/clawd deutsch` switches him over.

## Install

In Claude Code:

```
/plugin install busy-clawd-terminal --marketplace FrediFrech/busy-clawd-terminal
```

Or in your shell:

```
claude plugin install busy-clawd-terminal --marketplace FrediFrech/busy-clawd-terminal
```

Then restart Claude Code, and there he is.

**What he needs:**

- a terminal that draws Unicode octants itself, such as Windows Terminal 1.25 or newer
- a recent version of Claude Code (tested with 2.1.353 on Windows 11)

<details>
<summary><b>Update and remove</b></summary>

```
claude plugin marketplace update busy-clawd-terminal
claude plugin update busy-clawd-terminal@busy-clawd-terminal
```

```
claude plugin uninstall busy-clawd-terminal@busy-clawd-terminal
```

</details>

## Four themes

On `auto`, the theme follows your computer's date.

<table>
<tr>
<td align="center" width="50%"><img src="docs/weihnachten-en.gif" alt="Clawd in a Santa hat in the snow, a present pops open and the tree sparkles"><br><b>Christmas</b><br>December 1 to 26</td>
<td align="center" width="50%"><img src="docs/silvester-en.gif" alt="The countdown on the sign runs out, then it says 2027 and fireworks go up"><br><b>New Year's Eve</b><br>December 27 to January 3</td>
</tr>
<tr>
<td align="center" width="50%"><img src="docs/ostern-en.gif" alt="Clawd with bunny ears, a chick peeks out of the big egg"><br><b>Easter</b><br>14 days before Easter Sunday to Easter Monday</td>
<td align="center" width="50%"><img src="docs/ohne.gif" alt="Clawd sleeps in a nightcap, a sheep jumps over him"><br><b>No theme</b><br>the rest of the year, with coffee and a cactus</td>
</tr>
</table>

In the last hour of the year, his sign counts down the seconds.

## While Claude works

<table>
<tr>
<td align="center" width="33%"><img src="docs/nachricht.gif" alt="Clawd stands under a thought bubble"><br><b>Your message arrives</b><br>He thinks on his feet</td>
<td align="center" width="33%"><img src="docs/lesen.gif" alt="Lines of text move past on the laptop"><br><b>Reading and searching</b><br>Line by line</td>
<td align="center" width="33%"><img src="docs/code.gif" alt="Clawd types, colorful lines of code run across the laptop"><br><b>Writing code</b><br>Colorful lines</td>
</tr>
<tr>
<td align="center" width="33%"><img src="docs/befehl.gif" alt="Clawd types, green lines run across a dark terminal"><br><b>Running a command</b><br>A small terminal</td>
<td align="center" width="33%"><img src="docs/web.gif" alt="A web page loads on the laptop"><br><b>Browsing the web</b><br>Pages loading</td>
<td align="center" width="33%"><img src="docs/antwort.gif" alt="Clawd types, a bright page fills with text"><br><b>Writing a reply</b><br>A page filling up</td>
</tr>
<tr>
<td align="center" width="33%"><img src="docs/komprimieren.gif" alt="Clawd presses a stack of paper together"><br><b>Compacting the conversation</b><br>He squashes the stack of paper</td>
<td align="center" width="33%"><img src="docs/verbindung.gif" alt="The laptop shows an exclamation mark on red, Clawd looks sad"><br><b>No connection</b><br>A red exclamation mark</td>
<td align="center" width="33%"><img src="docs/fertig.gif" alt="Clawd hops with raised arms in confetti"><br><b>Done</b><br>Three hops and confetti</td>
</tr>
</table>

After 24 quiet seconds he sits down, and after three minutes he falls asleep. If you run out of usage, he goes to sleep right away.

## His helpers

<table>
<tr>
<td align="center" width="50%"><img src="docs/agenten.gif" alt="An elf, a reindeer and a snowman pop up beside Clawd, work with him and leave again"><br><b>Agents work for him</b><br>A helper for each one, up to five at a time</td>
<td align="center" width="50%"><img src="docs/brief.gif" alt="An envelope flies back and forth between Clawd and his helpers"><br><b>Messages</b><br>They fly back and forth as letters</td>
</tr>
</table>

Every theme has five helpers of its own:

<table>
<tr>
<td align="center" width="50%"><img src="docs/helfer-weihnachten.gif" alt="Elf, reindeer, snowman, gingerbread and angel beside Clawd"><br><b>Christmas</b><br>elf, reindeer, snowman, gingerbread, angel</td>
<td align="center" width="50%"><img src="docs/helfer-silvester.gif" alt="Five New Year's Eve helpers beside Clawd"><br><b>New Year's Eve</b><br>party guest, lucky pig, chimney sweep, waiter with champagne, four-leaf clover</td>
</tr>
<tr>
<td align="center" width="50%"><img src="docs/helfer-ostern.gif" alt="Bunny, chick, sheep, ladybug and Easter egg beside Clawd"><br><b>Easter</b><br>bunny, chick, sheep, ladybug, Easter egg</td>
<td align="center" width="50%"><img src="docs/helfer-ohne.gif" alt="Five small Clawds with a pencil, a wrench, a book, a magnifying glass and a cup"><br><b>No theme</b><br>with a pencil, a wrench, a book, a magnifying glass and a cup</td>
</tr>
</table>

## Click him

<p align="center"><img src="docs/klick-en.gif" alt="A mouse pointer clicks his hat, face, belly and feet in turn. Clawd answers differently each time."></p>

His hat, face, belly, arms and feet all react differently. Every helper and every object answers too, and each theme has words of its own.

## Commands

| Command | What it does |
| --- | --- |
| `/clawd` | shows the settings and the next themes |
| `/clawd auto` | picks the theme by date |
| `/clawd christmas`, `newyear`, `easter` or `none` | sets a theme |
| `/clawd small` or `/clawd big` | changes his size |
| `/clawd off` or `/clawd on` | hides him or brings him back |
| `/clawd english` or `/clawd deutsch` | picks his language |

The German words, such as `/clawd weihnachten`, work too, whichever language he speaks.

## Good to know

- **In fullscreen he takes up no space.** He floats over the conversation, and the line above the prompt is his floor. If there is a hint on it, he sits on top. Outside fullscreen he gets six rows of his own above the prompt.
- **In very small windows** he stays away, so that enough of the conversation is visible.
- **With reduced motion** he keeps still.
- **He is light on your processor.** While Claude works he takes about 7% of one processor core, and about 3% while he sits and rests. That is half of what version 2.0 needed, with the same frame rate and the same picture. <sub>Measured in Claude Code 2.1.353 on Windows 11 with a Ryzen 9 5900XT, as the difference between running with and without him.</sub>
- **He only looks at the kind of work:** which tool is running, whether agents come or go, whether a reply is finished and whether your usage has run out. He uses no network, opens no files and has no dependencies. Only the theme, the size, the language and whether he is hidden are saved.

<details>
<summary><b>How it works, and working on him</b></summary>

He is drawn with Unicode octants, which are 2 × 4 dots per cell. He is only repainted when the picture has changed: 20 times a second while someone is moving, 10 times during work and the small scenes while he rests, and only once or twice in between.

```
claude --plugin-dir .          # try your copy
claude plugin validate .
claude plugin test .
```

| File | What's in it |
| --- | --- |
| `hooks/register.tsx` | follows the session and puts him on the prompt line |
| `hooks/terminal.tsx` | draws each frame and hears clicks |
| `hooks/show.ts` | movements, scenes, objects and helpers |
| `hooks/sprites.ts` | every drawing, one letter per dot |
| `hooks/dots.ts` | colors and octants |
| `hooks/season.ts` | which theme is on when |
| `hooks/acts.ts` | which tool he acts out how |
| `hooks/words.ts` | what everyone says when clicked, in both languages |

</details>

## Origin and license

Based on the original [samyin999/busy-clawd](https://github.com/samyin999/busy-clawd) for the desktop app. The characters and animations are redrawn for the terminal. The code is under the [MIT license](LICENSE).

A fan project, not made or endorsed by Anthropic. Clawd belongs to Anthropic and is not covered by the license.

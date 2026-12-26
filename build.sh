#!/bin/bash
# Assemble the single-file game from its source modules.
cd "$(dirname "$0")/src"
export LC_ALL=C
{ cat <<'H'
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Graven Deep</title>
<meta name="claude:search" content="Graven Deep is an action role-playing game in retro pixel art, set in a ruined kingdom where the names of the dead have been scraped from the walls. The player picks one of seven heroes, learns skills from any class, joins them into combos, carves the names of fallen bosses into a weapon, follows a ten-area story campaign with three endings, then runs randomized maps from a hub, collecting loot, skills and passive tree points. It plays with touch, mouse and keyboard or a gamepad. Similar to isometric dungeon crawlers and hack and slash games.">
<meta name="theme-color" content="#0b0a09"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="format-detection" content="telephone=no">
<!--
  GRAVEN DEEP: a single-file action RPG. Only the recorded music (music/*.mp3) lives outside this file, and the game plays without it.

  Controls   WASD move, mouse aim, LMB / RMB / Q / E abilities, Space dash
             F pick up (hold to wear), mine, gather or interact, X salvage, B bag, P passive tree, J skills, C combos, U gems, N names, K skill levels, L quests, R healing draught, H buffs of frayed items, Tab map overlay, I or Esc character sheet and pause
             M Atlas, O Oath, T stash. In menus: arrows or WASD move, Enter picks, Q / E turn pages, Esc steps back, / searches
             Every key and pad button can be changed under Options, Controls
             Shift click moves an item between bag and stash, right click wears, uses or refunds, Ctrl Z takes a point back
             Touch: left thumb moves, right thumb attacks, slide off a button to aim
             Gamepad: sticks, RT / LT / X / B abilities, A dash, Y interact, LB draught, RB salvage. In menus: D-pad moves, A picks, B steps back, X moves over, Y uses, LB / RB pages
  Chronomancer  Stasis Field, volley so echoes overlap, Lance slowed foes, then Rewind to heal or ride into Overdrive
  Riftwarden    Anchor the pack in, collapse a Graviton Well, finish flail combos for charges, Bulwark while swarmed
  Blightcaller  Paint Acid, add Frost to shatter or Fire to detonate, hold for Critical Mass, raise the corpses
  Thread-Cutter Pin foes, tie the weak ones to the strong one, kill the weak ones, Unravel at the most Threads
-->
<style>
H
cat ../font/font.css style.css; echo '</style></head><body><canvas id="gl"></canvas><canvas id="game"></canvas><div id="pad"></div><div id="ui"></div>'
echo '<!-- three.js 3D library, MIT licence, (c) 2010-2026 three.js authors, bundled so the game stays offline -->'; echo '<script>'; cat ../vendor/three.iife.js; echo '</script>'; echo '<script>'
cat 0*.js 10_main.js; echo '</script></body></html>'; } > ../game/graven-deep.html
cd ..
node build/stamp.js

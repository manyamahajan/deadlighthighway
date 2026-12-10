# Deadlight Highway

A 3D driving and zombie shooter that runs in the browser. Drive through storms, shoot zombies with a turret, plow through them, and beat a boss at the end of each storm.

![Title screen](docs/title-screen.png)

## Play

Open `index.html` in a browser. Everything is in that one file, so no install or server is needed.

## Controls

| Key | Action |
|---|---|
| A / D or Left / Right | Steer |
| W / S or Up / Down | Speed up / slow down |
| Mouse | Aim (the gun fires when the crosshair is red, on a zombie in range) |
| Shift | Boost |
| 1–4, Q or mouse wheel | Switch weapon |
| E or F | Drop a mine |
| R or G | EMP |
| M | Mute |
| Esc | Pause |
| Enter or Space | Leave the shop |

The graphics quality setting is on the title screen and the pause menu.

### On iPad and phones

Touch controls appear on their own on touch screens.

- **Left stick:** push up to speed up, pull down to slow down (all the way down stops the car), and push sideways to steer.
- **Right stick:** moves the crosshair. The gun fires on its own when the crosshair is red. You can also tap the road to put the crosshair there.
- **Buttons beside the right stick:** Boost (hold, the fill shows your nitro), weapon switch (shows the current weapon and ammo), Mine and EMP.

## Features

- Bloom and glow, wet roads with reflections, rain on the screen, speed lines and camera shake.
- Forest, desert, snow and city areas, with a day, sunset and night cycle.
- Abandoned cars, burning wrecks, gas stations, tunnels and collapsing bridges.
- Zombie types: shambler, sprinter, lunger, brute, spitter, bloater and climber.
- Three bosses that rotate each storm: Juggernaut, Broodmother and Stormcaller.
- Weapons: auto-turret, shotgun, rockets and flamethrower, plus mines and EMP.
- An upgrade shop between storms: armor, turret, nitro and ram plating.

The crosshair works like this:

![Crosshair guide](docs/crosshair-guide.png)

## Editing the game

The game's source is split into pieces in `src/`. After changing them, rebuild `index.html` with:

```bash
./build.sh
```

This needs Python 3 and Node.js.

- `src/engine1.js` to `src/engine5.js`: the game engine (spawning, weapons, bosses, effects, HUD data).
- `src/addons.js`: shaders, post-processing, particles and 3D model builders.
- `src/game.js`: audio, sky, zombie models and the car model.
- `src/p1.js` and `src/p3.js`: the libraries and the on-screen UI (title, HUD, shop, pause menu).
- `src/head.html` and `src/tail.html`: the page around the script.

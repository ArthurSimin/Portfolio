# Arthur Simão’s Portfolio

My personal site for the games, mods, and tools I build. It pairs an animated ASCII sky with hand-drawn buttons, a Minecraft avatar, and a clickable Geometry Dash cube.

**[Visit the live portfolio](https://arthursimin.github.io/Portfolio/)**

## Featured projects

- [Create: Physics & Aeronautics](https://modrinth.com/modpack/create-physics-and-aeronautics) — a Create modpack from the Reforgetting Team focused on physics and vehicles.
- [Vanta](https://github.com/ArthurSimin/Vanta) — a C++ game launcher for Linux with Wine and Proton support.
- [Badgeworks](https://github.com/ArthurSimin/Badgeworks) — a browser-based tool for building custom README badges.

## Run locally

Clone the repository, open it in your terminal, and serve it with Python 3. The site uses plain HTML, CSS, and JavaScript.

```sh
git clone https://github.com/ArthurSimin/Portfolio.git
cd Portfolio
python3 -m http.server 4173 --bind 127.0.0.1
```

Open [localhost:4173](http://127.0.0.1:4173/). The moon button switches sky themes. The site respects the system’s reduced motion preference.

## Credits

The animated background uses [ASCII Sky by unvalley](https://github.com/unvalley/ascii-sky). Its [MIT license](sky/LICENSE) is included in this repository.

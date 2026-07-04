# CPU Fluid Simulation

An interactive 2D fluid simulation written in JavaScript and rendered with the HTML Canvas 2D API.

This project implements a CPU-based Eulerian fluid solver. Density is carried through a velocity field, user input injects smoke and motion, and the result is visualized as colorful fluid-like motion directly in the browser.

[Access the simulation here](https://freddycoppa.github.io/fluidsim-cpu/)

## Features

* Interactive mouse-driven fluid input
* Density splats with smooth Gaussian-style falloff
* Velocity splats from mouse movement
* Semi-Lagrangian advection for density and velocity
* Staggered MAC-style velocity grid
* Iterative projection step to reduce divergence
* Exponential density decay
* Color-mapped density visualization
* Pure JavaScript implementation with no build step

## Demo Controls

* **Move mouse**: inject velocity into the fluid
* **Click / hold mouse**: add density
* **Space**: add random density and velocity splats

## Acknowledgements

Inspired by Matthias Müller’s fluid simulation work from [matthias-research](https://github.com/matthias-research).

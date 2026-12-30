# How to transform

An interactive explanation of matrix multiplication. Combine rotations, translations, scalings and shears, and see what each matrix does to a picture.

**[Open the app](https://axeljaeger.github.io/htt/)**

![A house is first moved to the right and then rotated around the origin](docs/screenshot.png)

## How it works

The equation at the bottom reads from right to left, as in maths. It starts with the picture `x`, and each matrix transforms the result of the one to its right. The drawing shows the picture before, between and after all steps, with lines that connect the points.

- **Change a matrix:** select one or more of its bold numbers, then move the slider. A rotation needs no selection.
- **Add a matrix:** use the coloured bars between the matrices (RO = rotation, TR = translation, SC = scaling, SH = shear).
- **Reorder matrices:** drag a matrix by its title.
- **Change the picture:** use the smiley and house buttons at the right end of the equation.

The app works on touch devices, can be installed and runs offline.

## Development

The app is built with [Angular](https://angular.dev). You need Node.js and [pnpm](https://pnpm.io).

```sh
pnpm install
pnpm start        # dev server on http://localhost:4204
pnpm build        # production build in dist/htt
pnpm storybook    # component stories on http://localhost:6006
```

The unit tests run with Vitest in headless Chromium. Download the browser once, then run them:

```sh
pnpm exec playwright install chromium
pnpm test
```

## Deployment

Every pull request is built and tested. Every push to `main` is also deployed to GitHub Pages if both succeed.

## License

[MIT](LICENSE). The icons are [Material Icons](https://github.com/google/material-design-icons) by Google, licensed under the [Apache License 2.0](https://www.apache.org/licenses/LICENSE-2.0).

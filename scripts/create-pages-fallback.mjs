import { copyFileSync, existsSync } from 'node:fs';

const outputDirectories = [
  'dist/frontenf-proyecto-2/browser',
  'dist/frontenf-proyecto-2',
];
const outputDirectory = outputDirectories.find((directory) =>
  existsSync(`${directory}/index.html`),
);

if (!outputDirectory) {
  throw new Error('Could not find the Angular build output index.html.');
}

copyFileSync(`${outputDirectory}/index.html`, `${outputDirectory}/404.html`);

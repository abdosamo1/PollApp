# PollApp

PollApp is a survey-collector website. Users can answer existing surveys or create
their own, and watch responses come in with live tracking as people submit them.

## Features

- **Create a survey** – build a poll with custom questions and answer options.
- **Answer a survey** – respond to any published survey through a simple form.
- **Live results** – see answers update in real time as responses are submitted.

## Tech stack

| Area        | Technology                    |
|-------------|-------------------------------|
| Framework   | Angular 22                    |
| Language    | TypeScript                    |
| Styling     | SCSS                          |
| Templates   | HTML                          |
| Reactivity  | RxJS                          |
| Tooling     | Angular CLI, Vitest, Prettier |

## Project layout

```
src/
  app/            Angular components, routes and config
  index.html      App shell
  main.ts         Bootstrap entry point
  styles.scss     Global styles
public/           Static assets (fonts, images) served at the site root
angular.json      Angular workspace config
package.json      Dependencies and scripts
```

## Getting started

```bash
npm install
npm start        # dev server at http://localhost:4200 (opens the browser)
```

## Scripts

| Command         | Description                     |
|-----------------|---------------------------------|
| `npm start`     | Run the dev server (`ng serve`) |
| `npm run build` | Production build (`ng build`)   |
| `npm run watch` | Development build in watch mode |
| `npm test`      | Run unit tests (Vitest)         |

# Listening Studio

A local React practice site based on the TOEFL iBT Official Guide, Pocket Edition. Progress is stored in the browser on the current device.

- **Listening** includes five sets from Chapter 3, 60 questions, 35 MP3 tracks, transcripts, and answer explanations.
- **Reading** includes six sets from Chapter 2, 108 questions, the original everyday-reading layouts, and answer explanations. The Reading library also has a downloadable PDF containing all six sets.

## Start on Windows

Double-click **Start Listening Studio.cmd**. It installs dependencies if needed and opens the site in your browser. Keep its terminal window open while practicing. The app requires Node.js 20.19+ or 22.12+.

You can also start it from the project folder in PowerShell with `npm.cmd ci` followed by `npm.cmd run dev`.

## Production build

Run `npm.cmd run build` to generate the static site and audio in `dist/`. Use `npm.cmd run preview` to serve that build locally.

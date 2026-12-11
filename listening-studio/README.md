# Listening Studio

A local React practice site for the five Chapter 3 listening sets from the TOEFL iBT Official Guide, Pocket Edition. The site includes 60 questions, 35 bundled MP3 tracks, and transcripts and answer explanations in the results view. Progress is stored in the browser on the current device.

## Start on Windows

Double-click **Start Listening Studio.cmd**. It installs dependencies if needed and opens the site in your browser. Keep its terminal window open while practicing. The app requires Node.js 20.19+ or 22.12+.

You can also start it from the project folder in PowerShell with `npm.cmd ci` followed by `npm.cmd run dev`.

## Production build

Run `npm.cmd run build` to generate the static site and audio in `dist/`. Use `npm.cmd run preview` to serve that build locally.

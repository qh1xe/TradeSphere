# Beginner course

`trading-basics/` contains the original Mindsmith SCORM 1.2 export from
`Trading_Basics_for_Complete_Beginners-scorm12.zip`.

Launch it through `/learntrading`, which loads `public/scorm-player.js` before
opening the package in an iframe. The player provides the SCORM API expected by
the package and stores resume data, lesson status, scores and interactions in
browser localStorage. Each browser gets a random learner identifier; no account
name or email is sent by this player. Progress is device/browser specific and
is not synchronized with TradeSphere accounts. Clearing site storage clears it.

The export is dynamic: lesson content is loaded from Mindsmith, so internet
access and continued availability of the published Mindsmith course are required.
It is a course package, not a bundled standalone LMS server.

Keep the course directory and player together when deploying. The existing
`learning.js` sample lessons are no longer loaded; their saved progress remains
separate from this course. Verify the adapter with:

```
node --test tests/scorm-player.test.mjs
```

## Market structure course

`market-structure/` contains the original SCORM 1.2 export from
`Reading_Market_Structure__Trends_and_Breakouts-scorm12.zip`.
Launch through `/learntrading/market-structure` or the course library on
`/learn-to-trade`. Both courses use the same player, with independent browser
storage keys and the package-specific launch data from `config/courses.php`.
This export also loads content from Mindsmith and requires internet access.

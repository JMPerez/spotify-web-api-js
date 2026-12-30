# Spotify Web API JS [![Node.js CI](https://github.com/JMPerez/spotify-web-api-js/actions/workflows/build.yaml/badge.svg)](https://github.com/JMPerez/spotify-web-api-js/actions/workflows/build.yaml) <a href="https://www.buymeacoffee.com/jmp"><img src="https://img.buymeacoffee.com/button-api/?text=Buy me a coffee&emoji=&slug=jmp&button_colour=BD5FFF&font_colour=ffffff&font_family=Poppins&outline_colour=000000&coffee_colour=FFDD00" height="20"></a>

This is a lightweight wrapper for the [Spotify Web API](https://developer.spotify.com/documentation/web-api/). It includes helper functions for **all Spotify's endpoints**, such as fetching metadata (search and look-up of albums, artists, tracks, playlists, shows, episodes, audiobooks) and user's information (your library, playlists, and playback management).

It doesn't have any dependencies and supports callbacks and promises. It runs in the browser and in Node.js 18+ (via the built-in `fetch`). The wrapper covers the requests themselves — obtaining and refreshing access tokens (the OAuth flows) is up to you; [spotify-web-api-node](https://github.com/thelinmichael/spotify-web-api-node) historically offered built-in server-side authorization, but it has been unmaintained since 2022 and doesn't cover the current endpoint surface.

A list of selected wrappers for different languages and environments is available on the Developer site's [Libraries page](https://developer.spotify.com/web-api/code-examples/).

The wrapper includes helper functions to do the following:

#### Music, Podcast, and Audiobook metadata

- Albums, artists, tracks and playlists
- Shows and episodes (podcasts)
- Audiobooks and audiobook chapters
- Albums for a specific artist

#### Profiles

- User's display name, followers, and profile image

#### Search

- Albums, artists, tracks, playlists, shows, episodes, and audiobooks

#### Playlist Management

- Get a user's playlists
- Create playlists
- Change playlist details
- Get, add, remove, replace, and reorder a playlist's items (tracks and episodes)
- Upload custom playlist cover image

#### User's Library

- Save, remove, and check any type of item (tracks, albums, shows, episodes, audiobooks, artists, users, playlists) in your library using Spotify URIs
- Get your saved tracks, albums, shows, episodes, and audiobooks

#### Personalization

- Get a user’s top artists and tracks based on calculated affinity
- Get current user’s recently played tracks

#### Follow

- Get followed artists

### A note on deprecated endpoints

Spotify's [February 2026 Web API platform security update](https://developer.spotify.com/documentation/web-api/references/changes/february-2026) removed several endpoints from the API (browse, batch look-ups, per-type library endpoints, playlist `/tracks` routes, follow endpoints, and other-user profile routes), and its [November 2024 changes](https://developer.spotify.com/blog/2024-11-27-changes-to-the-web-api) restricted access to related artists, recommendations, and audio features/analysis.

The wrapper keeps the methods wrapping those endpoints for backwards compatibility with apps that have extended quota, but they are marked `@deprecated` in the JSDoc and in the TypeScript definitions, together with the method that replaces them. See the [migration guide](https://developer.spotify.com/documentation/web-api/tutorials/february-2026-migration-guide) for more information.

## What's new in v2

Version 2 modernizes the internals while keeping the public API compatible for almost all use cases. The breaking changes:

- **Requests use `fetch` instead of XMLHttpRequest.** Modern browsers and Node 18+ are supported; legacy browsers (IE11) are not.
- **`setPromiseImplementation` is a no-op.** The library always uses the native `Promise`. Calls to it keep working but do nothing.
- **Rejections are `WebApiError` objects** with `status` (HTTP status code) and `body` (parsed error response, if any) properties, instead of the raw request object.
- **Multiple instances are independent.** The access token is instance state, so two instances no longer share credentials (see [#216](https://github.com/JMPerez/spotify-web-api-js/issues/216)).
- **Save/remove library methods send `{"ids": [...]}`** in the request body, fixing 400 errors from Spotify (see [#228](https://github.com/JMPerez/spotify-web-api-js/issues/228)).

It also adds methods for the endpoints introduced since 1.5.2: audiobooks, chapters, saved episodes, the consolidated library endpoints (`saveItemsToMyLibrary`, `removeItemsFromMyLibrary`, `containsMySavedItems`), the playlist items endpoints (`getPlaylistItems`, `addItemsToPlaylist`, `replaceItemsInPlaylist`, `reorderItemsInPlaylist`, `removeItemsFromPlaylist`), `getMyCurrentQueue`, and `searchAudiobooks`.

#### Player

- Get a user's available devices
- Get information about the user's current playback
- Get the user's currently playing track
- Transfer a user's playback
- Start/Resume a user's playback
- Pause a user's playback
- Skip user's playback to next track
- Skip user's playback to previous track
- Seek to position in currently playing track
- Set repeat mode on user's playback
- Set volume for user's playback
- Toggle shuffle for user's playback
- Queue a track or an episode
- Get the user's playback queue

## Installation

    $ npm install -S spotify-web-api-js

Requests are made using the standard [`fetch` API](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API), available in all modern browsers and Node 18+.

Then, in your javascript file

```js
const SpotifyWebApi = require('spotify-web-api-js');
const spotifyApi = new SpotifyWebApi();
// spotifyApi.searchTracks()...
```

or, if you are using ES modules:

```js
import SpotifyWebApi from 'spotify-web-api-js';

const spotifyApi = new SpotifyWebApi();
```

or by making a copy of the `src/spotify-web-api.js` file

## Usage

The wrapper supports callback functions as well as [Promises](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise) (native).

First, instantiate the wrapper.

```js
const spotifyApi = new SpotifyWebApi();
```

If you have an access token, you can set it doing:

```js
spotifyApi.setAccessToken('<here_your_access_token>');
```

When you set an access token, it will be used for signing your requests. An access token is required for all endpoints. Each instance keeps its own access token, so you can use several instances with different tokens at the same time.

Here you see how to get basic information using a function like `getArtistAlbums`:

```js
// get Elvis' albums, passing a callback. When a callback is passed, no Promise is returned
spotifyApi.getArtistAlbums('43ZHCT0cAZBISjO8DG9PnE', (err, data) => {
  if (err) console.error(err);
  else console.log('Artist albums', data);
});

// get Elvis' albums, using Promises
spotifyApi
  .getArtistAlbums('43ZHCT0cAZBISjO8DG9PnE')
  .then((data) => {
    console.log('Artist albums', data);
  })
  .catch((err) => {
    console.error(err);
  });
```

The promises also expose an `abort` method that aborts the underlying request. This is useful to cancel
requests that were made earlier and could be resolved out-of-sync:

```js
let prev = null;

function onUserInput(queryTerm) {
  // abort previous request, if any
  if (prev !== null) {
    prev.abort();
  }

  // store the current promise in case we need to abort it
  prev = spotifyApi.searchTracks(queryTerm, { limit: 5 });
  prev
    .then((data) => {
      // clean the promise so it doesn't call abort
      prev = null;

      // ...render list of search results...
    })
    .catch((err) => {
      console.error(err);
    });
}
```

The functions that fetch data from the API support also an optional JSON object with a set of options, such as the ones regarding pagination. These options will be sent as query parameters:

```js
// passing a callback - get Elvis' albums in range [20...29]
spotifyApi.getArtistAlbums(
  '43ZHCT0cAZBISjO8DG9PnE',
  { limit: 10, offset: 20 },
  (err, data) => {
    if (err) console.error(err);
    else console.log('Artist albums', data);
  }
);

// using Promises - get Elvis' albums in range [20...29]
spotifyApi
  .getArtistAlbums('43ZHCT0cAZBISjO8DG9PnE', { limit: 10, offset: 20 })
  .then((data) => {
    console.log('Album information', data);
  })
  .catch((err) => {
    console.error(err);
  });
```

### More examples

_Note: The following examples use Promises as the return object._

Here you can see more examples of the usage of this wrapper:

```js
// get multiple albums
spotifyApi
  .getAlbums(['5U4W9E5WsYb2jUQWePT8Xm', '3KyVcddATClQKIdtaap4bV'])
  .then((data) => {
    console.log('Albums information', data);
  })
  .catch((err) => {
    console.error(err);
  });

// get an artist
spotifyApi
  .getArtist('2hazSY4Ef3aB9ATXW7F5w3')
  .then((data) => {
    console.log('Artist information', data);
  })
  .catch((err) => {
    console.error(err);
  });

// get multiple artists
spotifyApi
  .getArtists(['2hazSY4Ef3aB9ATXW7F5w3', '6J6yx1t3nwIDyPXk5xa7O8'])
  .then((data) => {
    console.log('Artists information', data);
  })
  .catch((err) => {
    console.error(err);
  });

// get albums by a certain artist
spotifyApi
  .getArtistAlbums('43ZHCT0cAZBISjO8DG9PnE')
  .then((data) => {
    console.log('Artist albums', data);
  })
  .catch((err) => {
    console.error(err);
  });

// search tracks whose name, album or artist contains 'Love'
spotifyApi
  .searchTracks('Love')
  .then((data) => {
    console.log('Search by "Love"', data);
  })
  .catch((err) => {
    console.error(err);
  });

// search artists whose name contains 'Love'
spotifyApi
  .searchArtists('Love')
  .then((data) => {
    console.log('Search artists by "Love"', data);
  })
  .catch((err) => {
    console.error(err);
  });

// search tracks whose artist's name contains 'Love'
spotifyApi
  .searchTracks('artist:Love')
  .then((data) => {
    console.log('Search tracks by "Love" in the artist name', data);
  })
  .catch((err) => {
    console.error(err);
  });
```

### Nesting calls

When you need to make multiple calls to get some dataset, you can take advantage of the Promises to get a cleaner code, or use `async`/`await`:

```js
// track detail information for album tracks
async function printAlbumTracks() {
  try {
    const album = await spotifyApi.getAlbum('5U4W9E5WsYb2jUQWePT8Xm');
    const trackIds = album.tracks.items.map((t) => t.id);
    const tracksInfo = await spotifyApi.getTracks(trackIds);
    console.log(tracksInfo);
  } catch (error) {
    console.error(error);
  }
}

// album detail for the first 10 Elvis' albums
spotifyApi
  .getArtistAlbums('43ZHCT0cAZBISjO8DG9PnE', { limit: 10 })
  .then((data) => data.items.map((a) => a.id))
  .then((albumIds) => spotifyApi.getAlbums(albumIds))
  .then((data) => {
    console.log(data);
  })
  .catch((error) => {
    console.error(error);
  });
```

### Getting user's information

In order to get user's information you need to request a user-signed access token, from either the Implicit Grant or Authorization Code flow. Say for instance you want to get user's playlists. Once you get an access token, set it and fetch the data:

```js
// get an access token
...

// set it in the wrapper
const spotifyApi = new SpotifyWebApi();
spotifyApi.setAccessToken('<here_your_access_token>');
spotifyApi
  .getUserPlaylists('jmperezperez')
  .then((data) => {
    console.log('User playlists', data);
  })
  .catch((err) => {
    console.error(err);
  });

spotifyApi
  .getPlaylist('4vHIKV7j4QcZwgzGQcZg1x')
  .then((data) => {
    console.log('User playlist', data);
  })
  .catch((err) => {
    console.error(err);
  });
```

Some functions don't need to receive the user's id as a parameter, and will use the
user's information from the access token:

```js
const spotifyApi = new SpotifyWebApi();
spotifyApi.setAccessToken('<here_your_access_token>');
spotifyApi
  .getUserPlaylists() // note that we don't pass a user id
  .then((data) => {
    console.log('User playlists', data);
  })
  .catch((err) => {
    console.error(err);
  });
```

## Integrated Typescript Typings

Get great code completion for this package using the integrated typescript typings. It includes the complete typings of the Spotify Web Api too, so you'll know both how to the navigate the API as well as the response you are getting.

![Typings Example](https://raw.githubusercontent.com/JMPerez/spotify-web-api-js/master/typings-example.gif)

### When bundling the library

If you are bundling spotify-web-api-js using e.g. webpack you can include the library and the typings into a typescript file like this:

```typescript
import SpotifyWebApi from 'spotify-web-api-js';

const spotify = new SpotifyWebApi();
```

### When using the library globally

If you are using the library globally, for example including directly from index.html, include the typings in the top of your typescript file. Typescript will then assume the library is already present globally (the runtime exposes it as `window.SpotifyWebApi`). Adjust the path to `node_modules`.

```typescript
/// <reference path="../node_modules/spotify-web-api-js/src/typings/spotify-web-api.d.ts" />

const spotify = new SpotifyWebApi();
```

## Running tests

In order to run the tests, run (lint, unit tests with coverage, and the TypeScript typings check):

    $ npm test

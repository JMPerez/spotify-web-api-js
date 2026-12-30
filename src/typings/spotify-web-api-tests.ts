// Type tests for the wrapper's own declarations (src/typings/spotify-web-api.d.ts).
// Run with the same command as the object-model tests:
//   npm run test:types
//
// These tests exist to catch typing regressions, especially the loss of
// contextual typing for callbacks: every callback below is declared
// WITHOUT parameter annotations, so `tsc --strict` reports implicit any
// errors if the callback-only overloads are missing or broken.

import SpotifyWebApi from './spotify-web-api';

const api = new SpotifyWebApi();
api.setAccessToken('<access_token>');

// ---------------------------------------------------------------------------
// Callback-only calls must type the callback parameters contextually.
// ---------------------------------------------------------------------------

api.getMe((err, user) => {
  const displayName: string | null | undefined = user.display_name;
  console.log(err === null, displayName);
});

api.getMySavedTracks((err, savedTracks) => {
  const total: number = savedTracks.total;
  console.log(err, total);
});

api.getAlbum('0sNOF9WDwhWunNAHPD3Baj', (err, album) => {
  const name: string = album.name;
  console.log(err, name);
});

api.getAlbums(['0sNOF9WDwhWunNAHPD3Baj'], (err, albums) => {
  const count: number = albums.albums.length;
  console.log(err, count);
});

api.getPlaylistTracks('5ol7ferE2L3UzWocS0SiaT', (err, tracks) => {
  const total: number = tracks.total;
  console.log(err, total);
});

api.getPlaylistItems('5ol7ferE2L3UzWocS0SiaT', (err, items) => {
  const total: number = items.total;
  console.log(err, total);
});

api.getMyCurrentQueue((err, queue) => {
  const name: string | null = queue.currently_playing
    ? queue.currently_playing.name
    : null;
  console.log(err, name);
});

api.getMySavedAudiobooks((err, saved) => {
  const total: number = saved.total;
  console.log(err, total);
});

api.seek(30000, (err) => {
  console.log(err);
});

api.setVolume(50, (err) => {
  console.log(err);
});

api.play((err) => {
  console.log(err);
});

// Weak-typed options (SearchForItemParameterObject) must not swallow a
// callback either - this was a hard type error before the overloads.
api.searchTracks('muse', (err, results) => {
  const total: number = results.tracks.total;
  console.log(err, total);
});

api.searchAudiobooks('Bible', (err, results) => {
  const total: number = results.audiobooks.total;
  console.log(err, total);
});

// The callback forms must be typed as returning void - the runtime
// passes the callback straight through and returns null.
const voidResult: void = api.getMe((err, user) => {
  console.log(err, user.uri);
});
const voidResultWithOptions: void = api.getAlbum(
  '0sNOF9WDwhWunNAHPD3Baj',
  {
    market: 'ES'
  },
  (err, album) => {
    console.log(err, album.name);
  }
);
console.log(voidResult, voidResultWithOptions);

// queue()'s overloads (its 3-argument declaration was previously named
// getMyCurrentPlayingTrack by a copy-paste bug).
const queued: void = api.queue(
  'spotify:track:4iV5W9uYEdYUVa79Axb7Rh',
  {
    device_id: 'my_device'
  },
  (err) => {
    console.log(err);
  }
);
const queuedWithCallback: void = api.queue(
  'spotify:track:4iV5W9uYEdYUVa79Axb7Rh',
  (err) => {
    console.log(err);
  }
);
const queuedPromise = api.queue('spotify:track:4iV5W9uYEdYUVa79Axb7Rh');
console.log(typeof queuedPromise.abort, queued, queuedWithCallback);

// search()'s callback value is the combined SearchResponse.
const searchResult: void = api.search('muse', ['track'], (err, res) => {
  const total: number | undefined = res.tracks?.total;
  console.log(err, total);
});
console.log(searchResult);

// ---------------------------------------------------------------------------
// Options-based calls must keep working alongside the new overloads.
// ---------------------------------------------------------------------------

api.getMe({ market: 'ES' }).then((user) => {
  const uri: string = user.uri;
  console.log(uri);
});

api.getAlbum('0sNOF9WDwhWunNAHPD3Baj', { market: 'ES' }).then((album) => {
  const id: string = album.id;
  console.log(id);
});

api.getAlbum('0sNOF9WDwhWunNAHPD3Baj', { market: 'ES' }, (err, album) => {
  const id: string = album.id;
  console.log(err, id);
});

api.searchTracks('muse', { limit: 5 }).then((results) => {
  const total: number = results.tracks.total;
  console.log(total);
});

api.searchTracks('muse', { limit: 5 }, (err, results) => {
  const total: number = results.tracks.total;
  console.log(err, total);
});

// getUserPlaylists: both argument shapes, with and without a user id.
api.getUserPlaylists('jmperez').then((playlists) => {
  const total: number = playlists.total;
  console.log(total);
});
api.getUserPlaylists('jmperez', { limit: 5 }, (err, playlists) => {
  const total: number = playlists.total;
  console.log(err, total);
});
api.getUserPlaylists('jmperez', (err, playlists) => {
  const total: number = playlists.total;
  console.log(err, total);
});
api.getUserPlaylists({ limit: 5 }).then((playlists) => {
  const total: number = playlists.total;
  console.log(total);
});
api.getUserPlaylists((err, playlists) => {
  const total: number = playlists.total;
  console.log(err, total);
});

// search() accepts all documented item types.
api.search('muse', ['album', 'artist', 'playlist', 'track']).then((res) => {
  console.log(res.albums?.total, res.artists?.total);
});
api
  .search('muse', ['show', 'episode', 'audiobook'], { limit: 5 })
  .then((res) => {
    console.log(res.shows?.total, res.episodes?.total, res.audiobooks?.total);
  });

// ---------------------------------------------------------------------------
// Error typing: WebApiError is exposed for instanceof checks and is the
// type carried by callbacks and rejections.
// ---------------------------------------------------------------------------

api.getAlbum('bad-id').catch((err) => {
  if (err instanceof SpotifyWebApi.WebApiError) {
    const status: number = err.status;
    const message: string = err.message;
    const name: 'WebApiError' = err.name;
    console.log(status, message, name);
  }
});

api.getAlbum('bad-id', (err) => {
  if (err) {
    const status: number = err.status;
    const body: Object | null = err.body;
    console.log(status, body);
  }
});

// The v1 ErrorObject alias still compiles.
const legacyError: SpotifyWebApi.ErrorObject | null = null;
console.log(legacyError === null);

// Methods whose last parameter is the callback (no options object):
// callback form returns void, no-argument form returns the promise.
const coverVoid: void = api.getPlaylistCoverImage('pl', (err, images) => {
  console.log(err, images.length);
});
const coverPromise = api.getPlaylistCoverImage('pl');
console.log(coverVoid, typeof coverPromise.abort);

// Payload-parameter interfaces: the options argument is a typed body,
// so a callback cannot be passed in its place.
const created = api.createPlaylist('jmperez', { name: 'Roadtrip' });
console.log(typeof created.abort);
api.changePlaylistDetails('pl', { name: 'New name' }, (err) => {
  console.log(err);
});
const changed = api.changePlaylistDetails('pl', { public: false });
console.log(typeof changed.abort);

// The payload-method rejections must not regress: these calls are
// expected to fail compilation. (@ts-expect-error itself fails the
// build if the error ever disappears.)
// The callbacks are explicitly annotated: with an unannotated callback
// the implicit-any error (TS7006) would consume the @ts-expect-error
// directive even if the rejection regressed, and the guard would pass.
// @ts-expect-error - the callback cannot be passed where the playlist
// creation body is expected
api.createPlaylist('jmperez', (err: any) => console.log(err));
// @ts-expect-error - the callback cannot be passed where the playlist
// details body is expected
api.changePlaylistDetails('pl', (err: any) => console.log(err));
// @ts-expect-error - the callback cannot be passed where the
// recommendations seed options are expected
api.getRecommendations((err: any) => console.log(err));

// A multi-argument split method: callback form returns void.
const followingVoid: void = api.areFollowingPlaylist(
  'pl',
  ['jmperez'],
  (err, follows) => {
    console.log(err, follows.length);
  }
);
console.log(followingVoid);

// The abortable promise shape.
const promise = api.getAlbum('0sNOF9WDwhWunNAHPD3Baj');
console.log(typeof promise.abort);
promise.then((album) => {
  const name: string = album.name;
  console.log(name);
});

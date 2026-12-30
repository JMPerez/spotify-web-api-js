# Changelog

## 2.0.0

### Breaking changes

- Requests now use the standard `fetch` API instead of XMLHttpRequest. Modern browsers and Node 18+ are supported; legacy browsers (IE11) are not.
- `setPromiseImplementation` is now a no-op kept for backwards compatibility. The library always uses the native `Promise`.
- Promise rejections (and the first argument of callbacks) are now `WebApiError` objects carrying `status` (HTTP status code) and `body` (the parsed error response, if any), instead of the raw request object. The class is exposed as `SpotifyWebApi.WebApiError` for `instanceof` checks. Requests aborted through `promise.abort()` reject with the standard `AbortError` `DOMException` instead of a `WebApiError`.
- The access token is now instance state: multiple instances of the wrapper no longer share credentials (fixes #216).
- Library save/remove methods (`addToMySavedTracks`, `removeFromMySavedTracks`, `addToMySavedAlbums`, `removeFromMySavedAlbums`, `addToMySavedShows`, `removeFromMySavedShows`) now send `{"ids": [...]}` in the request body, which is what the Spotify Web API expects (extends #229, fixes #228; previously they sent a bare JSON array and failed with a 400).
- `'+'` between combined search filter terms is no longer encoded as `%2B` (fixes #209).
- On methods whose only optional argument was the callback, passing an explicit `undefined` callback (e.g. `api.getPlaylistCoverImage('id', undefined)`) no longer compiles; omit the argument instead. The runtime treats both forms identically; the typings are simply stricter now.

### Compatibility note for `<script>` tag usage

v1 exposed the library as `window.SpotifyWebApi` implicitly (top-level `var` in a classic script). ES2015 `class` declarations don't create window properties, so v2 attaches it explicitly: the global behaves exactly like before.

### New endpoints

Added for the audiobooks/chapters content types and Spotify's February 2026 Web API update (see #231, #230):

- `getAudiobooks`, `getAudiobook`, `getAudiobookChapters`, `getChapter`, `getChapters`
- `getMySavedAudiobooks`, `getMySavedEpisodes`
- `saveItemsToMyLibrary`, `removeItemsFromMyLibrary`, `containsMySavedItems` (PUT/DELETE/GET `/me/library`, `/me/library/contains`)
- `getPlaylistItems`, `addItemsToPlaylist`, `replaceItemsInPlaylist`, `reorderItemsInPlaylist`, `removeItemsFromPlaylist`, `removeItemsFromPlaylistWithSnapshotId` (`/playlists/{id}/items`)
- `getMyCurrentQueue` (GET `/me/player/queue`; with thanks to @busybox11 and @RickGove, see #223 and #227)
- `searchAudiobooks`

### Deprecations

47 methods wrapping endpoints that Spotify removed for new apps in its [February 2026 Web API update](https://developer.spotify.com/documentation/web-api/references/changes/february-2026) or restricted in its [November 2024 platform changes](https://developer.spotify.com/blog/2024-11-27-changes-to-the-web-api) are marked `@deprecated` (JSDoc and TypeScript definitions), with pointers to their replacements — 48 `@deprecated` tags in total, counting the `setPromiseImplementation` no-op described above. They still work for apps with extended quota. Affected: browse endpoints, per-type library save/remove/contains, follow/unfollow, playlist `/tracks` routes, batch look-ups, other-user profile routes, related artists, recommendations, audio features/analysis.

### TypeScript typings

- Declarations for all new methods; `getUserPlaylists` overloads now reflect the optional-`userId` behaviour (fixes #181).
- New objects: `AuthorObject`, `AudiobookObjectSimplified/Full`, `ChapterObjectSimplified/Full`, `SavedAudiobookObject`, `SavedEpisodeObject`, `PlaylistItemObject`, `UsersQueueResponse`, `AudiobookSearchResponse`; audiobooks added to `SearchResponse`.
- `AlbumObjectSimplified` now includes `release_date`/`release_date_precision` (fixes #225).
- Nullable fields now match real API responses: `followers.href`, `preview_url`, playlist `public`, image `height`/`width`, `display_name`, playlist `description`, paging `next`/`previous` (#226).
- The `WebApiError` class (`name`/`status`/`body`, extends `Error`) is declared in the typings and used as the error type of the callbacks; the v1 `ErrorObject` is kept as a deprecated alias.
- Callback forms are now typed accurately: every method that accepts a callback declares a callback-only overload (contextual typing; previously the loose `options` parameter swallowed functions, and callback-style search calls were a hard type error), callback-bearing calls return `void` (the runtime passes the callback through and returns `null`), and promise-bearing calls return `AbortablePromise<T>`. Callback-only overloads for methods where the options argument is the request payload (`createPlaylist`, `changePlaylistDetails`, `getRecommendations`) are not declared, and those arguments are typed with dedicated interfaces (`CreatePlaylistParameterObject`, `ChangePlaylistDetailsParameterObject`, the existing `RecommendationsOptionsObject`), so passing a callback there is a compile-time error instead of a request that would be sent without a body.
- `transferMyPlayback(deviceIds, callback)` now works at runtime: the request body is no longer built from the callback (which would be sent as an empty body).
- The callback error type is `WebApiError | null`, matching the documented callback contract.
- The `SpotifyWebApi` global is properly declared, so a `/// <reference>` to the shipped typings works for `<script>`-tag usage (the runtime exposes `window.SpotifyWebApi`).
- `search()`'s callback value is now the combined `SearchResponse` (it was mistakenly `AlbumSearchResponse`).
- Promise-returning methods are typed as `AbortablePromise<T>`, matching the runtime `promise.abort()` method.
- `search()` accepts all documented item types (`show`, `episode`, `audiobook` added), and a long-standing copy-paste bug that declared `queue`'s three-argument overload as `getMyCurrentPlayingTrack` is fixed.
- The typings are now type-checked in CI (`npm run test:types`, strict mode), both for the Spotify object model and for the wrapper's own declarations (`spotify-web-api-tests.ts`).

### Tests and tooling

- Test harness stubs `fetch` instead of using sinon's fake XMLHttpRequest (removed in sinon 20+); sinon upgraded to the latest major now that fake XHR is no longer needed.
- 135 tests (up from 112), including regression tests for every fix above.
- jest 30, eslint 10 (flat config), prettier 3, husky 9, lint-staged 17, jsdoc (replacing the abandoned doxdox), coveralls dropped, CI on Node 22, zero `npm audit` findings.

## 1.5.2 (2021)

- Fixed getting the auth token from the URL on IE/Edge.

(For older releases see the commit history.)

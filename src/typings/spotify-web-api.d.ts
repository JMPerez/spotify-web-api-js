// Type definitions for spotify-web-api-js v2.0.0
// Project: https://github.com/JMPerez/spotify-web-api-js
// Definitions by: Niels Kristian Hansen Skovmand <https://github.com/skovmand>

/// <reference path="./spotify-api.d.ts" />

export default SpotifyWebApi;

declare global {
  namespace SpotifyWebApi {
    interface VoidResultsCallback {
      (error: WebApiError | null): any;
    }

    /**
     * An optional callback that receives 2 parameters. The first
     * one is the error object (null if no error), and the second is the value if the request succeeded.
     */
    interface ResultsCallback<T> {
      (error: WebApiError | null, value: T): any;
    }

    /**
     * Describes the error passed as the first parameter of callbacks and used
     * to reject promises when a request fails. Since v2 it is an instance of
     * the WebApiError class (exposed as SpotifyWebApi.WebApiError), which
     * extends Error and carries the HTTP status code and the parsed error
     * body (see https://developer.spotify.com/documentation/web-api/concepts/api-errors).
     */
    interface WebApiError extends Error {
      name: 'WebApiError';
      status: number;
      body: Object | null;
    }

    /**
     * @deprecated since v2.0.0 - use WebApiError instead. Kept as an alias
     * so that code referencing the v1 error type keeps compiling.
     */
    type ErrorObject = WebApiError;

    /**
     * The promise returned by wrapper methods when no callback is provided,
     * with an additional abort() method that cancels the underlying request.
     */
    interface AbortablePromise<T> extends Promise<T> {
      abort(): void;
    }

    /**
     * Describes the static side of SpotifyApi.
     * Only possibility is to get a new instance of the SpotifyApi.
     */
    interface SpotifyWebApiJsStatic {
      new (): SpotifyWebApiJs;
      WebApiError: new (status: number, body: Object | null) => WebApiError;
    }

    /**
     * Describes an instance of SpotifyApi
     * Methods are in the order of appearance in spotify-web-api.js
     */
    interface SpotifyWebApiJs {
      /**
       * Fetches a resource through a generic GET request.
       *
       * @param {string} url The URL to be fetched
       * @param {function(Object,Object)} callback An optional callback
       * @return {Object} Null if a callback is provided, a `Promise` object otherwise
       */
      getGeneric(url: string, callback: ResultsCallback<Object>): void;

      getGeneric(url: string): AbortablePromise<Object>;

      /**
       * Fetches information about the current user.
       * See [Get Current User's Profile](https://developer.spotify.com/web-api/get-current-users-profile/) on
       * the Spotify Developer site for more information about the endpoint.
       *
       * @param {Object} options A JSON object with options that can be passed
       * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
       * one is the error object (null if no error), and the second is the value if the request succeeded.
       * @return {Object} Null if a callback is provided, a `Promise` object otherwise
       */
      getMe(
        callback: ResultsCallback<SpotifyApi.CurrentUsersProfileResponse>
      ): void;

      getMe(
        options?: Object
      ): AbortablePromise<SpotifyApi.CurrentUsersProfileResponse>;

      getMe(
        options?: Object,
        callback?: ResultsCallback<SpotifyApi.CurrentUsersProfileResponse>
      ): void;

      /**
       * Fetches current user's saved tracks.
       * See [Get Current User's Saved Tracks](https://developer.spotify.com/web-api/get-users-saved-tracks/) on
       * the Spotify Developer site for more information about the endpoint.
       *
       * @param {Object} options A JSON object with options that can be passed
       * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
       * one is the error object (null if no error), and the second is the value if the request succeeded.
       * @return {Object} Null if a callback is provided, a `Promise` object otherwise
       */
      getMySavedTracks(
        callback: ResultsCallback<SpotifyApi.UsersSavedTracksResponse>
      ): void;

      getMySavedTracks(
        options?: Object
      ): AbortablePromise<SpotifyApi.UsersSavedTracksResponse>;

      getMySavedTracks(
        options?: Object,
        callback?: ResultsCallback<SpotifyApi.UsersSavedTracksResponse>
      ): void;

      /**
       * Adds a list of tracks to the current user's saved tracks.
       * See [Save Tracks for Current User](https://developer.spotify.com/web-api/save-tracks-user/) on
       * the Spotify Developer site for more information about the endpoint.
       *
       * @param {Array<string>} trackIds The ids of the tracks. If you know their Spotify URI it is easy
       * to find their track id (e.g. spotify:track:<here_is_the_track_id>)
       * @param {Object} options A JSON object with options that can be passed
       * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
       * one is the error object (null if no error), and the second is the value if the request succeeded.
       * @deprecated The endpoint this method wraps was removed for new apps in Spotify's February 2026 Web API update. See https://developer.spotify.com/documentation/web-api/tutorials/february-2026-migration-guide
       * @return {Object} Null if a callback is provided, a `Promise` object otherwise
       */
      addToMySavedTracks(
        trackIds: string[],
        callback: ResultsCallback<SpotifyApi.SaveTracksForUserResponse>
      ): void;

      addToMySavedTracks(
        trackIds: string[],
        options?: Object
      ): AbortablePromise<SpotifyApi.SaveTracksForUserResponse>;

      addToMySavedTracks(
        trackIds: string[],
        options?: Object,
        callback?: ResultsCallback<SpotifyApi.SaveTracksForUserResponse>
      ): void;

      /**
       * Remove a list of tracks from the current user's saved tracks.
       * See [Remove Tracks for Current User](https://developer.spotify.com/web-api/remove-tracks-user/) on
       * the Spotify Developer site for more information about the endpoint.
       *
       * @param {Array<string>} trackIds The ids of the tracks. If you know their Spotify URI it is easy
       * to find their track id (e.g. spotify:track:<here_is_the_track_id>)
       * @param {Object} options A JSON object with options that can be passed
       * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
       * one is the error object (null if no error), and the second is the value if the request succeeded.
       * @deprecated The endpoint this method wraps was removed for new apps in Spotify's February 2026 Web API update. See https://developer.spotify.com/documentation/web-api/tutorials/february-2026-migration-guide
       * @return {Object} Null if a callback is provided, a `Promise` object otherwise
       */
      removeFromMySavedTracks(
        trackIds: string[],
        callback: ResultsCallback<SpotifyApi.RemoveUsersSavedTracksResponse>
      ): void;

      removeFromMySavedTracks(
        trackIds: string[],
        options?: Object
      ): AbortablePromise<SpotifyApi.RemoveUsersSavedTracksResponse>;

      removeFromMySavedTracks(
        trackIds: string[],
        options?: Object,
        callback?: ResultsCallback<SpotifyApi.RemoveUsersSavedTracksResponse>
      ): void;

      /**
       * Checks if the current user's saved tracks contains a certain list of tracks.
       * See [Check Current User's Saved Tracks](https://developer.spotify.com/web-api/check-users-saved-tracks/) on
       * the Spotify Developer site for more information about the endpoint.
       *
       * @param {Array<string>} trackIds The ids of the tracks. If you know their Spotify URI it is easy
       * to find their track id (e.g. spotify:track:<here_is_the_track_id>)
       * @param {Object} options A JSON object with options that can be passed
       * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
       * one is the error object (null if no error), and the second is the value if the request succeeded.
       * @deprecated The endpoint this method wraps was removed for new apps in Spotify's February 2026 Web API update. See https://developer.spotify.com/documentation/web-api/tutorials/february-2026-migration-guide
       * @return {Object} Null if a callback is provided, a `Promise` object otherwise
       */
      containsMySavedTracks(
        trackIds: string[],
        callback: ResultsCallback<SpotifyApi.CheckUsersSavedTracksResponse>
      ): void;

      containsMySavedTracks(
        trackIds: string[],
        options?: Object
      ): AbortablePromise<SpotifyApi.CheckUsersSavedTracksResponse>;

      containsMySavedTracks(
        trackIds: string[],
        options?: Object,
        callback?: ResultsCallback<SpotifyApi.CheckUsersSavedTracksResponse>
      ): void;

      /**
       * Get a list of the albums saved in the current Spotify user's "Your Music" library.
       * See [Get Current User's Saved Albums](https://developer.spotify.com/web-api/get-users-saved-albums/) on
       * the Spotify Developer site for more information about the endpoint.
       *
       * @param {Object} options A JSON object with options that can be passed
       * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
       * one is the error object (null if no error), and the second is the value if the request succeeded.
       * @return {Object} Null if a callback is provided, a `Promise` object otherwise
       */
      getMySavedAlbums(
        callback: ResultsCallback<SpotifyApi.UsersSavedAlbumsResponse>
      ): void;

      getMySavedAlbums(
        options?: Object
      ): AbortablePromise<SpotifyApi.UsersSavedAlbumsResponse>;

      getMySavedAlbums(
        options?: Object,
        callback?: ResultsCallback<SpotifyApi.UsersSavedAlbumsResponse>
      ): void;

      /**
       * Save one or more albums to the current user's "Your Music" library.
       * See [Save Albums for Current User](https://developer.spotify.com/web-api/save-albums-user/) on
       * the Spotify Developer site for more information about the endpoint.
       *
       * @param {Array<string>} albumIds The ids of the albums. If you know their Spotify URI, it is easy
       * to find their album id (e.g. spotify:album:<here_is_the_album_id>)
       * @param {Object} options A JSON object with options that can be passed
       * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
       * one is the error object (null if no error), and the second is the value if the request succeeded.
       * @deprecated The endpoint this method wraps was removed for new apps in Spotify's February 2026 Web API update. See https://developer.spotify.com/documentation/web-api/tutorials/february-2026-migration-guide
       * @return {Object} Null if a callback is provided, a `Promise` object otherwise
       */
      addToMySavedAlbums(
        albumIds: string[],
        callback: ResultsCallback<SpotifyApi.SaveAlbumsForUserResponse>
      ): void;

      addToMySavedAlbums(
        albumIds: string[],
        options?: Object
      ): AbortablePromise<SpotifyApi.SaveAlbumsForUserResponse>;

      addToMySavedAlbums(
        albumIds: string[],
        options?: Object,
        callback?: ResultsCallback<SpotifyApi.SaveAlbumsForUserResponse>
      ): void;

      /**
       * Remove one or more albums from the current user's "Your Music" library.
       * See [Remove Albums for Current User](https://developer.spotify.com/web-api/remove-albums-user/) on
       * the Spotify Developer site for more information about the endpoint.
       *
       * @param {Array<string>} albumIds The ids of the albums. If you know their Spotify URI, it is easy
       * to find their album id (e.g. spotify:album:<here_is_the_album_id>)
       * @param {Object} options A JSON object with options that can be passed
       * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
       * one is the error object (null if no error), and the second is the value if the request succeeded.
       * @deprecated The endpoint this method wraps was removed for new apps in Spotify's February 2026 Web API update. See https://developer.spotify.com/documentation/web-api/tutorials/february-2026-migration-guide
       * @return {Object} Null if a callback is provided, a `Promise` object otherwise
       */
      removeFromMySavedAlbums(
        albumIds: string[],
        callback: ResultsCallback<SpotifyApi.RemoveAlbumsForUserResponse>
      ): void;

      removeFromMySavedAlbums(
        albumIds: string[],
        options?: Object
      ): AbortablePromise<SpotifyApi.RemoveAlbumsForUserResponse>;

      removeFromMySavedAlbums(
        albumIds: string[],
        options?: Object,
        callback?: ResultsCallback<SpotifyApi.RemoveAlbumsForUserResponse>
      ): void;

      /**
       * Check if one or more albums is already saved in the current Spotify user's "Your Music" library.
       * See [Check User's Saved Albums](https://developer.spotify.com/web-api/check-users-saved-albums/) on
       * the Spotify Developer site for more information about the endpoint.
       *
       * @param {Array<string>} albumIds The ids of the albums. If you know their Spotify URI, it is easy
       * to find their album id (e.g. spotify:album:<here_is_the_album_id>)
       * @param {Object} options A JSON object with options that can be passed
       * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
       * one is the error object (null if no error), and the second is the value if the request succeeded.
       * @deprecated The endpoint this method wraps was removed for new apps in Spotify's February 2026 Web API update. See https://developer.spotify.com/documentation/web-api/tutorials/february-2026-migration-guide
       * @return {Object} Null if a callback is provided, a `Promise` object otherwise
       */
      containsMySavedAlbums(
        albumIds: string[],
        callback: ResultsCallback<SpotifyApi.CheckUserSavedAlbumsResponse>
      ): void;

      containsMySavedAlbums(
        albumIds: string[],
        options?: Object
      ): AbortablePromise<SpotifyApi.CheckUserSavedAlbumsResponse>;

      containsMySavedAlbums(
        albumIds: string[],
        options?: Object,
        callback?: ResultsCallback<SpotifyApi.CheckUserSavedAlbumsResponse>
      ): void;

      /**
       * Get the current user’s top artists based on calculated affinity.
       * See [Get a User’s Top Artists](https://developer.spotify.com/web-api/get-users-top-artists-and-tracks/) on
       * the Spotify Developer site for more information about the endpoint.
       *
       * @param {Object} options A JSON object with options that can be passed
       * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
       * one is the error object (null if no error), and the second is the value if the request succeeded.
       * @return {Object} Null if a callback is provided, a `Promise` object otherwise
       */
      getMyTopArtists(
        callback: ResultsCallback<SpotifyApi.UsersTopArtistsResponse>
      ): void;

      getMyTopArtists(
        options?: Object
      ): AbortablePromise<SpotifyApi.UsersTopArtistsResponse>;

      getMyTopArtists(
        options?: Object,
        callback?: ResultsCallback<SpotifyApi.UsersTopArtistsResponse>
      ): void;

      /**
       * Get the current user’s top tracks based on calculated affinity.
       * See [Get a User’s Top Tracks](https://developer.spotify.com/web-api/get-users-top-artists-and-tracks/) on
       * the Spotify Developer site for more information about the endpoint.
       *
       * @param {Object} options A JSON object with options that can be passed
       * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
       * one is the error object (null if no error), and the second is the value if the request succeeded.
       * @return {Object} Null if a callback is provided, a `Promise` object otherwise
       */
      getMyTopTracks(
        callback: ResultsCallback<SpotifyApi.UsersTopTracksResponse>
      ): void;

      getMyTopTracks(
        options?: Object
      ): AbortablePromise<SpotifyApi.UsersTopTracksResponse>;

      getMyTopTracks(
        options?: Object,
        callback?: ResultsCallback<SpotifyApi.UsersTopTracksResponse>
      ): void;

      /**
       * Get tracks from the current user’s recently played tracks.
       * See [Get Current User’s Recently Played Tracks](https://developer.spotify.com/web-api/web-api-personalization-endpoints/get-recently-played/) on
       * the Spotify Developer site for more information about the endpoint.
       *
       * @param {Object} options A JSON object with options that can be passed
       * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
       * one is the error object (null if no error), and the second is the value if the request succeeded.
       * @return {Object} Null if a callback is provided, a `Promise` object otherwise
       */
      getMyRecentlyPlayedTracks(
        options?: SpotifyApi.RecentlyPlayedParameterObject
      ): AbortablePromise<SpotifyApi.UsersRecentlyPlayedTracksResponse>;
      getMyRecentlyPlayedTracks(
        options: SpotifyApi.RecentlyPlayedParameterObject,
        callback: ResultsCallback<SpotifyApi.UsersRecentlyPlayedTracksResponse>
      ): void;
      getMyRecentlyPlayedTracks(
        callback: ResultsCallback<SpotifyApi.UsersRecentlyPlayedTracksResponse>
      ): void;

      /**
       * Adds the current user as a follower of one or more other Spotify users.
       * See [Follow Artists or Users](https://developer.spotify.com/web-api/follow-artists-users/) on
       * the Spotify Developer site for more information about the endpoint.
       *
       * @param {Array<string>} userIds The ids of the users. If you know their Spotify URI it is easy
       * to find their user id (e.g. spotify:user:<here_is_the_user_id>)
       * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
       * one is the error object (null if no error), and the second is an empty value if the request succeeded.
       * @deprecated The endpoint this method wraps was removed for new apps in Spotify's February 2026 Web API update. See https://developer.spotify.com/documentation/web-api/tutorials/february-2026-migration-guide
       * @return {Object} Null if a callback is provided, a `Promise` object otherwise
       */
      followUsers(
        userIds: string[],
        callback: ResultsCallback<SpotifyApi.FollowArtistsOrUsersResponse>
      ): void;

      followUsers(
        userIds: string[]
      ): AbortablePromise<SpotifyApi.FollowArtistsOrUsersResponse>;

      /**
       * Adds the current user as a follower of one or more artists.
       * See [Follow Artists or Users](https://developer.spotify.com/web-api/follow-artists-users/) on
       * the Spotify Developer site for more information about the endpoint.
       *
       * @param {Array<string>} artistIds The ids of the artists. If you know their Spotify URI it is easy
       * to find their artist id (e.g. spotify:artist:<here_is_the_artist_id>)
       * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
       * one is the error object (null if no error), and the second is an empty value if the request succeeded.
       * @deprecated The endpoint this method wraps was removed for new apps in Spotify's February 2026 Web API update. See https://developer.spotify.com/documentation/web-api/tutorials/february-2026-migration-guide
       * @return {Object} Null if a callback is provided, a `Promise` object otherwise
       */
      followArtists(
        artistIds: string[],
        callback: ResultsCallback<SpotifyApi.FollowArtistsOrUsersResponse>
      ): void;

      followArtists(
        artistIds: string[]
      ): AbortablePromise<SpotifyApi.FollowArtistsOrUsersResponse>;

      /**
       * Add the current user as a follower of one playlist.
       * See [Follow a Playlist](https://developer.spotify.com/web-api/follow-playlist/) on
       * the Spotify Developer site for more information about the endpoint.
       *
       * @param {string} playlistId The id of the playlist. If you know the Spotify URI it is easy
       * to find the playlist id (e.g. spotify:user:xxxx:playlist:<here_is_the_playlist_id>)
       * @param {Object} options A JSON object with options that can be passed. For instance,
       * whether you want the playlist to be followed privately ({public: false})
       * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
       * one is the error object (null if no error), and the second is an empty value if the request succeeded.
       * @deprecated The endpoint this method wraps was removed for new apps in Spotify's February 2026 Web API update. See https://developer.spotify.com/documentation/web-api/tutorials/february-2026-migration-guide
       * @return {Object} Null if a callback is provided, a `Promise` object otherwise
       */
      followPlaylist(
        playlistId: string,
        callback: ResultsCallback<SpotifyApi.FollowPlaylistResponse>
      ): void;

      followPlaylist(
        playlistId: string,
        options?: Object
      ): AbortablePromise<SpotifyApi.FollowPlaylistResponse>;

      followPlaylist(
        playlistId: string,
        options?: Object,
        callback?: ResultsCallback<SpotifyApi.FollowPlaylistResponse>
      ): void;

      /**
       * Removes the current user as a follower of one or more other Spotify users.
       * See [Unfollow Artists or Users](https://developer.spotify.com/web-api/unfollow-artists-users/) on
       * the Spotify Developer site for more information about the endpoint.
       *
       * @param {Array<string>} userIds The ids of the users. If you know their Spotify URI it is easy
       * to find their user id (e.g. spotify:user:<here_is_the_user_id>)
       * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
       * one is the error object (null if no error), and the second is an empty value if the request succeeded.
       * @deprecated The endpoint this method wraps was removed for new apps in Spotify's February 2026 Web API update. See https://developer.spotify.com/documentation/web-api/tutorials/february-2026-migration-guide
       * @return {Object} Null if a callback is provided, a `Promise` object otherwise
       */
      unfollowUsers(
        userIds: string[],
        callback: ResultsCallback<SpotifyApi.UnfollowArtistsOrUsersResponse>
      ): void;

      unfollowUsers(
        userIds: string[]
      ): AbortablePromise<SpotifyApi.UnfollowArtistsOrUsersResponse>;

      /**
       * Removes the current user as a follower of one or more artists.
       * See [Unfollow Artists or Users](https://developer.spotify.com/web-api/unfollow-artists-users/) on
       * the Spotify Developer site for more information about the endpoint.
       *
       * @param {Array<string>} artistIds The ids of the artists. If you know their Spotify URI it is easy
       * to find their artist id (e.g. spotify:artist:<here_is_the_artist_id>)
       * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
       * one is the error object (null if no error), and the second is an empty value if the request succeeded.
       * @deprecated The endpoint this method wraps was removed for new apps in Spotify's February 2026 Web API update. See https://developer.spotify.com/documentation/web-api/tutorials/february-2026-migration-guide
       * @return {Object} Null if a callback is provided, a `Promise` object otherwise
       */
      unfollowArtists(
        artistIds: string[],
        callback: ResultsCallback<SpotifyApi.UnfollowArtistsOrUsersResponse>
      ): void;

      unfollowArtists(
        artistIds: string[]
      ): AbortablePromise<SpotifyApi.UnfollowArtistsOrUsersResponse>;

      /**
       * Remove the current user as a follower of one playlist.
       * See [Unfollow a Playlist](https://developer.spotify.com/web-api/unfollow-playlist/) on
       * the Spotify Developer site for more information about the endpoint.
       *
       * @param {string} playlistId The id of the playlist. If you know the Spotify URI it is easy
       * to find the playlist id (e.g. spotify:user:xxxx:playlist:<here_is_the_playlist_id>)
       * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
       * one is the error object (null if no error), and the second is an empty value if the request succeeded.
       * @deprecated The endpoint this method wraps was removed for new apps in Spotify's February 2026 Web API update. See https://developer.spotify.com/documentation/web-api/tutorials/february-2026-migration-guide
       * @return {Object} Null if a callback is provided, a `Promise` object otherwise
       */
      unfollowPlaylist(
        playlistId: string,
        callback: ResultsCallback<SpotifyApi.UnfollowPlaylistResponse>
      ): void;

      unfollowPlaylist(
        playlistId: string
      ): AbortablePromise<SpotifyApi.UnfollowPlaylistResponse>;

      /**
       * Checks to see if the current user is following one or more other Spotify users.
       * See [Check if Current User Follows Users or Artists](https://developer.spotify.com/web-api/check-current-user-follows/) on
       * the Spotify Developer site for more information about the endpoint.
       *
       * @param {Array<string>} userIds The ids of the users. If you know their Spotify URI it is easy
       * to find their user id (e.g. spotify:user:<here_is_the_user_id>)
       * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
       * one is the error object (null if no error), and the second is an array of boolean values that indicate
       * whether the user is following the users sent in the request.
       * @deprecated The endpoint this method wraps was removed for new apps in Spotify's February 2026 Web API update. See https://developer.spotify.com/documentation/web-api/tutorials/february-2026-migration-guide
       * @return {Object} Null if a callback is provided, a `Promise` object otherwise
       */
      isFollowingUsers(
        userIds: string[],
        callback: ResultsCallback<SpotifyApi.UserFollowsUsersOrArtistsResponse>
      ): void;

      isFollowingUsers(
        userIds: string[]
      ): AbortablePromise<SpotifyApi.UserFollowsUsersOrArtistsResponse>;

      /**
       * Checks to see if the current user is following one or more artists.
       * See [Check if Current User Follows](https://developer.spotify.com/web-api/check-current-user-follows/) on
       * the Spotify Developer site for more information about the endpoint.
       *
       * @param {Array<string>} artistIds The ids of the artists. If you know their Spotify URI it is easy
       * to find their artist id (e.g. spotify:artist:<here_is_the_artist_id>)
       * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
       * one is the error object (null if no error), and the second is an array of boolean values that indicate
       * whether the user is following the artists sent in the request.
       * @deprecated The endpoint this method wraps was removed for new apps in Spotify's February 2026 Web API update. See https://developer.spotify.com/documentation/web-api/tutorials/february-2026-migration-guide
       * @return {Object} Null if a callback is provided, a `Promise` object otherwise
       */
      isFollowingArtists(
        artistIds: string[],
        callback: ResultsCallback<SpotifyApi.UserFollowsUsersOrArtistsResponse>
      ): void;

      isFollowingArtists(
        artistIds: string[]
      ): AbortablePromise<SpotifyApi.UserFollowsUsersOrArtistsResponse>;

      /**
       * Check to see if one or more Spotify users are following a specified playlist.
       * See [Check if Users Follow a Playlist](https://developer.spotify.com/web-api/check-user-following-playlist/) on
       * the Spotify Developer site for more information about the endpoint.
       *
       * @param {string} playlistId The id of the playlist. If you know the Spotify URI it is easy
       * to find the playlist id (e.g. spotify:user:xxxx:playlist:<here_is_the_playlist_id>)
       * @param {Array<string>} userIds The ids of the users. If you know their Spotify URI it is easy
       * to find their user id (e.g. spotify:user:<here_is_the_user_id>)
       * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
       * one is the error object (null if no error), and the second is an array of boolean values that indicate
       * whether the users are following the playlist sent in the request.
       * @deprecated The endpoint this method wraps was removed for new apps in Spotify's February 2026 Web API update. See https://developer.spotify.com/documentation/web-api/tutorials/february-2026-migration-guide
       * @return {Object} Null if a callback is provided, a `Promise` object otherwise
       */
      areFollowingPlaylist(
        playlistId: string,
        userIds: string[],
        callback: ResultsCallback<SpotifyApi.UsersFollowPlaylistResponse>
      ): void;

      areFollowingPlaylist(
        playlistId: string,
        userIds: string[]
      ): AbortablePromise<SpotifyApi.UsersFollowPlaylistResponse>;

      /**
       * Get the current user's followed artists.
       * See [Get User's Followed Artists](https://developer.spotify.com/web-api/get-followed-artists/) on
       * the Spotify Developer site for more information about the endpoint.
       *
       * @param {Object} [options] Options, being after and limit.
       * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
       * one is the error object (null if no error), and the second is an object with a paged object containing
       * artists.
       * @returns {Promise|undefined} A promise that if successful, resolves to an object containing a paging object which contains
       * artists objects. Not returned if a callback is given.
       */
      getFollowedArtists(
        callback: ResultsCallback<SpotifyApi.UsersFollowedArtistsResponse>
      ): void;

      getFollowedArtists(
        options?: Object
      ): AbortablePromise<SpotifyApi.UsersFollowedArtistsResponse>;

      getFollowedArtists(
        options?: Object,
        callback?: ResultsCallback<SpotifyApi.UsersFollowedArtistsResponse>
      ): void;

      /**
       * Fetches information about a specific user.
       * See [Get a User's Profile](https://developer.spotify.com/web-api/get-users-profile/) on
       * the Spotify Developer site for more information about the endpoint.
       *
       * @param {string} userId The id of the user. If you know the Spotify URI it is easy
       * to find the id (e.g. spotify:user:<here_is_the_id>)
       * @param {Object} options A JSON object with options that can be passed
       * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
       * one is the error object (null if no error), and the second is the value if the request succeeded.
       * @deprecated The endpoint this method wraps was removed for new apps in Spotify's February 2026 Web API update. See https://developer.spotify.com/documentation/web-api/tutorials/february-2026-migration-guide
       * @return {Object} Null if a callback is provided, a `Promise` object otherwise
       */
      getUser(
        userId: string,
        callback: ResultsCallback<SpotifyApi.UserProfileResponse>
      ): void;

      getUser(
        userId: string,
        options?: Object
      ): AbortablePromise<SpotifyApi.UserProfileResponse>;

      getUser(
        userId: string,
        options?: Object,
        callback?: ResultsCallback<SpotifyApi.UserProfileResponse>
      ): void;

      /**
       * Fetches a list of the current user's playlists.
       * See [Get a List of a User's Playlists](https://developer.spotify.com/web-api/get-list-users-playlists/) on
       * the Spotify Developer site for more information about the endpoint.
       *
       * @param {string} userId An optional id of the user. If you know the Spotify URI it is easy
       * to find the id (e.g. spotify:user:<here_is_the_id>). If not provided, the id of the user that granted
       * the permissions will be used.
       * @param {Object} options A JSON object with options that can be passed
       * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
       * one is the error object (null if no error), and the second is the value if the request succeeded.
       * @deprecated The endpoint this method wraps was removed for new apps in Spotify's February 2026 Web API update. See https://developer.spotify.com/documentation/web-api/tutorials/february-2026-migration-guide
       * @return {Object} Null if a callback is provided, a `Promise` object otherwise
       */
      getUserPlaylists(
        userId: string,
        callback: ResultsCallback<SpotifyApi.ListOfUsersPlaylistsResponse>
      ): void;

      getUserPlaylists(
        userId: string,
        options?: Object
      ): AbortablePromise<SpotifyApi.ListOfUsersPlaylistsResponse>;

      getUserPlaylists(
        userId: string,
        options?: Object,
        callback?: ResultsCallback<SpotifyApi.ListOfUsersPlaylistsResponse>
      ): void;

      getUserPlaylists(
        callback: ResultsCallback<SpotifyApi.ListOfUsersPlaylistsResponse>
      ): void;

      getUserPlaylists(
        options?: Object
      ): AbortablePromise<SpotifyApi.ListOfUsersPlaylistsResponse>;

      getUserPlaylists(
        options?: Object,
        callback?: ResultsCallback<SpotifyApi.ListOfUsersPlaylistsResponse>
      ): void;

      /**
       * Fetches a specific playlist.
       * See [Get a Playlist](https://developer.spotify.com/web-api/get-playlist/) on
       * the Spotify Developer site for more information about the endpoint.
       *
       * @param {string} playlistId The id of the playlist. If you know the Spotify URI it is easy
       * to find the playlist id (e.g. spotify:user:xxxx:playlist:<here_is_the_playlist_id>)
       * @param {Object} options A JSON object with options that can be passed
       * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
       * one is the error object (null if no error), and the second is the value if the request succeeded.
       * @return {Object} Null if a callback is provided, a `Promise` object otherwise
       */
      getPlaylist(
        playlistId: string,
        callback: ResultsCallback<SpotifyApi.SinglePlaylistResponse>
      ): void;

      getPlaylist(
        playlistId: string,
        options?: Object
      ): AbortablePromise<SpotifyApi.SinglePlaylistResponse>;

      getPlaylist(
        playlistId: string,
        options?: Object,
        callback?: ResultsCallback<SpotifyApi.SinglePlaylistResponse>
      ): void;

      /**
       * Fetches the tracks from a specific playlist.
       * See [Get a Playlist's Tracks](https://developer.spotify.com/web-api/get-playlists-tracks/) on
       * the Spotify Developer site for more information about the endpoint.
       *
       * @param {string} playlistId The id of the playlist. If you know the Spotify URI it is easy
       * to find the playlist id (e.g. spotify:user:xxxx:playlist:<here_is_the_playlist_id>)
       * @param {Object} options A JSON object with options that can be passed
       * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
       * one is the error object (null if no error), and the second is the value if the request succeeded.
       * @deprecated The endpoint this method wraps was removed for new apps in Spotify's February 2026 Web API update. See https://developer.spotify.com/documentation/web-api/tutorials/february-2026-migration-guide
       * @return {Object} Null if a callback is provided, a `Promise` object otherwise
       */
      getPlaylistTracks(
        playlistId: string,
        callback: ResultsCallback<SpotifyApi.PlaylistTrackResponse>
      ): void;

      getPlaylistTracks(
        playlistId: string,
        options?: Object
      ): AbortablePromise<SpotifyApi.PlaylistTrackResponse>;

      getPlaylistTracks(
        playlistId: string,
        options?: Object,
        callback?: ResultsCallback<SpotifyApi.PlaylistTrackResponse>
      ): void;

      /**
       * Gets the current image associated with a specific playlist.
       * See [Get a Playlist Cover Image](https://developer.spotify.com/documentation/web-api/reference/playlists/get-playlist-cover/) on
       * the Spotify Developer site for more information about the endpoint.
       *
       * @param {string} playlistId The id of the playlist. If you know the Spotify URI it is easy
       * to find the playlist id (e.g. spotify:playlist:<here_is_the_playlist_id>)
       * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
       * one is the error object (null if no error), and the second is the value if the request succeeded.
       * @return {Object} Null if a callback is provided, a `Promise` object otherwise
       */
      getPlaylistCoverImage(
        playlistId: string,
        callback: ResultsCallback<SpotifyApi.PlaylistCoverImageResponse>
      ): void;

      getPlaylistCoverImage(
        playlistId: string
      ): AbortablePromise<SpotifyApi.PlaylistCoverImageResponse>;

      /**
       * Creates a playlist and stores it in the current user's library.
       * See [Create a Playlist](https://developer.spotify.com/web-api/create-playlist/) on
       * the Spotify Developer site for more information about the endpoint.
       *
       * @param {string} userId The id of the user. If you know the Spotify URI it is easy
       * to find the id (e.g. spotify:user:<here_is_the_id>)
       * @param {Object} options A JSON object with options that can be passed
       * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
       * one is the error object (null if no error), and the second is the value if the request succeeded.
       * @deprecated The endpoint this method wraps was removed for new apps in Spotify's February 2026 Web API update. See https://developer.spotify.com/documentation/web-api/tutorials/february-2026-migration-guide
       * @return {Object} Null if a callback is provided, a `Promise` object otherwise
       */
      createPlaylist(
        userId: string,
        options?: SpotifyApi.CreatePlaylistParameterObject
      ): AbortablePromise<SpotifyApi.CreatePlaylistResponse>;

      createPlaylist(
        userId: string,
        options?: SpotifyApi.CreatePlaylistParameterObject,
        callback?: ResultsCallback<SpotifyApi.CreatePlaylistResponse>
      ): void;

      /**
       * Change a playlist's name and public/private state
       * See [Change a Playlist's Details](https://developer.spotify.com/web-api/change-playlist-details/) on
       * the Spotify Developer site for more information about the endpoint.
       *
       * @param {string} playlistId The id of the playlist. If you know the Spotify URI it is easy
       * to find the playlist id (e.g. spotify:user:xxxx:playlist:<here_is_the_playlist_id>)
       * @param {Object} data A JSON object with the data to update. E.g. {name: 'A new name', public: true}
       * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
       * one is the error object (null if no error), and the second is the value if the request succeeded.
       * @return {Object} Null if a callback is provided, a `Promise` object otherwise
       */
      changePlaylistDetails(
        playlistId: string,
        data: SpotifyApi.ChangePlaylistDetailsParameterObject
      ): AbortablePromise<SpotifyApi.ChangePlaylistDetailsResponse>;

      changePlaylistDetails(
        playlistId: string,
        data: SpotifyApi.ChangePlaylistDetailsParameterObject,
        callback?: ResultsCallback<SpotifyApi.ChangePlaylistDetailsResponse>
      ): void;

      /**
       * Add tracks to a playlist.
       * See [Add Tracks to a Playlist](https://developer.spotify.com/web-api/add-tracks-to-playlist/) on
       * the Spotify Developer site for more information about the endpoint.
       *
       * @param {string} playlistId The id of the playlist. If you know the Spotify URI it is easy
       * to find the playlist id (e.g. spotify:user:xxxx:playlist:<here_is_the_playlist_id>)
       * @param {Array<string>} uris An array of Spotify URIs for the tracks
       * @param {Object} options A JSON object with options that can be passed
       * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
       * one is the error object (null if no error), and the second is the value if the request succeeded.
       * @deprecated The endpoint this method wraps was removed for new apps in Spotify's February 2026 Web API update. See https://developer.spotify.com/documentation/web-api/tutorials/february-2026-migration-guide
       * @return {Object} Null if a callback is provided, a `Promise` object otherwise
       */
      addTracksToPlaylist(
        playlistId: string,
        uris: string[],
        callback: ResultsCallback<SpotifyApi.AddTracksToPlaylistResponse>
      ): void;

      addTracksToPlaylist(
        playlistId: string,
        uris: string[],
        options?: Object
      ): AbortablePromise<SpotifyApi.AddTracksToPlaylistResponse>;

      addTracksToPlaylist(
        playlistId: string,
        uris: string[],
        options?: Object,
        callback?: ResultsCallback<SpotifyApi.AddTracksToPlaylistResponse>
      ): void;

      /**
       * Replace the tracks of a playlist
       * See [Replace a Playlist's Tracks](https://developer.spotify.com/web-api/replace-playlists-tracks/) on
       * the Spotify Developer site for more information about the endpoint.
       *
       * @param {string} playlistId The id of the playlist. If you know the Spotify URI it is easy
       * to find the playlist id (e.g. spotify:user:xxxx:playlist:<here_is_the_playlist_id>)
       * @param {Array<string>} uris An array of Spotify URIs for the tracks
       * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
       * one is the error object (null if no error), and the second is the value if the request succeeded.
       * @deprecated The endpoint this method wraps was removed for new apps in Spotify's February 2026 Web API update. See https://developer.spotify.com/documentation/web-api/tutorials/february-2026-migration-guide
       * @return {Object} Null if a callback is provided, a `Promise` object otherwise
       */
      replaceTracksInPlaylist(
        playlistId: string,
        uris: string[],
        callback: ResultsCallback<SpotifyApi.ReplacePlaylistTracksResponse>
      ): void;

      replaceTracksInPlaylist(
        playlistId: string,
        uris: string[]
      ): AbortablePromise<SpotifyApi.ReplacePlaylistTracksResponse>;

      /**
       * Reorder tracks in a playlist
       * See [Reorder a Playlist’s Tracks](https://developer.spotify.com/web-api/reorder-playlists-tracks/) on
       * the Spotify Developer site for more information about the endpoint.
       *
       * @param {string} playlistId The id of the playlist. If you know the Spotify URI it is easy
       * to find the playlist id (e.g. spotify:user:xxxx:playlist:<here_is_the_playlist_id>)
       * @param {number} rangeStart The position of the first track to be reordered.
       * @param {number} insertBefore The position where the tracks should be inserted. To reorder the tracks to
       * the end of the playlist, simply set insert_before to the position after the last track.
       * @param {Object} options An object with optional parameters (range_length, snapshot_id)
       * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
       * one is the error object (null if no error), and the second is the value if the request succeeded.
       * @deprecated The endpoint this method wraps was removed for new apps in Spotify's February 2026 Web API update. See https://developer.spotify.com/documentation/web-api/tutorials/february-2026-migration-guide
       * @return {Object} Null if a callback is provided, a `Promise` object otherwise
       */
      reorderTracksInPlaylist(
        playlistId: string,
        rangeStart: number,
        insertBefore: number,
        callback: ResultsCallback<SpotifyApi.ReorderPlaylistTracksResponse>
      ): void;

      reorderTracksInPlaylist(
        playlistId: string,
        rangeStart: number,
        insertBefore: number,
        options?: Object
      ): AbortablePromise<SpotifyApi.ReorderPlaylistTracksResponse>;

      reorderTracksInPlaylist(
        playlistId: string,
        rangeStart: number,
        insertBefore: number,
        options?: Object,
        callback?: ResultsCallback<SpotifyApi.ReorderPlaylistTracksResponse>
      ): void;

      /**
       * Remove tracks from a playlist
       * See [Remove Tracks from a Playlist](https://developer.spotify.com/web-api/remove-tracks-playlist/) on
       * the Spotify Developer site for more information about the endpoint.
       *
       * @param {string} playlistId The id of the playlist. If you know the Spotify URI it is easy
       * to find the playlist id (e.g. spotify:user:xxxx:playlist:<here_is_the_playlist_id>)
       * @param {Array<Object>} uris An array of tracks to be removed. Each element of the array can be either a
       * string, in which case it is treated as a URI, or an object containing the properties `uri` (which is a
       * string) and `positions` (which is an array of integers).
       * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
       * one is the error object (null if no error), and the second is the value if the request succeeded.
       * @deprecated The endpoint this method wraps was removed for new apps in Spotify's February 2026 Web API update. See https://developer.spotify.com/documentation/web-api/tutorials/february-2026-migration-guide
       * @return {Object} Null if a callback is provided, a `Promise` object otherwise
       */
      removeTracksFromPlaylist(
        playlistId: string,
        uris: Object[],
        callback: ResultsCallback<SpotifyApi.RemoveTracksFromPlaylistResponse>
      ): void;

      removeTracksFromPlaylist(
        playlistId: string,
        uris: Object[]
      ): AbortablePromise<SpotifyApi.RemoveTracksFromPlaylistResponse>;

      /**
       * Remove tracks from a playlist, specifying a snapshot id.
       * See [Remove Tracks from a Playlist](https://developer.spotify.com/web-api/remove-tracks-playlist/) on
       * the Spotify Developer site for more information about the endpoint.
       *
       * @param {string} playlistId The id of the playlist. If you know the Spotify URI it is easy
       * to find the playlist id (e.g. spotify:user:xxxx:playlist:<here_is_the_playlist_id>)
       * @param {Array<Object>} uris An array of tracks to be removed. Each element of the array can be either a
       * string, in which case it is treated as a URI, or an object containing the properties `uri` (which is a
       * string) and `positions` (which is an array of integers).
       * @param {string} snapshotId The playlist's snapshot ID against which you want to make the changes
       * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
       * one is the error object (null if no error), and the second is the value if the request succeeded.
       * @deprecated The endpoint this method wraps was removed for new apps in Spotify's February 2026 Web API update. See https://developer.spotify.com/documentation/web-api/tutorials/february-2026-migration-guide
       * @return {Object} Null if a callback is provided, a `Promise` object otherwise
       */
      removeTracksFromPlaylistWithSnapshotId(
        playlistId: string,
        uris: Object[],
        snapshotId: string,
        callback: ResultsCallback<SpotifyApi.PlaylistSnapshotResponse>
      ): void;

      removeTracksFromPlaylistWithSnapshotId(
        playlistId: string,
        uris: Object[],
        snapshotId: string
      ): AbortablePromise<SpotifyApi.PlaylistSnapshotResponse>;

      /**
       * Remove tracks from a playlist, specifying the positions of the tracks to be removed.
       * See [Remove Tracks from a Playlist](https://developer.spotify.com/web-api/remove-tracks-playlist/) on
       * the Spotify Developer site for more information about the endpoint.
       *
       * @param {string} playlistId The id of the playlist. If you know the Spotify URI it is easy
       * to find the playlist id (e.g. spotify:user:xxxx:playlist:<here_is_the_playlist_id>)
       * @param {Array<number>} positions array of integers containing the positions of the tracks to remove
       * from the playlist.
       * @param {string} snapshotId The playlist's snapshot ID against which you want to make the changes
       * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
       * one is the error object (null if no error), and the second is the value if the request succeeded.
       * @deprecated The endpoint this method wraps was removed for new apps in Spotify's February 2026 Web API update. See https://developer.spotify.com/documentation/web-api/tutorials/february-2026-migration-guide
       * @return {Object} Null if a callback is provided, a `Promise` object otherwise
       */
      removeTracksFromPlaylistInPositions(
        playlistId: string,
        positions: number[],
        snapshotId: string,
        callback: ResultsCallback<SpotifyApi.PlaylistSnapshotResponse>
      ): void;

      removeTracksFromPlaylistInPositions(
        playlistId: string,
        positions: number[],
        snapshotId: string
      ): AbortablePromise<SpotifyApi.PlaylistSnapshotResponse>;

      /**
       * Upload a custom playlist cover image.
       * See [Upload A Custom Playlist Cover Image](https://developer.spotify.com/web-api/upload-a-custom-playlist-cover-image/) on
       * the Spotify Developer site for more information about the endpoint.
       *
       * @param {string} playlistId The id of the playlist. If you know the Spotify URI it is easy
       * to find the playlist id (e.g. spotify:user:xxxx:playlist:<here_is_the_playlist_id>)
       * @param {string} imageData Base64 encoded JPEG image data, maximum payload size is 256 KB.
       * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
       * one is the error object (null if no error), and the second is the value if the request succeeded.
       * @return {Object} Null if a callback is provided, a `Promise` object otherwise
       */
      uploadCustomPlaylistCoverImage(
        playlistId: string,
        imageData: string,
        callback: ResultsCallback<SpotifyApi.UploadCustomPlaylistCoverImageResponse>
      ): void;

      uploadCustomPlaylistCoverImage(
        playlistId: string,
        imageData: string
      ): AbortablePromise<SpotifyApi.UploadCustomPlaylistCoverImageResponse>;

      /**
       * Fetches an album from the Spotify catalog.
       * See [Get an Album](https://developer.spotify.com/web-api/get-album/) on
       * the Spotify Developer site for more information about the endpoint.
       *
       * @param {string} albumId The id of the album. If you know the Spotify URI it is easy
       * to find the album id (e.g. spotify:album:<here_is_the_album_id>)
       * @param {Object} options A JSON object with options that can be passed
       * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
       * one is the error object (null if no error), and the second is the value if the request succeeded.
       * @return {Object} Null if a callback is provided, a `Promise` object otherwise
       */
      getAlbum(
        albumId: string,
        callback: ResultsCallback<SpotifyApi.SingleAlbumResponse>
      ): void;

      getAlbum(
        albumId: string,
        options?: Object
      ): AbortablePromise<SpotifyApi.SingleAlbumResponse>;

      getAlbum(
        albumId: string,
        options?: Object,
        callback?: ResultsCallback<SpotifyApi.SingleAlbumResponse>
      ): void;

      /**
       * Fetches the tracks of an album from the Spotify catalog.
       * See [Get an Album's Tracks](https://developer.spotify.com/web-api/get-albums-tracks/) on
       * the Spotify Developer site for more information about the endpoint.
       *
       * @param {string} albumId The id of the album. If you know the Spotify URI it is easy
       * to find the album id (e.g. spotify:album:<here_is_the_album_id>)
       * @param {Object} options A JSON object with options that can be passed
       * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
       * one is the error object (null if no error), and the second is the value if the request succeeded.
       * @return {Object} Null if a callback is provided, a `Promise` object otherwise
       */
      getAlbumTracks(
        albumId: string,
        callback: ResultsCallback<SpotifyApi.AlbumTracksResponse>
      ): void;

      getAlbumTracks(
        albumId: string,
        options?: Object
      ): AbortablePromise<SpotifyApi.AlbumTracksResponse>;

      getAlbumTracks(
        albumId: string,
        options?: Object,
        callback?: ResultsCallback<SpotifyApi.AlbumTracksResponse>
      ): void;

      /**
       * Fetches multiple albums from the Spotify catalog.
       * See [Get Several Albums](https://developer.spotify.com/web-api/get-several-albums/) on
       * the Spotify Developer site for more information about the endpoint.
       *
       * @param {Array<string>} albumIds The ids of the albums. If you know their Spotify URI it is easy
       * to find their album id (e.g. spotify:album:<here_is_the_album_id>)
       * @param {Object} options A JSON object with options that can be passed
       * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
       * one is the error object (null if no error), and the second is the value if the request succeeded.
       * @deprecated The endpoint this method wraps was removed for new apps in Spotify's February 2026 Web API update. See https://developer.spotify.com/documentation/web-api/tutorials/february-2026-migration-guide
       * @return {Object} Null if a callback is provided, a `Promise` object otherwise
       */
      getAlbums(
        albumIds: string[],
        callback: ResultsCallback<SpotifyApi.MultipleAlbumsResponse>
      ): void;

      getAlbums(
        albumIds: string[],
        options?: Object
      ): AbortablePromise<SpotifyApi.MultipleAlbumsResponse>;

      getAlbums(
        albumIds: string[],
        options?: Object,
        callback?: ResultsCallback<SpotifyApi.MultipleAlbumsResponse>
      ): void;

      /**
       * Fetches a track from the Spotify catalog.
       * See [Get a Track](https://developer.spotify.com/web-api/get-track/) on
       * the Spotify Developer site for more information about the endpoint.
       *
       * @param {string} trackId The id of the track. If you know the Spotify URI it is easy
       * to find the track id (e.g. spotify:track:<here_is_the_track_id>)
       * @param {Object} options A JSON object with options that can be passed
       * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
       * one is the error object (null if no error), and the second is the value if the request succeeded.
       * @return {Object} Null if a callback is provided, a `Promise` object otherwise
       */
      getTrack(
        trackId: string,
        callback: ResultsCallback<SpotifyApi.SingleTrackResponse>
      ): void;

      getTrack(
        trackId: string,
        options?: Object
      ): AbortablePromise<SpotifyApi.SingleTrackResponse>;

      getTrack(
        trackId: string,
        options?: Object,
        callback?: ResultsCallback<SpotifyApi.SingleTrackResponse>
      ): void;

      /**
       * Fetches multiple tracks from the Spotify catalog.
       * See [Get Several Tracks](https://developer.spotify.com/web-api/get-several-tracks/) on
       * the Spotify Developer site for more information about the endpoint.
       *
       * @param {Array<string>} trackIds The ids of the tracks. If you know their Spotify URI it is easy
       * to find their track id (e.g. spotify:track:<here_is_the_track_id>)
       * @param {Object} options A JSON object with options that can be passed
       * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
       * one is the error object (null if no error), and the second is the value if the request succeeded.
       * @deprecated The endpoint this method wraps was removed for new apps in Spotify's February 2026 Web API update. See https://developer.spotify.com/documentation/web-api/tutorials/february-2026-migration-guide
       * @return {Object} Null if a callback is provided, a `Promise` object otherwise
       */
      getTracks(
        trackIds: string[],
        callback: ResultsCallback<SpotifyApi.MultipleTracksResponse>
      ): void;

      getTracks(
        trackIds: string[],
        options?: Object
      ): AbortablePromise<SpotifyApi.MultipleTracksResponse>;

      getTracks(
        trackIds: string[],
        options?: Object,
        callback?: ResultsCallback<SpotifyApi.MultipleTracksResponse>
      ): void;

      /**
       * Fetches an artist from the Spotify catalog.
       * See [Get an Artist](https://developer.spotify.com/web-api/get-artist/) on
       * the Spotify Developer site for more information about the endpoint.
       *
       * @param {string} artistId The id of the artist. If you know the Spotify URI it is easy
       * to find the artist id (e.g. spotify:artist:<here_is_the_artist_id>)
       * @param {Object} options A JSON object with options that can be passed
       * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
       * one is the error object (null if no error), and the second is the value if the request succeeded.
       * @return {Object} Null if a callback is provided, a `Promise` object otherwise
       */
      getArtist(
        artistId: string,
        callback: ResultsCallback<SpotifyApi.SingleArtistResponse>
      ): void;

      getArtist(
        artistId: string,
        options?: Object
      ): AbortablePromise<SpotifyApi.SingleArtistResponse>;

      getArtist(
        artistId: string,
        options?: Object,
        callback?: ResultsCallback<SpotifyApi.SingleArtistResponse>
      ): void;

      /**
       * Fetches multiple artists from the Spotify catalog.
       * See [Get Several Artists](https://developer.spotify.com/web-api/get-several-artists/) on
       * the Spotify Developer site for more information about the endpoint.
       *
       * @param {Array<string>} artistIds The ids of the artists. If you know their Spotify URI it is easy
       * to find their artist id (e.g. spotify:artist:<here_is_the_artist_id>)
       * @param {Object} options A JSON object with options that can be passed
       * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
       * one is the error object (null if no error), and the second is the value if the request succeeded.
       * @deprecated The endpoint this method wraps was removed for new apps in Spotify's February 2026 Web API update. See https://developer.spotify.com/documentation/web-api/tutorials/february-2026-migration-guide
       * @return {Object} Null if a callback is provided, a `Promise` object otherwise
       */
      getArtists(
        artistIds: string[],
        callback: ResultsCallback<SpotifyApi.MultipleArtistsResponse>
      ): void;

      getArtists(
        artistIds: string[],
        options?: Object
      ): AbortablePromise<SpotifyApi.MultipleArtistsResponse>;

      getArtists(
        artistIds: string[],
        options?: Object,
        callback?: ResultsCallback<SpotifyApi.MultipleArtistsResponse>
      ): void;

      /**
       * Fetches the albums of an artist from the Spotify catalog.
       * See [Get an Artist's Albums](https://developer.spotify.com/web-api/get-artists-albums/) on
       * the Spotify Developer site for more information about the endpoint.
       *
       * @param {string} artistId The id of the artist. If you know the Spotify URI it is easy
       * to find the artist id (e.g. spotify:artist:<here_is_the_artist_id>)
       * @param {Object} options A JSON object with options that can be passed
       * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
       * one is the error object (null if no error), and the second is the value if the request succeeded.
       * @return {Object} Null if a callback is provided, a `Promise` object otherwise
       */
      getArtistAlbums(
        artistId: string,
        callback: ResultsCallback<SpotifyApi.ArtistsAlbumsResponse>
      ): void;

      getArtistAlbums(
        artistId: string,
        options?: Object
      ): AbortablePromise<SpotifyApi.ArtistsAlbumsResponse>;

      getArtistAlbums(
        artistId: string,
        options?: Object,
        callback?: ResultsCallback<SpotifyApi.ArtistsAlbumsResponse>
      ): void;

      /**
       * Fetches a list of top tracks of an artist from the Spotify catalog, for a specific country.
       * See [Get an Artist's Top Tracks](https://developer.spotify.com/web-api/get-artists-top-tracks/) on
       * the Spotify Developer site for more information about the endpoint.
       *
       * @param {string} artistId The id of the artist. If you know the Spotify URI it is easy
       * to find the artist id (e.g. spotify:artist:<here_is_the_artist_id>)
       * @param {string} countryId The id of the country (e.g. ES for Spain or US for United States)
       * @param {Object} options A JSON object with options that can be passed
       * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
       * one is the error object (null if no error), and the second is the value if the request succeeded.
       * @deprecated The endpoint this method wraps was removed for new apps in Spotify's February 2026 Web API update. See https://developer.spotify.com/documentation/web-api/tutorials/february-2026-migration-guide
       * @return {Object} Null if a callback is provided, a `Promise` object otherwise
       */
      getArtistTopTracks(
        artistId: string,
        countryId: string,
        callback: ResultsCallback<SpotifyApi.ArtistsTopTracksResponse>
      ): void;

      getArtistTopTracks(
        artistId: string,
        countryId: string,
        options?: Object
      ): AbortablePromise<SpotifyApi.ArtistsTopTracksResponse>;

      getArtistTopTracks(
        artistId: string,
        countryId: string,
        options?: Object,
        callback?: ResultsCallback<SpotifyApi.ArtistsTopTracksResponse>
      ): void;

      /**
       * Fetches a list of artists related with a given one from the Spotify catalog.
       * See [Get an Artist's Related Artists](https://developer.spotify.com/web-api/get-related-artists/) on
       * the Spotify Developer site for more information about the endpoint.
       *
       * @param {string} artistId The id of the artist. If you know the Spotify URI it is easy
       * to find the artist id (e.g. spotify:artist:<here_is_the_artist_id>)
       * @param {Object} options A JSON object with options that can be passed
       * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
       * one is the error object (null if no error), and the second is the value if the request succeeded.
       * @deprecated Access is restricted to apps with extended quota since Spotify's November 2024 platform changes. See https://developer.spotify.com/blog/2024-11-27-changes-to-the-web-api
       * @return {Object} Null if a callback is provided, a `Promise` object otherwise
       */
      getArtistRelatedArtists(
        artistId: string,
        callback: ResultsCallback<SpotifyApi.ArtistsRelatedArtistsResponse>
      ): void;

      getArtistRelatedArtists(
        artistId: string,
        options?: Object
      ): AbortablePromise<SpotifyApi.ArtistsRelatedArtistsResponse>;

      getArtistRelatedArtists(
        artistId: string,
        options?: Object,
        callback?: ResultsCallback<SpotifyApi.ArtistsRelatedArtistsResponse>
      ): void;

      /**
       * Fetches a list of Spotify featured playlists (shown, for example, on a Spotify player's "Browse" tab).
       * See [Get a List of Featured Playlists](https://developer.spotify.com/web-api/get-list-featured-playlists/) on
       * the Spotify Developer site for more information about the endpoint.
       *
       * @param {Object} options A JSON object with options that can be passed
       * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
       * one is the error object (null if no error), and the second is the value if the request succeeded.
       * @deprecated The endpoint this method wraps was removed for new apps in Spotify's February 2026 Web API update. See https://developer.spotify.com/documentation/web-api/tutorials/february-2026-migration-guide
       * @return {Object} Null if a callback is provided, a `Promise` object otherwise
       */
      getFeaturedPlaylists(
        callback: ResultsCallback<SpotifyApi.ListOfFeaturedPlaylistsResponse>
      ): void;

      getFeaturedPlaylists(
        options?: Object
      ): AbortablePromise<SpotifyApi.ListOfFeaturedPlaylistsResponse>;

      getFeaturedPlaylists(
        options?: Object,
        callback?: ResultsCallback<SpotifyApi.ListOfFeaturedPlaylistsResponse>
      ): void;

      /**
       * Fetches a list of new album releases featured in Spotify (shown, for example, on a Spotify player's "Browse" tab).
       * See [Get a List of New Releases](https://developer.spotify.com/web-api/get-list-new-releases/) on
       * the Spotify Developer site for more information about the endpoint.
       *
       * @param {Object} options A JSON object with options that can be passed
       * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
       * one is the error object (null if no error), and the second is the value if the request succeeded.
       * @deprecated The endpoint this method wraps was removed for new apps in Spotify's February 2026 Web API update. See https://developer.spotify.com/documentation/web-api/tutorials/february-2026-migration-guide
       * @return {Object} Null if a callback is provided, a `Promise` object otherwise
       */
      getNewReleases(
        callback: ResultsCallback<SpotifyApi.ListOfNewReleasesResponse>
      ): void;

      getNewReleases(
        options?: Object
      ): AbortablePromise<SpotifyApi.ListOfNewReleasesResponse>;

      getNewReleases(
        options?: Object,
        callback?: ResultsCallback<SpotifyApi.ListOfNewReleasesResponse>
      ): void;

      /**
       * Get a list of categories used to tag items in Spotify (on, for example, the Spotify player's "Browse" tab).
       * See [Get a List of Categories](https://developer.spotify.com/web-api/get-list-categories/) on
       * the Spotify Developer site for more information about the endpoint.
       *
       * @param {Object} options A JSON object with options that can be passed
       * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
       * one is the error object (null if no error), and the second is the value if the request succeeded.
       * @deprecated The endpoint this method wraps was removed for new apps in Spotify's February 2026 Web API update. See https://developer.spotify.com/documentation/web-api/tutorials/february-2026-migration-guide
       * @return {Object} Null if a callback is provided, a `Promise` object otherwise
       */
      getCategories(
        callback: ResultsCallback<SpotifyApi.MultipleCategoriesResponse>
      ): void;

      getCategories(
        options?: Object
      ): AbortablePromise<SpotifyApi.MultipleCategoriesResponse>;

      getCategories(
        options?: Object,
        callback?: ResultsCallback<SpotifyApi.MultipleCategoriesResponse>
      ): void;

      /**
       * Get a single category used to tag items in Spotify (on, for example, the Spotify player's "Browse" tab).
       * See [Get a Category](https://developer.spotify.com/web-api/get-category/) on
       * the Spotify Developer site for more information about the endpoint.
       *
       * @param {string} categoryId The id of the category. These can be found with the getCategories function
       * @param {Object} options A JSON object with options that can be passed
       * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
       * one is the error object (null if no error), and the second is the value if the request succeeded.
       * @deprecated The endpoint this method wraps was removed for new apps in Spotify's February 2026 Web API update. See https://developer.spotify.com/documentation/web-api/tutorials/february-2026-migration-guide
       * @return {Object} Null if a callback is provided, a `Promise` object otherwise
       */
      getCategory(
        categoryId: string,
        callback: ResultsCallback<SpotifyApi.SingleCategoryResponse>
      ): void;

      getCategory(
        categoryId: string,
        options?: Object
      ): AbortablePromise<SpotifyApi.SingleCategoryResponse>;

      getCategory(
        categoryId: string,
        options?: Object,
        callback?: ResultsCallback<SpotifyApi.SingleCategoryResponse>
      ): void;

      /**
       * Get a list of Spotify playlists tagged with a particular category.
       * See [Get a Category's Playlists](https://developer.spotify.com/web-api/get-categorys-playlists/) on
       * the Spotify Developer site for more information about the endpoint.
       *
       * @param {string} categoryId The id of the category. These can be found with the getCategories function
       * @param {Object} options A JSON object with options that can be passed
       * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
       * one is the error object (null if no error), and the second is the value if the request succeeded.
       * @deprecated The endpoint this method wraps was removed for new apps in Spotify's February 2026 Web API update. See https://developer.spotify.com/documentation/web-api/tutorials/february-2026-migration-guide
       * @return {Object} Null if a callback is provided, a `Promise` object otherwise
       */
      getCategoryPlaylists(
        categoryId: string,
        callback: ResultsCallback<SpotifyApi.CategoryPlaylistsResponse>
      ): void;

      getCategoryPlaylists(
        categoryId: string,
        options?: Object
      ): AbortablePromise<SpotifyApi.CategoryPlaylistsResponse>;

      getCategoryPlaylists(
        categoryId: string,
        options?: Object,
        callback?: ResultsCallback<SpotifyApi.CategoryPlaylistsResponse>
      ): void;

      /**
       * Fetches a show from the Spotify catalog.
       * See [Get a Show](https://developer.spotify.com/documentation/web-api/reference/shows/get-a-show/) on
       * the Spotify Developer site for more information about the endpoint.
       *
       * @param {string} showId The id of the show. If you know the Spotify URI it is easy
       * to find the show id (e.g. spotify:show:<here_is_the_show_id>)
       * @param {Object} options A JSON object with options that can be passed
       * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
       * one is the error object (null if no error), and the second is the value if the request succeeded.
       * @return {Object} Null if a callback is provided, a `Promise` object otherwise
       */
      getShow(
        showId: string,
        callback: ResultsCallback<SpotifyApi.SingleShowResponse>
      ): void;

      getShow(
        showId: string,
        options?: Object
      ): AbortablePromise<SpotifyApi.SingleShowResponse>;

      getShow(
        showId: string,
        options?: Object,
        callback?: ResultsCallback<SpotifyApi.SingleShowResponse>
      ): void;

      /**
       * Fetches multiple shows from the Spotify catalog.
       * See [Get Several Shows](https://developer.spotify.com/documentation/web-api/reference/shows/get-several-shows/) on
       * the Spotify Developer site for more information about the endpoint.
       *
       * @param {Array<string>} showIds The ids of the shows. If you know their Spotify URI it is easy
       * to find their show id (e.g. spotify:show:<here_is_the_show_id>)
       * @param {Object} options A JSON object with options that can be passed
       * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
       * one is the error object (null if no error), and the second is the value if the request succeeded.
       * @deprecated The endpoint this method wraps was removed for new apps in Spotify's February 2026 Web API update. See https://developer.spotify.com/documentation/web-api/tutorials/february-2026-migration-guide
       * @return {Object} Null if a callback is provided, a `Promise` object otherwise
       */
      getShows(
        showIds: string[],
        callback: ResultsCallback<SpotifyApi.MultipleShowsResponse>
      ): void;

      getShows(
        showIds: string[],
        options?: Object
      ): AbortablePromise<SpotifyApi.MultipleShowsResponse>;

      getShows(
        showIds: string[],
        options?: Object,
        callback?: ResultsCallback<SpotifyApi.MultipleShowsResponse>
      ): void;

      /**
       * Fetches current user's saved shows.
       * See [Get Current User's Saved Shows](https://developer.spotify.com/documentation/web-api/reference/library/get-users-saved-shows/) on
       * the Spotify Developer site for more information about the endpoint.
       *
       * @param {Object} options A JSON object with options that can be passed
       * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
       * one is the error object (null if no error), and the second is the value if the request succeeded.
       * @return {Object} Null if a callback is provided, a `Promise` object otherwise
       */
      getMySavedShows(
        callback: ResultsCallback<SpotifyApi.ListOfUsersShowsResponse>
      ): void;

      getMySavedShows(
        options?: Object
      ): AbortablePromise<SpotifyApi.ListOfUsersShowsResponse>;

      getMySavedShows(
        options?: Object,
        callback?: ResultsCallback<SpotifyApi.ListOfUsersShowsResponse>
      ): void;

      /**
       * Adds a list of shows to the current user's saved shows.
       * See [Save Shows for Current User](https://developer.spotify.com/documentation/web-api/reference/library/save-shows-user/) on
       * the Spotify Developer site for more information about the endpoint.
       *
       * @param {Array<string>} showIds The ids of the shows. If you know their Spotify URI it is easy
       * to find their show id (e.g. spotify:show:<here_is_the_show_id>)
       * @param {Object} options A JSON object with options that can be passed
       * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
       * one is the error object (null if no error), and the second is the value if the request succeeded.
       * @deprecated The endpoint this method wraps was removed for new apps in Spotify's February 2026 Web API update. See https://developer.spotify.com/documentation/web-api/tutorials/february-2026-migration-guide
       * @return {Object} Null if a callback is provided, a `Promise` object otherwise
       */
      addToMySavedShows(
        showIds: string[],
        callback: ResultsCallback<SpotifyApi.SaveShowsForUserResponse>
      ): void;

      addToMySavedShows(
        showIds: string[],
        options?: Object
      ): AbortablePromise<SpotifyApi.SaveShowsForUserResponse>;

      addToMySavedShows(
        showIds: string[],
        options?: Object,
        callback?: ResultsCallback<SpotifyApi.SaveShowsForUserResponse>
      ): void;

      /**
       * Remove a list of shows from the current user's saved shows.
       * See [Remove Shows for Current User](https://developer.spotify.com/documentation/web-api/reference/library/remove-shows-user/) on
       * the Spotify Developer site for more information about the endpoint.
       *
       * @param {Array<string>} showIds The ids of the shows. If you know their Spotify URI it is easy
       * to find their show id (e.g. spotify:show:<here_is_the_show_id>)
       * @param {Object} options A JSON object with options that can be passed
       * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
       * one is the error object (null if no error), and the second is the value if the request succeeded.
       * @deprecated The endpoint this method wraps was removed for new apps in Spotify's February 2026 Web API update. See https://developer.spotify.com/documentation/web-api/tutorials/february-2026-migration-guide
       * @return {Object} Null if a callback is provided, a `Promise` object otherwise
       */
      removeFromMySavedShows(
        showIds: string[],
        callback: ResultsCallback<SpotifyApi.RemoveUsersSavedShowsResponse>
      ): void;

      removeFromMySavedShows(
        showIds: string[],
        options?: Object
      ): AbortablePromise<SpotifyApi.RemoveUsersSavedShowsResponse>;

      removeFromMySavedShows(
        showIds: string[],
        options?: Object,
        callback?: ResultsCallback<SpotifyApi.RemoveUsersSavedShowsResponse>
      ): void;

      /**
       * Checks if the current user's saved shows contains a certain list of shows.
       * See [Check Current User's Saved Shows](https://developer.spotify.com/documentation/web-api/reference/library/check-users-saved-shows/) on
       * the Spotify Developer site for more information about the endpoint.
       *
       * @param {Array<string>} showIds The ids of the shows. If you know their Spotify URI it is easy
       * to find their show id (e.g. spotify:show:<here_is_the_show_id>)
       * @param {Object} options A JSON object with options that can be passed
       * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
       * one is the error object (null if no error), and the second is the value if the request succeeded.
       * @deprecated The endpoint this method wraps was removed for new apps in Spotify's February 2026 Web API update. See https://developer.spotify.com/documentation/web-api/tutorials/february-2026-migration-guide
       * @return {Object} Null if a callback is provided, a `Promise` object otherwise
       */
      containsMySavedShows(
        showIds: string[],
        callback: ResultsCallback<SpotifyApi.CheckUsersSavedShowsResponse>
      ): void;

      containsMySavedShows(
        showIds: string[],
        options?: Object
      ): AbortablePromise<SpotifyApi.CheckUsersSavedShowsResponse>;

      containsMySavedShows(
        showIds: string[],
        options?: Object,
        callback?: ResultsCallback<SpotifyApi.CheckUsersSavedShowsResponse>
      ): void;

      /**
       * Fetches the episodes of a show from the Spotify catalog.
       * See [Get a Show's Episodes](https://developer.spotify.com/documentation/web-api/reference/shows/get-shows-episodes/) on
       * the Spotify Developer site for more information about the endpoint.
       *
       * @param {string} showId The id of the show. If you know the Spotify URI it is easy
       * to find the show id (e.g. spotify:show:<here_is_the_show_id>)
       * @param {Object} options A JSON object with options that can be passed
       * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
       * one is the error object (null if no error), and the second is the value if the request succeeded.
       * @return {Object} Null if a callback is provided, a `Promise` object otherwise
       */
      getShowEpisodes(
        showId: string,
        callback: ResultsCallback<SpotifyApi.ShowEpisodesResponse>
      ): void;

      getShowEpisodes(
        showId: string,
        options?: Object
      ): AbortablePromise<SpotifyApi.ShowEpisodesResponse>;

      getShowEpisodes(
        showId: string,
        options?: Object,
        callback?: ResultsCallback<SpotifyApi.ShowEpisodesResponse>
      ): void;

      /**
       * Fetches an episode from the Spotify catalog.
       * See [Get an Episode](https://developer.spotify.com/documentation/web-api/reference/episodes/get-an-episode/) on
       * the Spotify Developer site for more information about the endpoint.
       *
       * @param {string} episodeId The id of the episode. If you know the Spotify URI it is easy
       * to find the episode id (e.g. spotify:episode:<here_is_the_episode_id>)
       * @param {Object} options A JSON object with options that can be passed
       * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
       * one is the error object (null if no error), and the second is the value if the request succeeded.
       * @return {Object} Null if a callback is provided, a `Promise` object otherwise
       */
      getEpisode(
        episodeId: string,
        callback: ResultsCallback<SpotifyApi.SingleEpisodeResponse>
      ): void;

      getEpisode(
        episodeId: string,
        options?: Object
      ): AbortablePromise<SpotifyApi.SingleEpisodeResponse>;

      getEpisode(
        episodeId: string,
        options?: Object,
        callback?: ResultsCallback<SpotifyApi.SingleEpisodeResponse>
      ): void;

      /**
       * Fetches multiple episodes from the Spotify catalog.
       * See [Get Several Episodes](https://developer.spotify.com/documentation/web-api/reference/episodes/get-several-episodes/) on
       * the Spotify Developer site for more information about the endpoint.
       *
       * @param {Array<string>} episodeIds The ids of the episodes. If you know their Spotify URI it is easy
       * to find their episode id (e.g. spotify:episode:<here_is_the_episode_id>)
       * @param {Object} options A JSON object with options that can be passed
       * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
       * one is the error object (null if no error), and the second is the value if the request succeeded.
       * @deprecated The endpoint this method wraps was removed for new apps in Spotify's February 2026 Web API update. See https://developer.spotify.com/documentation/web-api/tutorials/february-2026-migration-guide
       * @return {Object} Null if a callback is provided, a `Promise` object otherwise
       */
      getEpisodes(
        episodeIds: string[],
        callback: ResultsCallback<SpotifyApi.MultipleEpisodesResponse>
      ): void;

      getEpisodes(
        episodeIds: string[],
        options?: Object
      ): AbortablePromise<SpotifyApi.MultipleEpisodesResponse>;

      getEpisodes(
        episodeIds: string[],
        options?: Object,
        callback?: ResultsCallback<SpotifyApi.MultipleEpisodesResponse>
      ): void;

      // the search method added to allow access to it in typescript

      /**
       * Get Spotify catalog information about artists, albums, tracks or playlists that match a keyword string.
       * See [Search for an Item](https://developer.spotify.com/web-api/search-item/) on
       * the Spotify Developer site for more information about the endpoint.
       *
       * @param {string} query The search query
       * @param {Array<>} types An array of item types to search across.
       * Valid types are: 'album', 'artist', 'playlist', and 'track'.
       * @param {Object} options A JSON object with options that can be passed
       * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
       * one is the error object (null if no error), and the second is the value if the request succeeded.
       * @return {Object} Null if a callback is provided, a `Promise` object otherwise
       */

      search(
        query: string,
        types: (
          | 'album'
          | 'artist'
          | 'playlist'
          | 'track'
          | 'show'
          | 'episode'
          | 'audiobook'
        )[],
        callback: ResultsCallback<SpotifyApi.SearchResponse>
      ): void;

      search(
        query: string,
        types: (
          | 'album'
          | 'artist'
          | 'playlist'
          | 'track'
          | 'show'
          | 'episode'
          | 'audiobook'
        )[],
        options?: SpotifyApi.SearchForItemParameterObject
      ): AbortablePromise<SpotifyApi.SearchResponse>;

      search(
        query: string,
        types: (
          | 'album'
          | 'artist'
          | 'playlist'
          | 'track'
          | 'show'
          | 'episode'
          | 'audiobook'
        )[],
        options?: SpotifyApi.SearchForItemParameterObject,
        callback?: ResultsCallback<SpotifyApi.SearchResponse>
      ): void;

      /**
       * Fetches albums from the Spotify catalog according to a query.
       * See [Search for an Item](https://developer.spotify.com/web-api/search-item/) on
       * the Spotify Developer site for more information about the endpoint.
       *
       * @param {string} query The search query
       * @param {Object} options A JSON object with options that can be passed
       * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
       * one is the error object (null if no error), and the second is the value if the request succeeded.
       * @return {Object} Null if a callback is provided, a `Promise` object otherwise
       */
      searchAlbums(
        query: string,
        callback: ResultsCallback<SpotifyApi.SearchResponse>
      ): void;

      searchAlbums(
        query: string,
        options?: SpotifyApi.SearchForItemParameterObject
      ): AbortablePromise<SpotifyApi.AlbumSearchResponse>;

      searchAlbums(
        query: string,
        options?: SpotifyApi.SearchForItemParameterObject,
        callback?: ResultsCallback<SpotifyApi.SearchResponse>
      ): void;

      /**
       * Fetches artists from the Spotify catalog according to a query.
       * See [Search for an Item](https://developer.spotify.com/web-api/search-item/) on
       * the Spotify Developer site for more information about the endpoint.
       *
       * @param {string} query The search query
       * @param {Object} options A JSON object with options that can be passed
       * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
       * one is the error object (null if no error), and the second is the value if the request succeeded.
       * @return {Object} Null if a callback is provided, a `Promise` object otherwise
       */
      searchArtists(
        query: string,
        callback: ResultsCallback<SpotifyApi.ArtistSearchResponse>
      ): void;

      searchArtists(
        query: string,
        options?: SpotifyApi.SearchForItemParameterObject
      ): AbortablePromise<SpotifyApi.ArtistSearchResponse>;

      searchArtists(
        query: string,
        options?: SpotifyApi.SearchForItemParameterObject,
        callback?: ResultsCallback<SpotifyApi.ArtistSearchResponse>
      ): void;

      /**
       * Fetches tracks from the Spotify catalog according to a query.
       * See [Search for an Item](https://developer.spotify.com/web-api/search-item/) on
       * the Spotify Developer site for more information about the endpoint.
       *
       * @param {string} query The search query
       * @param {Object} options A JSON object with options that can be passed
       * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
       * one is the error object (null if no error), and the second is the value if the request succeeded.
       * @return {Object} Null if a callback is provided, a `Promise` object otherwise
       */
      searchTracks(
        query: string,
        callback: ResultsCallback<SpotifyApi.TrackSearchResponse>
      ): void;

      searchTracks(
        query: string,
        options?: SpotifyApi.SearchForItemParameterObject
      ): AbortablePromise<SpotifyApi.TrackSearchResponse>;

      searchTracks(
        query: string,
        options?: SpotifyApi.SearchForItemParameterObject,
        callback?: ResultsCallback<SpotifyApi.TrackSearchResponse>
      ): void;

      /**
       * Fetches playlists from the Spotify catalog according to a query.
       * See [Search for an Item](https://developer.spotify.com/web-api/search-item/) on
       * the Spotify Developer site for more information about the endpoint.
       *
       * @param {string} query The search query
       * @param {Object} options A JSON object with options that can be passed
       * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
       * one is the error object (null if no error), and the second is the value if the request succeeded.
       * @return {Object} Null if a callback is provided, a `Promise` object otherwise
       */
      searchPlaylists(
        query: string,
        callback: ResultsCallback<SpotifyApi.PlaylistSearchResponse>
      ): void;

      searchPlaylists(
        query: string,
        options?: SpotifyApi.SearchForItemParameterObject
      ): AbortablePromise<SpotifyApi.PlaylistSearchResponse>;

      searchPlaylists(
        query: string,
        options?: SpotifyApi.SearchForItemParameterObject,
        callback?: ResultsCallback<SpotifyApi.PlaylistSearchResponse>
      ): void;

      /**
       * Fetches shows from the Spotify catalog according to a query.
       * See [Search for an Item](https://developer.spotify.com/web-api/search-item/) on
       * the Spotify Developer site for more information about the endpoint.
       *
       * @param {string} query The search query
       * @param {Object} options A JSON object with options that can be passed
       * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
       * one is the error object (null if no error), and the second is the value if the request succeeded.
       * @return {Object} Null if a callback is provided, a `Promise` object otherwise
       */
      searchShows(
        query: string,
        callback: ResultsCallback<SpotifyApi.ShowSearchResponse>
      ): void;

      searchShows(
        query: string,
        options?: SpotifyApi.SearchForItemParameterObject
      ): AbortablePromise<SpotifyApi.ShowSearchResponse>;

      searchShows(
        query: string,
        options?: SpotifyApi.SearchForItemParameterObject,
        callback?: ResultsCallback<SpotifyApi.ShowSearchResponse>
      ): void;

      /**
       * Fetches episodes from the Spotify catalog according to a query.
       * See [Search for an Item](https://developer.spotify.com/web-api/search-item/) on
       * the Spotify Developer site for more information about the endpoint.
       *
       * @param {string} query The search query
       * @param {Object} options A JSON object with options that can be passed
       * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
       * one is the error object (null if no error), and the second is the value if the request succeeded.
       * @deprecated Access is restricted to apps with extended quota since Spotify's November 2024 platform changes. See https://developer.spotify.com/blog/2024-11-27-changes-to-the-web-api
       * @return {Object} Null if a callback is provided, a `Promise` object otherwise
       */
      searchEpisodes(
        query: string,
        callback: ResultsCallback<SpotifyApi.EpisodeSearchResponse>
      ): void;

      searchEpisodes(
        query: string,
        options?: SpotifyApi.SearchForItemParameterObject
      ): AbortablePromise<SpotifyApi.EpisodeSearchResponse>;

      searchEpisodes(
        query: string,
        options?: SpotifyApi.SearchForItemParameterObject,
        callback?: ResultsCallback<SpotifyApi.EpisodeSearchResponse>
      ): void;

      /**
       * Get audio feature information for a single track identified by its unique Spotify ID.
       * See [Get Audio Analysis for a Track](https://developer.spotify.com/documentation/web-api/https://developer.spotify.com/documentation/web-api/reference/tracks/get-audio-analysis/) on
       * the Spotify Developer site for more information about the endpoint.
       * @param {string} trackId The id of the track. If you know the Spotify URI it is easy
       * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
       * one is the error object (null if no error), and the second is the value if the request succeeded.
       */
      getAudioAnalysisForTrack(
        trackId: string,
        callback: ResultsCallback<any>
      ): void;

      getAudioAnalysisForTrack(trackId: string): AbortablePromise<any>;

      /**
       * Get audio features for a single track identified by its unique Spotify ID.
       * See [Get Audio Features for a Track](https://developer.spotify.com/web-api/get-audio-features/) on
       * the Spotify Developer site for more information about the endpoint.
       *
       * @param {string} trackId The id of the track. If you know the Spotify URI it is easy
       * to find the track id (e.g. spotify:track:<here_is_the_track_id>)
       * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
       * one is the error object (null if no error), and the second is the value if the request succeeded.
       * @deprecated Access is restricted to apps with extended quota since Spotify's November 2024 platform changes. See https://developer.spotify.com/blog/2024-11-27-changes-to-the-web-api
       * @return {Object} Null if a callback is provided, a `Promise` object otherwise
       */
      getAudioFeaturesForTrack(
        trackId: string,
        callback: ResultsCallback<SpotifyApi.AudioFeaturesResponse>
      ): void;

      getAudioFeaturesForTrack(
        trackId: string
      ): AbortablePromise<SpotifyApi.AudioFeaturesResponse>;

      /**
       * Get audio features for multiple tracks based on their Spotify IDs.
       * See [Get Audio Features for Several Tracks](https://developer.spotify.com/web-api/get-several-audio-features/) on
       * the Spotify Developer site for more information about the endpoint.
       *
       * @param {Array<string>} trackIds The ids of the tracks. If you know their Spotify URI it is easy
       * to find their track id (e.g. spotify:track:<here_is_the_track_id>)
       * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
       * one is the error object (null if no error), and the second is the value if the request succeeded.
       * @deprecated Access is restricted to apps with extended quota since Spotify's November 2024 platform changes. See https://developer.spotify.com/blog/2024-11-27-changes-to-the-web-api
       * @return {Object} Null if a callback is provided, a `Promise` object otherwise
       */
      getAudioFeaturesForTracks(
        trackIds: string[],
        callback: ResultsCallback<SpotifyApi.MultipleAudioFeaturesResponse>
      ): void;

      getAudioFeaturesForTracks(
        trackIds: string[]
      ): AbortablePromise<SpotifyApi.MultipleAudioFeaturesResponse>;

      /**
       * Create a playlist-style listening experience based on seed artists, tracks and genres.
       * See [Get Recommendations Based on Seeds](https://developer.spotify.com/web-api/get-recommendations/) on
       * the Spotify Developer site for more information about the endpoint.
       *
       * @param {Object} options A JSON object with options that can be passed
       * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
       * one is the error object (null if no error), and the second is the value if the request succeeded.
       * @deprecated Access is restricted to apps with extended quota since Spotify's November 2024 platform changes. See https://developer.spotify.com/blog/2024-11-27-changes-to-the-web-api
       * @return {Object} Null if a callback is provided, a `Promise` object otherwise
       */
      getRecommendations(
        options?: SpotifyApi.RecommendationsOptionsObject
      ): AbortablePromise<SpotifyApi.RecommendationsFromSeedsResponse>;

      getRecommendations(
        options?: SpotifyApi.RecommendationsOptionsObject,
        callback?: ResultsCallback<SpotifyApi.RecommendationsFromSeedsResponse>
      ): void;

      /**
       * Retrieve a list of available genres seed parameter values for recommendations.
       * See [Available Genre Seeds](https://developer.spotify.com/web-api/get-recommendations/#available-genre-seeds) on
       * the Spotify Developer site for more information about the endpoint.
       *
       * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
       * one is the error object (null if no error), and the second is the value if the request succeeded.
       * @deprecated Access is restricted to apps with extended quota since Spotify's November 2024 platform changes. See https://developer.spotify.com/blog/2024-11-27-changes-to-the-web-api
       * @return {Object} Null if a callback is provided, a `Promise` object otherwise
       */
      getAvailableGenreSeeds(
        callback: ResultsCallback<SpotifyApi.AvailableGenreSeedsResponse>
      ): void;

      getAvailableGenreSeeds(): AbortablePromise<SpotifyApi.AvailableGenreSeedsResponse>;

      /**
       * Get information about a user’s available devices.
       * See [Get a User’s Available Devices](https://developer.spotify.com/web-api/get-a-users-available-devices/) on
       * the Spotify Developer site for more information about the endpoint.
       *
       * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
       * one is the error object (null if no error), and the second is the value if the request succeeded.
       * @return {Object} Null if a callback is provided, a `Promise` object otherwise
       */
      getMyDevices(): AbortablePromise<SpotifyApi.UserDevicesResponse>;
      getMyDevices(
        callback: ResultsCallback<SpotifyApi.UserDevicesResponse>
      ): void;

      /**
       * Get information about the user’s current playback state, including track, track progress, and active device.
       * See [Get Information About The User’s Current Playback](https://developer.spotify.com/web-api/get-information-about-the-users-current-playback/) on
       * the Spotify Developer site for more information about the endpoint.
       *
       * @param {Object} options A JSON object with options that can be passed.
       * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
       * one is the error object (null if no error), and the second is the value if the request succeeded.
       * @return {Object} Null if a callback is provided, a `Promise` object otherwise
       */
      getMyCurrentPlaybackState(
        options?: SpotifyApi.TrackRelinkingParameterObject
      ): AbortablePromise<SpotifyApi.CurrentPlaybackResponse>;
      getMyCurrentPlaybackState(
        options: SpotifyApi.TrackRelinkingParameterObject,
        callback: ResultsCallback<SpotifyApi.CurrentPlaybackResponse>
      ): void;
      getMyCurrentPlaybackState(
        callback: ResultsCallback<SpotifyApi.CurrentPlaybackResponse>
      ): void;

      /**
       * Get the object currently being played on the user’s Spotify account.
       * See [Get the User’s Currently Playing Track](https://developer.spotify.com/web-api/get-the-users-currently-playing-track/) on
       * the Spotify Developer site for more information about the endpoint.
       *
       * @param {Object} options A JSON object with options that can be passed.
       * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
       * one is the error object (null if no error), and the second is the value if the request succeeded.
       * @return {Object} Null if a callback is provided, a `Promise` object otherwise
       */
      getMyCurrentPlayingTrack(
        options?: SpotifyApi.TrackRelinkingParameterObject
      ): AbortablePromise<SpotifyApi.CurrentlyPlayingResponse>;
      getMyCurrentPlayingTrack(
        options: SpotifyApi.TrackRelinkingParameterObject,
        callback: ResultsCallback<SpotifyApi.CurrentlyPlayingResponse>
      ): void;
      getMyCurrentPlayingTrack(
        callback: ResultsCallback<SpotifyApi.CurrentlyPlayingResponse>
      ): void;

      /**
       * Transfer playback to a new device and determine if it should start playing.
       * See [Transfer a User’s Playback](https://developer.spotify.com/web-api/transfer-a-users-playback/) on
       * the Spotify Developer site for more information about the endpoint.
       *
       * @param {Array<string>} deviceIds A JSON array containing the ID of the device on which playback should be started/transferred.
       * @param {Object} options A JSON object with options that can be passed.
       * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
       * one is the error object (null if no error), and the second is the value if the request succeeded.
       * @return {Object} Null if a callback is provided, a `Promise` object otherwise
       */
      transferMyPlayback(
        deviceIds: string[],
        options?: SpotifyApi.TransferPlaybackParameterObject
      ): AbortablePromise<void>;
      transferMyPlayback(
        deviceIds: string[],
        options?: SpotifyApi.TransferPlaybackParameterObject,
        callback?: VoidResultsCallback
      ): void;
      transferMyPlayback(
        deviceIds: string[],
        callback: VoidResultsCallback
      ): void;

      /**
       * Add an item to the end of the user’s current playback queue.
       * See [Add an Item to the User's Playback Queue](https://developer.spotify.com/documentation/web-api/reference/player/add-to-queue/) on
       * the Spotify Developer site for more information about the endpoint.
       *
       * @param {string} uri The uri of the item to add to the queue. Must be a track or an episode uri.
       * @param {Object} options A JSON object with options that can be passed.
       * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
       * one is the error object (null if no error), and the second is the value if the request succeeded.
       * @return {Object} Null if a callback is provided, a `Promise` object otherwise
       */
      queue(
        uri: string,
        options?: SpotifyApi.QueueParameterObject
      ): AbortablePromise<void>;
      queue(
        uri: string,
        options: SpotifyApi.QueueParameterObject,
        callback: VoidResultsCallback
      ): void;
      queue(uri: string, callback: VoidResultsCallback): void;

      /**
       * Start a new context or resume current playback on the user’s active device.
       * See [Start/Resume a User’s Playback](https://developer.spotify.com/web-api/start-a-users-playback/) on
       * the Spotify Developer site for more information about the endpoint.
       *
       * @param {Object} options A JSON object with options that can be passed.
       * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
       * one is the error object (null if no error), and the second is the value if the request succeeded.
       * @return {Object} Null if a callback is provided, a `Promise` object otherwise
       */
      play(options?: SpotifyApi.PlayParameterObject): AbortablePromise<void>;
      play(
        options: SpotifyApi.PlayParameterObject,
        callback: VoidResultsCallback
      ): void;
      play(callback: VoidResultsCallback): void;

      /**
       * Pause playback on the user’s account.
       * See [Pause a User’s Playback](https://developer.spotify.com/web-api/pause-a-users-playback/) on
       * the Spotify Developer site for more information about the endpoint.
       *
       * @param {Object} options A JSON object with options that can be passed.
       * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
       * one is the error object (null if no error), and the second is the value if the request succeeded.
       * @return {Object} Null if a callback is provided, a `Promise` object otherwise
       */
      pause(
        options?: SpotifyApi.DeviceSpecificParameterObject
      ): AbortablePromise<void>;
      pause(
        options: SpotifyApi.DeviceSpecificParameterObject,
        callback: VoidResultsCallback
      ): void;
      pause(callback: VoidResultsCallback): void;

      /**
       * Skips to next track in the user’s queue.
       * See [Skip User’s Playback To Next Track](https://developer.spotify.com/web-api/skip-users-playback-to-next-track/) on
       * the Spotify Developer site for more information about the endpoint.
       *
       * @param {Object} options A JSON object with options that can be passed.
       * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
       * one is the error object (null if no error), and the second is the value if the request succeeded.
       * @return {Object} Null if a callback is provided, a `Promise` object otherwise
       */
      skipToNext(
        options?: SpotifyApi.DeviceSpecificParameterObject
      ): AbortablePromise<void>;
      skipToNext(
        options: SpotifyApi.DeviceSpecificParameterObject,
        callback: VoidResultsCallback
      ): void;
      skipToNext(callback: VoidResultsCallback): void;

      /**
       * Skips to previous track in the user’s queue.
       * Note that this will ALWAYS skip to the previous track, regardless of the current track’s progress.
       * Returning to the start of the current track should be performed using `.seek()`
       * See [Skip User’s Playback To Previous Track](https://developer.spotify.com/web-api/skip-users-playback-to-next-track/) on
       * the Spotify Developer site for more information about the endpoint.
       *
       * @param {Object} options A JSON object with options that can be passed.
       * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
       * one is the error object (null if no error), and the second is the value if the request succeeded.
       * @return {Object} Null if a callback is provided, a `Promise` object otherwise
       */
      skipToPrevious(
        options?: SpotifyApi.DeviceSpecificParameterObject
      ): AbortablePromise<void>;
      skipToPrevious(
        options: SpotifyApi.DeviceSpecificParameterObject,
        callback: VoidResultsCallback
      ): void;
      skipToPrevious(callback: VoidResultsCallback): void;

      /**
       * Seeks to the given position in the user’s currently playing track.
       * See [Seek To Position In Currently Playing Track](https://developer.spotify.com/web-api/seek-to-position-in-currently-playing-track/) on
       * the Spotify Developer site for more information about the endpoint.
       *
       * @param {number} position_ms The position in milliseconds to seek to. Must be a positive number.
       * @param {Object} options A JSON object with options that can be passed.
       * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
       * one is the error object (null if no error), and the second is the value if the request succeeded.
       * @return {Object} Null if a callback is provided, a `Promise` object otherwise
       */
      seek(
        position: number,
        options?: SpotifyApi.DeviceSpecificParameterObject
      ): AbortablePromise<void>;
      seek(
        position: number,
        options: SpotifyApi.DeviceSpecificParameterObject,
        callback: VoidResultsCallback
      ): void;
      seek(position: number, callback: VoidResultsCallback): void;

      /**
       * Set the repeat mode for the user’s playback. Options are repeat-track, repeat-context, and off.
       * See [Set Repeat Mode On User’s Playback](https://developer.spotify.com/web-api/set-repeat-mode-on-users-playback/) on
       * the Spotify Developer site for more information about the endpoint.
       *
       * @param {String} state A string set to 'track', 'context' or 'off'.
       * @param {Object} options A JSON object with options that can be passed.
       * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
       * one is the error object (null if no error), and the second is the value if the request succeeded.
       * @return {Object} Null if a callback is provided, a `Promise` object otherwise
       */
      setRepeat(
        state: SpotifyApi.PlaybackRepeatState,
        options?: SpotifyApi.DeviceSpecificParameterObject
      ): AbortablePromise<void>;
      setRepeat(
        state: SpotifyApi.PlaybackRepeatState,
        options: SpotifyApi.DeviceSpecificParameterObject,
        callback: VoidResultsCallback
      ): void;
      setRepeat(
        state: SpotifyApi.PlaybackRepeatState,
        callback: VoidResultsCallback
      ): void;

      /**
       * Set the volume for the user’s current playback device.
       * See [Set Volume For User’s Playback](https://developer.spotify.com/web-api/set-volume-for-users-playback/) on
       * the Spotify Developer site for more information about the endpoint.
       *
       * @param {number} volume_percent The volume to set. Must be a value from 0 to 100 inclusive.
       * @param {Object} options A JSON object with options that can be passed.
       * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
       * one is the error object (null if no error), and the second is the value if the request succeeded.
       * @return {Object} Null if a callback is provided, a `Promise` object otherwise
       */
      setVolume(
        volumePercent: number,
        options?: SpotifyApi.DeviceSpecificParameterObject
      ): AbortablePromise<void>;
      setVolume(
        volumePercent: number,
        options: SpotifyApi.DeviceSpecificParameterObject,
        callback: VoidResultsCallback
      ): void;
      setVolume(volumePercent: number, callback: VoidResultsCallback): void;

      /**
       * Toggle shuffle on or off for user’s playback.
       * See [Toggle Shuffle For User’s Playback](https://developer.spotify.com/web-api/toggle-shuffle-for-users-playback/) on
       * the Spotify Developer site for more information about the endpoint.
       *
       * @param {bool} state Whether or not to shuffle user's playback.
       * @param {Object} options A JSON object with options that can be passed.
       * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
       * one is the error object (null if no error), and the second is the value if the request succeeded.
       * @return {Object} Null if a callback is provided, a `Promise` object otherwise
       */
      setShuffle(
        state: boolean,
        options?: SpotifyApi.DeviceSpecificParameterObject
      ): AbortablePromise<void>;
      setShuffle(
        state: boolean,
        options: SpotifyApi.DeviceSpecificParameterObject,
        callback: VoidResultsCallback
      ): void;
      setShuffle(state: boolean, callback: VoidResultsCallback): void;

      /**
       * Fetches multiple audiobooks from the Spotify catalog.
       * See [Get Several Audiobooks](https://developer.spotify.com/documentation/web-api/reference/get-multiple-audiobooks/) on
       * the Spotify Developer site for more information about the endpoint.
       *
       * @param {Array<string>} audiobookIds The ids of the audiobooks
       * @param {Object} options A JSON object with options that can be passed
       * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
       * one is the error object (null if no error), and the second is the value if the request succeeded.
       * @deprecated The endpoint this method wraps was removed for new apps in Spotify's February 2026 Web API update. See https://developer.spotify.com/documentation/web-api/tutorials/february-2026-migration-guide
       * @return {Object} Null if a callback is provided, a `Promise` object otherwise
       */
      getAudiobooks(
        audiobookIds: string[],
        callback: ResultsCallback<SpotifyApi.MultipleAudiobooksResponse>
      ): void;

      getAudiobooks(
        audiobookIds: string[],
        options?: Object
      ): AbortablePromise<SpotifyApi.MultipleAudiobooksResponse>;

      getAudiobooks(
        audiobookIds: string[],
        options?: Object,
        callback?: ResultsCallback<SpotifyApi.MultipleAudiobooksResponse>
      ): void;

      /**
       * Fetches an audiobook from the Spotify catalog.
       * See [Get an Audiobook](https://developer.spotify.com/documentation/web-api/reference/get-an-audiobook/) on
       * the Spotify Developer site for more information about the endpoint.
       *
       * @param {string} audiobookId The id of the audiobook
       * @param {Object} options A JSON object with options that can be passed
       * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
       * one is the error object (null if no error), and the second is the value if the request succeeded.
       * @return {Object} Null if a callback is provided, a `Promise` object otherwise
       */
      getAudiobook(
        audiobookId: string,
        callback: ResultsCallback<SpotifyApi.SingleAudiobookResponse>
      ): void;

      getAudiobook(
        audiobookId: string,
        options?: Object
      ): AbortablePromise<SpotifyApi.SingleAudiobookResponse>;

      getAudiobook(
        audiobookId: string,
        options?: Object,
        callback?: ResultsCallback<SpotifyApi.SingleAudiobookResponse>
      ): void;

      /**
       * Fetches the chapters of an audiobook from the Spotify catalog.
       * See [Get Audiobook Chapters](https://developer.spotify.com/documentation/web-api/reference/get-audiobook-chapters/) on
       * the Spotify Developer site for more information about the endpoint.
       *
       * @param {string} audiobookId The id of the audiobook
       * @param {Object} options A JSON object with options that can be passed
       * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
       * one is the error object (null if no error), and the second is the value if the request succeeded.
       * @return {Object} Null if a callback is provided, a `Promise` object otherwise
       */
      getAudiobookChapters(
        audiobookId: string,
        callback: ResultsCallback<SpotifyApi.AudiobookChaptersResponse>
      ): void;

      getAudiobookChapters(
        audiobookId: string,
        options?: Object
      ): AbortablePromise<SpotifyApi.AudiobookChaptersResponse>;

      getAudiobookChapters(
        audiobookId: string,
        options?: Object,
        callback?: ResultsCallback<SpotifyApi.AudiobookChaptersResponse>
      ): void;

      /**
       * Fetches a chapter from the Spotify catalog.
       * See [Get a Chapter](https://developer.spotify.com/documentation/web-api/reference/get-a-chapter/) on
       * the Spotify Developer site for more information about the endpoint.
       *
       * @param {string} chapterId The id of the chapter
       * @param {Object} options A JSON object with options that can be passed
       * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
       * one is the error object (null if no error), and the second is the value if the request succeeded.
       * @return {Object} Null if a callback is provided, a `Promise` object otherwise
       */
      getChapter(
        chapterId: string,
        callback: ResultsCallback<SpotifyApi.SingleChapterResponse>
      ): void;

      getChapter(
        chapterId: string,
        options?: Object
      ): AbortablePromise<SpotifyApi.SingleChapterResponse>;

      getChapter(
        chapterId: string,
        options?: Object,
        callback?: ResultsCallback<SpotifyApi.SingleChapterResponse>
      ): void;

      /**
       * Fetches multiple chapters from the Spotify catalog.
       * See [Get Several Chapters](https://developer.spotify.com/documentation/web-api/reference/get-multiple-chapters/) on
       * the Spotify Developer site for more information about the endpoint.
       *
       * @param {Array<string>} chapterIds The ids of the chapters
       * @param {Object} options A JSON object with options that can be passed
       * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
       * one is the error object (null if no error), and the second is the value if the request succeeded.
       * @deprecated The endpoint this method wraps was removed for new apps in Spotify's February 2026 Web API update. See https://developer.spotify.com/documentation/web-api/tutorials/february-2026-migration-guide
       * @return {Object} Null if a callback is provided, a `Promise` object otherwise
       */
      getChapters(
        chapterIds: string[],
        callback: ResultsCallback<SpotifyApi.MultipleChaptersResponse>
      ): void;

      getChapters(
        chapterIds: string[],
        options?: Object
      ): AbortablePromise<SpotifyApi.MultipleChaptersResponse>;

      getChapters(
        chapterIds: string[],
        options?: Object,
        callback?: ResultsCallback<SpotifyApi.MultipleChaptersResponse>
      ): void;

      /**
       * Fetches current user's saved audiobooks.
       * See [Get User's Saved Audiobooks](https://developer.spotify.com/documentation/web-api/reference/get-users-saved-audiobooks/) on
       * the Spotify Developer site for more information about the endpoint.
       *
       * @param {Object} options A JSON object with options that can be passed
       * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
       * one is the error object (null if no error), and the second is the value if the request succeeded.
       * @return {Object} Null if a callback is provided, a `Promise` object otherwise
       */
      getMySavedAudiobooks(
        callback: ResultsCallback<SpotifyApi.ListOfUsersSavedAudiobooksResponse>
      ): void;

      getMySavedAudiobooks(
        options?: Object
      ): AbortablePromise<SpotifyApi.ListOfUsersSavedAudiobooksResponse>;

      getMySavedAudiobooks(
        options?: Object,
        callback?: ResultsCallback<SpotifyApi.ListOfUsersSavedAudiobooksResponse>
      ): void;

      /**
       * Fetches current user's saved episodes.
       * See [Get User's Saved Episodes](https://developer.spotify.com/documentation/web-api/reference/get-users-saved-episodes/) on
       * the Spotify Developer site for more information about the endpoint.
       *
       * @param {Object} options A JSON object with options that can be passed
       * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
       * one is the error object (null if no error), and the second is the value if the request succeeded.
       * @return {Object} Null if a callback is provided, a `Promise` object otherwise
       */
      getMySavedEpisodes(
        callback: ResultsCallback<SpotifyApi.ListOfUsersSavedEpisodesResponse>
      ): void;

      getMySavedEpisodes(
        options?: Object
      ): AbortablePromise<SpotifyApi.ListOfUsersSavedEpisodesResponse>;

      getMySavedEpisodes(
        options?: Object,
        callback?: ResultsCallback<SpotifyApi.ListOfUsersSavedEpisodesResponse>
      ): void;

      /**
       * Saves a list of items to the current user's library.
       * See [Save Items to Library](https://developer.spotify.com/documentation/web-api/reference/save-library-items/) on
       * the Spotify Developer site for more information about the endpoint.
       *
       * @param {Array<string>} uris The Spotify URIs of the items to save
       * @param {Object} options A JSON object with options that can be passed
       * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
       * one is the error object (null if no error), and the second is the value if the request succeeded.
       * @return {Object} Null if a callback is provided, a `Promise` object otherwise
       */
      saveItemsToMyLibrary(
        uris: string[],
        callback: ResultsCallback<SpotifyApi.VoidResponse>
      ): void;

      saveItemsToMyLibrary(
        uris: string[],
        options?: Object
      ): AbortablePromise<SpotifyApi.VoidResponse>;

      saveItemsToMyLibrary(
        uris: string[],
        options?: Object,
        callback?: ResultsCallback<SpotifyApi.VoidResponse>
      ): void;

      /**
       * Removes a list of items from the current user's library.
       * See [Remove Items from Library](https://developer.spotify.com/documentation/web-api/reference/remove-library-items/) on
       * the Spotify Developer site for more information about the endpoint.
       *
       * @param {Array<string>} uris The Spotify URIs of the items to remove
       * @param {Object} options A JSON object with options that can be passed
       * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
       * one is the error object (null if no error), and the second is the value if the request succeeded.
       * @return {Object} Null if a callback is provided, a `Promise` object otherwise
       */
      removeItemsFromMyLibrary(
        uris: string[],
        callback: ResultsCallback<SpotifyApi.VoidResponse>
      ): void;

      removeItemsFromMyLibrary(
        uris: string[],
        options?: Object
      ): AbortablePromise<SpotifyApi.VoidResponse>;

      removeItemsFromMyLibrary(
        uris: string[],
        options?: Object,
        callback?: ResultsCallback<SpotifyApi.VoidResponse>
      ): void;

      /**
       * Checks whether one or more items are saved in the current user's library.
       * See [Check User's Saved Items](https://developer.spotify.com/documentation/web-api/reference/check-library-contains/) on
       * the Spotify Developer site for more information about the endpoint.
       *
       * @param {Array<string>} uris The Spotify URIs of the items to check
       * @param {Object} options A JSON object with options that can be passed
       * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
       * one is the error object (null if no error), and the second is the value if the request succeeded.
       * @return {Object} Null if a callback is provided, a `Promise` object otherwise
       */
      containsMySavedItems(
        uris: string[],
        callback: ResultsCallback<SpotifyApi.CheckUsersSavedItemsResponse>
      ): void;

      containsMySavedItems(
        uris: string[],
        options?: Object
      ): AbortablePromise<SpotifyApi.CheckUsersSavedItemsResponse>;

      containsMySavedItems(
        uris: string[],
        options?: Object,
        callback?: ResultsCallback<SpotifyApi.CheckUsersSavedItemsResponse>
      ): void;

      /**
       * Gets the items (tracks and episodes) of a playlist.
       * See [Get Playlist Items](https://developer.spotify.com/documentation/web-api/reference/get-playlists-items/) on
       * the Spotify Developer site for more information about the endpoint.
       *
       * @param {string} playlistId The id of the playlist
       * @param {Object} options A JSON object with options that can be passed
       * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
       * one is the error object (null if no error), and the second is the value if the request succeeded.
       * @return {Object} Null if a callback is provided, a `Promise` object otherwise
       */
      getPlaylistItems(
        playlistId: string,
        callback: ResultsCallback<SpotifyApi.PlaylistItemsResponse>
      ): void;

      getPlaylistItems(
        playlistId: string,
        options?: Object
      ): AbortablePromise<SpotifyApi.PlaylistItemsResponse>;

      getPlaylistItems(
        playlistId: string,
        options?: Object,
        callback?: ResultsCallback<SpotifyApi.PlaylistItemsResponse>
      ): void;

      /**
       * Adds items (tracks and/or episodes) to a playlist.
       * See [Add Items to Playlist](https://developer.spotify.com/documentation/web-api/reference/add-items-to-playlist/) on
       * the Spotify Developer site for more information about the endpoint.
       *
       * @param {string} playlistId The id of the playlist
       * @param {Array<string>} uris An array of Spotify URIs of the tracks or episodes to add
       * @param {Object} options A JSON object with optional parameters (position, fields)
       * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
       * one is the error object (null if no error), and the second is the value if the request succeeded.
       * @return {Object} Null if a callback is provided, a `Promise` object otherwise
       */
      addItemsToPlaylist(
        playlistId: string,
        uris: string[],
        callback: ResultsCallback<SpotifyApi.PlaylistSnapshotResponse>
      ): void;

      addItemsToPlaylist(
        playlistId: string,
        uris: string[],
        options?: Object
      ): AbortablePromise<SpotifyApi.PlaylistSnapshotResponse>;

      addItemsToPlaylist(
        playlistId: string,
        uris: string[],
        options?: Object,
        callback?: ResultsCallback<SpotifyApi.PlaylistSnapshotResponse>
      ): void;

      /**
       * Replaces all the items of a playlist.
       * See [Reorder or Replace Playlist Items](https://developer.spotify.com/documentation/web-api/reference/reorder-or-replace-playlists-items/) on
       * the Spotify Developer site for more information about the endpoint.
       *
       * @param {string} playlistId The id of the playlist
       * @param {Array<string>} uris An array of Spotify URIs of the tracks or episodes that should replace the existing items
       * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
       * one is the error object (null if no error), and the second is the value if the request succeeded.
       * @return {Object} Null if a callback is provided, a `Promise` object otherwise
       */
      replaceItemsInPlaylist(
        playlistId: string,
        uris: string[],
        callback: ResultsCallback<SpotifyApi.PlaylistSnapshotResponse>
      ): void;

      replaceItemsInPlaylist(
        playlistId: string,
        uris: string[]
      ): AbortablePromise<SpotifyApi.PlaylistSnapshotResponse>;

      /**
       * Reorders items in a playlist.
       * See [Reorder or Replace Playlist Items](https://developer.spotify.com/documentation/web-api/reference/reorder-or-replace-playlists-items/) on
       * the Spotify Developer site for more information about the endpoint.
       *
       * @param {string} playlistId The id of the playlist
       * @param {number} rangeStart The position of the first item to be reordered
       * @param {number} insertBefore The position where the items should be inserted
       * @param {Object} options An object with optional parameters (range_length, snapshot_id)
       * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
       * one is the error object (null if no error), and the second is the value if the request succeeded.
       * @return {Object} Null if a callback is provided, a `Promise` object otherwise
       */
      reorderItemsInPlaylist(
        playlistId: string,
        rangeStart: number,
        insertBefore: number,
        callback: ResultsCallback<SpotifyApi.PlaylistSnapshotResponse>
      ): void;

      reorderItemsInPlaylist(
        playlistId: string,
        rangeStart: number,
        insertBefore: number,
        options?: Object
      ): AbortablePromise<SpotifyApi.PlaylistSnapshotResponse>;

      reorderItemsInPlaylist(
        playlistId: string,
        rangeStart: number,
        insertBefore: number,
        options?: Object,
        callback?: ResultsCallback<SpotifyApi.PlaylistSnapshotResponse>
      ): void;

      /**
       * Removes items (tracks and/or episodes) from a playlist.
       * See [Remove Playlist Items](https://developer.spotify.com/documentation/web-api/reference/remove-playlist-items/) on
       * the Spotify Developer site for more information about the endpoint.
       *
       * @param {string} playlistId The id of the playlist
       * @param {Array<string>} uris An array of Spotify URIs of the tracks or episodes to remove
       * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
       * one is the error object (null if no error), and the second is the value if the request succeeded.
       * @return {Object} Null if a callback is provided, a `Promise` object otherwise
       */
      removeItemsFromPlaylist(
        playlistId: string,
        uris: string[],
        callback: ResultsCallback<SpotifyApi.PlaylistSnapshotResponse>
      ): void;

      removeItemsFromPlaylist(
        playlistId: string,
        uris: string[]
      ): AbortablePromise<SpotifyApi.PlaylistSnapshotResponse>;

      /**
       * Removes items (tracks and/or episodes) from a playlist, specifying a snapshot id.
       * See [Remove Playlist Items](https://developer.spotify.com/documentation/web-api/reference/remove-playlist-items/) on
       * the Spotify Developer site for more information about the endpoint.
       *
       * @param {string} playlistId The id of the playlist
       * @param {Array<string>} uris An array of Spotify URIs of the tracks or episodes to remove
       * @param {string} snapshotId The playlist's snapshot ID against which you want to make the changes
       * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
       * one is the error object (null if no error), and the second is the value if the request succeeded.
       * @return {Object} Null if a callback is provided, a `Promise` object otherwise
       */
      removeItemsFromPlaylistWithSnapshotId(
        playlistId: string,
        uris: string[],
        snapshotId: string,
        callback: ResultsCallback<SpotifyApi.PlaylistSnapshotResponse>
      ): void;

      removeItemsFromPlaylistWithSnapshotId(
        playlistId: string,
        uris: string[],
        snapshotId: string
      ): AbortablePromise<SpotifyApi.PlaylistSnapshotResponse>;

      /**
       * Gets the user's playing queue.
       * See [Get the User's Queue](https://developer.spotify.com/documentation/web-api/reference/get-queue/) on
       * the Spotify Developer site for more information about the endpoint.
       *
       * @param {Object} options A JSON object with options that can be passed
       * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
       * one is the error object (null if no error), and the second is the value if the request succeeded.
       * @return {Object} Null if a callback is provided, a `Promise` object otherwise
       */
      getMyCurrentQueue(
        callback: ResultsCallback<SpotifyApi.UsersQueueResponse>
      ): void;

      getMyCurrentQueue(
        options?: Object
      ): AbortablePromise<SpotifyApi.UsersQueueResponse>;

      getMyCurrentQueue(
        options?: Object,
        callback?: ResultsCallback<SpotifyApi.UsersQueueResponse>
      ): void;

      /**
       * Search for audiobooks.
       * See [Search for an Item](https://developer.spotify.com/documentation/web-api/search/) on
       * the Spotify Developer site for more information about the endpoint.
       *
       * @param {string} query The search query
       * @param {Object} options A JSON object with options that can be passed
       * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
       * one is the error object (null if no error), and the second is the value if the request succeeded.
       * @return {Object} Null if a callback is provided, a `Promise` object otherwise
       */
      searchAudiobooks(
        query: string,
        callback: ResultsCallback<SpotifyApi.AudiobookSearchResponse>
      ): void;

      searchAudiobooks(
        query: string,
        options?: SpotifyApi.SearchForItemParameterObject
      ): AbortablePromise<SpotifyApi.AudiobookSearchResponse>;

      searchAudiobooks(
        query: string,
        options?: SpotifyApi.SearchForItemParameterObject,
        callback?: ResultsCallback<SpotifyApi.AudiobookSearchResponse>
      ): void;

      /**
       * Gets the access token in use.
       *
       * @return {string} accessToken The access token
       */
      getAccessToken(): string | null;

      /**
       * Sets the access token to be used.
       * See [the Authorization Guide](https://developer.spotify.com/web-api/authorization-guide/) on
       * the Spotify Developer site for more information about obtaining an access token.
       *
       * @param {string} accessToken The access token
       * @return {void}
       */
      setAccessToken(accessToken: string | null): void;

      /**
       * Sets an implementation of Promises/A+ to be used. E.g. Q, when.
       * See [Conformant Implementations](https://github.com/promises-aplus/promises-spec/blob/master/implementations.md)
       * for a list of some available options
       *
       * @param {Object} PromiseImplementation A Promises/A+ valid implementation
       * @throws {Error} If the implementation being set doesn't conform with Promises/A+
       * @return {void}
       * @deprecated since v2.0.0 - the library always uses the native Promise implementation; this is a no-op.
       */
      setPromiseImplementation(promiseImplementation: Object): void;
    }
  }
  var SpotifyWebApi: SpotifyWebApi.SpotifyWebApiJsStatic;
}

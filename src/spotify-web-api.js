'use strict';

/**
 * Error thrown when a request to the Spotify Web API fails.
 * Carries the HTTP status code and the parsed error body, if any.
 */
class WebApiError extends Error {
  constructor(status, body) {
    super(
      (body && body.error && body.error.message) ||
        'Request failed with status code ' + status
    );
    this.name = 'WebApiError';
    this.status = status;
    this.body = body;
  }
}

const _extend = (target, ...objects) => {
  const result = target || {};
  objects.forEach((object) => {
    for (const j in object) {
      if (Object.prototype.hasOwnProperty.call(object, j)) {
        result[j] = object[j];
      }
    }
  });
  return result;
};

const _buildUrl = (url, parameters) => {
  const qs = Object.keys(parameters || {})
    .map((key) => {
      const encodedValue = encodeURIComponent(parameters[key]);
      // Spotify's search treats a literal '+' in the `q` parameter as the
      // AND operator between filters, but a %2B-encoded plus as a literal
      // plus character (see #209). Restore the raw '+' for `q` only, so
      // every other parameter stays standards-compliant.
      const value =
        key === 'q' ? encodedValue.replace(/%2B/g, '+') : encodedValue;
      return encodeURIComponent(key) + '=' + value;
    })
    .join('&');
  if (qs.length > 0) {
    return url + '?' + qs;
  }
  return url;
};

/**
 * Class representing the API
 */
class SpotifyWebApi {
  /**
   * The error class used for failed requests, exposed for
   * `instanceof SpotifyWebApi.WebApiError` checks.
   */
  static WebApiError = WebApiError;

  /**
   * Creates an instance of the wrapper
   * @constructor
   */
  constructor() {
    this._baseUri = 'https://api.spotify.com/v1';
    this._accessToken = null;
  }

  /**
   * Performs a request using fetch, resolving with the parsed response body
   * or rejecting with a WebApiError that carries `status` and `body`.
   * @param {Object} requestData The request description (url, type, params,
   * postData, contentType)
   * @param {function(Object,Object)} callback An optional callback that
   * receives 2 parameters: the error (null if none) and the response value.
   * @return {Object} Null if a callback is provided, a `Promise` (with an
   * additional `abort()` method) otherwise
   */
  _performRequest(requestData, callback) {
    const type = requestData.type || 'GET';
    const controller = new AbortController();

    const perform = () => {
      const headers = {};
      if (this._accessToken) {
        headers.Authorization = 'Bearer ' + this._accessToken;
      }
      let body = null;
      if (type !== 'GET' && requestData.postData) {
        if (requestData.contentType) {
          headers['Content-Type'] = requestData.contentType;
          body = requestData.postData;
        } else {
          // Match v1's behaviour: JSON bodies are sent with the
          // application/json content type.
          headers['Content-Type'] = 'application/json';
          body = JSON.stringify(requestData.postData);
        }
      }
      return fetch(_buildUrl(requestData.url, requestData.params), {
        method: type,
        headers: headers,
        body: body,
        signal: controller.signal
      }).then(async (response) => {
        const text = await response.text();
        let data = '';
        if (text) {
          try {
            data = JSON.parse(text);
          } catch {
            // Response is not JSON; return the raw text.
            data = text;
          }
        }
        if (response.status >= 200 && response.status < 300) {
          return data;
        }
        throw new WebApiError(
          response.status,
          typeof data === 'object' ? data : null
        );
      });
    };

    if (callback) {
      // Two separate handlers so that an exception thrown inside the
      // user's success callback is not routed back into it as an error.
      perform().then(
        (data) => callback(null, data),
        (error) => callback(error, null)
      );
      return null;
    }
    const promise = perform();
    promise.abort = () => controller.abort();
    return promise;
  }

  /**
   * Processes the parameters and performs the request.
   * @param {Object} requestData The request description
   * @param {Object|function} options Options object or the callback
   * @param {function} callback The callback, if not passed as `options`
   * @param {boolean} optionsAlwaysExtendParams Whether options should always
   * extend the URL params instead of the POST data
   * @return {Object} Null if a callback is provided, a `Promise` otherwise
   */
  _checkParamsAndPerformRequest(
    requestData,
    options,
    callback,
    optionsAlwaysExtendParams
  ) {
    let opt = {};
    let cb = null;

    if (typeof options === 'object') {
      opt = options;
      cb = callback;
    } else if (typeof options === 'function') {
      cb = options;
    }

    // options extend postData, if any. Otherwise they extend parameters sent in the url
    const type = requestData.type || 'GET';
    if (type !== 'GET' && requestData.postData && !optionsAlwaysExtendParams) {
      requestData.postData = _extend(requestData.postData, opt);
    } else {
      requestData.params = _extend(requestData.params, opt);
    }
    return this._performRequest(requestData, cb);
  }

  /**
   * Fetches a resource through a generic GET request.
   *
   * @param {string} url The URL to be fetched
   * @param {function(Object,Object)} callback An optional callback
   * @return {Object} Null if a callback is provided, a `Promise` object otherwise
   */
  getGeneric(url, callback) {
    let requestData = {
      url: url
    };
    return this._checkParamsAndPerformRequest(requestData, callback);
  }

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
  getMe(options, callback) {
    let requestData = {
      url: this._baseUri + '/me'
    };
    return this._checkParamsAndPerformRequest(requestData, options, callback);
  }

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
  getMySavedTracks(options, callback) {
    let requestData = {
      url: this._baseUri + '/me/tracks'
    };
    return this._checkParamsAndPerformRequest(requestData, options, callback);
  }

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
   * @deprecated The per-type save endpoint was removed for new apps in Spotify's February 2026 Web API update. Use saveItemsToMyLibrary instead. See https://developer.spotify.com/documentation/web-api/tutorials/february-2026-migration-guide
   * @return {Object} Null if a callback is provided, a `Promise` object otherwise
   */
  addToMySavedTracks(trackIds, options, callback) {
    let requestData = {
      url: this._baseUri + '/me/tracks',
      type: 'PUT',
      postData: {
        ids: trackIds
      }
    };
    return this._checkParamsAndPerformRequest(requestData, options, callback);
  }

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
   * @deprecated The per-type remove endpoint was removed for new apps in Spotify's February 2026 Web API update. Use removeItemsFromMyLibrary instead. See https://developer.spotify.com/documentation/web-api/tutorials/february-2026-migration-guide
   * @return {Object} Null if a callback is provided, a `Promise` object otherwise
   */
  removeFromMySavedTracks(trackIds, options, callback) {
    let requestData = {
      url: this._baseUri + '/me/tracks',
      type: 'DELETE',
      postData: {
        ids: trackIds
      }
    };
    return this._checkParamsAndPerformRequest(requestData, options, callback);
  }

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
   * @deprecated The per-type contains endpoint was removed for new apps in Spotify's February 2026 Web API update. Use containsMySavedItems instead. See https://developer.spotify.com/documentation/web-api/tutorials/february-2026-migration-guide
   * @return {Object} Null if a callback is provided, a `Promise` object otherwise
   */
  containsMySavedTracks(trackIds, options, callback) {
    let requestData = {
      url: this._baseUri + '/me/tracks/contains',
      params: { ids: trackIds.join(',') }
    };
    return this._checkParamsAndPerformRequest(requestData, options, callback);
  }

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
  getMySavedAlbums(options, callback) {
    let requestData = {
      url: this._baseUri + '/me/albums'
    };
    return this._checkParamsAndPerformRequest(requestData, options, callback);
  }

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
   * @deprecated The per-type save endpoint was removed for new apps in Spotify's February 2026 Web API update. Use saveItemsToMyLibrary instead. See https://developer.spotify.com/documentation/web-api/tutorials/february-2026-migration-guide
   * @return {Object} Null if a callback is provided, a `Promise` object otherwise
   */
  addToMySavedAlbums(albumIds, options, callback) {
    let requestData = {
      url: this._baseUri + '/me/albums',
      type: 'PUT',
      postData: {
        ids: albumIds
      }
    };
    return this._checkParamsAndPerformRequest(requestData, options, callback);
  }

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
   * @deprecated The per-type remove endpoint was removed for new apps in Spotify's February 2026 Web API update. Use removeItemsFromMyLibrary instead. See https://developer.spotify.com/documentation/web-api/tutorials/february-2026-migration-guide
   * @return {Object} Null if a callback is provided, a `Promise` object otherwise
   */
  removeFromMySavedAlbums(albumIds, options, callback) {
    let requestData = {
      url: this._baseUri + '/me/albums',
      type: 'DELETE',
      postData: {
        ids: albumIds
      }
    };
    return this._checkParamsAndPerformRequest(requestData, options, callback);
  }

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
   * @deprecated The per-type contains endpoint was removed for new apps in Spotify's February 2026 Web API update. Use containsMySavedItems instead. See https://developer.spotify.com/documentation/web-api/tutorials/february-2026-migration-guide
   * @return {Object} Null if a callback is provided, a `Promise` object otherwise
   */
  containsMySavedAlbums(albumIds, options, callback) {
    let requestData = {
      url: this._baseUri + '/me/albums/contains',
      params: { ids: albumIds.join(',') }
    };
    return this._checkParamsAndPerformRequest(requestData, options, callback);
  }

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
  getMyTopArtists(options, callback) {
    let requestData = {
      url: this._baseUri + '/me/top/artists'
    };
    return this._checkParamsAndPerformRequest(requestData, options, callback);
  }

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
  getMyTopTracks(options, callback) {
    let requestData = {
      url: this._baseUri + '/me/top/tracks'
    };
    return this._checkParamsAndPerformRequest(requestData, options, callback);
  }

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
  getMyRecentlyPlayedTracks(options, callback) {
    let requestData = {
      url: this._baseUri + '/me/player/recently-played'
    };
    return this._checkParamsAndPerformRequest(requestData, options, callback);
  }

  /**
   * Adds the current user as a follower of one or more other Spotify users.
   * See [Follow Artists or Users](https://developer.spotify.com/web-api/follow-artists-users/) on
   * the Spotify Developer site for more information about the endpoint.
   *
   * @param {Array<string>} userIds The ids of the users. If you know their Spotify URI it is easy
   * to find their user id (e.g. spotify:user:<here_is_the_user_id>)
   * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
   * one is the error object (null if no error), and the second is an empty value if the request succeeded.
   * @deprecated The follow endpoint was removed for new apps in Spotify's February 2026 Web API update. Use saveItemsToMyLibrary with user URIs instead. See https://developer.spotify.com/documentation/web-api/tutorials/february-2026-migration-guide
   * @return {Object} Null if a callback is provided, a `Promise` object otherwise
   */
  followUsers(userIds, callback) {
    let requestData = {
      url: this._baseUri + '/me/following/',
      type: 'PUT',
      params: {
        ids: userIds.join(','),
        type: 'user'
      }
    };
    return this._checkParamsAndPerformRequest(requestData, callback);
  }

  /**
   * Adds the current user as a follower of one or more artists.
   * See [Follow Artists or Users](https://developer.spotify.com/web-api/follow-artists-users/) on
   * the Spotify Developer site for more information about the endpoint.
   *
   * @param {Array<string>} artistIds The ids of the artists. If you know their Spotify URI it is easy
   * to find their artist id (e.g. spotify:artist:<here_is_the_artist_id>)
   * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
   * one is the error object (null if no error), and the second is an empty value if the request succeeded.
   * @deprecated The follow endpoint was removed for new apps in Spotify's February 2026 Web API update. Use saveItemsToMyLibrary with artist URIs instead. See https://developer.spotify.com/documentation/web-api/tutorials/february-2026-migration-guide
   * @return {Object} Null if a callback is provided, a `Promise` object otherwise
   */
  followArtists(artistIds, callback) {
    let requestData = {
      url: this._baseUri + '/me/following/',
      type: 'PUT',
      params: {
        ids: artistIds.join(','),
        type: 'artist'
      }
    };
    return this._checkParamsAndPerformRequest(requestData, callback);
  }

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
   * @deprecated The follow endpoint was removed for new apps in Spotify's February 2026 Web API update. Use saveItemsToMyLibrary with playlist URIs instead. See https://developer.spotify.com/documentation/web-api/tutorials/february-2026-migration-guide
   * @return {Object} Null if a callback is provided, a `Promise` object otherwise
   */
  followPlaylist(playlistId, options, callback) {
    let requestData = {
      url: this._baseUri + '/playlists/' + playlistId + '/followers',
      type: 'PUT',
      postData: {}
    };

    return this._checkParamsAndPerformRequest(requestData, options, callback);
  }

  /**
   * Removes the current user as a follower of one or more other Spotify users.
   * See [Unfollow Artists or Users](https://developer.spotify.com/web-api/unfollow-artists-users/) on
   * the Spotify Developer site for more information about the endpoint.
   *
   * @param {Array<string>} userIds The ids of the users. If you know their Spotify URI it is easy
   * to find their user id (e.g. spotify:user:<here_is_the_user_id>)
   * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
   * one is the error object (null if no error), and the second is an empty value if the request succeeded.
   * @deprecated The unfollow endpoint was removed for new apps in Spotify's February 2026 Web API update. Use removeItemsFromMyLibrary with user URIs instead. See https://developer.spotify.com/documentation/web-api/tutorials/february-2026-migration-guide
   * @return {Object} Null if a callback is provided, a `Promise` object otherwise
   */
  unfollowUsers(userIds, callback) {
    let requestData = {
      url: this._baseUri + '/me/following/',
      type: 'DELETE',
      params: {
        ids: userIds.join(','),
        type: 'user'
      }
    };
    return this._checkParamsAndPerformRequest(requestData, callback);
  }

  /**
   * Removes the current user as a follower of one or more artists.
   * See [Unfollow Artists or Users](https://developer.spotify.com/web-api/unfollow-artists-users/) on
   * the Spotify Developer site for more information about the endpoint.
   *
   * @param {Array<string>} artistIds The ids of the artists. If you know their Spotify URI it is easy
   * to find their artist id (e.g. spotify:artist:<here_is_the_artist_id>)
   * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
   * one is the error object (null if no error), and the second is an empty value if the request succeeded.
   * @deprecated The unfollow endpoint was removed for new apps in Spotify's February 2026 Web API update. Use removeItemsFromMyLibrary with artist URIs instead. See https://developer.spotify.com/documentation/web-api/tutorials/february-2026-migration-guide
   * @return {Object} Null if a callback is provided, a `Promise` object otherwise
   */
  unfollowArtists(artistIds, callback) {
    let requestData = {
      url: this._baseUri + '/me/following/',
      type: 'DELETE',
      params: {
        ids: artistIds.join(','),
        type: 'artist'
      }
    };
    return this._checkParamsAndPerformRequest(requestData, callback);
  }

  /**
   * Remove the current user as a follower of one playlist.
   * See [Unfollow a Playlist](https://developer.spotify.com/web-api/unfollow-playlist/) on
   * the Spotify Developer site for more information about the endpoint.
   *
   * @param {string} playlistId The id of the playlist. If you know the Spotify URI it is easy
   * to find the playlist id (e.g. spotify:user:xxxx:playlist:<here_is_the_playlist_id>)
   * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
   * one is the error object (null if no error), and the second is an empty value if the request succeeded.
   * @deprecated The unfollow endpoint was removed for new apps in Spotify's February 2026 Web API update. Use removeItemsFromMyLibrary with playlist URIs instead. See https://developer.spotify.com/documentation/web-api/tutorials/february-2026-migration-guide
   * @return {Object} Null if a callback is provided, a `Promise` object otherwise
   */
  unfollowPlaylist(playlistId, callback) {
    let requestData = {
      url: this._baseUri + '/playlists/' + playlistId + '/followers',
      type: 'DELETE'
    };
    return this._checkParamsAndPerformRequest(requestData, callback);
  }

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
   * @deprecated The endpoint was removed for new apps in Spotify's February 2026 Web API update. Use containsMySavedItems with user URIs instead. See https://developer.spotify.com/documentation/web-api/tutorials/february-2026-migration-guide
   * @return {Object} Null if a callback is provided, a `Promise` object otherwise
   */
  isFollowingUsers(userIds, callback) {
    let requestData = {
      url: this._baseUri + '/me/following/contains',
      type: 'GET',
      params: {
        ids: userIds.join(','),
        type: 'user'
      }
    };
    return this._checkParamsAndPerformRequest(requestData, callback);
  }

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
   * @deprecated The endpoint was removed for new apps in Spotify's February 2026 Web API update. Use containsMySavedItems with artist URIs instead. See https://developer.spotify.com/documentation/web-api/tutorials/february-2026-migration-guide
   * @return {Object} Null if a callback is provided, a `Promise` object otherwise
   */
  isFollowingArtists(artistIds, callback) {
    let requestData = {
      url: this._baseUri + '/me/following/contains',
      type: 'GET',
      params: {
        ids: artistIds.join(','),
        type: 'artist'
      }
    };
    return this._checkParamsAndPerformRequest(requestData, callback);
  }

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
   * @deprecated The endpoint was removed for new apps in Spotify's February 2026 Web API update. Use containsMySavedItems with playlist URIs instead. See https://developer.spotify.com/documentation/web-api/tutorials/february-2026-migration-guide
   * @return {Object} Null if a callback is provided, a `Promise` object otherwise
   */
  areFollowingPlaylist(playlistId, userIds, callback) {
    let requestData = {
      url: this._baseUri + '/playlists/' + playlistId + '/followers/contains',
      type: 'GET',
      params: {
        ids: userIds.join(',')
      }
    };
    return this._checkParamsAndPerformRequest(requestData, callback);
  }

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
  getFollowedArtists(options, callback) {
    let requestData = {
      url: this._baseUri + '/me/following',
      type: 'GET',
      params: {
        type: 'artist'
      }
    };
    return this._checkParamsAndPerformRequest(requestData, options, callback);
  }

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
   * @deprecated The endpoint was removed for new apps in Spotify's February 2026 Web API update. Use getMe instead. See https://developer.spotify.com/documentation/web-api/tutorials/february-2026-migration-guide
   * @return {Object} Null if a callback is provided, a `Promise` object otherwise
   */
  getUser(userId, options, callback) {
    let requestData = {
      url: this._baseUri + '/users/' + encodeURIComponent(userId)
    };
    return this._checkParamsAndPerformRequest(requestData, options, callback);
  }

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
   * @deprecated The /users/{user_id}/playlists route was removed for new apps in Spotify's February 2026 Web API update. Call without a userId to use the still-available /me/playlists endpoint. See https://developer.spotify.com/documentation/web-api/tutorials/february-2026-migration-guide
   * @return {Object} Null if a callback is provided, a `Promise` object otherwise
   */
  getUserPlaylists(userId, options, callback) {
    let requestData;
    if (typeof userId === 'string') {
      requestData = {
        url:
          this._baseUri + '/users/' + encodeURIComponent(userId) + '/playlists'
      };
    } else {
      requestData = {
        url: this._baseUri + '/me/playlists'
      };
      callback = options;
      options = userId;
    }
    return this._checkParamsAndPerformRequest(requestData, options, callback);
  }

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
  getPlaylist(playlistId, options, callback) {
    let requestData = {
      url: this._baseUri + '/playlists/' + playlistId
    };
    return this._checkParamsAndPerformRequest(requestData, options, callback);
  }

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
   * @deprecated The /playlists/{id}/tracks route was removed for new apps in Spotify's February 2026 Web API update. Use getPlaylistItems instead. See https://developer.spotify.com/documentation/web-api/tutorials/february-2026-migration-guide
   * @return {Object} Null if a callback is provided, a `Promise` object otherwise
   */
  getPlaylistTracks(playlistId, options, callback) {
    let requestData = {
      url: this._baseUri + '/playlists/' + playlistId + '/tracks'
    };
    return this._checkParamsAndPerformRequest(requestData, options, callback);
  }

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
  getPlaylistCoverImage(playlistId, callback) {
    let requestData = {
      url: this._baseUri + '/playlists/' + playlistId + '/images'
    };
    return this._checkParamsAndPerformRequest(requestData, callback);
  }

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
   * @deprecated The /users/{user_id}/playlists route was removed for new apps in Spotify's February 2026 Web API update. Call without a userId to use the still-available /me/playlists endpoint. See https://developer.spotify.com/documentation/web-api/tutorials/february-2026-migration-guide
   * @return {Object} Null if a callback is provided, a `Promise` object otherwise
   */
  createPlaylist(userId, options, callback) {
    let requestData = {
      url:
        this._baseUri + '/users/' + encodeURIComponent(userId) + '/playlists',
      type: 'POST',
      postData: options
    };
    return this._checkParamsAndPerformRequest(requestData, options, callback);
  }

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
  changePlaylistDetails(playlistId, data, callback) {
    let requestData = {
      url: this._baseUri + '/playlists/' + playlistId,
      type: 'PUT',
      postData: data
    };
    return this._checkParamsAndPerformRequest(requestData, data, callback);
  }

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
   * @deprecated The /playlists/{id}/tracks route was removed for new apps in Spotify's February 2026 Web API update. Use addItemsToPlaylist instead. See https://developer.spotify.com/documentation/web-api/tutorials/february-2026-migration-guide
   * @return {Object} Null if a callback is provided, a `Promise` object otherwise
   */
  addTracksToPlaylist(playlistId, uris, options, callback) {
    let requestData = {
      url: this._baseUri + '/playlists/' + playlistId + '/tracks',
      type: 'POST',
      postData: {
        uris: uris
      }
    };
    return this._checkParamsAndPerformRequest(
      requestData,
      options,
      callback,
      true
    );
  }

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
   * @deprecated The /playlists/{id}/tracks route was removed for new apps in Spotify's February 2026 Web API update. Use replaceItemsInPlaylist instead. See https://developer.spotify.com/documentation/web-api/tutorials/february-2026-migration-guide
   * @return {Object} Null if a callback is provided, a `Promise` object otherwise
   */
  replaceTracksInPlaylist(playlistId, uris, callback) {
    let requestData = {
      url: this._baseUri + '/playlists/' + playlistId + '/tracks',
      type: 'PUT',
      postData: { uris: uris }
    };
    return this._checkParamsAndPerformRequest(requestData, {}, callback);
  }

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
   * @deprecated The /playlists/{id}/tracks route was removed for new apps in Spotify's February 2026 Web API update. Use reorderItemsInPlaylist instead. See https://developer.spotify.com/documentation/web-api/tutorials/february-2026-migration-guide
   * @return {Object} Null if a callback is provided, a `Promise` object otherwise
   */
  reorderTracksInPlaylist(
    playlistId,
    rangeStart,
    insertBefore,
    options,
    callback
  ) {
    let requestData = {
      url: this._baseUri + '/playlists/' + playlistId + '/tracks',
      type: 'PUT',
      postData: {
        range_start: rangeStart,
        insert_before: insertBefore
      }
    };
    return this._checkParamsAndPerformRequest(requestData, options, callback);
  }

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
   * @deprecated The /playlists/{id}/tracks route was removed for new apps in Spotify's February 2026 Web API update. Use removeItemsFromPlaylist instead. See https://developer.spotify.com/documentation/web-api/tutorials/february-2026-migration-guide
   * @return {Object} Null if a callback is provided, a `Promise` object otherwise
   */
  removeTracksFromPlaylist(playlistId, uris, callback) {
    let dataToBeSent = uris.map(function (uri) {
      if (typeof uri === 'string') {
        return { uri: uri };
      } else {
        return uri;
      }
    });

    let requestData = {
      url: this._baseUri + '/playlists/' + playlistId + '/tracks',
      type: 'DELETE',
      postData: { tracks: dataToBeSent }
    };
    return this._checkParamsAndPerformRequest(requestData, {}, callback);
  }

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
   * @deprecated The /playlists/{id}/tracks route was removed for new apps in Spotify's February 2026 Web API update. Use removeItemsFromPlaylistWithSnapshotId instead. See https://developer.spotify.com/documentation/web-api/tutorials/february-2026-migration-guide
   * @return {Object} Null if a callback is provided, a `Promise` object otherwise
   */
  removeTracksFromPlaylistWithSnapshotId(
    playlistId,
    uris,
    snapshotId,
    callback
  ) {
    let dataToBeSent = uris.map(function (uri) {
      if (typeof uri === 'string') {
        return { uri: uri };
      } else {
        return uri;
      }
    });
    let requestData = {
      url: this._baseUri + '/playlists/' + playlistId + '/tracks',
      type: 'DELETE',
      postData: {
        tracks: dataToBeSent,
        snapshot_id: snapshotId
      }
    };
    return this._checkParamsAndPerformRequest(requestData, {}, callback);
  }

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
   * @deprecated The /playlists/{id}/tracks route was removed for new apps in Spotify's February 2026 Web API update. Use removeItemsFromPlaylistWithSnapshotId instead. See https://developer.spotify.com/documentation/web-api/tutorials/february-2026-migration-guide
   * @return {Object} Null if a callback is provided, a `Promise` object otherwise
   */
  removeTracksFromPlaylistInPositions(
    playlistId,
    positions,
    snapshotId,
    callback
  ) {
    let requestData = {
      url: this._baseUri + '/playlists/' + playlistId + '/tracks',
      type: 'DELETE',
      postData: {
        positions: positions,
        snapshot_id: snapshotId
      }
    };
    return this._checkParamsAndPerformRequest(requestData, {}, callback);
  }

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
  uploadCustomPlaylistCoverImage(playlistId, imageData, callback) {
    let requestData = {
      url: this._baseUri + '/playlists/' + playlistId + '/images',
      type: 'PUT',
      postData: imageData.replace(/^data:image\/jpeg;base64,/, ''),
      contentType: 'image/jpeg'
    };
    return this._checkParamsAndPerformRequest(requestData, {}, callback);
  }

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
  getAlbum(albumId, options, callback) {
    let requestData = {
      url: this._baseUri + '/albums/' + albumId
    };
    return this._checkParamsAndPerformRequest(requestData, options, callback);
  }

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
  getAlbumTracks(albumId, options, callback) {
    let requestData = {
      url: this._baseUri + '/albums/' + albumId + '/tracks'
    };
    return this._checkParamsAndPerformRequest(requestData, options, callback);
  }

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
   * @deprecated The batch endpoint was removed for new apps in Spotify's February 2026 Web API update; fetch albums one by one with getAlbum. See https://developer.spotify.com/documentation/web-api/tutorials/february-2026-migration-guide
   * @return {Object} Null if a callback is provided, a `Promise` object otherwise
   */
  getAlbums(albumIds, options, callback) {
    let requestData = {
      url: this._baseUri + '/albums/',
      params: { ids: albumIds.join(',') }
    };
    return this._checkParamsAndPerformRequest(requestData, options, callback);
  }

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
  getTrack(trackId, options, callback) {
    let requestData = {};
    requestData.url = this._baseUri + '/tracks/' + trackId;
    return this._checkParamsAndPerformRequest(requestData, options, callback);
  }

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
   * @deprecated The batch endpoint was removed for new apps in Spotify's February 2026 Web API update; fetch tracks one by one with getTrack. See https://developer.spotify.com/documentation/web-api/tutorials/february-2026-migration-guide
   * @return {Object} Null if a callback is provided, a `Promise` object otherwise
   */
  getTracks(trackIds, options, callback) {
    let requestData = {
      url: this._baseUri + '/tracks/',
      params: { ids: trackIds.join(',') }
    };
    return this._checkParamsAndPerformRequest(requestData, options, callback);
  }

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
  getArtist(artistId, options, callback) {
    let requestData = {
      url: this._baseUri + '/artists/' + artistId
    };
    return this._checkParamsAndPerformRequest(requestData, options, callback);
  }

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
   * @deprecated The batch endpoint was removed for new apps in Spotify's February 2026 Web API update; fetch artists one by one with getArtist. See https://developer.spotify.com/documentation/web-api/tutorials/february-2026-migration-guide
   * @return {Object} Null if a callback is provided, a `Promise` object otherwise
   */
  getArtists(artistIds, options, callback) {
    let requestData = {
      url: this._baseUri + '/artists/',
      params: { ids: artistIds.join(',') }
    };
    return this._checkParamsAndPerformRequest(requestData, options, callback);
  }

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
  getArtistAlbums(artistId, options, callback) {
    let requestData = {
      url: this._baseUri + '/artists/' + artistId + '/albums'
    };
    return this._checkParamsAndPerformRequest(requestData, options, callback);
  }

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
   * @deprecated The endpoint was removed for new apps in Spotify's February 2026 Web API update. See https://developer.spotify.com/documentation/web-api/tutorials/february-2026-migration-guide
   * @return {Object} Null if a callback is provided, a `Promise` object otherwise
   */
  getArtistTopTracks(artistId, countryId, options, callback) {
    let requestData = {
      url: this._baseUri + '/artists/' + artistId + '/top-tracks',
      params: { country: countryId }
    };
    return this._checkParamsAndPerformRequest(requestData, options, callback);
  }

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
   * @deprecated Access to this endpoint is restricted to apps with extended quota since Spotify's November 2024 platform changes. See https://developer.spotify.com/blog/2024-11-27-changes-to-the-web-api
   * @return {Object} Null if a callback is provided, a `Promise` object otherwise
   */
  getArtistRelatedArtists(artistId, options, callback) {
    let requestData = {
      url: this._baseUri + '/artists/' + artistId + '/related-artists'
    };
    return this._checkParamsAndPerformRequest(requestData, options, callback);
  }

  /**
   * Fetches a list of Spotify featured playlists (shown, for example, on a Spotify player's "Browse" tab).
   * See [Get a List of Featured Playlists](https://developer.spotify.com/web-api/get-list-featured-playlists/) on
   * the Spotify Developer site for more information about the endpoint.
   *
   * @param {Object} options A JSON object with options that can be passed
   * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
   * one is the error object (null if no error), and the second is the value if the request succeeded.
   * @deprecated The endpoint was removed for new apps in Spotify's February 2026 Web API update. See https://developer.spotify.com/documentation/web-api/tutorials/february-2026-migration-guide
   * @return {Object} Null if a callback is provided, a `Promise` object otherwise
   */
  getFeaturedPlaylists(options, callback) {
    let requestData = {
      url: this._baseUri + '/browse/featured-playlists'
    };
    return this._checkParamsAndPerformRequest(requestData, options, callback);
  }

  /**
   * Fetches a list of new album releases featured in Spotify (shown, for example, on a Spotify player's "Browse" tab).
   * See [Get a List of New Releases](https://developer.spotify.com/web-api/get-list-new-releases/) on
   * the Spotify Developer site for more information about the endpoint.
   *
   * @param {Object} options A JSON object with options that can be passed
   * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
   * one is the error object (null if no error), and the second is the value if the request succeeded.
   * @deprecated The endpoint was removed for new apps in Spotify's February 2026 Web API update. See https://developer.spotify.com/documentation/web-api/tutorials/february-2026-migration-guide
   * @return {Object} Null if a callback is provided, a `Promise` object otherwise
   */
  getNewReleases(options, callback) {
    let requestData = {
      url: this._baseUri + '/browse/new-releases'
    };
    return this._checkParamsAndPerformRequest(requestData, options, callback);
  }

  /**
   * Get a list of categories used to tag items in Spotify (on, for example, the Spotify player's "Browse" tab).
   * See [Get a List of Categories](https://developer.spotify.com/web-api/get-list-categories/) on
   * the Spotify Developer site for more information about the endpoint.
   *
   * @param {Object} options A JSON object with options that can be passed
   * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
   * one is the error object (null if no error), and the second is the value if the request succeeded.
   * @deprecated The endpoint was removed for new apps in Spotify's February 2026 Web API update. See https://developer.spotify.com/documentation/web-api/tutorials/february-2026-migration-guide
   * @return {Object} Null if a callback is provided, a `Promise` object otherwise
   */
  getCategories(options, callback) {
    let requestData = {
      url: this._baseUri + '/browse/categories'
    };
    return this._checkParamsAndPerformRequest(requestData, options, callback);
  }

  /**
   * Get a single category used to tag items in Spotify (on, for example, the Spotify player's "Browse" tab).
   * See [Get a Category](https://developer.spotify.com/web-api/get-category/) on
   * the Spotify Developer site for more information about the endpoint.
   *
   * @param {string} categoryId The id of the category. These can be found with the getCategories function
   * @param {Object} options A JSON object with options that can be passed
   * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
   * one is the error object (null if no error), and the second is the value if the request succeeded.
   * @deprecated The endpoint was removed for new apps in Spotify's February 2026 Web API update. See https://developer.spotify.com/documentation/web-api/tutorials/february-2026-migration-guide
   * @return {Object} Null if a callback is provided, a `Promise` object otherwise
   */
  getCategory(categoryId, options, callback) {
    let requestData = {
      url: this._baseUri + '/browse/categories/' + categoryId
    };
    return this._checkParamsAndPerformRequest(requestData, options, callback);
  }

  /**
   * Get a list of Spotify playlists tagged with a particular category.
   * See [Get a Category's Playlists](https://developer.spotify.com/web-api/get-categorys-playlists/) on
   * the Spotify Developer site for more information about the endpoint.
   *
   * @param {string} categoryId The id of the category. These can be found with the getCategories function
   * @param {Object} options A JSON object with options that can be passed
   * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
   * one is the error object (null if no error), and the second is the value if the request succeeded.
   * @deprecated The endpoint was removed for new apps in Spotify's February 2026 Web API update. See https://developer.spotify.com/documentation/web-api/tutorials/february-2026-migration-guide
   * @return {Object} Null if a callback is provided, a `Promise` object otherwise
   */
  getCategoryPlaylists(categoryId, options, callback) {
    let requestData = {
      url: this._baseUri + '/browse/categories/' + categoryId + '/playlists'
    };
    return this._checkParamsAndPerformRequest(requestData, options, callback);
  }

  /**
   * Get Spotify catalog information about artists, albums, tracks or playlists that match a keyword string.
   * See [Search for an Item](https://developer.spotify.com/web-api/search-item/) on
   * the Spotify Developer site for more information about the endpoint.
   *
   * @param {string} query The search query
   * @param {Array<string>} types An array of item types to search across.
   * Valid types are: 'album', 'artist', 'playlist', and 'track'.
   * @param {Object} options A JSON object with options that can be passed
   * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
   * one is the error object (null if no error), and the second is the value if the request succeeded.
   * @return {Object} Null if a callback is provided, a `Promise` object otherwise
   */
  search(query, types, options, callback) {
    let requestData = {
      url: this._baseUri + '/search/',
      params: {
        q: query,
        type: types.join(',')
      }
    };
    return this._checkParamsAndPerformRequest(requestData, options, callback);
  }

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
  searchAlbums(query, options, callback) {
    return this.search(query, ['album'], options, callback);
  }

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
  searchArtists(query, options, callback) {
    return this.search(query, ['artist'], options, callback);
  }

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
  searchTracks(query, options, callback) {
    return this.search(query, ['track'], options, callback);
  }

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
  searchPlaylists(query, options, callback) {
    return this.search(query, ['playlist'], options, callback);
  }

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
  searchShows(query, options, callback) {
    return this.search(query, ['show'], options, callback);
  }

  /**
   * Fetches episodes from the Spotify catalog according to a query.
   * See [Search for an Item](https://developer.spotify.com/web-api/search-item/) on
   * the Spotify Developer site for more information about the endpoint.
   *
   * @param {string} query The search query
   * @param {Object} options A JSON object with options that can be passed
   * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
   * one is the error object (null if no error), and the second is the value if the request succeeded.
   * @return {Object} Null if a callback is provided, a `Promise` object otherwise
   */
  searchEpisodes(query, options, callback) {
    return this.search(query, ['episode'], options, callback);
  }

  /**
   * Get audio features for a single track identified by its unique Spotify ID.
   * See [Get Audio Features for a Track](https://developer.spotify.com/web-api/get-audio-features/) on
   * the Spotify Developer site for more information about the endpoint.
   *
   * @param {string} trackId The id of the track. If you know the Spotify URI it is easy
   * to find the track id (e.g. spotify:track:<here_is_the_track_id>)
   * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
   * one is the error object (null if no error), and the second is the value if the request succeeded.
   * @deprecated Access to this endpoint is restricted to apps with extended quota since Spotify's November 2024 platform changes. See https://developer.spotify.com/blog/2024-11-27-changes-to-the-web-api
   * @return {Object} Null if a callback is provided, a `Promise` object otherwise
   */
  getAudioFeaturesForTrack(trackId, callback) {
    let requestData = {};
    requestData.url = this._baseUri + '/audio-features/' + trackId;
    return this._checkParamsAndPerformRequest(requestData, {}, callback);
  }

  /**
   * Get audio features for multiple tracks based on their Spotify IDs.
   * See [Get Audio Features for Several Tracks](https://developer.spotify.com/web-api/get-several-audio-features/) on
   * the Spotify Developer site for more information about the endpoint.
   *
   * @param {Array<string>} trackIds The ids of the tracks. If you know their Spotify URI it is easy
   * to find their track id (e.g. spotify:track:<here_is_the_track_id>)
   * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
   * one is the error object (null if no error), and the second is the value if the request succeeded.
   * @deprecated Access to this endpoint is restricted to apps with extended quota since Spotify's November 2024 platform changes. See https://developer.spotify.com/blog/2024-11-27-changes-to-the-web-api
   * @return {Object} Null if a callback is provided, a `Promise` object otherwise
   */
  getAudioFeaturesForTracks(trackIds, callback) {
    let requestData = {
      url: this._baseUri + '/audio-features',
      params: { ids: trackIds }
    };
    return this._checkParamsAndPerformRequest(requestData, {}, callback);
  }

  /**
   * Get audio analysis for a single track identified by its unique Spotify ID.
   * See [Get Audio Analysis for a Track](https://developer.spotify.com/web-api/get-audio-analysis/) on
   * the Spotify Developer site for more information about the endpoint.
   *
   * @param {string} trackId The id of the track. If you know the Spotify URI it is easy
   * to find the track id (e.g. spotify:track:<here_is_the_track_id>)
   * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
   * one is the error object (null if no error), and the second is the value if the request succeeded.
   * @deprecated Access to this endpoint is restricted to apps with extended quota since Spotify's November 2024 platform changes. See https://developer.spotify.com/blog/2024-11-27-changes-to-the-web-api
   * @return {Object} Null if a callback is provided, a `Promise` object otherwise
   */
  getAudioAnalysisForTrack(trackId, callback) {
    let requestData = {};
    requestData.url = this._baseUri + '/audio-analysis/' + trackId;
    return this._checkParamsAndPerformRequest(requestData, {}, callback);
  }

  /**
   * Create a playlist-style listening experience based on seed artists, tracks and genres.
   * See [Get Recommendations Based on Seeds](https://developer.spotify.com/web-api/get-recommendations/) on
   * the Spotify Developer site for more information about the endpoint.
   *
   * @param {Object} options A JSON object with options that can be passed
   * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
   * one is the error object (null if no error), and the second is the value if the request succeeded.
   * @deprecated Access to this endpoint is restricted to apps with extended quota since Spotify's November 2024 platform changes. See https://developer.spotify.com/blog/2024-11-27-changes-to-the-web-api
   * @return {Object} Null if a callback is provided, a `Promise` object otherwise
   */
  getRecommendations(options, callback) {
    let requestData = {
      url: this._baseUri + '/recommendations'
    };
    return this._checkParamsAndPerformRequest(requestData, options, callback);
  }

  /**
   * Retrieve a list of available genres seed parameter values for recommendations.
   * See [Available Genre Seeds](https://developer.spotify.com/web-api/get-recommendations/#available-genre-seeds) on
   * the Spotify Developer site for more information about the endpoint.
   *
   * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
   * one is the error object (null if no error), and the second is the value if the request succeeded.
   * @deprecated Access to this endpoint is restricted to apps with extended quota since Spotify's November 2024 platform changes. See https://developer.spotify.com/blog/2024-11-27-changes-to-the-web-api
   * @return {Object} Null if a callback is provided, a `Promise` object otherwise
   */
  getAvailableGenreSeeds(callback) {
    let requestData = {
      url: this._baseUri + '/recommendations/available-genre-seeds'
    };
    return this._checkParamsAndPerformRequest(requestData, {}, callback);
  }

  /**
   * Get information about a user’s available devices.
   * See [Get a User’s Available Devices](https://developer.spotify.com/web-api/get-a-users-available-devices/) on
   * the Spotify Developer site for more information about the endpoint.
   *
   * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
   * one is the error object (null if no error), and the second is the value if the request succeeded.
   * @return {Object} Null if a callback is provided, a `Promise` object otherwise
   */
  getMyDevices(callback) {
    let requestData = {
      url: this._baseUri + '/me/player/devices'
    };
    return this._checkParamsAndPerformRequest(requestData, {}, callback);
  }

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
  getMyCurrentPlaybackState(options, callback) {
    let requestData = {
      url: this._baseUri + '/me/player'
    };
    return this._checkParamsAndPerformRequest(requestData, options, callback);
  }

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
  getMyCurrentPlayingTrack(options, callback) {
    let requestData = {
      url: this._baseUri + '/me/player/currently-playing'
    };
    return this._checkParamsAndPerformRequest(requestData, options, callback);
  }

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
  transferMyPlayback(deviceIds, options, callback) {
    // options may be the callback itself; never build the request body
    // from a function (JSON.stringify(fn) is undefined and the request
    // would be sent without a body).
    let postData =
      typeof options === 'object' && options !== null ? options : {};
    postData.device_ids = deviceIds;
    let requestData = {
      type: 'PUT',
      url: this._baseUri + '/me/player',
      postData: postData
    };
    return this._checkParamsAndPerformRequest(requestData, options, callback);
  }

  /**
   * Play a track on the user's active device
   * See [Start/Resume a User's Playback](https://developer.spotify.com/documentation/web-api/reference/player/start-a-users-playback/) on
   * the Spotify Developer site for more information about the endpoint.
   *
   * @param {Object} options A JSON object with options that can be passed.
   * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
   * one is the error object (null if no error), and the second is the value if the request succeeded.
   * @return {Object} Null if a callback is provided, a `Promise` object otherwise
   */
  play(options, callback) {
    options = options || {};
    let params =
      'device_id' in options ? { device_id: options.device_id } : null;
    let postData = {};
    ['context_uri', 'uris', 'offset', 'position_ms'].forEach(function (field) {
      if (field in options) {
        postData[field] = options[field];
      }
    });
    let requestData = {
      type: 'PUT',
      url: this._baseUri + '/me/player/play',
      params: params,
      postData: postData
    };

    // need to clear options so it doesn't add all of them to the query params
    let newOptions = typeof options === 'function' ? options : {};
    return this._checkParamsAndPerformRequest(
      requestData,
      newOptions,
      callback
    );
  }

  /**
   * Add an item to the end of the user’s current playback queue.
   * See [Add an Item to the User's Playback Queue](https://developer.spotify.com/documentation/web-api/reference/player/add-to-queue/) on
   * the Spotify Developer site for more information about the endpoint.
   * @param {string} uri The uri of the item to add to the queue. Must be a track or an episode uri.
   * @param {Object} options A JSON object with options that can be passed.
   * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
   * one is the error object (null if no error), and the second is the value if the request succeeded.
   * @return {Object} Null if a callback is provided, a `Promise` object otherwise
   */
  queue(uri, options, callback) {
    options = options || {};
    let params =
      'device_id' in options
        ? { uri: uri, device_id: options.device_id }
        : { uri: uri };
    let requestData = {
      type: 'POST',
      url: this._baseUri + '/me/player/queue',
      params: params
    };
    return this._checkParamsAndPerformRequest(requestData, options, callback);
  }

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
  pause(options, callback) {
    options = options || {};
    let params =
      'device_id' in options ? { device_id: options.device_id } : null;
    let requestData = {
      type: 'PUT',
      url: this._baseUri + '/me/player/pause',
      params: params
    };
    return this._checkParamsAndPerformRequest(requestData, options, callback);
  }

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
  skipToNext(options, callback) {
    options = options || {};
    let params =
      'device_id' in options ? { device_id: options.device_id } : null;
    let requestData = {
      type: 'POST',
      url: this._baseUri + '/me/player/next',
      params: params
    };
    return this._checkParamsAndPerformRequest(requestData, options, callback);
  }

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
  skipToPrevious(options, callback) {
    options = options || {};
    let params =
      'device_id' in options ? { device_id: options.device_id } : null;
    let requestData = {
      type: 'POST',
      url: this._baseUri + '/me/player/previous',
      params: params
    };
    return this._checkParamsAndPerformRequest(requestData, options, callback);
  }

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
  seek(position_ms, options, callback) {
    options = options || {};
    let params = {
      position_ms: position_ms
    };
    if ('device_id' in options) {
      params.device_id = options.device_id;
    }
    let requestData = {
      type: 'PUT',
      url: this._baseUri + '/me/player/seek',
      params: params
    };
    return this._checkParamsAndPerformRequest(requestData, options, callback);
  }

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
  setRepeat(state, options, callback) {
    options = options || {};
    let params = {
      state: state
    };
    if ('device_id' in options) {
      params.device_id = options.device_id;
    }
    let requestData = {
      type: 'PUT',
      url: this._baseUri + '/me/player/repeat',
      params: params
    };
    return this._checkParamsAndPerformRequest(requestData, options, callback);
  }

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
  setVolume(volume_percent, options, callback) {
    options = options || {};
    let params = {
      volume_percent: volume_percent
    };
    if ('device_id' in options) {
      params.device_id = options.device_id;
    }
    let requestData = {
      type: 'PUT',
      url: this._baseUri + '/me/player/volume',
      params: params
    };
    return this._checkParamsAndPerformRequest(requestData, options, callback);
  }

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
  setShuffle(state, options, callback) {
    options = options || {};
    let params = {
      state: state
    };
    if ('device_id' in options) {
      params.device_id = options.device_id;
    }
    let requestData = {
      type: 'PUT',
      url: this._baseUri + '/me/player/shuffle',
      params: params
    };
    return this._checkParamsAndPerformRequest(requestData, options, callback);
  }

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
  getShow(showId, options, callback) {
    let requestData = {};
    requestData.url = this._baseUri + '/shows/' + showId;
    return this._checkParamsAndPerformRequest(requestData, options, callback);
  }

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
   * @deprecated The batch endpoint was removed for new apps in Spotify's February 2026 Web API update; fetch shows one by one with getShow. See https://developer.spotify.com/documentation/web-api/tutorials/february-2026-migration-guide
   * @return {Object} Null if a callback is provided, a `Promise` object otherwise
   */
  getShows(showIds, options, callback) {
    let requestData = {
      url: this._baseUri + '/shows/',
      params: { ids: showIds.join(',') }
    };
    return this._checkParamsAndPerformRequest(requestData, options, callback);
  }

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
  getMySavedShows(options, callback) {
    let requestData = {
      url: this._baseUri + '/me/shows'
    };
    return this._checkParamsAndPerformRequest(requestData, options, callback);
  }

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
   * @deprecated The per-type save endpoint was removed for new apps in Spotify's February 2026 Web API update. Use saveItemsToMyLibrary instead. See https://developer.spotify.com/documentation/web-api/tutorials/february-2026-migration-guide
   * @return {Object} Null if a callback is provided, a `Promise` object otherwise
   */
  addToMySavedShows(showIds, options, callback) {
    let requestData = {
      url: this._baseUri + '/me/shows',
      type: 'PUT',
      postData: {
        ids: showIds
      }
    };
    return this._checkParamsAndPerformRequest(requestData, options, callback);
  }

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
   * @deprecated The per-type remove endpoint was removed for new apps in Spotify's February 2026 Web API update. Use removeItemsFromMyLibrary instead. See https://developer.spotify.com/documentation/web-api/tutorials/february-2026-migration-guide
   * @return {Object} Null if a callback is provided, a `Promise` object otherwise
   */
  removeFromMySavedShows(showIds, options, callback) {
    let requestData = {
      url: this._baseUri + '/me/shows',
      type: 'DELETE',
      postData: {
        ids: showIds
      }
    };
    return this._checkParamsAndPerformRequest(requestData, options, callback);
  }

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
   * @deprecated The per-type contains endpoint was removed for new apps in Spotify's February 2026 Web API update. Use containsMySavedItems instead. See https://developer.spotify.com/documentation/web-api/tutorials/february-2026-migration-guide
   * @return {Object} Null if a callback is provided, a `Promise` object otherwise
   */
  containsMySavedShows(showIds, options, callback) {
    let requestData = {
      url: this._baseUri + '/me/shows/contains',
      params: { ids: showIds.join(',') }
    };
    return this._checkParamsAndPerformRequest(requestData, options, callback);
  }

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
  getShowEpisodes(showId, options, callback) {
    let requestData = {
      url: this._baseUri + '/shows/' + showId + '/episodes'
    };
    return this._checkParamsAndPerformRequest(requestData, options, callback);
  }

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
  getEpisode(episodeId, options, callback) {
    let requestData = {};
    requestData.url = this._baseUri + '/episodes/' + episodeId;
    return this._checkParamsAndPerformRequest(requestData, options, callback);
  }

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
   * @deprecated The batch endpoint was removed for new apps in Spotify's February 2026 Web API update; fetch episodes one by one with getEpisode. See https://developer.spotify.com/documentation/web-api/tutorials/february-2026-migration-guide
   * @return {Object} Null if a callback is provided, a `Promise` object otherwise
   */
  getEpisodes(episodeIds, options, callback) {
    let requestData = {
      url: this._baseUri + '/episodes/',
      params: { ids: episodeIds.join(',') }
    };
    return this._checkParamsAndPerformRequest(requestData, options, callback);
  }

  /**
   * Fetches multiple audiobooks from the Spotify catalog.
   * See [Get Several Audiobooks](https://developer.spotify.com/documentation/web-api/reference/get-multiple-audiobooks/) on
   * the Spotify Developer site for more information about the endpoint.
   *
   * @param {Array<string>} audiobookIds The ids of the audiobooks. If you know their Spotify URI it is easy
   * to find their audiobook id (e.g. spotify:audiobook:<here_is_the_audiobook_id>)
   * @param {Object} options A JSON object with options that can be passed
   * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
   * one is the error object (null if no error), and the second is the value if the request succeeded.
   * @deprecated The batch endpoint was removed for new apps in Spotify's February 2026 Web API update; fetch audiobooks one by one with getAudiobook. See https://developer.spotify.com/documentation/web-api/tutorials/february-2026-migration-guide
   * @return {Object} Null if a callback is provided, a `Promise` object otherwise
   */
  getAudiobooks(audiobookIds, options, callback) {
    let requestData = {
      url: this._baseUri + '/audiobooks/',
      params: { ids: audiobookIds.join(',') }
    };
    return this._checkParamsAndPerformRequest(requestData, options, callback);
  }

  /**
   * Fetches an audiobook from the Spotify catalog.
   * See [Get an Audiobook](https://developer.spotify.com/documentation/web-api/reference/get-an-audiobook/) on
   * the Spotify Developer site for more information about the endpoint.
   *
   * @param {string} audiobookId The id of the audiobook. If you know its Spotify URI it is easy
   * to find the audiobook id (e.g. spotify:audiobook:<here_is_the_audiobook_id>)
   * @param {Object} options A JSON object with options that can be passed
   * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
   * one is the error object (null if no error), and the second is the value if the request succeeded.
   * @return {Object} Null if a callback is provided, a `Promise` object otherwise
   */
  getAudiobook(audiobookId, options, callback) {
    let requestData = {};
    requestData.url = this._baseUri + '/audiobooks/' + audiobookId;
    return this._checkParamsAndPerformRequest(requestData, options, callback);
  }

  /**
   * Fetches the chapters of an audiobook from the Spotify catalog.
   * See [Get Audiobook Chapters](https://developer.spotify.com/documentation/web-api/reference/get-audiobook-chapters/) on
   * the Spotify Developer site for more information about the endpoint.
   *
   * @param {string} audiobookId The id of the audiobook.
   * @param {Object} options A JSON object with options that can be passed
   * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
   * one is the error object (null if no error), and the second is the value if the request succeeded.
   * @return {Object} Null if a callback is provided, a `Promise` object otherwise
   */
  getAudiobookChapters(audiobookId, options, callback) {
    let requestData = {
      url: this._baseUri + '/audiobooks/' + audiobookId + '/chapters'
    };
    return this._checkParamsAndPerformRequest(requestData, options, callback);
  }

  /**
   * Fetches a chapter from the Spotify catalog.
   * See [Get a Chapter](https://developer.spotify.com/documentation/web-api/reference/get-a-chapter/) on
   * the Spotify Developer site for more information about the endpoint.
   *
   * @param {string} chapterId The id of the chapter. If you know its Spotify URI it is easy
   * to find the chapter id (e.g. spotify:chapter:<here_is_the_chapter_id>)
   * @param {Object} options A JSON object with options that can be passed
   * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
   * one is the error object (null if no error), and the second is the value if the request succeeded.
   * @return {Object} Null if a callback is provided, a `Promise` object otherwise
   */
  getChapter(chapterId, options, callback) {
    let requestData = {};
    requestData.url = this._baseUri + '/chapters/' + chapterId;
    return this._checkParamsAndPerformRequest(requestData, options, callback);
  }

  /**
   * Fetches multiple chapters from the Spotify catalog.
   * See [Get Several Chapters](https://developer.spotify.com/documentation/web-api/reference/get-multiple-chapters/) on
   * the Spotify Developer site for more information about the endpoint.
   *
   * @param {Array<string>} chapterIds The ids of the chapters. If you know their Spotify URI it is easy
   * to find the chapter id (e.g. spotify:chapter:<here_is_the_chapter_id>)
   * @param {Object} options A JSON object with options that can be passed
   * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
   * one is the error object (null if no error), and the second is the value if the request succeeded.
   * @deprecated The batch endpoint was removed for new apps in Spotify's February 2026 Web API update; fetch chapters one by one with getChapter. See https://developer.spotify.com/documentation/web-api/tutorials/february-2026-migration-guide
   * @return {Object} Null if a callback is provided, a `Promise` object otherwise
   */
  getChapters(chapterIds, options, callback) {
    let requestData = {
      url: this._baseUri + '/chapters/',
      params: { ids: chapterIds.join(',') }
    };
    return this._checkParamsAndPerformRequest(requestData, options, callback);
  }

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
  getMySavedAudiobooks(options, callback) {
    let requestData = {
      url: this._baseUri + '/me/audiobooks'
    };
    return this._checkParamsAndPerformRequest(requestData, options, callback);
  }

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
  getMySavedEpisodes(options, callback) {
    let requestData = {
      url: this._baseUri + '/me/episodes'
    };
    return this._checkParamsAndPerformRequest(requestData, options, callback);
  }

  /**
   * Saves a list of items (tracks, albums, episodes, shows, audiobooks,
   * artists, users, playlists) to the current user's library.
   * See [Save Items to Library](https://developer.spotify.com/documentation/web-api/reference/save-library-items/) on
   * the Spotify Developer site for more information about the endpoint.
   *
   * @param {Array<string>} uris The Spotify URIs of the items to save, e.g.
   * `['spotify:track:4iV5W9uYEdYUVa79Axb7Rh']`. Maximum: 40 URIs.
   * @param {Object} options A JSON object with options that can be passed
   * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
   * one is the error object (null if no error), and the second is the value if the request succeeded.
   * @return {Object} Null if a callback is provided, a `Promise` object otherwise
   */
  saveItemsToMyLibrary(uris, options, callback) {
    let requestData = {
      url: this._baseUri + '/me/library',
      type: 'PUT',
      params: { uris: uris.join(',') }
    };
    return this._checkParamsAndPerformRequest(requestData, options, callback);
  }

  /**
   * Removes a list of items (tracks, albums, episodes, shows, audiobooks,
   * artists, users, playlists) from the current user's library.
   * See [Remove Items from Library](https://developer.spotify.com/documentation/web-api/reference/remove-library-items/) on
   * the Spotify Developer site for more information about the endpoint.
   *
   * @param {Array<string>} uris The Spotify URIs of the items to remove, e.g.
   * `['spotify:track:4iV5W9uYEdYUVa79Axb7Rh']`. Maximum: 40 URIs.
   * @param {Object} options A JSON object with options that can be passed
   * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
   * one is the error object (null if no error), and the second is the value if the request succeeded.
   * @return {Object} Null if a callback is provided, a `Promise` object otherwise
   */
  removeItemsFromMyLibrary(uris, options, callback) {
    let requestData = {
      url: this._baseUri + '/me/library',
      type: 'DELETE',
      params: { uris: uris.join(',') }
    };
    return this._checkParamsAndPerformRequest(requestData, options, callback);
  }

  /**
   * Checks whether one or more items are saved in the current user's library.
   * See [Check User's Saved Items](https://developer.spotify.com/documentation/web-api/reference/check-library-contains/) on
   * the Spotify Developer site for more information about the endpoint.
   *
   * @param {Array<string>} uris The Spotify URIs of the items to check, e.g.
   * `['spotify:track:4iV5W9uYEdYUVa79Axb7Rh']`. Maximum: 40 URIs.
   * @param {Object} options A JSON object with options that can be passed
   * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
   * one is the error object (null if no error), and the second is the value if the request succeeded.
   * @return {Object} Null if a callback is provided, a `Promise` object otherwise
   */
  containsMySavedItems(uris, options, callback) {
    let requestData = {
      url: this._baseUri + '/me/library/contains',
      params: { uris: uris.join(',') }
    };
    return this._checkParamsAndPerformRequest(requestData, options, callback);
  }

  /**
   * Gets the items (tracks and episodes) of a playlist.
   * See [Get Playlist Items](https://developer.spotify.com/documentation/web-api/reference/get-playlists-items/) on
   * the Spotify Developer site for more information about the endpoint.
   *
   * @param {string} playlistId The id of the playlist. If you know the Spotify URI it is easy
   * to find the playlist id (e.g. spotify:user:xxxx:playlist:<here_is_the_playlist_id>)
   * @param {Object} options A JSON object with options that can be passed
   * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
   * one is the error object (null if no error), and the second is the value if the request succeeded.
   * @return {Object} Null if a callback is provided, a `Promise` object otherwise
   */
  getPlaylistItems(playlistId, options, callback) {
    let requestData = {
      url: this._baseUri + '/playlists/' + playlistId + '/items'
    };
    return this._checkParamsAndPerformRequest(requestData, options, callback);
  }

  /**
   * Adds items (tracks and/or episodes) to a playlist.
   * See [Add Items to Playlist](https://developer.spotify.com/documentation/web-api/reference/add-items-to-playlist/) on
   * the Spotify Developer site for more information about the endpoint.
   *
   * @param {string} playlistId The id of the playlist. If you know the Spotify URI it is easy
   * to find the playlist id (e.g. spotify:user:xxxx:playlist:<here_is_the_playlist_id>)
   * @param {Array<string>} uris An array of Spotify URIs of the tracks or episodes to add
   * @param {Object} options A JSON object with optional parameters (`position`, `fields`)
   * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
   * one is the error object (null if no error), and the second is the value if the request succeeded.
   * @return {Object} Null if a callback is provided, a `Promise` object otherwise
   */
  addItemsToPlaylist(playlistId, uris, options, callback) {
    let requestData = {
      url: this._baseUri + '/playlists/' + playlistId + '/items',
      type: 'POST',
      postData: {
        uris: uris
      }
    };
    return this._checkParamsAndPerformRequest(
      requestData,
      options,
      callback,
      true
    );
  }

  /**
   * Replaces all the items of a playlist.
   * See [Reorder or Replace Playlist Items](https://developer.spotify.com/documentation/web-api/reference/reorder-or-replace-playlists-items/) on
   * the Spotify Developer site for more information about the endpoint.
   *
   * @param {string} playlistId The id of the playlist. If you know the Spotify URI it is easy
   * to find the playlist id (e.g. spotify:user:xxxx:playlist:<here_is_the_playlist_id>)
   * @param {Array<string>} uris An array of Spotify URIs of the tracks or episodes that should replace the existing items
   * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
   * one is the error object (null if no error), and the second is the value if the request succeeded.
   * @return {Object} Null if a callback is provided, a `Promise` object otherwise
   */
  replaceItemsInPlaylist(playlistId, uris, callback) {
    let requestData = {
      url: this._baseUri + '/playlists/' + playlistId + '/items',
      type: 'PUT',
      postData: { uris: uris }
    };
    return this._checkParamsAndPerformRequest(requestData, {}, callback);
  }

  /**
   * Reorders items in a playlist.
   * See [Reorder or Replace Playlist Items](https://developer.spotify.com/documentation/web-api/reference/reorder-or-replace-playlists-items/) on
   * the Spotify Developer site for more information about the endpoint.
   *
   * @param {string} playlistId The id of the playlist. If you know the Spotify URI it is easy
   * to find the playlist id (e.g. spotify:user:xxxx:playlist:<here_is_the_playlist_id>)
   * @param {number} rangeStart The position of the first item to be reordered.
   * @param {number} insertBefore The position where the items should be inserted. To reorder the items to
   * the end of the playlist, simply set insert_before to the position after the last item.
   * @param {Object} options An object with optional parameters (range_length, snapshot_id)
   * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
   * one is the error object (null if no error), and the second is the value if the request succeeded.
   * @return {Object} Null if a callback is provided, a `Promise` object otherwise
   */
  reorderItemsInPlaylist(
    playlistId,
    rangeStart,
    insertBefore,
    options,
    callback
  ) {
    let requestData = {
      url: this._baseUri + '/playlists/' + playlistId + '/items',
      type: 'PUT',
      postData: {
        range_start: rangeStart,
        insert_before: insertBefore
      }
    };
    return this._checkParamsAndPerformRequest(requestData, options, callback);
  }

  /**
   * Removes items (tracks and/or episodes) from a playlist.
   * See [Remove Playlist Items](https://developer.spotify.com/documentation/web-api/reference/remove-playlist-items/) on
   * the Spotify Developer site for more information about the endpoint.
   *
   * @param {string} playlistId The id of the playlist. If you know the Spotify URI it is easy
   * to find the playlist id (e.g. spotify:user:xxxx:playlist:<here_is_the_playlist_id>)
   * @param {Array<string>} uris An array of Spotify URIs of the tracks or episodes to remove
   * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
   * one is the error object (null if no error), and the second is the value if the request succeeded.
   * @return {Object} Null if a callback is provided, a `Promise` object otherwise
   */
  removeItemsFromPlaylist(playlistId, uris, callback) {
    let requestData = {
      url: this._baseUri + '/playlists/' + playlistId + '/items',
      type: 'DELETE',
      postData: {
        items: uris.map(function (uri) {
          return { uri: uri };
        })
      }
    };
    return this._checkParamsAndPerformRequest(requestData, {}, callback);
  }

  /**
   * Removes items (tracks and/or episodes) from a playlist, specifying a snapshot id.
   * See [Remove Playlist Items](https://developer.spotify.com/documentation/web-api/reference/remove-playlist-items/) on
   * the Spotify Developer site for more information about the endpoint.
   *
   * @param {string} playlistId The id of the playlist. If you know the Spotify URI it is easy
   * to find the playlist id (e.g. spotify:user:xxxx:playlist:<here_is_the_playlist_id>)
   * @param {Array<string>} uris An array of Spotify URIs of the tracks or episodes to remove
   * @param {string} snapshotId The playlist's snapshot ID against which you want to make the changes
   * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
   * one is the error object (null if no error), and the second is the value if the request succeeded.
   * @return {Object} Null if a callback is provided, a `Promise` object otherwise
   */
  removeItemsFromPlaylistWithSnapshotId(
    playlistId,
    uris,
    snapshotId,
    callback
  ) {
    let requestData = {
      url: this._baseUri + '/playlists/' + playlistId + '/items',
      type: 'DELETE',
      postData: {
        items: uris.map(function (uri) {
          return { uri: uri };
        }),
        snapshot_id: snapshotId
      }
    };
    return this._checkParamsAndPerformRequest(requestData, {}, callback);
  }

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
  getMyCurrentQueue(options, callback) {
    let requestData = {
      url: this._baseUri + '/me/player/queue'
    };
    return this._checkParamsAndPerformRequest(requestData, options, callback);
  }

  /**
   * Search for audiobooks.
   * See [Search for Item](https://developer.spotify.com/documentation/web-api/reference/search/) on
   * the Spotify Developer site for more information about the endpoint.
   *
   * @param {string} query The search query
   * @param {Object} options A JSON object with options that can be passed
   * @param {function(Object,Object)} callback An optional callback that receives 2 parameters. The first
   * one is the error object (null if no error), and the second is the value if the request succeeded.
   * @return {Object} Null if a callback is provided, a `Promise` object otherwise
   */
  searchAudiobooks(query, options, callback) {
    return this.search(query, ['audiobook'], options, callback);
  }

  /**
   * Gets the access token in use.
   *
   * @return {string} accessToken The access token
   */
  getAccessToken() {
    return this._accessToken;
  }

  /**
   * Sets the access token to be used.
   * See [the Authorization Guide](https://developer.spotify.com/web-api/authorization-guide/) on
   * the Spotify Developer site for more information about obtaining an access token.
   *
   * @param {string} accessToken The access token
   * @return {void}
   */
  setAccessToken(accessToken) {
    this._accessToken = accessToken;
  }

  /**
   * No-op retained for backwards compatibility.
   * Since v2 the library always uses the global (native) Promise
   * implementation, so this setting is ignored.
   *
   * @deprecated since v2.0.0
   * @return {void}
   */
  setPromiseImplementation() {}
}

/* global module */
if (typeof module === 'object' && typeof module.exports === 'object') {
  module.exports = SpotifyWebApi;
  module.exports.default = SpotifyWebApi;
}

// Preserve the classic-script-tag behaviour of v1, where the library was
// exposed as window.SpotifyWebApi (top-level `var`). Class declarations
// do not create a property on the global object, so attach it manually.
if (typeof window !== 'undefined') {
  window.SpotifyWebApi = SpotifyWebApi;
}

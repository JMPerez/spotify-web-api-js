'use strict';
var fixtures = require('./fixtures');

// jsdom does not implement fetch; provide a placeholder that the
// beforeEach hook replaces with a stub capturing each request.
if (typeof global.fetch === 'undefined') {
  global.fetch = function () {};
}
var sinon = require('sinon');
var SpotifyWebApi = require('../src/spotify-web-api');

describe('Basic tests', function () {
  var that = {};
  var flush = function () {
    return new Promise(function (resolve) {
      setTimeout(resolve, 0);
    });
  };
  beforeEach(function () {
    that.requests = [];
    that.fetchStub = sinon
      .stub(global, 'fetch')
      .callsFake(function (url, init) {
        init = init || {};
        var request = {
          url: typeof url === 'string' ? url : url.toString(),
          method: init.method || 'GET',
          requestBody: init.body || null,
          requestHeaders: init.headers || {},
          status: 0,
          aborted: false
        };
        var promise = new Promise(function (resolve, reject) {
          request.respond = function (status, headers, body) {
            request.status = status;
            resolve({
              status: status,
              ok: status >= 200 && status < 300,
              text: function () {
                return Promise.resolve(body || '');
              }
            });
          };
          if (init.signal) {
            init.signal.addEventListener('abort', function () {
              request.aborted = true;
              reject(new Error('Aborted'));
            });
          }
        });
        that.requests.push(request);
        return promise;
      });
  });

  afterEach(function () {
    that.fetchStub.restore();
  });

  it('should return the access token', async function () {
    var api = new SpotifyWebApi();
    expect(api.getAccessToken()).toBe(null);
    api.setAccessToken('Some access token');
    expect(api.getAccessToken()).toBe('Some access token');
  });

  describe('Using callbacks', function () {
    it('should get a track', async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.getTrack('3Qm86XLflmIXVm1wcwkgDK', callback);
      that.requests[0].respond(
        200,
        { 'Content-Type': 'application/json' },
        JSON.stringify(fixtures.track)
      );
      await flush();
      expect(callback.calledWith(null, fixtures.track)).toBeTruthy();
      expect(that.requests.length).toBe(1);
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/tracks/3Qm86XLflmIXVm1wcwkgDK'
      );
    });

    it('should get multiple tracks', async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.getTracks(
        ['0eGsygTp906u18L0Oimnem', '1lDWb6b6ieDQ2xT7ewTC3G'],
        callback
      );
      that.requests[0].respond(
        200,
        { 'Content-Type': 'application/json' },
        JSON.stringify(fixtures.tracks)
      );
      await flush();
      expect(callback.calledWith(null, fixtures.tracks)).toBeTruthy();
      expect(that.requests.length).toBe(1);
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/tracks/?ids=0eGsygTp906u18L0Oimnem%2C1lDWb6b6ieDQ2xT7ewTC3G'
      );
    });

    it('should get an album', async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.getAlbum('0sNOF9WDwhWunNAHPD3Baj', callback);
      that.requests[0].respond(
        200,
        { 'Content-Type': 'application/json' },
        JSON.stringify(fixtures.album)
      );
      await flush();
      expect(callback.calledWith(null, fixtures.album)).toBeTruthy();
      expect(that.requests.length).toBe(1);
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/albums/0sNOF9WDwhWunNAHPD3Baj'
      );
    });

    it("should get an albums's tracks", async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.getAlbumTracks('0sNOF9WDwhWunNAHPD3Baj', callback);
      that.requests[0].respond(
        200,
        { 'Content-Type': 'application/json' },
        JSON.stringify(fixtures.album_tracks)
      );
      await flush();
      expect(callback.calledWith(null, fixtures.album_tracks)).toBeTruthy();
      expect(that.requests.length).toBe(1);
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/albums/0sNOF9WDwhWunNAHPD3Baj/tracks'
      );
    });

    it('should get multiple albums', async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.getAlbums(
        ['41MnTivkwTO3UUJ8DrqEJJ', '6JWc4iAiJ9FjyK0B59ABb4'],
        callback
      );
      that.requests[0].respond(
        200,
        { 'Content-Type': 'application/json' },
        JSON.stringify(fixtures.albums)
      );
      await flush();
      expect(callback.calledWith(null, fixtures.albums)).toBeTruthy();
      expect(that.requests.length).toBe(1);
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/albums/?ids=41MnTivkwTO3UUJ8DrqEJJ%2C6JWc4iAiJ9FjyK0B59ABb4'
      );
    });

    it('should get an artist', async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.getArtist('0LcJLqbBmaGUft1e9Mm8HV', callback);
      that.requests[0].respond(
        200,
        { 'Content-Type': 'application/json' },
        JSON.stringify(fixtures.artist)
      );
      await flush();
      expect(callback.calledWith(null, fixtures.artist)).toBeTruthy();
      expect(that.requests.length).toBe(1);
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/artists/0LcJLqbBmaGUft1e9Mm8HV'
      );
    });

    it("should get an artist's albums", async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.getArtistAlbums('5YyScSZOuBHpoFhGvHFedc', callback);
      that.requests[0].respond(
        200,
        { 'Content-Type': 'application/json' },
        JSON.stringify(fixtures.artist_albums)
      );
      await flush();
      expect(callback.calledWith(null, fixtures.artist_albums)).toBeTruthy();
      expect(that.requests.length).toBe(1);
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/artists/5YyScSZOuBHpoFhGvHFedc/albums'
      );
    });

    it("should get 2 artist's albums", async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.getArtistAlbums('5YyScSZOuBHpoFhGvHFedc', { limit: 2 }, callback);
      that.requests[0].respond(
        200,
        { 'Content-Type': 'application/json' },
        JSON.stringify(fixtures.artist_albums_limit_2)
      );
      await flush();
      expect(
        callback.calledWith(null, fixtures.artist_albums_limit_2)
      ).toBeTruthy();
      expect(that.requests.length).toBe(1);
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/artists/5YyScSZOuBHpoFhGvHFedc/albums?limit=2'
      );
    });

    it("should get an artist's top tracks", async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.getArtistTopTracks('5YyScSZOuBHpoFhGvHFedc', 'ES', callback);
      that.requests[0].respond(
        200,
        { 'Content-Type': 'application/json' },
        JSON.stringify(fixtures.artist_top_tracks)
      );
      await flush();
      expect(
        callback.calledWith(null, fixtures.artist_top_tracks)
      ).toBeTruthy();
      expect(that.requests.length).toBe(1);
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/artists/5YyScSZOuBHpoFhGvHFedc/top-tracks?country=ES'
      );
    });

    it("should get an artist's related artists", async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.getArtistRelatedArtists('6J6yx1t3nwIDyPXk5xa7O8', callback);
      that.requests[0].respond(
        200,
        { 'Content-Type': 'application/json' },
        JSON.stringify(fixtures.artist_related_artists)
      );
      await flush();
      expect(
        callback.calledWith(null, fixtures.artist_related_artists)
      ).toBeTruthy();
      expect(that.requests.length).toBe(1);
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/artists/6J6yx1t3nwIDyPXk5xa7O8/related-artists'
      );
    });

    it('should get multiple artists', async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.getArtists(
        ['0oSGxfWSnnOXhD2fKuz2Gy', '3dBVyJ7JuOMt4GE9607Qin'],
        callback
      );
      that.requests[0].respond(
        200,
        { 'Content-Type': 'application/json' },
        JSON.stringify(fixtures.artists)
      );
      await flush();
      expect(callback.calledWith(null, fixtures.artists)).toBeTruthy();
      expect(that.requests.length).toBe(1);
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/artists/?ids=0oSGxfWSnnOXhD2fKuz2Gy%2C3dBVyJ7JuOMt4GE9607Qin'
      );
    });

    it('should search for several types', async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.search('muse', ['track', 'artist'], { limit: 1 }, callback);
      that.requests[0].respond(
        200,
        { 'Content-Type': 'application/json' },
        JSON.stringify(fixtures.search)
      );
      await flush();
      expect(callback.calledWith(null, fixtures.search)).toBeTruthy();
      expect(that.requests.length).toBe(1);
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/search/?q=muse&type=track%2Cartist&limit=1'
      );
    });

    it('should search for albums', async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.searchAlbums('The Best Of Keane', callback);
      that.requests[0].respond(
        200,
        { 'Content-Type': 'application/json' },
        JSON.stringify(fixtures.search_album)
      );
      await flush();
      expect(callback.calledWith(null, fixtures.search_album)).toBeTruthy();
      expect(that.requests.length).toBe(1);
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/search/?q=The%20Best%20Of%20Keane&type=album'
      );
    });

    it('should search for artists', async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.searchArtists('David Bowie', callback);
      that.requests[0].respond(
        200,
        { 'Content-Type': 'application/json' },
        JSON.stringify(fixtures.search_artist)
      );
      await flush();
      expect(callback.calledWith(null, fixtures.search_artist)).toBeTruthy();
      expect(that.requests.length).toBe(1);
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/search/?q=David%20Bowie&type=artist'
      );
    });

    it('should search for tracks', async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.searchTracks('Mr. Brightside', callback);
      that.requests[0].respond(
        200,
        { 'Content-Type': 'application/json' },
        JSON.stringify(fixtures.search_track)
      );
      await flush();
      expect(callback.calledWith(null, fixtures.search_track)).toBeTruthy();
      expect(that.requests.length).toBe(1);
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/search/?q=Mr.%20Brightside&type=track'
      );
    });

    it('should search for playlists', async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.searchPlaylists('music', { offset: 0, limit: 5 }, callback);
      that.requests[0].respond(
        200,
        { 'Content-Type': 'application/json' },
        JSON.stringify(fixtures.search_playlist)
      );
      await flush();
      expect(callback.calledWith(null, fixtures.search_playlist)).toBeTruthy();
      expect(that.requests.length).toBe(1);
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/search/?q=music&type=playlist&offset=0&limit=5'
      );
    });

    it('should search for shows', async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.searchShows('sweden', { offset: 0, limit: 1 }, callback);
      that.requests[0].respond(
        200,
        { 'Content-Type': 'application/json' },
        JSON.stringify(fixtures.search_show)
      );
      await flush();
      expect(callback.calledWith(null, fixtures.search_show)).toBeTruthy();
      expect(that.requests.length).toBe(1);
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/search/?q=sweden&type=show&offset=0&limit=1'
      );
    });

    it('should search for episodes', async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.searchEpisodes('web performance', { offset: 0, limit: 1 }, callback);
      that.requests[0].respond(
        200,
        { 'Content-Type': 'application/json' },
        JSON.stringify(fixtures.search_episode)
      );
      await flush();
      expect(callback.calledWith(null, fixtures.search_episode)).toBeTruthy();
      expect(that.requests.length).toBe(1);
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/search/?q=web%20performance&type=episode&offset=0&limit=1'
      );
    });

    it('should get a show', async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.getShow('7qV2tMPbnZu18p2h0w6vvR', callback);
      that.requests[0].respond(
        200,
        { 'Content-Type': 'application/json' },
        JSON.stringify(fixtures.show)
      );
      await flush();
      expect(callback.calledWith(null, fixtures.show)).toBeTruthy();
      expect(that.requests.length).toBe(1);
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/shows/7qV2tMPbnZu18p2h0w6vvR'
      );
    });

    it('should get several shows', async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.getShows(
        ['5CfCWKI5pZ28U0uOzXkDHe', '5as3aKmN2k11yfDDDSrvaZ'],
        callback
      );
      that.requests[0].respond(
        200,
        { 'Content-Type': 'application/json' },
        JSON.stringify(fixtures.shows)
      );
      await flush();
      expect(callback.calledWith(null, fixtures.shows)).toBeTruthy();
      expect(that.requests.length).toBe(1);
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/shows/?ids=5CfCWKI5pZ28U0uOzXkDHe%2C5as3aKmN2k11yfDDDSrvaZ'
      );
    });

    it("should get a show's episodes", async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.getShowEpisodes(
        '7qV2tMPbnZu18p2h0w6vvR',
        { offset: 0, limit: 2 },
        callback
      );
      that.requests[0].respond(
        200,
        { 'Content-Type': 'application/json' },
        JSON.stringify(fixtures.show_episodes)
      );
      await flush();
      expect(callback.calledWith(null, fixtures.show_episodes)).toBeTruthy();
      expect(that.requests.length).toBe(1);
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/shows/7qV2tMPbnZu18p2h0w6vvR/episodes?offset=0&limit=2'
      );
    });

    it('should get an episode', async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.getEpisode('47nrkWxUkjYqkfJrAIYeAI', callback);
      that.requests[0].respond(
        200,
        { 'Content-Type': 'application/json' },
        JSON.stringify(fixtures.episode)
      );
      await flush();
      expect(callback.calledWith(null, fixtures.episode)).toBeTruthy();
      expect(that.requests.length).toBe(1);
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/episodes/47nrkWxUkjYqkfJrAIYeAI'
      );
    });

    it('should get several episodes', async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.getEpisodes(
        ['77o6BIVlYM3msb4MMIL1jH', '0Q86acNRm6V9GYx55SXKwf'],
        callback
      );
      that.requests[0].respond(
        200,
        { 'Content-Type': 'application/json' },
        JSON.stringify(fixtures.episodes)
      );
      await flush();
      expect(callback.calledWith(null, fixtures.episodes)).toBeTruthy();
      expect(that.requests.length).toBe(1);
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/episodes/?ids=77o6BIVlYM3msb4MMIL1jH%2C0Q86acNRm6V9GYx55SXKwf'
      );
    });

    it("should get user's saved shows", async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.setAccessToken('<example_access_token>');
      api.getMySavedShows({ offset: 0, limit: 2 }, callback);
      that.requests[0].respond(
        200,
        { 'Content-Type': 'application/json' },
        JSON.stringify(fixtures.user_saved_shows)
      );
      await flush();
      expect(callback.calledWith(null, fixtures.user_saved_shows)).toBeTruthy();
      expect(that.requests.length).toBe(1);
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/me/shows?offset=0&limit=2'
      );
    });

    it("should add shows to user's saved shows", async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.setAccessToken('<example_access_token>');
      api.addToMySavedShows(
        [
          '5AvwZVawapvyhJUIx71pdJ',
          '6ups0LMt1G8n81XLlkbsPo',
          '5AvwZVawapvyhJUIx71pdJ'
        ],
        callback
      );
      that.requests[0].respond(200, { 'Content-Type': 'application/json' }, '');
      await flush();
      expect(callback.calledWith(null, '')).toBeTruthy();
      expect(that.requests.length).toBe(1);
      expect(that.requests[0].url).toBe('https://api.spotify.com/v1/me/shows');
      expect(that.requests[0].method).toBe('PUT');
      expect(that.requests[0].status).toBe(200);
    });

    it("should remove shows from user's saved shows", async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.setAccessToken('<example_access_token>');
      api.removeFromMySavedShows(
        [
          '5AvwZVawapvyhJUIx71pdJ',
          '6ups0LMt1G8n81XLlkbsPo',
          '5AvwZVawapvyhJUIx71pdJ'
        ],
        callback
      );
      that.requests[0].respond(200, { 'Content-Type': 'application/json' }, '');
      await flush();
      expect(callback.calledWith(null, '')).toBeTruthy();
      expect(that.requests.length).toBe(1);
      expect(that.requests[0].url).toBe('https://api.spotify.com/v1/me/shows');
      expect(that.requests[0].method).toBe('DELETE');
      expect(that.requests[0].status).toBe(200);
    });

    it("should check if a show is in the user's saved shows", async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.setAccessToken('<example_access_token>');
      api.containsMySavedShows(
        [
          '5AvwZVawapvyhJUIx71pdJ',
          '6ups0LMt1G8n81XLlkbsPo',
          '5AvwZVawapvyhJUIx71pdJ'
        ],
        callback
      );
      that.requests[0].respond(
        200,
        { 'Content-Type': 'application/json' },
        JSON.stringify([true, true, false])
      );
      await flush();
      expect(callback.calledWith(null, [true, true, false])).toBeTruthy();
      expect(that.requests.length).toBe(1);
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/me/shows/contains?ids=5AvwZVawapvyhJUIx71pdJ%2C6ups0LMt1G8n81XLlkbsPo%2C5AvwZVawapvyhJUIx71pdJ'
      );
    });

    it('should get a track using a token', async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.setAccessToken('Some access token');
      api.getTrack('3Qm86XLflmIXVm1wcwkgDK', callback);
      that.requests[0].respond(
        200,
        { 'Content-Type': 'application/json' },
        JSON.stringify(fixtures.track)
      );
      await flush();
      expect(callback.calledWith(null, fixtures.track)).toBeTruthy();
      expect(that.requests.length).toBe(1);
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/tracks/3Qm86XLflmIXVm1wcwkgDK'
      );
      expect(that.requests[0].requestHeaders.Authorization).toBe(
        'Bearer Some access token'
      );
    });

    it('should make a request to a generic API url', async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.getGeneric(
        'https://api.spotify.com/v1/tracks/3Qm86XLflmIXVm1wcwkgDK',
        callback
      );
      that.requests[0].respond(
        200,
        { 'Content-Type': 'application/json' },
        JSON.stringify(fixtures.track)
      );
      await flush();
      expect(callback.calledWith(null, fixtures.track)).toBeTruthy();
      expect(that.requests.length).toBe(1);
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/tracks/3Qm86XLflmIXVm1wcwkgDK'
      );
    });

    it('should return an error when looking up a wrong id', async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.getAlbum('asdyi1uy', callback);
      that.requests[0].respond(
        404,
        { 'Content-Type': 'application/json' },
        JSON.stringify(fixtures.error_id_not_found)
      );
      await flush();
      expect(callback.calledWith(sinon.match(Error), null)).toBeTruthy();
      expect(that.requests.length).toBe(1);
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/albums/asdyi1uy'
      );
    });

    it('should get information about a user', async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.getUser('jmperezperez', callback);
      that.requests[0].respond(
        200,
        { 'Content-Type': 'application/json' },
        JSON.stringify(fixtures.user)
      );
      await flush();
      expect(callback.calledWith(null, fixtures.user)).toBeTruthy();
      expect(that.requests.length).toBe(1);
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/users/jmperezperez'
      );
    });

    it('should get information about a user with a "#" character and encode it properly', async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.getUser('#matze23', callback);
      expect(that.requests.length).toBe(1);
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/users/%23matze23'
      );
    });

    it('should get information about the current logged in user', async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.setAccessToken('<example_access_token>');
      api.getMe(callback);
      that.requests[0].respond(
        200,
        { 'Content-Type': 'application/json' },
        JSON.stringify(fixtures.me)
      );
      await flush();
      expect(callback.calledWith(null, fixtures.me)).toBeTruthy();
      expect(that.requests.length).toBe(1);
      expect(that.requests[0].url).toBe('https://api.spotify.com/v1/me');
    });

    it("should get user's saved tracks", async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.setAccessToken('<example_access_token>');
      api.getMySavedTracks(callback);
      that.requests[0].respond(
        200,
        { 'Content-Type': 'application/json' },
        JSON.stringify(fixtures.user_saved_tracks)
      );
      await flush();
      expect(
        callback.calledWith(null, fixtures.user_saved_tracks)
      ).toBeTruthy();
      expect(that.requests.length).toBe(1);
      expect(that.requests[0].url).toBe('https://api.spotify.com/v1/me/tracks');
    });

    it("should add tracks to user's saved tracks", async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.setAccessToken('<example_access_token>');
      api.addToMySavedTracks(
        ['1ryJP6qCpF1mBv0vXS8fyq', '5pRgDDjJcxaYwpsRJBoVXr'],
        callback
      );
      that.requests[0].respond(200, { 'Content-Type': 'application/json' }, '');
      await flush();
      expect(callback.calledWith(null, '')).toBeTruthy();
      expect(that.requests.length).toBe(1);
      expect(that.requests[0].url).toBe('https://api.spotify.com/v1/me/tracks');
      expect(that.requests[0].method).toBe('PUT');
      expect(that.requests[0].status).toBe(200);
    });

    it("should remove tracks from user's saved tracks", async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.setAccessToken('<example_access_token>');
      api.removeFromMySavedTracks(
        ['1ryJP6qCpF1mBv0vXS8fyq', '5pRgDDjJcxaYwpsRJBoVXr'],
        callback
      );
      that.requests[0].respond(200, { 'Content-Type': 'application/json' }, '');
      await flush();
      expect(callback.calledWith(null, '')).toBeTruthy();
      expect(that.requests.length).toBe(1);
      expect(that.requests[0].url).toBe('https://api.spotify.com/v1/me/tracks');
      expect(that.requests[0].method).toBe('DELETE');
      expect(that.requests[0].status).toBe(200);
    });

    it("should check if a track is in the user's saved tracks", async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.setAccessToken('<example_access_token>');
      api.containsMySavedTracks(
        ['1ryJP6qCpF1mBv0vXS8fyq', '5pRgDDjJcxaYwpsRJBoVXr'],
        callback
      );
      that.requests[0].respond(
        200,
        { 'Content-Type': 'application/json' },
        JSON.stringify([true, true])
      );
      await flush();
      expect(callback.calledWith(null, [true, true])).toBeTruthy();
      expect(that.requests.length).toBe(1);
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/me/tracks/contains?ids=1ryJP6qCpF1mBv0vXS8fyq%2C5pRgDDjJcxaYwpsRJBoVXr'
      );
    });

    it("should get user's saved albums", async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.setAccessToken('<example_access_token>');
      api.getMySavedAlbums(callback);
      that.requests[0].respond(
        200,
        { 'Content-Type': 'application/json' },
        JSON.stringify(fixtures.user_saved_albums)
      );
      await flush();
      expect(
        callback.calledWith(null, fixtures.user_saved_albums)
      ).toBeTruthy();
      expect(that.requests.length).toBe(1);
      expect(that.requests[0].url).toBe('https://api.spotify.com/v1/me/albums');
    });

    it("should add albums to user's saved albums", async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.setAccessToken('<example_access_token>');
      api.addToMySavedAlbums(
        ['1WDA6r4advRJalp0gJCoXv', '088HGHE7BhAMAy9fAApAGP'],
        callback
      );
      that.requests[0].respond(200, { 'Content-Type': 'application/json' }, '');
      await flush();
      expect(callback.calledWith(null, '')).toBeTruthy();
      expect(that.requests.length).toBe(1);
      expect(that.requests[0].url).toBe('https://api.spotify.com/v1/me/albums');
      expect(that.requests[0].method).toBe('PUT');
      expect(that.requests[0].status).toBe(200);
    });

    it("should remove albums from user's saved albums", async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.setAccessToken('<example_access_token>');
      api.removeFromMySavedAlbums(
        ['1WDA6r4advRJalp0gJCoXv', '088HGHE7BhAMAy9fAApAGP'],
        callback
      );
      that.requests[0].respond(200, { 'Content-Type': 'application/json' }, '');
      await flush();
      expect(callback.calledWith(null, '')).toBeTruthy();
      expect(that.requests.length).toBe(1);
      expect(that.requests[0].url).toBe('https://api.spotify.com/v1/me/albums');
      expect(that.requests[0].method).toBe('DELETE');
      expect(that.requests[0].status).toBe(200);
    });

    it("should check if a album is in the user's saved albums", async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.setAccessToken('<example_access_token>');
      api.containsMySavedAlbums(
        ['1WDA6r4advRJalp0gJCoXv', '088HGHE7BhAMAy9fAApAGP'],
        callback
      );
      that.requests[0].respond(
        200,
        { 'Content-Type': 'application/json' },
        JSON.stringify([true, true])
      );
      await flush();
      expect(callback.calledWith(null, [true, true])).toBeTruthy();
      expect(that.requests.length).toBe(1);
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/me/albums/contains?ids=1WDA6r4advRJalp0gJCoXv%2C088HGHE7BhAMAy9fAApAGP'
      );
    });

    it("should get user's top artists", async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.setAccessToken('<example_access_token>');
      api.getMyTopArtists({ limit: 5 }, callback);
      that.requests[0].respond(
        200,
        { 'Content-Type': 'application/json' },
        JSON.stringify(fixtures.user_top_artists)
      );
      await flush();
      expect(callback.calledWith(null, fixtures.user_top_artists)).toBeTruthy();
      expect(that.requests.length).toBe(1);
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/me/top/artists?limit=5'
      );
    });

    it("should get user's top tracks", async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.setAccessToken('<example_access_token>');
      api.getMyTopTracks({ limit: 5 }, callback);
      that.requests[0].respond(
        200,
        { 'Content-Type': 'application/json' },
        JSON.stringify(fixtures.user_top_tracks)
      );
      await flush();
      expect(callback.calledWith(null, fixtures.user_top_tracks)).toBeTruthy();
      expect(that.requests.length).toBe(1);
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/me/top/tracks?limit=5'
      );
    });

    it("should get user's recently played tracks", async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.setAccessToken('<example_access_token>');
      api.getMyRecentlyPlayedTracks({ limit: 2 }, callback);
      that.requests[0].respond(
        200,
        { 'Content-Type': 'application/json' },
        JSON.stringify(fixtures.recently_played_tracks)
      );
      await flush();
      expect(
        callback.calledWith(null, fixtures.recently_played_tracks)
      ).toBeTruthy();
      expect(that.requests.length).toBe(1);
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/me/player/recently-played?limit=2'
      );
    });

    it("should get user's playlists", async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.setAccessToken('<example_access_token>');
      api.getUserPlaylists('a_user', callback);
      that.requests[0].respond(
        200,
        { 'Content-Type': 'application/json' },
        JSON.stringify(fixtures.user_playlists)
      );
      await flush();
      expect(callback.calledWith(null, fixtures.user_playlists)).toBeTruthy();
      expect(that.requests.length).toBe(1);
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/users/a_user/playlists'
      );
    });

    it("should get current user's playlists", async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.setAccessToken('<example_access_token>');
      api.getUserPlaylists(callback);
      that.requests[0].respond(
        200,
        { 'Content-Type': 'application/json' },
        JSON.stringify(fixtures.user_playlists)
      );
      await flush();
      expect(callback.calledWith(null, fixtures.user_playlists)).toBeTruthy();
      expect(that.requests.length).toBe(1);
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/me/playlists'
      );
    });

    it("should get current user's playlists with options", async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.setAccessToken('<example_access_token>');
      api.getUserPlaylists({ limit: 10, offset: 50 }, callback);
      that.requests[0].respond(
        200,
        { 'Content-Type': 'application/json' },
        JSON.stringify(fixtures.user_playlists)
      );
      await flush();
      expect(callback.calledWith(null, fixtures.user_playlists)).toBeTruthy();
      expect(that.requests.length).toBe(1);
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/me/playlists?limit=10&offset=50'
      );
    });

    it('should get a playlist', async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.setAccessToken('<example_access_token>');
      api.getPlaylist('7Kud0O2IdWLbEGgvBkW9di', callback);
      that.requests[0].respond(
        200,
        { 'Content-Type': 'application/json' },
        JSON.stringify(fixtures.playlist)
      );
      await flush();
      expect(callback.calledWith(null, fixtures.playlist)).toBeTruthy();
      expect(that.requests.length).toBe(1);
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/playlists/7Kud0O2IdWLbEGgvBkW9di'
      );
    });

    it('should get the tracks of a playlist', async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.setAccessToken('<example_access_token>');
      api.getPlaylistTracks('0EIVqzEcrY2a8vO0AUJar2', callback);
      that.requests[0].respond(
        200,
        { 'Content-Type': 'application/json' },
        JSON.stringify(fixtures.playlist_tracks)
      );
      await flush();
      expect(callback.calledWith(null, fixtures.playlist_tracks)).toBeTruthy();
      expect(that.requests.length).toBe(1);
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/playlists/0EIVqzEcrY2a8vO0AUJar2/tracks'
      );
    });

    it('should get cover image of a playlist', async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.setAccessToken('<example_access_token>');
      api.getPlaylistCoverImage('3cEYpjA9oz9GiPac4AsH4n', callback);
      that.requests[0].respond(
        200,
        { 'Content-Type': 'application/json' },
        JSON.stringify(fixtures.playlist_cover_image)
      );
      await flush();
      expect(
        callback.calledWith(null, fixtures.playlist_cover_image)
      ).toBeTruthy();
      expect(that.requests.length).toBe(1);
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/playlists/3cEYpjA9oz9GiPac4AsH4n/images'
      );
    });

    it('should create a playlist', async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.setAccessToken('<example_access_token>');
      api.createPlaylist(
        'a_user',
        { name: 'A name for the playlist' },
        callback
      );
      that.requests[0].respond(
        200,
        { 'Content-Type': 'application/json' },
        JSON.stringify(fixtures.user_new_playlist)
      );
      await flush();
      expect(
        callback.calledWith(null, fixtures.user_new_playlist)
      ).toBeTruthy();
      expect(that.requests.length).toBe(1);
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/users/a_user/playlists'
      );
    });

    it("should update a playlist's details", async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.setAccessToken('<example_access_token>');
      api.changePlaylistDetails(
        '7Kud0O2IdWLbEGgvBkW9di',
        {
          name: 'A NEW name for the playlist',
          public: false
        },
        callback
      );
      that.requests[0].respond(200, { 'Content-Type': 'application/json' }, '');
      await flush();
      expect(callback.calledWith(null, '')).toBeTruthy();
      expect(that.requests.length).toBe(1);
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/playlists/7Kud0O2IdWLbEGgvBkW9di'
      );
    });

    it('should add tracks to a playlist', async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.setAccessToken('<example_access_token>');
      api.addTracksToPlaylist(
        '7Kud0O2IdWLbEGgvBkW9di',
        ['spotify:track:2Oehrcv4Kov0SuIgWyQY9e'],
        callback
      );
      that.requests[0].respond(201, { 'Content-Type': 'application/json' }, '');
      await flush();
      expect(callback.calledWith(null, '')).toBeTruthy();
      expect(that.requests.length).toBe(1);
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/playlists/7Kud0O2IdWLbEGgvBkW9di/tracks'
      );
      expect(that.requests[0].requestBody).toBe(
        JSON.stringify({
          uris: ['spotify:track:2Oehrcv4Kov0SuIgWyQY9e']
        })
      );
    });

    it('should add tracks to a playlist, specifying position', async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.setAccessToken('<example_access_token>');
      api.addTracksToPlaylist(
        '7Kud0O2IdWLbEGgvBkW9di',
        ['spotify:track:2Oehrcv4Kov0SuIgWyQY9e'],
        { position: 0 },
        callback
      );
      that.requests[0].respond(201, { 'Content-Type': 'application/json' }, '');
      await flush();
      expect(callback.calledWith(null, '')).toBeTruthy();
      expect(that.requests.length).toBe(1);
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/playlists/7Kud0O2IdWLbEGgvBkW9di/tracks?position=0'
      );
      expect(that.requests[0].requestBody).toBe(
        JSON.stringify({
          uris: ['spotify:track:2Oehrcv4Kov0SuIgWyQY9e']
        })
      );
    });

    it('should remove tracks from a playlist', async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.setAccessToken('<example_access_token>');
      api.removeTracksFromPlaylist(
        '7Kud0O2IdWLbEGgvBkW9di',
        ['spotify:track:2Oehrcv4Kov0SuIgWyQY9e'],
        callback
      );
      that.requests[0].respond(200, { 'Content-Type': 'application/json' }, '');
      await flush();
      expect(callback.calledWith(null, '')).toBeTruthy();
      expect(that.requests.length).toBe(1);
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/playlists/7Kud0O2IdWLbEGgvBkW9di/tracks'
      );
      expect(that.requests[0].method).toBe('DELETE');
      expect(that.requests[0].status).toBe(200);
      expect(that.requests[0].requestBody).toBe(
        JSON.stringify({
          tracks: [{ uri: 'spotify:track:2Oehrcv4Kov0SuIgWyQY9e' }]
        })
      );
    });

    it('should remove tracks from a playlist specifying a position', async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.setAccessToken('<example_access_token>');
      api.removeTracksFromPlaylist(
        '7Kud0O2IdWLbEGgvBkW9di',
        [{ uri: 'spotify:track:2Oehrcv4Kov0SuIgWyQY9e', positions: [6] }],
        callback
      );
      that.requests[0].respond(200, { 'Content-Type': 'application/json' }, '');
      await flush();
      expect(callback.calledWith(null, '')).toBeTruthy();
      expect(that.requests.length).toBe(1);
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/playlists/7Kud0O2IdWLbEGgvBkW9di/tracks'
      );
      expect(that.requests[0].method).toBe('DELETE');
      expect(that.requests[0].status).toBe(200);
      expect(that.requests[0].requestBody).toBe(
        JSON.stringify({
          tracks: [
            {
              uri: 'spotify:track:2Oehrcv4Kov0SuIgWyQY9e',
              positions: [6]
            }
          ]
        })
      );
    });

    it('should remove tracks from a playlist using a snapshot id', async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.setAccessToken('<example_access_token>');
      api.removeTracksFromPlaylistWithSnapshotId(
        '7Kud0O2IdWLbEGgvBkW9di',
        ['spotify:track:2Oehrcv4Kov0SuIgWyQY9e'],
        'AsNaPsHoTiD',
        callback
      );
      that.requests[0].respond(200, { 'Content-Type': 'application/json' }, '');
      await flush();
      expect(callback.calledWith(null, '')).toBeTruthy();
      expect(that.requests.length).toBe(1);
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/playlists/7Kud0O2IdWLbEGgvBkW9di/tracks'
      );
      expect(that.requests[0].method).toBe('DELETE');
      expect(that.requests[0].status).toBe(200);
      expect(that.requests[0].requestBody).toBe(
        JSON.stringify({
          tracks: [{ uri: 'spotify:track:2Oehrcv4Kov0SuIgWyQY9e' }],
          snapshot_id: 'AsNaPsHoTiD'
        })
      );
    });

    it('should remove tracks from a playlist using a snapshot id specifying a position', async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.setAccessToken('<example_access_token>');
      api.removeTracksFromPlaylistWithSnapshotId(
        '7Kud0O2IdWLbEGgvBkW9di',
        [{ uri: 'spotify:track:2Oehrcv4Kov0SuIgWyQY9e', positions: [6] }],
        'AsNaPsHoTiD',
        callback
      );
      that.requests[0].respond(200, { 'Content-Type': 'application/json' }, '');
      await flush();
      expect(callback.calledWith(null, '')).toBeTruthy();
      expect(that.requests.length).toBe(1);
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/playlists/7Kud0O2IdWLbEGgvBkW9di/tracks'
      );
      expect(that.requests[0].method).toBe('DELETE');
      expect(that.requests[0].status).toBe(200);
      expect(that.requests[0].requestBody).toBe(
        JSON.stringify({
          tracks: [
            {
              uri: 'spotify:track:2Oehrcv4Kov0SuIgWyQY9e',
              positions: [6]
            }
          ],
          snapshot_id: 'AsNaPsHoTiD'
        })
      );
    });

    it('should remove tracks from a playlist specifying just their positions and snapshot id', async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.setAccessToken('<example_access_token>');
      api.removeTracksFromPlaylistInPositions(
        '7Kud0O2IdWLbEGgvBkW9di',
        [0, 1, 3, 9],
        'AsNaPsHoTiD',
        callback
      );
      that.requests[0].respond(200, { 'Content-Type': 'application/json' }, '');
      await flush();
      expect(callback.calledWith(null, '')).toBeTruthy();
      expect(that.requests.length).toBe(1);
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/playlists/7Kud0O2IdWLbEGgvBkW9di/tracks'
      );
      expect(that.requests[0].method).toBe('DELETE');
      expect(that.requests[0].status).toBe(200);
      expect(that.requests[0].requestBody).toBe(
        JSON.stringify({
          positions: [0, 1, 3, 9],
          snapshot_id: 'AsNaPsHoTiD'
        })
      );
    });

    it('should replace the tracks in a playlist', async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.setAccessToken('<example_access_token>');
      api.replaceTracksInPlaylist(
        '7Kud0O2IdWLbEGgvBkW9di',
        ['spotify:track:2Oehrcv4Kov0SuIgWyQY9e'],
        callback
      );
      that.requests[0].respond(200, { 'Content-Type': 'application/json' }, '');
      await flush();
      expect(callback.calledWith(null, '')).toBeTruthy();
      expect(that.requests.length).toBe(1);
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/playlists/7Kud0O2IdWLbEGgvBkW9di/tracks'
      );
      expect(that.requests[0].method).toBe('PUT');
      expect(that.requests[0].status).toBe(200);
      expect(that.requests[0].requestBody).toBe(
        JSON.stringify({
          uris: ['spotify:track:2Oehrcv4Kov0SuIgWyQY9e']
        })
      );
    });

    it('should reorder tracks in a playlist', async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.setAccessToken('<example_access_token>');
      api.reorderTracksInPlaylist('7Kud0O2IdWLbEGgvBkW9di', 1, 3, callback);
      that.requests[0].respond(
        200,
        { 'Content-Type': 'application/json' },
        JSON.stringify({ snapshot_id: 'AsNaPsHoTiD' })
      );
      await flush();
      expect(
        callback.calledWith(null, { snapshot_id: 'AsNaPsHoTiD' })
      ).toBeTruthy();
      expect(that.requests.length).toBe(1);
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/playlists/7Kud0O2IdWLbEGgvBkW9di/tracks'
      );
      expect(that.requests[0].method).toBe('PUT');
      expect(that.requests[0].status).toBe(200);
      expect(that.requests[0].requestBody).toBe(
        JSON.stringify({
          range_start: 1,
          insert_before: 3
        })
      );
    });

    it('should reorder tracks in a playlist with optional parameters', async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.setAccessToken('<example_access_token>');
      api.reorderTracksInPlaylist(
        '7Kud0O2IdWLbEGgvBkW9di',
        1,
        3,
        { range_length: 2 },
        callback
      );
      that.requests[0].respond(
        200,
        { 'Content-Type': 'application/json' },
        JSON.stringify({ snapshot_id: 'AsNaPsHoTiD' })
      );
      await flush();
      expect(
        callback.calledWith(null, { snapshot_id: 'AsNaPsHoTiD' })
      ).toBeTruthy();
      expect(that.requests.length).toBe(1);
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/playlists/7Kud0O2IdWLbEGgvBkW9di/tracks'
      );
      expect(that.requests[0].method).toBe('PUT');
      expect(that.requests[0].status).toBe(200);
      expect(that.requests[0].requestBody).toBe(
        JSON.stringify({
          range_start: 1,
          insert_before: 3,
          range_length: 2
        })
      );
    });

    it('should upload a custom playlist cover image', async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      var imageDataWithEncoding =
        'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2';
      var imageDataWithoutEncoding = '/9j/4AAQSkZJRgABAQAAAQABAAD/2';
      api.setAccessToken('<example_access_token>');
      api.uploadCustomPlaylistCoverImage(
        '7Kud0O2IdWLbEGgvBkW9di',
        imageDataWithEncoding,
        callback
      );
      that.requests[0].respond(202);
      await flush();
      expect(that.requests.length).toBe(1);
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/playlists/7Kud0O2IdWLbEGgvBkW9di/images'
      );
      expect(that.requests[0].method).toBe('PUT');
      expect(that.requests[0].status).toBe(202);
      expect(
        that.requests[0].requestHeaders['Content-Type'].includes('image/jpeg')
      ).toBe(true);
      expect(that.requests[0].requestBody).toBe(imageDataWithoutEncoding);
    });

    it('should get featured playlists', async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.getFeaturedPlaylists(
        {
          locale: 'sv_SE',
          country: 'SE',
          timestamp: '2014-10-23T09:00:00'
        },
        callback
      );
      that.requests[0].respond(
        200,
        { 'Content-Type': 'application/json' },
        JSON.stringify(fixtures.featured_playlists)
      );
      await flush();
      expect(
        callback.calledWith(null, fixtures.featured_playlists)
      ).toBeTruthy();
      expect(that.requests.length).toBe(1);
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/browse/featured-playlists?locale=sv_SE&country=SE&timestamp=2014-10-23T09%3A00%3A00'
      );
    });

    it('should get new releases', async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.getNewReleases({ country: 'SE' }, callback);
      that.requests[0].respond(
        200,
        { 'Content-Type': 'application/json' },
        JSON.stringify(fixtures.new_releases)
      );
      await flush();
      expect(callback.calledWith(null, fixtures.new_releases)).toBeTruthy();
      expect(that.requests.length).toBe(1);
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/browse/new-releases?country=SE'
      );
    });

    it('should get list of categories', async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.getCategories(
        {
          locale: 'sv_SE',
          country: 'SE'
        },
        callback
      );
      that.requests[0].respond(
        200,
        { 'Content-Type': 'application/json' },
        JSON.stringify(fixtures.browse_categories)
      );
      await flush();
      expect(
        callback.calledWith(null, fixtures.browse_categories)
      ).toBeTruthy();
      expect(that.requests.length).toBe(1);
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/browse/categories?locale=sv_SE&country=SE'
      );
    });

    it('should get the dinner category', async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.getCategory(
        'dinner',
        {
          locale: 'sv_SE',
          country: 'SE'
        },
        callback
      );
      that.requests[0].respond(
        200,
        { 'Content-Type': 'application/json' },
        JSON.stringify(fixtures.category)
      );
      await flush();
      expect(callback.calledWith(null, fixtures.category)).toBeTruthy();
      expect(that.requests.length).toBe(1);
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/browse/categories/dinner?locale=sv_SE&country=SE'
      );
    });

    it('should get the dinner category playlists', async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.getCategoryPlaylists(
        'dinner',
        {
          country: 'SE'
        },
        callback
      );
      that.requests[0].respond(
        200,
        { 'Content-Type': 'application/json' },
        JSON.stringify(fixtures.category_playlists)
      );
      await flush();
      expect(
        callback.calledWith(null, fixtures.category_playlists)
      ).toBeTruthy();
      expect(that.requests.length).toBe(1);
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/browse/categories/dinner/playlists?country=SE'
      );
    });

    it('should follow several other users', async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.followUsers(['userid01', 'userid02'], callback);
      that.requests[0].respond(204);
      await flush();
      expect(that.requests[0].method).toBe('PUT');
      expect(callback.calledWith(null, '')).toBeTruthy();
      expect(that.requests.length).toBe(1);
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/me/following/?ids=userid01%2Cuserid02&type=user'
      );
    });

    it('should check whether a user is following several other users', async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.isFollowingUsers(['userid01', 'userid02'], callback);
      that.requests[0].respond(
        200,
        { 'Content-Type': 'application/json' },
        JSON.stringify(fixtures.follow_is_following_users)
      );
      await flush();
      expect(
        callback.calledWith(null, fixtures.follow_is_following_users)
      ).toBeTruthy();
      expect(that.requests.length).toBe(1);
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/me/following/contains?ids=userid01%2Cuserid02&type=user'
      );
    });

    it('should unfollow several other users', async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.unfollowUsers(['userid01', 'userid02'], callback);
      that.requests[0].respond(204);
      await flush();
      expect(that.requests[0].method).toBe('DELETE');
      expect(callback.calledWith(null, '')).toBeTruthy();
      expect(that.requests.length).toBe(1);
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/me/following/?ids=userid01%2Cuserid02&type=user'
      );
    });

    it('should follow artists', async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.followArtists(['artistid01', 'artistid02'], callback);
      that.requests[0].respond(204);
      await flush();
      expect(that.requests[0].method).toBe('PUT');
      expect(callback.calledWith(null, '')).toBeTruthy();
      expect(that.requests.length).toBe(1);
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/me/following/?ids=artistid01%2Cartistid02&type=artist'
      );
    });

    it('should check whether a user is following several other artists', async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.isFollowingArtists(['artistid01'], callback);
      that.requests[0].respond(
        200,
        { 'Content-Type': 'application/json' },
        JSON.stringify(fixtures.follow_is_following_artists)
      );
      await flush();
      expect(
        callback.calledWith(null, fixtures.follow_is_following_artists)
      ).toBeTruthy();
      expect(that.requests.length).toBe(1);
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/me/following/contains?ids=artistid01&type=artist'
      );
    });

    it('should unfollow several artists', async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.unfollowArtists(['artistid01', 'artistid02'], callback);
      that.requests[0].respond(204);
      await flush();
      expect(that.requests[0].method).toBe('DELETE');
      expect(callback.calledWith(null, '')).toBeTruthy();
      expect(that.requests.length).toBe(1);
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/me/following/?ids=artistid01%2Cartistid02&type=artist'
      );
    });

    it('should follow a playlist publicly', async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.followPlaylist('2ujjMpFriZ2nayLmrD1Jgl', callback);
      that.requests[0].respond(200);
      await flush();
      expect(that.requests[0].method).toBe('PUT');
      expect(callback.calledWith(null, '')).toBeTruthy();
      expect(that.requests.length).toBe(1);
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/playlists/2ujjMpFriZ2nayLmrD1Jgl/followers'
      );
    });

    it('should follow a playlist privately', async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.followPlaylist('2ujjMpFriZ2nayLmrD1Jgl', { public: false }, callback);
      that.requests[0].respond(200);
      await flush();
      expect(that.requests[0].method).toBe('PUT');
      expect(callback.calledWith(null, '')).toBeTruthy();
      expect(that.requests.length).toBe(1);
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/playlists/2ujjMpFriZ2nayLmrD1Jgl/followers'
      );
    });

    it('should check whether users are following a playlist', async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.areFollowingPlaylist(
        '2ujjMpFriZ2nayLmrD1Jgl',
        ['userid01', 'userid02'],
        callback
      );
      that.requests[0].respond(
        200,
        { 'Content-Type': 'application/json' },
        JSON.stringify(fixtures.follow_are_following_playlist)
      );
      await flush();
      expect(that.requests[0].method).toBe('GET');
      expect(
        callback.calledWith(null, fixtures.follow_are_following_playlist)
      ).toBeTruthy();
      expect(that.requests.length).toBe(1);
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/playlists/2ujjMpFriZ2nayLmrD1Jgl/followers/contains?ids=userid01%2Cuserid02'
      );
    });

    it('should unfollow a playlist', async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.unfollowPlaylist('2ujjMpFriZ2nayLmrD1Jgl', callback);
      that.requests[0].respond(200);
      await flush();
      expect(that.requests[0].method).toBe('DELETE');
      expect(callback.calledWith(null, '')).toBeTruthy();
      expect(that.requests.length).toBe(1);
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/playlists/2ujjMpFriZ2nayLmrD1Jgl/followers'
      );
    });

    it('should get followed artists', async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.getFollowedArtists(callback);
      that.requests[0].respond(
        200,
        { 'Content-Type': 'application/json' },
        JSON.stringify(fixtures.followed_artists)
      );
      await flush();
      expect(that.requests[0].method).toBe('GET');
      expect(callback.calledWith(null, fixtures.followed_artists)).toBeTruthy();
      expect(that.requests.length).toBe(1);
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/me/following?type=artist'
      );
    });

    it('should get the audio features for a track', async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.getAudioFeaturesForTrack('3Qm86XLflmIXVm1wcwkgDK', callback);
      that.requests[0].respond(
        200,
        { 'Content-Type': 'application/json' },
        JSON.stringify(fixtures.track_audio_features)
      );
      await flush();
      expect(that.requests[0].method).toBe('GET');
      expect(
        callback.calledWith(null, fixtures.track_audio_features)
      ).toBeTruthy();
      expect(that.requests.length).toBe(1);
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/audio-features/3Qm86XLflmIXVm1wcwkgDK'
      );
    });

    it('should get the audio features for several tracks', async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.getAudioFeaturesForTracks(['3Qm86XLflmIXVm1wcwkgDK'], callback);
      that.requests[0].respond(
        200,
        { 'Content-Type': 'application/json' },
        JSON.stringify(fixtures.tracks_audio_features)
      );
      await flush();
      expect(that.requests[0].method).toBe('GET');
      expect(
        callback.calledWith(null, fixtures.tracks_audio_features)
      ).toBeTruthy();
      expect(that.requests.length).toBe(1);
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/audio-features?ids=3Qm86XLflmIXVm1wcwkgDK'
      );
    });

    it('should get the audio analysis for a track', async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.getAudioAnalysisForTrack('3Qm86XLflmIXVm1wcwkgDK', callback);
      that.requests[0].respond(
        200,
        { 'Content-Type': 'application/json' },
        JSON.stringify(fixtures.track_audio_analysis)
      );
      await flush();
      expect(that.requests[0].method).toBe('GET');
      expect(
        callback.calledWith(null, fixtures.track_audio_analysis)
      ).toBeTruthy();
      expect(that.requests.length).toBe(1);
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/audio-analysis/3Qm86XLflmIXVm1wcwkgDK'
      );
    });

    it('should get recommendations', async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.getRecommendations(
        {
          min_energy: 0.4,
          market: 'ES',
          seed_artists: ['6mfK6Q2tzLMEchAr0e9Uzu', '4DYFVNKZ1uixa6SQTvzQwJ'],
          limit: 5,
          min_popularity: 50
        },
        callback
      );
      that.requests[0].respond(
        200,
        { 'Content-Type': 'application/json' },
        JSON.stringify(fixtures.recommendations)
      );
      await flush();
      expect(that.requests[0].method).toBe('GET');
      expect(callback.calledWith(null, fixtures.recommendations)).toBeTruthy();
      expect(that.requests.length).toBe(1);
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/recommendations?min_energy=0.4&market=ES&seed_artists=6mfK6Q2tzLMEchAr0e9Uzu%2C4DYFVNKZ1uixa6SQTvzQwJ&limit=5&min_popularity=50'
      );
    });

    it('should get available genre seeds', async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.getAvailableGenreSeeds(callback);
      that.requests[0].respond(
        200,
        { 'Content-Type': 'application/json' },
        JSON.stringify(fixtures.genre_seeds)
      );
      await flush();
      expect(that.requests[0].method).toBe('GET');
      expect(callback.calledWith(null, fixtures.genre_seeds)).toBeTruthy();
      expect(that.requests.length).toBe(1);
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/recommendations/available-genre-seeds'
      );
    });

    it('should get available devices', async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.getMyDevices(callback);
      that.requests[0].respond(
        200,
        { 'Content-Type': 'application/json' },
        JSON.stringify(fixtures.available_devices)
      );
      await flush();
      expect(that.requests[0].method).toBe('GET');
      expect(
        callback.calledWith(null, fixtures.available_devices)
      ).toBeTruthy();
      expect(that.requests.length).toBe(1);
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/me/player/devices'
      );
    });

    it('should get current playback', async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.getMyCurrentPlaybackState(callback);
      that.requests[0].respond(
        200,
        { 'Content-Type': 'application/json' },
        JSON.stringify(fixtures.current_playback)
      );
      await flush();
      expect(that.requests[0].method).toBe('GET');
      expect(callback.calledWith(null, fixtures.current_playback)).toBeTruthy();
      expect(that.requests.length).toBe(1);
      expect(that.requests[0].url).toBe('https://api.spotify.com/v1/me/player');
    });

    it('should get current playing track', async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.getMyCurrentPlayingTrack(callback);
      that.requests[0].respond(
        200,
        { 'Content-Type': 'application/json' },
        JSON.stringify(fixtures.current_playing_track)
      );
      await flush();
      expect(that.requests[0].method).toBe('GET');
      expect(
        callback.calledWith(null, fixtures.current_playing_track)
      ).toBeTruthy();
      expect(that.requests.length).toBe(1);
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/me/player/currently-playing'
      );
    });

    it('should transfer playback', async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.transferMyPlayback(['my_device_id'], callback);
      that.requests[0].respond(204);
      await flush();
      expect(that.requests[0].method).toBe('PUT');
      expect(callback.calledWith(null, '')).toBeTruthy();
      expect(that.requests.length).toBe(1);
      expect(that.requests[0].url).toBe('https://api.spotify.com/v1/me/player');
    });

    it('should play', async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.play(callback);
      that.requests[0].respond(204);
      await flush();
      expect(that.requests[0].method).toBe('PUT');
      expect(callback.calledWith(null, '')).toBeTruthy();
      expect(that.requests.length).toBe(1);
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/me/player/play'
      );
    });

    it('should play on a certain device', async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.play(
        {
          device_id: 'my_device_id',
          context_uri: 'spotify:album:xxx',
          position_ms: 2000
        },
        callback
      );
      that.requests[0].respond(204);
      await flush();
      expect(that.requests[0].method).toBe('PUT');
      expect(callback.calledWith(null, '')).toBeTruthy();
      expect(that.requests.length).toBe(1);
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/me/player/play?device_id=my_device_id'
      );
      expect(that.requests[0].requestBody).toBe(
        JSON.stringify({
          context_uri: 'spotify:album:xxx',
          position_ms: 2000
        })
      );
    });

    it('should queue a track', async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.queue('spotify:track:2Oehrcv4Kov0SuIgWyQY9e', {}, callback);
      that.requests[0].respond(204);
      await flush();
      expect(that.requests[0].method).toBe('POST');
      expect(callback.calledWith(null, '')).toBeTruthy();
      expect(that.requests.length).toBe(1);
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/me/player/queue?uri=spotify%3Atrack%3A2Oehrcv4Kov0SuIgWyQY9e'
      );
    });

    it('should queue a track on a certain device', async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.queue(
        'spotify:track:2Oehrcv4Kov0SuIgWyQY9e',
        {
          device_id: 'my_device_id'
        },
        callback
      );
      that.requests[0].respond(204);
      await flush();
      expect(that.requests[0].method).toBe('POST');
      expect(callback.calledWith(null, '')).toBeTruthy();
      expect(that.requests.length).toBe(1);
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/me/player/queue?uri=spotify%3Atrack%3A2Oehrcv4Kov0SuIgWyQY9e&device_id=my_device_id'
      );
    });

    it('should pause', async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.pause({ device_id: 'my_device_id' }, callback);
      that.requests[0].respond(204);
      await flush();
      expect(that.requests[0].method).toBe('PUT');
      expect(callback.calledWith(null, '')).toBeTruthy();
      expect(that.requests.length).toBe(1);
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/me/player/pause?device_id=my_device_id'
      );
    });

    it('should skip to next', async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.skipToNext({ device_id: 'my_device_id' }, callback);
      that.requests[0].respond(204);
      await flush();
      expect(that.requests[0].method).toBe('POST');
      expect(callback.calledWith(null, '')).toBeTruthy();
      expect(that.requests.length).toBe(1);
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/me/player/next?device_id=my_device_id'
      );
    });

    it('should skip to previous', async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.skipToPrevious({ device_id: 'my_device_id' }, callback);
      that.requests[0].respond(204);
      await flush();
      expect(that.requests[0].method).toBe('POST');
      expect(callback.calledWith(null, '')).toBeTruthy();
      expect(that.requests.length).toBe(1);
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/me/player/previous?device_id=my_device_id'
      );
    });

    it('should seek', async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.seek(2000, callback);
      that.requests[0].respond(204);
      await flush();
      expect(that.requests[0].method).toBe('PUT');
      expect(callback.calledWith(null, '')).toBeTruthy();
      expect(that.requests.length).toBe(1);
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/me/player/seek?position_ms=2000'
      );
    });

    it('should seek on a certain device', async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.seek(2000, { device_id: 'my_device_id' }, callback);
      that.requests[0].respond(204);
      await flush();
      expect(that.requests[0].method).toBe('PUT');
      expect(callback.calledWith(null, '')).toBeTruthy();
      expect(that.requests.length).toBe(1);
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/me/player/seek?position_ms=2000&device_id=my_device_id'
      );
    });

    it('should set repeat', async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.setRepeat('track', { device_id: 'my_device_id' }, callback);
      that.requests[0].respond(204);
      await flush();
      expect(that.requests[0].method).toBe('PUT');
      expect(callback.calledWith(null, '')).toBeTruthy();
      expect(that.requests.length).toBe(1);
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/me/player/repeat?state=track&device_id=my_device_id'
      );
    });

    it('should unset repeat', async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.setRepeat('off', { device_id: 'my_device_id' }, callback);
      that.requests[0].respond(204);
      await flush();
      expect(that.requests[0].method).toBe('PUT');
      expect(callback.calledWith(null, '')).toBeTruthy();
      expect(that.requests.length).toBe(1);
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/me/player/repeat?state=off&device_id=my_device_id'
      );
    });

    it('should set volume', async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.setVolume(80, { device_id: 'my_device_id' }, callback);
      that.requests[0].respond(204);
      await flush();
      expect(that.requests[0].method).toBe('PUT');
      expect(callback.calledWith(null, '')).toBeTruthy();
      expect(that.requests.length).toBe(1);
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/me/player/volume?volume_percent=80&device_id=my_device_id'
      );
    });

    it('should set shuffle', async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.setShuffle(true, { device_id: 'my_device_id' }, callback);
      that.requests[0].respond(204);
      await flush();
      expect(that.requests[0].method).toBe('PUT');
      expect(callback.calledWith(null, '')).toBeTruthy();
      expect(that.requests.length).toBe(1);
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/me/player/shuffle?state=true&device_id=my_device_id'
      );
    });

    it('should unset shuffle', async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.setShuffle(false, { device_id: 'my_device_id' }, callback);
      that.requests[0].respond(204);
      await flush();
      expect(that.requests[0].method).toBe('PUT');
      expect(callback.calledWith(null, '')).toBeTruthy();
      expect(that.requests.length).toBe(1);
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/me/player/shuffle?state=false&device_id=my_device_id'
      );
    });
  });
  describe('Using Promises/A+ through Promise', function () {
    var api = new SpotifyWebApi();
    it('should get a track and use the provided promise implementation', function (done) {
      if (window.Promise) {
        var result = api.getTrack('3Qm86XLflmIXVm1wcwkgDK');
        result.then(function (data) {
          expect(data).toEqual(fixtures.track);
          done();
        });
        setTimeout(function () {
          that.requests[0].respond(
            200,
            { 'Content-Type': 'application/json' },
            JSON.stringify(fixtures.track)
          );
        }, 100);
      } else {
        done();
      }
    });

    it('should get a track and use only the callback function if it is provided', async function () {
      if (window.Promise) {
        var api = new SpotifyWebApi();
        var callback = sinon.spy();
        var result = api.getTrack('3Qm86XLflmIXVm1wcwkgDK', callback);
        that.requests[0].respond(
          200,
          { 'Content-Type': 'application/json' },
          JSON.stringify(fixtures.track)
        );
        await flush();
        expect(callback.calledWith(null, fixtures.track)).toBeTruthy();
        expect(result).toBeNull();
      }
    });

    it('should return an error when looking up a wrong id and use the provided promise implementation', function (done) {
      if (window.Promise) {
        var api = new SpotifyWebApi();
        var result = api.getAlbum('asdyi1uy');
        that.requests[0].respond(
          404,
          { 'Content-Type': 'application/json' },
          JSON.stringify(fixtures.error_id_not_found)
        );
        result.catch(function (error) {
          expect(error.status).toBe(404);
          done();
        });
        expect(that.requests.length).toBe(1);
        expect(that.requests[0].url).toBe(
          'https://api.spotify.com/v1/albums/asdyi1uy'
        );
      } else {
        done();
      }
    });

    it('should be able to abort a request', function (done) {
      if (window.Promise) {
        var api = new SpotifyWebApi();
        var result = api.getAlbum('asdyi1uy');

        setTimeout(function () {
          expect(that.requests[0].aborted).toBeTruthy();
          done();
        }, 20);

        result.catch(function () {});
        result.abort();
      } else {
        done();
      }
    });
  });
  describe('New endpoints introduced in v2', function () {
    it('should get an audiobook', async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.getAudiobook('7iHfbu1YPACw4o52IfbZlm', callback);
      that.requests[0].respond(
        200,
        { 'Content-Type': 'application/json' },
        JSON.stringify(fixtures.audiobook)
      );
      await flush();
      expect(callback.calledWith(null, fixtures.audiobook)).toBeTruthy();
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/audiobooks/7iHfbu1YPACw4o52IfbZlm'
      );
    });

    it('should get multiple audiobooks', async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.getAudiobooks(
        ['7iHfbu1YPACw4o52IfbZlm', '18iHfbu1YPACw4o52IfbZlm'],
        callback
      );
      that.requests[0].respond(
        200,
        { 'Content-Type': 'application/json' },
        JSON.stringify(fixtures.audiobooks)
      );
      await flush();
      expect(callback.calledWith(null, fixtures.audiobooks)).toBeTruthy();
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/audiobooks/?ids=7iHfbu1YPACw4o52IfbZlm%2C18iHfbu1YPACw4o52IfbZlm'
      );
    });

    it('should get the chapters of an audiobook', async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.getAudiobookChapters('7iHfbu1YPACw4o52IfbZlm', callback);
      that.requests[0].respond(
        200,
        { 'Content-Type': 'application/json' },
        JSON.stringify(fixtures.chapters)
      );
      await flush();
      expect(callback.calledWith(null, fixtures.chapters)).toBeTruthy();
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/audiobooks/7iHfbu1YPACw4o52IfbZlm/chapters'
      );
    });

    it('should get a chapter', async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.getChapter('3Pvs6pOfLmW0c3iW0Sa8fs', callback);
      that.requests[0].respond(
        200,
        { 'Content-Type': 'application/json' },
        JSON.stringify(JSON.parse(fixtures.chapters).items[0])
      );
      await flush();
      expect(
        callback.calledWith(null, JSON.parse(fixtures.chapters).items[0])
      ).toBeTruthy();
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/chapters/3Pvs6pOfLmW0c3iW0Sa8fs'
      );
    });

    it('should get multiple chapters', async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      var multipleChaptersResponse = {
        chapters: [JSON.parse(fixtures.chapters).items[0]]
      };
      api.getChapters(['3Pvs6pOfLmW0c3iW0Sa8fs'], callback);
      that.requests[0].respond(
        200,
        { 'Content-Type': 'application/json' },
        JSON.stringify(multipleChaptersResponse)
      );
      await flush();
      expect(callback.calledWith(null, multipleChaptersResponse)).toBeTruthy();
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/chapters/?ids=3Pvs6pOfLmW0c3iW0Sa8fs'
      );
    });

    it("should get the user's saved audiobooks", async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.getMySavedAudiobooks(callback);
      that.requests[0].respond(
        200,
        { 'Content-Type': 'application/json' },
        JSON.stringify(fixtures.saved_audiobooks)
      );
      await flush();
      expect(callback.calledWith(null, fixtures.saved_audiobooks)).toBeTruthy();
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/me/audiobooks'
      );
    });

    it("should get the user's saved episodes", async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.getMySavedEpisodes(callback);
      that.requests[0].respond(
        200,
        { 'Content-Type': 'application/json' },
        JSON.stringify(fixtures.saved_episodes)
      );
      await flush();
      expect(callback.calledWith(null, fixtures.saved_episodes)).toBeTruthy();
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/me/episodes'
      );
    });

    it('should save items to my library using uris', async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.saveItemsToMyLibrary(
        ['spotify:track:4iV5W9uYEdYUVa79Axb7Rh'],
        callback
      );
      that.requests[0].respond(200);
      await flush();
      expect(callback.calledWith(null, '')).toBeTruthy();
      expect(that.requests[0].method).toBe('PUT');
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/me/library?uris=spotify%3Atrack%3A4iV5W9uYEdYUVa79Axb7Rh'
      );
    });

    it('should remove items from my library using uris', async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.removeItemsFromMyLibrary(
        ['spotify:track:4iV5W9uYEdYUVa79Axb7Rh'],
        callback
      );
      that.requests[0].respond(200);
      await flush();
      expect(callback.calledWith(null, '')).toBeTruthy();
      expect(that.requests[0].method).toBe('DELETE');
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/me/library?uris=spotify%3Atrack%3A4iV5W9uYEdYUVa79Axb7Rh'
      );
    });

    it('should check if items are saved in my library', async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.containsMySavedItems(
        [
          'spotify:track:4iV5W9uYEdYUVa79Axb7Rh',
          'spotify:album:4aawyAB9vmqN3uQ7FjRGTy'
        ],
        callback
      );
      that.requests[0].respond(
        200,
        { 'Content-Type': 'application/json' },
        JSON.stringify(fixtures.library_contains)
      );
      await flush();
      expect(callback.calledWith(null, fixtures.library_contains)).toBeTruthy();
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/me/library/contains?uris=spotify%3Atrack%3A4iV5W9uYEdYUVa79Axb7Rh%2Cspotify%3Aalbum%3A4aawyAB9vmqN3uQ7FjRGTy'
      );
    });

    it('should get the items of a playlist', async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.getPlaylistItems('5ol7ferE2L3UzWocS0SiaT', callback);
      that.requests[0].respond(
        200,
        { 'Content-Type': 'application/json' },
        JSON.stringify(fixtures.playlist_items)
      );
      await flush();
      expect(callback.calledWith(null, fixtures.playlist_items)).toBeTruthy();
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/playlists/5ol7ferE2L3UzWocS0SiaT/items'
      );
    });

    it('should add items to a playlist', async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.addItemsToPlaylist(
        '5ol7ferE2L3UzWocS0SiaT',
        ['spotify:track:4iV5W9uYEdYUVa79Axb7Rh'],
        { position: 0 },
        callback
      );
      that.requests[0].respond(
        201,
        { 'Content-Type': 'application/json' },
        JSON.stringify({ snapshot_id: 'abc' })
      );
      await flush();
      expect(callback.calledWith(null, { snapshot_id: 'abc' })).toBeTruthy();
      expect(that.requests[0].method).toBe('POST');
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/playlists/5ol7ferE2L3UzWocS0SiaT/items?position=0'
      );
      expect(that.requests[0].requestBody).toBe(
        JSON.stringify({
          uris: ['spotify:track:4iV5W9uYEdYUVa79Axb7Rh']
        })
      );
    });

    it('should replace the items of a playlist', async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.replaceItemsInPlaylist(
        '5ol7ferE2L3UzWocS0SiaT',
        ['spotify:track:4iV5W9uYEdYUVa79Axb7Rh'],
        callback
      );
      that.requests[0].respond(
        201,
        { 'Content-Type': 'application/json' },
        JSON.stringify({ snapshot_id: 'abc' })
      );
      await flush();
      expect(that.requests[0].method).toBe('PUT');
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/playlists/5ol7ferE2L3UzWocS0SiaT/items'
      );
      expect(that.requests[0].requestBody).toBe(
        JSON.stringify({ uris: ['spotify:track:4iV5W9uYEdYUVa79Axb7Rh'] })
      );
    });

    it('should reorder items in a playlist', async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.reorderItemsInPlaylist('5ol7ferE2L3UzWocS0SiaT', 0, 3, callback);
      that.requests[0].respond(
        200,
        { 'Content-Type': 'application/json' },
        JSON.stringify({ snapshot_id: 'abc' })
      );
      await flush();
      expect(that.requests[0].method).toBe('PUT');
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/playlists/5ol7ferE2L3UzWocS0SiaT/items'
      );
      expect(that.requests[0].requestBody).toBe(
        JSON.stringify({ range_start: 0, insert_before: 3 })
      );
    });

    it('should remove items from a playlist', async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.removeItemsFromPlaylist(
        '5ol7ferE2L3UzWocS0SiaT',
        ['spotify:track:4iV5W9uYEdYUVa79Axb7Rh'],
        callback
      );
      that.requests[0].respond(
        200,
        { 'Content-Type': 'application/json' },
        JSON.stringify({ snapshot_id: 'abc' })
      );
      await flush();
      expect(that.requests[0].method).toBe('DELETE');
      expect(that.requests[0].requestBody).toBe(
        JSON.stringify({
          items: [{ uri: 'spotify:track:4iV5W9uYEdYUVa79Axb7Rh' }]
        })
      );
    });

    it('should remove items from a playlist specifying a snapshot id', async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.removeItemsFromPlaylistWithSnapshotId(
        '5ol7ferE2L3UzWocS0SiaT',
        ['spotify:track:4iV5W9uYEdYUVa79Axb7Rh'],
        'abc',
        callback
      );
      that.requests[0].respond(
        200,
        { 'Content-Type': 'application/json' },
        JSON.stringify({ snapshot_id: 'abc' })
      );
      await flush();
      expect(that.requests[0].method).toBe('DELETE');
      expect(that.requests[0].requestBody).toBe(
        JSON.stringify({
          items: [{ uri: 'spotify:track:4iV5W9uYEdYUVa79Axb7Rh' }],
          snapshot_id: 'abc'
        })
      );
    });

    it('should transfer playback and build a valid body when the callback is passed in the options position', async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.transferMyPlayback(['my_device'], callback);
      that.requests[0].respond(202);
      await flush();
      expect(that.requests[0].method).toBe('PUT');
      expect(that.requests[0].url).toBe('https://api.spotify.com/v1/me/player');
      expect(that.requests[0].requestBody).toBe(
        JSON.stringify({ device_ids: ['my_device'] })
      );
      expect(callback.calledWith(null, '')).toBeTruthy();
    });

    it("should get the user's current queue", async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.getMyCurrentQueue(callback);
      that.requests[0].respond(
        200,
        { 'Content-Type': 'application/json' },
        JSON.stringify(fixtures.current_queue)
      );
      await flush();
      expect(callback.calledWith(null, fixtures.current_queue)).toBeTruthy();
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/me/player/queue'
      );
    });

    it('should search audiobooks', async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.searchAudiobooks('Bible', callback);
      that.requests[0].respond(
        200,
        { 'Content-Type': 'application/json' },
        JSON.stringify(fixtures.audiobooks)
      );
      await flush();
      expect(callback.calledWith(null, fixtures.audiobooks)).toBeTruthy();
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/search/?q=Bible&type=audiobook'
      );
    });
  });

  describe('Regression tests for v2 fixes', function () {
    it('should send an object with an ids property when adding tracks to my saved tracks (#228)', async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.addToMySavedTracks(['1ryJP6qCpF1mBv0vXS8fyq'], callback);
      that.requests[0].respond(200);
      await flush();
      expect(that.requests[0].requestBody).toBe(
        JSON.stringify({ ids: ['1ryJP6qCpF1mBv0vXS8fyq'] })
      );
      expect(that.requests[0].requestHeaders['Content-Type']).toBe(
        'application/json'
      );
    });

    it('should send an object with an ids property when removing tracks from my saved tracks', async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.removeFromMySavedTracks(['1ryJP6qCpF1mBv0vXS8fyq'], callback);
      that.requests[0].respond(200);
      await flush();
      expect(that.requests[0].requestBody).toBe(
        JSON.stringify({ ids: ['1ryJP6qCpF1mBv0vXS8fyq'] })
      );
    });

    it('should send an object with an ids property when adding albums to my saved albums', async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.addToMySavedAlbums(['1ryJP6qCpF1mBv0vXS8fyq'], callback);
      that.requests[0].respond(200);
      await flush();
      expect(that.requests[0].requestBody).toBe(
        JSON.stringify({ ids: ['1ryJP6qCpF1mBv0vXS8fyq'] })
      );
    });

    it('should send an object with an ids property when adding shows to my saved shows', async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.addToMySavedShows(['1ryJP6qCpF1mBv0vXS8fyq'], callback);
      that.requests[0].respond(200);
      await flush();
      expect(that.requests[0].requestBody).toBe(
        JSON.stringify({ ids: ['1ryJP6qCpF1mBv0vXS8fyq'] })
      );
    });

    it('should expose the wrapper as window.SpotifyWebApi (script-tag parity with v1)', async function () {
      // v1 attached the wrapper to window implicitly through a top-level
      // `var`; ES2015 class declarations don't, so it is attached manually.
      expect(typeof window.SpotifyWebApi).toBe('function');
      expect(new window.SpotifyWebApi().getAccessToken()).toBe(null);
    });

    it('should keep separate access tokens for separate instances (#216)', async function () {
      var api1 = new SpotifyWebApi();
      var api2 = new SpotifyWebApi();
      api1.setAccessToken('token_one');
      api2.setAccessToken('token_two');
      expect(api1.getAccessToken()).toBe('token_one');
      expect(api2.getAccessToken()).toBe('token_two');

      api1.getMe();
      api2.getMe();
      expect(that.requests[0].requestHeaders.Authorization).toBe(
        'Bearer token_one'
      );
      expect(that.requests[1].requestHeaders.Authorization).toBe(
        'Bearer token_two'
      );
    });

    it('should not encode the plus sign in search queries (#209)', async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.searchTracks('track:Lithium+artist:Nirvana', callback);
      that.requests[0].respond(
        200,
        { 'Content-Type': 'application/json' },
        JSON.stringify(fixtures.search_track)
      );
      await flush();
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/search/?q=track%3ALithium+artist%3ANirvana&type=track'
      );
    });

    it('should keep the plus sign encoded in every parameter except q', async function () {
      var callback = sinon.spy();
      var api = new SpotifyWebApi();
      api.searchTracks('muse', { foo: 'a+b' }, callback);
      that.requests[0].respond(
        200,
        { 'Content-Type': 'application/json' },
        JSON.stringify(fixtures.search_track)
      );
      await flush();
      expect(that.requests[0].url).toBe(
        'https://api.spotify.com/v1/search/?q=muse&type=track&foo=a%2Bb'
      );
    });

    it('should reject with an error carrying status and body', async function () {
      var api = new SpotifyWebApi();
      var rejection = api.getAlbum('asdyi1uy');
      that.requests[0].respond(
        404,
        { 'Content-Type': 'application/json' },
        fixtures.error_id_not_found
      );
      await expect(rejection).rejects.toMatchObject({
        status: 404,
        name: 'WebApiError',
        body: JSON.parse(fixtures.error_id_not_found)
      });
    });
  });
});

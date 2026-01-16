/**
 * @module routes/media
 * @version 1.0.0
 * @author Civil Services API
 * @todo Create Unit Tests for Routes
 */

var express = require('express');
var config = require('../../../config');
var mediaDomain = require('../domain/media');
var util = require('./util');
var router = express.Router(config.router);
var analytics = require('../../../analytics');

/**
 * Media - Search Media
 * @memberof module:routes/media
 * @name [GET] /media
 * @property {string} [keyword] - Search keyword in title/description
 * @property {string} [source] - Filter by source
 * @property {string} [media_type] - Filter by media type
 * @property {string} [entity_type] - Filter by entity type
 * @property {string} [entity_id] - Filter by entity ID
 * @property {string} [start_date] - Filter by publish date start
 * @property {string} [end_date] - Filter by publish date end
 * @property {number} [limit=50] - Set Number of Results per Page
 * @property {number} [page=1] - Result Page to Load
 * @property {boolean} [pretty=false] - Format JSON response to be human readable
 */
/* istanbul ignore next */
router.route('/media').get(function(request, response) {
  mediaDomain.search(request.query)
    .then(function(result) {
      var apikey = (request.header('API-Key')) || request.query.apikey || null;
      analytics.trackEvent(apikey, 'Media', 'Search', 'Query: ' + JSON.stringify(request.query), result.total);

      response.json(util.createAPIResponse({
        meta: {
          total: result.total,
          showing: result.showing,
          pages: result.pages,
          page: result.page
        },
        data: result.data
      }, request.query.fields));
    })
    .catch(function(error) {
      var apikey = (request.header('API-Key')) || request.query.apikey || null;
      analytics.trackEvent(apikey, 'Media', 'Error', error.toString());

      response.status(400);
      response.json(util.createAPIResponse({
        errors: [error.toString()]
      }, request.query.fields));
    });
});

/**
 * Media - Index New Media (Create or Update)
 * @memberof module:routes/media
 * @name [POST] /media
 * @property {string} url - Media URL (unique identifier)
 * @property {string} title - Media Title
 * @property {string} [description] - Media Description
 * @property {string} source - Media Source
 * @property {string} [media_type=news] - Media Type
 * @property {string} [author] - Author
 * @property {array} [tags] - Tags
 * @property {date} publish_date - Publish Date
 * @property {string} [entity_type] - Entity Type
 * @property {array} [entity_ids] - Entity IDs
 * @property {object} [metadata] - Additional Metadata
 * @property {boolean} [pretty=false] - Format JSON response to be human readable
 */
/* istanbul ignore next */
router.route('/media').post(function(request, response) {
  mediaDomain.indexMedia(request.body)
    .then(function(result) {
      var apikey = (request.header('API-Key')) || request.query.apikey || null;
      analytics.trackEvent(apikey, 'Media', 'Index', 'Title: ' + result.title);

      response.status(201);
      response.json(util.createAPIResponse({
        data: result
      }, request.query.fields));
    })
    .catch(function(error) {
      var apikey = (request.header('API-Key')) || request.query.apikey || null;
      analytics.trackEvent(apikey, 'Media', 'Error', error.toString());

      response.status(400);
      response.json(util.createAPIResponse({
        errors: [error.toString()]
      }, request.query.fields));
    });
});

/**
 * Media - Get Single Media Item
 * @memberof module:routes/media
 * @name [GET] /media/:id
 * @property {number} id - Media ID
 * @property {boolean} [pretty=false] - Format JSON response to be human readable
 */
/* istanbul ignore next */
router.route('/media/:id').get(function(request, response) {
  mediaDomain.getMedia(request.params.id)
    .then(function(result) {
      var apikey = (request.header('API-Key')) || request.query.apikey || null;
      analytics.trackEvent(apikey, 'Media', 'Get', 'Media ID: ' + request.params.id);

      response.json(util.createAPIResponse({
        data: result
      }, request.query.fields));
    })
    .catch(function(error) {
      var apikey = (request.header('API-Key')) || request.query.apikey || null;
      analytics.trackEvent(apikey, 'Media', 'Error', error.toString());

      response.status(404);
      response.json(util.createAPIResponse({
        errors: [error.toString()]
      }, request.query.fields));
    });
});

/**
 * Media - Get Media for Entity
 * @memberof module:routes/media
 * @name [GET] /entities/:type/:id/media
 * @property {string} type - Entity Type (senate, house, governor, etc)
 * @property {number} id - Entity ID
 * @property {number} [limit=50] - Set Number of Results per Page
 * @property {number} [page=1] - Result Page to Load
 * @property {boolean} [pretty=false] - Format JSON response to be human readable
 */
/* istanbul ignore next */
router.route('/entities/:type/:id/media').get(function(request, response) {
  var options = {
    limit: request.query.limit,
    page: request.query.page
  };

  mediaDomain.getEntityMedia(request.params.type, request.params.id, options)
    .then(function(result) {
      var apikey = (request.header('API-Key')) || request.query.apikey || null;
      analytics.trackEvent(apikey, 'Media', 'GetEntityMedia',
        'Type: ' + request.params.type + ', ID: ' + request.params.id, result.total);

      response.json(util.createAPIResponse({
        meta: {
          total: result.total,
          showing: result.showing,
          pages: result.pages,
          page: result.page
        },
        data: result.data
      }, request.query.fields));
    })
    .catch(function(error) {
      var apikey = (request.header('API-Key')) || request.query.apikey || null;
      analytics.trackEvent(apikey, 'Media', 'Error', error.toString());

      response.status(400);
      response.json(util.createAPIResponse({
        errors: [error.toString()]
      }, request.query.fields));
    });
});

module.exports = router;

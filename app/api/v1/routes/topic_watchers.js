/**
 * @module routes/topic_watchers
 * @version 1.0.0
 * @author Civil Services API
 * @todo Create Unit Tests for Routes
 */

var express = require('express');
var config = require('../../../config');
var topicWatcherDomain = require('../domain/topic_watcher');
var util = require('./util');
var router = express.Router(config.router);
var analytics = require('../../../analytics');

/**
 * Topic Watchers - List All User's Watchers
 * @memberof module:routes/topic_watchers
 * @name [GET] /topic-watchers
 * @property {number} [limit=50] - Set Number of Results per Page
 * @property {number} [page=1] - Result Page to Load
 * @property {boolean} [activeOnly=true] - Only return active watchers
 * @property {boolean} [pretty=false] - Format JSON response to be human readable
 */
/* istanbul ignore next */
router.route('/topic-watchers').get(function(request, response) {
  util.isValidUser(request, function(validUserId) {
    if (validUserId) {
      var options = {
        limit: request.query.limit,
        page: request.query.page,
        activeOnly: request.query.activeOnly
      };

      topicWatcherDomain.getUserWatchers(validUserId, options)
        .then(function(result) {
          var apikey = (request.header('API-Key')) || request.query.apikey || null;
          analytics.trackEvent(apikey, 'TopicWatchers', 'List', 'User: ' + validUserId, result.total);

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
          analytics.trackEvent(apikey, 'TopicWatchers', 'Error', error.toString());

          response.status(400);
          response.json(util.createAPIResponse({
            errors: [error.toString()]
          }, request.query.fields));
        });
    } else {
      response.status(401);
      response.json(util.createAPIResponse({
        errors: ['Invalid API Authorization Token']
      }, request.query.fields));
    }
  });
});

/**
 * Topic Watchers - Create New Watcher
 * @memberof module:routes/topic_watchers
 * @name [POST] /topic-watchers
 * @property {string} topic_name - Name/Label for this watcher
 * @property {array} keywords - Array of keywords to watch
 * @property {array} [entity_types] - Array of entity types to monitor
 * @property {object} [filters] - Additional filters
 * @property {string} [notification_frequency=daily] - Notification frequency
 * @property {boolean} [pretty=false] - Format JSON response to be human readable
 */
/* istanbul ignore next */
router.route('/topic-watchers').post(function(request, response) {
  util.isValidUser(request, function(validUserId) {
    if (validUserId) {
      topicWatcherDomain.createWatcher(validUserId, request.body)
        .then(function(result) {
          var apikey = (request.header('API-Key')) || request.query.apikey || null;
          analytics.trackEvent(apikey, 'TopicWatchers', 'Create', 'Topic: ' + result.topic_name);

          response.status(201);
          response.json(util.createAPIResponse({
            data: result
          }, request.query.fields));
        })
        .catch(function(error) {
          var apikey = (request.header('API-Key')) || request.query.apikey || null;
          analytics.trackEvent(apikey, 'TopicWatchers', 'Error', error.toString());

          response.status(400);
          response.json(util.createAPIResponse({
            errors: [error.toString()]
          }, request.query.fields));
        });
    } else {
      response.status(401);
      response.json(util.createAPIResponse({
        errors: ['Invalid API Authorization Token']
      }, request.query.fields));
    }
  });
});

/**
 * Topic Watchers - Get Single Watcher
 * @memberof module:routes/topic_watchers
 * @name [GET] /topic-watchers/:id
 * @property {number} id - Topic Watcher ID
 * @property {boolean} [pretty=false] - Format JSON response to be human readable
 */
/* istanbul ignore next */
router.route('/topic-watchers/:id').get(function(request, response) {
  util.isValidUser(request, function(validUserId) {
    if (validUserId) {
      topicWatcherDomain.getWatcher(request.params.id, validUserId)
        .then(function(result) {
          var apikey = (request.header('API-Key')) || request.query.apikey || null;
          analytics.trackEvent(apikey, 'TopicWatchers', 'Get', 'Watcher ID: ' + request.params.id);

          response.json(util.createAPIResponse({
            data: result
          }, request.query.fields));
        })
        .catch(function(error) {
          var apikey = (request.header('API-Key')) || request.query.apikey || null;
          analytics.trackEvent(apikey, 'TopicWatchers', 'Error', error.toString());

          response.status(404);
          response.json(util.createAPIResponse({
            errors: [error.toString()]
          }, request.query.fields));
        });
    } else {
      response.status(401);
      response.json(util.createAPIResponse({
        errors: ['Invalid API Authorization Token']
      }, request.query.fields));
    }
  });
});

/**
 * Topic Watchers - Update Watcher
 * @memberof module:routes/topic_watchers
 * @name [PUT] /topic-watchers/:id
 * @property {number} id - Topic Watcher ID
 * @property {string} [topic_name] - Updated name/label
 * @property {array} [keywords] - Updated keywords array
 * @property {array} [entity_types] - Updated entity types
 * @property {object} [filters] - Updated filters
 * @property {boolean} [is_active] - Active status
 * @property {string} [notification_frequency] - Notification frequency
 * @property {boolean} [pretty=false] - Format JSON response to be human readable
 */
/* istanbul ignore next */
router.route('/topic-watchers/:id').put(function(request, response) {
  util.isValidUser(request, function(validUserId) {
    if (validUserId) {
      topicWatcherDomain.updateWatcher(request.params.id, validUserId, request.body)
        .then(function(result) {
          var apikey = (request.header('API-Key')) || request.query.apikey || null;
          analytics.trackEvent(apikey, 'TopicWatchers', 'Update', 'Watcher ID: ' + request.params.id);

          response.json(util.createAPIResponse({
            data: result
          }, request.query.fields));
        })
        .catch(function(error) {
          var apikey = (request.header('API-Key')) || request.query.apikey || null;
          analytics.trackEvent(apikey, 'TopicWatchers', 'Error', error.toString());

          response.status(400);
          response.json(util.createAPIResponse({
            errors: [error.toString()]
          }, request.query.fields));
        });
    } else {
      response.status(401);
      response.json(util.createAPIResponse({
        errors: ['Invalid API Authorization Token']
      }, request.query.fields));
    }
  });
});

/**
 * Topic Watchers - Delete Watcher
 * @memberof module:routes/topic_watchers
 * @name [DELETE] /topic-watchers/:id
 * @property {number} id - Topic Watcher ID
 * @property {boolean} [pretty=false] - Format JSON response to be human readable
 */
/* istanbul ignore next */
router.route('/topic-watchers/:id').delete(function(request, response) {
  util.isValidUser(request, function(validUserId) {
    if (validUserId) {
      topicWatcherDomain.deleteWatcher(request.params.id, validUserId)
        .then(function(result) {
          var apikey = (request.header('API-Key')) || request.query.apikey || null;
          analytics.trackEvent(apikey, 'TopicWatchers', 'Delete', 'Watcher ID: ' + request.params.id);

          response.json(util.createAPIResponse({
            data: result
          }, request.query.fields));
        })
        .catch(function(error) {
          var apikey = (request.header('API-Key')) || request.query.apikey || null;
          analytics.trackEvent(apikey, 'TopicWatchers', 'Error', error.toString());

          response.status(404);
          response.json(util.createAPIResponse({
            errors: [error.toString()]
          }, request.query.fields));
        });
    } else {
      response.status(401);
      response.json(util.createAPIResponse({
        errors: ['Invalid API Authorization Token']
      }, request.query.fields));
    }
  });
});

/**
 * Topic Watchers - Get Media for Watcher
 * @memberof module:routes/topic_watchers
 * @name [GET] /topic-watchers/:id/media
 * @property {number} id - Topic Watcher ID
 * @property {number} [limit=50] - Set Number of Results per Page
 * @property {number} [page=1] - Result Page to Load
 * @property {number} [minRelevance=0] - Minimum relevance score
 * @property {boolean} [pretty=false] - Format JSON response to be human readable
 */
/* istanbul ignore next */
router.route('/topic-watchers/:id/media').get(function(request, response) {
  util.isValidUser(request, function(validUserId) {
    if (validUserId) {
      var options = {
        limit: request.query.limit,
        page: request.query.page,
        minRelevance: request.query.minRelevance
      };

      topicWatcherDomain.getWatcherMedia(request.params.id, validUserId, options)
        .then(function(result) {
          var apikey = (request.header('API-Key')) || request.query.apikey || null;
          analytics.trackEvent(apikey, 'TopicWatchers', 'GetMedia', 'Watcher ID: ' + request.params.id, result.total);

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
          analytics.trackEvent(apikey, 'TopicWatchers', 'Error', error.toString());

          response.status(400);
          response.json(util.createAPIResponse({
            errors: [error.toString()]
          }, request.query.fields));
        });
    } else {
      response.status(401);
      response.json(util.createAPIResponse({
        errors: ['Invalid API Authorization Token']
      }, request.query.fields));
    }
  });
});

module.exports = router;

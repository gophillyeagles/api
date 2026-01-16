/**
 * @module domain/topic_watcher
 * @version 1.0.0
 * @author Civil Services API
 */

var _ = require('lodash');
var Promise = require('bluebird');
var TopicWatcher = require('../../../models/api/topic_watcher');
var TopicMediaRelationship = require('../../../models/api/topic_media_relationship');
var Media = require('../../../models/api/media');
var User = require('../../../models/api/users');

/**
 * Topic Watcher Domain
 * @type {object}
 */
module.exports = {
  /**
   * Get All Topic Watchers for a User
   * @param {number} userId - User ID
   * @param {object} [options] - Query Options
   * @param {number} [options.limit=50] - Results per page
   * @param {number} [options.page=1] - Current page
   * @param {boolean} [options.activeOnly=true] - Only return active watchers
   * @returns {Promise}
   */
  getUserWatchers: function(userId, options) {
    options = options || {};
    var limit = parseInt(options.limit) || 50;
    var page = parseInt(options.page) || 1;
    var offset = (page - 1) * limit;
    var activeOnly = options.activeOnly !== false;

    var where = {
      user_id: userId
    };

    if (activeOnly) {
      where.is_active = true;
    }

    return TopicWatcher.findAndCountAll({
      where: where,
      limit: limit,
      offset: offset,
      order: [['created_date', 'DESC']]
    })
    .then(function(result) {
      return {
        total: result.count,
        showing: result.rows.length,
        pages: Math.ceil(result.count / limit),
        page: page,
        data: result.rows.map(function(watcher) {
          return {
            id: watcher.id,
            topic_name: watcher.topic_name,
            keywords: watcher.getKeywords(),
            entity_types: watcher.getEntityTypes(),
            filters: watcher.getFilters(),
            is_active: watcher.is_active,
            notification_frequency: watcher.notification_frequency,
            last_notified: watcher.last_notified,
            created_date: watcher.created_date,
            modified_date: watcher.modified_date
          };
        })
      };
    });
  },

  /**
   * Get a Single Topic Watcher by ID
   * @param {number} watcherId - Topic Watcher ID
   * @param {number} userId - User ID (for authorization)
   * @returns {Promise}
   */
  getWatcher: function(watcherId, userId) {
    return TopicWatcher.findOne({
      where: {
        id: watcherId,
        user_id: userId
      }
    })
    .then(function(watcher) {
      if (!watcher) {
        return Promise.reject('Topic Watcher not found');
      }

      return {
        id: watcher.id,
        topic_name: watcher.topic_name,
        keywords: watcher.getKeywords(),
        entity_types: watcher.getEntityTypes(),
        filters: watcher.getFilters(),
        is_active: watcher.is_active,
        notification_frequency: watcher.notification_frequency,
        last_notified: watcher.last_notified,
        created_date: watcher.created_date,
        modified_date: watcher.modified_date
      };
    });
  },

  /**
   * Create a New Topic Watcher
   * @param {number} userId - User ID
   * @param {object} data - Watcher Data
   * @param {string} data.topic_name - Name/Label for this watcher
   * @param {array} data.keywords - Array of keywords to watch
   * @param {array} [data.entity_types] - Array of entity types to monitor
   * @param {object} [data.filters] - Additional filters
   * @param {string} [data.notification_frequency=daily] - Notification frequency
   * @returns {Promise}
   */
  createWatcher: function(userId, data) {
    if (!data.topic_name || !data.keywords || data.keywords.length === 0) {
      return Promise.reject('topic_name and keywords are required');
    }

    return TopicWatcher.create({
      user_id: userId,
      topic_name: data.topic_name,
      keywords: JSON.stringify(data.keywords),
      entity_types: JSON.stringify(data.entity_types || []),
      filters: JSON.stringify(data.filters || {}),
      is_active: data.is_active !== false,
      notification_frequency: data.notification_frequency || 'daily'
    })
    .then(function(watcher) {
      return {
        id: watcher.id,
        topic_name: watcher.topic_name,
        keywords: watcher.getKeywords(),
        entity_types: watcher.getEntityTypes(),
        filters: watcher.getFilters(),
        is_active: watcher.is_active,
        notification_frequency: watcher.notification_frequency,
        created_date: watcher.created_date
      };
    });
  },

  /**
   * Update a Topic Watcher
   * @param {number} watcherId - Topic Watcher ID
   * @param {number} userId - User ID (for authorization)
   * @param {object} data - Updated Watcher Data
   * @returns {Promise}
   */
  updateWatcher: function(watcherId, userId, data) {
    return TopicWatcher.findOne({
      where: {
        id: watcherId,
        user_id: userId
      }
    })
    .then(function(watcher) {
      if (!watcher) {
        return Promise.reject('Topic Watcher not found');
      }

      var updates = {};

      if (data.topic_name !== undefined) {
        updates.topic_name = data.topic_name;
      }
      if (data.keywords !== undefined) {
        updates.keywords = JSON.stringify(data.keywords);
      }
      if (data.entity_types !== undefined) {
        updates.entity_types = JSON.stringify(data.entity_types);
      }
      if (data.filters !== undefined) {
        updates.filters = JSON.stringify(data.filters);
      }
      if (data.is_active !== undefined) {
        updates.is_active = data.is_active;
      }
      if (data.notification_frequency !== undefined) {
        updates.notification_frequency = data.notification_frequency;
      }

      return watcher.update(updates);
    })
    .then(function(watcher) {
      return {
        id: watcher.id,
        topic_name: watcher.topic_name,
        keywords: watcher.getKeywords(),
        entity_types: watcher.getEntityTypes(),
        filters: watcher.getFilters(),
        is_active: watcher.is_active,
        notification_frequency: watcher.notification_frequency,
        modified_date: watcher.modified_date
      };
    });
  },

  /**
   * Delete a Topic Watcher
   * @param {number} watcherId - Topic Watcher ID
   * @param {number} userId - User ID (for authorization)
   * @returns {Promise}
   */
  deleteWatcher: function(watcherId, userId) {
    return TopicWatcher.findOne({
      where: {
        id: watcherId,
        user_id: userId
      }
    })
    .then(function(watcher) {
      if (!watcher) {
        return Promise.reject('Topic Watcher not found');
      }

      return watcher.destroy();
    })
    .then(function() {
      return { success: true, message: 'Topic Watcher deleted' };
    });
  },

  /**
   * Get Media Mentions for a Topic Watcher
   * @param {number} watcherId - Topic Watcher ID
   * @param {number} userId - User ID (for authorization)
   * @param {object} [options] - Query Options
   * @param {number} [options.limit=50] - Results per page
   * @param {number} [options.page=1] - Current page
   * @param {number} [options.minRelevance=0] - Minimum relevance score
   * @returns {Promise}
   */
  getWatcherMedia: function(watcherId, userId, options) {
    options = options || {};
    var limit = parseInt(options.limit) || 50;
    var page = parseInt(options.page) || 1;
    var offset = (page - 1) * limit;
    var minRelevance = parseFloat(options.minRelevance) || 0;

    // First verify user owns this watcher
    return TopicWatcher.findOne({
      where: {
        id: watcherId,
        user_id: userId
      }
    })
    .then(function(watcher) {
      if (!watcher) {
        return Promise.reject('Topic Watcher not found');
      }

      var where = {
        topic_watcher_id: watcherId
      };

      if (minRelevance > 0) {
        where.relevance_score = {
          $gte: minRelevance
        };
      }

      return TopicMediaRelationship.findAndCountAll({
        where: where,
        include: [
          {
            model: Media,
            as: 'Media'
          }
        ],
        limit: limit,
        offset: offset,
        order: [['relevance_score', 'DESC'], ['created_date', 'DESC']]
      });
    })
    .then(function(result) {
      return {
        total: result.count,
        showing: result.rows.length,
        pages: Math.ceil(result.count / limit),
        page: page,
        data: result.rows.map(function(relationship) {
          var media = relationship.Media;
          return {
            relationship_id: relationship.id,
            relevance_score: relationship.relevance_score,
            matched_keywords: relationship.getMatchedKeywords(),
            media: {
              id: media.id,
              title: media.title,
              description: media.description,
              url: media.url,
              source: media.source,
              media_type: media.media_type,
              author: media.author,
              tags: media.getTags(),
              publish_date: media.publish_date,
              entity_type: media.entity_type,
              entity_ids: media.getEntityIds()
            }
          };
        })
      };
    });
  }
};

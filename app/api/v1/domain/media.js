/**
 * @module domain/media
 * @version 1.0.0
 * @author Civil Services API
 */

var _ = require('lodash');
var Promise = require('bluebird');
var Media = require('../../../models/api/media');
var TopicWatcher = require('../../../models/api/topic_watcher');
var TopicMediaRelationship = require('../../../models/api/topic_media_relationship');
var Sequelize = require('sequelize');
var Op = Sequelize.Op;

/**
 * Media Domain
 * @type {object}
 */
module.exports = {
  /**
   * Search Media
   * @param {object} query - Query Parameters
   * @param {string} [query.keyword] - Search keyword in title/description
   * @param {string} [query.source] - Filter by source
   * @param {string} [query.media_type] - Filter by media type
   * @param {string} [query.entity_type] - Filter by entity type
   * @param {string} [query.entity_id] - Filter by entity ID
   * @param {string} [query.start_date] - Filter by publish date start
   * @param {string} [query.end_date] - Filter by publish date end
   * @param {number} [query.limit=50] - Results per page
   * @param {number} [query.page=1] - Current page
   * @returns {Promise}
   */
  search: function(query) {
    query = query || {};
    var limit = parseInt(query.limit) || 50;
    var page = parseInt(query.page) || 1;
    var offset = (page - 1) * limit;

    var where = {};
    var keywordSearch = null;

    // Keyword search in title or description
    if (query.keyword) {
      keywordSearch = {
        [Op.or]: [
          {
            title: {
              [Op.like]: '%' + query.keyword + '%'
            }
          },
          {
            description: {
              [Op.like]: '%' + query.keyword + '%'
            }
          }
        ]
      };
      where = Object.assign(where, keywordSearch);
    }

    // Filter by source
    if (query.source) {
      where.source = query.source;
    }

    // Filter by media type
    if (query.media_type) {
      where.media_type = query.media_type;
    }

    // Filter by entity type
    if (query.entity_type) {
      where.entity_type = query.entity_type;
    }

    // Filter by entity ID (search in JSON array)
    if (query.entity_id) {
      where.entity_ids = {
        [Op.like]: '%"' + query.entity_id + '"%'
      };
    }

    // Filter by date range
    if (query.start_date || query.end_date) {
      where.publish_date = {};
      if (query.start_date) {
        where.publish_date[Op.gte] = new Date(query.start_date);
      }
      if (query.end_date) {
        where.publish_date[Op.lte] = new Date(query.end_date);
      }
    }

    return Media.findAndCountAll({
      where: where,
      limit: limit,
      offset: offset,
      order: [['publish_date', 'DESC']]
    })
    .then(function(result) {
      return {
        total: result.count,
        showing: result.rows.length,
        pages: Math.ceil(result.count / limit),
        page: page,
        data: result.rows.map(function(media) {
          return {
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
            entity_ids: media.getEntityIds(),
            metadata: media.getMetadata()
          };
        })
      };
    });
  },

  /**
   * Get a Single Media Item by ID
   * @param {number} mediaId - Media ID
   * @returns {Promise}
   */
  getMedia: function(mediaId) {
    return Media.findByPk(mediaId)
    .then(function(media) {
      if (!media) {
        return Promise.reject('Media not found');
      }

      return {
        id: media.id,
        title: media.title,
        description: media.description,
        url: media.url,
        source: media.source,
        media_type: media.media_type,
        author: media.author,
        tags: media.getTags(),
        publish_date: media.publish_date,
        indexed_date: media.indexed_date,
        entity_type: media.entity_type,
        entity_ids: media.getEntityIds(),
        metadata: media.getMetadata()
      };
    });
  },

  /**
   * Index New Media (Create or Update)
   * @param {object} data - Media Data
   * @param {string} data.url - Media URL (unique identifier)
   * @param {string} data.title - Media Title
   * @param {string} [data.description] - Media Description
   * @param {string} data.source - Media Source
   * @param {string} [data.media_type=news] - Media Type
   * @param {string} [data.author] - Author
   * @param {array} [data.tags] - Tags
   * @param {date} data.publish_date - Publish Date
   * @param {string} [data.entity_type] - Entity Type
   * @param {array} [data.entity_ids] - Entity IDs
   * @param {object} [data.metadata] - Additional Metadata
   * @returns {Promise}
   */
  indexMedia: function(data) {
    if (!data.url || !data.title || !data.source || !data.publish_date) {
      return Promise.reject('url, title, source, and publish_date are required');
    }

    // Check if media already exists by URL
    return Media.findOne({
      where: { url: data.url }
    })
    .then(function(existingMedia) {
      if (existingMedia) {
        // Update existing media
        return existingMedia.update({
          title: data.title,
          description: data.description || existingMedia.description,
          source: data.source,
          media_type: data.media_type || existingMedia.media_type,
          author: data.author || existingMedia.author,
          tags: JSON.stringify(data.tags || existingMedia.getTags()),
          publish_date: data.publish_date,
          entity_type: data.entity_type || existingMedia.entity_type,
          entity_ids: JSON.stringify(data.entity_ids || existingMedia.getEntityIds()),
          metadata: JSON.stringify(data.metadata || existingMedia.getMetadata())
        });
      } else {
        // Create new media
        return Media.create({
          title: data.title,
          description: data.description,
          url: data.url,
          source: data.source,
          media_type: data.media_type || 'news',
          author: data.author,
          tags: JSON.stringify(data.tags || []),
          publish_date: data.publish_date,
          entity_type: data.entity_type,
          entity_ids: JSON.stringify(data.entity_ids || []),
          metadata: JSON.stringify(data.metadata || {})
        });
      }
    })
    .then(function(media) {
      // After indexing media, check if it matches any topic watchers
      return module.exports.matchMediaToWatchers(media).then(function() {
        return {
          id: media.id,
          title: media.title,
          url: media.url,
          source: media.source,
          indexed_date: media.indexed_date
        };
      });
    });
  },

  /**
   * Match Media to Topic Watchers
   * Finds active topic watchers and creates relationships if keywords match
   * @param {object} media - Media Instance
   * @returns {Promise}
   */
  matchMediaToWatchers: function(media) {
    // Get all active topic watchers
    return TopicWatcher.findAll({
      where: { is_active: true }
    })
    .then(function(watchers) {
      var promises = [];

      watchers.forEach(function(watcher) {
        var keywords = watcher.getKeywords();
        var entityTypes = watcher.getEntityTypes();
        var filters = watcher.getFilters();
        var matchedKeywords = [];
        var relevanceScore = 0;

        // Check if entity types match (if specified)
        if (entityTypes.length > 0 && media.entity_type) {
          if (entityTypes.indexOf(media.entity_type) === -1) {
            return; // Skip this watcher if entity type doesn't match
          }
        }

        // Check if keywords match in title or description
        var searchText = (media.title + ' ' + (media.description || '')).toLowerCase();

        keywords.forEach(function(keyword) {
          if (searchText.indexOf(keyword.toLowerCase()) !== -1) {
            matchedKeywords.push(keyword);
            relevanceScore += 20; // Base score per keyword match
          }
        });

        // Only create relationship if we have matches
        if (matchedKeywords.length > 0) {
          // Cap relevance score at 100
          relevanceScore = Math.min(100, relevanceScore);

          // Check if relationship already exists
          var relationshipPromise = TopicMediaRelationship.findOne({
            where: {
              topic_watcher_id: watcher.id,
              media_id: media.id
            }
          })
          .then(function(existing) {
            if (!existing) {
              return TopicMediaRelationship.create({
                topic_watcher_id: watcher.id,
                media_id: media.id,
                relevance_score: relevanceScore,
                matched_keywords: JSON.stringify(matchedKeywords)
              });
            }
            return existing;
          });

          promises.push(relationshipPromise);
        }
      });

      return Promise.all(promises);
    });
  },

  /**
   * Get Media for a Specific Entity
   * @param {string} entityType - Entity Type (senate, house, governor, etc)
   * @param {number|string} entityId - Entity ID
   * @param {object} [options] - Query Options
   * @param {number} [options.limit=50] - Results per page
   * @param {number} [options.page=1] - Current page
   * @returns {Promise}
   */
  getEntityMedia: function(entityType, entityId, options) {
    options = options || {};
    var limit = parseInt(options.limit) || 50;
    var page = parseInt(options.page) || 1;
    var offset = (page - 1) * limit;

    return Media.findAndCountAll({
      where: {
        entity_type: entityType,
        entity_ids: {
          [Op.like]: '%"' + entityId + '"%'
        }
      },
      limit: limit,
      offset: offset,
      order: [['publish_date', 'DESC']]
    })
    .then(function(result) {
      return {
        total: result.count,
        showing: result.rows.length,
        pages: Math.ceil(result.count / limit),
        page: page,
        data: result.rows.map(function(media) {
          return {
            id: media.id,
            title: media.title,
            description: media.description,
            url: media.url,
            source: media.source,
            media_type: media.media_type,
            author: media.author,
            tags: media.getTags(),
            publish_date: media.publish_date
          };
        })
      };
    });
  }
};

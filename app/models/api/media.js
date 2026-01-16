/**
 * @module models/api/media
 * @version 1.0.0
 * @author Civil Services API
 */

var DataTypes = require('sequelize');
var db = require('../../config/sequelize');

/**
 * Media Sequelize Model
 * @type {object}
 * @property {number} id - Unique ID
 * @property {string} title - Media Title/Headline
 * @property {string} [description] - Media Description/Summary
 * @property {string} url - URL to Media Source
 * @property {string} source - Media Source Name (e.g., CNN, New York Times)
 * @property {string} media_type - Type of Media (news, video, image, podcast, social)
 * @property {string} [entity_type] - Related Entity Type (senate, house, governor, etc)
 * @property {string} [entity_ids] - JSON Array of Related Entity IDs
 * @property {string} [author] - Media Author/Reporter
 * @property {string} [tags] - JSON Array of Tags
 * @property {string} [metadata] - JSON Object of Additional Metadata
 * @property {timestamp} publish_date - Date Media was Published
 * @property {timestamp} indexed_date - Date Media was Indexed into System
 * @property {timestamp} created_date - Date Created
 * @property {timestamp} modified_date - Date Last Modified
 * @property {timestamp} deleted_date - Date Soft Deleted
 */
var Media = db.dbApi.define('media', {
  id: {
    type: DataTypes.INTEGER(10).UNSIGNED,
    allowNull: false,
    primaryKey: true,
    autoIncrement: true
  },
  title: {
    type: DataTypes.STRING(255),
    allowNull: false
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  url: {
    type: DataTypes.STRING(500),
    allowNull: false
  },
  source: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  media_type: {
    type: DataTypes.ENUM('news', 'video', 'image', 'podcast', 'social', 'press_release', 'other'),
    allowNull: false,
    defaultValue: 'news'
  },
  entity_type: {
    type: DataTypes.STRING(50),
    allowNull: true,
    comment: 'Related entity type (senate, house, governor, etc)'
  },
  entity_ids: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: 'JSON array of related entity IDs'
  },
  author: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  tags: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: 'JSON array of tags'
  },
  metadata: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: 'JSON object of additional metadata'
  },
  publish_date: {
    type: DataTypes.DATE,
    allowNull: false
  },
  indexed_date: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.fn('NOW')
  }
}, {
  indexes: [
    {
      fields: ['url'],
      unique: true
    },
    {
      fields: ['source']
    },
    {
      fields: ['media_type']
    },
    {
      fields: ['entity_type']
    },
    {
      fields: ['publish_date']
    },
    {
      fields: ['indexed_date']
    },
    {
      fields: ['entity_type', 'publish_date']
    },
    {
      fields: ['media_type', 'publish_date']
    }
  ],
  instanceMethods: {
    /**
     * Get Entity IDs as Parsed Array
     * @memberof module:models/api/media
     * @returns {array}
     */
    getEntityIds: function() {
      try {
        return JSON.parse(this.get('entity_ids') || '[]');
      } catch (e) {
        return [];
      }
    },

    /**
     * Get Tags as Parsed Array
     * @memberof module:models/api/media
     * @returns {array}
     */
    getTags: function() {
      try {
        return JSON.parse(this.get('tags') || '[]');
      } catch (e) {
        return [];
      }
    },

    /**
     * Get Metadata as Parsed Object
     * @memberof module:models/api/media
     * @returns {object}
     */
    getMetadata: function() {
      try {
        return JSON.parse(this.get('metadata') || '{}');
      } catch (e) {
        return {};
      }
    }
  }
});

module.exports = Media;

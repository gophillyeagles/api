/**
 * @module models/api/topic_media_relationship
 * @version 1.0.0
 * @author Civil Services API
 */

var DataTypes = require('sequelize');
var db = require('../../config/sequelize');

/**
 * TopicMediaRelationship Sequelize Model
 * Links Topic Watchers to Media Mentions
 * @type {object}
 * @property {number} id - Unique ID
 * @property {number} topic_watcher_id - Foreign Key to Topic Watchers Table
 * @property {number} media_id - Foreign Key to Media Table
 * @property {number} relevance_score - Relevance Score (0-100)
 * @property {string} [matched_keywords] - JSON Array of Keywords that Matched
 * @property {boolean} user_notified - Whether User was Notified of this Match
 * @property {timestamp} notified_date - Date User was Notified
 * @property {timestamp} created_date - Date Created
 */
var TopicMediaRelationship = db.dbApi.define('topic_media_relationships', {
  id: {
    type: DataTypes.INTEGER(10).UNSIGNED,
    allowNull: false,
    primaryKey: true,
    autoIncrement: true
  },
  topic_watcher_id: {
    type: DataTypes.INTEGER(10).UNSIGNED,
    allowNull: false,
    references: {
      model: 'topic_watchers',
      key: 'id'
    }
  },
  media_id: {
    type: DataTypes.INTEGER(10).UNSIGNED,
    allowNull: false,
    references: {
      model: 'media',
      key: 'id'
    }
  },
  relevance_score: {
    type: DataTypes.DECIMAL(5, 2),
    allowNull: false,
    defaultValue: 0.00,
    comment: 'Relevance score 0-100'
  },
  matched_keywords: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: 'JSON array of keywords that matched'
  },
  user_notified: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false
  },
  notified_date: {
    type: DataTypes.DATE,
    allowNull: true
  }
}, {
  indexes: [
    {
      fields: ['topic_watcher_id']
    },
    {
      fields: ['media_id']
    },
    {
      fields: ['topic_watcher_id', 'media_id'],
      unique: true
    },
    {
      fields: ['relevance_score']
    },
    {
      fields: ['user_notified']
    },
    {
      fields: ['topic_watcher_id', 'user_notified']
    }
  ],
  instanceMethods: {
    /**
     * Get Matched Keywords as Parsed Array
     * @memberof module:models/api/topic_media_relationship
     * @returns {array}
     */
    getMatchedKeywords: function() {
      try {
        return JSON.parse(this.get('matched_keywords') || '[]');
      } catch (e) {
        return [];
      }
    }
  }
});

/**
 * Setup Model Associations
 */
var TopicWatcher = require('./topic_watcher');
var Media = require('./media');

TopicMediaRelationship.belongsTo(TopicWatcher, {
  foreignKey: 'topic_watcher_id',
  targetKey: 'id',
  foreignKeyConstraint: true,
  as: 'TopicWatcher',
  allowNull: false
});

TopicMediaRelationship.belongsTo(Media, {
  foreignKey: 'media_id',
  targetKey: 'id',
  foreignKeyConstraint: true,
  as: 'Media',
  allowNull: false
});

module.exports = TopicMediaRelationship;

/**
 * @module models/api/topic_watcher
 * @version 1.0.0
 * @author Civil Services API
 */

var DataTypes = require('sequelize');
var db = require('../../config/sequelize');

/**
 * TopicWatcher Sequelize Model
 * @type {object}
 * @property {number} id - Unique ID
 * @property {number} user_id - Foreign Key to Users Table
 * @property {string} topic_name - Name/Label for this Topic Watcher
 * @property {string} keywords - JSON Array of Keywords to Watch
 * @property {string} [entity_types] - JSON Array of Entity Types to Monitor (senate, house, governor, etc)
 * @property {string} [filters] - JSON Object of Additional Filters
 * @property {boolean} is_active - Whether this Watcher is Active
 * @property {number} [notification_frequency=daily] - How Often to Notify (none, realtime, daily, weekly)
 * @property {timestamp} last_notified - Last Time User was Notified
 * @property {timestamp} created_date - Date Created
 * @property {timestamp} modified_date - Date Last Modified
 * @property {timestamp} deleted_date - Date Soft Deleted
 */
var TopicWatcher = db.dbApi.define('topic_watchers', {
  id: {
    type: DataTypes.INTEGER(10).UNSIGNED,
    allowNull: false,
    primaryKey: true,
    autoIncrement: true
  },
  user_id: {
    type: DataTypes.INTEGER(10).UNSIGNED,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  topic_name: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  keywords: {
    type: DataTypes.TEXT,
    allowNull: false,
    comment: 'JSON array of keywords to watch for'
  },
  entity_types: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: 'JSON array of entity types (senate, house, governor, etc)'
  },
  filters: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: 'JSON object of additional filters (state, party, etc)'
  },
  is_active: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: true
  },
  notification_frequency: {
    type: DataTypes.ENUM('none', 'realtime', 'daily', 'weekly'),
    allowNull: false,
    defaultValue: 'daily'
  },
  last_notified: {
    type: DataTypes.DATE,
    allowNull: true
  }
}, {
  indexes: [
    {
      fields: ['user_id']
    },
    {
      fields: ['is_active']
    },
    {
      fields: ['user_id', 'is_active']
    },
    {
      fields: ['notification_frequency']
    },
    {
      fields: ['last_notified']
    }
  ],
  instanceMethods: {
    /**
     * Get Keywords as Parsed Array
     * @memberof module:models/api/topic_watcher
     * @returns {array}
     */
    getKeywords: function() {
      try {
        return JSON.parse(this.get('keywords') || '[]');
      } catch (e) {
        return [];
      }
    },

    /**
     * Get Entity Types as Parsed Array
     * @memberof module:models/api/topic_watcher
     * @returns {array}
     */
    getEntityTypes: function() {
      try {
        return JSON.parse(this.get('entity_types') || '[]');
      } catch (e) {
        return [];
      }
    },

    /**
     * Get Filters as Parsed Object
     * @memberof module:models/api/topic_watcher
     * @returns {object}
     */
    getFilters: function() {
      try {
        return JSON.parse(this.get('filters') || '{}');
      } catch (e) {
        return {};
      }
    }
  }
});

/**
 * Setup Model Associations
 */
var User = require('./users');

TopicWatcher.belongsTo(User, {
  foreignKey: 'user_id',
  targetKey: 'id',
  foreignKeyConstraint: true,
  as: 'User',
  allowNull: false
});

module.exports = TopicWatcher;

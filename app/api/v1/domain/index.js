/**
 * @module domain
 * @version 1.1.0
 */

/**
 * Domain
 * @type {object}
 */
module.exports = {
  Category: require('./category'),
  CityCouncil: require('./city_council'),
  County: require('./county'),
  Email: require('./email'),
  Geolocation: require('./geolocation'),
  Government: require('./government'),
  Governor: require('./governor'),
  House: require('./house'),
  Indexer: require('./indexer'),
  Media: require('./media'),
  Profile: require('./profile'),
  Search: require('./search'),
  Senate: require('./senate'),
  Settings: require('./settings'),
  State: require('./state'),
  Tag: require('./tag'),
  TopicWatcher: require('./topic_watcher'),
  User: require('./user'),
  Util: require('./util')
};

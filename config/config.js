require('dotenv').config()
const configDb = process.env
module.exports = {
  "development": {
    "username": configDb.db_username,
    "password": configDb.db_password,
    "database": configDb.db_name,
    "host": configDb.db_host,
    "dialect": configDb.db_diaclect,
    "logging": false,
  },
  "test": {
    "username": "root",
    "password": null,
    "database": "database_test",
    "host": "127.0.0.1",
    "dialect": "mysql",
    "logging": false,
  },
  "production": {
    "username": "root",
    "password": null,
    "database": "database_production",
    "host": "127.0.0.1",
    "dialect": "mysql",
    "logging": false,
  }
}

require('dotenv').config();
module.exports = {
  apps: [
    {
      name: 'squads_bot',
      script: 'bun',
      args: 'start',
      env: {
        PORT: process.env.PORT,
      },
    },
  ],
};
const sequelize=require('../config/database');
(async()=>{
  await sequelize.authenticate();
  const [results] = await sequelize.query("SHOW TABLES");
  console.log(results);
  process.exit();
})();
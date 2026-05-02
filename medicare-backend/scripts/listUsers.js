const sequelize = require('../config/database');
const Utilisateur = require('../models/Utilisateur');

const fs = require('fs');
async function list() {
  await sequelize.authenticate();
  const users = await Utilisateur.findAll({ attributes: ['id','email','nom','prenom','role'] });
  const output = users.map(u=>u.toJSON());
  fs.writeFileSync('user-list.json', JSON.stringify(output, null, 2));
  console.log('wrote', output.length, 'users to user-list.json');
  process.exit();
}

list().catch(err=>{ console.error(err); process.exit(1); });

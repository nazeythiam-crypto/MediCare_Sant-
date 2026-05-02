const sequelize=require('../config/database');
const Utilisateur=require('../models/Utilisateur');

async function run(){
  console.log('starting script');
  await sequelize.authenticate();
  console.log('connected');
  const u=await Utilisateur.create({nom:'Auto',prenom:'Test',email:'auto@example.com',mot_de_passe:'pass',role:'patient'});
  console.log('created',u.toJSON());
}
run().catch(e=>{console.error(e);process.exit(1);});

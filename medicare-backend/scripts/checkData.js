const Sequelize = require('sequelize');
require('dotenv').config();

const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASSWORD,
  {
    host: process.env.DB_HOST,
    dialect: 'mysql'
  }
);

(async () => {
  try {
    await sequelize.authenticate();
    console.log('\n✅ Connexion à la base établie\n');

    // Check doctors
    const [medecins] = await sequelize.query('SELECT id, prenom, nom, email FROM utilisateurs WHERE role = "medecin"');
    const [structures] = await sequelize.query('SELECT id, nom FROM structures');
    const [admins] = await sequelize.query('SELECT id, prenom, nom, email FROM utilisateurs WHERE role = "admin"');
    const [patients] = await sequelize.query('SELECT id, prenom, nom, email FROM utilisateurs WHERE role = "patient"');

    console.log('📊 DONNÉES DANS LA BASE DE DONNÉES:\n');
    console.log(`  👨‍⚕️ Médecins: ${medecins.length}`);
    if (medecins.length > 0) {
      medecins.forEach(m => console.log(`     - ${m.prenom} ${m.nom} (ID: ${m.id})`));
    } else {
      console.log('     ❌ AUCUN MÉDECIN!');
    }

    console.log(`\n  🏥 Structures: ${structures.length}`);
    if (structures.length > 0) {
      structures.forEach(s => console.log(`     - ${s.nom} (ID: ${s.id})`));
    } else {
      console.log('     ❌ AUCUNE STRUCTURE!');
    }

    console.log(`\n  👤 Patients: ${patients.length}`);
    if (patients.length > 0) {
      patients.forEach(p => console.log(`     - ${p.prenom} ${p.nom}`));
    }

    console.log(`\n  🔑 Admins: ${admins.length}`);
    if (admins.length > 0) {
      admins.forEach(a => console.log(`     - ${a.prenom} ${a.nom}`));
    }

    console.log('\n' + '='.repeat(60));
    if (medecins.length === 0 || structures.length === 0) {
      console.log('⚠️  PROBLÈME: Pas assez de données pour les rendez-vous!');
      console.log('   Vous devez d\'abord créer:');
      if (structures.length === 0) console.log('   1. Des structures (via admin)');
      if (medecins.length === 0) console.log('   2. Des médecins (via admin)');
      console.log('\n   Pour créer des données: se connecter comme ADMIN dans le dashboard');
    } else {
      console.log('✅ Données OK - Les patients peuvent prendre RV');
    }
    console.log('='.repeat(60) + '\n');

    process.exit(0);
  } catch (err) {
    console.error('❌ Erreur:', err.message);
    process.exit(1);
  }
})();
